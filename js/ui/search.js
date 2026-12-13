(function (App) {
  'use strict';

  /**
   * Busca global de disponibilidade (topo da tela).
   * Digite código, veículo, aplicação, marca ou etiqueta; clique no resultado para abrir a ficha.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  let campo;
  let caixa;

  function fechar() {
    if (!caixa) return;
    caixa.hidden = true;
    caixa.innerHTML = '';
    campo.setAttribute('aria-expanded', 'false');
  }

  function mostrar(termo) {
    const state = App.core.store.state;
    const resultados = d.buscar(state, termo);
    caixa.hidden = false;
    campo.setAttribute('aria-expanded', 'true');

    if (!resultados.length) {
      caixa.innerHTML = `<p class="search__empty">Nenhum item encontrado para “${esc(termo)}”.</p>`;
      return;
    }

    caixa.innerHTML = resultados.map(({ produto: p, etiqueta }) => `
      <button type="button" class="result" data-action="abrir-ficha" data-produto="${esc(p.id)}">
        <span class="result__top">
          <span class="result__main">
            <span class="result__code mono">${esc(p.codigo)}${etiqueta ? ` · ${esc(etiqueta)}` : ''}</span>
            <span class="result__name">${esc(d.nomeProduto(p))}</span>
            <span class="result__app">${esc(p.aplicacao)}</span>
          </span>
          <span class="result__meta">${esc(p.endereco)} · ${fmt.moeda(p.preco)}</span>
        </span>
        <span class="result__badges">${c.resumoDisponibilidade(state, p)}</span>
      </button>`).join('');
  }

  App.ui.search = {
    fechar,

    iniciar() {
      campo = App.porId('busca-global');
      caixa = App.porId('busca-resultados');

      // Navegação por teclado: setas percorrem os resultados, Enter abre o primeiro.
      campo.addEventListener('keydown', (evento) => {
        if (caixa.hidden) return;
        const primeiro = caixa.querySelector('.result');
        if (!primeiro) return;
        if (evento.key === 'ArrowDown') {
          evento.preventDefault();
          primeiro.focus();
        } else if (evento.key === 'Enter') {
          evento.preventDefault();
          primeiro.click();
        }
      });

      caixa.addEventListener('keydown', (evento) => {
        const atual = document.activeElement;
        if (evento.key === 'ArrowDown' && atual.nextElementSibling) {
          evento.preventDefault();
          atual.nextElementSibling.focus();
        } else if (evento.key === 'ArrowUp') {
          evento.preventDefault();
          if (atual.previousElementSibling) atual.previousElementSibling.focus();
          else campo.focus();
        }
      });

      document.addEventListener('click', (evento) => {
        if (!App.porId('busca').contains(evento.target)) fechar();
      });
    }
  };

  App.actions['busca-global'] = (valor) => {
    const termo = valor.trim();
    if (termo.length < 2) {
      fechar();
      return;
    }
    mostrar(termo);
  };

  App.actions['abrir-ficha'] = (dados) => {
    fechar();
    // Devolve o foco à busca para que, ao fechar a ficha, ele volte para cá.
    campo.focus();
    App.ui.ficha.abrir(dados.produto);
  };
})(window.App);
