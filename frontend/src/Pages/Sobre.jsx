import Footer from "../components/Footer";
import { EMAIL_NAF } from "../utils/contato";


export default function Sobre() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-naf-light">
      <main className="flex-grow w-full max-w-3xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold text-center text-naf-blue mb-8">Sobre o NAF</h1>

        <section aria-labelledby="sobre-naf" className="bg-white rounded-2xl shadow p-6 border border-gray-200 mb-6">
          <h2 id="sobre-naf" className="text-xl font-bold text-naf-blue mb-3">Núcleo de Apoio Contábil e Fiscal</h2>
          <p className="text-gray-800 leading-relaxed">
            O NAF da Universidade Christus (Unichristus) oferece orientação contábil e fiscal gratuita à comunidade,
            com o acompanhamento de professores. Esta calculadora foi criada para ajudar profissionais autônomos
            a comparar os encargos entre Pessoa Física e Pessoa Jurídica.
          </p>
        </section>

        <section aria-labelledby="contato-naf" className="bg-white rounded-2xl shadow p-6 border border-gray-200">
          <h2 id="contato-naf" className="text-xl font-bold text-naf-blue mb-3">Contato por e-mail</h2>
          <p className="text-gray-800 mb-4">Ficou com dúvidas sobre a sua simulação? Envie uma mensagem para o NAF:</p>
          <a
            href={`mailto:${EMAIL_NAF}?subject=D%C3%BAvida%20sobre%20a%20Calculadora%20Tribut%C3%A1ria`}
            className="inline-block bg-naf-red text-white font-bold px-6 py-3 rounded-xl hover:bg-naf-red-dark transition break-all"
          >
            {EMAIL_NAF}
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
