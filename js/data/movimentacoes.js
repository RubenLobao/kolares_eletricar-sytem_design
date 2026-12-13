(function (App) {
  'use strict';

  /**
   * Registros de exemplo (dados fictícios).
   *
   * [minutos atrás, tipo, produto, unidade, quantidade, origem, destino, documento, usuário, observação, referência]
   *
   * Tipos: entrada_compra, entrada_carcaca, producao_bancada, saida_venda, saida_troca,
   *        consumo_bancada, sucata, triagem, ajuste, reserva, extravio
   * A referência liga as duas movimentações de uma mesma troca.
   */
  App.data.movimentacoes = [
    [14, 'consumo_bancada', 'PEC-001', 'KE-000106', 1, 'Gaveteiro P1 · Gaveta 01', 'Bancada B1', 'OS 4821', 'Rogério', 'Regulador substituído', ''],
    [32, 'triagem', 'ALT-002', 'KE-000116', 1, 'Área de carcaças C1', 'Diagnóstico', 'OS 4825', 'Rogério', 'Carcaça enviada para diagnóstico', ''],
    [55, 'saida_venda', 'PEC-006', '', 2, 'Gaveteiro P2 · Gaveta 01', 'Auto Elétrica Central', 'Pedido 2311', 'Fernanda', '', ''],
    [78, 'saida_troca', 'ALT-001', 'KE-000108', 1, 'Gaiola G1 · Prateleira A1', 'Auto Peças São Jorge', 'Pedido 2310', 'Fernanda', 'Troca com carcaça recebida', 'TRC-S1'],
    [78, 'entrada_carcaca', 'ALT-001', 'KE-000107', 1, 'Auto Peças São Jorge', 'Área de carcaças C1', 'Pedido 2310', 'Fernanda', 'Carcaça recebida na troca', 'TRC-S1'],
    [110, 'entrada_compra', 'PEC-007', '', 4, 'Distribuidora SKF', 'Gaveteiro P2 · Gaveta 02', 'NF 88412', 'Patrícia', '', ''],
    [140, 'producao_bancada', 'ALT-001', 'KE-000105', 1, 'Bancada B1', 'Gaiola G1 · Prateleira A1', 'OS 4802', 'Rogério', 'Recondicionado para troca', ''],
    [165, 'consumo_bancada', 'PEC-011', 'KE-000123', 1, 'Gaveteiro P3 · Gaveta 02', 'Bancada B1', 'OS 4822', 'Rogério', 'Placa retificadora substituída', ''],
    [190, 'saida_venda', 'MOT-003', 'KE-000187', 1, 'Rua A · Prateleira 4', 'Auto Peças São Jorge', 'Pedido 2309', 'Fernanda', '', ''],
    [215, 'saida_troca', 'ALT-002', 'KE-000119', 1, 'Rua A · Prateleira 2', 'Mercado Car', 'Pedido 2308', 'Fernanda', 'Carcaça pendente', 'TRC-S2'],
    [230, 'entrada_carcaca', 'ALT-002', 'KE-000118', 1, 'Mercado Car', 'Área de carcaças C1', 'Compra 12', 'Fernanda', 'Carcaça adquirida avulsa', ''],
    [260, 'entrada_compra', 'PEC-014', '', 3, 'Importadora Cargo', 'Gaveteiro P3 · Gaveta 05', 'NF 88401', 'Patrícia', '', ''],
    [300, 'triagem', 'ALT-001', 'KE-000106', 1, 'Área de carcaças C1', 'Diagnóstico', 'OS 4821', 'Rogério', 'Carcaça enviada para diagnóstico', ''],
    [340, 'entrada_compra', 'PEC-002', '', 2, 'Importadora Valeo', 'Gaveteiro P1 · Gaveta 02', 'NF 88390', 'Patrícia', '', ''],
    [400, 'triagem', 'ALT-001', 'KE-000106', 1, 'Diagnóstico', 'Bancada B1', 'OS 4821', 'Rogério', 'Enviado para recondicionamento', ''],
    [430, 'reserva', 'ALT-006', 'KE-000151', 1, 'Gaiola G1 · Prateleira A1', 'Transportadora Vale Verde', '', 'Fernanda', 'Reservado para Transportadora Vale Verde', ''],
    [470, 'triagem', 'MOT-003', 'KE-000185', 1, 'Diagnóstico', 'Bancada B1', 'OS 4823', 'Rogério', 'Enviado para recondicionamento', ''],
    [520, 'consumo_bancada', 'PEC-010', 'KE-000185', 1, 'Gaveteiro P3 · Gaveta 01', 'Bancada B1', 'OS 4823', 'Rogério', 'Solenoide substituído', ''],
    [610, 'entrada_compra', 'PEC-001', '', 6, 'Gauss Distribuidora', 'Gaveteiro P1 · Gaveta 01', 'NF 88377', 'Patrícia', '', ''],
    [700, 'saida_venda', 'PEC-005', '', 1, 'Gaveteiro P1 · Gaveta 05', 'Oficina do Tonho', 'Pedido 2306', 'Fernanda', '', ''],
    [820, 'triagem', 'ALT-005', 'KE-000142', 1, 'Área de carcaças C1', 'Diagnóstico', 'OS 4826', 'Rogério', 'Carcaça enviada para diagnóstico', ''],
    [900, 'triagem', 'ALT-005', 'KE-000142', 1, 'Diagnóstico', 'Bancada B2', 'OS 4826', 'Rogério', 'Enviado para recondicionamento', ''],
    [1300, 'saida_venda', 'PEC-013', '', 1, 'Gaveteiro P3 · Gaveta 04', 'Auto Elétrica Central', 'Pedido 2305', 'Fernanda', '', ''],
    [1450, 'entrada_compra', 'PEC-003', '', 2, 'Bobinas Brasil', 'Gaveteiro P1 · Gaveta 03', 'NF 88350', 'Patrícia', '', ''],
    [1700, 'producao_bancada', 'MOT-001', 'KE-000165', 1, 'Bancada B2', 'Gaiola G1 · Prateleira B1', 'OS 4811', 'Rogério', 'Recondicionado para troca', ''],
    [2100, 'saida_troca', 'ALT-004', 'KE-000133', 1, 'Rua A · Prateleira 3', 'Auto Peças São Jorge', 'Pedido 2302', 'Fernanda', 'Troca com carcaça recebida', 'TRC-S4'],
    [2100, 'entrada_carcaca', 'ALT-004', 'KE-000134', 1, 'Auto Peças São Jorge', 'Área de carcaças C1', 'Pedido 2302', 'Fernanda', 'Carcaça recebida na troca', 'TRC-S4'],
    [2600, 'sucata', 'ALT-002', 'KE-000205', 1, 'Bancada B2', 'Sucata', 'OS 4770', 'Carlos', 'Estator queimado, sem recuperação', ''],
    [2900, 'saida_troca', 'ALT-002', 'KE-000207', 1, 'Rua A · Prateleira 2', 'Oficina do Tonho', 'Pedido 2299', 'Fernanda', 'Carcaça pendente', 'TRC-S3'],
    [3200, 'ajuste', 'PEC-009', '', -1, 'Gaveteiro P2 · Gaveta 04', 'Contagem', '', 'Patrícia', 'Contagem cíclica: 1 → 0 (unidade não localizada)', ''],
    [3600, 'consumo_bancada', 'PEC-012', 'KE-000152', 1, 'Gaveteiro P3 · Gaveta 03', 'Bancada B2', 'OS 4824', 'Rogério', 'Polia substituída', ''],
    [4300, 'saida_troca', 'MOT-002', 'KE-000208', 1, 'Rua B · Prateleira 2', 'Auto Elétrica Central', 'Pedido 2296', 'Fernanda', 'Carcaça pendente', 'TRC-S5'],
    [5000, 'entrada_compra', 'PEC-008', '', 5, 'Distribuidora NSK', 'Gaveteiro P2 · Gaveta 03', 'NF 88301', 'Patrícia', '', ''],
    [5800, 'producao_bancada', 'ALT-001', 'KE-000104', 1, 'Bancada B1', 'Gaiola G1 · Prateleira A1', 'OS 4790', 'Rogério', 'Recondicionado', ''],
    [6500, 'saida_venda', 'ALT-003', 'KE-000204', 1, 'Gaiola G1 · Prateleira A2', 'Auto Elétrica Central', 'Pedido 2291', 'Fernanda', '', ''],
    [7200, 'extravio', 'ALT-005', 'KE-000206', 1, 'Gaiola G1 · Prateleira A3', 'Não localizada', '', 'Carlos', 'Contagem cíclica: unidade não localizada', '']
  ];

  /** Histórico de contagens cíclicas: [minutos atrás, usuário, itens, divergências, detalhe] */
  App.data.contagens = [
    [290, 'Patrícia', 5, 0, ''],
    [3200, 'Patrícia', 5, 1, 'Rolamento 608-2RS: 1 → 0'],
    [7200, 'Carlos', 5, 1, 'KE-000206 não localizada']
  ];

  /** Itens do plano de segurança já marcados como implantados. */
  App.data.checklistMarcado = ['r1', 'p1', 'g1', 'g2', 'd1'];
})(window.App);
