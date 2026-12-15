import { Link } from "react-router-dom";
import Footer from "../components/Footer";


export default function NotFound() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-naf-light">
      <main className="flex-grow flex flex-col items-center justify-center text-center px-4 py-16">
        <p className="text-6xl font-extrabold text-naf-red-dark mb-2" aria-hidden="true">404</p>
        <h1 className="text-2xl font-bold text-naf-blue mb-3">Página não encontrada</h1>
        <p className="text-naf-muted mb-8 max-w-md">
          O endereço que você tentou acessar não existe ou foi movido.
        </p>
        <Link to="/" className="bg-naf-blue text-white font-bold px-6 py-3 rounded-xl hover:bg-[#0c1825] transition">
          Voltar para a calculadora
        </Link>
      </main>
      <Footer />
    </div>
  );
}
