import { useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { SIMULACAO_KEY } from "../services/simulacao";

const LINKS_LOGADO = [
  { to: "/", label: "Calculadora", end: true },
  { to: "/comparativo", label: "Comparativo" },
  { to: "/historico", label: "Histórico" },
  { to: "/faq", label: "FAQ" },
  { to: "/sobre", label: "Sobre" },
];

const LINKS_VISITANTE = [
  { to: "/", label: "Início", end: true },
  { to: "/faq", label: "FAQ" },
  { to: "/sobre", label: "Sobre" },
];

const base = "block px-3 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-white";
const classeLink = ({ isActive }) =>
  `${base} ${isActive ? "bg-white text-naf-blue" : "text-white hover:bg-naf-red"}`;

export default function Navbar() {
  const navigate = useNavigate();
  useLocation(); 
  const [aberto, setAberto] = useState(false);
  const logado = !!localStorage.getItem("token");
  const links = logado ? LINKS_LOGADO : LINKS_VISITANTE;

  const sair = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem(SIMULACAO_KEY);
    setAberto(false);
    navigate("/");
  };

  return (
    <header className="w-full bg-naf-blue shadow-lg">
      <nav aria-label="Navegação principal" className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center min-h-16 py-2">
          <Link to={logado ? "/Home" : "/"} className="text-lg font-bold text-white tracking-wide focus-visible:outline-white">
            Calculadora Tributária
          </Link>

          <button
            type="button"
            className="md:hidden text-white border border-white/60 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-white cursor-pointer"
            aria-expanded={aberto}
            aria-controls="menu-principal"
            onClick={() => setAberto(!aberto)}
          >
            {aberto ? "Fechar menu" : "Menu"}
          </button>

          <div className="hidden md:flex items-center gap-1">
            <ListaLinks links={links} logado={logado} onSair={sair} onNavegar={() => setAberto(false)} />
          </div>
        </div>

        {aberto && (
          <div id="menu-principal" className="md:hidden pb-3 flex flex-col gap-1">
            <ListaLinks links={links} logado={logado} onSair={sair} onNavegar={() => setAberto(false)} />
          </div>
        )}
      </nav>
    </header>
  );
}

function ListaLinks({ links, logado, onSair, onNavegar }) {
  return (
    <>
      {links.map((l) => (
        <NavLink key={l.to} to={l.to} end={l.end} className={classeLink} onClick={onNavegar}>
          {l.label}
        </NavLink>
      ))}
      {logado ? (
        <button type="button" onClick={onSair} className={`${base} text-left text-white border-2 border-white/70 hover:bg-naf-red md:ml-3 cursor-pointer`}>
          Sair
        </button>
      ) : (
        <>
          <NavLink to="/login" className={classeLink} onClick={onNavegar}>Entrar</NavLink>
          <NavLink to="/cadastro" className={classeLink} onClick={onNavegar}>Criar conta</NavLink>
        </>
      )}
    </>
  );
}
