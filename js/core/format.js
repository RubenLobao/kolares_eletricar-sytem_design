(function (App) {
  'use strict';

  const fmtMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmtNumero = new Intl.NumberFormat('pt-BR');

  const ROTULOS = {
    alternador: 'Alternador',
    motor_partida: 'Motor de partida',
    conjunto: 'Conjunto',
    peca: 'Peça avulsa',
    nacional: 'Nacional',
    importado: 'Importado',
    novo: 'Novo',
    recondicionado: 'Recondicionado',
    troca: 'Troca',
    gerente: 'Gerente',
    estoque: 'Estoque',
    vendedor: 'Vendedor',
    tecnico: 'Técnico'
  };

  const ROTULOS_STATUS = {
    carcaca: 'Carcaça',
    diagnostico: 'Em diagnóstico',
    bancada: 'Em bancada',
    pronto: 'Pronto',
    reservado: 'Reservado',
    vendido: 'Vendido',
    sucata: 'Sucata',
    extraviado: 'Não localizada'
  };

  const ROTULOS_MOVIMENTO = {
    entrada_compra: 'Entrada · compra',
    entrada_carcaca: 'Entrada · carcaça',
    producao_bancada: 'Entrada · produção',
    saida_venda: 'Saída · venda',
    saida_troca: 'Saída · troca',
    consumo_bancada: 'Saída · consumo em bancada',
    sucata: 'Saída · sucata',
    triagem: 'Bancada · triagem',
    ajuste: 'Ajuste de inventário',
    reserva: 'Reserva',
    extravio: 'Extravio'
  };

  const pad = (n) => String(n).padStart(2, '0');

  /** Datas no formato AAAA-MM-DD são interpretadas no fuso local (não em UTC). */
  function paraData(valor) {
    if (valor instanceof Date) return valor;
    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return new Date(`${valor}T00:00:00`);
    return new Date(valor);
  }

  const dataCurta = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const horaCurta = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  function hoje(iso) {
    const d = paraData(iso);
    const h = new Date();
    return d.getFullYear() === h.getFullYear() && d.getMonth() === h.getMonth() && d.getDate() === h.getDate();
  }

  function diasAtras(iso) {
    return Math.max(0, Math.floor((Date.now() - paraData(iso).getTime()) / 86400000));
  }

  function haDias(iso) {
    const n = diasAtras(iso);
    if (n === 0) return 'hoje';
    if (n === 1) return 'ontem';
    return `há ${n} dias`;
  }

  /** Diferença em dias inteiros entre hoje e uma data (negativo = vencida). */
  function diasAte(dataISO) {
    const alvo = paraData(dataISO);
    alvo.setHours(0, 0, 0, 0);
    const agora = new Date();
    agora.setHours(0, 0, 0, 0);
    return Math.round((alvo.getTime() - agora.getTime()) / 86400000);
  }

  function prazo(dataISO) {
    const n = diasAte(dataISO);
    if (n < 0) {
      const dias = Math.abs(n);
      return `Vencida há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
    }
    if (n === 0) return 'Vence hoje';
    if (n === 1) return 'Vence amanhã';
    return `Em ${n} dias`;
  }

  function dataInput(iso) {
    const d = paraData(iso);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  const plural = (n, singular, pluralForma) => (n === 1 ? singular : pluralForma);

  App.core.format = {
    moeda: (valor) => fmtMoeda.format(Number(valor) || 0),
    numero: (valor) => fmtNumero.format(Number(valor) || 0),
    data: (iso) => (iso ? dataCurta(paraData(iso)) : '—'),
    hora: (iso) => (iso ? horaCurta(paraData(iso)) : '—'),
    dataHora: (iso) => {
      if (!iso) return '—';
      const d = paraData(iso);
      return `${dataCurta(d)} ${horaCurta(d)}`;
    },
    dataInput,
    hoje,
    diasAtras,
    haDias,
    diasAte,
    prazo,
    plural,
    rotulo: (chave) => ROTULOS[chave] || chave || '',
    rotuloStatus: (chave) => ROTULOS_STATUS[chave] || chave || '',
    rotuloMovimento: (chave) => ROTULOS_MOVIMENTO[chave] || chave || ''
  };
})(window.App);
