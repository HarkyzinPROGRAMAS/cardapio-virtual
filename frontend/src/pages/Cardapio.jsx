import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, dinheiro } from "../api.js";

const TITULOS = { Cafe: "☕ CAFÉS" };

export default function Cardapio() {
  const [params] = useSearchParams();
  const mesaDaUrl = params.get("mesa") || "";

  const [produtos, setProdutos] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [nome, setNome] = useState("");
  const [mesa, setMesa] = useState(mesaDaUrl);
  const [telefone, setTelefone] = useState("");
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    api("/produtos").then(setProdutos).catch((e) => setMensagem(e.message));
  }, []);

  const categorias = useMemo(() => {
    const mapa = {};
    produtos.forEach((p) => (mapa[p.categoria] ??= []).push(p));
    return Object.entries(mapa);
  }, [produtos]);

  const total = carrinho.reduce((soma, i) => soma + i.preco * i.quantidade, 0);

  function adicionar(p) {
    setCarrinho((atual) => {
      const existe = atual.find((i) => i.id === p.id);
      if (existe) return atual.map((i) => (i.id === p.id ? { ...i, quantidade: i.quantidade + 1 } : i));
      return [...atual, { id: p.id, nome: p.nome, preco: Number(p.preco), quantidade: 1 }];
    });
  }

  const alterar = (id, delta) =>
    setCarrinho((atual) =>
      atual.map((i) => (i.id === id ? { ...i, quantidade: Math.max(1, i.quantidade + delta) } : i))
    );

  const remover = (id) => setCarrinho((atual) => atual.filter((i) => i.id !== id));

  function mascararTelefone(valor) {
    const n = valor.replace(/\D/g, "").slice(0, 11);
    if (n.length > 7) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
    if (n.length > 2) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
    if (n.length > 0) return `(${n}`;
    return "";
  }

  async function finalizar(e) {
    e.preventDefault();
    if (!carrinho.length) return setMensagem("Adicione pelo menos um item ao pedido.");

    try {
      const { pedido } = await api("/pedidos", {
        method: "POST",
        corpo: {
          numero_mesa: Number(mesa),
          nome_cliente: nome.trim(),
          telefone_cliente: telefone.trim(),
          itens: carrinho.map((i) => ({ produto_id: i.id, quantidade: i.quantidade })),
        },
      });
      setMensagem(`Pedido #${pedido.id} enviado com sucesso! Total: ${dinheiro(pedido.total)}`);
      setCarrinho([]);
      setNome("");
      setTelefone("");
      if (!mesaDaUrl) setMesa("");
    } catch (erro) {
      setMensagem(erro.message);
    }
  }

  return (
    <>
      <header className="topo">
        <div className="marca">
          <div className="icone-cafe">☕</div>
          <h1>Café do Garotinho</h1>
          <span>QUALIDADE • SABOR • SEMPRE</span>
        </div>
        <div className="slogan">
          <p>Aqui o café tem mais sabor...</p>
          <p>e a resenha também!</p>
        </div>
        <div className="destaque">
          <p>CAFÉ FORTE,</p>
          <p>COMIDA BOA,</p>
          <p>E MUITA ENERGIA!</p>
          <span>☕</span>
        </div>
        <Link to="/login" className="acesso-equipe">Área da equipe</Link>
      </header>

      <main>
        <section className="cardapio">
          {categorias.length === 0 && <p>Nenhum produto cadastrado no momento.</p>}
          {categorias.map(([categoria, itens]) => (
            <article className="categoria" key={categoria}>
              <h2>{TITULOS[categoria] || categoria.toUpperCase()}</h2>
              <div className="itens">
                {itens.map((p) => (
                  <div className="item" key={p.id}>
                    <span>{p.nome}</span>
                    <b>{dinheiro(p.preco)}</b>
                    {p.disponivel ? (
                      <button aria-label={`Adicionar ${p.nome}`} onClick={() => adicionar(p)}>+</button>
                    ) : (
                      <span className="indisponivel">Indisponível</span>
                    )}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>

        <section className="carrinho">
          <h2>🛒 Seu pedido</h2>
          {carrinho.length === 0 && <p>Você ainda não adicionou nenhum item.</p>}
          <ul id="lista-carrinho">
            {carrinho.map((i) => (
              <li key={i.id}>
                <span>{i.nome}</span>
                <button aria-label="Diminuir" disabled={i.quantidade === 1} onClick={() => alterar(i.id, -1)}>-</button>
                <span>{i.quantidade}</span>
                <button aria-label="Aumentar" onClick={() => alterar(i.id, 1)}>+</button>
                <span>{dinheiro(i.preco * i.quantidade)}</span>
                <button aria-label={`Remover ${i.nome}`} onClick={() => remover(i.id)}>×</button>
              </li>
            ))}
          </ul>
          <div className="total"><span>Total</span><strong>{dinheiro(total)}</strong></div>
          <button className="botao-limpar" onClick={() => setCarrinho([])}>Limpar pedido</button>

          <h3>Finalizar pedido</h3>
          <form className="formulario" onSubmit={finalizar}>
            <label htmlFor="nome-cliente">Nome do cliente</label>
            <input id="nome-cliente" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Digite seu nome" required />

            <label htmlFor="numero-mesa">Número da mesa</label>
            <input id="numero-mesa" type="number" min="1" max="10" step="1" value={mesa}
              onChange={(e) => setMesa(e.target.value)} readOnly={!!mesaDaUrl} placeholder="Ex.: 3" required />

            <label htmlFor="telefone-cliente">Telefone (opcional)</label>
            <input id="telefone-cliente" type="tel" inputMode="numeric" maxLength={15} value={telefone}
              onChange={(e) => setTelefone(mascararTelefone(e.target.value))} placeholder="(83) 99999-9999" />

            <button className="btn">Finalizar pedido</button>
          </form>
          <p className="msg" role="status">{mensagem}</p>
        </section>
      </main>

      <footer>
        <p>☕ Café do Garotinho ☕</p>
        <span>QUALIDADE • SABOR • SEMPRE</span>
        <p className="rodape-final">Feito com café e uma boa resenha!</p>
      </footer>
    </>
  );
}
