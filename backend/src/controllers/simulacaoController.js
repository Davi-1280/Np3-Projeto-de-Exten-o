const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { normalizar } = require('../calculos/calculosProfissao');
const { calcularComparativo } = require('../services/calculoService');
const { ANO_VIGENTE, carregarParametros } = require('../services/parametroService');

const paraNumero = (v) => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim() !== '') return Number(v);
  return NaN;
};
const informado = (v) => v !== undefined && v !== null && v !== '';

const formatar = (s, completo = false) => ({
  id: s.id,
  ano: s.ano,
  profissao: { codigo: s.profissao.codigo, nome: s.profissao.nome, usaFatorR: s.profissao.usaFatorR },
  rendaMensal: s.rendaMensal,
  custosMensais: s.custosMensais,
  proLabore: s.proLabore,
  impostoPF: s.impostoPF,
  impostoPJ: s.impostoPJ,
  melhorOpcao: s.melhorOpcao,
  economiaMensal: s.economiaMensal,
  createdAt: s.createdAt,
  ...(completo ? { detalhes: s.resultado.detalhes, memoriaCalculo: s.resultado.memoriaCalculo } : {}),
});

const simulacaoController = {
  criar: async (req, res) => {
    const { profissao: codigoBruto, rendaMensal: rendaBruta, custosMensais: custosBrutos, proLabore: proLaboreBruto } = req.body || {};

    if (!informado(codigoBruto)) throw new AppError(400, 'O campo "profissao" é obrigatório.');
    if (!informado(rendaBruta)) throw new AppError(400, 'O campo "rendaMensal" é obrigatório.');

    const rendaMensal = paraNumero(rendaBruta);
    if (Number.isNaN(rendaMensal)) throw new AppError(400, 'O campo "rendaMensal" deve ser um número.');

    const custosMensais = informado(custosBrutos) ? paraNumero(custosBrutos) : 0;
    if (Number.isNaN(custosMensais)) throw new AppError(400, 'O campo "custosMensais" deve ser um número.');
    if (custosMensais < 0) throw new AppError(400, 'Os custos mensais não podem ser negativos.');

    const parametros = await carregarParametros(ANO_VIGENTE);
    if (!parametros) {
      throw new Error(`Parâmetros tributários de ${ANO_VIGENTE} não encontrados. Execute o seed do banco.`);
    }

    if (rendaMensal <= 0 || rendaMensal >= parametros.c.renda_maxima) {
      throw new AppError(
        400,
        `A renda mensal deve ser maior que zero e menor que R$ ${parametros.c.renda_maxima.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`,
      );
    }
    if (custosMensais > rendaMensal) throw new AppError(400, 'Os custos mensais não podem ser maiores que a renda mensal.');

    const profissao = await prisma.profissao.findUnique({ where: { codigo: normalizar(codigoBruto) } });
    if (!profissao) throw new AppError(400, `Profissão inexistente: "${codigoBruto}". Consulte GET /api/profissoes.`);

    let proLabore = null;
    if (profissao.usaFatorR) {
      proLabore = informado(proLaboreBruto) ? paraNumero(proLaboreBruto) : NaN;
      if (Number.isNaN(proLabore) || proLabore < 0) {
        throw new AppError(400, 'Informe a folha de pagamento/pró-labore mensal (número maior ou igual a zero) para esta profissão, pois ela usa o Fator R.');
      }
      if (proLabore > rendaMensal) throw new AppError(400, 'O pró-labore não pode ser maior que a renda mensal.');
    }

    const resultado = calcularComparativo({ profissao, rendaMensal, custosMensais, proLabore }, parametros);

    const simulacao = await prisma.simulacao.create({
      data: {
        userId: req.userId,
        profissaoId: profissao.id,
        ano: ANO_VIGENTE,
        rendaMensal,
        custosMensais,
        proLabore,
        impostoPF: resultado.impostoPF,
        impostoPJ: resultado.impostoPJ,
        melhorOpcao: resultado.melhorOpcao,
        economiaMensal: resultado.economiaMensal,
        resultado: { detalhes: resultado.detalhes, memoriaCalculo: resultado.memoriaCalculo },
      },
      include: { profissao: true },
    });

    return res.status(201).json({
      message: 'Simulação realizada e salva com sucesso!',
      simulacao: formatar(simulacao),
      detalhes: resultado.detalhes,
      memoriaCalculo: resultado.memoriaCalculo,
    });
  },

  listar: async (req, res) => {
    const simulacoes = await prisma.simulacao.findMany({
      where: { userId: req.userId },
      include: { profissao: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.status(200).json(simulacoes.map((s) => formatar(s)));
  },

  buscarPorId: async (req, res) => {
    const simulacao = await prisma.simulacao.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { profissao: true },
    });
    if (!simulacao) throw new AppError(404, 'Simulação não encontrada.');
    return res.status(200).json(formatar(simulacao, true));
  },

  remover: async (req, res) => {
    const simulacao = await prisma.simulacao.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!simulacao) throw new AppError(404, 'Simulação não encontrada.');
    await prisma.simulacao.delete({ where: { id: simulacao.id } });
    return res.status(200).json({ message: 'Simulação removida com sucesso.' });
  },
};

module.exports = simulacaoController;
