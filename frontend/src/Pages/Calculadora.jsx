import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import CamposSimulacao from "../components/CamposSimulacao";
import { simular, validarSimulacao, SIMULACAO_KEY } from "../services/simulacao";


export default function Calculadora() {
  const navigate = useNavigate();
  const [valores, setValores] = useState({ profissao: "psicologo", renda: "", custos: "", proLabore: "" });
  const [erros, setErros] = useState({});
  const [erroServidor, setErroServidor] = useState("");
  const [enviando, setEnviando] = useState(false);

  const onChange = (campo, valor) => setValores((v) => ({ ...v, [campo]: valor }));

  const enviar = async (e) => {
    e.preventDefault();
    setErroServidor("");
    const novosErros = validarSimulacao(valores);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setEnviando(true);
    try {
      const resposta = await simular(valores);
      const dados = { valores, ...resposta };
      sessionStorage.setItem(SIMULACAO_KEY, JSON.stringify(dados));
      navigate("/comparativo", { state: dados });
    } catch (err) {
      setErroServidor(err.response?.data?.error || "Erro ao processar o cálculo no servidor.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-naf-light">
      <main className="flex-grow flex flex-col items-center py-10 px-4">
        <h1 className="text-2xl md:text-3xl font-bold text-naf-blue text-center mb-2">
          Descubra onde você paga menos impostos
        </h1>
        <p className="text-naf-muted font-medium text-center max-w-xl mb-8">
          Preencha os dados e compare os encargos como Autônomo (PF) e como Empresa (PJ).
        </p>

        <form onSubmit={enviar} noValidate className="w-full max-w-md bg-white rounded-3xl shadow-xl p-6 md:p-8 border border-gray-200 space-y-4">
          <CamposSimulacao valores={valores} onChange={onChange} erros={erros} prefixo="calc" />

          {erroServidor && (
            <p role="alert" className="text-sm font-medium text-naf-red-dark">{erroServidor}</p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full bg-naf-red text-white font-bold py-3 rounded-xl hover:bg-naf-red-dark transition shadow-md cursor-pointer disabled:opacity-70 disabled:cursor-wait"
          >
            {enviando ? "Calculando..." : "Analisar vantagem tributária"}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
