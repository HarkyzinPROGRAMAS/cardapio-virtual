import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import NavEquipe from "./NavEquipe.jsx";

export default function RotaProtegida({ perfis = [] }) {
  const { usuario, carregando } = useAuth();

  if (carregando) return <p>Carregando...</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (perfis.length && !perfis.includes(usuario.perfil)) {
    return <Navigate to="/painel-pedidos" replace />;
  }

  return (
    <>
      <NavEquipe />
      <main className="pagina-equipe">
        <Outlet />
      </main>
    </>
  );
}
