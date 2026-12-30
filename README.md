# vzamariola.github.io

Portfólio e currículo técnico do Vini Zamariola, num "computador de 2006".
HTML, CSS e JavaScript puros: sem framework, sem build, sem dependências.

Publicado em https://vzamariola.github.io (GitHub Pages).

## Estrutura

| Arquivo | O que é |
| --- | --- |
| `index.html` | Todo o conteúdo (Início, Currículo, Projetos, zamaz, Contato) e a estrutura da "máquina" |
| `css/desktop.css` | Área de trabalho, janela, barra de tarefas, menu iniciar |
| `css/page.css` | O "site" dentro da janela e a folha de impressão do currículo |
| `css/assistant.css` | Animações do Taquito e do Caramelo e o balão de fala |
| `js/shell.js` | Rotas (`#curriculo`, `#projetos`…), janela, menus, relógio, contador |
| `js/assistant.js` | Os assistentes: desenhos (SVG), falas e comportamento |
| `assets/` | Taquito em SVG (favicon e 404) |
| `404.html` | Página de erro |

## Como editar

- **Texto, projetos, currículo:** direto no `index.html`. Cada página é uma `<section>`.
- **Falas dos assistentes:** objeto `CHARS` no topo de `js/assistant.js`.
- **Marcações amarelas** (`class="todo"`) são pendências a preencher. Procure por `todo` antes de publicar.

## Rodar localmente

```bash
python -m http.server 8000
# abra http://localhost:8000
```

Ou simplesmente abra o `index.html` no navegador.

## Imprimir o currículo

Na página, **Arquivo → Imprimir currículo** (ou o botão "Imprimir / salvar PDF").
A folha de impressão (`@media print` em `css/page.css`) mostra só o currículo, em A4.
