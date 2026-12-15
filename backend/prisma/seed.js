const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const ANO = 2026;

const profissoes = [
  { codigo: 'psicologo', nome: 'Psicólogo(a)', usaFatorR: false, aliquotaSimples: 0.06, aliquotaSimplesAbaixoFatorR: null },
  { codigo: 'arquiteto', nome: 'Arquiteto(a)', usaFatorR: false, aliquotaSimples: 0.06, aliquotaSimplesAbaixoFatorR: null },
  { codigo: 'advogado', nome: 'Advogado(a)', usaFatorR: false, aliquotaSimples: 0.045, aliquotaSimplesAbaixoFatorR: null },
  { codigo: 'medico', nome: 'Médico(a)', usaFatorR: true, aliquotaSimples: 0.06, aliquotaSimplesAbaixoFatorR: 0.155 },
  { codigo: 'dentista', nome: 'Dentista', usaFatorR: true, aliquotaSimples: 0.06, aliquotaSimplesAbaixoFatorR: 0.155 },
];

const faixasIRPF = [
  { limiteSuperior: 2428.8, aliquota: 0, parcelaDeduzir: 0 },
  { limiteSuperior: 2826.65, aliquota: 0.075, parcelaDeduzir: 182.16 },
  { limiteSuperior: 3751.05, aliquota: 0.15, parcelaDeduzir: 394.16 },
  { limiteSuperior: 4664.68, aliquota: 0.225, parcelaDeduzir: 675.49 },
  { limiteSuperior: null, aliquota: 0.275, parcelaDeduzir: 908.73 },
];

const constantes = [
  ['renda_maxima', 'Renda mensal máxima aceita (exclusivo): valores iguais ou acima são recusados', 15000],
  ['salario_minimo', 'Salário mínimo vigente (base mínima do pró-labore)', 1621],
  ['inss_prolabore', 'Alíquota de INSS sobre o pró-labore', 0.11],
  ['percentual_salario_sem_fator_r', 'Pró-labore presumido (percentual da renda) para profissões sem Fator R', 0.28],
  ['fator_r_minimo', 'Fator R mínimo para enquadrar no Anexo III', 0.28],
  ['redutor_limite_isencao', 'Lei 15.270/2025: renda mensal até a qual o IRPF é zerado (limite da redução máxima)', 5000],
  ['redutor_limite_superior', 'Lei 15.270/2025: renda mensal a partir da qual não há redução', 7350],
  ['redutor_maximo', 'Lei 15.270/2025: redução máxima para renda até o limite de isenção', 312.89],
  ['redutor_constante', 'Lei 15.270/2025: constante da fórmula do redutor (faixa intermediária)', 978.62],
  ['redutor_coeficiente', 'Lei 15.270/2025: coeficiente da fórmula do redutor (faixa intermediária)', 0.133145],
  ['cbs_transicao', 'LC 214/2025: alíquota de transição da CBS em 2026', 0.009],
  ['ibs_transicao', 'LC 214/2025: alíquota de transição do IBS em 2026', 0.001],
  ['incluir_transicao_no_total', 'CBS/IBS de transição entram no total do PJ? (1 = sim, 0 = apenas destacados)', 0],
];

async function main() {
  for (const p of profissoes) {
    await prisma.profissao.upsert({ where: { codigo: p.codigo }, update: p, create: p });
  }

  for (const [i, f] of faixasIRPF.entries()) {
    const dados = {
      ano: ANO, grupo: 'IRPF_FAIXA', chave: `irpf_faixa_${i + 1}`, ordem: i + 1,
      descricao: `Tabela progressiva mensal do IRPF - faixa ${i + 1}`, ...f,
    };
    await prisma.parametroTributario.upsert({ where: { ano_chave: { ano: ANO, chave: dados.chave } }, update: dados, create: dados });
  }

  for (const [i, [chave, descricao, valor]] of constantes.entries()) {
    const dados = { ano: ANO, grupo: 'CONSTANTE', chave, descricao, valor, ordem: 100 + i };
    await prisma.parametroTributario.upsert({ where: { ano_chave: { ano: ANO, chave } }, update: dados, create: dados });
  }

  console.log(`Seed concluído: ${profissoes.length} profissões e parâmetros de ${ANO}.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
