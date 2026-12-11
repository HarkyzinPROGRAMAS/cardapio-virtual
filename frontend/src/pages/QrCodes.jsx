import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function QrCodes() {
  const [mesas, setMesas] = useState([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api("/qr-codes").then(setMesas).catch((e) => setErro(e.message));
  }, []);

  return (
    <>
      <h1>☕ QR Codes das mesas</h1>
      <p>Escaneie o código para acessar o cardápio da mesa correspondente.</p>
      <div className="controles no-print">
        <button onClick={() => window.print()}>Imprimir QR Codes</button>
      </div>
      {erro && <p className="msg erro">{erro}</p>}
      <div className="grade-qr">
        {mesas.map((m) => (
          <article className="mesa-qr" key={m.numero}>
            <h2>Mesa {m.numero}</h2>
            <img src={`data:image/png;base64,${m.imagem}`} alt={`QR Code da mesa ${m.numero}`} />
            <p>Escaneie para fazer seu pedido.</p>
          </article>
        ))}
      </div>
    </>
  );
}
