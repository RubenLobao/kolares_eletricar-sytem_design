(function (App) {
  'use strict';

  /**
   * Itens prontos: conjuntos (alternadores e motores de partida) com a
   * quantidade pronta por condição, o que está em preparo, endereço e preço.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  const filtros = { q: '', tipo: '', condicao: '', origem: '' };

  const celula = (n, tom) => (n ? `<span class="count count--${tom}">${n}</span>` : '<span class="count count--zero">—</span>');

  function resultados(state) {
    const q = d.normalizar(filtros.q.trim());
    const lista = state.produtos.filter((p) => {
      if (p.categoria !== 'conjunto') return false;
      if (filtros.tipo && p.tipo !== filtros.tipo) return false;
      if (filtros.origem && p.origem !== filtros.origem) return false;
      if (filtros.condicao && !d.resumoConjunto(state, p.id)[filtros.condicao]) return false;
      if (q && !d.normalizar(`${p.codigo} ${p.descricao} ${p.aplicacao} ${p.marca}`).includes(q)) return false;
      return true;
    });

    if (!lista.length) return c.vazio('Nenhum conjunto encontrado', 'Ajuste os filtros ou busque por outro termo.');

    const linhas = lista.map((p) => {
      const r = d.resumoConjunto(state, p.id);
      return `<tr>
          <td>
            <button type="button" class="cell-link" data-action="abrir-ficha" data-produto="${esc(p.id)}">
              <span class="cell-code mono">${esc(p.codigo)}</span>
              <span class="cell-name">${esc(d.nomeProduto(p))}</span>
            </button>
          </td>
          <td>${esc(p.aplicacao)}<span class="cell-sub">${c.badge(fmt.rotulo(p.origem), 'neutro')} ${esc(p.specs)}</span></td>
          <td class="num">${celula(r.novo, 'info')}</td>
          <td class="num">${celula(r.recondicionado, 'neutro')}</td>
          <td class="num">${celula(r.troca, 'marca')}</td>
          <td class="num">${celula(r.diagnostico + r.bancada, 'warn')}</td>
          <td class="num">${celula(r.carcaca, 'neutro')}</td>
          <td>${esc(p.endereco)}</td>
          <td class="num nowrap">${fmt.moeda(p.preco)}</td>
          <td>${c.badgeDisponibilidade(d.disponibilidade(state, p))}</td>
        </tr>`;
    });

    return c.tabela([
      { titulo: 'Item' },
      { titulo: 'Aplicação' },
      { titulo: 'Novo', classe: 'num' },
      { titulo: 'Recond.', classe: 'num' },
      { titulo: 'Troca', classe: 'num' },
      { titulo: 'Bancada', classe: 'num' },
      { titulo: 'Carcaça', classe: 'num' },
      { titulo: 'Endereço' },
      { titulo: 'Preço', classe: 'num' },
      { titulo: 'Disponibilidade' }
    ], linhas);
  }

  App.pages.prontos = {
    titulo: 'Itens prontos',
    icone: 'prontos',

    render(params) {
      Object.assign(filtros, { q: params.q || '', tipo: params.tipo || '', condicao: params.condicao || '', origem: params.origem || '' });
      const state = App.core.store.state;

      return c.cabecalho('Itens prontos', 'Conjuntos por condição, com o que está em preparo, endereço e preço')
        + `<div class="filters">
            ${c.campo({
              rotulo: 'Buscar', nome: 'q', tipo: 'search', valor: filtros.q, placeholder: 'Código, veículo ou marca…',
              classe: 'field--search', atributos: 'data-input="filtro-prontos" data-campo="q"'
            })}
            ${c.campo({
              rotulo: 'Tipo', nome: 'tipo', valor: filtros.tipo, atributos: 'data-change="filtro-prontos" data-campo="tipo"',
              opcoes: [
                { valor: '', texto: 'Todos' },
                { valor: 'alternador', texto: 'Alternadores' },
                { valor: 'motor_partida', texto: 'Motores de partida' }
              ]
            })}
            ${c.campo({
              rotulo: 'Condição', nome: 'condicao', valor: filtros.condicao, atributos: 'data-change="filtro-prontos" data-campo="condicao"',
              opcoes: [
                { valor: '', texto: 'Todas' },
                { valor: 'novo', texto: 'Novo' },
                { valor: 'recondicionado', texto: 'Recondicionado' },
                { valor: 'troca', texto: 'Troca' }
              ]
            })}
            ${c.campo({
              rotulo: 'Origem', nome: 'origem', valor: filtros.origem, atributos: 'data-change="filtro-prontos" data-campo="origem"',
              opcoes: [
                { valor: '', texto: 'Todas' },
                { valor: 'nacional', texto: 'Nacional' },
                { valor: 'importado', texto: 'Importado' }
              ]
            })}
            <button type="button" class="btn btn--ghost" data-action="limpar-filtros" data-pagina="prontos">Limpar filtros</button>
          </div>`
        + `<section class="card"><div class="card__body card__body--flush" id="prontos-resultados">${resultados(state)}</div></section>`;
    },

    limparFiltros() {
      Object.assign(filtros, { q: '', tipo: '', condicao: '', origem: '' });
    }
  };

  App.actions['filtro-prontos'] = (valor, evento, el) => {
    filtros[el.dataset.campo] = valor;
    App.porId('prontos-resultados').innerHTML = resultados(App.core.store.state);
  };
})(window.App);
