# Doa Aí — Front-end

Interface web do **Doa Aí**, uma rede de doações entre vizinhos. Quem tem algo sobrando (alimentos, roupas, móveis, livros…) publica a doação; quem precisa encontra pelo bairro ou pela categoria e registra seu interesse. O doador acompanha os pedidos e marca a doação como **reservada** e depois **entregue**.

Esta é uma **SPA (Single Page Application)** feita apenas com **HTML, CSS e JavaScript puro** — sem frameworks e sem bibliotecas externas.

> A API (back-end) fica em outro repositório: **doa-ai-api**. Ela precisa estar rodando para que esta interface funcione.

## Funcionalidades

- Painel de impacto da comunidade (total de doações, disponíveis, itens entregues, pedidos e bairros ativos)
- Filtro por categoria (com a contagem de doações disponíveis), por status, por bairro e busca por texto
- Doações exibidas em **cards**, com selo de prazo ("Último dia", "2 dia(s)", "Expirada")
- Detalhe da doação com a lista de interessados e a trilha *Disponível → Reservada → Entregue*
- Gaveta lateral para publicar uma nova doação
- Formulário "Quero receber" para registrar interesse
- Avisos de sucesso e de erro (incluindo a mensagem de quando a API está desligada)
- Layout responsivo (funciona no celular)

## Rotas da API usadas

| Ação na tela | Método e rota |
|---|---|
| Carregar categorias (menu e formulário) | `GET /categorias` |
| Listar e filtrar doações | `GET /doacoes` |
| Abrir o detalhe de uma doação | `GET /doacao?id=` |
| Publicar uma doação | `POST /doacao` |
| Reservar, entregar ou liberar | `PUT /doacao/status` |
| Remover uma doação | `DELETE /doacao?id=` |
| Enviar pedido "Quero receber" | `POST /interesse` |
| Painel de impacto | `GET /estatisticas` |

Todas as chamadas estão em [`js/api.js`](js/api.js).

## Como executar

1. Inicie a API (veja o README do repositório **doa-ai-api**). Ela deve responder em `http://127.0.0.1:5000`.
2. Clone este repositório:
   ```bash
   git clone https://github.com/almerindamariafeitosabarros-del/doa-ai-front.git
   ```
3. Abra o arquivo **`index.html`** diretamente no navegador (duplo clique). Não é preciso servidor, instalação nem extensão.

Se a API estiver em outro endereço, altere a constante `API_URL` no início de `js/api.js`.

## Estrutura

```
doa-ai-front/
├── index.html      # Estrutura da página única
├── css/style.css   # Estilos próprios
└── js/
    ├── api.js      # Uma função por rota da API
    ├── ui.js       # Monta o HTML dos cards, painel e detalhe
    └── app.js      # Estado da tela e eventos
```
