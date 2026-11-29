# Miorune

Lista pessoal para organizar dramas, mangás e webtoons.

## Organização da lista

- **Dramas**
  - K-drama — produções da Coreia do Sul.
  - C-drama — produções da China.
- **Webtoons**
  - Mangá — quadrinhos japoneses.
  - Manhwa — quadrinhos coreanos.
  - Manhua — quadrinhos chineses.

A navegação principal mostra os grupos. Ao entrar em Dramas ou Webtoons, aparecem as respectivas subcategorias. A lista geral reúne todos os formatos.

## Dados

Os registros ficam em `data/dramas.json`, no array `items`. Cada item usa `format` e, quando aplicável, `category`:
- `format: "drama"` com `category: "kdrama"` ou `"cdrama"`
- `format: "manga"` com `category: "manga"` (dentro do grupo Webtoons)
- `format: "manhwa"` com `category: "manhwa"`
- `format: "manhua"` com `category: "manhua"`

Os 94 registros existentes foram mantidos. O campo `country` representa a origem da obra. Para status, use `completed`, `watching` ou `planned`; `list: "watchlist"` também mantém o item em Quero acompanhar.

## Arquivos

- `index.html` — estrutura da página.
- `style.css` — identidade visual responsiva.
- `app.js` — busca, filtros, contadores e navegação por categorias.
- `data/dramas.json` — dados da lista pessoal.

## Publicação

GitHub Pages: https://julianalobato.github.io/my-drama-list/

## Privacidade

GitHub Pages hospeda uma página estática. Se o repositório for público, os arquivos e os dados podem ser vistos por outras pessoas. Não inclua tokens ou segredos no JavaScript do navegador.