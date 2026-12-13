(function (App) {
  'use strict';

  /**
   * Rotas por hash (#/painel, #/prontos?tipo=alternador...).
   * Não depende de servidor nem de History API: funciona abrindo o arquivo direto.
   */
  /** As páginas se registram em App.pages (js/ui/pages/*); este módulo só lê. */
  const paginas = () => App.pages;
  let atual = { id: 'painel', params: {} };

  function lerRota() {
    const bruto = (window.location.hash || '').replace(/^#\/?/, '');
    const [caminho, consulta] = bruto.split('?');
    const params = {};
    new URLSearchParams(consulta || '').forEach((valor, chave) => {
      params[chave] = valor;
    });
    return { id: caminho || 'painel', params };
  }

  function renderizar(opcoes) {
    const rota = lerRota();
    const registro = paginas();
    const pagina = registro[rota.id] || registro.painel;
    atual = { id: registro[rota.id] ? rota.id : 'painel', params: rota.params };

    App.porId('conteudo').innerHTML = pagina.render(rota.params);
    document.title = `${pagina.titulo} · Kolares Eletricar`;

    document.querySelectorAll('[data-rota]').forEach((link) => {
      const ativo = link.dataset.rota === atual.id;
      link.classList.toggle('is-active', ativo);
      if (ativo) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (!opcoes || opcoes.rolar) window.scrollTo(0, 0);
  }

  App.core.router = {
    iniciar() {
      window.addEventListener('hashchange', () => renderizar({ rolar: true }));
      renderizar({ rolar: true });
    },

    /** Re-renderiza a página atual sem mexer na rolagem. */
    render() {
      renderizar();
    },

    ir(id, params) {
      const consulta = params ? `?${new URLSearchParams(params).toString()}` : '';
      const destino = `#/${id}${consulta}`;
      if (window.location.hash === destino) renderizar({ rolar: true });
      else window.location.hash = destino;
    },

    atual: () => atual
  };
})(window.App);
