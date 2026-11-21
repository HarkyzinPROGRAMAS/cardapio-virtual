import { Routes, Route, Navigate } from "react-router-dom";
import RotaProtegida from "./components/RotaProtegida.jsx";
import Cardapio from "./pages/Cardapio.jsx";
import Login from "./pages/Login.jsx";
import Pedidos from "./pages/Pedidos.jsx";
import Caixa from "./pages/Caixa.jsx";
import Produtos from "./pages/Produtos.jsx";
import Usuarios from "./pages/Usuarios.jsx";
import QrCodes from "./pages/QrCodes.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Cardapio />} />
      <Route path="/login" element={<Login />} />

      <Route element={<RotaProtegida />}>
        <Route path="/painel-pedidos" element={<Pedidos />} />
        <Route path="/qr-codes" element={<QrCodes />} />
      </Route>

      <Route element={<RotaProtegida perfis={["ADMIN", "CAIXA"]} />}>
        <Route path="/caixa" element={<Caixa />} />
      </Route>

      <Route element={<RotaProtegida perfis={["ADMIN"]} />}>
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/usuarios" element={<Usuarios />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
