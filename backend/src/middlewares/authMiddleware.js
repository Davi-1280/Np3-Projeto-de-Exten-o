const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) throw new AppError(401, 'Token de acesso não fornecido.');

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') throw new AppError(401, 'Token malformatado.');

  const decoded = jwt.verify(parts[1], process.env.JWT_SECRET); // erro vira 401 no tratarErros
  req.userId = decoded.id;
  return next();
};

module.exports = authMiddleware;
