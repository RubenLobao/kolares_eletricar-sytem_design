(function (App) {
  'use strict';

  /**
   * Bancada: unidades em diagnóstico e em recondicionamento.
   * É aqui que a carcaça consome peças e volta ao estoque como item pronto.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  function cartao(state, u) {
    const p = d.produto(state, u.produtoId);
    const pecas = d.pecasAplicadas(state, u.etiqueta);
    return `<article class="bench-card">
        <div class="bench-card__head">
          <span class="bench-card__tag">${esc(u.etiqueta)}</span>
          ${c.badgeStatus(u.status)}
        </div>
        <div class="bench-card__name">${esc(d.nomeProduto(p))}</div>
        <div class="bench-card__meta">
          <span>${esc(p.aplicacao)}</span>
          <span>${esc(u.os || 'Sem OS')}</span>
          <span>Entrada ${fmt.haDias(u.entradaEm)}</span>
          ${pecas ? `<span>${pecas} ${fmt.plural(pecas, 'peça aplicada', 'peças aplicadas')}</span>` : ''}
        </div>
        ${u.obs ? `<span class="cell-sub">${esc(u.obs)}</span>` : ''}
        <div class="btn-row">${App.ui.acoesUnidade(state, u)}</div>
      </article>`;
  }

  function coluna(titulo, state, unidades) {
    return `<section class="card">
        <header class="card__head"><h2 class="card__title">${esc(titulo)}</h2>${c.badge(String(unidades.length), unidades.length ? 'atencao' : 'neutro')}</header>
        <div class="card__body">
          ${unidades.length ? `<div class="bench__list">${unidades.map((u) => cartao(state, u)).join('')}</div>` : c.vazio('Nenhuma unidade nesta etapa')}
        </div>
      </section>`;
  }

  App.pages.bancada = {
    titulo: 'Bancada',
    icone: 'bancada',

    render() {
      const state = App.core.store.state;
      const diagnostico = state.unidades.filter((u) => u.status === 'diagnostico');
      const recondicionamento = state.unidades.filter((u) => u.status === 'bancada');
      const concluidos = state.movimentacoes.filter((m) => m.tipo === 'producao_bancada').slice(0, 6);

      return c.cabecalho('Bancada', 'Diagnóstico e recondicionamento: da carcaça ao item pronto')
        + `<div class="bench">
            ${coluna('Em diagnóstico', state, diagnostico)}
            ${coluna('Em recondicionamento', state, recondicionamento)}
          </div>`
        + c.card('Concluídos recentemente', c.tabelaMovimentos(state, concluidos, { compacto: true }), { semPadding: true });
    }
  };
})(window.App);
