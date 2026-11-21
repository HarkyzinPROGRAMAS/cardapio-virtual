import { useCallback, useEffect, useState } from "react";
import { api, dinheiro } from "../api.js";
import { useAuth } from "../AuthContext.jsx";

const TODOS = ["Pendente", "Em preparo", "Pronto", "Finalizado", "Cancelado"];

const STATUS_POR_PERFIL = {
  ADMIN: TODOS,
  COZINHA: ["Em preparo", "Pronto"],
  ATENDENTE: ["Finalizado", "Cancelado"],
  CAIXA: ["Finalizado", "Cancelado"],
};

export default function Pedidos() {
  const { usuario } = useAuth();
  const podeCobrar = ["ADMIN", "CAIXA"].includes(usuario.perfil);
  const statusDoPerfil = STATUS_POR_PERFIL[usuario.perfil] || [];

  const [pedidos, setPedidos] = useState([]);
  const [filtro, setFiltro] = useState("");
  const [mensagem, setMensagem] = useState("Carregando pedidos...");

  const carregar = useCallback(async () => {
    try {
      const lista = await api(`/pedidos?status=${encodeURIComponent(filtro)}`);
      setPedidos(lista);
      setMensagem(lista.length ? `Pedidos encontrados: ${lista.length}.` : "Nenhum pedido encontrado.");
    } catch (e) {
      setMensagem(e.message);
    }
  }, [filtro]);

  useEffect(() => {
    carregar();
    const timer = setInterval(carregar, 30000);
    return () => clearInterval(timer);
  }, [carregar]);

  async function acao(caminho, metodo, corpo, sucesso) {
    try {
      await api(caminho, { method: metodo, corpo });
      await carregar();
      setMensagem(sucesso);
    } catch (e) {
      setMensagem(e.message);
    }
  }

  return (
    <>
      <h1>☕ Gerenciamento de pedidos</h1>
      <div className="controles">
        <label htmlFor="filtro">Filtrar por status:</label>
        <select id="filtro" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todos os pedidos</option>
          {TODOS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={carregar}>Atualizar</button>
      </div>
      <p className="msg" role="status">{mensagem}</p>

      <section className="lista-pedidos">
        {pedidos.map((p) => (
          <CardPedido key={p.id} pedido={p} podeCobrar={podeCobrar} statusDoPerfil={statusDoPerfil} acao={acao} />
        ))}
      </section>
    </>
  );
}

function CardPedido({ pedido: p, podeCobrar, statusDoPerfil, acao }) {
  const [novoStatus, setNovoStatus] = useState("");
  const [metodo, setMetodo] = useState("");
  const encerrado = p.status === "Finalizado" || p.status === "Cancelado";
  const opcoes = statusDoPerfil.filter((s) => s !== p.status);

  return (
    <article className="pedido-card">
      <h2>Pedido #{p.id} - Mesa {p.mesa}</h2>
      <p>Cliente: {p.cliente}</p>
      {p.telefone && <p>Telefone: {p.telefone}</p>}
      <p>Recebido em: {new Date(p.criado_em).toLocaleString("pt-BR")}</p>
      <ul>
        {p.itens.map((i, idx) => (
          <li key={idx}>{i.quantidade}x {i.produto} — {dinheiro(i.preco_unitario)} cada</li>
        ))}
      </ul>
      <p><strong>Total: {dinheiro(p.total)}</strong></p>
      <p>Status atual: {p.status}</p>

      {p.pagamento ? (
        <p>Pagamento concluído: {p.pagamento.metodo} — {dinheiro(p.pagamento.valor)}</p>
      ) : (
        <>
          <p>Pagamento ainda não registrado.</p>
          {podeCobrar && p.status !== "Cancelado" && (
            <div className="controles">
              <select value={metodo} onChange={(e) => setMetodo(e.target.value)} aria-label="Método de pagamento">
                <option value="" disabled>Selecione o pagamento</option>
                {["Pix", "Dinheiro", "Cartão"].map((m) => <option key={m}>{m}</option>)}
              </select>
              <button disabled={!metodo}
                onClick={() => acao(`/pedidos/${p.id}/pagamento`, "POST", { metodo }, `Pagamento do pedido #${p.id} registrado!`)}>
                Registrar pagamento
              </button>
            </div>
          )}
        </>
      )}

      {!encerrado && opcoes.length > 0 && (
        <div className="controles">
          <select value={novoStatus} onChange={(e) => setNovoStatus(e.target.value)} aria-label="Novo status">
            <option value="" disabled>Novo status</option>
            {opcoes.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button disabled={!novoStatus}
            onClick={() => acao(`/pedidos/${p.id}/status`, "PATCH", { status: novoStatus }, `Status do pedido #${p.id} atualizado!`)}>
            Salvar status
          </button>
        </div>
      )}

      {podeCobrar && (p.status === "Cancelado" || (p.status === "Finalizado" && p.pagamento)) && (
        <div className="controles">
          <button className="btn-secundario"
            onClick={() => window.confirm(`Retirar o pedido #${p.id} do painel? Ele continua salvo no histórico.`)
              && acao(`/pedidos/${p.id}/arquivar`, "PATCH", undefined, `Pedido #${p.id} retirado do painel.`)}>
            Retirar do painel
          </button>
        </div>
      )}
    </article>
  );
}