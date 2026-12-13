(function (App) {
  'use strict';

  /**
   * Componentes visuais reutilizáveis.
   * Cada função devolve uma string HTML já escapada; quem chama concatena no container.
   */
  const esc = App.esc;
  const fmt = App.core.format;

  const ICONES = {
    painel: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
    prontos: '<path d="M21 8.5 12 4 3 8.5v7L12 20l9-4.5v-7Z"/><path d="m3 8.5 9 4.5 9-4.5M12 13v7"/>',
    pecas: '<path d="M12 2.5 20.5 7.25v9.5L12 21.5 3.5 16.75v-9.5L12 2.5Z"/><circle cx="12" cy="12" r="3.4"/>',
    carcacas: '<path d="M20.5 12a8.5 8.5 0 0 1-14.6 6"/><path d="M3.5 12a8.5 8.5 0 0 1 14.6-6"/><path d="M18.5 2.5v4h-4"/><path d="M5.5 21.5v-4h4"/>',
    bancada: '<path d="M21 6.5a4.5 4.5 0 0 1-6 4.2L6.5 19.2a2 2 0 0 1-2.8-2.8l8.5-8.5A4.5 4.5 0 0 1 17.5 3l-2.6 2.6 1 2.5 2.5 1L21 6.5Z"/>',
    movimentacoes: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    seguranca: '<path d="M12 21.5s7.5-3.8 7.5-9.5V5.5L12 2.5 4.5 5.5V12c0 5.7 7.5 9.5 7.5 9.5Z"/><path d="m8.8 12 2.3 2.3 4.1-4.6"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    fechar: '<path d="M18 6 6 18M6 6l12 12"/>',
    entrada: '<path d="M12 3v12"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    saida: '<path d="M12 21V9"/><path d="M7.5 13.5 12 9l4.5 4.5"/><path d="M4 8V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/>',
    troca: '<path d="m17 2.5 4 4-4 4"/><path d="M3 11.5V10a3.5 3.5 0 0 1 3.5-3.5H21"/><path d="m7 21.5-4-4 4-4"/><path d="M21 12.5V14a3.5 3.5 0 0 1-3.5 3.5H3"/>',
    etiqueta: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
    imprimir: '<path d="M6.5 9V3.5h11V9"/><rect x="3" y="9" width="18" height="7.5" rx="2"/><path d="M6.5 14h11v6.5h-11z"/>',
    alerta: '<path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4.5M12 17h.01"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8.3 12.3 2.6 2.6 4.8-5.4"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    download: '<path d="M12 3.5v11"/><path d="m7.5 10 4.5 4.5 4.5-4.5"/><path d="M4 19.5h16"/>',
    menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    seta: '<path d="m9 6 6 6-6 6"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    camera: '<path d="M3 8.5h12.5a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z"/><path d="m17.5 12 4-2.5v8l-4-2.5"/>',
    dados: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
    vazio: '<path d="M3 13.5h5l1.8 2.5h4.4L16 13.5h5"/><path d="M5.2 5h13.6L21 13.5V19a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19v-5.5L5.2 5Z"/>'
  };

  function icone(nome, classe) {
    return `<svg class="icon${classe ? ` ${classe}` : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONES[nome] || ''}</svg>`;
  }

  // ---- Selos ----

  function badge(texto, tom) {
    return `<span class="badge badge--${tom || 'neutro'}">${esc(texto)}</span>`;
  }

  const TONS_STATUS = {
    pronto: 'ok',
    reservado: 'atencao',
    diagnostico: 'atencao',
    bancada: 'atencao',
    carcaca: 'neutro',
    vendido: 'neutro',
    sucata: 'critico',
    extraviado: 'critico'
  };

  const TONS_CONDICAO = { novo: 'info', recondicionado: 'neutro', troca: 'marca' };

  const TONS_MOVIMENTO = {
    entrada_compra: 'ok',
    entrada_carcaca: 'ok',
    producao_bancada: 'ok',
    saida_venda: 'info',
    saida_troca: 'marca',
    consumo_bancada: 'atencao',
    sucata: 'critico',
    triagem: 'neutro',
    ajuste: 'atencao',
    reserva: 'neutro',
    extravio: 'critico'
  };

  const badgeStatus = (status) => badge(fmt.rotuloStatus(status), TONS_STATUS[status]);
  const badgeCondicao = (condicao) => (condicao ? badge(fmt.rotulo(condicao), TONS_CONDICAO[condicao]) : '<span class="muted">—</span>');
  const badgeMovimento = (tipo) => badge(fmt.rotuloMovimento(tipo), TONS_MOVIMENTO[tipo]);
  const badgeDisponibilidade = (disp) => badge(disp.texto, disp.tom);

  /** Resumo rápido da disponibilidade de um item (usado na busca e na ficha). */
  function resumoDisponibilidade(state, p) {
    const d = App.core.domain;
    if (p.categoria === 'peca') {
      const s = d.saldoPeca(state, p.id);
      return badge(`Saldo ${s.quantidade}`, s.quantidade <= 0 ? 'critico' : s.quantidade < p.minimo ? 'atencao' : 'ok');
    }
    const r = d.resumoConjunto(state, p.id);
    let html = '';
    if (r.novo) html += badge(`Novo ${r.novo}`, 'info');
    if (r.recondicionado) html += badge(`Recond. ${r.recondicionado}`, 'neutro');
    if (r.troca) html += badge(`Troca ${r.troca}`, 'marca');
    if (r.diagnostico + r.bancada) html += badge(`Bancada ${r.diagnostico + r.bancada}`, 'atencao');
    if (r.carcaca) html += badge(`Carcaça ${r.carcaca}`, 'neutro');
    if (r.reservado) html += badge(`Reservado ${r.reservado}`, 'atencao');
    return html || badge('Sem estoque', 'critico');
  }

  // ---- Estrutura ----

  function cabecalho(titulo, subtitulo, acoes) {
    return `<header class="page-head"><div><h1 class="page-title">${esc(titulo)}</h1>${subtitulo ? `<p class="page-sub">${esc(subtitulo)}</p>` : ''}</div>${acoes || ''}</header>`;
  }

  function card(titulo, corpo, opcoes) {
    const o = opcoes || {};
    const acoes = o.acoes ? `<div class="card__actions">${o.acoes}</div>` : '';
    const classe = o.classe ? ` ${o.classe}` : '';
    return `<section class="card${classe}">`
      + (titulo ? `<header class="card__head"><h2 class="card__title">${esc(titulo)}</h2>${acoes}</header>` : '')
      + `<div class="card__body${o.semPadding ? ' card__body--flush' : ''}">${corpo}</div>`
      + '</section>';
  }

  function kpi(d) {
    const tag = d.rota ? 'a' : 'div';
    const href = d.rota ? ` href="#/${d.rota}"` : '';
    return `<${tag} class="kpi kpi--${d.tom || 'neutro'}"${href}>`
      + `<span class="kpi__top">${icone(d.icone)}<span class="kpi__title">${esc(d.titulo)}</span></span>`
      + `<span class="kpi__value${d.compacto ? ' kpi__value--sm' : ''}">${esc(d.valor)}</span>`
      + (d.detalhe ? `<span class="kpi__detail">${esc(d.detalhe)}</span>` : '')
      + `</${tag}>`;
  }

  function vazio(texto, detalhe) {
    return `<div class="empty">${icone('vazio')}<p class="empty__text">${esc(texto)}</p>${detalhe ? `<p class="empty__detail">${esc(detalhe)}</p>` : ''}</div>`;
  }

  // ---- Tabelas ----

  /** colunas: [{ titulo, classe }] · linhas: array de strings "<tr>…</tr>" já escapadas */
  function tabela(colunas, linhas, mensagemVazia) {
    if (!linhas.length) return vazio(mensagemVazia || 'Nenhum registro encontrado.');
    const th = colunas.map((col) => `<th scope="col"${col.classe ? ` class="${col.classe}"` : ''}>${esc(col.titulo)}</th>`).join('');
    return `<div class="table-wrap"><table class="table"><thead><tr>${th}</tr></thead><tbody>${linhas.join('')}</tbody></table></div>`;
  }

  function celulaItem(state, m) {
    const p = App.core.domain.produto(state, m.produtoId);
    return `<span class="cell-code mono">${esc(p ? p.codigo : '—')}</span>`
      + `<span class="cell-name">${esc(p ? App.core.domain.nomeProduto(p) : m.produtoId)}</span>`
      + (m.unidade ? `<span class="cell-sub mono">${esc(m.unidade)}</span>` : '');
  }

  /** Tabela de movimentações. opcoes.compacto mostra só a hora e omite o documento. */
  function tabelaMovimentos(state, movs, opcoes) {
    const o = opcoes || {};
    const linhas = movs.map((m) => `<tr>
        <td class="nowrap">${esc(o.compacto ? fmt.hora(m.em) : fmt.dataHora(m.em))}</td>
        <td>${badgeMovimento(m.tipo)}</td>
        <td>${celulaItem(state, m)}</td>
        <td class="num">${esc(m.qtd)}</td>
        <td>${m.origem || m.destino ? `${esc(m.origem || '—')} <span class="muted">→</span> ${esc(m.destino || '—')}` : '<span class="muted">—</span>'}</td>
        ${o.compacto ? '' : `<td>${esc(m.doc || '—')}</td>`}
        <td>${esc(m.usuario)}</td>
      </tr>`);

    const colunas = [
      { titulo: o.compacto ? 'Hora' : 'Data e hora' },
      { titulo: 'Tipo' },
      { titulo: 'Item' },
      { titulo: 'Qtd', classe: 'num' },
      { titulo: 'Origem → destino' }
    ];
    if (!o.compacto) colunas.push({ titulo: 'OS / doc.' });
    colunas.push({ titulo: 'Usuário' });

    return tabela(colunas, linhas, 'Nenhum registro no período.');
  }

  // ---- Formulários ----

  /** opcoes: [{ valor, texto, desabilitado }] ou [{ grupo, opcoes: [...] }] */
  function opcoesHTML(opcoes, selecionado) {
    return opcoes.map((o) => {
      if (o.grupo) return `<optgroup label="${esc(o.grupo)}">${opcoesHTML(o.opcoes, selecionado)}</optgroup>`;
      const sel = String(o.valor) === String(selecionado === undefined || selecionado === null ? '' : selecionado);
      return `<option value="${esc(o.valor)}"${sel ? ' selected' : ''}${o.desabilitado ? ' disabled' : ''}>${esc(o.texto)}</option>`;
    }).join('');
  }

  /**
   * Campo de formulário com rótulo.
   * d: { rotulo, nome, tipo, valor, placeholder, dica, obrigatorio, opcoes, atributos, largura, min, max }
   */
  function campo(d) {
    const atributos = ` name="${esc(d.nome)}"${d.obrigatorio ? ' required' : ''}${d.atributos ? ` ${d.atributos}` : ''}`;
    let controle;
    if (d.opcoes) {
      controle = `<select class="input"${atributos}>${opcoesHTML(d.opcoes, d.valor)}</select>`;
    } else if (d.tipo === 'textarea') {
      controle = `<textarea class="input" rows="${d.linhas || 2}"${atributos}${d.placeholder ? ` placeholder="${esc(d.placeholder)}"` : ''}>${esc(d.valor || '')}</textarea>`;
    } else {
      controle = `<input class="input" type="${d.tipo || 'text'}"${atributos}`
        + (d.valor !== undefined && d.valor !== null ? ` value="${esc(d.valor)}"` : '')
        + (d.placeholder ? ` placeholder="${esc(d.placeholder)}"` : '')
        + (d.min !== undefined ? ` min="${d.min}"` : '')
        + (d.max !== undefined ? ` max="${d.max}"` : '')
        + '>';
    }
    const classes = ['field'];
    if (d.largura === 'total') classes.push('field--full');
    if (d.classe) classes.push(d.classe);
    return `<label class="${classes.join(' ')}">`
      + `<span class="field__label">${esc(d.rotulo)}${d.obrigatorio ? ' <span class="field__req" aria-hidden="true">*</span>' : ''}</span>`
      + controle
      + (d.dica ? `<span class="field__hint">${esc(d.dica)}</span>` : '')
      + '</label>';
  }

  // ---- Modal ----

  function modalShell(d) {
    return `<header class="modal__head">
        <div>
          <h2 class="modal__title" id="modal-titulo">${esc(d.titulo)}</h2>
          ${d.subtitulo ? `<p class="modal__sub">${esc(d.subtitulo)}</p>` : ''}
        </div>
        <button type="button" class="btn-icon" data-action="fechar-modal" aria-label="Fechar">${icone('fechar')}</button>
      </header>
      <div class="modal__body">${d.corpo}</div>
      ${d.rodape ? `<footer class="modal__foot">${d.rodape}</footer>` : ''}`;
  }

  let elementoAnterior = null;

  const modal = {
    aoConfirmar: null,

    abrir(html, opcoes) {
      const root = App.porId('modal-root');
      elementoAnterior = document.activeElement;
      root.innerHTML = `<div class="modal-backdrop" data-action="fechar-modal"></div>`
        + `<div class="modal${opcoes && opcoes.largo ? ' modal--wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">${html}</div>`;
      root.hidden = false;
      document.body.classList.add('has-modal');
      const foco = root.querySelector('[data-autofoco]')
        || root.querySelector('.modal__body input, .modal__body select, .modal__body textarea, .modal__body button, .modal__foot button');
      if (foco) foco.focus();
    },

    fechar() {
      const root = App.porId('modal-root');
      if (root.hidden) return;
      root.hidden = true;
      root.innerHTML = '';
      document.body.classList.remove('has-modal');
      if (elementoAnterior && document.contains(elementoAnterior)) elementoAnterior.focus();
    },

    aberto() {
      return !App.porId('modal-root').hidden;
    },

    /**
     * Confirmação com campo opcional de motivo.
     * d: { titulo, texto, rotuloConfirmar, tom, campo, placeholder, obrigatorio, aoConfirmar(motivo) }
     * aoConfirmar deve devolver false para manter o modal aberto.
     */
    confirmar(d) {
      const corpo = `<p class="confirm-text">${esc(d.texto)}</p>`
        + (d.campo ? campo({ rotulo: d.campo, nome: 'motivo', placeholder: d.placeholder || '', obrigatorio: d.obrigatorio }) : '');
      const rodape = '<button type="button" class="btn btn--ghost" data-action="fechar-modal">Cancelar</button>'
        + `<button type="button" class="btn ${d.tom === 'perigo' ? 'btn--danger' : 'btn--primary'}" data-action="confirmar-modal">${esc(d.rotuloConfirmar || 'Confirmar')}</button>`;
      modal.aoConfirmar = d.aoConfirmar;
      modal.abrir(modalShell({ titulo: d.titulo, corpo, rodape }));
    }
  };

  // ---- Avisos ----

  function toast(mensagem, tom) {
    const root = App.porId('toast-root');
    const el = document.createElement('div');
    el.className = `toast${tom === 'critico' ? ' toast--critico' : ''}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `${icone(tom === 'critico' ? 'alerta' : 'ok')}<span>${esc(mensagem)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 220);
    }, 4200);
  }

  // ---- Exportação ----

  /** Gera e baixa um CSV (separador ";", com BOM para abrir com acentos no Excel). */
  function exportarCSV(nomeArquivo, cabecalhoColunas, linhas) {
    const escapar = (valor) => {
      const texto = String(valor === null || valor === undefined ? '' : valor);
      return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
    };
    const conteudo = '\uFEFF' + [cabecalhoColunas].concat(linhas).map((linha) => linha.map(escapar).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---- Etiqueta (demo) ----

  /**
   * Desenho ilustrativo de um QR Code a partir do texto da etiqueta.
   * NÃO é um QR Code válido: serve apenas para mostrar o layout da etiqueta no demo.
   */
  function qrIlustrativo(texto) {
    const n = 21;
    const celula = 4;
    let semente = 7;
    for (let i = 0; i < texto.length; i += 1) semente = (semente * 31 + texto.charCodeAt(i)) >>> 0;
    const proximo = () => {
      semente = (semente * 1664525 + 1013904223) >>> 0;
      return semente / 4294967296;
    };
    const cantos = [[0, 0], [n - 7, 0], [0, n - 7]];
    function marcador(x, y) {
      for (let i = 0; i < cantos.length; i += 1) {
        const dx = x - cantos[i][0];
        const dy = y - cantos[i][1];
        if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
          const borda = dx === 0 || dx === 6 || dy === 0 || dy === 6;
          const centro = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
          return borda || centro ? 1 : 0;
        }
        if (dx >= -1 && dx < 8 && dy >= -1 && dy < 8) return 0;
      }
      return -1;
    }

    let modulos = '';
    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        const m = marcador(x, y);
        if (m === 1 || (m === -1 && proximo() > 0.48)) {
          modulos += `<rect x="${x * celula}" y="${y * celula}" width="${celula}" height="${celula}"/>`;
        }
      }
    }
    const lado = n * celula;
    return `<svg class="tag__qr" viewBox="0 0 ${lado} ${lado}" role="img" aria-label="Código QR ilustrativo da etiqueta ${esc(texto)}"><rect width="${lado}" height="${lado}" fill="#fff"/>${modulos}</svg>`;
  }

  App.ui.components = {
    icone,
    badge,
    badgeStatus,
    badgeCondicao,
    badgeMovimento,
    badgeDisponibilidade,
    resumoDisponibilidade,
    cabecalho,
    card,
    kpi,
    vazio,
    tabela,
    tabelaMovimentos,
    opcoesHTML,
    campo,
    modalShell,
    toast,
    exportarCSV,
    qrIlustrativo
  };

  App.ui.modal = modal;
})(window.App);
