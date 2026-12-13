(function (App) {
  'use strict';

  /**
   * Peças avulsas: saldo, estoque mínimo, endereço e situação de cada componente.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  const filtros = { q: '', componente: '', origem: '', situacao: '' };

  function resultados(state) {
    const q = d.normalizar(filtros.q.trim());
    const lista = state.produtos.filter((p) => {
      if (p.categoria !== 'peca') return false;
      if (filtros.componente && p.componente !== filtros.componente) return false;
      if (filtros.origem && p.origem !== filtros.origem) return false;
      const s = d.saldoPeca(state, p.id);
      if (filtros.situacao === 'abaixo' && s.quantidade >= p.minimo) return false;
      if (filtros.situacao === 'zerado' && s.quantidade > 0) return false;
      if (q && !d.normalizar(`${p.codigo} ${p.descricao} ${p.aplicacao} ${p.marca} ${p.componente}`).includes(q)) return false;
      return true;
    });

    if (!lista.length) return c.vazio('Nenhuma peça encontrada', 'Ajuste os filtros ou busque por outro termo.');

    const linhas = lista.map((p) => {
      const s = d.saldoPeca(state, p.id);
      const tom = s.quantidade <= 0 ? 'warn' : s.quantidade < p.minimo ? 'warn' : 'ok';
      return `<tr>
          <td>
            <button type="button" class="cell-link" data-action="abrir-ficha" data-produto="${esc(p.id)}">
              <span class="cell-code mono">${esc(p.codigo)}</span>
              <span class="cell-name">${esc(d.nomeProduto(p))}</span>
            </button>
          </td>
          <td>${esc(p.componente)}<span class="cell-sub">${esc(p.aplicacao)}</span></td>
          <td class="num"><span class="count count--${tom}">${s.quantidade}</span></td>
          <td class="num">${p.minimo}</td>
          <td>${esc(p.endereco)}</td>
          <td class="num nowrap">${fmt.moeda(p.preco)}</td>
          <td>${c.badgeDisponibilidade(d.disponibilidade(state, p))}</td>
          <td>
            <div class="cell-actions">
              <button type="button" class="btn btn--sm btn--secondary" data-action="entrada-peca" data-produto="${esc(p.id)}"${d.pode(state, 'entrada') ? '' : ' disabled'}>Entrada</button>
              <button type="button" class="btn btn--sm btn--secondary" data-action="saida-peca" data-produto="${esc(p.id)}"${d.pode(state, 'saida') && s.quantidade > 0 ? '' : ' disabled'}>Saída</button>
              <button type="button" class="btn btn--sm btn--ghost" data-action="ajustar-saldo" data-produto="${esc(p.id)}"${d.pode(state, 'ajuste') ? '' : ' disabled'}>Ajustar</button>
            </div>
          </td>
        </tr>`;
    });

    return c.tabela([
      { titulo: 'Item' },
      { titulo: 'Componente / aplicação' },
      { titulo: 'Saldo', classe: 'num' },
      { titulo: 'Mínimo', classe: 'num' },
      { titulo: 'Endereço' },
      { titulo: 'Preço', classe: 'num' },
      { titulo: 'Situação' },
      { titulo: 'Ações' }
    ], linhas);
  }

  App.pages.pecas = {
    titulo: 'Peças avulsas',
    icone: 'pecas',

    render(params) {
      Object.assign(filtros, { q: params.q || '', componente: params.componente || '', origem: params.origem || '', situacao: params.situacao || '' });
      const state = App.core.store.state;
      const componentes = Array.from(new Set(state.produtos.filter((p) => p.categoria === 'peca').map((p) => p.componente))).sort();

      return c.cabecalho('Peças avulsas', 'Saldo, mínimo e endereço de cada componente')
        + `<div class="filters">
            ${c.campo({
              rotulo: 'Buscar', nome: 'q', tipo: 'search', valor: filtros.q, placeholder: 'Código, componente ou aplicação…',
              classe: 'field--search', atributos: 'data-input="filtro-pecas" data-campo="q"'
            })}
            ${c.campo({
              rotulo: 'Componente', nome: 'componente', valor: filtros.componente, atributos: 'data-change="filtro-pecas" data-campo="componente"',
              opcoes: [{ valor: '', texto: 'Todos' }].concat(componentes.map((nome) => ({ valor: nome, texto: nome })))
            })}
            ${c.campo({
              rotulo: 'Origem', nome: 'origem', valor: filtros.origem, atributos: 'data-change="filtro-pecas" data-campo="origem"',
              opcoes: [{ valor: '', texto: 'Todas' }, { valor: 'nacional', texto: 'Nacional' }, { valor: 'importado', texto: 'Importado' }]
            })}
            ${c.campo({
              rotulo: 'Situação', nome: 'situacao', valor: filtros.situacao, atributos: 'data-change="filtro-pecas" data-campo="situacao"',
              opcoes: [
                { valor: '', texto: 'Todas' },
                { valor: 'abaixo', texto: 'Abaixo do mínimo' },
                { valor: 'zerado', texto: 'Zeradas' }
              ]
            })}
            <button type="button" class="btn btn--ghost" data-action="limpar-filtros" data-pagina="pecas">Limpar filtros</button>
          </div>`
        + `<section class="card"><div class="card__body card__body--flush" id="pecas-resultados">${resultados(state)}</div></section>`;
    },

    limparFiltros() {
      Object.assign(filtros, { q: '', componente: '', origem: '', situacao: '' });
    }
  };

  App.actions['filtro-pecas'] = (valor, evento, el) => {
    filtros[el.dataset.campo] = valor;
    App.porId('pecas-resultados').innerHTML = resultados(App.core.store.state);
  };
})(window.App);
