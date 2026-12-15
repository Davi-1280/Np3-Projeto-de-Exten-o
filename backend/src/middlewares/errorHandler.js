const AppError = require('../utils/AppError');

const enviarErro = (res, status, message) => res.status(status).json({ status, error: message });


function rotaNaoEncontrada(req, res, next) {
  next(new AppError(404, `Rota ${req.method} ${req.originalUrl} não encontrada.`));
}


function tratarErros(err, req, res, next) {
  if (err instanceof AppError) {
    return enviarErro(res, err.status, err.message);
  }
  if (err.type === 'entity.parse.failed') {
    return enviarErro(res, 400, 'O corpo da requisição não é um JSON válido.');
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return enviarErro(res, 401, 'Token inválido ou expirado.');
  }
  console.error('Erro não tratado:', err);
  return enviarErro(res, 500, 'Erro interno do servidor.');
}

module.exports = { rotaNaoEncontrada, tratarErros };
