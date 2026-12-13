# Plano de Segurança — Kolares Eletricar

> Documento de demonstração. As medidas abaixo descrevem como um sistema de gestão
> de estoque apoia a prevenção de perdas em uma oficina de alternadores e motores
> de partida. Nenhuma medida substitui a responsabilidade da administração nem o
> parecer jurídico/contábil da empresa.

---

## 1. Contexto e objetivos

Uma oficina que trabalha com conjuntos (alternadores e motores), peças soltas e
carcaças sofre três tipos de perda recorrente:

| Perda | Exemplo | Onde o sistema ajuda |
| --- | --- | --- |
| Furto interno | peça sai do balcão sem registro | toda saída exige operação, motivo e usuário |
| Desvio em troca | carcaça entregue pelo cliente "evapora" | troca gera duas movimentações ligadas entre si |
| Divergência de inventário | saldo do sistema ≠ real | contagem cíclica + etiquetas individuais |

**Metas (demonstrativas):**

1. 100% das saídas com registro, usuário e horário.
2. Reconciliação de carcaças em até 5 dias úteis após a troca.
3. Divergência de inventário abaixo de 2% por ciclo de contagem.

---

## 2. Defesa em camadas

### Camada 1 — Identificação física

- **Etiqueta individual por unidade** (`KE-XXXXXX`) impressa no conjunto.
  Cada unidade tem rastro próprio: entrada, bancada, venda, carcaça, sucata.
- **Código de barras/QR ilustrativo** na etiqueta, apontando para a ficha da
  unidade (no protótipo, QR fictício gerado em `js/ui/components.js`).
- **Endereço de prateleira** (`endereco`) gravado na ficha do produto, para
  que peça e conjunto tenham lugar fixo conhecido por todos.
- Carcaças recebidas de clientes ganham etiqueta própria no ato do recebimento.

### Camada 2 — Rastreabilidade operacional

- **Nada muda de estado sem movimentação.** As regras em
  `js/core/domain.js` só alteram saldo/status gravando um registro em
  `movimentacoes` com: tipo, quantidade, usuário, perfil, data/hora, documento
  e referência (`ref`) quando a operação envolve duas partes (saída + entrada).
- **Trocas amarradas:** a saída do conjunto entregue e a entrada da carcaça
  compartilham a mesma referência. Sem carcaça recebida, existe **pendência**
  com prazo e alerta de vencimento.
- **Bancada com etapas visíveis:** `carcaça → diagnóstico → bancada → pronto`.
  Não é possível pular etapas; o consumo de peças na bancada debita o saldo da
  peça e vincula a peça à unidade.
- **Sucata e ajuste de saldo** exigem motivo e, no caso do ajuste, um perfil
  autorizado (gerente/estoque).
- **Contagem cíclica** marca `extraviado` a unidade não localizada e registra
  divergências por autor; unidade pode ser "localizada" depois, com novo
  registro.

### Camada 3 — Controle de acesso

Perfis e permissões em `PERMISSOES` (`js/core/domain.js`):

| Perfil | Pode | Não pode |
| --- | --- | --- |
| Gerente | tudo, incluindo sucata e ajustes | — |
| Estoque | entradas, saídas, contagem, ajustes | baixar como sucata |
| Vendedor | saídas para clientes, trocas | entradas, ajustes, sucata |
| Técnico | diagnóstico, bancada, consumo de peças | entradas/saídas de estoque, ajustes |

Troca de usuário pelo seletor no cabeçalho; cada operação grava **quem** e
**com que perfil** executou.

### Camada 4 — Conferência e indicadores

- **Painel** com alertas: unidade extraviada, pendência de carcaça vencida,
  peça zerada, conjunto sem item pronto.
- **Contagem cíclica** por sorteio (unidades prontas + peças com saldo),
  com registro de divergências e histórico por autor.
- **Exportação CSV** das movimentações para conferência fora do sistema.
- **Histórico completo** — o protótipo nunca apaga registro; estado é
  consequência do histórico (princípio do livro-razão).

### Camada 5 — Meio físico (fora do sistema)

- Iluminação e organização do almoxarifado; prateleiras com endereço visível.
- Peças de maior valor (rotores, estatores, bobinas) em área de acesso
  restrito.
- Portão/câmera cobrindo o balcão e a saída de mercadorias.
- Conferência de saída: quem entrega confere a etiqueta com quem retira.

---

## 3. Roteiro de implantação — 90 dias

### Dias 1–30 — Fundação

1. Etiquetar **todo** o estoque atual com código individual.
2. Registrar o saldo inicial (entrada de ajuste com motivo "Inventário
   inicial").
3. Definir endereços de prateleira e pintá-los.
4. Treinar os perfis: cada função executa apenas suas operações.
5. Imprimir o checklist da seção 4 e colar no almoxarifado.

### Dias 31–60 — Rotina

1. Toda movimentação passa a passar pelo sistema (sem "papelzinho solto").
2. Primeiro ciclo de contagem cíclica (sorteio semanal de 10 itens).
3. Reunião quinzenal de 15 min: alertas do painel + divergências.
4. Conferência semanal de carcaças pendentes (ciclo de trocas).

### Dias 61–90 — Consolidação

1. Segundo ciclo de contagem; comparar divergência com a meta (< 2%).
2. Revisar permissões e remover acessos desnecessários.
3. Medir: % de saídas com registro (meta 100%), tempo médio de reconciliação
   de carcaça, nº de unidades `extraviado`.
4. Definir quem faz a contagem (duas pessoas: uma conta, outra confere).

---

## 4. Checklist diário (imprimível)

- [ ] Conferi as pendências de carcaça abertas e os prazos.
- [ ] Todas as saídas do dia têm registro com usuário.
- [ ] Nenhuma unidade sem etiqueta ou com etiqueta ilegível.
- [ ] Peças de maior valor no endereço correto.
- [ ] Alertas do painel revisados.
- [ ] Bancada: todas as carcaças com OS atribuída.
- [ ] Divergências de contagem do ciclo atual tratadas.

---

## 5. Cuidados legais e de privacidade

- **Registro de ponto/auditoria:** o histórico de operações é prova de
  gestão, não substitui controles trabalhistas; políticas de monitoramento
  devem seguir a CLT e a boa-fé.
- **Dados pessoais:** nomes de usuários e clientes ficam apenas no navegador
  (`localStorage`) neste protótipo. Em produção: retenção mínima, conforme a
  **LGPD**, e acesso restrito a quem precisa.
- **Acusação de furto:** divergência de inventário é indício, não veredito.
  Qualquer apuração segue processo interno formal, com direito de defesa.
- **Ambiente do protótipo:** dados são **fictícios** e ficam apenas na
  máquina local. Não usar dados reais sem acordo da empresa.

---

## 6. Este protótipo

| Arquivo | Papel na segurança |
| --- | --- |
| `js/core/domain.js` | regras: operações só passam pela gravação de movimento |
| `js/data/seguranca.js` | camadas do plano + checklist |
| `js/ui/pages/seguranca.js` | tela "Segurança" com plano, checklist e contagem |
| `tests/regras.test.js` | garante as regras (rode com `node tests/regras.test.js`) |
| `docs/SEGURANCA.md` | este documento |

Para discutir evolução do plano (câmeras, alarme, seguro patrimonial), use a
tela **Segurança** como roteiro de reunião.
