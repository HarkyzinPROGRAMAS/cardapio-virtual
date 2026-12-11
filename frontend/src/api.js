export async function api(caminho, { method = "GET", corpo } = {}) {
  const resposta = await fetch(`/api${caminho}`, {
    method,
    credentials: "same-origin",
    headers: corpo ? { "Content-Type": "application/json" } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
  }

  if (!resposta.ok) {
    const erro = new Error(dados?.erro || "Não foi possível completar a ação.");
    erro.status = resposta.status;
    throw erro;
  }

  return dados;
}

export const dinheiro = (v) =>
  Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });