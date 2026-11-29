# My Drama Library

Biblioteca pessoal de dramas, hospedada no GitHub Pages e com os dados versionados neste repositório.

## Estrutura

- `index.html` — estrutura da página.
- `style.css` — identidade visual responsiva.
- `app.js` — busca, filtros, contadores e renderização.
- `data/dramas.json` — catálogo de dramas.

## Dados

Os registros ficam em `data/dramas.json`. Cada drama poderá usar os campos:

- `title`: título principal em inglês.
- `title_pt`: título em português, quando conhecido.
- `country`: `South Korea`, `China` ou outro país.
- `year`: ano de lançamento.
- `episodes`: quantidade de episódios.
- `watched_year`: ano em que foi assistido.
- `status`: `completed`, `watching` ou `planned`.
- `list`: use `watchlist` para a lista Quero assistir.
- `cast`: lista de atores principais.
- `cover`: endereço da imagem da capa.

## Publicação

No GitHub, acesse **Settings → Pages** e configure **Deploy from a branch**, branch `main`, pasta `/ (root)`.

A página será publicada em:

https://julianalobato.github.io/my-drama-list/

## Observação sobre edição

O site está preparado para ler o catálogo do arquivo JSON. Como o GitHub Pages é hospedagem estática, não se deve colocar um token pessoal do GitHub no JavaScript do navegador. As alterações no catálogo serão gravadas no repositório por um fluxo autenticado e seguro a ser configurado na próxima etapa.