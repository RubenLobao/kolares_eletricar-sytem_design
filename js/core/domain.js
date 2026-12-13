(function (App) {
  'use strict';

  /**
   * Regras de negócio do estoque.
   *
   * Este módulo não toca na tela: recebe o estado, aplica a regra e devolve
   * { ok: true, movimentos, mensagem } ou { ok: false, erro }. Isso permite
   * testar as regras isoladamente e, no futuro, trocar o armazenamento por
   * uma API sem alterar as páginas.
   *
   * Princípios:
   *   1. Todo movimento nasce de um registro (o saldo é consequência).
   *   2. A troca é uma operação única com dois efeitos (saída + entrada da carcaça).
   *   3. A bancada é uma etapa visível (carcaça → diagnóstico → bancada → pronto).
   */
  const fmt = App.core.format;

  // ------------------------------------------------------------------
  // Perfis e permissões
  // ------------------------------------------------------------------

  const USUARIOS = [
    { id: 'carlos', nome: 'Carlos', perfil: 'gerente' },
    { id: 'fernanda', nome: 'Fernanda', perfil: 'vendedor' },
    { id: 'rogerio', nome: 'Rogério', perfil: 'tecnico' },
    { id: 'patricia', nome: 'Patrícia', perfil: 'estoque' }
  ];

  const PERMISSOES = {
    gerente: ['entrada', 'saida', 'troca', 'reserva', 'triagem', 'bancada', 'consumo', 'sucata', 'ajuste', 'contagem'],
    estoque: ['entrada', 'saida', 'troca', 'reserva', 'triagem', 'contagem'],
    vendedor: ['saida', 'troca', 'reserva'],
    tecnico: ['triagem', 'bancada', 'consumo']
  };

  const GRUPOS_MOVIMENTO = {
    entrada_compra: 'entradas',
    entrada_carcaca: 'entradas',
    producao_bancada: 'entradas',
    saida_venda: 'saidas',
    saida_troca: 'saidas',
    consumo_bancada: 'saidas',
    sucata: 'saidas',
    triagem: 'bancada',
    ajuste: 'ajustes',
    extravio: 'ajustes',
    reserva: 'outros'
  };

  // ------------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------------

  const inteiro = (valor) => {
    const n = parseInt(valor, 10);
    return Number.isNaN(n) ? 0 : n;
  };

  const falhou = (erro) => ({ ok: false, erro });
  const concluiu = (movimentos, mensagem, extra) => Object.assign({ ok: true, movimentos, mensagem }, extra);

  /** Remove acentos e caixa alta para comparar textos. */
  function normalizar(texto) {
    return String(texto === null || texto === undefined ? '' : texto)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  /** Data no formato AAAA-MM-DD, N dias a partir de hoje. */
  function dataRelativa(dias) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dias);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function embaralhar(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  // ------------------------------------------------------------------
  // Consultas
  // ------------------------------------------------------------------

  const produto = (state, id) => state.produtos.find((p) => p.id === id) || null;
  const unidade = (state, etiqueta) => state.unidades.find((u) => u.etiqueta === etiqueta) || null;
  const unidadesDoProduto = (state, produtoId) => state.unidades.filter((u) => u.produtoId === produtoId);
  const unidadesDisponiveis = (state, produtoId) =>
    state.unidades.filter((u) => u.produtoId === produtoId && (u.status === 'pronto' || u.status === 'reservado'));

  const nomeProduto = (p) => (p ? `${p.descricao} ${p.marca}` : '');

  function usuarioAtual(state) {
    return USUARIOS.find((u) => u.id === state.usuario) || USUARIOS[0];
  }

  function pode(state, acao) {
    return PERMISSOES[usuarioAtual(state).perfil].indexOf(acao) !== -1;
  }

  function estadoSaldo(state, produtoId) {
    if (!state.saldos[produtoId]) state.saldos[produtoId] = { quantidade: 0, reservado: 0 };
    return state.saldos[produtoId];
  }

  /** Saldo de uma peça avulsa. */
  function saldoPeca(state, produtoId) {
    const s = state.saldos[produtoId] || { quantidade: 0, reservado: 0 };
    const reservado = s.reservado || 0;
    return { quantidade: s.quantidade, reservado, disponivel: Math.max(0, s.quantidade - reservado) };
  }

  /** Quantidades de um conjunto por condição (entre os prontos) e por status. */
  function resumoConjunto(state, produtoId) {
    const r = {
      novo: 0, recondicionado: 0, troca: 0,
      pronto: 0, reservado: 0, diagnostico: 0, bancada: 0, carcaca: 0, extraviado: 0, vendido: 0, sucata: 0,
      total: 0
    };
    state.unidades.forEach((u) => {
      if (u.produtoId !== produtoId) return;
      r.total += 1;
      if (u.status === 'pronto') {
        r.pronto += 1;
        if (r[u.condicao] !== undefined) r[u.condicao] += 1;
      } else if (r[u.status] !== undefined) {
        r[u.status] += 1;
      }
    });
    return r;
  }

  /** Situação de disponibilidade de um item: tom (ok | atencao | critico) e texto. */
  function disponibilidade(state, p) {
    if (p.categoria === 'conjunto') {
      const r = resumoConjunto(state, p.id);
      const minimo = Math.max(1, p.minimo || 1);
      if (r.pronto >= minimo) return { tom: 'ok', texto: 'Disponível' };
      if (r.pronto > 0) return { tom: 'atencao', texto: 'Abaixo do mínimo' };
      if (r.diagnostico + r.bancada + r.carcaca > 0) return { tom: 'atencao', texto: 'Em preparação' };
      if (r.reservado > 0) return { tom: 'atencao', texto: 'Reservado' };
      if (r.total === 0) return { tom: 'critico', texto: 'Sem estoque' };
      return { tom: 'critico', texto: 'Sem item pronto' };
    }
    const s = saldoPeca(state, p.id);
    if (s.quantidade <= 0) return { tom: 'critico', texto: 'Zerado' };
    if (s.quantidade < p.minimo) return { tom: 'atencao', texto: 'Abaixo do mínimo' };
    return { tom: 'ok', texto: 'Disponível' };
  }

  function naGrupo(tipo, grupo) {
    if (grupo === 'trocas') return tipo === 'saida_troca' || tipo === 'entrada_carcaca';
    return GRUPOS_MOVIMENTO[tipo] === grupo;
  }

  const movimentosDoDia = (state) => state.movimentacoes.filter((m) => fmt.hoje(m.em));

  const historicoDoProduto = (state, produtoId, limite) =>
    state.movimentacoes.filter((m) => m.produtoId === produtoId).slice(0, limite);

  /** Quantidade de peças já aplicadas em uma unidade na bancada. */
  function pecasAplicadas(state, etiqueta) {
    return state.movimentacoes
      .filter((m) => m.tipo === 'consumo_bancada' && m.unidade === etiqueta)
      .reduce((total, m) => total + m.qtd, 0);
  }

  /** Carcaça ligada a uma troca: recebida na hora, pendente ou já devolvida. */
  function carcacaDaTroca(state, ref) {
    if (!ref) return null;
    const entrada = state.movimentacoes.find((m) => m.tipo === 'entrada_carcaca' && m.ref === ref);
    if (entrada) return { unidade: entrada.unidade, situacao: 'recebida' };
    const pendencia = state.trocasPendentes.find((t) => t.id === ref);
    if (!pendencia) return null;
    return {
      unidade: '',
      situacao: pendencia.recebidaEm ? 'recebida' : 'pendente',
      prazo: pendencia.prazo,
      recebidaEm: pendencia.recebidaEm
    };
  }

  /** Indicadores para o painel. */
  function resumo(state) {
    const r = {
      prontos: 0, prontosAlternadores: 0, prontosMotores: 0, reservados: 0,
      diagnostico: 0, bancada: 0, carcacas: 0, extraviados: 0,
      pecas: 0, pecasAbaixo: 0, pecasZeradas: 0,
      pendentes: 0, pendentesVencidas: 0,
      movimentosHoje: 0, entradasHoje: 0, saidasHoje: 0, trocasHoje: 0,
      valorProntos: 0, valorPecas: 0
    };
    const porProduto = {};
    state.produtos.forEach((p) => { porProduto[p.id] = p; });

    state.unidades.forEach((u) => {
      const p = porProduto[u.produtoId];
      switch (u.status) {
        case 'pronto':
          r.prontos += 1;
          r.valorProntos += p ? p.custo : 0;
          if (p && p.tipo === 'alternador') r.prontosAlternadores += 1;
          else r.prontosMotores += 1;
          break;
        case 'reservado': r.reservados += 1; break;
        case 'diagnostico': r.diagnostico += 1; break;
        case 'bancada': r.bancada += 1; break;
        case 'carcaca': r.carcacas += 1; break;
        case 'extraviado': r.extraviados += 1; break;
        default: break;
      }
    });

    state.produtos.forEach((p) => {
      if (p.categoria !== 'peca') return;
      r.pecas += 1;
      const s = saldoPeca(state, p.id);
      r.valorPecas += s.quantidade * p.custo;
      if (s.quantidade <= 0) r.pecasZeradas += 1;
      if (s.quantidade < p.minimo) r.pecasAbaixo += 1;
    });

    state.trocasPendentes.forEach((t) => {
      if (t.recebidaEm) return;
      r.pendentes += 1;
      if (fmt.diasAte(t.prazo) < 0) r.pendentesVencidas += 1;
    });

    state.movimentacoes.forEach((m) => {
      if (!fmt.hoje(m.em)) return;
      r.movimentosHoje += 1;
      const grupo = GRUPOS_MOVIMENTO[m.tipo];
      if (grupo === 'entradas') r.entradasHoje += 1;
      if (grupo === 'saidas') r.saidasHoje += 1;
      if (m.tipo === 'saida_troca') r.trocasHoje += 1;
    });

    return r;
  }

  /** Pontos de atenção para o painel, dos mais graves para os menos graves. */
  function alertas(state) {
    const lista = [];

    state.unidades.forEach((u) => {
      const p = produto(state, u.produtoId);
      if (u.status === 'extraviado') {
        lista.push({ tom: 'critico', texto: 'Unidade não localizada', detalhe: `${u.etiqueta} · ${nomeProduto(p)}`, rota: 'seguranca' });
      }
      if ((u.status === 'diagnostico' || u.status === 'bancada') && fmt.diasAtras(u.entradaEm) >= 7) {
        lista.push({ tom: 'atencao', texto: `Parada na bancada há ${fmt.diasAtras(u.entradaEm)} dias`, detalhe: `${u.etiqueta} · ${nomeProduto(p)}`, rota: 'bancada' });
      }
    });

    state.trocasPendentes.forEach((t) => {
      if (t.recebidaEm || fmt.diasAte(t.prazo) >= 0) return;
      lista.push({ tom: 'critico', texto: 'Carcaça pendente vencida', detalhe: `${t.cliente} · ${t.unidadeEntregue}`, rota: 'carcacas' });
    });

    state.produtos.forEach((p) => {
      const disp = disponibilidade(state, p);
      if (p.categoria === 'peca' && disp.tom !== 'ok') {
        const s = saldoPeca(state, p.id);
        lista.push({
          tom: disp.tom,
          texto: disp.tom === 'critico' ? 'Peça zerada' : 'Peça abaixo do mínimo',
          detalhe: `${nomeProduto(p)} · saldo ${s.quantidade} (mínimo ${p.minimo})`,
          rota: 'pecas'
        });
      }
      if (p.categoria === 'conjunto' && disp.tom === 'critico') {
        lista.push({ tom: 'critico', texto: 'Conjunto sem item pronto', detalhe: `${nomeProduto(p)} · ${p.aplicacao}`, rota: 'prontos' });
      }
    });

    const ordem = { critico: 0, atencao: 1, ok: 2 };
    return lista.sort((a, b) => ordem[a.tom] - ordem[b.tom]);
  }

  /** Busca por código, descrição, aplicação, marca, componente ou etiqueta. */
  function buscar(state, termo) {
    const t = normalizar(termo).trim();
    if (t.length < 2) return [];
    const palavras = t.split(/\s+/).filter(Boolean);
    const resultados = [];

    state.produtos.forEach((p) => {
      const codigo = normalizar(p.codigo);
      const texto = normalizar([p.descricao, p.aplicacao, p.marca, p.componente, fmt.rotulo(p.tipo), p.specs].join(' '));
      const tokens = texto.split(/[^a-z0-9]+/).filter(Boolean);

      let etiqueta = '';
      state.unidades.forEach((u) => {
        if (u.produtoId === p.id && normalizar(u.etiqueta).includes(t)) etiqueta = u.etiqueta;
      });

      let pontos = 0;
      let encontradas = 0;
      palavras.forEach((palavra) => {
        if (codigo.includes(palavra)) {
          encontradas += 1;
          pontos += codigo === palavra ? 100 : codigo.startsWith(palavra) ? 60 : 40;
        } else if (tokens.some((tk) => tk.startsWith(palavra))) {
          encontradas += 1;
          pontos += 10;
        }
      });
      if (etiqueta) {
        pontos += 80;
        encontradas = palavras.length;
      }

      if (pontos > 0 && encontradas === palavras.length) resultados.push({ produto: p, pontos, etiqueta });
    });

    return resultados.sort((a, b) => b.pontos - a.pontos).slice(0, 12);
  }

  /** Movimentações filtradas por período, grupo e texto livre. */
  function filtrarMovimentos(state, f) {
    const q = normalizar((f.q || '').trim());
    const limite = f.periodo === '7dias' ? Date.now() - 7 * 86400000 : 0;
    return state.movimentacoes.filter((m) => {
      if (f.periodo === 'hoje' && !fmt.hoje(m.em)) return false;
      if (f.periodo === '7dias' && new Date(m.em).getTime() < limite) return false;
      if (f.periodo === 'data' && fmt.dataInput(m.em) !== f.data) return false;
      if (f.grupo && !naGrupo(m.tipo, f.grupo)) return false;
      if (q) {
        const p = produto(state, m.produtoId);
        const texto = normalizar([p && p.codigo, nomeProduto(p), m.unidade, m.origem, m.destino, m.doc, m.usuario, m.obs, fmt.rotuloMovimento(m.tipo)].join(' '));
        if (!texto.includes(q)) return false;
      }
      return true;
    });
  }

  // ------------------------------------------------------------------
  // Registro de movimentações
  // ------------------------------------------------------------------

  function registrarMovimento(state, tipo, dados) {
    const u = usuarioAtual(state);
    const m = {
      id: App.uid('mov'),
      tipo,
      em: new Date().toISOString(),
      usuario: u.nome,
      perfil: u.perfil,
      produtoId: dados.produtoId || '',
      unidade: dados.unidade || '',
      qtd: dados.qtd === undefined ? 1 : dados.qtd,
      origem: dados.origem || '',
      destino: dados.destino || '',
      doc: dados.doc || '',
      obs: dados.obs || '',
      ref: dados.ref || ''
    };
    state.movimentacoes.unshift(m);
    return m;
  }

  function proximaEtiqueta(state) {
    let maior = 0;
    state.unidades.forEach((u) => {
      const n = parseInt(String(u.etiqueta).replace(/\D+/g, ''), 10);
      if (!Number.isNaN(n) && n > maior) maior = n;
    });
    return `KE-${String(maior + 1).padStart(6, '0')}`;
  }

  function proximaOS(state) {
    let maior = 4800;
    state.unidades.forEach((u) => {
      const achado = /^OS\s*(\d+)/i.exec(u.os || '');
      if (achado) maior = Math.max(maior, parseInt(achado[1], 10));
    });
    return `OS ${maior + 1}`;
  }

  function criarUnidade(state, produtoId, condicao, status, endereco, origem, obs) {
    const nova = {
      etiqueta: proximaEtiqueta(state),
      produtoId,
      condicao: condicao || '',
      status,
      endereco: endereco || '',
      os: '',
      origem: origem || '',
      entradaEm: new Date().toISOString(),
      obs: obs || ''
    };
    state.unidades.push(nova);
    return nova;
  }

  // ------------------------------------------------------------------
  // Operações
  // ------------------------------------------------------------------

  /** Entrada de item novo, recondicionado ou de peças avulsas. */
  function registrarEntrada(state, dados) {
    if (!pode(state, 'entrada')) return falhou('Seu perfil não permite registrar entradas.');
    const p = produto(state, dados.produtoId);
    if (!p) return falhou('Selecione um item do catálogo.');
    const qtd = inteiro(dados.qtd);
    if (qtd < 1) return falhou('Informe uma quantidade válida.');
    if (qtd > 50) return falhou('Limite de 50 unidades por lançamento.');
    const origem = (dados.origem || '').trim();
    if (!origem) return falhou('Informe a origem.');

    const movimentos = [];
    if (p.categoria === 'conjunto') {
      const condicao = ['novo', 'recondicionado', 'troca'].includes(dados.condicao) ? dados.condicao : 'novo';
      for (let i = 0; i < qtd; i += 1) {
        const nova = criarUnidade(state, p.id, condicao, 'pronto', p.endereco, origem, dados.obs);
        movimentos.push(registrarMovimento(state, 'entrada_compra', {
          produtoId: p.id, unidade: nova.etiqueta, origem, destino: nova.endereco, doc: dados.doc, obs: dados.obs
        }));
      }
    } else {
      estadoSaldo(state, p.id).quantidade += qtd;
      movimentos.push(registrarMovimento(state, 'entrada_compra', {
        produtoId: p.id, qtd, origem, destino: p.endereco, doc: dados.doc, obs: dados.obs
      }));
    }

    const textoQtd = p.categoria === 'conjunto' ? fmt.plural(qtd, 'unidade etiquetada', 'unidades etiquetadas') : fmt.plural(qtd, 'unidade', 'unidades');
    return concluiu(movimentos, `Entrada registrada: ${qtd} ${textoQtd} de ${p.codigo}.`);
  }

  /** Saída por venda: baixa uma unidade pronta/reservada ou parte do saldo de uma peça. */
  function registrarSaida(state, dados) {
    if (!pode(state, 'saida')) return falhou('Seu perfil não permite registrar saídas.');
    const p = produto(state, dados.produtoId);
    if (!p) return falhou('Selecione um item.');
    const destino = (dados.destino || '').trim();
    if (!destino) return falhou('Informe o cliente de destino.');

    if (p.categoria === 'conjunto') {
      const u = unidade(state, dados.unidade);
      if (!u || u.produtoId !== p.id) return falhou('Selecione uma unidade.');
      if (u.status !== 'pronto' && u.status !== 'reservado') return falhou('Esta unidade não está disponível para saída.');
      u.status = 'vendido';
      const m = registrarMovimento(state, 'saida_venda', {
        produtoId: p.id, unidade: u.etiqueta, origem: u.endereco, destino, doc: dados.doc, obs: dados.obs
      });
      return concluiu([m], `Saída registrada: ${u.etiqueta} entregue a ${destino}.`);
    }

    const qtd = inteiro(dados.qtd);
    const disponivel = saldoPeca(state, p.id).quantidade;
    if (qtd < 1) return falhou('Informe uma quantidade válida.');
    if (qtd > disponivel) {
      return falhou(`Saldo insuficiente: há ${disponivel} ${fmt.plural(disponivel, 'unidade', 'unidades')} em estoque.`);
    }
    estadoSaldo(state, p.id).quantidade -= qtd;
    const m = registrarMovimento(state, 'saida_venda', {
      produtoId: p.id, qtd, origem: p.endereco, destino, doc: dados.doc, obs: dados.obs
    });
    return concluiu([m], `Saída registrada: ${qtd} ${fmt.plural(qtd, 'unidade', 'unidades')} de ${p.codigo}.`);
  }

  /** Troca: baixa a unidade entregue e registra a carcaça (recebida agora ou pendente). */
  function registrarTroca(state, dados) {
    if (!pode(state, 'troca')) return falhou('Seu perfil não permite registrar trocas.');
    const u = unidade(state, dados.unidade);
    if (!u) return falhou('Selecione a unidade entregue.');
    if (u.status !== 'pronto' && u.status !== 'reservado') return falhou('Esta unidade não está disponível para troca.');
    const cliente = (dados.cliente || '').trim();
    if (!cliente) return falhou('Informe o cliente.');
    const pendente = dados.carcaca === 'pendente';
    if (pendente && !dados.prazo) return falhou('Informe o prazo de devolução da carcaça.');

    const ref = App.uid('trc');
    u.status = 'vendido';
    const movimentos = [registrarMovimento(state, 'saida_troca', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: u.endereco, destino: cliente, doc: dados.doc, obs: dados.obs, ref
    })];

    if (pendente) {
      state.trocasPendentes.push({
        id: ref,
        cliente,
        produtoId: u.produtoId,
        unidadeEntregue: u.etiqueta,
        prazo: dados.prazo,
        doc: dados.doc || '',
        criadaEm: new Date().toISOString(),
        recebidaEm: ''
      });
      return concluiu(movimentos, `Troca registrada: ${u.etiqueta} entregue. Carcaça pendente até ${fmt.data(dados.prazo)}.`);
    }

    const carcaca = criarUnidade(state, u.produtoId, '', 'carcaca', 'Área de carcaças C1', `Troca · ${cliente}`, '');
    movimentos.push(registrarMovimento(state, 'entrada_carcaca', {
      produtoId: u.produtoId, unidade: carcaca.etiqueta, origem: cliente, destino: carcaca.endereco,
      doc: dados.doc, obs: 'Carcaça recebida na troca', ref
    }));
    return concluiu(movimentos, `Troca registrada: saída de ${u.etiqueta} e entrada da carcaça ${carcaca.etiqueta}.`);
  }

  /** Entrada de carcaça, com ou sem pendência de troca associada. */
  function receberCarcaca(state, dados) {
    if (!pode(state, 'entrada')) return falhou('Seu perfil não permite receber carcaças.');
    const pendencia = dados.pendenciaId ? state.trocasPendentes.find((t) => t.id === dados.pendenciaId) : null;
    const p = produto(state, pendencia ? pendencia.produtoId : dados.produtoId);
    if (!p || p.categoria !== 'conjunto') return falhou('Selecione o conjunto da carcaça.');
    const cliente = pendencia ? pendencia.cliente : (dados.cliente || '').trim();
    if (!cliente) return falhou('Informe o cliente.');

    const nova = criarUnidade(state, p.id, '', 'carcaca', 'Área de carcaças C1', `Troca · ${cliente}`, dados.obs);
    const m = registrarMovimento(state, 'entrada_carcaca', {
      produtoId: p.id, unidade: nova.etiqueta, origem: cliente, destino: nova.endereco,
      doc: dados.doc || (pendencia && pendencia.doc) || '',
      obs: dados.obs || 'Carcaça recebida',
      ref: pendencia ? pendencia.id : ''
    });
    if (pendencia) pendencia.recebidaEm = new Date().toISOString();
    return concluiu([m], `Carcaça ${nova.etiqueta} recebida de ${cliente}.`);
  }

  /** Carcaça → diagnóstico. */
  function iniciarDiagnostico(state, etiqueta) {
    if (!pode(state, 'triagem')) return falhou('Seu perfil não permite iniciar diagnóstico.');
    const u = unidade(state, etiqueta);
    if (!u || u.status !== 'carcaca') return falhou('A unidade precisa estar como carcaça.');
    u.status = 'diagnostico';
    u.endereco = 'Bancada · diagnóstico';
    if (!u.os) u.os = proximaOS(state);
    const m = registrarMovimento(state, 'triagem', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: 'Área de carcaças C1', destino: 'Diagnóstico',
      doc: u.os, obs: 'Carcaça enviada para diagnóstico'
    });
    return concluiu([m], `Unidade ${u.etiqueta} em diagnóstico (${u.os}).`);
  }

  /** Diagnóstico → recondicionamento em bancada. */
  function enviarParaBancada(state, etiqueta) {
    if (!pode(state, 'bancada')) return falhou('Seu perfil não permite enviar unidades para a bancada.');
    const u = unidade(state, etiqueta);
    if (!u || u.status !== 'diagnostico') return falhou('A unidade precisa estar em diagnóstico.');
    u.status = 'bancada';
    u.endereco = 'Bancada';
    if (!u.os) u.os = proximaOS(state);
    const m = registrarMovimento(state, 'triagem', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: 'Diagnóstico', destino: 'Bancada',
      doc: u.os, obs: 'Enviado para recondicionamento'
    });
    return concluiu([m], `Unidade ${u.etiqueta} em recondicionamento (${u.os}).`);
  }

  /** Baixa de peças aplicadas em uma unidade da bancada. */
  function consumirPeca(state, dados) {
    if (!pode(state, 'consumo')) return falhou('Seu perfil não permite baixar peças.');
    const u = unidade(state, dados.unidade);
    if (!u || (u.status !== 'diagnostico' && u.status !== 'bancada')) return falhou('A unidade precisa estar na bancada.');
    const p = produto(state, dados.produtoId);
    if (!p || p.categoria !== 'peca') return falhou('Selecione uma peça avulsa.');
    const qtd = inteiro(dados.qtd);
    const disponivel = saldoPeca(state, p.id).quantidade;
    if (qtd < 1) return falhou('Informe uma quantidade válida.');
    if (qtd > disponivel) {
      return falhou(`Saldo insuficiente: há ${disponivel} ${fmt.plural(disponivel, 'unidade', 'unidades')} de ${p.codigo}.`);
    }

    estadoSaldo(state, p.id).quantidade -= qtd;
    const m = registrarMovimento(state, 'consumo_bancada', {
      produtoId: p.id, unidade: u.etiqueta, qtd, origem: p.endereco, destino: 'Bancada', doc: u.os, obs: dados.obs
    });
    return concluiu([m], `Baixa de ${qtd} ${fmt.plural(qtd, 'unidade', 'unidades')} de ${p.codigo} (${u.os || u.etiqueta}).`);
  }

  /** Bancada → pronto: a carcaça vira item disponível. */
  function concluirBancada(state, dados) {
    if (!pode(state, 'bancada')) return falhou('Seu perfil não permite concluir unidades.');
    const u = unidade(state, dados.unidade);
    if (!u || u.status !== 'bancada') return falhou('A unidade precisa estar em recondicionamento.');
    const p = produto(state, u.produtoId);
    const condicao = dados.condicao === 'troca' ? 'troca' : 'recondicionado';
    u.status = 'pronto';
    u.condicao = condicao;
    u.endereco = (dados.endereco || p.endereco || '').trim();
    const m = registrarMovimento(state, 'producao_bancada', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: 'Bancada', destino: u.endereco, doc: u.os, obs: dados.obs
    });
    return concluiu([m], `Unidade ${u.etiqueta} concluída: pronta como ${fmt.rotulo(condicao).toLowerCase()}.`);
  }

  /** Baixa como sucata (restrita ao gerente). */
  function descartarUnidade(state, dados) {
    if (!pode(state, 'sucata')) return falhou('Apenas o gerente pode dar baixa como sucata.');
    const u = unidade(state, dados.unidade);
    if (!u || u.status === 'vendido' || u.status === 'sucata') return falhou('Esta unidade não pode ser descartada.');
    u.status = 'sucata';
    const m = registrarMovimento(state, 'sucata', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: u.endereco, destino: 'Sucata',
      doc: u.os, obs: dados.obs || 'Sem recuperação'
    });
    return concluiu([m], `Unidade ${u.etiqueta} baixada como sucata.`);
  }

  function reservarUnidade(state, dados) {
    if (!pode(state, 'reserva')) return falhou('Seu perfil não permite reservar unidades.');
    const u = unidade(state, dados.unidade);
    if (!u || u.status !== 'pronto') return falhou('Só é possível reservar uma unidade pronta.');
    const cliente = (dados.cliente || '').trim();
    if (!cliente) return falhou('Informe o cliente da reserva.');
    u.status = 'reservado';
    u.obs = `Reservado para ${cliente}`;
    const m = registrarMovimento(state, 'reserva', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: u.endereco, destino: cliente, obs: u.obs
    });
    return concluiu([m], `Unidade ${u.etiqueta} reservada para ${cliente}.`);
  }

  function liberarReserva(state, etiqueta) {
    if (!pode(state, 'reserva')) return falhou('Seu perfil não permite liberar reservas.');
    const u = unidade(state, etiqueta);
    if (!u || u.status !== 'reservado') return falhou('A unidade não está reservada.');
    u.status = 'pronto';
    u.obs = '';
    const m = registrarMovimento(state, 'reserva', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: 'Reserva', destino: u.endereco, obs: 'Reserva liberada'
    });
    return concluiu([m], `Reserva da unidade ${u.etiqueta} liberada.`);
  }

  /** Ajuste de saldo de peça (restrito ao gerente), sempre com motivo. */
  function ajustarSaldo(state, dados) {
    if (!pode(state, 'ajuste')) return falhou('Apenas o gerente pode ajustar o saldo.');
    const p = produto(state, dados.produtoId);
    if (!p || p.categoria !== 'peca') return falhou('Selecione uma peça avulsa.');
    const novo = inteiro(dados.quantidade);
    const atual = saldoPeca(state, p.id).quantidade;
    if (novo < 0) return falhou('O saldo não pode ser negativo.');
    if (novo === atual) return falhou('O saldo informado é igual ao atual.');
    const motivo = (dados.motivo || '').trim();
    if (!motivo) return falhou('Informe o motivo do ajuste.');

    const delta = novo - atual;
    estadoSaldo(state, p.id).quantidade = novo;
    const m = registrarMovimento(state, 'ajuste', {
      produtoId: p.id, qtd: delta,
      origem: delta > 0 ? 'Ajuste' : p.endereco,
      destino: delta > 0 ? p.endereco : 'Ajuste',
      obs: `${motivo} (${atual} → ${novo})`
    });
    return concluiu([m], `Saldo de ${p.codigo} ajustado: ${atual} → ${novo}.`);
  }

  /** Sorteia itens para a contagem cíclica: metade unidades prontas, metade peças com saldo. */
  function sortearContagem(state, total) {
    const prontas = state.unidades.filter((u) => u.status === 'pronto');
    const pecas = state.produtos.filter((p) => p.categoria === 'peca' && saldoPeca(state, p.id).quantidade > 0);
    const metaUnidades = Math.ceil(total / 2);
    const itens = [];

    embaralhar(prontas).slice(0, metaUnidades).forEach((u) => {
      itens.push({ tipo: 'unidade', id: u.etiqueta, produtoId: u.produtoId, endereco: u.endereco, esperado: 1 });
    });
    embaralhar(pecas).slice(0, total - itens.length).forEach((p) => {
      itens.push({ tipo: 'peca', id: p.id, produtoId: p.id, endereco: p.endereco, esperado: saldoPeca(state, p.id).quantidade });
    });
    return itens;
  }

  /**
   * Registra uma contagem cíclica.
   * itens: [{ tipo: 'unidade', id: etiqueta, contado: true|false }, { tipo: 'peca', id: produtoId, contado: número }]
   * Divergências viram ajuste de saldo (peças) ou unidade "não localizada".
   */
  function registrarContagem(state, dados) {
    if (!pode(state, 'contagem')) return falhou('Seu perfil não permite registrar contagens.');
    const itens = dados.itens || [];
    if (!itens.length) return falhou('Nenhum item sorteado.');

    const movimentos = [];
    const divergencias = [];

    itens.forEach((item) => {
      if (item.tipo === 'peca') {
        const p = produto(state, item.id);
        const atual = saldoPeca(state, item.id).quantidade;
        const contado = inteiro(item.contado);
        if (!p || contado === atual) return;
        const delta = contado - atual;
        estadoSaldo(state, item.id).quantidade = contado;
        movimentos.push(registrarMovimento(state, 'ajuste', {
          produtoId: item.id, qtd: delta,
          origem: delta > 0 ? 'Contagem' : p.endereco,
          destino: delta > 0 ? p.endereco : 'Contagem',
          obs: `Contagem cíclica: ${atual} → ${contado}`
        }));
        divergencias.push(`${p.codigo}: ${atual} → ${contado}`);
        return;
      }

      const u = unidade(state, item.id);
      if (!u || u.status !== 'pronto' || item.contado) return;
      u.status = 'extraviado';
      movimentos.push(registrarMovimento(state, 'extravio', {
        produtoId: u.produtoId, unidade: u.etiqueta, origem: u.endereco, destino: 'Não localizada',
        obs: 'Contagem cíclica: unidade não localizada'
      }));
      divergencias.push(`${u.etiqueta} não localizada`);
    });

    const contagem = {
      id: App.uid('cnt'),
      em: new Date().toISOString(),
      usuario: usuarioAtual(state).nome,
      itens: itens.length,
      divergencias: divergencias.length,
      detalhe: divergencias.join(' · ')
    };
    state.contagens.unshift(contagem);

    const texto = `${itens.length} itens, ${divergencias.length} ${fmt.plural(divergencias.length, 'divergência', 'divergências')}`;
    return concluiu(movimentos, `Contagem registrada: ${texto}.`, { contagem });
  }

  /** Unidade que estava "não localizada" foi encontrada. */
  function localizarUnidade(state, etiqueta) {
    if (!pode(state, 'contagem')) return falhou('Seu perfil não permite alterar contagens.');
    const u = unidade(state, etiqueta);
    if (!u || u.status !== 'extraviado') return falhou('A unidade não está marcada como não localizada.');
    u.status = 'pronto';
    u.obs = 'Localizada após contagem';
    const m = registrarMovimento(state, 'ajuste', {
      produtoId: u.produtoId, unidade: u.etiqueta, origem: 'Não localizada', destino: u.endereco,
      obs: 'Unidade localizada após contagem cíclica'
    });
    return concluiu([m], `Unidade ${u.etiqueta} marcada como localizada.`);
  }

  App.core.domain = {
    USUARIOS,
    PERMISSOES,
    GRUPOS_MOVIMENTO,
    normalizar,
    dataRelativa,
    produto,
    unidade,
    unidadesDoProduto,
    unidadesDisponiveis,
    nomeProduto,
    usuarioAtual,
    pode,
    saldoPeca,
    resumoConjunto,
    disponibilidade,
    naGrupo,
    movimentosDoDia,
    historicoDoProduto,
    pecasAplicadas,
    carcacaDaTroca,
    resumo,
    alertas,
    buscar,
    filtrarMovimentos,
    registrarEntrada,
    registrarSaida,
    registrarTroca,
    receberCarcaca,
    iniciarDiagnostico,
    enviarParaBancada,
    consumirPeca,
    concluirBancada,
    descartarUnidade,
    reservarUnidade,
    liberarReserva,
    ajustarSaldo,
    sortearContagem,
    registrarContagem,
    localizarUnidade
  };
})(window.App);
