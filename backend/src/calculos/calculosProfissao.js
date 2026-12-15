
function normalizar(profissao) {
  return String(profissao || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function calcularFatorR(profissao, receitaMensal, proLaboreMensal, limiteFatorR) {
  if (!profissao.usaFatorR) {
    return { utilizaFatorR: false };
  }

  const receitaAnual = receitaMensal * 12;
  const folhaAnual = proLaboreMensal * 12;

  const fatorR = receitaAnual > 0 ? folhaAnual / receitaAnual : 0;
  const enquadraAnexoIII = fatorR >= limiteFatorR;
  const aliquotaEstimada = enquadraAnexoIII ? profissao.aliquotaSimples : profissao.aliquotaSimplesAbaixoFatorR;
  const limitePerc = `${(limiteFatorR * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;

  return {
    utilizaFatorR: true,
    fatorR: Number(fatorR.toFixed(4)),
    fatorRPerc: (fatorR * 100).toFixed(2) + '%',
    anexoAplicado: enquadraAnexoIII ? `Anexo III (Fator R >= ${limitePerc})` : `Anexo V (Fator R < ${limitePerc})`,
    aliquotaEstimada,
  };
}

module.exports = { calcularFatorR, normalizar };
