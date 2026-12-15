import { useState } from "react";
import { FAQS } from "../data/faqs";


export default function ListaFaq() {
  const [aberto, setAberto] = useState(null);

  return (
    <div className="space-y-4">
      {FAQS.map((faq, i) => {
        const expandido = aberto === i;
        return (
          <div key={faq.pergunta} className="bg-white border border-gray-300 rounded-2xl shadow-sm overflow-hidden">
            <h3>
              <button
                type="button"
                id={`faq-botao-${i}`}
                aria-expanded={expandido}
                aria-controls={`faq-painel-${i}`}
                onClick={() => setAberto(expandido ? null : i)}
                className="w-full flex justify-between items-center gap-3 p-5 text-left hover:bg-gray-50 transition cursor-pointer"
              >
                <span className="font-bold text-naf-blue text-base md:text-lg">{faq.pergunta}</span>
                <svg aria-hidden="true" className={`w-6 h-6 shrink-0 text-naf-red-dark transition-transform ${expandido ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </h3>
            <div id={`faq-painel-${i}`} role="region" aria-labelledby={`faq-botao-${i}`} hidden={!expandido} className="px-5 pb-5 text-gray-800 text-sm md:text-base leading-relaxed">
              {faq.resposta}
            </div>
          </div>
        );
      })}
    </div>
  );
}
