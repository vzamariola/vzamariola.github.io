# vzamariola.github.io

Portfólio e currículo técnico do Vini Zamariola, numa janela de navegador antigo, com visual inspirado no Project Euler e um flicker suave de monitor CRT.
HTML, CSS e JavaScript puros: sem framework, sem build, sem dependências.

Publicado em https://vzamariola.github.io (GitHub Pages).

## Estrutura

| Arquivo | O que é |
| --- | --- |
| `index.html` | Todo o conteúdo (Início, Trajetória, Currículo, Projetos, zamaz, Contato) e a estrutura da "máquina" |
| `css/browser.css` | Moldura do navegador antigo e o flicker de CRT |
| `css/page.css` | O "site" dentro da janela, a parede de post-its e a folha de impressão |
| `css/assistant.css` | Animações do Béquer e do Caramelo e o balão de fala |
| `js/shell.js` | Rotas (`#curriculo`, `#projetos`…), barra de endereço e status |
| `js/assistant.js` | Os assistentes: desenhos (SVG), falas e comportamento |
| `assets/` | Béquer em SVG (favicon e 404) e as fotos |
| `404.html` | Página de erro |

## Como editar

- **Texto, projetos, currículo:** direto no `index.html`. Cada página é uma `<section>`.
- **Falas dos assistentes:** objeto `CHARS` no topo de `js/assistant.js`.

## Rodar localmente

```bash
python -m http.server 8000
# abra http://localhost:8000
```

Ou simplesmente abra o `index.html` no navegador.
