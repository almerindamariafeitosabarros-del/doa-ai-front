/* Camada de acesso à API Doa Aí. Cada função corresponde a uma rota. */
const API_URL = "http://127.0.0.1:5000";

async function requisitar(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(API_URL + caminho, {
      headers: { "Content-Type": "application/json" },
      ...opcoes,
    });
  } catch (e) {
    throw new Error("Não foi possível falar com a API. Ela está rodando na porta 5000?");
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const msg = dados.erro || (Array.isArray(dados) && dados[0]?.msg) || "Erro inesperado.";
    throw new Error(msg);
  }
  return dados;
}

const api = {
  // GET /categorias
  categorias: () => requisitar("/categorias"),
  // GET /doacoes?categoria_id&status&bairro&termo
  listarDoacoes: (filtros) => {
    const qs = new URLSearchParams(Object.entries(filtros).filter(([, v]) => v));
    return requisitar("/doacoes?" + qs);
  },
  // GET /doacao?id=
  buscarDoacao: (id) => requisitar(`/doacao?id=${id}`),
  // POST /doacao
  cadastrarDoacao: (dados) => requisitar("/doacao", { method: "POST", body: JSON.stringify(dados) }),
  // PUT /doacao/status
  mudarStatus: (id, status) =>
    requisitar("/doacao/status", { method: "PUT", body: JSON.stringify({ id, status }) }),
  // DELETE /doacao?id=
  removerDoacao: (id) => requisitar(`/doacao?id=${id}`, { method: "DELETE" }),
  // POST /interesse
  registrarInteresse: (dados) => requisitar("/interesse", { method: "POST", body: JSON.stringify(dados) }),
  // GET /estatisticas
  estatisticas: () => requisitar("/estatisticas"),
};
