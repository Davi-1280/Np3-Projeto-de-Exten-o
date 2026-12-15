import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import html2pdf from "html2pdf.js";
import Footer from "../components/Footer";
import BlocoFatorR from "../components/BlocoFatorR";
import EnvioEmail from "../components/EnvioEmail";
import { SIMULACAO_KEY } from "../services/simulacao";

const COR_PF = "#1d4ed8";
const COR_PJ = "#166534";
const brl = (n) => `R$ ${Number(n).toFixed(2)}`;

function lerSimulacaoSalva() {
  try {
    return JSON.parse(sessionStorage.getItem(SIMULACAO_KEY));
  } catch {
    return null;
  }
}


export default function Comparativo() {
  const location = useLocation();
  const [gerandoPdf, setGerandoPdf] = useState(false);
  const [emitidoEm] = useState(() => new Date().toLocaleString("pt-BR"));
  const token = localStorage.getItem("token");
  const dados = location.state ?? lerSimulacaoSalva();

  
  if (!token || !dados?.detalhes) {
    return <Navigate to="/" replace />;
  }

  const { pf, pj, fatorR } = dados.detalhes;
  const { melhorOpcao, economiaMensal } = dados.simulacao;
  const profissao = dados.simulacao.profissao.codigo;
  const sigla = melhorOpcao.includes("PJ") ? "PJ" : "PF";
  const corVencedora = sigla === "PJ" ? COR_PJ : COR_PF;
  const maior = Math.max(pf.imposto, pj.total, 1);

  const gerarPDF = async () => {
    setGerandoPdf(true);
    const elemento = document.getElementById("resultado-comparativo");
    try {
      await html2pdf()
        .set({
          margin: 10,
          filename: `Comparativo_Tributario_${profissao}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff", scrollY: 0 },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(elemento)
        .save();
    } catch (error) {
      console.error("Falha ao processar o arquivo PDF:", error);
      alert("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      setGerandoPdf(false);
    }
  };

  const memoria = [
    { tributo: "IRPF (Pessoa Física)", base: pf.base, aliquota: pf.faixa, deducao: pf.parcelaDedutivel, reducao: pf.redutor, valor: pf.imposto },
    { tributo: "Simples Nacional (Pessoa Jurídica)", base: dados.simulacao.rendaMensal, aliquota: pj.aliquota, deducao: 0, valor: pj.simples },
    { tributo: "INSS sobre o pró-labore (Pessoa Jurídica)", base: pj.salarioBase, aliquota: "11%", deducao: 0, valor: pj.inss },
  ];

  const barras = [
    { rotulo: "Pessoa Física (PF)", valor: pf.imposto, cor: COR_PF },
    { rotulo: "Pessoa Jurídica (PJ)", valor: pj.total, cor: COR_PJ },
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-naf-light">
      <main className="flex-grow flex flex-col items-center py-10 px-4">
        <h1 className="text-2xl md:text-3xl font-bold text-naf-blue text-center mb-6">Resultado do comparativo</h1>

        <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-gray-200">
          <div id="resultado-comparativo" className="p-6 md:p-8 bg-white rounded-t-3xl">
            <div className="mb-6 pb-4 border-b-2 border-naf-blue text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-naf-blue">
                Universidade Christus · Núcleo de Apoio Contábil e Fiscal (NAF)
              </p>
              <p className="text-lg font-bold text-naf-blue mt-1">Comparativo tributário: Pessoa Física x Pessoa Jurídica</p>
              <p className="text-sm text-naf-muted mt-1">Emitido em: <strong>{emitidoEm}</strong></p>
              <p className="text-xs text-gray-800 mt-2">
                Aviso: os valores apresentados são estimativas e não substituem a orientação de um contador habilitado.
              </p>
            </div>

            <p className="text-sm text-naf-muted mb-4">
              Profissão: <strong>{dados.simulacao.profissao.nome}</strong> · Renda mensal: <strong>{brl(dados.simulacao.rendaMensal)}</strong> · Custos: <strong>{brl(dados.simulacao.custosMensais ?? 0)}</strong>
            </p>

            <div className="mb-8 p-6 rounded-2xl border-2 text-center" style={{ borderColor: corVencedora, backgroundColor: sigla === "PJ" ? "#f0fdf4" : "#eff6ff" }}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">A melhor opção para você é:</h2>
              <p className="text-2xl md:text-3xl font-extrabold mb-2" style={{ color: corVencedora }}>{melhorOpcao}</p>
              <p className="text-gray-800 font-medium">
                Atuando como {sigla}, você tem uma <strong className="underline">economia de {brl(economiaMensal)}</strong> todos os meses.
              </p>
            </div>

            <h2 className="text-center font-bold text-naf-blue mb-4 uppercase tracking-wider text-sm">Resumo detalhado dos cálculos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section aria-labelledby="titulo-pf" className="p-5 rounded-xl border-2" style={{ borderColor: sigla === "PF" ? COR_PF : "#d1d5db" }}>
                <h3 id="titulo-pf" className="font-bold text-xl text-naf-blue mb-4 border-b border-gray-300 pb-2">
                  Pessoa Física (PF) {sigla === "PF" && <span className="ml-2 text-xs bg-blue-50 text-blue-800 px-2 py-1 rounded-full uppercase">Recomendado</span>}
                </h3>
                <dl className="space-y-3 text-sm text-gray-800">
                  <div className="flex justify-between gap-2"><dt>Base de cálculo:</dt><dd className="font-semibold">{brl(pf.base)}</dd></div>
                  <div className="flex justify-between gap-2"><dt>Faixa IRPF:</dt><dd className="font-semibold">{pf.faixa}</dd></div>
                  <div className="flex justify-between gap-2"><dt>Dedução permitida:</dt><dd className="font-semibold text-green-800">- {brl(pf.parcelaDedutivel)}</dd></div>
                  {pf.redutor > 0 && (
                    <div className="flex justify-between gap-2"><dt>Redução (Lei 15.270/2025):</dt><dd className="font-semibold text-green-800">- {brl(pf.redutor)}</dd></div>
                  )}
                </dl>
                <p className="mt-5 pt-3 border-t border-gray-300 flex justify-between items-end">
                  <span className="font-bold text-naf-blue">Custo mensal:</span>
                  <span className="text-2xl font-black text-naf-red-dark">{brl(pf.imposto)}</span>
                </p>
              </section>

              <section aria-labelledby="titulo-pj" className="p-5 rounded-xl border-2" style={{ borderColor: sigla === "PJ" ? COR_PJ : "#d1d5db" }}>
                <h3 id="titulo-pj" className="font-bold text-xl text-naf-blue mb-4 border-b border-gray-300 pb-2">
                  Pessoa Jurídica (PJ) {sigla === "PJ" && <span className="ml-2 text-xs bg-green-50 text-green-800 px-2 py-1 rounded-full uppercase">Recomendado</span>}
                </h3>
                <dl className="space-y-3 text-sm text-gray-800">
                  <div className="flex justify-between gap-2"><dt>Simples ({pj.aliquota}):</dt><dd className="font-semibold">{brl(pj.simples)}</dd></div>
                  <div className="flex justify-between gap-2"><dt>Pró-labore base:</dt><dd className="font-semibold">{brl(pj.salarioBase)}</dd></div>
                  <div className="flex justify-between gap-2"><dt>INSS mensal (11%):</dt><dd className="font-semibold">{brl(pj.inss)}</dd></div>
                </dl>
                <BlocoFatorR fatorR={fatorR} />
                <p className="mt-3 text-xs text-gray-700">
                  Transição LC 214/2025 (2026): CBS {brl(pj.transicao.valorCbs)} e IBS {brl(pj.transicao.valorIbs)}{" "}
                  {pj.transicao.incluidoNoTotal ? "somados ao total." : "apenas destacados, sem recolhimento."}
                </p>
                <p className="mt-5 pt-3 border-t border-gray-300 flex justify-between items-end">
                  <span className="font-bold text-naf-blue">Custo mensal:</span>
                  <span className="text-2xl font-black text-naf-red-dark">{brl(pj.total)}</span>
                </p>
              </section>
            </div>

            <h2 className="text-center font-bold text-naf-blue mt-8 mb-4 uppercase tracking-wider text-sm">Gráfico comparativo mensal</h2>
            <div role="img" aria-label={`Gráfico de barras: Pessoa Física paga ${brl(pf.imposto)} e Pessoa Jurídica paga ${brl(pj.total)} por mês`} className="space-y-3">
              {barras.map((b) => (
                <div key={b.rotulo}>
                  <div className="flex justify-between text-sm text-gray-800 mb-1">
                    <span>{b.rotulo}</span>
                    <span className="font-semibold">{brl(b.valor)}</span>
                  </div>
                  <div className="w-full h-6 bg-gray-200 rounded">
                    <div className="h-6 rounded" style={{ width: `${Math.max((b.valor / maior) * 100, 1)}%`, backgroundColor: b.cor }} />
                  </div>
                </div>
              ))}
            </div>

            <h2 className="text-center font-bold text-naf-blue mt-8 mb-4 uppercase tracking-wider text-sm">Memória de cálculo</h2>
            <ul className="space-y-3">
              {memoria.map((t) => (
                <li key={t.tributo} className="p-4 rounded-xl border border-gray-300">
                  <h3 className="font-bold text-naf-blue text-sm mb-2">{t.tributo}</h3>
                  <dl className="space-y-1 text-sm text-gray-800">
                    <div className="flex justify-between gap-2"><dt>Base de cálculo:</dt><dd className="font-semibold">{brl(t.base)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>Alíquota aplicada:</dt><dd className="font-semibold text-right">{t.aliquota}</dd></div>
                    {t.deducao > 0 && (
                      <div className="flex justify-between gap-2"><dt>Parcela a deduzir:</dt><dd className="font-semibold">- {brl(t.deducao)}</dd></div>
                    )}
                    {t.reducao > 0 && (
                      <div className="flex justify-between gap-2"><dt>Redução (Lei 15.270/2025):</dt><dd className="font-semibold">- {brl(t.reducao)}</dd></div>
                    )}
                    <div className="flex justify-between gap-2 pt-1 border-t border-gray-200"><dt>Valor do tributo:</dt><dd className="font-bold">{brl(t.valor)}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-gray-800">
              Total mensal PF: <strong>{brl(pf.imposto)}</strong> · Total mensal PJ (Simples + INSS): <strong>{brl(pj.total)}</strong>
            </p>
          </div>

          <div className="px-6 md:px-8 pb-8 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={gerarPDF}
              disabled={gerandoPdf}
              className="w-full bg-naf-blue text-white font-bold py-3 rounded-xl hover:bg-[#0c1825] transition shadow-md cursor-pointer disabled:opacity-70 disabled:cursor-wait"
            >
              {gerandoPdf ? "Processando e baixando PDF..." : "Baixar relatório em PDF"}
            </button>

            <EnvioEmail idPrefixo="comparativo-email" />

            <p className="text-center mt-6">
              <Link to="/" className="font-bold text-naf-red-dark underline">Fazer nova simulação</Link>
            </p>
          </div>

          <div className="px-6 md:px-8 pb-8 pt-6 border-t border-gray-200">
            <h2 className="text-center font-bold text-naf-blue uppercase tracking-wider text-sm mb-1">Conteúdo recomendado para você</h2>
            <p className="text-sm text-naf-muted text-center mb-4">Vídeo do Sebrae para entender melhor o regime {sigla}.</p>
            <div className="aspect-video w-full max-w-2xl mx-auto rounded-xl overflow-hidden shadow-lg border border-gray-200">
              <iframe
                className="w-full h-full"
                loading="lazy"
                src={sigla === "PJ" ? "https://www.youtube.com/embed/yMlNDLDlk2c" : "https://www.youtube.com/embed/QtPQq3di4xI"}
                title={sigla === "PJ" ? "Como funciona o Simples Nacional" : "Como fazer o Carnê-Leão e Livro Caixa"}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>  
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
