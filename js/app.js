/* Controle da SPA: estado, eventos e chamadas à API. */
const estado = { categoria_id: "", status: "", termo: "", bairro: "", detalheId: null };
const $ = (sel) => document.querySelector(sel);

function avisar(msg, tipo = "ok") {
  const el = $("#aviso");
  el.textContent = msg;
  el.className = `aviso visivel ${tipo}`;
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => (el.className = "aviso"), 3500);
}

async function carregarEstatisticas() {
  const e = await api.estatisticas();
  $("#painel").innerHTML = painelEstatisticas(e);
}

async function carregarCategorias() {
  const { categorias } = await api.categorias();
  const total = categorias.reduce((s, c) => s + c.total_disponiveis, 0);
  $("#lista-categorias").innerHTML =
    `<li><button class="cat ${estado.categoria_id === "" ? "ativa" : ""}" data-id="">🌐 Todas <b>${total}</b></button></li>` +
    categorias.map((c) => `<li><button class="cat ${String(c.id) === estado.categoria_id ? "ativa" : ""}" data-id="${c.id}">
      ${c.icone} ${c.nome} <b>${c.total_disponiveis}</b></button></li>`).join("");
  $("#select-categoria").innerHTML = categorias
    .map((c) => `<option value="${c.id}">${c.icone} ${c.nome}</option>`).join("");
}

async function carregarDoacoes() {
  const { total, doacoes } = await api.listarDoacoes(estado);
  $("#resumo").textContent = total === 1 ? "1 doação encontrada" : `${total} doações encontradas`;
  $("#grade").innerHTML = doacoes.length
    ? doacoes.map(cardDoacao).join("")
    : `<div class="vazio-grande">Nada por aqui ainda. Que tal ser a primeira pessoa a doar? 💛</div>`;
}

async function atualizarTudo() {
  try {
    await Promise.all([carregarEstatisticas(), carregarCategorias(), carregarDoacoes()]);
  } catch (e) {
    avisar(e.message, "erro");
  }
}

async function abrirDetalhe(id) {
  try {
    const d = await api.buscarDoacao(id);
    estado.detalheId = id;
    $("#detalhe-conteudo").innerHTML = detalheDoacao(d);
    $("#modal-detalhe").hidden = false;
  } catch (e) {
    avisar(e.message, "erro");
  }
}

function fechar(el) { el.closest(".gaveta, .modal").hidden = true; }

/* ---------------- eventos ---------------- */
$("#lista-categorias").addEventListener("click", (ev) => {
  const btn = ev.target.closest(".cat");
  if (!btn) return;
  estado.categoria_id = btn.dataset.id;
  atualizarTudo();
});

document.querySelectorAll(".aba").forEach((aba) =>
  aba.addEventListener("click", () => {
    document.querySelectorAll(".aba").forEach((a) => a.classList.remove("ativa"));
    aba.classList.add("ativa");
    estado.status = aba.dataset.status;
    carregarDoacoes().catch((e) => avisar(e.message, "erro"));
  }));

let espera;
$("#form-filtros").addEventListener("input", () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    estado.termo = $("#filtro-termo").value.trim();
    estado.bairro = $("#filtro-bairro").value.trim();
    carregarDoacoes().catch((e) => avisar(e.message, "erro"));
  }, 300);
});
$("#form-filtros").addEventListener("submit", (ev) => ev.preventDefault());

$("#grade").addEventListener("click", (ev) => {
  const card = ev.target.closest(".card");
  if (card) abrirDetalhe(card.dataset.id);
});
$("#grade").addEventListener("keydown", (ev) => {
  const card = ev.target.closest(".card");
  if (card && ev.key === "Enter") abrirDetalhe(card.dataset.id);
});

document.addEventListener("click", (ev) => {
  if (ev.target.matches("[data-fechar]")) fechar(ev.target);
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") document.querySelectorAll(".gaveta, .modal").forEach((m) => (m.hidden = true));
});

$("#btn-nova").addEventListener("click", () => {
  $("#input-data").min = new Date().toISOString().slice(0, 10);
  $("#gaveta-nova").hidden = false;
  $("#form-doacao [name=titulo]").focus();
});

$("#form-doacao").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const dados = Object.fromEntries(new FormData(ev.target));
  dados.categoria_id = Number(dados.categoria_id);
  dados.quantidade = Number(dados.quantidade);
  if (!dados.disponivel_ate) delete dados.disponivel_ate;
  try {
    const nova = await api.cadastrarDoacao(dados);
    ev.target.reset();
    fechar(ev.target);
    avisar(`“${nova.titulo}” publicada. Obrigado por doar!`);
    await atualizarTudo();
  } catch (e) {
    avisar(e.message, "erro");
  }
});

$("#detalhe-conteudo").addEventListener("click", async (ev) => {
  const btn = ev.target.closest("[data-acao]");
  if (!btn) return;
  const id = Number(estado.detalheId);
  try {
    if (btn.dataset.acao === "status") {
      await api.mudarStatus(id, btn.dataset.status);
      avisar("Status atualizado.");
      await abrirDetalhe(id);
    } else if (btn.dataset.acao === "remover") {
      if (!confirm("Remover esta doação e todos os pedidos ligados a ela?")) return;
      await api.removerDoacao(id);
      $("#modal-detalhe").hidden = true;
      avisar("Doação removida.");
    }
    await atualizarTudo();
  } catch (e) {
    avisar(e.message, "erro");
  }
});

$("#detalhe-conteudo").addEventListener("submit", async (ev) => {
  if (ev.target.id !== "form-interesse") return;
  ev.preventDefault();
  const dados = Object.fromEntries(new FormData(ev.target));
  dados.doacao_id = Number(estado.detalheId);
  try {
    await api.registrarInteresse(dados);
    avisar("Pedido enviado! O doador verá seu contato.");
    await abrirDetalhe(estado.detalheId);
    await atualizarTudo();
  } catch (e) {
    avisar(e.message, "erro");
  }
});

atualizarTudo();
