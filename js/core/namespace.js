(function (global) {
  'use strict';

  /**
   * Namespace único da aplicação.
   * Cada arquivo registra seu módulo em App (App.core, App.data, App.ui, App.pages)
   * e as ações da interface em App.actions. Assim os scripts continuam clássicos
   * (funcionam com duplo clique em index.html) sem poluir o escopo global.
   */
  const App = (global.App = global.App || {});
  App.core = App.core || {};
  App.data = App.data || {};
  App.ui = App.ui || {};
  App.pages = App.pages || {};
  App.actions = App.actions || {};

  App.VERSION = '0.1.0';
  App.STORAGE_KEY = 'kolares-eletricar.demo.v1';

  /** Escapa texto para uso seguro dentro de HTML. */
  App.esc = (valor) => {
    if (valor === null || valor === undefined) return '';
    return String(valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  let contador = 0;

  /** Identificador curto e único para registros criados no demo. */
  App.uid = (prefixo = 'id') => `${prefixo}-${Date.now().toString(36)}-${(contador += 1).toString(36)}`;

  App.porId = (id) => document.getElementById(id);
})(window);
