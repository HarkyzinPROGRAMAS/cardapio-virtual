import { useCallback, useEffect, useState } from "react";
import { api, dinheiro } from "../api.js";

const hojeISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export default function Caixa() {
  const [data, setData] = useState(hojeISO());
  const [resumo, setResumo] = useState(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    try {
      setResumo(await api(`/caixa/resumo?data=${data}`));
      setErro("");
    } catch (e) {
      setErro(e.message);
    }
  }, [data]);

  useEffect(() => {
    carregar();
    const timer = setInterval(carregar, 30000);
    return () => clearInterval(timer);
  }, [carregar]);

  const maior = resumo ? Math.max(...resumo.ultimos_7_dias.map((d) => Number(d.total)), 1) : 1;

  return (
    <>
      <h1>💰 Caixa</h1>
      <div className="controles">
        <label htmlFor="data">Dia:</label>
        <input id="data" type="date" value={data} max={hojeISO()} onChange={(e) => setData(e.target.value)} />
        <button onClick={carregar}>Atualizar</button>
      </div>
      {erro && <p className="msg erro">{erro}</p>}

      {resumo && (
        <>
          <div className="grade-cards">
            <div className="painel-card">
              <p className="rotulo-card">Total apurado</p>
              <p className="numero-grande">{dinheiro(resumo.total_apurado)}</p>
            </div>
            <div className="painel-card">
              <p className="rotulo-card">Pagamentos</p>
              <p className="numero-grande">{resumo.quantidade_pagamentos}</p>
            </div>
            <div className="painel-card">
              <p className="rotulo-card">Ticket médio</p>
              <p className="numero-grande">{dinheiro(resumo.ticket_medio)}</p>
            </div>
            <div className="painel-card">
              <p className="rotulo-card">A receber (pedidos em aberto: {resumo.pedidos_aguardando_pagamento})</p>
              <p className="numero-grande">{dinheiro(resumo.valor_a_receber)}</p>
            </div>
            <div className="painel-card">
              <p className="rotulo-card">Cancelados no dia</p>
              <p className="numero-grande">{resumo.pedidos_cancelados}</p>
            </div>
          </div>

          <div className="grade-cards">
            {resumo.por_metodo.map((m) => (
              <div className="painel-card" key={m.metodo}>
                <p className="rotulo-card">{m.metodo} ({m.quantidade})</p>
                <p className="numero-grande">{dinheiro(m.total)}</p>
              </div>
            ))}
          </div>

          <div className="painel-card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginTop: 0 }}>Últimos 7 dias</h2>
            <div className="barras">
              {resumo.ultimos_7_dias.map((d) => (
                <div key={d.data} style={{ flex: 1 }}>
                  <div className={`barra ${d.data === resumo.data ? "hoje" : ""}`}
                    style={{ height: `${(Number(d.total) / maior) * 120}px` }} title={dinheiro(d.total)} />
                  <div className="barra-rotulo">{d.data.slice(8, 10)}/{d.data.slice(5, 7)}</div>
                </div>
              ))}
            </div>
          </div>

          <h2>Pagamentos do dia</h2>
          {resumo.pagamentos.length === 0 ? (
            <p>Nenhum pagamento registrado neste dia.</p>
          ) : (
            <table className="tabela">
              <thead><tr><th>Hora</th><th>Pedido</th><th>Mesa</th><th>Cliente</th><th>Método</th><th>Valor</th></tr></thead>
              <tbody>
                {resumo.pagamentos.map((p) => (
                  <tr key={p.pedido_id}>
                    <td>{new Date(p.pago_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</td>
                    <td>#{p.pedido_id}</td><td>{p.mesa}</td><td>{p.cliente}</td><td>{p.metodo}</td><td>{dinheiro(p.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </>
  );
}