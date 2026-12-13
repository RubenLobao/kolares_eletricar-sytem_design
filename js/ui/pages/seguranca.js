(function (App) {
  'use strict';

  /**
   * Segurança do estoque: plano em camadas com checklist, etiqueta de rastreio
   * e contagem cíclica. O plano detalhado está em docs/SEGURANCA.md.
   */
  const c = App.ui.components;
  const d = App.core.domain;
  const fmt = App.core.format;
  const esc = App.esc;

  const pagina = { sorteio: null, etiqueta: '' };

  // ---- Checklist ----

  function camada(state, cam) {
    const feitos = cam.itens.filter((item) => state.checklist[item.id]).length;
    return `<section class="card">
        <header class="layer__head">
          <span class="layer__icon">${c.icone(cam.icone)}</span>
          <div>
            <h2 class="layer__title">${esc(cam.titulo)}</h2>
            <p class="layer__summary">${esc(cam.resumo)}</p>
          </div>
          ${c.badge(`${feitos}/${cam.itens.length}`, feitos === cam.itens.length ? 'ok' : 'neutro')}
        </header>
        <div class="layer__body">
          <ul class="checklist">
            ${cam.itens.map((item) => `
              <li>
                <label class="checklist__item${state.checklist[item.id] ? ' is-done' : ''}">
                  <input type="checkbox" data-action="alternar-checklist" data-id="${esc(item.id)}"${state.checklist[item.id] ? ' checked' : ''}>
                  <span>${esc(item.texto)}</span>
                </label>
              </li>`).join('')}
          </ul>
        </div>
      </section>`;
  }

  function progresso(state) {
    const camadas = App.data.seguranca.camadas;
    const total = camadas.reduce((n, cam) => n + cam.itens.length, 0);
    const feitos = camadas.reduce((n, cam) => n + cam.itens.filter((item) => state.checklist[item.id]).length, 0);
    const pct = Math.round((feitos / total) * 100);
    return `<div class="progress">
        <div class="progress__track" role="progressbar" aria-label="Itens do plano implantados" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress__bar" style="width: ${pct}%"></div>
        </div>
        <p class="progress__label"><strong>${feitos}</strong> de ${total} itens implantados (${pct}%)</p>
      </div>`;
  }

  // ---- Etiqueta de rastreio ----

  function etiqueta(state) {
    const unidades = state.unidades.filter((u) => u.status !== 'vendido' && u.status !== 'sucata');
    if (!unidades.length) return c.vazio('Nenhuma unidade para etiquetar');
    const atual = unidades.find((u) => u.etiqueta === pagina.etiqueta) || unidades[0];
    const p = d.produto(state, atual.produtoId);

    return `<div class="tag-wrap">
        <div class="tag" id="etiqueta">
          ${c.qrIlustrativo(atual.etiqueta)}
          <div class="tag__info">
            <span class="tag__brand">Kolares Eletricar</span>
            <span class="tag__code">${esc(atual.etiqueta)}</span>
            <span class="tag__desc">${esc(p.codigo)} · ${esc(p.descricao)}</span>
            <span class="tag__meta">${esc(atual.endereco)}</span>
            <span class="tag__meta">${esc(fmt.rotulo(atual.condicao) || fmt.rotuloStatus(atual.status))} · entrada ${fmt.data(atual.entradaEm)}</span>
          </div>
        </div>
        <div class="tag-toolbar">
          <p class="muted">A etiqueta liga a peça física ao registro no sistema: é ela que permite saber de onde veio, quem movimentou e para onde foi. O QR acima é ilustrativo; no sistema em produção ele é gerado de verdade e lido por câmera ou leitor.</p>
          ${c.campo({
            rotulo: 'Unidade', nome: 'etiqueta', valor: atual.etiqueta, atributos: 'data-change="etiqueta-unidade"',
            opcoes: unidades.map((u) => ({ valor: u.etiqueta, texto: `${u.etiqueta} · ${d.nomeProduto(d.produto(state, u.produtoId))}` }))
          })}
          <button type="button" class="btn btn--secondary" data-action="imprimir-etiqueta">${c.icone('imprimir')} Imprimir etiqueta</button>
        </div>
      </div>`;
  }

  // ---- Contagem cíclica ----

  function itemUnidade(state, item) {
    const p = d.produto(state, item.produtoId);
    return `<div class="count-item">
        <div class="count-item__info">
          <span class="count-item__name">${esc(item.id)} · ${esc(d.nomeProduto(p))}</span>
          <span class="count-item__meta">${esc(item.endereco)} · confira a etiqueta na prateleira</span>
        </div>
        <div class="count-item__control radio-group" role="radiogroup" aria-label="Unidade ${esc(item.id)}">
          <label class="radio"><input type="radio" name="achado-${esc(item.id)}" value="sim"> Encontrada</label>
          <label class="radio"><input type="radio" name="achado-${esc(item.id)}" value="nao"> Não encontrada</label>
        </div>
      </div>`;
  }

  function itemPeca(state, item) {
    const p = d.produto(state, item.id);
    return `<div class="count-item">
        <div class="count-item__info">
          <span class="count-item__name">${esc(p.codigo)} · ${esc(d.nomeProduto(p))}</span>
          <span class="count-item__meta">${esc(item.endereco)} · sistema: ${item.esperado} ${fmt.plural(item.esperado, 'unidade', 'unidades')}</span>
        </div>
        <div class="count-item__control">
          <label class="field">
            <span class="field__label">Contado</span>
            <input class="input" type="number" min="0" name="contado-${esc(item.id)}" value="${item.esperado}" required>
          </label>
        </div>
      </div>`;
  }

  function contagem(state) {
    const itens = pagina.sorteio;
    if (!itens || !itens.length) {
      return `<p class="muted">A contagem cíclica sorteia alguns itens por dia. Quem confere marca o que encontrou fisicamente; qualquer diferença vira um ajuste com autor e hora, ou uma unidade marcada como “não localizada”.</p>
        <div class="btn-row" style="margin-top: 14px">
          <button type="button" class="btn btn--primary" data-action="sortear-contagem"${d.pode(state, 'contagem') ? '' : ' disabled'}>${c.icone('check')} Sortear 5 itens</button>
        </div>`;
    }
    return `<form class="count-list" data-form="form-contagem">
        ${itens.map((item) => (item.tipo === 'unidade' ? itemUnidade(state, item) : itemPeca(state, item))).join('')}
        <div class="btn-row">
          <button type="submit" class="btn btn--primary">Registrar contagem</button>
          <button type="button" class="btn btn--ghost" data-action="cancelar-contagem">Cancelar</button>
        </div>
      </form>`;
  }

  function historico(state) {
    const linhas = state.contagens.slice(0, 8).map((ct) => `<tr>
        <td class="nowrap">${fmt.dataHora(ct.em)}</td>
        <td>${esc(ct.usuario)}</td>
        <td class="num">${ct.itens}</td>
        <td>${ct.divergencias ? c.badge(String(ct.divergencias), 'critico') : c.badge('0', 'ok')}</td>
        <td>${esc(ct.detalhe || '—')}</td>
      </tr>`);
    return c.tabela(
      [{ titulo: 'Data e hora' }, { titulo: 'Usuário' }, { titulo: 'Itens', classe: 'num' }, { titulo: 'Divergências' }, { titulo: 'Detalhe' }],
      linhas,
      'Nenhuma contagem registrada.'
    );
  }

  App.pages.seguranca = {
    titulo: 'Segurança',
    icone: 'seguranca',

    render() {
      const state = App.core.store.state;
      return c.cabecalho('Segurança do estoque', 'Plano em camadas para prevenir e detectar furtos')
        + '<p class="security-intro">Não existe medida isolada que resolva. O que reduz o risco é combinar rastreabilidade, processo, controle de acesso e vigilância. Marque abaixo o que já existe na oficina: a barra mostra quanto do plano está implantado. O plano completo, com roteiro de 90 dias, está em <code>docs/SEGURANCA.md</code>.</p>'
        + c.card('Maturidade do plano', progresso(state))
        + `<div class="layers">${App.data.seguranca.camadas.map((cam) => camada(state, cam)).join('')}</div>`
        + '<div class="grid-2">'
        + c.card('Etiqueta de rastreio', etiqueta(state))
        + c.card('Contagem cíclica', contagem(state))
        + '</div>'
        + c.card('Histórico de contagens', historico(state), { semPadding: true });
    }
  };

  // ---- Ações ----

  App.actions['alternar-checklist'] = (dados) => {
    App.core.store.commit((state) => {
      state.checklist[dados.id] = !state.checklist[dados.id];
    });
  };

  App.actions['etiqueta-unidade'] = (valor) => {
    pagina.etiqueta = valor;
    App.core.router.render();
  };

  App.actions['imprimir-etiqueta'] = () => {
    document.body.classList.add('printing-tag');
    const limpar = () => {
      document.body.classList.remove('printing-tag');
      window.removeEventListener('afterprint', limpar);
    };
    window.addEventListener('afterprint', limpar);
    window.print();
    setTimeout(limpar, 500);
  };

  App.actions['sortear-contagem'] = () => {
    pagina.sorteio = d.sortearContagem(App.core.store.state, 5);
    App.core.router.render();
  };

  App.actions['cancelar-contagem'] = () => {
    pagina.sorteio = null;
    App.core.router.render();
  };

  App.actions['form-contagem'] = (dados, evento, form) => {
    const itens = pagina.sorteio.map((item) => {
      if (item.tipo === 'unidade') {
        const marcado = form.querySelector(`input[name="achado-${item.id}"]:checked`);
        return { tipo: 'unidade', id: item.id, contado: marcado ? marcado.value === 'sim' : null };
      }
      return { tipo: 'peca', id: item.id, contado: form.elements[`contado-${item.id}`].value };
    });

    if (itens.some((item) => item.tipo === 'unidade' && item.contado === null)) {
      c.toast('Marque “Encontrada” ou “Não encontrada” em todas as unidades.', 'critico');
      return;
    }

    const r = App.core.store.commit((state) => d.registrarContagem(state, { itens }));
    if (!r.ok) {
      c.toast(r.erro, 'critico');
      return;
    }
    pagina.sorteio = null;
    c.toast(r.mensagem, r.contagem.divergencias ? 'critico' : 'ok');
  };
})(window.App);
