(function (App) {
  'use strict';

  /**
   * Lançamento rápido ("Registrar"): entrada, saída, troca e bancada.
   * É a tela pensada para o registro diário: poucos campos e o mínimo de cliques.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  const estado = { aba: 'entrada', produtoId: '', unidade: '', acao: '', valores: {} };

  const ABAS = [
    { id: 'entrada', rotulo: 'Entrada', icone: 'entrada', permissao: 'entrada' },
    { id: 'saida', rotulo: 'Saída', icone: 'saida', permissao: 'saida' },
    { id: 'troca', rotulo: 'Troca', icone: 'troca', permissao: 'troca' },
    { id: 'bancada', rotulo: 'Bancada', icone: 'bancada', permissao: 'triagem' }
  ];

  const ACOES_POR_STATUS = {
    carcaca: [{ valor: 'diagnostico', texto: 'Iniciar diagnóstico' }],
    diagnostico: [{ valor: 'bancada', texto: 'Enviar para recondicionamento' }],
    bancada: [
      { valor: 'consumir', texto: 'Consumir peça' },
      { valor: 'concluir', texto: 'Concluir (item pronto)' }
    ]
  };

  const opcaoVazia = (texto) => ({ valor: '', texto });

  function opcoesProdutos(state, filtro) {
    return ['conjunto', 'peca'].map((categoria) => ({
      grupo: categoria === 'conjunto' ? 'Conjuntos' : 'Peças avulsas',
      opcoes: state.produtos
        .filter((p) => p.categoria === categoria && (!filtro || filtro(p)))
        .map((p) => ({ valor: p.id, texto: `${p.codigo} · ${p.descricao} ${p.marca} · ${p.aplicacao}` }))
    })).filter((g) => g.opcoes.length);
  }

  function semPermissao(state) {
    const u = d.usuarioAtual(state);
    return `<div class="callout callout--atencao">${c.icone('alerta')}<div><strong>Seu perfil não permite este registro.</strong><br>`
      + `${esc(u.nome)} está como ${esc(fmt.rotulo(u.perfil))}. Troque o usuário no topo da tela para testar com outro perfil.</div></div>`;
  }

  function rodape(rotulo) {
    return `<div class="form-actions">
        <button type="button" class="btn btn--ghost" data-action="fechar-modal">Cancelar</button>
        <button type="submit" class="btn btn--primary">${esc(rotulo)}</button>
      </div>`;
  }

  // ---- Formulários ----

  function entrada(state) {
    if (!d.pode(state, 'entrada')) return semPermissao(state);
    const v = estado.valores;
    const p = d.produto(state, estado.produtoId);
    const campos = [
      c.campo({
        rotulo: 'Item', nome: 'produtoId', obrigatorio: true, valor: estado.produtoId, largura: 'total',
        opcoes: [opcaoVazia('Selecione um item…')].concat(opcoesProdutos(state)),
        atributos: 'data-change="registrar-produto"'
      }),
      c.campo({
        rotulo: 'Quantidade', nome: 'qtd', tipo: 'number', min: 1, max: 50, valor: v.qtd || 1, obrigatorio: true,
        dica: p && p.categoria === 'conjunto' ? 'Cada unidade recebe uma etiqueta própria.' : 'Unidades avulsas.'
      })
    ];
    if (p && p.categoria === 'conjunto') {
      campos.push(c.campo({
        rotulo: 'Condição', nome: 'condicao', valor: v.condicao || 'novo',
        opcoes: [{ valor: 'novo', texto: 'Novo' }, { valor: 'recondicionado', texto: 'Recondicionado' }, { valor: 'troca', texto: 'Troca' }]
      }));
    }
    campos.push(
      c.campo({ rotulo: 'Origem', nome: 'origem', valor: v.origem || '', placeholder: 'Fornecedor ou cliente', obrigatorio: true }),
      c.campo({ rotulo: 'Documento', nome: 'doc', valor: v.doc || '', placeholder: 'Nota ou pedido' }),
      c.campo({ rotulo: 'Observação', nome: 'obs', tipo: 'textarea', valor: v.obs || '', largura: 'total' })
    );
    return `<form class="form-grid" data-form="form-entrada">${campos.join('')}${rodape('Registrar entrada')}</form>`;
  }

  function saida(state) {
    if (!d.pode(state, 'saida')) return semPermissao(state);
    const v = estado.valores;
    const p = d.produto(state, estado.produtoId);
    const comEstoque = (x) => (x.categoria === 'conjunto'
      ? d.unidadesDisponiveis(state, x.id).length > 0
      : d.saldoPeca(state, x.id).quantidade > 0);

    const campos = [
      c.campo({
        rotulo: 'Item', nome: 'produtoId', obrigatorio: true, valor: estado.produtoId, largura: 'total',
        opcoes: [opcaoVazia('Selecione um item…')].concat(opcoesProdutos(state, comEstoque)),
        atributos: 'data-change="registrar-produto"'
      })
    ];

    if (p && p.categoria === 'conjunto') {
      const unidades = d.unidadesDisponiveis(state, p.id);
      const selecionada = unidades.some((u) => u.etiqueta === estado.unidade) ? estado.unidade : unidades[0].etiqueta;
      campos.push(c.campo({
        rotulo: 'Unidade', nome: 'unidade', obrigatorio: true, valor: selecionada, largura: 'total',
        opcoes: unidades.map((u) => ({
          valor: u.etiqueta,
          texto: `${u.etiqueta} · ${fmt.rotulo(u.condicao)}${u.status === 'reservado' ? ' · reservada' : ''} · ${u.endereco}`
        })),
        dica: 'Somente unidades prontas ou reservadas.'
      }));
    } else if (p) {
      const s = d.saldoPeca(state, p.id);
      campos.push(c.campo({
        rotulo: 'Quantidade', nome: 'qtd', tipo: 'number', min: 1, max: s.quantidade, valor: v.qtd || 1, obrigatorio: true,
        dica: `Disponível: ${s.quantidade}`
      }));
    }

    campos.push(
      c.campo({ rotulo: 'Destino (cliente)', nome: 'destino', valor: v.destino || '', placeholder: 'Nome do cliente', obrigatorio: true }),
      c.campo({ rotulo: 'Documento', nome: 'doc', valor: v.doc || '', placeholder: 'Pedido ou nota' }),
      c.campo({ rotulo: 'Observação', nome: 'obs', tipo: 'textarea', valor: v.obs || '', largura: 'total' })
    );
    return `<form class="form-grid" data-form="form-saida">${campos.join('')}${rodape('Registrar saída')}</form>`;
  }

  function troca(state) {
    if (!d.pode(state, 'troca')) return semPermissao(state);
    const v = estado.valores;
    const unidades = state.unidades.filter((u) => u.status === 'pronto' || u.status === 'reservado');
    const grupos = [];
    state.produtos.forEach((p) => {
      const doProduto = unidades.filter((u) => u.produtoId === p.id);
      if (!doProduto.length) return;
      grupos.push({
        grupo: `${p.codigo} · ${d.nomeProduto(p)}`,
        opcoes: doProduto.map((u) => ({
          valor: u.etiqueta,
          texto: `${u.etiqueta} · ${fmt.rotulo(u.condicao)}${u.status === 'reservado' ? ' · reservada' : ''}`
        }))
      });
    });
    const carcaca = v.carcaca || 'recebida';

    const campos = [
      c.campo({
        rotulo: 'Unidade entregue', nome: 'unidade', obrigatorio: true, valor: estado.unidade, largura: 'total',
        opcoes: [opcaoVazia('Selecione a unidade pronta…')].concat(grupos)
      }),
      c.campo({ rotulo: 'Cliente', nome: 'cliente', valor: v.cliente || '', placeholder: 'Nome do cliente', obrigatorio: true }),
      c.campo({
        rotulo: 'Carcaça', nome: 'carcaca', valor: carcaca,
        opcoes: [
          { valor: 'recebida', texto: 'Recebida agora' },
          { valor: 'pendente', texto: 'Pendente (cliente devolve depois)' }
        ],
        atributos: 'data-change="registrar-carcaca"'
      })
    ];
    if (carcaca === 'pendente') {
      campos.push(c.campo({ rotulo: 'Prazo de devolução', nome: 'prazo', tipo: 'date', valor: v.prazo || d.dataRelativa(15), obrigatorio: true }));
    }
    campos.push(
      c.campo({ rotulo: 'Documento', nome: 'doc', valor: v.doc || '', placeholder: 'Pedido ou nota' }),
      c.campo({ rotulo: 'Observação', nome: 'obs', tipo: 'textarea', valor: v.obs || '', largura: 'total' }),
      `<div class="callout">${c.icone('troca')}<div>A troca registra duas movimentações de uma vez: a <strong>saída</strong> da unidade entregue e a <strong>entrada</strong> da carcaça (ou uma pendência com prazo).</div></div>`
    );
    return `<form class="form-grid" data-form="form-troca">${campos.join('')}${rodape('Registrar troca')}</form>`;
  }

  function bancada(state) {
    if (!d.pode(state, 'triagem')) return semPermissao(state);
    const v = estado.valores;
    const unidades = state.unidades.filter((u) => ACOES_POR_STATUS[u.status]);
    if (!unidades.length) {
      return c.vazio('Nenhuma unidade aguardando bancada', 'Receba uma carcaça ou registre uma troca para começar.');
    }
    const u = unidades.find((x) => x.etiqueta === estado.unidade) || unidades[0];
    const p = d.produto(state, u.produtoId);
    const acoes = ACOES_POR_STATUS[u.status];
    const acao = acoes.some((a) => a.valor === estado.acao) ? estado.acao : acoes[0].valor;

    const campos = [
      c.campo({
        rotulo: 'Unidade', nome: 'unidade', valor: u.etiqueta, largura: 'total',
        opcoes: unidades.map((x) => ({
          valor: x.etiqueta,
          texto: `${x.etiqueta} · ${d.nomeProduto(d.produto(state, x.produtoId))} · ${fmt.rotuloStatus(x.status)}`
        })),
        atributos: 'data-change="registrar-unidade"'
      }),
      c.campo({
        rotulo: 'Ação', nome: 'acao', valor: acao, largura: 'total', opcoes: acoes,
        atributos: 'data-change="registrar-acao"'
      })
    ];

    if (acao === 'consumir') {
      const pecas = state.produtos.filter((x) => x.categoria === 'peca' && d.saldoPeca(state, x.id).quantidade > 0);
      campos.push(c.campo({
        rotulo: 'Peça', nome: 'produtoId', obrigatorio: true, valor: v.produtoId || '', largura: 'total',
        opcoes: [opcaoVazia('Selecione a peça…')].concat(pecas.map((x) => ({
          valor: x.id,
          texto: `${x.codigo} · ${x.descricao} · saldo ${d.saldoPeca(state, x.id).quantidade}`
        })))
      }));
      campos.push(c.campo({ rotulo: 'Quantidade', nome: 'qtd', tipo: 'number', min: 1, valor: v.qtd || 1, obrigatorio: true }));
    }

    if (acao === 'concluir') {
      campos.push(c.campo({
        rotulo: 'Condição', nome: 'condicao', valor: v.condicao || 'recondicionado',
        opcoes: [{ valor: 'recondicionado', texto: 'Recondicionado' }, { valor: 'troca', texto: 'Troca' }]
      }));
      campos.push(c.campo({ rotulo: 'Endereço', nome: 'endereco', valor: v.endereco || p.endereco, obrigatorio: true }));
    }

    campos.push(
      c.campo({ rotulo: 'Observação', nome: 'obs', tipo: 'textarea', valor: v.obs || '', largura: 'total' }),
      `<div class="callout">${c.icone('bancada')}<div><strong>${esc(u.etiqueta)}</strong> · ${esc(d.nomeProduto(p))}<br>${esc(u.os || 'Sem OS')} · ${esc(u.origem)}</div></div>`
    );
    return `<form class="form-grid" data-form="form-bancada">${campos.join('')}${rodape('Confirmar')}</form>`;
  }

  const FORMULARIOS = { entrada, saida, troca, bancada };

  // ---- Desenho e navegação ----

  function desenhar() {
    const state = App.core.store.state;
    const usuario = d.usuarioAtual(state);
    const abas = ABAS.map((a) => `<button type="button" role="tab" class="tab${a.id === estado.aba ? ' is-active' : ''}" aria-selected="${a.id === estado.aba}" data-action="registrar-aba" data-aba="${a.id}">${c.icone(a.icone)}${a.rotulo}</button>`).join('');
    const corpo = `<div class="tabs" role="tablist" aria-label="Tipo de registro">${abas}</div>`
      + `<div role="tabpanel">${FORMULARIOS[estado.aba](state)}</div>`;
    App.ui.modal.abrir(c.modalShell({
      titulo: 'Registrar movimentação',
      subtitulo: `Usuário: ${usuario.nome} · ${fmt.rotulo(usuario.perfil)}`,
      corpo
    }));
  }

  /** Guarda o que já foi digitado antes de redesenhar o formulário. */
  function guardarFormulario(form) {
    const valores = {};
    new FormData(form).forEach((valor, chave) => {
      valores[chave] = valor;
    });
    estado.valores = valores;
  }

  function submeter(aba, dados) {
    const r = App.core.store.commit((state) => {
      if (aba === 'entrada') return d.registrarEntrada(state, dados);
      if (aba === 'saida') return d.registrarSaida(state, dados);
      if (aba === 'troca') return d.registrarTroca(state, dados);
      if (dados.acao === 'diagnostico') return d.iniciarDiagnostico(state, dados.unidade);
      if (dados.acao === 'bancada') return d.enviarParaBancada(state, dados.unidade);
      if (dados.acao === 'consumir') return d.consumirPeca(state, dados);
      return d.concluirBancada(state, dados);
    });
    if (!r.ok) {
      c.toast(r.erro, 'critico');
      return;
    }
    App.ui.modal.fechar();
    c.toast(r.mensagem);
    App.ui.ficha.reabrirSeAtiva();
  }

  App.ui.registrar = {
    /** aba: entrada | saida | troca | bancada · prefill: { produtoId, unidade, acao } */
    abrir(aba, prefill) {
      const p = prefill || {};
      estado.aba = aba || 'entrada';
      estado.produtoId = p.produtoId || '';
      estado.unidade = p.unidade || '';
      estado.acao = p.acao || '';
      estado.valores = {};
      desenhar();
    }
  };

  App.actions['registrar-aba'] = (dados) => {
    estado.aba = dados.aba;
    estado.produtoId = '';
    estado.unidade = '';
    estado.acao = '';
    estado.valores = {};
    desenhar();
  };

  App.actions['registrar-produto'] = (valor, evento, el) => {
    guardarFormulario(el.form);
    estado.produtoId = valor;
    estado.unidade = '';
    desenhar();
  };

  App.actions['registrar-unidade'] = (valor, evento, el) => {
    guardarFormulario(el.form);
    estado.unidade = valor;
    estado.acao = '';
    desenhar();
  };

  App.actions['registrar-acao'] = (valor, evento, el) => {
    guardarFormulario(el.form);
    estado.acao = valor;
    desenhar();
  };

  App.actions['registrar-carcaca'] = (valor, evento, el) => {
    guardarFormulario(el.form);
    desenhar();
  };

  App.actions['form-entrada'] = (dados) => submeter('entrada', dados);
  App.actions['form-saida'] = (dados) => submeter('saida', dados);
  App.actions['form-troca'] = (dados) => submeter('troca', dados);
  App.actions['form-bancada'] = (dados) => submeter('bancada', dados);
})(window.App);
