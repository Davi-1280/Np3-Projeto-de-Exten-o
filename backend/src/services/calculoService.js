const { calcularFatorR } = require('../calculos/calculosProfissao');

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const brl = (n) => `R$ ${n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (n) => `${(n * 100).toLocaleString('pt-BR', { maximumFractionDigits: 3 })}%`;

function calcularPF(renda, custos, faixas, c, memoria) {
  const base = round2(renda - custos);
  const faixa = faixas.find((f) => f.limiteSuperior === null || base <= f.limiteSuperior);
  const impostoTabela = round2(Math.max(0, base * faixa.aliquota - faixa.parcelaDeduzir));

  let reducaoBruta = 0;
  if (renda <= c.redutor_limite_isencao) {
    reducaoBruta = c.redutor_maximo;
  } else if (renda < c.redutor_limite_superior) {
    reducaoBruta = c.redutor_constante - c.redutor_coeficiente * renda;
  }
  const redutor = round2(Math.min(Math.max(reducaoBruta, 0), impostoTabela));
  const imposto = round2(impostoTabela - redutor);
  const faixaLabel = faixa.aliquota === 0 ? 'Isento' : pct(faixa.aliquota);

  memoria.push(`PF - Base de cálculo = renda ${brl(renda)} - custos ${brl(custos)} = ${brl(base)}.`);
  memoria.push(
    `PF - Tabela progressiva mensal: faixa ${faixaLabel}; ${brl(base)} x ${pct(faixa.aliquota)} - parcela a deduzir ${brl(faixa.parcelaDeduzir)} = ${brl(impostoTabela)}.`,
  );
  if (renda <= c.redutor_limite_isencao) {
    memoria.push(
      `PF - Lei 15.270/2025: renda até ${brl(c.redutor_limite_isencao)}; redução de até ${brl(c.redutor_maximo)}, limitada ao imposto da tabela = ${brl(redutor)}.`,
    );
  } else if (renda < c.redutor_limite_superior) {
    memoria.push(
      `PF - Lei 15.270/2025: redutor = ${c.redutor_constante} - (${c.redutor_coeficiente} x ${brl(renda)}) = ${brl(redutor)} (limitado ao imposto da tabela).`,
    );
  } else {
    memoria.push(`PF - Lei 15.270/2025: renda a partir de ${brl(c.redutor_limite_superior)}, sem redutor.`);
  }
  memoria.push(`PF - Imposto de renda mensal = ${brl(impostoTabela)} - ${brl(redutor)} = ${brl(imposto)}.`);

  return {
    base,
    faixa: faixaLabel,
    parcelaDedutivel: faixa.parcelaDeduzir,
    impostoTabela,
    redutor,
    imposto,
  };
}

function calcularPJ(profissao, renda, proLabore, c, memoria) {
  const fatorR = calcularFatorR(profissao, renda, proLabore, c.fator_r_minimo);

  let aliquota;
  let salarioBase;
  if (fatorR.utilizaFatorR) {
    aliquota = fatorR.aliquotaEstimada;
    salarioBase = Math.max(proLabore, c.salario_minimo);
    memoria.push(
      `PJ - Fator R = folha anual ${brl(proLabore * 12)} / receita anual ${brl(renda * 12)} = ${fatorR.fatorRPerc.replace('.', ',')}; ${fatorR.anexoAplicado}.`,
    );
  } else {
    aliquota = profissao.aliquotaSimples;
    salarioBase = Math.max(renda * c.percentual_salario_sem_fator_r, c.salario_minimo);
  }

  const simples = round2(renda * aliquota);
  const inss = round2(salarioBase * c.inss_prolabore);

  const valorCbs = round2(renda * c.cbs_transicao);
  const valorIbs = round2(renda * c.ibs_transicao);
  const incluirNoTotal = c.incluir_transicao_no_total === 1;
  const total = round2(simples + inss + (incluirNoTotal ? valorCbs + valorIbs : 0));

  memoria.push(`PJ - Simples Nacional = ${brl(renda)} x ${pct(aliquota)} = ${brl(simples)}.`);
  memoria.push(
    `PJ - Pró-labore base = ${brl(round2(salarioBase))} (${fatorR.utilizaFatorR ? 'pró-labore informado' : `${pct(c.percentual_salario_sem_fator_r)} da renda`}, nunca abaixo do salário mínimo de ${brl(c.salario_minimo)}); INSS ${pct(c.inss_prolabore)} = ${brl(inss)}.`,
  );
  memoria.push(
    `PJ - Transição LC 214/2025: CBS ${pct(c.cbs_transicao)} = ${brl(valorCbs)} e IBS ${pct(c.ibs_transicao)} = ${brl(valorIbs)} (${incluirNoTotal ? 'somados ao total' : 'apenas destacados em 2026, recolhimento dispensado; não entram no total'}).`,
  );
  memoria.push(`PJ - Total mensal = ${brl(total)}.`);

  return {
    pj: {
      simples,
      aliquota: pct(aliquota),
      aliquotaNumerica: aliquota,
      salarioBase: round2(salarioBase),
      inss,
      transicao: {
        cbs: c.cbs_transicao,
        ibs: c.ibs_transicao,
        valorCbs,
        valorIbs,
        incluidoNoTotal: incluirNoTotal,
      },
      total,
    },
    fatorR,
  };
}

function calcularComparativo({ profissao, rendaMensal, custosMensais, proLabore }, { faixas, c }) {
  const memoria = [];
  const pf = calcularPF(rendaMensal, custosMensais, faixas, c, memoria);
  const { pj, fatorR } = calcularPJ(profissao, rendaMensal, proLabore, c, memoria);

  const economiaMensal = round2(Math.abs(pj.total - pf.imposto));
  const melhorOpcao = pj.total < pf.imposto ? 'Pessoa Jurídica (PJ)' : 'Pessoa Física (PF)';
  memoria.push(`Comparativo: PF ${brl(pf.imposto)} x PJ ${brl(pj.total)} -> melhor opção: ${melhorOpcao}, economia de ${brl(economiaMensal)} por mês.`);

  return {
    impostoPF: pf.imposto,
    impostoPJ: pj.total,
    melhorOpcao,
    economiaMensal,
    detalhes: { pf, pj, fatorR },
    memoriaCalculo: memoria,
  };
}

module.exports = { calcularComparativo };
