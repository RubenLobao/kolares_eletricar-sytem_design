(function (App) {
  'use strict';

  /**
   * Carcaças e trocas: entradas de carcaça para troca, pendências de clientes
   * (com prazo) e o histórico das trocas realizadas.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  const celulaItem = (p) => `<span class="cell-code mono">${esc(p.codigo)}</span><span class="cell-name">${esc(d.nomeProduto(p))}</span>`;

  function tabelaCarcacas(state, carcacas) {
    const linhas = carcacas.map((u) => {
      const p = d.produto(state, u.produtoId);
      return `<tr>
          <td class="mono nowrap">${esc(u.etiqueta)}</td>
          <td>${celulaItem(p)}</td>
          <td>${esc(u.origem)}</td>
          <td class="nowrap">${fmt.data(u.entradaEm)}<span class="cell-sub">${fmt.haDias(u.entradaEm)}</span></td>
          <td><div class="cell-actions">${App.ui.acoesUnidade(state, u)}</div></td>
        </tr>`;
    });
    return c.tabela(
      [{ titulo: 'Etiqueta' }, { titulo: 'Item' }, { titulo: 'Origem' }, { titulo: 'Entrada' }, { titulo: 'Ação' }],
      linhas,
      'Nenhuma carcaça em estoque.'
    );
  }

  function tabelaPendentes(state, pendentes) {
    const linhas = pendentes.map((t) => {
      const p = d.produto(state, t.produtoId);
      const vencida = fmt.diasAte(t.prazo) < 0;
      return `<tr>
          <td>${esc(t.cliente)}</td>
          <td>${celulaItem(p)}</td>
          <td class="mono nowrap">${esc(t.unidadeEntregue)}</td>
          <td class="nowrap">${fmt.data(t.prazo)}<span class="cell-sub">${esc(fmt.prazo(t.prazo))}</span></td>
          <td>${c.badge(vencida ? 'Vencida' : 'No prazo', vencida ? 'critico' : 'ok')}</td>
          <td>
            <div class="cell-actions">
              <button type="button" class="btn btn--sm btn--primary" data-action="receber-pendencia" data-id="${esc(t.id)}"${d.pode(state, 'entrada') ? '' : ' disabled'}>Receber carcaça</button>
            </div>
          </td>
        </tr>`;
    });
    return c.tabela(
      [{ titulo: 'Cliente' }, { titulo: 'Item' }, { titulo: 'Unidade entregue' }, { titulo: 'Prazo' }, { titulo: 'Situação' }, { titulo: 'Ação' }],
      linhas,
      'Nenhuma carcaça pendente.'
    );
  }

  function tabelaTrocas(state, trocas) {
    const linhas = trocas.map((m) => {
      const p = d.produto(state, m.produtoId);
      const carcaca = d.carcacaDaTroca(state, m.ref);
      let colunaCarcaca = '<span class="muted">—</span>';
      if (carcaca && carcaca.situacao === 'recebida') {
        colunaCarcaca = `${carcaca.unidade ? `<span class="mono">${esc(carcaca.unidade)}</span> ` : ''}${c.badge('Recebida', 'ok')}`;
      } else if (carcaca) {
        colunaCarcaca = `${c.badge('Pendente', 'atencao')}<span class="cell-sub">${esc(fmt.prazo(carcaca.prazo))}</span>`;
      }
      return `<tr>
          <td class="nowrap">${fmt.dataHora(m.em)}</td>
          <td>${celulaItem(p)}</td>
          <td class="mono nowrap">${esc(m.unidade)}</td>
          <td>${esc(m.destino)}</td>
          <td>${colunaCarcaca}</td>
          <td>${esc(m.usuario)}</td>
        </tr>`;
    });
    return c.tabela(
      [{ titulo: 'Data e hora' }, { titulo: 'Item' }, { titulo: 'Unidade entregue' }, { titulo: 'Cliente' }, { titulo: 'Carcaça' }, { titulo: 'Usuário' }],
      linhas,
      'Nenhuma troca registrada.'
    );
  }

  /** Formulário de recebimento: com pendência (preenchido) ou avulso. */
  function abrirFormulario(pendenciaId) {
    const state = App.core.store.state;
    if (!d.pode(state, 'entrada')) {
      c.toast('Seu perfil não permite receber carcaças.', 'critico');
      return;
    }
    const pendencia = state.trocasPendentes.find((t) => t.id === pendenciaId);
    const p = pendencia ? d.produto(state, pendencia.produtoId) : null;
    const conjuntos = state.produtos.filter((x) => x.categoria === 'conjunto');

    const campos = pendencia
      ? `<div class="callout">${c.icone('carcacas')}<div><strong>${esc(pendencia.cliente)}</strong> · ${esc(d.nomeProduto(p))}<br>Unidade entregue: ${esc(pendencia.unidadeEntregue)} · prazo ${fmt.data(pendencia.prazo)}</div></div>`
      : c.campo({
        rotulo: 'Conjunto', nome: 'produtoId', obrigatorio: true, largura: 'total',
        opcoes: [{ valor: '', texto: 'Selecione o conjunto…' }].concat(conjuntos.map((x) => ({
          valor: x.id, texto: `${x.codigo} · ${d.nomeProduto(x)} · ${x.aplicacao}`
        })))
      }) + c.campo({ rotulo: 'Cliente', nome: 'cliente', obrigatorio: true, placeholder: 'Nome do cliente' });

    const corpo = `<form class="form-grid" data-form="form-carcaca">
        <input type="hidden" name="pendenciaId" value="${esc(pendenciaId || '')}">
        ${campos}
        ${c.campo({ rotulo: 'Documento', nome: 'doc', valor: pendencia ? pendencia.doc : '', placeholder: 'Pedido ou nota' })}
        ${c.campo({ rotulo: 'Observação', nome: 'obs', placeholder: 'Estado da carcaça, acessórios…' })}
        <div class="form-actions">
          <button type="button" class="btn btn--ghost" data-action="fechar-modal">Cancelar</button>
          <button type="submit" class="btn btn--primary">Confirmar recebimento</button>
        </div>
      </form>`;

    App.ui.modal.abrir(c.modalShell({
      titulo: 'Receber carcaça',
      subtitulo: 'A carcaça entra no estoque como unidade rastreada, aguardando diagnóstico',
      corpo
    }));
  }

  App.pages.carcacas = {
    titulo: 'Carcaças e trocas',
    icone: 'carcacas',

    render() {
      const state = App.core.store.state;
      const carcacas = state.unidades.filter((u) => u.status === 'carcaca');
      const pendentes = state.trocasPendentes.filter((t) => !t.recebidaEm);
      const trocas = state.movimentacoes.filter((m) => m.tipo === 'saida_troca');

      const acoes = `<button type="button" class="btn btn--primary" data-action="receber-carcaca"${d.pode(state, 'entrada') ? '' : ' disabled'}>${c.icone('entrada')} Receber carcaça</button>`;

      return c.cabecalho('Carcaças e trocas', 'Entradas de carcaça para troca, pendências de clientes e histórico', acoes)
        + c.card('Carcaças em estoque', tabelaCarcacas(state, carcacas), { acoes: c.badge(String(carcacas.length), 'neutro'), semPadding: true })
        + c.card('Carcaças pendentes', tabelaPendentes(state, pendentes), { acoes: c.badge(String(pendentes.length), pendentes.length ? 'atencao' : 'neutro'), semPadding: true })
        + c.card('Histórico de trocas', tabelaTrocas(state, trocas), { acoes: c.badge(String(trocas.length), 'neutro'), semPadding: true });
    }
  };

  App.actions['receber-carcaca'] = () => abrirFormulario('');
  App.actions['receber-pendencia'] = (dados) => abrirFormulario(dados.id);
  App.actions['form-carcaca'] = (dados) => App.ui.executar((s) => d.receberCarcaca(s, dados), { fecharModal: true });
})(window.App);
