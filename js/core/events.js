(function (App) {
  'use strict';

  /**
   * Eventos por delegação: um único listener por tipo de evento, para todo o documento.
   * As telas marcam os elementos com data-action, data-form, data-input ou data-change
   * e registram o comportamento em App.actions. Assim não há handlers soltos no HTML.
   */
  const dadosDoFormulario = (form) => {
    const dados = {};
    new FormData(form).forEach((valor, chave) => {
      dados[chave] = valor;
    });
    return dados;
  };

  // Cliques: data-action="nome-da-acao"
  document.addEventListener('click', (evento) => {
    const el = evento.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = App.actions[el.dataset.action];
    if (!fn) return;
    evento.preventDefault();
    fn(el.dataset, evento, el);
  });

  // Envio de formulários: data-form="nome-da-acao"
  document.addEventListener('submit', (evento) => {
    const form = evento.target.closest('form[data-form]');
    if (!form) return;
    evento.preventDefault();
    const fn = App.actions[form.dataset.form];
    if (fn) fn(dadosDoFormulario(form), evento, form);
  });

  // Digitação: data-input="nome-da-acao"
  document.addEventListener('input', (evento) => {
    const el = evento.target.closest('[data-input]');
    if (!el) return;
    const fn = App.actions[el.dataset.input];
    if (fn) fn(el.value, evento, el);
  });

  // Alteração de campos: data-change="nome-da-acao"
  document.addEventListener('change', (evento) => {
    const el = evento.target.closest('[data-change]');
    if (!el) return;
    const fn = App.actions[el.dataset.change];
    if (fn) fn(el.value, evento, el);
  });

  // Mantém o foco dentro do modal enquanto ele estiver aberto.
  function manterFocoNoModal(evento) {
    const modal = document.querySelector('#modal-root .modal');
    if (!modal) return;
    const focaveis = modal.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      if (App.ui.modal.aberto()) {
        App.actions['fechar-modal']();
        return;
      }
      const resultados = App.porId('busca-resultados');
      if (resultados && !resultados.hidden) {
        App.ui.search.fechar();
        App.porId('busca-global').focus();
        return;
      }
      if (App.porId('app').classList.contains('is-nav-open')) App.actions['fechar-menu']();
      return;
    }

    if (evento.key === 'Tab' && App.ui.modal.aberto()) {
      manterFocoNoModal(evento);
      return;
    }

    // Atalho: "/" foca a busca quando o usuário não está digitando em um campo.
    const ativo = document.activeElement;
    const digitando = ativo && ['INPUT', 'SELECT', 'TEXTAREA'].includes(ativo.tagName);
    if (evento.key === '/' && !digitando) {
      evento.preventDefault();
      App.porId('busca-global').focus();
    }
  });
})(window.App);
