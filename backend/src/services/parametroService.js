const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

const ANO_VIGENTE = Number(process.env.ANO_VIGENTE) || 2026;

const CONSTANTES_OBRIGATORIAS = [
  'renda_maxima', 'salario_minimo', 'inss_prolabore', 'percentual_salario_sem_fator_r', 'fator_r_minimo',
  'redutor_limite_isencao', 'redutor_limite_superior', 'redutor_maximo', 'redutor_constante',
  'redutor_coeficiente', 'cbs_transicao', 'ibs_transicao', 'incluir_transicao_no_total',
];


async function carregarParametros(ano) {
  const linhas = await prisma.parametroTributario.findMany({ where: { ano }, orderBy: { ordem: 'asc' } });
  if (linhas.length === 0) return null;

  const faixas = linhas.filter((l) => l.grupo === 'IRPF_FAIXA');
  const c = {};
  linhas.filter((l) => l.grupo === 'CONSTANTE').forEach((l) => { c[l.chave] = l.valor; });

  const faltando = CONSTANTES_OBRIGATORIAS.filter((k) => c[k] === undefined);
  if (faixas.length === 0 || faltando.length > 0) {
    throw new Error(`Parâmetros de ${ano} incompletos no banco (faltando: ${faltando.join(', ') || 'faixas do IRPF'}). Rode o seed.`);
  }
  return { ano, linhas, faixas, c };
}

async function montarParametrosPublicos(ano) {
  const p = await carregarParametros(ano);
  if (!p) throw new AppError(404, `Não há parâmetros tributários cadastrados para o ano ${ano}.`);
  const { faixas, c } = p;
  const profissoes = await prisma.profissao.findMany({ orderBy: { nome: 'asc' } });

  return {
    ano,
    limites: { rendaMensalMaximaExclusiva: c.renda_maxima },
    pf: {
      tabelaProgressivaMensal: faixas.map((f) => ({
        ordem: f.ordem,
        limiteSuperior: f.limiteSuperior,
        aliquota: f.aliquota,
        parcelaDeduzir: f.parcelaDeduzir,
      })),
      reducaoLei15270: {
        limiteIsencao: c.redutor_limite_isencao,
        limiteSuperior: c.redutor_limite_superior,
        reducaoMaximaAteLimiteIsencao: c.redutor_maximo,
        formulaFaixaIntermediaria: `${c.redutor_constante} - (${c.redutor_coeficiente} x rendimento mensal)`,
        constante: c.redutor_constante,
        coeficiente: c.redutor_coeficiente,
      },
    },
    pj: {
      salarioMinimo: c.salario_minimo,
      aliquotaInssProLabore: c.inss_prolabore,
      percentualSalarioSemFatorR: c.percentual_salario_sem_fator_r,
      fatorRMinimo: c.fator_r_minimo,
      aliquotasSimplesPorProfissao: profissoes.map((pr) => ({
        codigo: pr.codigo,
        nome: pr.nome,
        usaFatorR: pr.usaFatorR,
        aliquotaSimples: pr.aliquotaSimples,
        aliquotaSimplesAbaixoFatorR: pr.aliquotaSimplesAbaixoFatorR,
      })),
      transicaoCbsIbs: {
        cbs: c.cbs_transicao,
        ibs: c.ibs_transicao,
        incluidoNoTotal: c.incluir_transicao_no_total === 1,
      },
    },
  };
}

module.exports = { ANO_VIGENTE, carregarParametros, montarParametrosPublicos };
