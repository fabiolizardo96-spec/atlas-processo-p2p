export type ProfileId =
  | 'todos'
  | 'requisitante'
  | 'aprovador'
  | 'comprador'
  | 'almoxarifado'
  | 'contas_pagar'
  | 'tesouraria'
  | 'fornecedor';

export type RaciRole = 'R' | 'A' | 'C' | 'I';

export interface ProfileDefinition {
  id: ProfileId;
  label: string;
  shortLabel: string;
  department: string;
  summary: string;
  primaryKpi: string;
  primaryRisk: string;
}

export interface P2PStage {
  id: number;
  code: string;
  acronym: string;
  title: string;
  shortTitle: string;
  macroPhase: string;
  documentSample: string;
  documentType: string;
  ownerRoleId: Exclude<ProfileId, 'todos'>;
  ownerLabel: string;
  supportArea: string;
  slaLabel: string;
  slaDetail: string;
  slaHours: number;
  summary: string;
  inputs: string[];
  outputs: string[];
  governance: {
    principle: string;
    rule: string;
    controlPoint: string;
  };
  raci: Record<Exclude<ProfileId, 'todos'>, RaciRole>;
  profileActions: Record<Exclude<ProfileId, 'todos'>, string>;
}

export interface ExceptionDocumentRow {
  field: string;
  poValue: string;
  grValue: string;
  invoiceValue: string;
  variance: string;
  isDivergent: boolean;
}

export interface ExceptionResolutionStep {
  step: number;
  title: string;
  owner: string;
  sla: string;
  detail: string;
}

export interface ExceptionScenario {
  id: 'price_variance' | 'qty_variance' | 'no_po';
  label: string;
  shortLabel: string;
  triggerStageId: number;
  returnStageId: number;
  holdCode: string;
  badgeText: string;
  headline: string;
  description: string;
  policyBreached: string;
  financialExposure: string;
  referenceDoc: string;
  supplierName: string;
  comparisonRows: ExceptionDocumentRow[];
  resolutionSteps: ExceptionResolutionStep[];
  clearedSummary: string;
}

export const PROFILES: ProfileDefinition[] = [
  {
    id: 'todos',
    label: 'Visão Geral',
    shortLabel: 'Todos',
    department: 'Ciclo Completo P2P',
    summary: 'Visualização integrada das 8 etapas, responsáveis diretos, SLAs e travas de governança.',
    primaryKpi: 'Lead time PR–Pagamento',
    primaryRisk: 'Quebra de conformidade',
  },
  {
    id: 'requisitante',
    label: 'Requisitante',
    shortLabel: 'Requisitante',
    department: 'Área Solicitante',
    summary: 'Origina a demanda técnica com especificação clara, centro de custo e justificativa.',
    primaryKpi: 'Acurácia da PR',
    primaryRisk: 'Fragmentação de pedido',
  },
  {
    id: 'aprovador',
    label: 'Aprovador / Controladoria',
    shortLabel: 'Controladoria',
    department: 'Gestão Orçamentária',
    summary: 'Valida aderência ao orçamento e alçada de delegação antes de liberar a compra.',
    primaryKpi: 'SLA de aprovação',
    primaryRisk: 'Estouro de budget',
  },
  {
    id: 'comprador',
    label: 'Comprador',
    shortLabel: 'Procurement',
    department: 'Sourcing & Compras',
    summary: 'Conduz equalização técnica/comercial (RFx), negocia TCO e formaliza o pedido.',
    primaryKpi: 'Saving vs. baseline',
    primaryRisk: 'Single source indevido',
  },
  {
    id: 'almoxarifado',
    label: 'Almoxarifado / Fiscal',
    shortLabel: 'Recebimento',
    department: 'Operações & Logística',
    summary: 'Realiza conferência cega de materiais e atesta a execução de serviços (GR / SES).',
    primaryKpi: 'Prazo de baixa GR',
    primaryRisk: 'Aceite sem inspeção',
  },
  {
    id: 'contas_pagar',
    label: 'Contas a Pagar (AP)',
    shortLabel: 'Contas a Pagar',
    department: 'Operações Financeiras',
    summary: 'Captura notas fiscais, aplica conciliação 3-Way Match e trata bloqueios de exceção.',
    primaryKpi: 'Touchless invoice rate',
    primaryRisk: 'Pagamento em duplicidade',
  },
  {
    id: 'tesouraria',
    label: 'Tesouraria',
    shortLabel: 'Tesouraria',
    department: 'Financeiro Corporativo',
    summary: 'Executa lotes de pagamento com dupla assinatura e valida dados bancários do fornecedor.',
    primaryKpi: 'DPO / Pontualidade',
    primaryRisk: 'Fraude em conta bancária',
  },
  {
    id: 'fornecedor',
    label: 'Fornecedor',
    shortLabel: 'Fornecedor',
    department: 'Parceiro Homologado',
    summary: 'Responde à cotação, aceita o pedido formal, entrega o escopo e fatura conforme PO.',
    primaryKpi: 'OTIF (prazo e volume)',
    primaryRisk: 'Recusa de NF por erro',
  },
];

export const P2P_STAGES: P2PStage[] = [
  {
    id: 1,
    code: '01',
    acronym: 'PR',
    title: 'Identificação da Necessidade e PR',
    shortTitle: 'Requisição (PR)',
    macroPhase: 'Sourcing e Requisição',
    documentSample: 'PR-2026-0418',
    documentType: 'Requisição de Compra',
    ownerRoleId: 'requisitante',
    ownerLabel: 'Requisitante / Área Solicitante',
    supportArea: 'Planejamento & Controle',
    slaLabel: '4h úteis',
    slaDetail: 'Triagem técnica e submissão completa ao ERP',
    slaHours: 4,
    summary:
      'Formaliza a demanda de bens ou serviços no ERP com especificação técnica, centro de custo, conta contábil e data requerida de entrega.',
    inputs: [
      'Demanda operacional ou ponto de ressuprimento',
      'Centro de custo, conta contábil e projeto',
      'Especificação técnica ou escopo de serviço',
    ],
    outputs: [
      'Requisição de Compra (PR) registrada',
      'Estimativa orçamentária preliminar',
      'Protocolo único de rastreabilidade',
    ],
    governance: {
      principle: 'Planejamento e Integridade',
      rule: 'Reserva prévia obrigatória de verba no centro de custo. É vedada a fragmentação de escopo (split PO) para contornar alçadas de aprovação.',
      controlPoint: 'Trava automática de saldo orçamentário e validação de catálogo homologado.',
    },
    raci: {
      requisitante: 'R',
      aprovador: 'I',
      comprador: 'C',
      almoxarifado: 'I',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'I',
    },
    profileActions: {
      requisitante: 'Redige a especificação técnica, seleciona o centro de custo e submete a PR no ERP.',
      aprovador: 'Recebe notificação prévia caso a demanda ultrapasse o orçamento mensal previsto.',
      comprador: 'Apoia na revisão de escopo para evitar especificações direcionadas ou incompletas.',
      almoxarifado: 'Sinaliza estoque mínimo ou necessidade de reposição quando aplicável a materiais.',
      contas_pagar: 'Sem ação operacional; depende da classificação contábil correta feita nesta origem.',
      tesouraria: 'Sem ação operacional; utiliza previsões agregadas para projeção de fluxo de caixa.',
      fornecedor: 'Não participa diretamente; escopo ainda está em fase interna de validação.',
    },
  },
  {
    id: 2,
    code: '02',
    acronym: 'DoA',
    title: 'Aprovação Orçamentária (DoA)',
    shortTitle: 'Alçadas (DoA)',
    macroPhase: 'Sourcing e Requisição',
    documentSample: 'APR-88412',
    documentType: 'Autorização Orçamentária',
    ownerRoleId: 'aprovador',
    ownerLabel: 'Gestor Aprovador / Controladoria',
    supportArea: 'FP&A e Compliance',
    slaLabel: '8h – 24h úteis',
    slaDetail: '8h úteis até R$ 50 mil · 24h úteis acima de R$ 50 mil',
    slaHours: 16,
    summary:
      'Avalia a aderência financeira e a necessidade de negócio da requisição, aplicando a matriz de Delegação de Autoridade (DoA).',
    inputs: [
      'PR submetida com justificativa e anexos',
      'Saldo disponível no orçamento aprovado',
      'Matriz corporativa de alçadas (DoA)',
    ],
    outputs: [
      'PR aprovada e liberada à fila de compras',
      'Verba empenhada (commitment contábil)',
      'Trilha de auditoria com carimbo de tempo',
    ],
    governance: {
      principle: 'Segregação de Funções (SoD)',
      rule: 'O requisitante nunca pode aprovar a própria PR. Aprovações são escalonadas automaticamente por valor, natureza (CapEx/OpEx) e criticidade.',
      controlPoint: 'Bloqueio sistêmico de autoaprovação e escalonamento após vencimento do SLA.',
    },
    raci: {
      requisitante: 'C',
      aprovador: 'A',
      comprador: 'I',
      almoxarifado: 'I',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'I',
    },
    profileActions: {
      requisitante: 'Responde a questionamentos de justificativa ou revisa o escopo em caso de devolução.',
      aprovador: 'Confere disponibilidade orçamentária, alçada DoA e aprova ou rejeita formalmente.',
      comprador: 'Recebe a PR liberada na fila de sourcing somente após todas as assinaturas exigidas.',
      almoxarifado: 'Sem ação direta; acompanha demandas críticas de reposição aguardando liberação.',
      contas_pagar: 'Utiliza o empenho aprovado como base futura para conciliação e auditoria.',
      tesouraria: 'Monitora compromissos relevantes de CapEx para planejamento de liquidez.',
      fornecedor: 'Sem visibilidade; processo ainda protegido por confidencialidade interna.',
    },
  },
  {
    id: 3,
    code: '03',
    acronym: 'RFx',
    title: 'Sourcing e Cotação (RFx)',
    shortTitle: 'Cotação (RFx)',
    macroPhase: 'Negociação e Contratação',
    documentSample: 'RFQ-2026-109',
    documentType: 'Mapa Comparativo',
    ownerRoleId: 'comprador',
    ownerLabel: 'Comprador Estratégico / Categoria',
    supportArea: 'Jurídico & Qualidade',
    slaLabel: '3 – 10 dias úteis',
    slaDetail: '3 dias (compras táticas) · até 10 dias (estratégicas)',
    slaHours: 36,
    summary:
      'Executa pesquisa de mercado, convida fornecedores homologados, equaliza propostas sob TCO (Custo Total de Propriedade) e conduz a negociação.',
    inputs: [
      'PR aprovada e caderno de encargos',
      'Cadastro de fornecedores homologados (Vendor Master)',
      'Histórico de preços e contratos-quadro ativos',
    ],
    outputs: [
      'Mapa comparativo de equalização técnica/comercial',
      'Proposta vencedora e saving documentado',
      'Parecer de Single Source (quando excepcional)',
    ],
    governance: {
      principle: 'Competitividade e Transparência',
      rule: 'Mínimo de 3 cotações formais para compras não contratualizadas acima do teto de dispensa. Exigência de declaração de conflito de interesses.',
      controlPoint: 'Validação automática de homologação, certidões e compliance anticorrupção.',
    },
    raci: {
      requisitante: 'C',
      aprovador: 'I',
      comprador: 'R',
      almoxarifado: 'I',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'R',
    },
    profileActions: {
      requisitante: 'Executa o parecer técnico de aderência das propostas sem conhecer preços concorrentes.',
      aprovador: 'Acompanha exceções de fornecedor exclusivo (Single Source) que exijam alçada extra.',
      comprador: 'Conduz a RFQ/RFP, equaliza condições de pagamento, impostos e prazo, e negocia o TCO.',
      almoxarifado: 'Informa restrições de embalagem, recebimento ou janelas de descarga quando aplicável.',
      contas_pagar: 'Valida se a condição de pagamento negociada respeita a política financeira padrão.',
      tesouraria: 'Avalia operações em moeda estrangeira ou prazos estendidos com impacto de capital.',
      fornecedor: 'Apresenta proposta técnica e comercial formal, detalhando impostos, frete e SLA.',
    },
  },
  {
    id: 4,
    code: '04',
    acronym: 'PO',
    title: 'Emissão do Pedido de Compra (PO)',
    shortTitle: 'Pedido (PO)',
    macroPhase: 'Negociação e Contratação',
    documentSample: 'PO-450008921',
    documentType: 'Purchase Order',
    ownerRoleId: 'comprador',
    ownerLabel: 'Comprador / Procurement Ops',
    supportArea: 'Jurídico & Contratos',
    slaLabel: '4h úteis',
    slaDetail: 'Após encerramento da equalização e aprovação do mapa',
    slaHours: 4,
    summary:
      'Formaliza o compromisso jurídico-comercial com o fornecedor vencedor, consolidando preços, quantidades, Incoterms, prazos e condições de faturamento.',
    inputs: [
      'Mapa de cotação aprovado e proposta vencedora',
      'Condições de pagamento, frete e tributação',
      'Cláusulas contratuais e SLA de entrega',
    ],
    outputs: [
      'Pedido de Compra (PO) emitido e transmitido',
      'Aceite formal eletrônico do fornecedor',
      'Compromisso financeiro atualizado no ERP',
    ],
    governance: {
      principle: 'Política No PO, No Pay',
      rule: 'Nenhum fornecedor está autorizado a entregar bens ou executar serviços sem PO formalmente emitida e aceita. Faturas sem PO são bloqueadas.',
      controlPoint: 'Aprovação adicional obrigatória caso o valor da PO exceda a PR original.',
    },
    raci: {
      requisitante: 'I',
      aprovador: 'A',
      comprador: 'R',
      almoxarifado: 'I',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'C',
    },
    profileActions: {
      requisitante: 'Recebe cópia informativa da PO com previsão confirmada de entrega do fornecedor.',
      aprovador: 'Reaprova a ordem apenas se houver variação de valor acima da tolerância da PR.',
      comprador: 'Gera a PO vinculada à PR, envia ao portal e cobra confirmação de aceite e cronograma.',
      almoxarifado: 'Visualiza a PO em aberto para agendar doca, equipe e conferência física futura.',
      contas_pagar: 'Recebe a base contratual da PO (preço, NCM e quantidade) para futuro 3-Way Match.',
      tesouraria: 'Incorpora o vencimento projetado no horizonte de desembolso de caixa.',
      fornecedor: 'Confere preço, impostos, local de entrega e registra o aceite formal da PO no portal.',
    },
  },
  {
    id: 5,
    code: '05',
    acronym: 'GR/SES',
    title: 'Entrega e Recebimento (GR / SES)',
    shortTitle: 'Recebimento (GR)',
    macroPhase: 'Execução e Recebimento',
    documentSample: 'GR-50001934',
    documentType: 'Registro de Recebimento',
    ownerRoleId: 'almoxarifado',
    ownerLabel: 'Almoxarifado / Fiscal do Contrato',
    supportArea: 'Qualidade & Área Solicitante',
    slaLabel: '24h úteis',
    slaDetail: 'Após chegada física do material ou conclusão do marco',
    slaHours: 24,
    summary:
      'Registra formalmente a entrada física de mercadorias (Goods Receipt) ou o aceite técnico de serviços prestados (Service Entry Sheet) contra a PO.',
    inputs: [
      'Material entregue ou relatório de medição',
      'DANFE / comprovante de entrega do fornecedor',
      'Pedido de Compra (PO) de referência',
    ],
    outputs: [
      'Registro de Recebimento (GR) ou folha SES',
      'Laudo de inspeção quantitativa e qualitativa',
      'Notificação de avaria ou falta (se aplicável)',
    ],
    governance: {
      principle: 'Conferência Cega e Aceite Independente',
      rule: 'Mercadorias passam por contagem física cega (sem exibir quantidade da PO ao conferente). Em serviços, o fiscal atestador deve ser distinto do comprador.',
      controlPoint: 'Impedimento sistêmico de baixa superior à quantidade autorizada na PO.',
    },
    raci: {
      requisitante: 'C',
      aprovador: 'I',
      comprador: 'I',
      almoxarifado: 'R',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'R',
    },
    profileActions: {
      requisitante: 'Quando se trata de serviço, atua como fiscal técnico validando entregáveis para a SES.',
      aprovador: 'Acompanha ocorrências críticas de atraso ou recusa parcial que impactem metas.',
      comprador: 'É acionado apenas em caso de avaria, atraso recorrente ou divergência física de entrega.',
      almoxarifado: 'Confere lote, validade, integridade e quantidade e efetiva a baixa da GR no ERP.',
      contas_pagar: 'Aguarda a efetivação da GR/SES como evidência indispensável para o 3-Way Match.',
      tesouraria: 'Sem ação direta; a confirmação da GR confirma a maturidade do passivo.',
      fornecedor: 'Realiza a entrega dentro do prazo/janela acordada identificando o número da PO.',
    },
  },
  {
    id: 6,
    code: '06',
    acronym: 'NF-e',
    title: 'Recebimento e Validação Fiscal',
    shortTitle: 'Validação Fiscal',
    macroPhase: 'Faturamento e Conciliação',
    documentSample: 'NF-e 004.812',
    documentType: 'Documento Fiscal',
    ownerRoleId: 'contas_pagar',
    ownerLabel: 'Contas a Pagar (AP) / Fiscal',
    supportArea: 'Tributário & Compliance',
    slaLabel: '1 dia útil',
    slaDetail: 'Captura eletrônica, validação XML e checagem tributária',
    slaHours: 8,
    summary:
      'Captura automaticamente XML/PDF de notas fiscais (NF-e / NFS-e), valida autenticidade na SEFAZ/prefeitura e aplica regras fiscais e de retenção.',
    inputs: [
      'Arquivo XML ou PDF da Nota Fiscal eletrônica',
      'Cadastro fiscal atualizado do fornecedor',
      'Referência obrigatória ao número da PO',
    ],
    outputs: [
      'Fatura indexada via portal ou captura XML/OCR',
      'Conferência de impostos (ICMS, ISS, PIS/COFINS, IR)',
      'Documento encaminhado à fila de conciliação',
    ],
    governance: {
      principle: 'Conformidade Tributária e Anti-Maverick',
      rule: 'Notas fiscais sem número de PO válido, com CNPJ divergente ou fora do prazo de corte fiscal são automaticamente retidas e devolvidas.',
      controlPoint: 'Checagem automática de chave de acesso SEFAZ e prevenção de faturas duplicadas.',
    },
    raci: {
      requisitante: 'I',
      aprovador: 'I',
      comprador: 'C',
      almoxarifado: 'I',
      contas_pagar: 'R',
      tesouraria: 'I',
      fornecedor: 'R',
    },
    profileActions: {
      requisitante: 'Acionado somente em faturas sem pedido para justificar exceção e regularizar processo.',
      aprovador: 'Notificado sobre bloqueios recorrentes de compras fora da política (Maverick Buying).',
      comprador: 'Apoia na correção de dados comerciais caso o fornecedor tenha errado CNPJ ou alíquota.',
      almoxarifado: 'Confirma número do protocolo físico caso haja divergência entre DANFE e XML.',
      contas_pagar: 'Executa a validação tributária, verifica retenções na fonte e checa duplicidade.',
      tesouraria: 'Sem ação direta nesta etapa; recebe apenas títulos com conformidade fiscal atestada.',
      fornecedor: 'Emite a NF-e referenciando exatamente o número da PO, código fiscal e retenções.',
    },
  },
  {
    id: 7,
    code: '07',
    acronym: '3WM',
    title: 'Conciliação 3-Way Match',
    shortTitle: '3-Way Match',
    macroPhase: 'Faturamento e Conciliação',
    documentSample: 'MCH-77104',
    documentType: 'Conciliação Tripartite',
    ownerRoleId: 'contas_pagar',
    ownerLabel: 'Contas a Pagar / Analista de Exceções',
    supportArea: 'Procurement Ops & Recebimento',
    slaLabel: '< 15 min (auto)',
    slaDetail: 'Automático em conformidade · até 48h úteis em exceção',
    slaHours: 4,
    summary:
      'Confronta automaticamente três documentos: Pedido de Compra (PO), Recebimento (GR/SES) e Nota Fiscal (NF-e). Havendo divergência, retém o título.',
    inputs: [
      'Pedido de Compra (preço e quantidade contratados)',
      'Registro de Recebimento GR/SES (volume efetivo)',
      'Nota Fiscal faturada (valor e quantidade cobrados)',
    ],
    outputs: [
      'Fatura conciliada e liberada (MIRO) ao financeiro',
      'Lançamento contábil definitivo no passivo',
      'Ou abertura automática de bloqueio (Hold)',
    ],
    governance: {
      principle: 'Controle Interno de Tolerância Zero/Baixa',
      rule: 'Tolerância máxima automatizada de ±1% em preço unitário e 0% em quantidade faturada a maior. Qualquer desvio acima dispara retenção imediata.',
      controlPoint: 'Liberação de bloqueio exige causa raiz tratada (Nota de Crédito, ajuste de GR ou aditivo de PO).',
    },
    raci: {
      requisitante: 'C',
      aprovador: 'A',
      comprador: 'C',
      almoxarifado: 'C',
      contas_pagar: 'R',
      tesouraria: 'I',
      fornecedor: 'C',
    },
    profileActions: {
      requisitante: 'Confirma escopo executado caso a exceção envolva medição parcial de serviços.',
      aprovador: 'Aprova alçada excepcional caso seja autorizado aditivo de preço em contrato vigente.',
      comprador: 'Negocia carta de correção, nota de crédito ou ajusta a PO quando houver erro comercial.',
      almoxarifado: 'Revisa e regulariza a GR caso exista saldo entregue fisicamente e não baixado.',
      contas_pagar: 'Monitora exceções, classifica a causa raiz e mantém o bloqueio até saneamento total.',
      tesouraria: 'Recebe a fatura exclusivamente após status Conciliado (sem pendências de bloqueio).',
      fornecedor: 'Emite Nota de Crédito ou substitui a NF-e quando confirmada divergência de faturamento.',
    },
  },
  {
    id: 8,
    code: '08',
    acronym: 'PAY',
    title: 'Liquidação e Pagamento',
    shortTitle: 'Pagamento',
    macroPhase: 'Liquidação e Encerramento',
    documentSample: 'PAY-2026-391',
    documentType: 'Ordem Bancária',
    ownerRoleId: 'tesouraria',
    ownerLabel: 'Tesouraria / Financeiro',
    supportArea: 'Contabilidade & Auditoria',
    slaLabel: 'D+30 / D+45 / D+60',
    slaDetail: 'Conforme condição contratual pactuada na PO',
    slaHours: 12,
    summary:
      'Agrupa faturas conciliadas no lote de pagamento (Payment Run), valida conta bancária do fornecedor e efetiva a liquidação com conciliação contábil.',
    inputs: [
      'Faturas liberadas pelo 3-Way Match',
      'Calendário de lotes (Payment Run) e vencimentos',
      'Dados bancários homologados no cadastro mestre',
    ],
    outputs: [
      'Ordem bancária transmitida (CNAB / PIX / Wire)',
      'Comprovante de liquidação enviado ao fornecedor',
      'Conciliação bancária e encerramento do ciclo',
    ],
    governance: {
      principle: 'Duplo Controle (Dual Control)',
      rule: 'Transmissão de lotes bancários exige dupla assinatura eletrônica. Alterações de conta bancária passam por callback independente e quarentena de 48h.',
      controlPoint: 'Bloqueio automático para contas divergentes da razão social cadastrada na PO.',
    },
    raci: {
      requisitante: 'I',
      aprovador: 'I',
      comprador: 'I',
      almoxarifado: 'I',
      contas_pagar: 'C',
      tesouraria: 'R',
      fornecedor: 'I',
    },
    profileActions: {
      requisitante: 'Recebe atualização de encerramento do processo vinculado à sua solicitação.',
      aprovador: 'Visualiza realizado financeiro consolidado contra o budget inicialmente empenhado.',
      comprador: 'Acompanha indicadores de pontualidade de pagamento e saúde do relacionamento.',
      almoxarifado: 'Sem ação operacional; ciclo físico encerrado com êxito na etapa 05.',
      contas_pagar: 'Confirma baixa definitiva do título no contas a pagar e encerra provisões.',
      tesouraria: 'Executa conferência de liquidez, aprova o lote com segunda assinatura e transmite.',
      fornecedor: 'Recebe o pagamento na data contratada junto ao aviso de liquidação e retenções.',
    },
  },
];

export const EXCEPTION_SCENARIOS: ExceptionScenario[] = [
  {
    id: 'price_variance',
    label: 'Divergência de Preço (+6,4%)',
    shortLabel: 'Preço (+6,4%)',
    triggerStageId: 7,
    returnStageId: 8,
    holdCode: 'HOLD-P01',
    badgeText: 'Bloqueado · 3-Way Match',
    headline: 'Preço faturado acima da tolerância contratual',
    description:
      'A Nota Fiscal cobrou R$ 199,50 por unidade enquanto o Pedido de Compra autoriza R$ 187,50. O desvio de +6,4% excede o limite automático de ±1,0%, acionando bloqueio imediato de pagamento.',
    policyBreached: 'Tolerância de preço unitário: máx. ±1,0% ou R$ 500,00 por item.',
    financialExposure: 'R$ 2.400,00',
    referenceDoc: 'PO-450008921 × NF-e 004.812',
    supplierName: 'Industrial Delta Equipamentos Ltda.',
    comparisonRows: [
      {
        field: 'Quantidade',
        poValue: '200 un',
        grValue: '200 un',
        invoiceValue: '200 un',
        variance: '0%',
        isDivergent: false,
      },
      {
        field: 'Preço Unitário',
        poValue: 'R$ 187,50',
        grValue: '—',
        invoiceValue: 'R$ 199,50',
        variance: '+6,4% (+R$ 12,00)',
        isDivergent: true,
      },
      {
        field: 'Valor Total',
        poValue: 'R$ 37.500,00',
        grValue: 'R$ 37.500,00',
        invoiceValue: 'R$ 39.900,00',
        variance: '+R$ 2.400,00',
        isDivergent: true,
      },
    ],
    resolutionSteps: [
      {
        step: 1,
        title: 'Bloqueio automático no ERP',
        owner: 'Contas a Pagar (AP)',
        sla: 'Imediato',
        detail: 'Título marcado com código HOLD-P01 e retirado do próximo Payment Run.',
      },
      {
        step: 2,
        title: 'Análise comercial da divergência',
        owner: 'Comprador',
        sla: '12h úteis',
        detail: 'Compara tabela negociada e confirma que o reajuste não estava contratado.',
      },
      {
        step: 3,
        title: 'Emissão de Nota de Crédito / Carta',
        owner: 'Fornecedor',
        sla: '24h úteis',
        detail: 'Fornecedor emite Nota de Crédito de R$ 2.400,00 ou substitui a NF-e correta.',
      },
      {
        step: 4,
        title: 'Reprocessamento e liberação',
        owner: 'Contas a Pagar (AP)',
        sla: '4h úteis',
        detail: 'Novo 3-Way Match concluído em conformidade; título segue para etapa 08.',
      },
    ],
    clearedSummary:
      'Nota de Crédito de R$ 2.400,00 aplicada. O 3-Way Match fechou com 0% de desvio e o título foi liberado para o Payment Run da Tesouraria.',
  },
  {
    id: 'qty_variance',
    label: 'Divergência de Quantidade (-12 un)',
    shortLabel: 'Quantidade (-12 un)',
    triggerStageId: 7,
    returnStageId: 8,
    holdCode: 'HOLD-Q02',
    badgeText: 'Bloqueado · Recebimento Parcial',
    headline: 'Faturamento integral para entrega física parcial',
    description:
      'O Almoxarifado confirmou a entrada de 88 unidades na GR-50001934, mas o fornecedor faturou as 100 unidades previstas na PO. O controle bloqueia pagamento de mercadoria não recebida.',
    policyBreached: 'Tolerância quantitativa: 0% para faturamento acima da GR efetivada.',
    financialExposure: 'R$ 5.760,00',
    referenceDoc: 'GR-50001934 × NF-e 004.889',
    supplierName: 'Vetor Componentes Técnicos S.A.',
    comparisonRows: [
      {
        field: 'Quantidade',
        poValue: '100 un',
        grValue: '88 un',
        invoiceValue: '100 un',
        variance: '-12 un (-12,0%)',
        isDivergent: true,
      },
      {
        field: 'Preço Unitário',
        poValue: 'R$ 480,00',
        grValue: '—',
        invoiceValue: 'R$ 480,00',
        variance: '0%',
        isDivergent: false,
      },
      {
        field: 'Valor Total',
        poValue: 'R$ 48.000,00',
        grValue: 'R$ 42.240,00',
        invoiceValue: 'R$ 48.000,00',
        variance: '+R$ 5.760,00',
        isDivergent: true,
      },
    ],
    resolutionSteps: [
      {
        step: 1,
        title: 'Retenção do título integral',
        owner: 'Contas a Pagar (AP)',
        sla: 'Imediato',
        detail: 'Bloqueio HOLD-Q02 impede liquidação até confirmação do saldo físico pendente.',
      },
      {
        step: 2,
        title: 'Conferência de romaneio e doca',
        owner: 'Almoxarifado',
        sla: '8h úteis',
        detail: 'Confirma retenção da falta no termo de divergência e notifica logística.',
      },
      {
        step: 3,
        title: 'Entrega complementar ou abatimento',
        owner: 'Fornecedor',
        sla: '36h úteis',
        detail: 'Fornecedor envia as 12 unidades restantes ou autoriza faturamento parcial.',
      },
      {
        step: 4,
        title: 'Baixa GR complementar e liberação',
        owner: 'Contas a Pagar (AP)',
        sla: '4h úteis',
        detail: 'Após GR totalizar 100 un, o 3-Way Match é validado e encaminhado à etapa 08.',
      },
    ],
    clearedSummary:
      'Entrega complementar registrada na GR-50001988 (total 100 un). Saldo físico equalizado com PO e NF-e; pagamento liberado.',
  },
  {
    id: 'no_po',
    label: 'Fatura sem Pedido (No PO)',
    shortLabel: 'Sem PO',
    triggerStageId: 6,
    returnStageId: 7,
    holdCode: 'HOLD-G04',
    badgeText: 'Bloqueado · Violação No PO, No Pay',
    headline: 'Nota Fiscal recebida sem Pedido de Compra prévio',
    description:
      'Uma NFS-e de consultoria foi enviada diretamente ao Contas a Pagar sem referência de PO válida no ERP. Caracteriza compra fora do processo (Maverick Buying) e é travada na etapa fiscal.',
    policyBreached: 'Política corporativa No PO, No Pay — vedada contratação sem pedido prévio.',
    financialExposure: 'R$ 18.500,00',
    referenceDoc: 'NFS-e 001.204 (Sem PO)',
    supplierName: 'Eixo Consultoria Operacional ME',
    comparisonRows: [
      {
        field: 'Pedido de Compra',
        poValue: 'Ausente',
        grValue: 'Pendente SES',
        invoiceValue: 'Sem ref.',
        variance: 'Violação de política',
        isDivergent: true,
      },
      {
        field: 'Aceite Técnico',
        poValue: '—',
        grValue: 'Não emitido',
        invoiceValue: 'Alegado',
        variance: 'Sem evidência',
        isDivergent: true,
      },
      {
        field: 'Valor Faturado',
        poValue: 'R$ 0,00',
        grValue: 'R$ 0,00',
        invoiceValue: 'R$ 18.500,00',
        variance: 'Exposição integral',
        isDivergent: true,
      },
    ],
    resolutionSteps: [
      {
        step: 1,
        title: 'Rejeição provisória no portal fiscal',
        owner: 'Contas a Pagar (AP)',
        sla: 'Imediato',
        detail: 'NFS-e retida com código HOLD-G04 e notificação automática ao fornecedor.',
      },
      {
        step: 2,
        title: 'Justificativa de exceção (Compliance)',
        owner: 'Requisitante',
        sla: '12h úteis',
        detail: 'Área solicitante registra justificativa formal e vincula centro de custo.',
      },
      {
        step: 3,
        title: 'Aprovação retroativa de diretoria',
        owner: 'Aprovador / Controladoria',
        sla: '24h úteis',
        detail: 'Controladoria avalia reincidência, autoriza PO de regularização e emite alerta.',
      },
      {
        step: 4,
        title: 'Emissão de PO/SES e avanço',
        owner: 'Comprador',
        sla: '8h úteis',
        detail: 'Pedido vinculado à NFS-e; processo retorna à trilha normal na etapa 07.',
      },
    ],
    clearedSummary:
      'PO de regularização aprovada em alçada excepcional pela Controladoria com SES anexada. Processo encaminhado ao 3-Way Match.',
  },
];

export const GOVERNANCE_PILLARS = [
  {
    code: 'SoD',
    title: 'Segregação de Funções',
    description:
      'Impede concentração de poder entre quem solicita, aprova, compra, recebe e paga. Cada etapa crítica exige um perfil independente.',
    stages: 'Etapas 02, 05 e 08',
  },
  {
    code: 'DoA',
    title: 'Delegação de Autoridade',
    description:
      'Alçadas escalonadas automaticamente por faixa de valor, natureza contábil (OpEx/CapEx) e nível hierárquico, com trilha de auditoria.',
    stages: 'Etapas 02 e 04',
  },
  {
    code: 'No PO',
    title: 'Política No PO, No Pay',
    description:
      'Toda entrega ou faturamento depende de Pedido de Compra formalmente emitido e aceito. Elimina compras à margem de Procurement.',
    stages: 'Etapas 04 e 06',
  },
  {
    code: '3WM',
    title: 'Conciliação 3-Way Match',
    description:
      'Validação tripartite obrigatória entre PO, GR/SES e Nota Fiscal com tolerância máxima de ±1% em preço e 0% em quantidade.',
    stages: 'Etapa 07',
  },
  {
    code: 'Dual',
    title: 'Duplo Controle Bancário',
    description:
      'Lotes de pagamento exigem dupla assinatura eletrônica na Tesouraria e quarentena de 48h para alterações de dados bancários.',
    stages: 'Etapa 08',
  },
];

export const RACI_LEGEND: Record<RaciRole, { label: string; description: string }> = {
  R: { label: 'Responsável', description: 'Executa a atividade operacional' },
  A: { label: 'Aprovador', description: 'Responde pela decisão e governança final' },
  C: { label: 'Consultado', description: 'Fornece parecer técnico ou validação prévia' },
  I: { label: 'Informado', description: 'Recebe atualizações de status e registro' },
};
