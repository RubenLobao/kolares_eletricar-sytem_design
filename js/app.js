(function (App) {
  'use strict';

  /**
   * Inicialização: carrega o estado, monta o menu e o seletor de usuário,
   * registra as ações globais e inicia a navegação.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;

  const ORDEM = ['painel', 'prontos', 'pecas', 'carcacas', 'bancada', 'movimentacoes', 'seguranca'];

  function montarIcones() {
    document.querySelectorAll('[data-icone]').forEach((el) => {
      el.outerHTML = c.icone(el.dataset.icone);
    });
  }

  function montarMenu() {
    App.porId('nav').innerHTML = ORDEM.map((id) => {
      const pagina = App.pages[id];
      return `<a class="nav__link" href="#/${id}" data-rota="${id}">${c.icone(pagina.icone)}<span>${App.esc(pagina.titulo)}</span></a>`;
    }).join('');

    // Fecha o painel ao escolher uma seção (mesmo que o hash não mude).
    App.porId('nav').addEventListener('click', fecharMenu);
  }

  function montarUsuario() {
    const select = App.porId('usuario');
    select.innerHTML = d.USUARIOS.map((u) =>
      `<option value="${App.esc(u.id)}">${App.esc(u.nome)} · ${App.esc(fmt.rotulo(u.perfil))}</option>`
    ).join('');
    select.value = App.core.store.state.usuario;
  }

  // Espelho do @media (max-width: 960px) do css/layout.css: abaixo disso o
  // painel é sobreposto; acima, a barra ocupa coluna própria e é recolhível.
  const LARGURA_MENU = 960;

  function menuEstreito() {
    return window.matchMedia(`(max-width: ${LARGURA_MENU}px)`).matches;
  }

  /** A barra lateral está visível na largura atual? */
  function menuVisivel() {
    const app = App.porId('app');
    return menuEstreito()
      ? app.classList.contains('is-nav-open')
      : !app.classList.contains('is-nav-collapsed');
  }

  /** Mantém aria-expanded/aria-label do botão sincronizados com a barra. */
  function sincronizarBotaoMenu() {
    const botao = document.querySelector('[data-action="alternar-menu"]');
    if (!botao) return;
    const visivel = menuVisivel();
    botao.setAttribute('aria-expanded', String(visivel));
    botao.setAttribute('aria-label', visivel ? 'Recolher menu lateral' : 'Abrir menu lateral');
  }

  function fecharMenu() {
    // Em telas estreitas o painel é sobreposto e deve fechar ao navegar,
    // ao escolher uma seção ou ao pressionar Esc. Em telas largas a barra
    // é persistente: navegar não deve recolhê-la.
    if (menuEstreito()) App.porId('app').classList.remove('is-nav-open');
    sincronizarBotaoMenu();
  }

  /**
   * Mede a barra de topo e publica o valor em --topbar-h-real.
   * O painel lateral abre abaixo dela (em telas estreitas a barra pode
   * quebrar em duas linhas, ultrapassando o --topbar-h fixo).
   */
  function medirTopo() {
    const topo = document.querySelector('.topbar');
    if (!topo) return;
    document.documentElement.style.setProperty('--topbar-h-real', `${topo.offsetHeight}px`);
  }

  // ---- Ações globais ----

  App.actions['abrir-registrar'] = () => App.ui.registrar.abrir('entrada');

  App.actions['fechar-modal'] = () => {
    App.ui.ficha.encerrar();
    App.ui.modal.fechar();
  };

  App.actions['alternar-menu'] = () => {
    const app = App.porId('app');
    if (menuEstreito()) app.classList.toggle('is-nav-open');
    else app.classList.toggle('is-nav-collapsed');
    sincronizarBotaoMenu();
  };

  App.actions['fechar-menu'] = fecharMenu;

  App.actions['trocar-usuario'] = (valor) => {
    App.core.store.commit((state) => {
      state.usuario = valor;
    });
    const u = d.usuarioAtual(App.core.store.state);
    c.toast(`Usuário ativo: ${u.nome} (${fmt.rotulo(u.perfil)}).`);
  };

  App.actions['restaurar-exemplo'] = () => {
    App.ui.modal.confirmar({
      titulo: 'Restaurar dados de exemplo?',
      texto: 'Os registros lançados neste navegador serão descartados e o estoque voltará ao estado inicial da demonstração.',
      rotuloConfirmar: 'Restaurar',
      tom: 'perigo',
      aoConfirmar: () => {
        App.core.store.reset();
        montarUsuario();
        c.toast('Dados de exemplo restaurados.');
      }
    });
  };

  App.actions['limpar-filtros'] = (dados) => {
    const pagina = App.pages[dados.pagina];
    if (!pagina || !pagina.limparFiltros) return;
    pagina.limparFiltros();
    App.core.router.render();
  };

  // ---- Início ----

  function iniciar() {
    App.core.store.init();
    montarIcones();
    montarMenu();
    montarUsuario();
    medirTopo();
    sincronizarBotaoMenu();
    App.ui.search.iniciar();
    window.addEventListener('resize', () => {
      medirTopo();
      sincronizarBotaoMenu();
    });

    App.core.store.subscribe(() => {
      App.core.router.render();
      App.porId('usuario').value = App.core.store.state.usuario;
    });

    window.addEventListener('hashchange', fecharMenu);
    window.addEventListener('load', medirTopo);
    App.core.router.iniciar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})(window.App);
