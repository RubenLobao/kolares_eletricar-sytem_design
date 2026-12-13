(function (App) {
  'use strict';

  /**
   * Posição inicial do estoque (dados fictícios).
   *
   * Unidades: [etiqueta, produto, condição, status, endereço, OS, origem, minutos desde a entrada, observação]
   *   condição  novo | recondicionado | troca | '' (carcaça ainda sem condição)
   *   status    carcaca | diagnostico | bancada | pronto | reservado | vendido | sucata | extraviado
   *
   * Saldos: [produto, quantidade, reservado]
   * Trocas pendentes: [id, cliente, produto, unidade entregue, dias até o prazo, documento, minutos desde a troca]
   */
  App.data.unidades = [
    // ALT-001 · Alternador Bosch 14V 90A (Gol G5/G6)
    ['KE-000101', 'ALT-001', 'novo', 'pronto', 'Gaiola G1 · Prateleira A1', '', 'Fornecedor Bosch', 17280, ''],
    ['KE-000102', 'ALT-001', 'novo', 'pronto', 'Gaiola G1 · Prateleira A1', '', 'Fornecedor Bosch', 17280, ''],
    ['KE-000103', 'ALT-001', 'recondicionado', 'pronto', 'Gaiola G1 · Prateleira A1', 'OS 4790', 'Bancada própria', 7200, ''],
    ['KE-000104', 'ALT-001', 'recondicionado', 'pronto', 'Gaiola G1 · Prateleira A1', 'OS 4790', 'Bancada própria', 5800, ''],
    ['KE-000105', 'ALT-001', 'troca', 'pronto', 'Gaiola G1 · Prateleira A1', 'OS 4802', 'Bancada própria', 140, ''],
    ['KE-000106', 'ALT-001', '', 'bancada', 'Bancada B1', 'OS 4821', 'Troca · Auto Peças São Jorge', 2880, 'Regulador com defeito'],
    ['KE-000107', 'ALT-001', '', 'carcaca', 'Área de carcaças C1', '', 'Troca · Auto Peças São Jorge', 78, ''],
    ['KE-000108', 'ALT-001', 'troca', 'vendido', 'Gaiola G1 · Prateleira A1', '', 'Troca · Auto Peças São Jorge', 5000, ''],

    // ALT-002 · Alternador Bosch 14V 70A (Celta/Corsa/Prisma)
    ['KE-000111', 'ALT-002', 'recondicionado', 'pronto', 'Rua A · Prateleira 2', 'OS 4788', 'Bancada própria', 11520, ''],
    ['KE-000112', 'ALT-002', 'recondicionado', 'pronto', 'Rua A · Prateleira 2', 'OS 4788', 'Bancada própria', 11520, ''],
    ['KE-000113', 'ALT-002', 'recondicionado', 'pronto', 'Rua A · Prateleira 2', 'OS 4801', 'Bancada própria', 5760, ''],
    ['KE-000114', 'ALT-002', 'troca', 'pronto', 'Rua A · Prateleira 2', 'OS 4801', 'Bancada própria', 5760, ''],
    ['KE-000115', 'ALT-002', 'troca', 'pronto', 'Rua A · Prateleira 2', 'OS 4810', 'Bancada própria', 2880, ''],
    ['KE-000116', 'ALT-002', '', 'diagnostico', 'Bancada · diagnóstico', 'OS 4825', 'Troca · Oficina do Tonho', 1440, 'Barulho no rotor'],
    ['KE-000117', 'ALT-002', '', 'carcaca', 'Área de carcaças C1', '', 'Troca · Auto Peças São Jorge', 1500, ''],
    ['KE-000118', 'ALT-002', '', 'carcaca', 'Área de carcaças C1', '', 'Compra de carcaça · Mercado Car', 230, ''],
    ['KE-000119', 'ALT-002', 'recondicionado', 'vendido', 'Rua A · Prateleira 2', '', 'Troca · Mercado Car', 10000, ''],
    ['KE-000205', 'ALT-002', '', 'sucata', 'Sucata', 'OS 4770', 'Bancada própria', 9000, 'Estator queimado, sem recuperação'],
    ['KE-000207', 'ALT-002', 'troca', 'vendido', 'Rua A · Prateleira 2', '', 'Troca · Oficina do Tonho', 4000, ''],

    // ALT-003 · Alternador Valeo 14V 110A (Peugeot/Citroën)
    ['KE-000121', 'ALT-003', 'novo', 'pronto', 'Gaiola G1 · Prateleira A2', '', 'Importadora Valeo', 28800, ''],
    ['KE-000122', 'ALT-003', 'recondicionado', 'pronto', 'Gaiola G1 · Prateleira A2', 'OS 4805', 'Bancada própria', 8640, ''],
    ['KE-000123', 'ALT-003', '', 'bancada', 'Bancada B1', 'OS 4822', 'Troca · Auto Elétrica Central', 4320, 'Placa retificadora queimada'],
    ['KE-000204', 'ALT-003', 'novo', 'vendido', 'Gaiola G1 · Prateleira A2', '', 'Venda · Auto Elétrica Central', 30000, ''],

    // ALT-004 · Alternador Delco Remy 14V 100A (Onix/Prisma/Spin)
    ['KE-000131', 'ALT-004', 'recondicionado', 'pronto', 'Rua A · Prateleira 3', 'OS 4795', 'Bancada própria', 12960, ''],
    ['KE-000132', 'ALT-004', 'recondicionado', 'pronto', 'Rua A · Prateleira 3', 'OS 4795', 'Bancada própria', 12960, ''],
    ['KE-000133', 'ALT-004', 'troca', 'reservado', 'Rua A · Prateleira 3', 'OS 4812', 'Bancada própria', 2880, 'Reservado para Auto Peças São Jorge'],
    ['KE-000134', 'ALT-004', '', 'carcaca', 'Área de carcaças C1', '', 'Troca · Auto Peças São Jorge', 2100, ''],

    // ALT-005 · Alternador Mitsubishi 12V 90A (HB20)
    ['KE-000141', 'ALT-005', 'recondicionado', 'pronto', 'Gaiola G1 · Prateleira A3', 'OS 4800', 'Bancada própria', 10080, ''],
    ['KE-000142', 'ALT-005', '', 'bancada', 'Bancada B2', 'OS 4826', 'Troca · Oficina do Tonho', 1440, ''],
    ['KE-000206', 'ALT-005', 'recondicionado', 'extraviado', 'Gaiola G1 · Prateleira A3', 'OS 4792', 'Bancada própria', 20000, 'Não localizada na contagem cíclica'],

    // ALT-006 · Alternador Denso 14V 130A (Hilux)
    ['KE-000151', 'ALT-006', 'novo', 'reservado', 'Gaiola G1 · Prateleira A1', '', 'Importadora Denso', 4320, 'Reservado para Transportadora Vale Verde'],
    ['KE-000152', 'ALT-006', '', 'bancada', 'Bancada B2', 'OS 4824', 'Troca · Transportadora Vale Verde', 7200, ''],
    ['KE-000153', 'ALT-006', '', 'carcaca', 'Área de carcaças C1', '', 'Troca · Transportadora Vale Verde', 7200, ''],

    // MOT-001 · Motor de partida Bosch 12V 1,1 kW (Gol/Parati AP)
    ['KE-000161', 'MOT-001', 'novo', 'pronto', 'Gaiola G1 · Prateleira B1', '', 'Fornecedor Bosch', 21600, ''],
    ['KE-000162', 'MOT-001', 'novo', 'pronto', 'Gaiola G1 · Prateleira B1', '', 'Fornecedor Bosch', 21600, ''],
    ['KE-000163', 'MOT-001', 'recondicionado', 'pronto', 'Gaiola G1 · Prateleira B1', 'OS 4799', 'Bancada própria', 8640, ''],
    ['KE-000164', 'MOT-001', 'recondicionado', 'pronto', 'Gaiola G1 · Prateleira B1', 'OS 4799', 'Bancada própria', 8640, ''],
    ['KE-000165', 'MOT-001', 'troca', 'pronto', 'Gaiola G1 · Prateleira B1', 'OS 4811', 'Bancada própria', 2880, ''],
    ['KE-000166', 'MOT-001', '', 'carcaca', 'Área de carcaças C1', '', 'Troca · Mercado Car', 2880, ''],
    ['KE-000167', 'MOT-001', '', 'carcaca', 'Área de carcaças C1', '', 'Troca · Auto Peças São Jorge', 400, ''],

    // MOT-002 · Motor de partida Valeo 12V 1,4 kW (Peugeot 206/207)
    ['KE-000171', 'MOT-002', 'recondicionado', 'pronto', 'Rua B · Prateleira 2', 'OS 4793', 'Bancada própria', 14400, ''],
    ['KE-000172', 'MOT-002', 'recondicionado', 'pronto', 'Rua B · Prateleira 2', 'OS 4793', 'Bancada própria', 14400, ''],
    ['KE-000173', 'MOT-002', 'troca', 'pronto', 'Rua B · Prateleira 2', 'OS 4803', 'Bancada própria', 7200, ''],
    ['KE-000174', 'MOT-002', 'troca', 'pronto', 'Rua B · Prateleira 2', 'OS 4803', 'Bancada própria', 7200, ''],
    ['KE-000175', 'MOT-002', '', 'diagnostico', 'Bancada · diagnóstico', 'OS 4827', 'Troca · Auto Elétrica Central', 2880, ''],
    ['KE-000208', 'MOT-002', 'troca', 'vendido', 'Rua B · Prateleira 2', '', 'Troca · Auto Elétrica Central', 9000, ''],

    // MOT-003 · Motor de partida Delco Remy 12V 1,4 kW (Corsa/Montana)
    ['KE-000181', 'MOT-003', 'recondicionado', 'pronto', 'Rua A · Prateleira 4', 'OS 4791', 'Bancada própria', 15840, ''],
    ['KE-000182', 'MOT-003', 'recondicionado', 'pronto', 'Rua A · Prateleira 4', 'OS 4791', 'Bancada própria', 15840, ''],
    ['KE-000183', 'MOT-003', 'recondicionado', 'pronto', 'Rua A · Prateleira 4', 'OS 4806', 'Bancada própria', 5760, ''],
    ['KE-000184', 'MOT-003', 'troca', 'pronto', 'Rua A · Prateleira 4', 'OS 4806', 'Bancada própria', 5760, ''],
    ['KE-000185', 'MOT-003', '', 'bancada', 'Bancada B1', 'OS 4823', 'Troca · Mercado Car', 5760, 'Solenoide travado'],
    ['KE-000186', 'MOT-003', '', 'carcaca', 'Área de carcaças C1', '', 'Troca · Mercado Car', 5760, ''],
    ['KE-000187', 'MOT-003', 'recondicionado', 'vendido', 'Rua A · Prateleira 4', '', 'Venda · Auto Peças São Jorge', 12000, ''],

    // MOT-004 · Motor de partida Mitsubishi 12V 0,9 kW (HB20)
    ['KE-000191', 'MOT-004', 'novo', 'pronto', 'Gaiola G1 · Prateleira B2', '', 'Importadora Mitsubishi', 25920, ''],
    ['KE-000192', 'MOT-004', 'recondicionado', 'pronto', 'Gaiola G1 · Prateleira B2', 'OS 4804', 'Bancada própria', 10080, ''],

    // MOT-005 · Motor de partida Denso 12V 1,6 kW (Hilux 2.8) — sem estoque

    // MOT-006 · Motor de partida Bosch 12V 1,7 kW (Ducato/Iveco)
    ['KE-000201', 'MOT-006', 'novo', 'pronto', 'Rua B · Prateleira 3', '', 'Fornecedor Bosch', 36000, ''],
    ['KE-000202', 'MOT-006', 'recondicionado', 'pronto', 'Rua B · Prateleira 3', 'OS 4785', 'Bancada própria', 20160, ''],
    ['KE-000203', 'MOT-006', '', 'bancada', 'Bancada B2', 'OS 4828', 'Troca · Transportadora Vale Verde', 1440, '']
  ];

  App.data.saldos = [
    ['PEC-001', 9, 0],
    ['PEC-002', 2, 0],
    ['PEC-003', 4, 0],
    ['PEC-004', 1, 0],
    ['PEC-005', 6, 0],
    ['PEC-006', 34, 0],
    ['PEC-007', 12, 0],
    ['PEC-008', 5, 0],
    ['PEC-009', 0, 0],
    ['PEC-010', 4, 0],
    ['PEC-011', 3, 0],
    ['PEC-012', 2, 0],
    ['PEC-013', 3, 0],
    ['PEC-014', 6, 0]
  ];

  App.data.trocasPendentes = [
    ['TRC-S2', 'Mercado Car', 'ALT-002', 'KE-000119', 7, 'Pedido 2308', 215],
    ['TRC-S3', 'Oficina do Tonho', 'ALT-002', 'KE-000207', -3, 'Pedido 2299', 2900],
    ['TRC-S5', 'Auto Elétrica Central', 'MOT-002', 'KE-000208', 4, 'Pedido 2296', 4300]
  ];
})(window.App);
