import Footer from "../components/Footer";
import ListaFaq from "../components/ListaFaq";

export default function Faq() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-naf-light">
      <main className="flex-grow w-full max-w-3xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold text-center text-naf-blue mb-2">Perguntas frequentes</h1>
        <p className="text-center text-naf-muted mb-10 font-medium">Entenda como a calculadora funciona.</p>
        <ListaFaq />
      </main>
      <Footer />
    </div>
  );
}
