const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

process.env.JWT_SECRET = 'segredo_de_teste';
process.env.ANO_VIGENTE = '2026';

const profissoes = [
  { id: 1, codigo: 'psicologo', nome: 'Psicólogo(a)', usaFatorR: false, aliquotaSimples: 0.06, aliquotaSimplesAbaixoFatorR: null },
  { id: 2, codigo: 'advogado', nome: 'Advogado(a)', usaFatorR: false, aliquotaSimples: 0.045, aliquotaSimplesAbaixoFatorR: null },
  { id: 3, codigo: 'medico', nome: 'Médico(a)', usaFatorR: true, aliquotaSimples: 0.06, aliquotaSimplesAbaixoFatorR: 0.155 },
];
const faixas = [
  [2428.8, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [null, 0.275, 908.73],
].map(([limiteSuperior, aliquota, parcelaDeduzir], i) => ({
  ano: 2026, grupo: 'IRPF_FAIXA', chave: `f${i}`, ordem: i + 1, limiteSuperior, aliquota, parcelaDeduzir, valor: null,
}));
const constantes = {
  renda_maxima: 15000, salario_minimo: 1621, inss_prolabore: 0.11, percentual_salario_sem_fator_r: 0.28, fator_r_minimo: 0.28,
  redutor_limite_isencao: 5000, redutor_limite_superior: 7350, redutor_maximo: 312.89, redutor_constante: 978.62,
  redutor_coeficiente: 0.133145, cbs_transicao: 0.009, ibs_transicao: 0.001, incluir_transicao_no_total: 0,
};
const params = [...faixas, ...Object.entries(constantes).map(([chave, valor], i) => ({ ano: 2026, grupo: 'CONSTANTE', chave, ordem: 100 + i, valor }))];
const simulacoes = [];
let seq = 0;

const fakePrisma = {
  profissao: {
    findMany: async () => profissoes,
    findUnique: async ({ where }) => profissoes.find((p) => p.codigo === where.codigo) || null,
  },
  parametroTributario: { findMany: async ({ where }) => params.filter((p) => p.ano === where.ano) },
  user: { findUnique: async () => null },
  simulacao: {
    create: async ({ data }) => {
      const s = { ...data, id: `sim-${++seq}`, createdAt: new Date() };
      simulacoes.push(s);
      return { ...s, profissao: profissoes.find((p) => p.id === data.profissaoId) };
    },
    findMany: async ({ where }) => simulacoes.filter((s) => s.userId === where.userId).map((s) => ({ ...s, profissao: profissoes.find((p) => p.id === s.profissaoId) })),
    findFirst: async ({ where }) => {
      const s = simulacoes.find((x) => x.id === where.id && x.userId === where.userId);
      return s ? { ...s, profissao: profissoes.find((p) => p.id === s.profissaoId) } : null;
    },
    delete: async ({ where }) => { simulacoes.splice(simulacoes.findIndex((s) => s.id === where.id), 1); },
  },
};
const prismaPath = require.resolve(path.join(__dirname, '../src/config/prisma.js'));
require.cache[prismaPath] = { id: prismaPath, filename: prismaPath, loaded: true, exports: fakePrisma };

const jwt = require('jsonwebtoken');
const app = require('../src/app');

let server;
let base;
const token = jwt.sign({ id: 'user-1' }, process.env.JWT_SECRET);
const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const post = (body, headers = auth) => fetch(`${base}/api/simulacoes`, { method: 'POST', headers, body: JSON.stringify(body) });

before(async () => {
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('GET /health responde 200', async () => {
  const r = await fetch(`${base}/health`);
  assert.equal(r.status, 200);
});

test('GET /api/profissoes informa quais usam Fator R', async () => {
  const lista = await (await fetch(`${base}/api/profissoes`)).json();
  assert.equal(lista.find((p) => p.codigo === 'medico').usaFatorR, true);
  assert.equal(lista.find((p) => p.codigo === 'psicologo').usaFatorR, false);
});

test('GET /api/parametros traz faixas do IRPF, redutor e transição CBS/IBS', async () => {
  const p = await (await fetch(`${base}/api/parametros`)).json();
  assert.equal(p.ano, 2026);
  assert.equal(p.pf.tabelaProgressivaMensal.length, 5);
  assert.equal(p.pf.reducaoLei15270.constante, 978.62);
  assert.equal(p.pj.transicaoCbsIbs.cbs, 0.009);
});

test('GET /api/parametros de ano sem dados retorna 404 e ano inválido 400', async () => {
  assert.equal((await fetch(`${base}/api/parametros?ano=2030`)).status, 404);
  assert.equal((await fetch(`${base}/api/parametros?ano=abc`)).status, 400);
});

test('POST /api/simulacoes calcula PF/PJ com redutor da Lei 15.270 (renda 4.000 isenta)', async () => {
  const r = await post({ profissao: 'psicologo', rendaMensal: 4000, custosMensais: 500 });
  assert.equal(r.status, 201);
  const d = await r.json();
  assert.equal(d.detalhes.pf.base, 3500);
  assert.equal(d.detalhes.pf.impostoTabela, 130.84); // 3500 x 15% - 394,16
  assert.equal(d.detalhes.pf.imposto, 0); // redutor zera o imposto
  assert.equal(d.detalhes.pj.simples, 240);
  assert.equal(d.detalhes.pj.salarioBase, 1621);
  assert.ok(d.memoriaCalculo.length >= 6);
});

test('Redutor na faixa intermediária (renda 6.000, sem custos)', async () => {
  const d = await (await post({ profissao: 'psicologo', rendaMensal: 6000, custosMensais: 0 })).json();
  assert.equal(d.detalhes.pf.impostoTabela, 741.27); // 6000 x 27,5% - 908,73
  assert.equal(d.detalhes.pf.redutor, 179.75); // 978,62 - 0,133145 x 6000
  assert.equal(d.detalhes.pf.imposto, 561.52);
});

test('Fator R: médico com pró-labore alto cai no Anexo III', async () => {
  const d = await (await post({ profissao: 'medico', rendaMensal: 10000, custosMensais: 0, proLabore: 3000 })).json();
  assert.equal(d.detalhes.fatorR.utilizaFatorR, true);
  assert.match(d.detalhes.fatorR.anexoAplicado, /Anexo III/);
  assert.equal(d.detalhes.pj.aliquotaNumerica, 0.06);
  const baixo = await (await post({ profissao: 'medico', rendaMensal: 10000, proLabore: 1000 })).json();
  assert.match(baixo.detalhes.fatorR.anexoAplicado, /Anexo V/);
  assert.equal(baixo.detalhes.pj.aliquotaNumerica, 0.155);
});

test('Validações retornam 400 no formato padrão { status, error }', async () => {
  const casos = [
    { profissao: 'psicologo', rendaMensal: 0 },
    { profissao: 'psicologo', rendaMensal: -10 },
    { profissao: 'psicologo', rendaMensal: 15000 },
    { profissao: 'psicologo', rendaMensal: 20000 },
    { profissao: 'psicologo', rendaMensal: 5000, custosMensais: -1 },
    { profissao: 'astronauta', rendaMensal: 5000 },
    { profissao: 'medico', rendaMensal: 5000 }, // falta pró-labore
    { rendaMensal: 5000 },
  ];
  for (const corpo of casos) {
    const r = await post(corpo);
    assert.equal(r.status, 400, JSON.stringify(corpo));
    const e = await r.json();
    assert.equal(e.status, 400);
    assert.equal(typeof e.error, 'string');
  }
});

test('GET/DELETE de simulação: 200, e 404 para id inexistente', async () => {
  const criada = await (await post({ profissao: 'advogado', rendaMensal: 8000 })).json();
  const id = criada.simulacao.id;
  const lista = await (await fetch(`${base}/api/simulacoes`, { headers: auth })).json();
  assert.ok(lista.some((s) => s.id === id));
  const uma = await fetch(`${base}/api/simulacoes/${id}`, { headers: auth });
  assert.equal(uma.status, 200);
  assert.ok((await uma.json()).memoriaCalculo.length > 0);
  assert.equal((await fetch(`${base}/api/simulacoes/${id}`, { method: 'DELETE', headers: auth })).status, 200);
  const sumiu = await fetch(`${base}/api/simulacoes/${id}`, { headers: auth });
  assert.equal(sumiu.status, 404);
  assert.equal((await sumiu.json()).status, 404);
});

test('Sem token: 401; rota inexistente: 404; JSON inválido: 400', async () => {
  assert.equal((await fetch(`${base}/api/simulacoes`)).status, 401);
  assert.equal((await fetch(`${base}/api/nao-existe`)).status, 404);
  const r = await fetch(`${base}/api/simulacoes`, { method: 'POST', headers: auth, body: '{quebrado' });
  assert.equal(r.status, 400);
});

test('Erro inesperado cai no middleware único com status 500', async () => {
  const original = fakePrisma.profissao.findMany;
  fakePrisma.profissao.findMany = async () => { throw new Error('falha simulada'); };
  const r = await fetch(`${base}/api/profissoes`);
  fakePrisma.profissao.findMany = original;
  assert.equal(r.status, 500);
  const e = await r.json();
  assert.deepEqual(Object.keys(e).sort(), ['error', 'status']);
});
