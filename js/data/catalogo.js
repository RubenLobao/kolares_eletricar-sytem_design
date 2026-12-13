(function (App) {
  'use strict';

  /**
   * Catálogo fictício da demonstração.
   * Os códigos de peças são ilustrativos: não devem ser usados como referência de compra.
   *
   * Campos de um produto:
   *   id        identificador interno
   *   codigo    part number do fabricante
   *   tipo      alternador | motor_partida (somente conjuntos)
   *   categoria conjunto | peca
   *   componente  nome da peça (somente peças avulsas)
   *   origem    nacional | importado
   *   aplicacao veículos atendidos
   *   preco, custo, minimo (estoque mínimo) e endereco (localização física)
   */
  App.data.produtos = [
    // ---- Conjuntos: alternadores ----
    {
      id: 'ALT-001', codigo: '0124525090', tipo: 'alternador', categoria: 'conjunto',
      origem: 'importado', marca: 'Bosch', descricao: 'Alternador 14V 90A',
      aplicacao: 'Gol G5/G6, Voyage, Saveiro 1.6/1.8 (2008–2016)',
      specs: '14V · 90A · polia 6PK', preco: 980, custo: 640, minimo: 2,
      endereco: 'Gaiola G1 · Prateleira A1'
    },
    {
      id: 'ALT-002', codigo: '0124325032', tipo: 'alternador', categoria: 'conjunto',
      origem: 'nacional', marca: 'Bosch', descricao: 'Alternador 14V 70A',
      aplicacao: 'Celta, Corsa Classic, Prisma 1.0/1.4 (2009–2016)',
      specs: '14V · 70A · polia 5PK', preco: 720, custo: 470, minimo: 2,
      endereco: 'Rua A · Prateleira 2'
    },
    {
      id: 'ALT-003', codigo: '439683', tipo: 'alternador', categoria: 'conjunto',
      origem: 'importado', marca: 'Valeo', descricao: 'Alternador 14V 110A',
      aplicacao: 'Peugeot 207/307, Citroën C3 1.6 16V (2008–2017)',
      specs: '14V · 110A · polia 6PK', preco: 1150, custo: 760, minimo: 1,
      endereco: 'Gaiola G1 · Prateleira A2'
    },
    {
      id: 'ALT-004', codigo: '94721970', tipo: 'alternador', categoria: 'conjunto',
      origem: 'nacional', marca: 'Delco Remy', descricao: 'Alternador 14V 100A',
      aplicacao: 'Onix, Prisma, Spin 1.0/1.4 (2013–2019)',
      specs: '14V · 100A · polia 6PK', preco: 690, custo: 450, minimo: 2,
      endereco: 'Rua A · Prateleira 3'
    },
    {
      id: 'ALT-005', codigo: '37300-2B030', tipo: 'alternador', categoria: 'conjunto',
      origem: 'importado', marca: 'Mitsubishi', descricao: 'Alternador 12V 90A',
      aplicacao: 'Hyundai HB20 1.0/1.6 (2012–2019)',
      specs: '12V · 90A · polia 5PK', preco: 890, custo: 590, minimo: 1,
      endereco: 'Gaiola G1 · Prateleira A3'
    },
    {
      id: 'ALT-006', codigo: '104210-5890', tipo: 'alternador', categoria: 'conjunto',
      origem: 'importado', marca: 'Denso', descricao: 'Alternador 14V 130A',
      aplicacao: 'Toyota Hilux 2.8/3.0 (2005–2015)',
      specs: '14V · 130A · polia 6PK', preco: 1390, custo: 930, minimo: 1,
      endereco: 'Rua B · Prateleira 1'
    },

    // ---- Conjuntos: motores de partida ----
    {
      id: 'MOT-001', codigo: '0001109060', tipo: 'motor_partida', categoria: 'conjunto',
      origem: 'importado', marca: 'Bosch', descricao: 'Motor de partida 12V 1,1 kW',
      aplicacao: 'Gol, Parati, Saveiro 1.0/1.6 AP (1997–2013)',
      specs: '12V · 1,1 kW · 9 dentes', preco: 640, custo: 420, minimo: 2,
      endereco: 'Gaiola G1 · Prateleira B1'
    },
    {
      id: 'MOT-002', codigo: 'D6RA133', tipo: 'motor_partida', categoria: 'conjunto',
      origem: 'importado', marca: 'Valeo', descricao: 'Motor de partida 12V 1,4 kW',
      aplicacao: 'Peugeot 206/207, Citroën C3 1.4/1.6 (2004–2016)',
      specs: '12V · 1,4 kW · 11 dentes', preco: 590, custo: 390, minimo: 2,
      endereco: 'Rua B · Prateleira 2'
    },
    {
      id: 'MOT-003', codigo: '93278391', tipo: 'motor_partida', categoria: 'conjunto',
      origem: 'nacional', marca: 'Delco Remy', descricao: 'Motor de partida 12V 1,4 kW',
      aplicacao: 'Corsa, Montana, Meriva 1.4/1.8 (2002–2012)',
      specs: '12V · 1,4 kW · 9 dentes', preco: 520, custo: 340, minimo: 2,
      endereco: 'Rua A · Prateleira 4'
    },
    {
      id: 'MOT-004', codigo: 'M000T80381', tipo: 'motor_partida', categoria: 'conjunto',
      origem: 'importado', marca: 'Mitsubishi', descricao: 'Motor de partida 12V 0,9 kW',
      aplicacao: 'Hyundai HB20 1.0/1.6 (2012–2019)',
      specs: '12V · 0,9 kW · 8 dentes', preco: 760, custo: 510, minimo: 1,
      endereco: 'Gaiola G1 · Prateleira B2'
    },
    {
      id: 'MOT-005', codigo: '28100-0H090', tipo: 'motor_partida', categoria: 'conjunto',
      origem: 'importado', marca: 'Denso', descricao: 'Motor de partida 12V 1,6 kW',
      aplicacao: 'Toyota Hilux 2.8 (2016–2020)',
      specs: '12V · 1,6 kW · 11 dentes', preco: 1180, custo: 790, minimo: 1,
      endereco: 'Gaiola G1 · Prateleira B3'
    },
    {
      id: 'MOT-006', codigo: '0001107401', tipo: 'motor_partida', categoria: 'conjunto',
      origem: 'importado', marca: 'Bosch', descricao: 'Motor de partida 12V 1,7 kW',
      aplicacao: 'Fiat Ducato, Iveco Daily 2.3/2.8 (2006–2018)',
      specs: '12V · 1,7 kW · 10 dentes', preco: 980, custo: 660, minimo: 1,
      endereco: 'Rua B · Prateleira 3'
    },

    // ---- Peças avulsas ----
    {
      id: 'PEC-001', codigo: 'GA950', categoria: 'peca', componente: 'Regulador de voltagem',
      origem: 'nacional', marca: 'Gauss', descricao: 'Regulador de voltagem 14V',
      aplicacao: 'Alternadores Bosch 90A/120A', specs: '14V · terminal B+',
      preco: 89, custo: 52, minimo: 6, endereco: 'Gaveteiro P1 · Gaveta 01'
    },
    {
      id: 'PEC-002', codigo: '593383', categoria: 'peca', componente: 'Regulador de voltagem',
      origem: 'importado', marca: 'Valeo', descricao: 'Regulador de voltagem 14V',
      aplicacao: 'Alternadores Valeo 110A', specs: '14V',
      preco: 165, custo: 104, minimo: 3, endereco: 'Gaveteiro P1 · Gaveta 02'
    },
    {
      id: 'PEC-003', codigo: '1124034430', categoria: 'peca', componente: 'Induzido',
      origem: 'nacional', marca: 'Bosch', descricao: 'Induzido (rotor) de alternador',
      aplicacao: 'Alternadores Bosch 90A', specs: '14V · 90A',
      preco: 210, custo: 128, minimo: 3, endereco: 'Gaveteiro P1 · Gaveta 03'
    },
    {
      id: 'PEC-004', codigo: '1004011045', categoria: 'peca', componente: 'Induzido',
      origem: 'importado', marca: 'Bosch', descricao: 'Induzido de motor de partida',
      aplicacao: 'Motores de partida Bosch 1,1 kW', specs: '12V · 1,1 kW',
      preco: 240, custo: 156, minimo: 2, endereco: 'Gaveteiro P1 · Gaveta 04'
    },
    {
      id: 'PEC-005', codigo: '1124306594', categoria: 'peca', componente: 'Porta-escovas',
      origem: 'nacional', marca: 'Bosch', descricao: 'Porta-escovas de alternador',
      aplicacao: 'Alternadores Bosch 70A/90A', specs: '70A/90A',
      preco: 78, custo: 45, minimo: 4, endereco: 'Gaveteiro P1 · Gaveta 05'
    },
    {
      id: 'PEC-006', codigo: 'EC-5812', categoria: 'peca', componente: 'Escovas',
      origem: 'nacional', marca: 'Sulcarbono', descricao: 'Jogo de escovas 5×8×12 mm',
      aplicacao: 'Alternadores e motores de partida', specs: '5×8×12 mm',
      preco: 18, custo: 9, minimo: 20, endereco: 'Gaveteiro P2 · Gaveta 01'
    },
    {
      id: 'PEC-007', codigo: '6201-2RS', categoria: 'peca', componente: 'Rolamento',
      origem: 'importado', marca: 'SKF', descricao: 'Rolamento 6201-2RS',
      aplicacao: 'Alternadores (lado da polia)', specs: '12×32×10 mm',
      preco: 32, custo: 19, minimo: 10, endereco: 'Gaveteiro P2 · Gaveta 02'
    },
    {
      id: 'PEC-008', codigo: '6303-2RS', categoria: 'peca', componente: 'Rolamento',
      origem: 'importado', marca: 'NSK', descricao: 'Rolamento 6303-2RS',
      aplicacao: 'Motores de partida', specs: '17×47×14 mm',
      preco: 46, custo: 28, minimo: 8, endereco: 'Gaveteiro P2 · Gaveta 03'
    },
    {
      id: 'PEC-009', codigo: '608-2RS', categoria: 'peca', componente: 'Rolamento',
      origem: 'importado', marca: 'SKF', descricao: 'Rolamento 608-2RS',
      aplicacao: 'Motores de partida (eixo do induzido)', specs: '8×22×7 mm',
      preco: 24, custo: 14, minimo: 10, endereco: 'Gaveteiro P2 · Gaveta 04'
    },
    {
      id: 'PEC-010', codigo: '0333003005', categoria: 'peca', componente: 'Solenoide',
      origem: 'importado', marca: 'Bosch', descricao: 'Solenoide (automático) de motor de partida',
      aplicacao: 'Motores de partida Bosch 1,1 kW', specs: '12V · 3 parafusos',
      preco: 185, custo: 118, minimo: 3, endereco: 'Gaveteiro P3 · Gaveta 01'
    },
    {
      id: 'PEC-011', codigo: '1127320300', categoria: 'peca', componente: 'Placa retificadora',
      origem: 'nacional', marca: 'Bosch', descricao: 'Placa retificadora de alternador',
      aplicacao: 'Alternadores Bosch 90A', specs: '14V · 90A',
      preco: 120, custo: 72, minimo: 4, endereco: 'Gaveteiro P3 · Gaveta 02'
    },
    {
      id: 'PEC-012', codigo: '6PK-RL', categoria: 'peca', componente: 'Polia',
      origem: 'importado', marca: 'Gates', descricao: 'Polia de roda livre 6PK',
      aplicacao: 'Alternadores 90A/110A', specs: '6 canais · Ø 55 mm',
      preco: 140, custo: 88, minimo: 3, endereco: 'Gaveteiro P3 · Gaveta 03'
    },
    {
      id: 'PEC-013', codigo: '1125043012', categoria: 'peca', componente: 'Estator',
      origem: 'nacional', marca: 'Bosch', descricao: 'Estator de alternador',
      aplicacao: 'Alternadores Bosch 90A', specs: '14V · 90A',
      preco: 260, custo: 160, minimo: 2, endereco: 'Gaveteiro P3 · Gaveta 04'
    },
    {
      id: 'PEC-014', codigo: '1006209502', categoria: 'peca', componente: 'Bendix',
      origem: 'importado', marca: 'Bosch', descricao: 'Bendix (pinhão) 9 dentes',
      aplicacao: 'Motores de partida Bosch', specs: '9 dentes',
      preco: 95, custo: 58, minimo: 4, endereco: 'Gaveteiro P3 · Gaveta 05'
    }
  ];
})(window.App);
