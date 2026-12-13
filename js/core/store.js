(function (App) {
  'use strict';

  /**
   * Estado único da aplicação.
   * Guarda tudo em memória, persiste em localStorage e avisa as telas a cada alteração.
   * Se o armazenamento não estiver disponível (modo privado, por exemplo),
   * o demo continua funcionando apenas em memória.
   */
  const ouvintes = [];

  function salvar(state) {
    try {
      window.localStorage.setItem(App.STORAGE_KEY, JSON.stringify(state));
    } catch (erro) {
      /* sem armazenamento: segue apenas em memória */
    }
  }

  function carregar() {
    try {
      const bruto = window.localStorage.getItem(App.STORAGE_KEY);
      return bruto ? JSON.parse(bruto) : null;
    } catch (erro) {
      return null;
    }
  }

  function notificar() {
    ouvintes.forEach((fn) => fn(store.state));
  }

  const store = {
    state: null,

    /** Carrega o estado salvo ou cria um novo a partir dos dados de exemplo. */
    init() {
      const salvo = carregar();
      store.state = salvo && salvo.versao === App.data.SEED_VERSAO ? salvo : App.data.criarSeed();
      salvar(store.state);
      return store.state;
    },

    /** Volta ao estado inicial da demonstração. */
    reset() {
      store.state = App.data.criarSeed();
      salvar(store.state);
      notificar();
    },

    /** Executa uma alteração no estado, grava e avisa as telas. */
    commit(alteracao) {
      const resultado = alteracao(store.state);
      salvar(store.state);
      notificar();
      return resultado;
    },

    subscribe(fn) {
      ouvintes.push(fn);
    }
  };

  App.core.store = store;
})(window.App);
