require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const profissaoRoutes = require('./routes/profissaoRoutes');
const parametroRoutes = require('./routes/parametroRoutes');
const simulacaoRoutes = require('./routes/simulacaoRoutes');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/errorHandler');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || true }));
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.get('/', (req, res) => {
  res.json({ status: 'Sucesso', message: 'API da Calculadora Tributária NAF no ar.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/profissoes', profissaoRoutes);
app.use('/api/parametros', parametroRoutes);
app.use('/api/simulacoes', simulacaoRoutes);

app.use(rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;
