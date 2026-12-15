import { useProfissoes, usaFatorR } from "../utils/profissoes";

const classeInput =
  "w-full border border-gray-400 px-4 py-2 rounded-xl bg-white text-naf-blue focus:ring-2 focus:ring-naf-red";

function Campo({ id, label, ajuda, erro, children }) {
  return (
    <div>
      <label htmlFor={id} className="block mb-1 text-sm font-medium text-naf-blue">
        {label}
      </label>
      {children}
      {ajuda && (
        <p id={`${id}-ajuda`} className="mt-1 text-xs text-naf-muted">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={`${id}-erro`} role="alert" className="mt-1 text-sm font-medium text-naf-red-dark">
          {erro}
        </p>
      )}
    </div>
  );
}

const descricao = (id, ajuda, erro) =>
  [ajuda ? `${id}-ajuda` : null, erro ? `${id}-erro` : null].filter(Boolean).join(" ") || undefined;

export default function CamposSimulacao({ valores, onChange, erros = {}, mostrarCustos = true, prefixo = "sim" }) {
  const { profissoes, erro: erroProfissoes } = useProfissoes();
  const id = (nome) => `${prefixo}-${nome}`;
  const ajudaRenda = "Valor bruto recebido por mês, antes de qualquer desconto (menor que R$ 15.000,00).";
  const ajudaCustos = "Gastos essenciais (aluguel, internet, energia). Reduzem a base de cálculo da Pessoa Física.";
  const ajudaProLabore = "Pró-labore/folha de pagamento mensal. Usado no cálculo do Fator R (folha ÷ receita bruta).";

  return (
    <>
      <Campo id={id("profissao")} label="Profissão" erro={erroProfissoes}>
        <select
          id={id("profissao")}
          value={valores.profissao}
          onChange={(e) => onChange("profissao", e.target.value)}
          className={classeInput}
        >
          {profissoes.map((p) => (
            <option key={p.codigo} value={p.codigo}>
              {p.nome}
            </option>
          ))}
        </select>
      </Campo>

      <Campo id={id("renda")} label="Renda mensal bruta (R$)" ajuda={ajudaRenda} erro={erros.renda}>
        <input
          id={id("renda")}
          type="number"
          inputMode="decimal"
          min="0"
          max="14999.99"
          step="0.01"
          value={valores.renda}
          onChange={(e) => onChange("renda", e.target.value)}
          placeholder="Ex: 5000"
          aria-invalid={!!erros.renda}
          aria-describedby={descricao(id("renda"), ajudaRenda, erros.renda)}
          className={classeInput}
        />
      </Campo>

      {mostrarCustos && (
        <Campo id={id("custos")} label="Total de custos mensais (R$)" ajuda={ajudaCustos} erro={erros.custos}>
          <input
            id={id("custos")}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={valores.custos}
            onChange={(e) => onChange("custos", e.target.value)}
            placeholder="Ex: 800"
            aria-invalid={!!erros.custos}
            aria-describedby={descricao(id("custos"), ajudaCustos, erros.custos)}
            className={classeInput}
          />
        </Campo>
      )}

      
      {usaFatorR(valores.profissao) && (
        <Campo id={id("prolabore")} label="Pró-labore / folha de pagamento mensal (R$)" ajuda={ajudaProLabore} erro={erros.proLabore}>
          <input
            id={id("prolabore")}
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={valores.proLabore}
            onChange={(e) => onChange("proLabore", e.target.value)}
            placeholder="Ex: 3000"
            aria-invalid={!!erros.proLabore}
            aria-describedby={descricao(id("prolabore"), ajudaProLabore, erros.proLabore)}
            className={classeInput}
          />
        </Campo>
      )}
    </>
  );
}
