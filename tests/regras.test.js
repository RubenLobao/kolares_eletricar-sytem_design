/**
 * Testes das regras de negócio (opcional).
 *
 *   node tests/regras.test.js
 *
 * Carrega os módulos do núcleo fora do navegador e confere as regras principais.
 * Não depende de nenhum pacote externo.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

global.window = global;

const base = path.join(__dirname, '..', 'js');
[
  'core/namespace.js',
  'core/format.js',
  'data/catalogo.js',
  'data/estoque.js',
  'data/movimentacoes.js',
  'data/seguranca.js',
  'data/seed.js',
  'core/domain.js'
].forEach((arquivo) => {
  vm.runInThisContext(fs.readFileSync(path.join(base, arquivo), 'utf8'), { filename: arquivo });
});

const d = App.core.domain;
const fmt = App.core.format;

let falhas = 0;
let total = 0;

function teste(nome, fn) {
  total += 1;
  try {
    fn();
    console.log(`ok    ${nome}`);
  } catch (erro) {
    falhas += 1;
    console.log(`FALHA ${nome}\n      ${erro.message}`);
  }
}

function igual(atual, esperado, contexto) {
  const a = JSON.stringify(atual);
  const e = JSON.stringify(esperado);
  if (a !== e) throw new Error(`${contexto ? `${contexto}: ` : ''}esperado ${e}, recebido ${a}`);
}

function verdadeiro(valor, mensagem) {
  if (!valor) throw new Error(mensagem || 'esperava um valor verdadeiro');
}

const novoEstado = () => App.data.criarSeed();
const comoUsuario = (state, id) => { state.usuario = id; return state; };

// ------------------------------------------------------------------
// Dados de exemplo
// ------------------------------------------------------------------

teste('dados de exemplo são consistentes', () => {
  const s = novoEstado();
  const ids = new Set(s.produtos.map((p) => p.id));
  const etiquetas = new Set(s.unidades.map((u) => u.etiqueta));

  s.unidades.forEach((u) => verdadeiro(ids.has(u.produtoId), `unidade ${u.etiqueta} sem produto`));
  s.movimentacoes.forEach((m) => {
    verdadeiro(ids.has(m.produtoId), `movimentação ${m.id} sem produto`);
    if (m.unidade) verdadeiro(etiquetas.has(m.unidade), `movimentação ${m.id} cita unidade inexistente ${m.unidade}`);
  });
  s.trocasPendentes.forEach((t) => {
    verdadeiro(ids.has(t.produtoId), `pendência ${t.id} sem produto`);
    verdadeiro(etiquetas.has(t.unidadeEntregue), `pendência ${t.id} cita unidade inexistente`);
    verdadeiro(
      s.movimentacoes.some((m) => m.tipo === 'saida_troca' && m.ref === t.id),
      `pendência ${t.id} sem a respectiva saída de troca`
    );
  });
});

teste('resumo do painel bate com a contagem direta', () => {
  const s = novoEstado();
  const r = d.resumo(s);
  igual(r.prontos, s.unidades.filter((u) => u.status === 'pronto').length, 'prontos');
  igual(r.carcacas, s.unidades.filter((u) => u.status === 'carcaca').length, 'carcaças');
  igual(r.bancada, s.unidades.filter((u) => u.status === 'bancada').length, 'bancada');
  igual(r.pendentes, s.trocasPendentes.filter((t) => !t.recebidaEm).length, 'pendentes');
  igual(r.pendentesVencidas, 1, 'pendentes vencidas');
  igual(r.movimentosHoje, s.movimentacoes.filter((m) => fmt.hoje(m.em)).length, 'movimentos de hoje');
});

// ------------------------------------------------------------------
// Consultas
// ------------------------------------------------------------------

teste('disponibilidade classifica corretamente', () => {
  const s = novoEstado();
  igual(d.disponibilidade(s, d.produto(s, 'ALT-001')), { tom: 'ok', texto: 'Disponível' });
  igual(d.disponibilidade(s, d.produto(s, 'ALT-006')), { tom: 'atencao', texto: 'Em preparação' });
  igual(d.disponibilidade(s, d.produto(s, 'MOT-005')), { tom: 'critico', texto: 'Sem estoque' });
  igual(d.disponibilidade(s, d.produto(s, 'PEC-001')), { tom: 'ok', texto: 'Disponível' });
  igual(d.disponibilidade(s, d.produto(s, 'PEC-002')), { tom: 'atencao', texto: 'Abaixo do mínimo' });
  igual(d.disponibilidade(s, d.produto(s, 'PEC-009')), { tom: 'critico', texto: 'Zerado' });
});

teste('busca encontra por veículo, código e etiqueta', () => {
  const s = novoEstado();
  const gol = d.buscar(s, 'gol').map((r) => r.produto.id);
  verdadeiro(gol.includes('ALT-001') && gol.includes('MOT-001'), 'busca por "gol" deve trazer os dois conjuntos');

  const porCodigo = d.buscar(s, '0124525090');
  igual(porCodigo[0].produto.id, 'ALT-001', 'busca pelo part number exato');

  const porEtiqueta = d.buscar(s, 'KE-000106');
  igual(porEtiqueta[0].etiqueta, 'KE-000106', 'busca pela etiqueta');

  igual(d.buscar(s, 'x').length, 0, 'termo curto não busca');
  igual(d.buscar(s, 'peca-que-nao-existe').length, 0, 'termo inexistente');
});

teste('alertas trazem o que precisa de atenção', () => {
  const s = novoEstado();
  const textos = d.alertas(s).map((a) => a.texto);
  verdadeiro(textos.includes('Unidade não localizada'), 'unidade extraviada');
  verdadeiro(textos.includes('Carcaça pendente vencida'), 'pendência vencida');
  verdadeiro(textos.includes('Peça zerada'), 'peça zerada');
  verdadeiro(textos.includes('Conjunto sem item pronto'), 'conjunto sem estoque');
});

// ------------------------------------------------------------------
// Permissões
// ------------------------------------------------------------------

teste('perfis restringem as operações', () => {
  const s = novoEstado();
  comoUsuario(s, 'fernanda'); // vendedora
  igual(d.registrarEntrada(s, { produtoId: 'PEC-001', qtd: 1, origem: 'Fornecedor' }).ok, false, 'vendedor não registra entrada');
  igual(d.ajustarSaldo(s, { produtoId: 'PEC-001', quantidade: 10, motivo: 'Teste' }).ok, false, 'vendedor não ajusta saldo');
  igual(d.descartarUnidade(s, { unidade: 'KE-000101' }).ok, false, 'vendedor não dá baixa como sucata');
  igual(d.registrarSaida(s, { produtoId: 'PEC-001', qtd: 1, destino: 'Cliente' }).ok, true, 'vendedor registra saída');

  comoUsuario(s, 'rogerio'); // técnico
  igual(d.registrarSaida(s, { produtoId: 'PEC-001', qtd: 1, destino: 'Cliente' }).ok, false, 'técnico não registra saída');
  igual(d.iniciarDiagnostico(s, 'KE-000107').ok, true, 'técnico inicia diagnóstico');
});

// ------------------------------------------------------------------
// Entrada e saída
// ------------------------------------------------------------------

teste('entrada de conjunto etiqueta uma unidade por vez', () => {
  const s = novoEstado();
  const antes = s.unidades.length;
  const r = d.registrarEntrada(s, { produtoId: 'ALT-001', qtd: 2, condicao: 'novo', origem: 'Fornecedor Bosch', doc: 'NF 1' });
  verdadeiro(r.ok, r.erro);
  igual(s.unidades.length, antes + 2, 'quantidade de unidades');
  igual(r.movimentos.length, 2, 'quantidade de movimentações');
  const novas = s.unidades.slice(-2);
  igual(novas.map((u) => u.etiqueta), ['KE-000209', 'KE-000210'], 'etiquetas sequenciais');
  verdadeiro(novas.every((u) => u.status === 'pronto' && u.condicao === 'novo'), 'novas unidades prontas e novas');
  igual(d.resumoConjunto(s, 'ALT-001').novo, 4, 'prontos novos de ALT-001');
});

teste('entrada e saída de peça movimentam o saldo', () => {
  const s = novoEstado();
  igual(d.registrarEntrada(s, { produtoId: 'PEC-009', qtd: 5, origem: 'Distribuidora' }).ok, true);
  igual(d.saldoPeca(s, 'PEC-009').quantidade, 5, 'saldo após entrada');

  igual(d.registrarSaida(s, { produtoId: 'PEC-009', qtd: 2, destino: 'Cliente' }).ok, true);
  igual(d.saldoPeca(s, 'PEC-009').quantidade, 3, 'saldo após saída');

  const excedente = d.registrarSaida(s, { produtoId: 'PEC-009', qtd: 10, destino: 'Cliente' });
  igual(excedente.ok, false, 'saída maior que o saldo deve falhar');
  igual(d.saldoPeca(s, 'PEC-009').quantidade, 3, 'saldo não muda em operação falha');
});

teste('saída de conjunto só aceita unidade pronta ou reservada', () => {
  const s = novoEstado();
  igual(d.registrarSaida(s, { produtoId: 'ALT-001', unidade: 'KE-000106', destino: 'Cliente' }).ok, false, 'unidade em bancada');
  igual(d.registrarSaida(s, { produtoId: 'ALT-001', unidade: 'KE-000151', destino: 'Cliente' }).ok, false, 'unidade de outro produto');
  igual(d.registrarSaida(s, { produtoId: 'ALT-001', unidade: 'KE-000103', destino: 'Cliente' }).ok, true, 'unidade pronta');
  igual(d.unidade(s, 'KE-000103').status, 'vendido', 'status após a saída');
});

// ------------------------------------------------------------------
// Troca
// ------------------------------------------------------------------

teste('troca com carcaça recebida registra saída e entrada', () => {
  const s = novoEstado();
  const pendentesAntes = s.trocasPendentes.length;
  const r = d.registrarTroca(s, { unidade: 'KE-000103', cliente: 'Oficina Teste', carcaca: 'recebida', doc: 'Pedido 1' });
  verdadeiro(r.ok, r.erro);
  igual(d.unidade(s, 'KE-000103').status, 'vendido', 'unidade entregue');
  igual(r.movimentos.map((m) => m.tipo), ['saida_troca', 'entrada_carcaca'], 'duas movimentações');
  const carcaca = d.unidade(s, r.movimentos[1].unidade);
  igual(carcaca.status, 'carcaca', 'carcaça entra como carcaça');
  igual(carcaca.produtoId, 'ALT-001', 'carcaça do mesmo item');
  igual(s.trocasPendentes.length, pendentesAntes, 'não cria pendência');
  igual(r.movimentos[0].ref, r.movimentos[1].ref, 'as duas movimentações compartilham a referência');
});

teste('troca com carcaça pendente cria a pendência e o recebimento a encerra', () => {
  const s = novoEstado();
  const prazo = d.dataRelativa(10);
  const r = d.registrarTroca(s, { unidade: 'KE-000104', cliente: 'Mercado Teste', carcaca: 'pendente', prazo });
  verdadeiro(r.ok, r.erro);
  igual(r.movimentos.length, 1, 'apenas a saída');

  const pendencia = s.trocasPendentes[s.trocasPendentes.length - 1];
  igual(pendencia.unidadeEntregue, 'KE-000104', 'pendência ligada à unidade entregue');
  igual(pendencia.prazo, prazo, 'prazo');
  verdadeiro(!pendencia.recebidaEm, 'pendência em aberto');

  const recebido = d.receberCarcaca(s, { pendenciaId: pendencia.id });
  verdadeiro(recebido.ok, recebido.erro);
  verdadeiro(pendencia.recebidaEm, 'pendência encerrada');
  igual(d.unidade(s, recebido.movimentos[0].unidade).status, 'carcaca', 'carcaça em estoque');
});

teste('troca sem cliente ou sem prazo é recusada', () => {
  const s = novoEstado();
  igual(d.registrarTroca(s, { unidade: 'KE-000104', cliente: '', carcaca: 'recebida' }).ok, false, 'sem cliente');
  igual(d.registrarTroca(s, { unidade: 'KE-000104', cliente: 'Cliente', carcaca: 'pendente' }).ok, false, 'sem prazo');
  igual(d.unidade(s, 'KE-000104').status, 'pronto', 'unidade não é alterada em caso de erro');
});

// ------------------------------------------------------------------
// Bancada
// ------------------------------------------------------------------

teste('fluxo da bancada: carcaça → diagnóstico → bancada → pronto', () => {
  const s = novoEstado();
  comoUsuario(s, 'rogerio');
  const etiqueta = 'KE-000107';

  verdadeiro(d.iniciarDiagnostico(s, etiqueta).ok, 'iniciar diagnóstico');
  igual(d.unidade(s, etiqueta).status, 'diagnostico', 'em diagnóstico');
  verdadeiro(/^OS \d+$/.test(d.unidade(s, etiqueta).os), 'OS atribuída');

  verdadeiro(d.enviarParaBancada(s, etiqueta).ok, 'enviar para bancada');
  igual(d.unidade(s, etiqueta).status, 'bancada', 'em bancada');

  const saldoAntes = d.saldoPeca(s, 'PEC-001').quantidade;
  verdadeiro(d.consumirPeca(s, { unidade: etiqueta, produtoId: 'PEC-001', qtd: 2 }).ok, 'consumir peça');
  igual(d.saldoPeca(s, 'PEC-001').quantidade, saldoAntes - 2, 'saldo da peça');
  igual(d.pecasAplicadas(s, etiqueta), 2, 'peças aplicadas na unidade');

  verdadeiro(d.concluirBancada(s, { unidade: etiqueta, condicao: 'troca' }).ok, 'concluir');
  const pronta = d.unidade(s, etiqueta);
  igual(pronta.status, 'pronto', 'pronta');
  igual(pronta.condicao, 'troca', 'condição');
  igual(pronta.endereco, d.produto(s, 'ALT-001').endereco, 'endereço padrão do produto');
});

teste('bancada recusa operações fora da ordem', () => {
  const s = novoEstado();
  comoUsuario(s, 'rogerio');
  igual(d.enviarParaBancada(s, 'KE-000107').ok, false, 'carcaça não vai direto para a bancada');
  igual(d.concluirBancada(s, { unidade: 'KE-000116' }).ok, false, 'unidade em diagnóstico não é concluída');
  igual(d.consumirPeca(s, { unidade: 'KE-000101', produtoId: 'PEC-001', qtd: 1 }).ok, false, 'unidade pronta não consome peça');
});

teste('sucata é restrita ao gerente e registra o motivo', () => {
  const s = novoEstado();
  comoUsuario(s, 'rogerio');
  igual(d.descartarUnidade(s, { unidade: 'KE-000116' }).ok, false, 'técnico não descarta');

  comoUsuario(s, 'carlos');
  const r = d.descartarUnidade(s, { unidade: 'KE-000116', obs: 'Estator queimado' });
  verdadeiro(r.ok, r.erro);
  igual(d.unidade(s, 'KE-000116').status, 'sucata', 'status');
  igual(r.movimentos[0].obs, 'Estator queimado', 'motivo');
  igual(r.movimentos[0].usuario, 'Carlos', 'usuário registrado');
});

// ------------------------------------------------------------------
// Inventário
// ------------------------------------------------------------------

teste('ajuste de saldo exige motivo e registra a diferença', () => {
  const s = novoEstado();
  igual(d.ajustarSaldo(s, { produtoId: 'PEC-001', quantidade: 8, motivo: '' }).ok, false, 'sem motivo');
  igual(d.ajustarSaldo(s, { produtoId: 'PEC-001', quantidade: 9, motivo: 'Teste' }).ok, false, 'saldo igual');
  const r = d.ajustarSaldo(s, { produtoId: 'PEC-001', quantidade: 7, motivo: 'Contagem' });
  verdadeiro(r.ok, r.erro);
  igual(d.saldoPeca(s, 'PEC-001').quantidade, 7, 'novo saldo');
  igual(r.movimentos[0].qtd, -2, 'diferença registrada');
});

teste('contagem cíclica marca unidade não localizada e ajusta peça', () => {
  const s = novoEstado();
  const r = d.registrarContagem(s, {
    itens: [
      { tipo: 'unidade', id: 'KE-000101', contado: true },
      { tipo: 'unidade', id: 'KE-000102', contado: false },
      { tipo: 'peca', id: 'PEC-001', contado: 8 }
    ]
  });
  verdadeiro(r.ok, r.erro);
  igual(d.unidade(s, 'KE-000101').status, 'pronto', 'unidade encontrada');
  igual(d.unidade(s, 'KE-000102').status, 'extraviado', 'unidade não encontrada');
  igual(d.saldoPeca(s, 'PEC-001').quantidade, 8, 'saldo ajustado');
  igual(r.contagem.divergencias, 2, 'divergências');
  igual(s.contagens[0].usuario, 'Carlos', 'autor da contagem');

  verdadeiro(d.localizarUnidade(s, 'KE-000102').ok, 'localizar depois');
  igual(d.unidade(s, 'KE-000102').status, 'pronto', 'unidade localizada');
});

teste('sorteio da contagem traz unidades prontas e peças com saldo', () => {
  const s = novoEstado();
  const itens = d.sortearContagem(s, 5);
  igual(itens.length, 5, 'quantidade sorteada');
  itens.forEach((item) => {
    if (item.tipo === 'unidade') igual(d.unidade(s, item.id).status, 'pronto', 'unidade sorteada');
    else verdadeiro(d.saldoPeca(s, item.id).quantidade > 0, 'peça sorteada com saldo');
  });
});

// ------------------------------------------------------------------
// Movimentações
// ------------------------------------------------------------------

teste('filtro de movimentações por período, grupo e texto', () => {
  const s = novoEstado();
  const hoje = d.filtrarMovimentos(s, { periodo: 'hoje' });
  verdadeiro(hoje.every((m) => fmt.hoje(m.em)), 'só registros de hoje');

  const trocas = d.filtrarMovimentos(s, { periodo: 'todos', grupo: 'trocas' });
  verdadeiro(trocas.length > 0 && trocas.every((m) => m.tipo === 'saida_troca' || m.tipo === 'entrada_carcaca'), 'grupo trocas');

  const porEtiqueta = d.filtrarMovimentos(s, { periodo: 'todos', q: 'KE-000106' });
  verdadeiro(porEtiqueta.length > 0 && porEtiqueta.every((m) => m.unidade === 'KE-000106'), 'busca por etiqueta');

  igual(d.filtrarMovimentos(s, { periodo: 'data', data: '2000-01-01' }).length, 0, 'data sem registros');
});

teste('toda operação grava usuário, data e referência', () => {
  const s = novoEstado();
  comoUsuario(s, 'patricia');
  const r = d.registrarEntrada(s, { produtoId: 'PEC-003', qtd: 1, origem: 'Bobinas Brasil', doc: 'NF 9' });
  const m = r.movimentos[0];
  igual(m.usuario, 'Patrícia', 'usuário');
  igual(m.perfil, 'estoque', 'perfil');
  igual(m.doc, 'NF 9', 'documento');
  verdadeiro(!Number.isNaN(new Date(m.em).getTime()), 'data válida');
  igual(s.movimentacoes[0].id, m.id, 'movimentação no topo da lista');
});

console.log(`\n${total - falhas}/${total} testes passaram.`);
process.exit(falhas ? 1 : 0);
