const app = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('Defina JWT_SECRET no arquivo .env (veja .env.example).');
  process.exit(1);
}

const PORT = process.env.BACKEND_PORT || process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor Express rodando na porta ${PORT}`);
});
