(function (App) {
  'use strict';

  /**
   * Plano de segurança em camadas (resumo para a tela "Segurança").
   * O plano detalhado está em docs/SEGURANCA.md.
   */
  App.data.seguranca = {
    camadas: [
      {
        id: 'rastreabilidade',
        titulo: 'Rastreabilidade',
        icone: 'etiqueta',
        resumo: 'Cada unidade com identidade própria e histórico.',
        itens: [
          { id: 'r1', texto: 'Etiqueta única (QR ou código de barras) em todo conjunto que entra' },
          { id: 'r2', texto: 'Código gravado de forma permanente na carcaça (laser ou punção)' },
          { id: 'r3', texto: 'Toda unidade com origem, OS e responsável registrados no sistema' },
          { id: 'r4', texto: 'Peças de maior valor em gavetas identificadas, com conferência por contagem' }
        ]
      },
      {
        id: 'processo',
        titulo: 'Processo',
        icone: 'check',
        resumo: 'Regras simples que fecham as brechas do dia a dia.',
        itens: [
          { id: 'p1', texto: 'Nada sai do estoque sem baixa no sistema' },
          { id: 'p2', texto: 'Conferência por leitura na saída (romaneio)' },
          { id: 'p3', texto: 'Inventário rotativo diário (5 a 10 itens sorteados)' },
          { id: 'p4', texto: 'Ajustes e sucata restritos ao perfil de gerente' },
          { id: 'p5', texto: 'Alertas de saldo negativo, ajuste e movimentação fora do expediente' }
        ]
      },
      {
        id: 'acesso',
        titulo: 'Acesso físico',
        icone: 'seguranca',
        resumo: 'Quem chega aonde e por qual caminho.',
        itens: [
          { id: 'a1', texto: 'Estoque isolado do atendimento (fluxo estoque → balcão → cliente)' },
          { id: 'a2', texto: 'Gaiola telada com chave para itens de maior valor' },
          { id: 'a3', texto: 'Sem porta direta do estoque para a rua; janelas gradeadas' },
          { id: 'a4', texto: 'Guarda-volumes para colaboradores' }
        ]
      },
      {
        id: 'eletronica',
        titulo: 'Vigilância eletrônica',
        icone: 'camera',
        resumo: 'Registro e alerta para o que acontece fora do expediente.',
        itens: [
          { id: 'e1', texto: 'Câmeras nas entradas, no balcão, na gaiola e sobre a bancada' },
          { id: 'e2', texto: 'Gravação com retenção de 30 a 90 dias (local e nuvem)' },
          { id: 'e3', texto: 'Alarme monitorado 24h com sensores de porta e movimento' },
          { id: 'e4', texto: 'Sensor de porta na gaiola com registro de abertura' }
        ]
      },
      {
        id: 'pessoas',
        titulo: 'Pessoas e governança',
        icone: 'usuario',
        resumo: 'Responsabilidade individual e regras claras.',
        itens: [
          { id: 'g1', texto: 'Login individual, sem senha compartilhada' },
          { id: 'g2', texto: 'Perfis por função e bloqueio automático de tela' },
          { id: 'g3', texto: 'Política interna de uso de bens assinada por todos' },
          { id: 'g4', texto: 'Canal de denúncia anônimo' }
        ]
      },
      {
        id: 'dados',
        titulo: 'Dados e LGPD',
        icone: 'dados',
        resumo: 'O controle depende da informação; ela precisa estar protegida.',
        itens: [
          { id: 'd1', texto: 'Backup diário (regra 3-2-1)' },
          { id: 'd2', texto: 'Trilha de auditoria que não pode ser apagada' },
          { id: 'd3', texto: 'Aviso de monitoramento e prazo de retenção de imagens (LGPD)' }
        ]
      }
    ]
  };
})(window.App);
