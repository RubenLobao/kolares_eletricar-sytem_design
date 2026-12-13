# Arquitetura — Kolares Eletricar (protótipo)

Guia técnico para entender, testar e estender o código.

## 1. Como a página carrega

O projeto é uma **tela única**: [`index.html`](../index.html) monta o
esqueleto (menu, barra de topo, área de conteúdo, raízes de modal e toast) e
define a **ordem fixa** dos scripts clássicos:

1. `js/core/namespace.js` — cria o namespace `App` e os utilitários globais;
2. `js/core/format.js` — formatação;
3. `js/data/*.js` — dados de exemplo;
4. `js/core/domain.js` — regras de negócio;
5. `js/core/store.js`, `router.js`, `events.js` — estado, rotas e eventos;
6. `js/ui/*.js` e `js/ui/pages/*.js` — componentes e telas;
7. `js/app.js` — inicialização.

Cada arquivo é uma **IIFE** que recebe `window.App` e registra seu módulo
(`App.core.store = …`, `App.pages.pecas = …`). Não há módulos ES nem
`fetch`: ambos falham ao abrir o arquivo com `file://` (duplo clique).

> A ordem importa: um módulo só pode referenciar outro no momento da
> **execução**, não no carregamento — por isso as dependências em tempo de
> execução sempre apontam para trás na lista acima.

## 2. Mapa do namespace `App`

| Módulo | Arquivo | Papel |
|--------|---------|-------|
| `App.esc`, `App.uid`, `App.porId`, `App.VERSION`, `App.STORAGE_KEY` | `js/core/namespace.js` | utilitários globais |
| `App.core.format` | `js/core/format.js` | moeda, datas, rótulos |
| `App.core.domain` | `js/core/domain.js` | regras de negócio puras |
| `App.core.store` | `js/core/store.js` | estado, persistência, assinantes |
| `App.core.router` | `js/core/router.js` | rotas por hash |
| `App.data.*` (`SEED_VERSAO`, `criarSeed`, catálogos) | `js/data/*.js` | dados de exemplo |
| `App.ui.components` | `js/ui/components.js` | ícones, botões, cards, modal, toast |
| `App.ui.search`, `ficha`, `registrar`, `acoes`, `modal` | `js/ui/*.js` | blocos de interface |
| `App.pages.<rota>` | `js/ui/pages/*.js` | uma tela por arquivo |
| `App.actions['nome']` | vários | comportamentos acionáveis pela interface |

## 3. Fluxo de dados

```
clique em <button data-action="entrada-conjunto">
        │
        ▼
js/core/events.js          delegação: um listener por tipo em document
        │                  (clique, submit, input, change)
        ▼
App.actions['entrada-conjunto'](dataset, evento, elemento)
        │
        ▼
App.core.domain.registrarEntrada(state, dados)     ← regras puras
        │   retorna { ok, movimentos, mensagem } ou { ok: false, erro }
        ▼
App.core.store.commit(state => { …muta o estado… })
        │   1. executa a alteração
        │   2. persiste no localStorage
        │   3. notifica os assinantes
        ▼
app.js → App.core.router.render()                  ← re-renderiza a tela
```

Princípios:

- A interface **nunca** muta `state` diretamente — sempre via `store.commit`.
- Toda mudança de estado **gera movimentação** (auditoria): saldo é
  consequência do histórico, nunca um número editado à mão.
- O `render` do roteador é o único ponto que escreve em `#conteudo`.

## 4. Contrato das regras de negócio

`js/core/domain.js` é puro (sem DOM, sem `localStorage`): recebe o estado e
devolve um resultado:

```js
// sucesso
{ ok: true, movimentos: [ … ], mensagem: 'Entrada registrada…' }
// falha (a mensagem é exibida ao usuário)
{ ok: false, erro: 'Saldo insuficiente…' }
```

Operações (escritas):

| Função | Operação |
|--------|----------|
| `registrarEntrada` | entrada de conjunto ou peça (etiqueta unidade por vez) |
| `registrarSaida` | saída com cliente/motivo |
| `registrarTroca` | troca: saída + entrada de carcaça, ou pendência com prazo |
| `receberCarcaca` | encerra uma pendência de carcaça |
| `iniciarDiagnostico` · `enviarParaBancada` · `consumirPeca` · `concluirBancada` | fluxo da bancada (ordem obrigatória) |
| `descartarUnidade` | sucata — só gerente, com motivo |
| `reservarUnidade` · `liberarReserva` | reservas de unidade |
| `ajustarSaldo` | ajuste de saldo de peça, com motivo |
| `sortearContagem` · `registrarContagem` · `localizarUnidade` | contagem cíclica |

Leituras (usadas pelas telas): `resumo`, `alertas`, `buscar`,
`filtrarMovimentos`, `disponibilidade`, `estadoSaldo`, `saldoPeca`,
`resumoConjunto`, `historicoDoProduto`, `usuarioAtual`, `pode` …

Permissões: `USUARIOS`, `PERMISSOES` e `pode(state, acao)` — o perfil ativo
vem de `state.usuario` (seletor no cabeçalho).

## 5. Eventos por delegação

`js/core/events.js` registra **um listener por tipo** em `document`. As
telas só marcam os elementos:

| Atributo | Evento | O handler recebe |
|----------|--------|------------------|
| `data-action="nome"` | clique | `(el.dataset, evento, el)` — `preventDefault` automático |
| `data-form="nome"` | submit | `(dadosDoForm, evento, form)` |
| `data-input="nome"` | input | `(el.value, evento, el)` |
| `data-change="nome"` | change | `(el.value, evento, el)` |

Teclado global:

- `Esc` — fecha modal → fecha resultados da busca → fecha o menu sobreposto;
- `Tab` com modal aberto — o foco fica **preso** dentro do modal;
- `/` — foca a busca global (quando o usuário não está digitando).

Os handlers são registrados em `App.actions` (a maioria em `js/app.js`, os
específicos de tela nos próprios módulos de UI).

## 6. Roteamento

- Endereços no hash: `#/painel`, `#/pecas?tipo=alternador`.
- `router.iniciar()` lê a rota, renderiza em `#conteudo`, atualiza
  `document.title` e marca o link ativo (`is-active` + `aria-current`).
- `router.render()` re-renderiza **sem** mexer na rolagem — chamado após
  cada `store.commit`.
- `router.ir(id, params)` navega programaticamente.
- Rota desconhecida cai no painel.

## 7. Camada de interface

- **`components.js`** — `icone(nome)` (SVG inline), `toast(msg)`,
  `modal.confirmar({ titulo, texto, aoConfirmar, tom })` e helpers de
  markup. Os ícones declarados como `<span data-icone="…">` no HTML são
  substituídos por SVG na inicialização (`montarIcones`).
- **`search.js`** — busca global do cabeçalho: filtra por código, veículo,
  aplicação e etiqueta; resultados clicáveis; abre/fecha com `Esc`.
- **`ficha.js`** — ficha da unidade: identificação, histórico e ações
  contextuais.
- **`registrar.js`** — modal de entrada rápida com 4 abas (entrada, saída,
  troca, contagem); valida, chama o domínio e mostra o resultado em toast.
- **`acoes.js`** — ações rápidas das listas (entrada/saída/ajuste por item).
- **`pages/*.js`** — cada tela registra em `App.pages`:

  ```js
  App.pages.pecas = {
    titulo: 'Peças avulsas',      // usado no <title> e no cabeçalho
    icone: 'pecas',               // ícone do menu
    render(params) { return '…html…'; },  // HTML da tela
    limparFiltros() { … }         // opcional
  };
  ```

## 8. Persistência

- Chave: `App.STORAGE_KEY = 'kolares-eletricar.demo.v1'`.
- `store.init()` — se o valor salvo tem `versao === App.data.SEED_VERSAO`,
  carrega; **senão recria o seed** (basta mudar a versão do seed para
  forçar a atualização dos dados de exemplo).
- `store.commit(fn)` — aplica `fn(state)`, salva e notifica.
- `store.reset()` — recria o seed (botão *Restaurar exemplo*).
- `localStorage` indisponível (modo privado)? `salvar`/`carregar` engolem o
  erro e o demo segue **apenas em memória**.

## 9. Segurança do HTML

Todo HTML dinâmico passa por **`App.esc()`** (escapa `& < > " '`), inclusive
textos vindos do próprio seed — não há `eval`, nem interpolação de dado cru
em `innerHTML`.

## 10. Como adicionar uma nova tela

1. Criar `js/ui/pages/minha-tela.js` registrando em `App.pages` com
   `titulo`, `icone` e `render(params)`.
2. Incluir o `<script>` no `index.html` (junto às outras páginas).
3. Adicionar o id à lista `ORDEM` em `js/app.js` (ordem do menu).
4. Se tiver ações novas: registrar em `App.actions` e a regra
   correspondente em `js/core/domain.js`.
5. Estilos da tela em `css/pages.css`.
6. Verificar: `node --check`, abrir no navegador e
   `node tests/regras.test.js`.

## 11. Convenções

- `'use strict'` em toda IIFE; sem variáveis globais fora de `App`.
- Nomes de código e comentários em **português**.
- Classes com espírito BEM: `.result__badges`, `.btn--primary`, `.card--…`.
- CSS na ordem de cascata: `tokens → base → layout → components → pages`.
- Ao adicionar regra de largura fixa para um componente genérico, cuidado
  com a especificidade: `components.css` é carregado **depois** de
  `layout.css` (o caso `.btn-icon` × `.topbar__menu` é o exemplo clássico).

## 12. Testes

`tests/regras.test.js` carrega os módulos do núcleo **fora do navegador**
(`global.window = global` + `vm.runInThisContext`) e valida as regras
principais — sem nenhuma dependência externa:

```sh
node tests/regras.test.js   # 20 testes
```

Sintaxe de todos os arquivos:

```sh
find js -name '*.js' -print0 | xargs -0 -n1 node --check
```

Para testes manuais de interface, basta abrir o `index.html` — não há
servidor, build ou etapa de preparação.
