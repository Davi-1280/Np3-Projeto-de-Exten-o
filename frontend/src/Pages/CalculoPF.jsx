import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import CamposSimulacao from "../components/CamposSimulacao";
import EnvioEmail from "../components/EnvioEmail";
import { simular, validarSimulacao } from "../services/simulacao";

export default function CalculoPF() {
  const [valores, setValores] = useState({ profissao: "psicologo", renda: "", custos: "", proLabore: "" });
  const [erros, setErros] = useState({});
  const [resultado, setResultado] = useState(null);
  const [erroServidor, setErroServidor] = useState("");

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) navigate("/");
  }, [token, navigate]);

  const onChange = (campo, valor) => setValores((v) => ({ ...v, [campo]: valor }));

  const calcular = async (e) => {
    e.preventDefault();
    setErroServidor("");
    setResultado(null);
    const novosErros = validarSimulacao(valores);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    try {
      const { detalhes } = await simular(valores);
      setResultado(detalhes.pf);
    } catch (err) {
      setErroServidor(err.response?.data?.error || "Erro ao processar cálculo no servidor.");
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-naf-light">
      <main className="flex-grow flex flex-col items-center justify-center p-6">
        <form onSubmit={calcular} noValidate className="w-full max-w-md bg-white rounded-3xl shadow-xl p-6 md:p-8 border border-gray-200 space-y-4">
          <h1 className="text-2xl font-bold text-center text-naf-blue">Cálculo IR Pessoa Física</h1>

          <CamposSimulacao valores={valores} onChange={onChange} erros={erros} prefixo="pf" />

          <button type="submit" className="w-full bg-naf-blue text-white font-bold py-3 rounded-xl hover:bg-[#0c1825] transition shadow-md cursor-pointer">
            Calcular
          </button>

          {erroServidor && <p role="alert" className="text-sm font-medium text-naf-red-dark">{erroServidor}</p>}

          {resultado && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5" aria-live="polite">
              <div className="space-y-2 text-sm text-naf-blue">
                <p><strong>Base de cálculo:</strong> R$ {resultado.base.toFixed(2)}</p>
                <p><strong>Faixa IRPF:</strong> {resultado.faixa}</p>
                <p><strong>Parcela a deduzir:</strong> R$ {resultado.parcelaDedutivel.toFixed(2)}</p>
                {resultado.redutor > 0 && (
                  <p><strong>Redução (Lei 15.270/2025):</strong> - R$ {resultado.redutor.toFixed(2)}</p>
                )}
              </div>
              <p className="text-lg font-bold text-naf-red-dark mt-3 pt-3 border-t border-gray-300">
                IR a pagar: R$ {resultado.imposto.toFixed(2)}
              </p>
              <EnvioEmail idPrefixo="pf-email" />
            </div>
          )}
        </form>
      </main>
      <Footer />
    </div>
  );
}
