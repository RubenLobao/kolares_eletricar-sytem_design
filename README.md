# Kolares Eletricar — Sistema de Gestão (protótipo)

> **Demonstração no ar:** <https://rubenlobao.github.io/kolares_eletricar-sytem_design/>

Protótipo **demonstrativo** de um sistema de gestão de estoque para oficina de
**alternadores e motores de partida** — identidade visual e fluxos inspirados
na oficina Kolares Eletricar.

O sistema cobre o dia a dia do estoque: conjuntos completos (novo,
recondicionado e troca), peças avulsas, trocas com recebimento de carcaças,
bancada de recondicionamento, saídas para clientes e um plano de segurança
contra perdas.

Feito apenas com **HTML, CSS e JavaScript puros** — sem frameworks, sem etapa
de build e sem servidor. Os dados são **fictícios** e servem apenas para
demonstração.

## Como abrir

Dê **duplo clique em [`index.html`](index.html)**. Funciona em qualquer
navegador moderno (Chrome, Safari, Firefox, Edge) — não é preciso instalar
nada nem subir servidor.

> Por que scripts clássicos e arquivos `.js` de dados, e não módulos ES ou
> `fetch` de `.json`? Porque ambos seriam **bloqueados pelo navegador ao
> abrir via `file://`** — o protótipo precisa rodar com duplo clique.

## Telas

<p align="center">
  <img src="docs/img/painel.png" alt="Painel com a barra lateral expandida" width="49%">
  <img src="docs/img/menu-recolhido.png" alt="Painel com a barra lateral recolhida" width="49%">
</p>

| Rota | Tela | Conteúdo |
|------|------|----------|
| `#/painel` | **Painel** | Indicadores do dia (itens prontos, na bancada, carcaças, peças, valor em estoque), alertas (unidade não localizada, pendência vencida, peça abaixo do mínimo) e movimentações recentes. |
| `#/prontos` | **Itens prontos** | Conjuntos etiquetados por condição (novo/recondicionado/troca) e status (pronto, reservado, em bancada), com ficha por unidade. |
| `#/pecas` | **Peças avulsas** | Saldo por peça com filtros (componente, origem, situação) e ações de entrada, saída e ajuste. |
| `#/carcacas` | **Carcaças e trocas** | Trocas registradas, carcaças recebidas ou pendentes com prazo e status da bancada. |
| `#/bancada` | **Bancada** | Fluxo visível `carcaça → diagnóstico → bancada → pronto`, com consumo de peças e conclusão. |
| `#/movimentacoes` | **Movimentações** | Histórico filtrável por período, grupo e texto, com exportação CSV. |
| `#/seguranca` | **Segurança** | Plano de segurança em camadas, checklist interativo (persistido) e contagem cíclica. |

## Recursos

- **Registrar** — modal de entrada rápida com 4 abas: entrada, saída, troca e
  contagem cíclica.
- **Busca global** no cabeçalho (atalho `/`) por código, veículo, aplicação
  ou etiqueta.
- **Perfil do usuário** no cabeçalho altera permissões em tempo real:
  Gerente, Estoque, Vendedor e Técnico — experimente operações bloqueadas
  (sucata, por exemplo, é exclusiva do gerente).
- **Ficha da unidade** com histórico, reservas e ações contextuais.
- **Menu lateral responsivo** — acima de 960px a barra fica sempre visível e
  o botão do topo a **recolhe/expande**; abaixo de 960px o botão abre um
  **painel sobreposto** com fundo escuro (fecha clicando no fundo, escolhendo
  a seção ou pressionando `Esc`).
- **Restaurar exemplo** no rodapé do menu recarrega os dados fictícios.

## Regras de negócio principais

Todas as regras estão isoladas em [`js/core/domain.js`](js/core/domain.js) e
são cobertas pelos testes:

- **Saldo é consequência** — nada muda de estado sem gravar uma movimentação:
  toda operação passa por `store.commit` e registra usuário, data e
  referência.
- **Troca** é uma única operação que gera **dois movimentos** (saída do
  conjunto + entrada da carcaça) ou uma **pendência com prazo** quando a
  carcaça ainda não foi devolvida; receber a carcaça encerra a pendência.
- **Bancada** segue a ordem `carcaça → diagnóstico → bancada → pronto` —
  operações fora da ordem são recusadas.
- **Saída de conjunto** só aceita unidade `pronta` ou `reservada`.
- **Entrada de conjunto** etiqueta uma unidade por vez.
- **Ajuste de saldo** exige motivo e registra a diferença.
- **Sucata/descarte** é restrita ao gerente e exige motivo.
- **Contagem cíclica** sorteia unidades prontas e peças com saldo, marca
  unidades não localizadas e ajusta o saldo da peça.
- **Permissões por perfil** (gerente, estoque, vendedor, técnico) são
  aplicadas na interface e nas regras.

## Arquitetura (resumo)

- **Scripts clássicos** carregados em ordem pelo `index.html`, tudo sob o
  namespace `App` (`js/core/namespace.js`).
- **Estado central** em `js/core/store.js`: `init` carrega do
  `localStorage`, `commit` aplica uma alteração e persiste, `subscribe`
  avisa as telas — que re-renderizam pelo roteador.
- **Regras puras** em `js/core/domain.js`: recebem o estado e devolvem
  `{ ok, movimentos, mensagem }` ou `{ ok: false, erro }` — testáveis fora
  do navegador.
- **Eventos por delegação** (`js/core/events.js`): um listener por tipo de
  evento em `document`; as telas marcam os elementos com `data-action`,
  `data-form`, `data-input` e `data-change`.
- **Roteamento por hash** (`#/painel`, `#/pecas?...`) — funciona sem
  servidor.
- **HTML dinâmico sempre escapado** com `App.esc()` (evita XSS mesmo em
  demonstração).

Detalhamento completo em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Estrutura de arquivos

```
index.html              tela única; define a ordem dos scripts
css/
  tokens.css            variáveis: cores, espaços, tipografia, z-index
  base.css              reset, tipografia e utilitários
  layout.css            grid do app, barra lateral, topo, responsivo
  components.css        botões, cards, tabelas, badges, modal, toast, busca
  pages.css             estilos específicos de cada tela
js/
  core/
    namespace.js        namespace App, esc(), uid(), porId()
    format.js           moeda, datas e rótulos
    domain.js           regras de negócio (entradas, saídas, trocas, bancada…)
    store.js            estado + persistência (localStorage) + assinantes
    router.js           rotas por hash
    events.js           delegação de eventos, Esc e atalho "/"
  data/
    catalogo.js         produtos (conjuntos e peças)
    estoque.js          unidades etiquetadas e saldos iniciais
    movimentacoes.js    movimentações de exemplo
    seguranca.js        checklist e contagem cíclica de exemplo
    seed.js             monta o estado inicial (criarSeed)
  ui/
    components.js       ícones SVG, botões, cards, modal e toast
    search.js           busca global do cabeçalho
    ficha.js            ficha da unidade
    registrar.js        modal de registro com 4 abas
    acoes.js            ações rápidas das listas (entrada/saída/ajuste…)
    pages/              uma tela por arquivo: painel, prontos, pecas,
                        carcacas, bancada, movimentacoes, seguranca
  app.js                inicialização, menu lateral e ações globais
tests/regras.test.js    20 testes das regras de negócio (Node, sem deps)
docs/
  ARQUITETURA.md        detalhes técnicos e guia para estender
  SEGURANCA.md          plano anti-perdas em camadas + checklist imprimível
```

## Identidade visual

Inspirada na fachada da oficina: **azul-marinho `#201F5B`**, **vermelho
`#E10613` / `#C40C13`**, branco e preto. Tudo em variáveis de
[`css/tokens.css`](css/tokens.css).

## Dados demonstrativos

- Fictícios, gerados por [`js/data/seed.js`](js/data/seed.js) — códigos e
  etiquetas são ilustrativos.
- Persistidos no `localStorage` do navegador na chave
  `kolares-eletricar.demo.v1` (nada sai da máquina).
- Para recomeçar: **Restaurar exemplo** no rodapé do menu lateral.

## Testes

```sh
node tests/regras.test.js                          # 20 testes das regras
find js -name '*.js' -print0 | xargs -0 -n1 node --check   # sintaxe
```

Não há dependências para instalar — basta Node.js.

## Documentação

- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) — organização do código,
  fluxo de dados e guia para adicionar uma nova tela.
- [`docs/SEGURANCA.md`](docs/SEGURANCA.md) — plano de segurança contra
  perdas: 5 camadas, roteiro de 90 dias, checklist imprimível e notas
  legais.

## Limites do protótipo

- Sem backend: o estado vive no `localStorage` do navegador (um usuário por
  máquina).
- Sem autenticação real — o seletor de perfil apenas simula permissões.
- Busca e filtros rodam em memória sobre os dados fictícios.
- Pensado para demonstração de produto e fluxos, não para uso em produção.

---

Protótipo demonstrativo · dados fictícios · Kolares Eletricar
