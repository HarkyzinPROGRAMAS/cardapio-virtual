import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";

const PERFIS = ["ADMIN", "CAIXA", "COZINHA", "ATENDENTE"];
const vazio = { nome: "", email: "", senha: "", perfil: "ATENDENTE" };

export default function Usuarios() {
  const { usuario: eu } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(vazio);
  const [mensagem, setMensagem] = useState("");

  const carregar = () => api("/usuarios").then(setUsuarios).catch((e) => setMensagem(e.message));
  useEffect(() => { carregar(); }, []);

  async function criar(e) {
    e.preventDefault();
    try {
      await api("/usuarios", { method: "POST", corpo: form });
      setForm(vazio);
      setMensagem("Usuário criado!");
      carregar();
    } catch (err) { setMensagem(err.message); }
  }

  async function alterar(id, corpo) {
    try {
      await api(`/usuarios/${id}`, { method: "PATCH", corpo });
      setMensagem("Usuário atualizado.");
      carregar();
    } catch (err) { setMensagem(err.message); }
  }

  return (
    <>
      <h1>👥 Usuários</h1>
      <form className="formulario painel-card" onSubmit={criar}>
        <h2 style={{ margin: 0 }}>Novo usuário</h2>
        <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
        <input type="email" placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input type="password" placeholder="Senha (mín. 8 caracteres)" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} required />
        <select value={form.perfil} onChange={(e) => setForm({ ...form, perfil: e.target.value })}>
          {PERFIS.map((p) => <option key={p}>{p}</option>)}
        </select>
        <button className="btn">Cadastrar</button>
      </form>
      <p className="msg" role="status">{mensagem}</p>

      <table className="tabela">
        <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Ativo</th></tr></thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id}>
              <td>{u.nome}</td><td>{u.email}</td>
              <td>
                <select value={u.perfil} disabled={u.id === eu.id} onChange={(e) => alterar(u.id, { perfil: e.target.value })}>
                  {PERFIS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </td>
              <td>
                <input type="checkbox" checked={u.ativo} disabled={u.id === eu.id}
                  onChange={(e) => alterar(u.id, { ativo: e.target.checked })} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
