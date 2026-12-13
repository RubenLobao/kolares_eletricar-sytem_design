(function (App) {
  'use strict';

  /**
   * Movimentações: os registros do dia e o histórico completo.
   * Toda alteração de estoque aparece aqui com data, hora, usuário e referência.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  const filtros = { periodo: 'hoje', grupo: '', q: '', data: '' };

  const GRUPOS = [
    { valor: '', texto: 'Todos os tipos' },
    { valor: 'entradas', texto: 'Entradas' },
    { valor: 'saidas', texto: 'Saídas' },
    { valor: 'trocas', texto: 'Trocas' },
    { valor: 'bancada', texto: 'Bancada' },
    { valor: 'ajustes', texto: 'Ajustes' },
    { valor: 'outros', texto: 'Outros' }
  ];

  function barraFiltros() {
    return `<div class="filters">
        ${c.campo({
          rotulo: 'Buscar', nome: 'q', tipo: 'search', valor: filtros.q, placeholder: 'Item, etiqueta, cliente, OS ou usuário…',
          classe: 'field--search', atributos: 'data-input="filtro-movimentacoes" data-campo="q"'
        })}
        ${c.campo({
          rotulo: 'Período', nome: 'periodo', valor: filtros.periodo, atributos: 'data-change="filtro-movimentacoes" data-campo="periodo"',
          opcoes: [
            { valor: 'hoje', texto: 'Hoje' },
            { valor: '7dias', texto: 'Últimos 7 dias' },
            { valor: 'todos', texto: 'Todo o período' },
            { valor: 'data', texto: 'Data específica' }
          ]
        })}
        ${filtros.periodo === 'data' ? c.campo({ rotulo: 'Data', nome: 'data', tipo: 'date', valor: filtros.data, atributos: 'data-change="filtro-movimentacoes" data-campo="data"' }) : ''}
        ${c.campo({ rotulo: 'Tipo', nome: 'grupo', valor: filtros.grupo, opcoes: GRUPOS, atributos: 'data-change="filtro-movimentacoes" data-campo="grupo"' })}
        <button type="button" class="btn btn--ghost" data-action="limpar-filtros" data-pagina="movimentacoes">Limpar filtros</button>
      </div>`;
  }

  function resultados(state) {
    const movs = d.filtrarMovimentos(state, filtros);
    const conta = (predicado) => movs.filter(predicado).length;
    const aplicadas = movs.filter((m) => m.tipo === 'consumo_bancada').reduce((total, m) => total + m.qtd, 0);
    const resumo = [
      ['Registros', movs.length],
      ['Entradas', conta((m) => d.naGrupo(m.tipo, 'entradas'))],
      ['Saídas', conta((m) => d.naGrupo(m.tipo, 'saidas'))],
      ['Trocas', conta((m) => m.tipo === 'saida_troca')],
      ['Peças aplicadas', aplicadas],
      ['Ajustes', conta((m) => d.naGrupo(m.tipo, 'ajustes'))]
    ].map(([rotulo, valor]) => `<div class="summary__item"><span class="summary__label">${esc(rotulo)}</span><span class="summary__value">${valor}</span></div>`).join('');

    return `<div class="summary">${resumo}</div>` + c.card('', c.tabelaMovimentos(state, movs), { semPadding: true });
  }

  App.pages.movimentacoes = {
    titulo: 'Movimentações',
    icone: 'movimentacoes',

    render(params) {
      Object.assign(filtros, {
        periodo: params.periodo || 'hoje',
        grupo: params.grupo || '',
        q: params.q || '',
        data: params.data || ''
      });
      const state = App.core.store.state;
      const acoes = `<button type="button" class="btn btn--secondary" data-action="exportar-movimentacoes">${c.icone('download')} Exportar CSV</button>`;

      return c.cabecalho('Movimentações', 'Registros do dia e histórico: entradas, saídas, trocas, bancada e ajustes', acoes)
        + `<div id="movimentacoes-filtros">${barraFiltros()}</div>`
        + `<div id="movimentacoes-resultados">${resultados(state)}</div>`;
    },

    limparFiltros() {
      Object.assign(filtros, { periodo: 'hoje', grupo: '', q: '', data: '' });
    }
  };

  App.actions['filtro-movimentacoes'] = (valor, evento, el) => {
    filtros[el.dataset.campo] = valor;
    const state = App.core.store.state;
    App.porId('movimentacoes-resultados').innerHTML = resultados(state);
    // Ao trocar o período, a barra muda (o campo de data aparece ou some).
    if (el.dataset.campo === 'periodo') App.porId('movimentacoes-filtros').innerHTML = barraFiltros();
  };

  App.actions['exportar-movimentacoes'] = () => {
    const state = App.core.store.state;
    const movs = d.filtrarMovimentos(state, filtros);
    if (!movs.length) {
      c.toast('Não há registros para exportar com os filtros atuais.', 'critico');
      return;
    }
    const linhas = movs.map((m) => {
      const p = d.produto(state, m.produtoId);
      return [
        fmt.dataHora(m.em), fmt.rotuloMovimento(m.tipo), p ? p.codigo : '', d.nomeProduto(p),
        m.unidade, m.qtd, m.origem, m.destino, m.doc, m.usuario, m.obs
      ];
    });
    c.exportarCSV(
      'movimentacoes.csv',
      ['Data e hora', 'Tipo', 'Código', 'Item', 'Unidade', 'Quantidade', 'Origem', 'Destino', 'OS / documento', 'Usuário', 'Observação'],
      linhas
    );
    c.toast(`${movs.length} ${fmt.plural(movs.length, 'registro exportado', 'registros exportados')}.`);
  };
})(window.App);
