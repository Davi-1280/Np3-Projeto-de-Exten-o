================================================================================

CALCULADORA TRIBUTÁRIA NAF - COMPARATIVO PF VS PJ (2026)

================================================================================



Aplicação web full-stack desenvolvida para o Núcleo de Apoio Contábil e Fiscal (NAF). 

O sistema automatiza a simulação e a análise comparativa de vantagem tributária para 

prestadores de serviços autônomos (Psicologia, Arquitetura, Advocacia, Medicina e 

Odontologia — sendo as duas últimas sujeitas à regra do Fator R), confrontando os 

regimes de Pessoa Física (IRPF / Livro Caixa, com redutor da Lei nº 15.270/2025) e 

Pessoa Jurídica (Simples Nacional / Fator R e transição de CBS/IBS da LC nº 214/2025) 

com base nos parâmetros fiscais vigentes no ano-calendário 2026.



--------------------------------------------------------------------------------

1. ESTRUTURA DO PROJETO

--------------------------------------------------------------------------------



Calculadora-Tributaria-NAF-main/

├── backend/                 # API REST (Node.js, Express, Prisma ORM, PostgreSQL)

│   ├── prisma/              # Schema do banco, migrations e seed de 2026

│   └── src/                 # Controllers, services, cálculos, rotas e middlewares

├── frontend/                # Interface web (ReactJS, Vite, Tailwind CSS)

├── docker-compose.yml       # Orquestração completa (Frontend, Backend e PostgreSQL)

└── README.md                # Documentação geral do projeto



--------------------------------------------------------------------------------

2. EXECUÇÃO RÁPIDA VIA DOCKER COMPOSE (AMBIENTE COMPLETO)

--------------------------------------------------------------------------------



Pré-requisitos:

- Docker e Docker Compose (ou Docker Desktop) instalados e ativos.



Passo a passo:

1. Na raiz do projeto, crie o arquivo .env a partir do exemplo e ajuste as variáveis:

   cp .env.example .env



2. Construa as imagens e suba os contêineres:

   docker compose up --build



3. Aguarde a inicialização automática (o container do backend aplica as migrations e 

   executa o seed de 2026). Os serviços estarão disponíveis em:

   - Frontend: http://localhost:5173

   - Backend (API): http://localhost:3000

   - Banco de Dados: PostgreSQL (porta padrão 5432)



--------------------------------------------------------------------------------

3. INSTALAÇÃO E EXECUÇÃO LOCAL (BACKEND)

--------------------------------------------------------------------------------



3.1. Pré-requisitos:

- Node.js (versão 18 LTS ou superior)

- npm (incluso com o Node.js)

- PostgreSQL (versão 14 ou superior) instalado e em execução



3.2. Instalação das dependências:

Entre na pasta backend e instale os pacotes:

   cd backend

   npm install



3.3. Configuração do ambiente e do banco de dados:

1. Crie um banco de dados no PostgreSQL (ex: calculadora_tributaria_naf).

2. Copie o arquivo .env.example para .env dentro de backend/:

   cp .env.example .env

3. Edite o arquivo backend/.env informando a porta, conexão e chave JWT:

   PORT=3000

   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/calculadora_tributaria_naf?schema=public"

   JWT_SECRET="sua_chave_secreta_aqui"



3.4. Migrations e Seed (Carga Inicial de 2026):

Dentro da pasta backend, execute as migrations e o seed para popular os dados de 2026:

   npx prisma generate

   npx prisma migrate deploy

   npx prisma db seed



Nota: O script prisma/seed.js é idempotente (upsert) e pode ser executado novamente 

sempre que precisar restaurar os parâmetros de 2026 sem duplicar registros.



3.5. Iniciar o servidor:

   npm run dev   (Modo desenvolvimento)

   npm start     (Modo padrão)



Por padrão, a API estará acessível em http://localhost:3000.



--------------------------------------------------------------------------------

4. DOCUMENTAÇÃO DOS ENDPOINTS

--------------------------------------------------------------------------------



Todas as requisições com corpo JSON devem incluir: Content-Type: application/json

Caso rotas exijam autenticação JWT, inclua: Authorization: Bearer <seu_token>



[4.1] HEALTH CHECK

Endpoint: GET /health

Resposta (200 OK):

{

  "status": "ok"

}



[4.2] LISTAR PROFISSÕES

Endpoint: GET /api/profissoes

Resposta (200 OK):

[

  {

    "id": 1,

    "codigo": "psicologo",

    "nome": "Psicólogo(a)",

    "usaFatorR": false,

    "aliquotaSimples": 0.06,

    "aliquotaSimplesAbaixoFatorR": null

  },

  {

    "id": 2,

    "codigo": "arquiteto",

    "nome": "Arquiteto(a)",

    "usaFatorR": false,

    "aliquotaSimples": 0.06,

    "aliquotaSimplesAbaixoFatorR": null

  },

  {

    "id": 3,

    "codigo": "advogado",

    "nome": "Advogado(a)",

    "usaFatorR": false,

    "aliquotaSimples": 0.045,

    "aliquotaSimplesAbaixoFatorR": null

  },

  {

    "id": 4,

    "codigo": "medico",

    "nome": "Médico(a)",

    "usaFatorR": true,

    "aliquotaSimples": 0.06,

    "aliquotaSimplesAbaixoFatorR": 0.155

  },

  {

    "id": 5,

    "codigo": "dentista",

    "nome": "Dentista",

    "usaFatorR": true,

    "aliquotaSimples": 0.06,

    "aliquotaSimplesAbaixoFatorR": 0.155

  }

]



[4.3] CONSULTAR PARÂMETROS TRIBUTÁRIOS (2026)

Endpoint: GET /api/parametros

Resposta (200 OK):

{

  "ano": 2026,

  "faixas": [

    { "limiteSuperior": 2428.8, "aliquota": 0, "parcelaDeduzir": 0 },

    { "limiteSuperior": 2826.65, "aliquota": 0.075, "parcelaDeduzir": 182.16 },

    { "limiteSuperior": 3751.05, "aliquota": 0.15, "parcelaDeduzir": 394.16 },

    { "limiteSuperior": 4664.68, "aliquota": 0.225, "parcelaDeduzir": 675.49 },

    { "limiteSuperior": null, "aliquota": 0.275, "parcelaDeduzir": 908.73 }

  ],

  "c": {

    "renda_maxima": 15000,

    "salario_minimo": 1621,

    "inss_prolabore": 0.11,

    "percentual_salario_sem_fator_r": 0.28,

    "fator_r_minimo": 0.28,

    "redutor_limite_isencao": 5000,

    "redutor_limite_superior": 7350,

    "redutor_maximo": 312.89,

    "redutor_constante": 978.62,

    "redutor_coeficiente": 0.133145,

    "cbs_transicao": 0.009,

    "ibs_transicao": 0.001,

    "incluir_transicao_no_total": 0

  }

}



[4.4] CRIAR E SALVAR SIMULAÇÃO (COMPARATIVO PF VS PJ)

Endpoint: POST /api/simulacoes



Regras de validação:

- profissao: obrigatório; código cadastrado (psicologo, arquiteto, advogado, medico, dentista).

- rendaMensal: obrigatório; número > 0 e inferior ao teto vigente (R$ 15.000,00).

- custosMensais: opcional (padrão 0); >= 0 e <= rendaMensal.

- proLabore: obrigatório se a profissão usa Fator R (medico, dentista); >= 0 e <= rendaMensal.



Exemplo de Requisição:

{

  "profissao": "medico",

  "rendaMensal": 10000,

  "custosMensais": 1500,

  "proLabore": 3000

}



Resposta (201 Created):

{

  "message": "Simulação realizada e salva com sucesso!",

  "simulacao": {

    "id": "550e8400-e29b-41d4-a716-446655440000",

    "ano": 2026,

    "profissao": {

      "codigo": "medico",

      "nome": "Médico(a)",

      "usaFatorR": true

    },

    "rendaMensal": 10000,

    "custosMensais": 1500,

    "proLabore": 3000,

    "impostoPF": 1428.77,

    "impostoPJ": 930,

    "melhorOpcao": "Pessoa Jurídica (PJ)",

    "economiaMensal": 498.77,

    "createdAt": "2026-03-10T14:30:00.000Z"

  },

  "detalhes": {

    "pf": {

      "base": 8500,

      "faixa": "27,5%",

      "parcelaDedutivel": 908.73,

      "impostoTabela": 1428.77,

      "redutor": 0,

      "imposto": 1428.77

    },

    "pj": {

      "simples": 600,

      "aliquota": "6%",

      "aliquotaNumerica": 0.06,

      "salarioBase": 3000,

      "inss": 330,

      "transicao": {

        "cbs": 0.009,

        "ibs": 0.001,

        "valorCbs": 90,

        "valorIbs": 10,

        "incluidoNoTotal": false

      },

      "total": 930

    },

    "fatorR": {

      "utilizaFatorR": true,

      "fatorR": 0.3,

      "fatorRPerc": "30.00%",

      "anexoAplicado": "Anexo III (Fator R >= 28%)",

      "aliquotaEstimada": 0.06

    }

  },

  "memoriaCalculo": [

    "PF - Base de cálculo = renda R$ 10.000,00 - custos R$ 1.500,00 = R$ 8.500,00.",

    "PF - Tabela progressiva mensal: faixa 27,5%; R$ 8.500,00 x 27,5% - parcela a deduzir R$ 908,73 = R$ 1.428,77.",

    "PF - Lei 15.270/2025: renda a partir de R$ 7.350,00, sem redutor.",

    "PF - Imposto de renda mensal = R$ 1.428,77 - R$ 0,00 = R$ 1.428,77.",

    "PJ - Fator R = folha anual R$ 36.000,00 / receita anual R$ 120.000,00 = 30,00%; Anexo III (Fator R >= 28%).",

    "PJ - Simples Nacional = R$ 10.000,00 x 6% = R$ 600,00.",

    "PJ - Pró-labore base = R$ 3.000,00 (pró-labore informado, nunca abaixo do salário mínimo de R$ 1.621,00); INSS 11% = R$ 330,00.",

    "PJ - Transição LC 214/2025: CBS 0,9% = R$ 90,00 e IBS 0,1% = R$ 10,00 (apenas destacados em 2026, recolhimento dispensado; não entram no total).",

    "PJ - Total mensal = R$ 930,00.",

    "Comparativo: PF R$ 1.428,77 x PJ R$ 930,00 -> melhor opção: Pessoa Jurídica (PJ), economia de R$ 498,77 por mês."

  ]

}



[4.5] LISTAR SIMULAÇÕES SALVAS

Endpoint: GET /api/simulacoes

Resposta (200 OK): Array de objetos no mesmo formato do campo "simulacao" acima.



[4.6] BUSCAR SIMULAÇÃO POR ID

Endpoint: GET /api/simulacoes/:id

Resposta (200 OK): Objeto completo da simulação acompanhado de "detalhes" e "memoriaCalculo".



[4.7] REMOVER SIMULAÇÃO

Endpoint: DELETE /api/simulacoes/:id

Resposta (200 OK):

{

  "message": "Simulação removida com sucesso."

}



--------------------------------------------------------------------------------

5. TRATAMENTO PADRONIZADO DE ERROS

--------------------------------------------------------------------------------



Todos os erros retornam um JSON padronizado pelo middleware errorHandler.js:

{

  "status": 400,

  "error": "O campo \"rendaMensal\" é obrigatório."

}



Códigos HTTP utilizados:

- 400 (Bad Request): Erro de validação (renda <= 0 ou acima do teto, custos negativos, 

      profissão inexistente, pró-labore ausente para Fator R, JSON malformado).

- 401 (Unauthorized): Token JWT ausente, inválido ou expirado (quando aplicado).

- 404 (Not Found): Simulação com :id inexistente ou rota não encontrada.

- 500 (Internal Server Error): Falha inesperada de banco de dados ou exceção não tratada.