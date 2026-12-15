const prisma = require('../config/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const authController = {
  register: async (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      throw new AppError(400, 'Todos os campos (name, email, password) são obrigatórios.');
    }

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) throw new AppError(409, 'Este e-mail já está cadastrado.');

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    return res.status(201).json({ message: 'Usuário cadastrado com sucesso!', user });
  },

  login: async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) throw new AppError(400, 'E-mail e senha são obrigatórios.');

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new AppError(401, 'Credenciais inválidas.');
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return res.status(200).json({
      message: 'Login realizado com sucesso!',
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  },

  me: async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, name: true, email: true },
    });
    if (!user) throw new AppError(404, 'Usuário não encontrado.');
    return res.json({ message: 'Você está autenticado!', user });
  },
};

module.exports = authController;
