(function (App) {
  'use strict';

  /**
   * Ações sobre unidades e peças.
   * Os botões mudam conforme o status da unidade e o perfil do usuário ativo;
   * cada ação chama a regra de negócio, grava e avisa o usuário.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const esc = App.esc;

  function botao(rotulo, acao, etiqueta, permissao, estilo) {
    const permitido = d.pode(App.core.store.state, permissao);
    return `<button type="button" class="btn btn--sm ${estilo || 'btn--secondary'}" data-action="${acao}" data-unidade="${esc(etiqueta)}"`
      + `${permitido ? '' : ' disabled title="Seu perfil não tem esta permissão"'}>${rotulo}</button>`;
  }

  /** Botões de ação para uma unidade, conforme o status e as permissões. */
  App.ui.acoesUnidade = (state, u) => {
    switch (u.status) {
      case 'pronto':
        return botao('Saída', 'saida-unidade', u.etiqueta, 'saida')
          + botao('Troca', 'troca-unidade', u.etiqueta, 'troca')
          + botao('Reservar', 'reservar-unidade', u.etiqueta, 'reserva', 'btn--ghost');
      case 'reservado':
        return botao('Saída', 'saida-unidade', u.etiqueta, 'saida')
          + botao('Troca', 'troca-unidade', u.etiqueta, 'troca')
          + botao('Liberar', 'liberar-reserva', u.etiqueta, 'reserva', 'btn--ghost');
      case 'carcaca':
        return botao('Iniciar diagnóstico', 'iniciar-diagnostico', u.etiqueta, 'triagem', 'btn--primary');
      case 'diagnostico':
        return botao('Enviar para bancada', 'enviar-bancada', u.etiqueta, 'bancada', 'btn--primary')
          + botao('Descartar', 'descartar-unidade', u.etiqueta, 'sucata', 'btn--danger');
      case 'bancada':
        return botao('Consumir peça', 'consumir-peca', u.etiqueta, 'consumo')
          + botao('Concluir', 'concluir-bancada', u.etiqueta, 'bancada', 'btn--primary')
          + botao('Descartar', 'descartar-unidade', u.etiqueta, 'sucata', 'btn--danger');
      case 'extraviado':
        return botao('Localizada', 'localizar-unidade', u.etiqueta, 'contagem', 'btn--primary');
      default:
        return '';
    }
  };

  /**
   * Trata o resultado de uma regra de negócio: mostra o aviso e, se a ficha
   * estava aberta, atualiza-a. Devolve false quando a regra falhou.
   */
  function concluir(resultado, opcoes) {
    const o = opcoes || {};
    if (!resultado.ok) {
      c.toast(resultado.erro, 'critico');
      return false;
    }
    c.toast(resultado.mensagem, o.tom);
    if (App.ui.ficha.ativa()) App.ui.ficha.reabrirSeAtiva();
    else if (o.fecharModal) App.ui.modal.fechar();
    return true;
  }

  function executar(regra, opcoes) {
    return concluir(App.core.store.commit(regra), opcoes);
  }

  App.ui.executar = executar;

  // ---- Ações diretas ----

  App.actions['iniciar-diagnostico'] = (dados) => executar((s) => d.iniciarDiagnostico(s, dados.unidade));
  App.actions['enviar-bancada'] = (dados) => executar((s) => d.enviarParaBancada(s, dados.unidade));
  App.actions['liberar-reserva'] = (dados) => executar((s) => d.liberarReserva(s, dados.unidade));
  App.actions['localizar-unidade'] = (dados) => executar((s) => d.localizarUnidade(s, dados.unidade));

  // ---- Ações que abrem o lançamento rápido já preenchido ----

  App.actions['saida-unidade'] = (dados) => {
    const u = d.unidade(App.core.store.state, dados.unidade);
    if (u) App.ui.registrar.abrir('saida', { produtoId: u.produtoId, unidade: u.etiqueta });
  };
  App.actions['troca-unidade'] = (dados) => App.ui.registrar.abrir('troca', { unidade: dados.unidade });
  App.actions['consumir-peca'] = (dados) => App.ui.registrar.abrir('bancada', { unidade: dados.unidade, acao: 'consumir' });
  App.actions['concluir-bancada'] = (dados) => App.ui.registrar.abrir('bancada', { unidade: dados.unidade, acao: 'concluir' });
  App.actions['entrada-peca'] = (dados) => App.ui.registrar.abrir('entrada', { produtoId: dados.produto });
  App.actions['saida-peca'] = (dados) => App.ui.registrar.abrir('saida', { produtoId: dados.produto });

  // ---- Ações com confirmação ----

  App.actions['reservar-unidade'] = (dados) => {
    App.ui.modal.confirmar({
      titulo: `Reservar ${dados.unidade}`,
      texto: 'A unidade deixa de aparecer como disponível até a reserva ser liberada ou a saída ser registrada.',
      rotuloConfirmar: 'Reservar',
      campo: 'Cliente',
      placeholder: 'Nome do cliente',
      obrigatorio: true,
      aoConfirmar: (cliente) => executar((s) => d.reservarUnidade(s, { unidade: dados.unidade, cliente }))
    });
  };

  App.actions['descartar-unidade'] = (dados) => {
    App.ui.modal.confirmar({
      titulo: 'Dar baixa como sucata',
      texto: `A unidade ${dados.unidade} sairá do estoque. A baixa fica registrada com seu usuário e horário.`,
      rotuloConfirmar: 'Confirmar sucata',
      tom: 'perigo',
      campo: 'Motivo',
      placeholder: 'Ex.: estator queimado, sem recuperação',
      obrigatorio: true,
      aoConfirmar: (motivo) => executar((s) => d.descartarUnidade(s, { unidade: dados.unidade, obs: motivo }))
    });
  };

  App.actions['ajustar-saldo'] = (dados) => {
    const state = App.core.store.state;
    const p = d.produto(state, dados.produto);
    if (!p) return;
    const atual = d.saldoPeca(state, p.id).quantidade;
    App.ui.modal.abrir(c.modalShell({
      titulo: 'Ajustar saldo',
      subtitulo: `${p.codigo} · ${d.nomeProduto(p)}`,
      corpo: `<form class="form-grid" data-form="form-ajuste">
          <input type="hidden" name="produtoId" value="${esc(p.id)}">
          ${c.campo({ rotulo: 'Saldo atual', nome: 'atual', valor: atual, atributos: 'disabled' })}
          ${c.campo({ rotulo: 'Novo saldo', nome: 'quantidade', tipo: 'number', min: 0, valor: atual, obrigatorio: true })}
          ${c.campo({ rotulo: 'Motivo', nome: 'motivo', obrigatorio: true, placeholder: 'Ex.: contagem, perda, erro de lançamento', largura: 'total' })}
          <div class="form-actions">
            <button type="button" class="btn btn--ghost" data-action="fechar-modal">Cancelar</button>
            <button type="submit" class="btn btn--primary">Confirmar ajuste</button>
          </div>
        </form>`
    }));
  };

  App.actions['form-ajuste'] = (dados) => executar((s) => d.ajustarSaldo(s, dados), { fecharModal: true });

  App.actions['confirmar-modal'] = () => {
    const campo = document.querySelector('#modal-root [name="motivo"]');
    const motivo = campo ? campo.value.trim() : '';
    if (campo && campo.required && !motivo) {
      c.toast('Preencha o campo antes de confirmar.', 'critico');
      campo.focus();
      return;
    }
    const aoConfirmar = App.ui.modal.aoConfirmar;
    if (!aoConfirmar) return;
    if (aoConfirmar(motivo) === false) return; // falhou: mantém o modal aberto
    if (!App.ui.ficha.ativa()) App.ui.modal.fechar();
  };
})(window.App);
