# Pet Shop Mania, Celulares & Cia e Rebijoux

Três sites de demonstração em HTML, CSS e JavaScript, sem framework, sem dependências e sem servidor.

| Pasta | O que tem |
|---|---|
| `src/` | Conteúdo das páginas, usado para gerar o HTML |
| `shared/` | Tema, menu, avisos, uso offline e CSS de base, comuns aos três sites |
| `pet-shop-mania/`, `celulares-e-cia/`, `rebijoux/` | Os sites prontos. `js/core.js` tem as regras, `js/state.js` os dados salvos e `js/pages/` um módulo por página |
| `tests/` | Testes das regras, com o executor do próprio Node |

```
npm run build   # gera as páginas, o manifesto e o service worker
npm run check   # confere se o que está gravado é o resultado de src/
npm test        # roda os testes
npm run registre  # refaz os PDFs e fichas da Rebijoux e pede um carimbo novo no Bitcoin
```

Precisa do Node 22 ou mais novo. Os sites usam módulos JavaScript, então abra por um servidor local (por exemplo, `npx serve` na raiz do repositório), não direto do arquivo.
