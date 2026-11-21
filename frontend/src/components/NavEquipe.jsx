import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

const LINKS = [
  { para: "/painel-pedidos", texto: "Pedidos", perfis: ["ADMIN", "CAIXA", "COZINHA", "ATENDENTE"] },
  { para: "/caixa", texto: "Caixa", perfis: ["ADMIN", "CAIXA"] },
  { para: "/produtos", texto: "Produtos", perfis: ["ADMIN"] },
  { para: "/usuarios", texto: "Usuários", perfis: ["ADMIN"] },
  { para: "/qr-codes", texto: "QR Codes", perfis: ["ADMIN", "CAIXA", "COZINHA", "ATENDENTE"] },
];

export default function NavEquipe() {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();

  async function aoSair() {
    await sair();
    navegar("/login");
  }

  return (
    <nav className="nav-equipe">
      <strong>☕ Café do Garotinho</strong>
      {LINKS.filter((l) => l.perfis.includes(usuario.perfil)).map((l) => (
        <NavLink key={l.para} to={l.para} className={({ isActive }) => (isActive ? "ativo" : "")}>
          {l.texto}
        </NavLink>
      ))}
      <span className="espaco" />
      <span>{usuario.nome} ({usuario.perfil})</span>
      <button className="btn btn-secundario" onClick={aoSair}>Sair</button>
    </nav>
  );
}
