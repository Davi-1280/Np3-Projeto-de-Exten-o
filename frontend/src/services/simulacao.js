import api from "./api";
import { usaFatorR } from "../utils/profissoes";

export function validarSimulacao(v, { exigeCustos = true } = {}) {
  const erros = {};
  const renda = parseFloat(v.renda);
  const custos = parseFloat(v.custos);
  const proLabore = parseFloat(v.proLabore);

  if (isNaN(renda) || renda <= 0) erros.renda = "Informe a renda mensal.";
  else if (renda >= 15000) erros.renda = "A renda mensal deve ser menor que R$ 15.000,00.";

  if (exigeCustos && (isNaN(custos) || custos < 0)) erros.custos = "Informe os custos mensais (use 0 se não houver).";
  else if (exigeCustos && !isNaN(renda) && custos > renda) erros.custos = "Os custos não podem ser maiores que a renda.";

  if (usaFatorR(v.profissao)) {
    if (isNaN(proLabore) || proLabore < 0) erros.proLabore = "Informe o pró-labore/folha de pagamento mensal.";
    else if (!isNaN(renda) && proLabore > renda) erros.proLabore = "O pró-labore não pode ser maior que a renda.";
  }
  return erros;
}

export async function simular(v, { exigeCustos = true } = {}) {
  const corpo = {
    profissao: v.profissao,
    rendaMensal: parseFloat(v.renda),
    custosMensais: exigeCustos ? parseFloat(v.custos) : 0,
  };
  if (usaFatorR(v.profissao)) corpo.proLabore = parseFloat(v.proLabore);

  const { data } = await api.post("/api/simulacoes", corpo);
  return data;
}

export const SIMULACAO_KEY = "ultimaSimulacao";
