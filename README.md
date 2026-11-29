# Miorune

Coleção pessoal de histórias, começando por dramas e preparada para crescer com outros formatos. Hospedada no GitHub Pages, com os dados versionados neste repositório.

## Estrutura
- `index.html` — estrutura e conteúdo da página.
- `style.css` — identidade visual responsiva da Miorune.
- `app.js` — busca, filtros, contadores e renderização.
- `data/dramas.json` — catálogo de dramas.

## Identidade visual
Interface editorial e cinematográfica, com grafite, ameixa, off-white e rosé acinzentado. A área principal usa elementos abstratos de luz e textura, sem referências culturais ou geográficas específicas. As capas das obras são o destaque da biblioteca.

## Dados
Os registros ficam em `data/dramas.json`. Campos principais: `title` (título principal em inglês, quando disponível), `title_pt` (título em português), `country`, `year`, `episodes`, `watched_year`, `status` (`completed`, `watching` ou `planned`), `list` (use `watchlist` para Quero assistir), `cast` e `cover`.

## Publicação
GitHub Pages: https://julianalobato.github.io/my-drama-list/

Configure em **Settings → Pages → Deploy from a branch**, branch `main`, pasta `/ (root)`.

## Edição segura
O GitHub Pages é uma hospedagem estática. Não coloque token pessoal ou segredo do GitHub no JavaScript do navegador. Um fluxo de edição autenticado precisa ser configurado separadamente.