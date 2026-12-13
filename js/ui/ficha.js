(function (App) {
  'use strict';

  /**
   * Ficha do produto: abre um modal com os dados do item e, para conjuntos,
   * a lista de unidades com as ações possíveis para cada status.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  let produtoAberto = '';
  let ativa = false;

  function fatos(p) {
    const itens = [
      ['Tipo', p.categoria === 'conjunto' ? fmt.rotulo(p.tipo) : 'Peça avulsa'],
      ['Marca', p.marca],
      ['Origem', fmt.rotulo(p.origem)],
      ['Especificações', p.specs || '—'],
      ['Endereço padrão', p.endereco],
      ['Preço', fmt.moeda(p.preco)],
      ['Custo', fmt.moeda(p.custo)],
      ['Estoque mínimo', p.minimo]
    ];
    return `<dl class="facts">${itens.map(([termo, valor]) =>
      `<div class="facts__item"><dt class="facts__term">${esc(termo)}</dt><dd class="facts__value">${esc(valor)}</dd></div>`
    ).join('')}</dl>`;
  }

  function corpoConjunto(state, p) {
    const unidades = d.unidadesDoProduto(state, p.id);
    const linhas = unidades.map((u) => `<tr>
        <td class="mono nowrap">${esc(u.etiqueta)}</td>
        <td>${c.badgeCondicao(u.condicao)}</td>
        <td>${c.badgeStatus(u.status)}</td>
        <td>${esc(u.endereco)}</td>
        <td>${esc(u.os || '—')}</td>
        <td>${esc(u.origem)}<span class="cell-sub">entrada ${fmt.haDias(u.entradaEm)}${u.obs ? ` · ${esc(u.obs)}` : ''}</span></td>
        <td><div class="cell-actions">${App.ui.acoesUnidade(state, u)}</div></td>
      </tr>`);

    return `<div class="facts-head">${c.resumoDisponibilidade(state, p)}${c.badgeDisponibilidade(d.disponibilidade(state, p))}</div>`
      + fatos(p)
      + `<h3 class="section-title">Unidades (${unidades.length})</h3>`
      + c.tabela(
        [{ titulo: 'Etiqueta' }, { titulo: 'Condição' }, { titulo: 'Status' }, { titulo: 'Endereço' }, { titulo: 'OS' }, { titulo: 'Origem' }, { titulo: 'Ações' }],
        linhas,
        'Nenhuma unidade registrada para este conjunto.'
      );
  }

  function corpoPeca(state, p) {
    const s = d.saldoPeca(state, p.id);
    const historico = d.historicoDoProduto(state, p.id, 8);
    const pode = (acao) => (d.pode(state, acao) ? '' : ' disabled');

    return `<div class="facts-head">${c.resumoDisponibilidade(state, p)}${c.badgeDisponibilidade(d.disponibilidade(state, p))}</div>`
      + fatos(p)
      + `<div class="btn-row">
          <button type="button" class="btn btn--primary" data-action="entrada-peca" data-produto="${esc(p.id)}"${pode('entrada')}>${c.icone('entrada')} Registrar entrada</button>
          <button type="button" class="btn btn--secondary" data-action="saida-peca" data-produto="${esc(p.id)}"${pode('saida')}>${c.icone('saida')} Registrar saída</button>
          <button type="button" class="btn btn--ghost" data-action="ajustar-saldo" data-produto="${esc(p.id)}"${pode('ajuste')}>Ajustar saldo</button>
        </div>`
      + '<h3 class="section-title">Últimas movimentações</h3>'
      + c.tabelaMovimentos(state, historico, { compacto: true });
  }

  function abrir(produtoId) {
    const state = App.core.store.state;
    const p = d.produto(state, produtoId);
    if (!p) return;
    produtoAberto = produtoId;
    ativa = true;
    App.ui.modal.abrir(c.modalShell({
      titulo: d.nomeProduto(p),
      subtitulo: `${p.codigo} · ${p.aplicacao}`,
      corpo: p.categoria === 'conjunto' ? corpoConjunto(state, p) : corpoPeca(state, p),
      largo: true
    }));
  }

  App.ui.ficha = {
    abrir,
    ativa: () => ativa,
    produtoId: () => produtoAberto,
    encerrar: () => { ativa = false; },
    /** Se a ficha estava aberta antes de outra ação, atualiza-a. */
    reabrirSeAtiva() {
      if (ativa && produtoAberto) abrir(produtoAberto);
    }
  };
})(window.App);
