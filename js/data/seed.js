(function (App) {
  'use strict';

  /**
   * Monta o estado inicial da demonstração a partir dos arquivos de dados.
   * As datas são relativas a "agora", para que os registros de hoje nunca fiquem velhos.
   */
  App.data.SEED_VERSAO = 1;

  const PERFIL_POR_NOME = {
    Carlos: 'gerente',
    Fernanda: 'vendedor',
    Rogério: 'tecnico',
    Patrícia: 'estoque'
  };

  const pad = (n) => String(n).padStart(2, '0');

  const minutosAtras = (minutos) => new Date(Date.now() - minutos * 60000).toISOString();

  function dataRelativa(dias) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dias);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  App.data.criarSeed = () => {
    const produtos = App.data.produtos.map((p) => Object.assign({}, p));

    const unidades = App.data.unidades.map((l) => ({
      etiqueta: l[0],
      produtoId: l[1],
      condicao: l[2],
      status: l[3],
      endereco: l[4],
      os: l[5],
      origem: l[6],
      entradaEm: minutosAtras(l[7]),
      obs: l[8]
    }));

    const saldos = {};
    App.data.saldos.forEach((l) => {
      saldos[l[0]] = { quantidade: l[1], reservado: l[2] };
    });

    const movimentacoes = App.data.movimentacoes.map((l, i) => ({
      id: `MOV-S${i + 1}`,
      tipo: l[1],
      em: minutosAtras(l[0]),
      usuario: l[8],
      perfil: PERFIL_POR_NOME[l[8]] || 'estoque',
      produtoId: l[2],
      unidade: l[3],
      qtd: l[4],
      origem: l[5],
      destino: l[6],
      doc: l[7],
      obs: l[9],
      ref: l[10]
    }));

    const trocasPendentes = App.data.trocasPendentes.map((l) => ({
      id: l[0],
      cliente: l[1],
      produtoId: l[2],
      unidadeEntregue: l[3],
      prazo: dataRelativa(l[4]),
      doc: l[5],
      criadaEm: minutosAtras(l[6]),
      recebidaEm: ''
    }));

    const contagens = App.data.contagens.map((l, i) => ({
      id: `CNT-S${i + 1}`,
      em: minutosAtras(l[0]),
      usuario: l[1],
      itens: l[2],
      divergencias: l[3],
      detalhe: l[4]
    }));

    const checklist = {};
    App.data.checklistMarcado.forEach((id) => {
      checklist[id] = true;
    });

    return {
      versao: App.data.SEED_VERSAO,
      usuario: 'carlos',
      produtos,
      unidades,
      saldos,
      movimentacoes,
      trocasPendentes,
      contagens,
      checklist
    };
  };
})(window.App);
