/* Funções de interface: montam HTML a partir dos dados da API. */
const ROTULO_STATUS = { disponivel: "Disponível", reservada: "Reservada", entregue: "Entregue" };

function esc(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

function formatarData(iso) {
  if (!iso) return "";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

function diasRestantes(iso) {
  if (!iso) return null;
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + "T00:00:00") - hoje) / 86400000);
}

function seloPrazo(d) {
  if (d.expirada) return `<span class="selo selo-expirada">Expirada</span>`;
  const dias = diasRestantes(d.disponivel_ate);
  if (dias === null || d.status === "entregue") return "";
  if (dias === 0) return `<span class="selo selo-urgente">Último dia</span>`;
  if (dias <= 3) return `<span class="selo selo-urgente">${dias} dia(s)</span>`;
  return `<span class="selo">até ${formatarData(d.disponivel_ate)}</span>`;
}

function cardDoacao(d) {
  return `
    <article class="card status-${d.status} ${d.expirada ? "expirada" : ""}" data-id="${d.id}" tabindex="0">
      <div class="card-topo">
        <span class="card-icone" aria-hidden="true">${d.icone}</span>
        <span class="status">${ROTULO_STATUS[d.status]}</span>
      </div>
      <h3>${esc(d.titulo)}</h3>
      <p class="card-desc">${esc(d.descricao) || "<em>Sem detalhes</em>"}</p>
      <div class="card-rodape">
        <span>📍 ${esc(d.bairro)}</span>
        <span>× ${d.quantidade}</span>
        <span>🙋 ${d.total_interessados}</span>
      </div>
      ${seloPrazo(d)}
    </article>`;
}

function painelEstatisticas(e) {
  const itens = [
    ["Doações publicadas", e.total_doacoes],
    ["Disponíveis agora", e.por_status.disponivel],
    ["Itens entregues", e.itens_entregues],
    ["Pedidos de interesse", e.total_interessados],
    ["Bairros ativos", e.bairros_ativos.length],
  ];
  return itens.map(([rotulo, valor]) =>
    `<div class="indicador"><strong>${valor}</strong><span>${rotulo}</span></div>`).join("");
}

function detalheDoacao(d) {
  const podeInteresse = d.status === "disponivel" && !d.expirada;
  const proximo = { disponivel: "reservada", reservada: "entregue" }[d.status];
  const interesses = d.interesses.length
    ? d.interesses.map((i) => `
        <li><strong>${esc(i.nome)}</strong> · ${esc(i.contato)} <small>${i.data_pedido}</small>
        ${i.mensagem ? `<p>“${esc(i.mensagem)}”</p>` : ""}</li>`).join("")
    : `<li class="vazio">Ninguém pediu ainda.</li>`;

  return `
    <header>
      <span class="card-icone">${d.icone}</span>
      <div><small>${esc(d.categoria)} · publicada em ${d.data_cadastro}</small><h2>${esc(d.titulo)}</h2></div>
      <button type="button" class="fechar" data-fechar aria-label="Fechar">×</button>
    </header>
    <p>${esc(d.descricao) || "<em>Sem detalhes</em>"}</p>
    <dl class="ficha">
      <div><dt>Quantidade</dt><dd>${d.quantidade}</dd></div>
      <div><dt>Bairro</dt><dd>${esc(d.bairro)}</dd></div>
      <div><dt>Doador(a)</dt><dd>${esc(d.doador)}</dd></div>
      <div><dt>Contato</dt><dd>${esc(d.contato)}</dd></div>
      <div><dt>Status</dt><dd><span class="status status-${d.status}">${ROTULO_STATUS[d.status]}</span> ${seloPrazo(d)}</dd></div>
    </dl>

    <div class="trilha">
      ${["disponivel", "reservada", "entregue"].map((s) =>
        `<span class="passo ${s === d.status ? "atual" : ""}">${ROTULO_STATUS[s]}</span>`).join("<i>→</i>")}
    </div>

    <div class="acoes">
      ${proximo ? `<button class="btn" data-acao="status" data-status="${proximo}">Marcar como ${ROTULO_STATUS[proximo].toLowerCase()}</button>` : ""}
      ${d.status === "reservada" ? `<button class="btn btn-leve" data-acao="status" data-status="disponivel">Liberar de novo</button>` : ""}
      <button class="btn btn-perigo" data-acao="remover">Remover</button>
    </div>

    <h3>Interessados (${d.interesses.length})</h3>
    <ul class="interesses">${interesses}</ul>

    ${podeInteresse ? `
    <form id="form-interesse" class="form-interesse">
      <h3>Quero receber</h3>
      <div class="linha">
        <input name="nome" placeholder="Seu nome" required minlength="2" maxlength="60">
        <input name="contato" placeholder="Telefone ou e‑mail" required minlength="5" maxlength="60">
      </div>
      <textarea name="mensagem" rows="2" maxlength="300" placeholder="Conte por que precisa (opcional)"></textarea>
      <button class="btn btn-destaque" type="submit">Enviar pedido</button>
    </form>` : `<p class="aviso-fixo">Esta doação não está recebendo novos pedidos.</p>`}
  `;
}
