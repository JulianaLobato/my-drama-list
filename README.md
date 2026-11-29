# Miorune

Lista pessoal para organizar histórias e entretenimento: dramas, mangás, manhwas e manhuas. O projeto é privado no uso e pessoal na finalidade; o site estático é hospedado no GitHub Pages.

## Estrutura
- `index.html` — estrutura da página.
- `style.css` — identidade visual responsiva.
- `app.js` — filtros, busca, contadores e renderização.
- `data/dramas.json` — dados da lista (campo `items`, com formato identificado por `format`).

## Formatos aceitos
- `drama`
- `manga`
- `manhwa`
- `manhua`

Os 94 registros existentes foram preservados e classificados como `drama`. Novos registros podem ser adicionados ao array `items`, usando `format` para definir a categoria. Para mangás e quadrinhos, podem ser usados os campos `chapters` e `volumes`; para dramas, `episodes`.

## Status
- `completed` — concluído.
- `watching` — assistindo ou lendo.
- `planned` — quero acompanhar.

Use `list: "watchlist"` para manter o item na aba Quero acompanhar.

## Identidade visual
Interface editorial e cinematográfica, com grafite, ameixa, off-white e rosé acinzentado. Elementos abstratos de luz e textura, sem referências culturais ou geográficas específicas.

## Publicação
GitHub Pages: https://julianalobato.github.io/my-drama-list/

Configure em **Settings → Pages → Deploy from a branch**, branch `main`, pasta `/ (root)`.

## Edição e privacidade
O GitHub Pages hospeda uma página estática. A lista é pessoal no propósito, mas o conteúdo publicado em um repositório público pode ser visto por outras pessoas. Não coloque tokens ou segredos do GitHub no JavaScript do navegador. Para restringir a visualização ou permitir edição autenticada com segurança, será necessário configurar autenticação e armazenamento apropriados.