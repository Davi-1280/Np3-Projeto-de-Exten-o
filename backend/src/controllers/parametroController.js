const AppError = require('../utils/AppError');
const { ANO_VIGENTE, montarParametrosPublicos } = require('../services/parametroService');

const parametroController = {
  listar: async (req, res) => {
    let ano = ANO_VIGENTE;
    if (req.query.ano !== undefined) {
      ano = Number(req.query.ano);
      if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) {
        throw new AppError(400, 'O parâmetro "ano" deve ser um ano válido (ex.: 2026).');
      }
    }
    return res.status(200).json(await montarParametrosPublicos(ano));
  },
};

module.exports = parametroController;
