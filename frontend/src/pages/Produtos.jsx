import { useEffect, useState } from "react";
import { api, dinheiro } from "../api.js";

const CATEGORIAS = ["Cafe", "Bebidas", "Salgados", "Doces", "Extras", "Lanches", "Outros"];

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState({ nome: "", preco: "", categoria: "Cafe" });
  const [mensagem, setMensagem] = useState("");

  const carregar = () => api("/produtos").then(setProdutos).catch((e) => setMensagem(e.message));
  useEffect(() => { carregar(); }, []);

  async function criar(e) {
    e.preventDefault();
    try {
      await api("/produtos", { method: "POST", corpo: { ...form, preco: form.preco, disponivel: true } });
      setForm({ nome: "", preco: "", categoria: "Cafe" });
      setMensagem("Produto criado!");
      carregar();
    } catch (err) { setMensagem(err.message); }
  }

  async function alterar(id, corpo) {
    try {
      await api(`/produtos/${id}`, { method: "PATCH", corpo });
      carregar();
    } catch (err) { setMensagem(err.message); }
  }

  function editarPreco(p) {
    const novo = window.prompt(`Novo preço para ${p.nome}:`, p.preco);
    if (novo !== null) alterar(p.id, { preco: novo.replace(",", ".") });
  }

  return (
    <>
      <h1>🛍️ Produtos</h1>
      <form className="formulario painel-card" onSubmit={criar}>
        <h2 style={{ margin: 0 }}>Novo produto</h2>
        <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
        <input placeholder="Preço (ex.: 7.50)" value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} required />
        <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
          {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="btn">Cadastrar</button>
      </form>
      <p className="msg" role="status">{mensagem}</p>

      <table className="tabela">
        <thead><tr><th>Nome</th><th>Categoria</th><th>Preço</th><th>Disponível</th><th></th></tr></thead>
        <tbody>
          {produtos.map((p) => (
            <tr key={p.id}>
              <td>{p.nome}</td><td>{p.categoria}</td><td>{dinheiro(p.preco)}</td>
              <td><input type="checkbox" checked={p.disponivel} onChange={(e) => alterar(p.id, { disponivel: e.target.checked })} /></td>
              <td><button className="btn" onClick={() => editarPreco(p)}>Editar preço</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
