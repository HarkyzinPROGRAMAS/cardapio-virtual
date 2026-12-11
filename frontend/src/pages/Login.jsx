import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Login() {
  const { usuario, entrar } = useAuth();
  const navegar = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/painel-pedidos" replace />;

  async function aoEnviar(e) {
    e.preventDefault();
    setEnviando(true);
    setMensagem("");
    try {
      const u = await entrar(email.trim(), senha);
      navegar(u.perfil === "CAIXA" ? "/caixa" : "/painel-pedidos");
    } catch (erro) {
      setMensagem(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="caixa-login">
      <h1>☕ Fazer login</h1>
      <p>Gerenciamento do Café do Garotinho</p>
      <form className="formulario" onSubmit={aoEnviar}>
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="senha">Senha</label>
        <input id="senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        <button className="btn" disabled={enviando}>{enviando ? "Entrando..." : "Entrar"}</button>
      </form>
      <p className="msg erro" role="status">{mensagem}</p>
      <Link to="/">← Voltar ao cardápio</Link>
    </div>
  );
}
