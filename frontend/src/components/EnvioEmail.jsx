import { useState } from "react";


export default function EnvioEmail({ idPrefixo = "email" }) {
  const [mostrar, setMostrar] = useState(false);
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);

  const enviar = () => {
    if (!email.includes("@")) {
      setErro(true);
      setMensagem("Por favor, insira um e-mail válido.");
      return;
    }
    setErro(false);
    setMensagem(`Resultados enviados para ${email} com sucesso!`);
    setEmail("");
  };

  return (
    <div className="mt-5 pt-3 border-t border-gray-300">
      <p className="text-sm font-medium text-naf-blue mb-3 text-center">Deseja receber os resultados por e-mail?</p>
      <div className="flex gap-3 justify-center">
        <button type="button" onClick={() => setMostrar(true)} className="bg-naf-blue text-white px-5 py-2 rounded-xl hover:bg-[#0c1825] transition text-sm font-medium cursor-pointer">
          Sim
        </button>
        <button type="button" onClick={() => { setMostrar(false); setMensagem(""); }} className="bg-white border border-gray-400 text-naf-blue px-5 py-2 rounded-xl hover:bg-gray-100 transition text-sm font-medium cursor-pointer">
          Não
        </button>
      </div>

      {mostrar && (
        <div className="mt-4 space-y-3">
          <label htmlFor={`${idPrefixo}-input`} className="block text-sm font-medium text-naf-blue">
            Seu e-mail
          </label>
          <input
            id={`${idPrefixo}-input`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contato@exemplo.com"
            className="w-full border border-gray-400 px-4 py-2 rounded-xl text-sm focus:ring-2 focus:ring-naf-red"
          />
          <button type="button" onClick={enviar} className="w-full bg-naf-red text-white py-2 rounded-xl hover:bg-naf-red-dark transition text-sm font-bold cursor-pointer">
            Enviar resultados
          </button>
        </div>
      )}

      <p role="status" className={`mt-3 text-sm font-bold text-center ${erro ? "text-naf-red-dark" : "text-green-800"}`}>
        {mensagem}
      </p>
    </div>
  );
}
