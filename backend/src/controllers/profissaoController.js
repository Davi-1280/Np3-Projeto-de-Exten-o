const prisma = require('../config/prisma');

const profissaoController = {
  listar: async (req, res) => {
    const profissoes = await prisma.profissao.findMany({
      select: { codigo: true, nome: true, usaFatorR: true },
      orderBy: { nome: 'asc' },
    });
    return res.status(200).json(profissoes);
  },
};

module.exports = profissaoController;
