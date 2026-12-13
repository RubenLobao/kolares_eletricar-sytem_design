(function (App) {
  'use strict';

  /**
   * Painel: primeira tela. Mostra o que está pronto, o que está em preparo,
   * o que pede atenção e os registros do dia.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  function listaAlertas(alertas) {
    if (!alertas.length) return c.vazio('Nada pendente', 'Estoque e prazos em dia.');
    return `<ul class="alert-list">${alertas.slice(0, 10).map((a) => `
      <li class="alert alert--${esc(a.tom)}">
        <span class="alert__icon">${c.icone(a.tom === 'critico' ? 'alerta' : 'relogio')}</span>
        <span class="alert__body">
          <span class="alert__text">${esc(a.texto)}</span>
          <span class="alert__detail">${esc(a.detalhe)}</span>
        </span>
        <a class="alert__link" href="#/${esc(a.rota)}">Ver${c.icone('seta')}</a>
      </li>`).join('')}</ul>`;
  }

  App.pages.painel = {
    titulo: 'Painel',
    icone: 'painel',

    render() {
      const state = App.core.store.state;
      const r = d.resumo(state);
      const alertas = d.alertas(state);
      const hoje = d.movimentosDoDia(state);
      const naBancada = r.diagnostico + r.bancada;

      return c.cabecalho('Painel', 'Visão geral do estoque e dos registros de hoje')
        + '<section class="kpis" aria-label="Indicadores do estoque">'
        + c.kpi({
          titulo: 'Itens prontos', valor: r.prontos, icone: 'prontos', rota: 'prontos',
          detalhe: `${r.prontosAlternadores} alternadores · ${r.prontosMotores} motores de partida`,
          tom: r.prontos ? 'ok' : 'critico'
        })
        + c.kpi({
          titulo: 'Na bancada', valor: naBancada, icone: 'bancada', rota: 'bancada',
          detalhe: `${r.diagnostico} em diagnóstico · ${r.bancada} em recondicionamento`,
          tom: naBancada ? 'atencao' : 'neutro'
        })
        + c.kpi({
          titulo: 'Carcaças', valor: r.carcacas, icone: 'carcacas', rota: 'carcacas',
          detalhe: `${r.pendentes} ${fmt.plural(r.pendentes, 'pendente', 'pendentes')} de cliente${r.pendentesVencidas ? ` · ${r.pendentesVencidas} vencida(s)` : ''}`,
          tom: r.pendentesVencidas ? 'critico' : 'neutro'
        })
        + c.kpi({
          titulo: 'Peças avulsas', valor: r.pecas, icone: 'pecas', rota: 'pecas',
          detalhe: `${r.pecasAbaixo} abaixo do mínimo · ${r.pecasZeradas} zerada(s)`,
          tom: r.pecasAbaixo ? 'atencao' : 'neutro'
        })
        + c.kpi({
          titulo: 'Registros de hoje', valor: r.movimentosHoje, icone: 'movimentacoes', rota: 'movimentacoes',
          detalhe: `${r.entradasHoje} entradas · ${r.saidasHoje} saídas · ${r.trocasHoje} trocas`,
          tom: 'neutro'
        })
        + c.kpi({
          titulo: 'Valor em estoque', valor: fmt.moeda(r.valorProntos + r.valorPecas), icone: 'seguranca', rota: 'seguranca',
          detalhe: 'Custo dos itens prontos e das peças', tom: 'neutro', compacto: true
        })
        + '</section>'
        + '<div class="grid-2">'
        + c.card('Atenção', listaAlertas(alertas), { acoes: c.badge(String(alertas.length), alertas.length ? 'critico' : 'ok') })
        + c.card('Registros de hoje', c.tabelaMovimentos(state, hoje.slice(0, 8), { compacto: true }), {
          acoes: '<a class="link" href="#/movimentacoes">Ver todos</a>',
          semPadding: true
        })
        + '</div>';
    }
  };
})(window.App);
