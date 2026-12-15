# 💻 Calculadora Tributária NAF - Backend (API REST)

API REST em **Node.js + Express** com **Prisma ORM** e **PostgreSQL**. Toda a regra de cálculo do comparativo PF x PJ (2026) fica aqui; o front-end apenas envia os dados e exibe o resultado. Faixas, alíquotas e limites ficam no banco: alterar uma alíquota exige só atualizar a tabela `parametros_tributarios` (ou o `prisma/seed.js`), sem mexer no código.

## 🗂️ Estrutura

```
backend/
├── prisma/
│   ├── schema.prisma      # modelos: User, Profissao, ParametroTributario, Simulacao
│   ├── migrations/        # migrations versionadas (prisma migrate)
│   └── seed.js            # carga inicial: profissões + parâmetros de 2026
├── src/
│   ├── app.js             # Express, CORS, rotas e tratamento de erros
│   ├── server.js          # sobe o servidor (porta lida do .env)
│   ├── routes/            # rotas
│   ├── controllers/       # validação e respostas HTTP
│   ├── services/          # regras de negócio (cálculo PF x PJ, parâmetros)
│   ├── calculos/          # Fator R
│   └── middlewares/       # autenticação (JWT) e erros (404/500)
└── tests/                 # testes da API (npm test)
```

## 🚀 Como executar (sem Docker)

Pré-requisitos: Node.js 20+ e um PostgreSQL acessível.

1. Instale as dependências:
   ```bash
   cd backend
   npm install
   ```
2. Crie o arquivo `.env` a partir do modelo e ajuste `DATABASE_URL` e `JWT_SECRET` (o `.env` não é versionado):
   ```bash
   cp .env.example .env
   ```
3. Execute as migrations do Prisma (cria as tabelas):
   ```bash
   npx prisma migrate deploy      # em desenvolvimento também vale: npx prisma migrate dev
   ```
4. Execute a carga inicial (profissões e parâmetros de 2026). Pode rodar mais de uma vez:
   ```bash
   npx prisma db seed
   ```
5. Inicie o servidor:
   ```bash
   npm run dev      # com nodemon  |  npm start (sem nodemon)
   ```
6. Confira: `GET http://localhost:3000/health` deve responder `200`.

Com **Docker** (a partir da raiz do repositório) o `start.sh` já executa migrations, seed e servidor: veja o README da raiz.

### Variáveis de ambiente (`.env.example`)

| Variável | Para que serve |
|---|---|
| `BACKEND_PORT` | porta do servidor (padrão 3000) |
| `DATABASE_URL` | string de conexão do PostgreSQL |
| `JWT_SECRET` | segredo de assinatura dos tokens (obrigatório) |
| `ANO_VIGENTE` | ano dos parâmetros usados no cálculo (padrão 2026) |
| `FRONTEND_URL` | origem liberada no CORS (opcional; sem ela, qualquer origem) |

### Testes

```bash
npm test
```

## 🔌 Endpoints

Todas as respostas de erro seguem o formato `{ "status": <código>, "error": "<mensagem>" }`.
Códigos: `400` dado inválido · `401` sem token/token inválido · `404` recurso ou rota inexistente · `500` erro interno (tratado em um middleware único).

### `GET /health`
Resposta `200`: `{ "status": "ok" }`

### Autenticação
As rotas de simulação exigem `Authorization: Bearer <token>`.

`POST /api/auth/register`
```json
{ "name": "Maria", "email": "maria@email.com", "password": "123456" }
```
Resposta `201`: `{ "message": "Usuário cadastrado com sucesso!", "user": { "id": "...", "name": "Maria", "email": "maria@email.com" } }`

`POST /api/auth/login`
```json
{ "email": "maria@email.com", "password": "123456" }
```
Resposta `200`: `{ "message": "...", "token": "<jwt>", "user": { ... } }`

### `GET /api/profissoes`
Lista as profissões e se usam Fator R. Resposta `200`:
```json
[
  { "codigo": "advogado", "nome": "Advogado(a)", "usaFatorR": false },
  { "codigo": "medico", "nome": "Médico(a)", "usaFatorR": true }
]
```

### `GET /api/parametros?ano=2026`
Faixas, alíquotas e demais parâmetros de PF e PJ do ano (sem `ano`, usa o vigente). `404` se o ano não tem parâmetros. Resposta `200` (resumida):
```json
{
  "ano": 2026,
  "limites": { "rendaMensalMaximaExclusiva": 15000 },
  "pf": {
    "tabelaProgressivaMensal": [
      { "ordem": 1, "limiteSuperior": 2428.8, "aliquota": 0, "parcelaDeduzir": 0 },
      { "ordem": 2, "limiteSuperior": 2826.65, "aliquota": 0.075, "parcelaDeduzir": 182.16 }
    ],
    "reducaoLei15270": { "limiteIsencao": 5000, "limiteSuperior": 7350, "reducaoMaximaAteLimiteIsencao": 312.89, "constante": 978.62, "coeficiente": 0.133145 }
  },
  "pj": {
    "salarioMinimo": 1621, "aliquotaInssProLabore": 0.11, "fatorRMinimo": 0.28,
    "aliquotasSimplesPorProfissao": [ { "codigo": "medico", "usaFatorR": true, "aliquotaSimples": 0.06, "aliquotaSimplesAbaixoFatorR": 0.155 } ],
    "transicaoCbsIbs": { "cbs": 0.009, "ibs": 0.001, "incluidoNoTotal": false }
  }
}
```

### `POST /api/simulacoes` 🔒
Calcula no servidor o comparativo PF x PJ (Fator R, redutor do IRPF da **Lei 15.270/2025** e alíquotas de transição de CBS/IBS da **LC 214/2025**), grava e devolve com a memória de cálculo.

Requisição (`proLabore` só é obrigatório para profissões com Fator R; `custosMensais` é opcional, padrão 0):
```json
{ "profissao": "medico", "rendaMensal": 10000, "custosMensais": 800, "proLabore": 3000 }
```
Resposta `201` (resumida):
```json
{
  "message": "Simulação realizada e salva com sucesso!",
  "simulacao": { "id": "...", "ano": 2026, "profissao": { "codigo": "medico", "nome": "Médico(a)", "usaFatorR": true },
                 "rendaMensal": 10000, "custosMensais": 800, "proLabore": 3000,
                 "impostoPF": 1621.27, "impostoPJ": 930, "melhorOpcao": "Pessoa Jurídica (PJ)", "economiaMensal": 691.27 },
  "detalhes": { "pf": { "base": 9200, "faixa": "27,5%", "parcelaDedutivel": 908.73, "impostoTabela": 1621.27, "redutor": 0, "imposto": 1621.27 },
                "pj": { "simples": 600, "aliquota": "6%", "salarioBase": 3000, "inss": 330, "transicao": { "valorCbs": 90, "valorIbs": 10, "incluidoNoTotal": false }, "total": 930 },
                "fatorR": { "utilizaFatorR": true, "fatorRPerc": "30.00%", "anexoAplicado": "Anexo III (Fator R >= 28%)" } },
  "memoriaCalculo": [ "PF - Base de cálculo = renda R$ 10.000,00 - custos R$ 800,00 = R$ 9.200,00.", "..." ]
}
```
Erros `400`: renda ≤ 0 ou ≥ R$ 15.000,00, custos negativos (ou maiores que a renda), profissão inexistente, ausência do pró-labore quando a profissão usa Fator R.
Exemplo: `{ "status": 400, "error": "A renda mensal deve ser maior que zero e menor que R$ 15.000,00." }`

### `GET /api/simulacoes` 🔒
Lista as simulações gravadas do usuário (mais recentes primeiro). Resposta `200`: array com `id`, `profissao`, `rendaMensal`, `custosMensais`, `impostoPF`, `impostoPJ`, `melhorOpcao`, `economiaMensal`, `createdAt`.

### `GET /api/simulacoes/{id}` 🔒
Uma simulação completa, com `detalhes` e `memoriaCalculo`. `404` se não existir.

### `DELETE /api/simulacoes/{id}` 🔒
Remove a simulação. Resposta `200`: `{ "message": "Simulação removida com sucesso." }`. `404` se não existir.
