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
    department: 'Ciclo Completo Atlas',
    summary: 'Visualização integrada das 8 etapas do Atlas, responsáveis diretos, SLAs e travas de governança.',
    primaryKpi: 'Lead time Requisição–Pagamento',
    primaryRisk: 'Quebra de conformidade',
  },
  {
    id: 'requisitante',
    label: 'Área Solicitante / Requisitante',
    shortLabel: 'Solicitante',
    department: 'Área Solicitante',
    summary: 'Origina a Requisição com escopo claro e emite o Aceite de Recebimento após a entrega.',
    primaryKpi: 'Acurácia da Requisição e prazo do aceite',
    primaryRisk: 'Fragmentação de escopo ou aceite sem conferência',
  },
  {
    id: 'aprovador',
    label: 'Aprovador / Matriz de Alçadas',
    shortLabel: 'Alçadas',
    department: 'Gestão e Controladoria',
    summary: 'Avalia e aprova a proposta vencedora após a cotação conforme a Matriz de Alçadas.',
    primaryKpi: 'SLA de aprovação pós-cotação',
    primaryRisk: 'Aprovação fora de budget ou alçada',
  },
  {
    id: 'comprador',
    label: 'Comprador',
    shortLabel: 'Procurement',
    department: 'Sourcing & Compras',
    summary: 'Estrutura a RFQ, conduz a cotação e negociação, e emite a Purchase Order aprovada.',
    primaryKpi: 'Saving e prazo Net negociado',
    primaryRisk: 'Fornecedor exclusivo sem justificativa',
  },
  {
    id: 'almoxarifado',
    label: 'Apoio Logístico / Recepção',
    shortLabel: 'Recepção',
    department: 'Operações e Apoio',
    summary: 'Recebe fisicamente volumes e direciona à Área Solicitante, responsável pelo Aceite de Recebimento.',
    primaryKpi: 'Encaminhamento no mesmo dia',
    primaryRisk: 'Retenção física sem aviso ao solicitante',
  },
  {
    id: 'contas_pagar',
    label: 'Contas a Pagar (AP)',
    shortLabel: 'Contas a Pagar',
    department: 'Operações Financeiras',
    summary: 'Captura a NF-e, executa a conciliação 3-Way e trata bloqueios de exceção.',
    primaryKpi: 'Conciliação 3-Way no prazo',
    primaryRisk: 'Pagamento divergente ou duplicado',
  },
  {
    id: 'tesouraria',
    label: 'Tesouraria',
    shortLabel: 'Tesouraria',
    department: 'Financeiro Corporativo',
    summary: 'Executa lotes de pagamento no vencimento do Net negociado com dupla assinatura.',
    primaryKpi: 'Pontualidade no vencimento do Net',
    primaryRisk: 'Fraude em conta bancária',
  },
  {
    id: 'fornecedor',
    label: 'Fornecedor',
    shortLabel: 'Fornecedor',
    department: 'Parceiro Homologado',
    summary: 'Responde à RFQ, aceita a Purchase Order, realiza a entrega e emite a NF-e conforme acordado.',
    primaryKpi: 'OTIF (prazo e volume)',
    primaryRisk: 'Recusa de NF-e por erro',
  },
];

export const P2P_STAGES: P2PStage[] = [
  {
    id: 1,
    code: '01',
    acronym: 'REQ',
    title: 'Requisição de Compra',
    shortTitle: 'Requisição',
    macroPhase: 'Solicitação e RFQ',
    documentSample: 'REQ-2026-0418',
    documentType: 'Requisição',
    ownerRoleId: 'requisitante',
    ownerLabel: 'Área Solicitante / Requisitante',
    supportArea: 'Planejamento & Controle',
    slaLabel: 'Mesmo dia útil',
    slaDetail: 'Abertura completa, centro de custo e envio no mesmo dia útil',
    slaHours: 4,
    summary:
      'Formaliza a necessidade de bens ou serviços com especificação técnica, centro de custo, conta contábil e data requerida para início da RFQ.',
    inputs: [
      'Demanda operacional ou necessidade de projeto',
      'Centro de custo, conta contábil e justificativa',
      'Especificação técnica ou escopo do serviço',
    ],
    outputs: [
      'Requisição registrada no sistema',
      'Estimativa orçamentária preliminar',
      'Protocolo único de rastreabilidade',
    ],
    governance: {
      principle: 'Planejamento e Integridade',
      rule: 'Abertura obrigatória com escopo completo e centro de custo válido. É vedada a fragmentação de escopo para contornar a Matriz de Alçadas.',
      controlPoint: 'Validação automática de campos obrigatórios e checagem de orçamento disponível.',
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
      requisitante: 'Redige a especificação técnica, informa o centro de custo e envia a Requisição.',
      aprovador: 'Acompanha visibilidade prévia de demandas relevantes para o orçamento.',
      comprador: 'Apoia na revisão de escopo para evitar especificações direcionadas ou incompletas.',
      almoxarifado: 'Sinaliza necessidades logísticas ou restrições de entrega quando aplicável.',
      contas_pagar: 'Sem ação operacional; depende da classificação contábil correta feita na origem.',
      tesouraria: 'Sem ação operacional; usa projeções consolidadas para fluxo de caixa.',
      fornecedor: 'Não participa nesta etapa; demanda ainda em validação interna.',
    },
  },
  {
    id: 2,
    code: '02',
    acronym: 'RFQ',
    title: 'Emissão e Convite de RFQ',
    shortTitle: 'RFQ',
    macroPhase: 'Solicitação e RFQ',
    documentSample: 'RFQ-2026-109',
    documentType: 'RFQ',
    ownerRoleId: 'comprador',
    ownerLabel: 'Comprador / Procurement',
    supportArea: 'Área Solicitante & Compliance',
    slaLabel: '1 dia útil',
    slaDetail: 'Estruturação e disparo da RFQ após recebimento da Requisição',
    slaHours: 8,
    summary:
      'Traduz a Requisição em um pacote formal de RFQ, define critérios técnicos e comerciais e convida fornecedores homologados para cotação.',
    inputs: [
      'Requisição validada e completa',
      'Critérios de avaliação técnica e comercial',
      'Base de fornecedores homologados (Vendor Master)',
    ],
    outputs: [
      'RFQ formalizada e publicada aos convidados',
      'Cronograma de dúvidas e prazo de propostas',
      'Lista auditável de fornecedores convidados',
    ],
    governance: {
      principle: 'Competitividade e Padronização',
      rule: 'Convite mínimo de 3 fornecedores homologados para compras não contratualizadas. Critérios de RFQ definidos antes da abertura das propostas.',
      controlPoint: 'Validação automática de homologação, certidões e compliance anticorrupção.',
    },
    raci: {
      requisitante: 'C',
      aprovador: 'I',
      comprador: 'R',
      almoxarifado: 'I',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'I',
    },
    profileActions: {
      requisitante: 'Esclarece dúvidas técnicas de escopo e valida requisitos mínimos da RFQ.',
      aprovador: 'Sem ação direta; acompanha cronograma de demandas estratégicas.',
      comprador: 'Redige a RFQ, seleciona fornecedores homologados e dispara o convite formal.',
      almoxarifado: 'Informa restrições de descarga ou horário de recepção física quando houver.',
      contas_pagar: 'Sem ação operacional nesta etapa.',
      tesouraria: 'Sem ação operacional nesta etapa.',
      fornecedor: 'Recebe o convite formal da RFQ com escopo, prazos e instruções de resposta.',
    },
  },
  {
    id: 3,
    code: '03',
    acronym: 'COT',
    title: 'Cotação, Equalização e Negociação',
    shortTitle: 'Cotação',
    macroPhase: 'Cotação e Alçada',
    documentSample: 'MAP-2026-109',
    documentType: 'Mapa de Cotação',
    ownerRoleId: 'comprador',
    ownerLabel: 'Comprador Estratégico / Categoria',
    supportArea: 'Área Solicitante & Jurídico',
    slaLabel: '2–3 dias úteis',
    slaDetail: 'Recebimento de propostas, equalização TCO e negociação do Net',
    slaHours: 20,
    summary:
      'Recebe respostas da RFQ, equaliza propostas sob Custo Total de Propriedade (TCO), negocia preço e prazo Net e recomenda a proposta vencedora para a Matriz de Alçadas.',
    inputs: [
      'Propostas comerciais e técnicas da RFQ',
      'Parecer técnico da Área Solicitante',
      'Histórico de preços e contratos vigentes',
    ],
    outputs: [
      'Mapa comparativo de equalização técnica e comercial',
      'Proposta vencedora negociada (valor e condição Net)',
      'Justificativa formal de exceção (quando aplicável)',
    ],
    governance: {
      principle: 'Transparência e TCO',
      rule: 'A escolha deve ser fundamentada no mapa comparativo com impostos, frete, SLA e condição Net equalizados. Propostas vencedoras seguem obrigatoriamente para a Matriz de Alçadas.',
      controlPoint: 'Declaração de conflito de interesses e registro completo de rodadas de negociação.',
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
      requisitante: 'Emite parecer técnico de aderência das propostas sem acesso a preços concorrentes.',
      aprovador: 'Acompanha visibilidade de cotações acima do orçamento previsto.',
      comprador: 'Equaliza propostas, negocia saving e condição Net e monta a recomendação final.',
      almoxarifado: 'Apoia apenas na checagem de prazos de recepção física para itens materiais.',
      contas_pagar: 'Valida aderência do prazo Net negociado à política financeira corporativa.',
      tesouraria: 'Avalia condições especiais de pagamento ou moeda estrangeira, se houver.',
      fornecedor: 'Envia proposta detalhando preço, impostos, frete, prazo de entrega e Net.',
    },
  },
  {
    id: 4,
    code: '04',
    acronym: 'ALC',
    title: 'Aprovação na Matriz de Alçadas',
    shortTitle: 'Alçada',
    macroPhase: 'Cotação e Alçada',
    documentSample: 'ALC-88412',
    documentType: 'Aprovação de Alçada',
    ownerRoleId: 'aprovador',
    ownerLabel: 'Gestor Aprovador / Controladoria',
    supportArea: 'FP&A e Compliance',
    slaLabel: '1 dia útil',
    slaDetail: 'Análise e aprovação da proposta vencedora após encerramento da cotação',
    slaHours: 8,
    summary:
      'Aprova a proposta vencedora após a cotação, validando aderência orçamentária, saving obtido e níveis de autorização definidos na Matriz de Alçadas.',
    inputs: [
      'Mapa de cotação concluído e proposta vencedora',
      'Saldo disponível no centro de custo aprovado',
      'Matriz de Alçadas corporativa vigente',
    ],
    outputs: [
      'Proposta vencedora aprovada na Matriz de Alçadas',
      'Verba empenhada (commitment contábil)',
      'Autorização formal para emissão da Purchase Order',
    ],
    governance: {
      principle: 'Segregação de Funções (SoD)',
      rule: 'A Matriz de Alçadas avalia a proposta vencedora após a cotação. Quem abre a Requisição ou conduz a cotação não pode aprovar a própria compra.',
      controlPoint: 'Bloqueio sistêmico de autoaprovação e escalonamento automático por valor.',
    },
    raci: {
      requisitante: 'I',
      aprovador: 'A',
      comprador: 'C',
      almoxarifado: 'I',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'I',
    },
    profileActions: {
      requisitante: 'Recebe atualização de status quando a proposta vencedora é aprovada ou devolvida.',
      aprovador: 'Analisa o mapa comparativo, o impacto no budget e aprova conforme a Matriz de Alçadas.',
      comprador: 'Responde a questionamentos de negociação e aguarda liberação para emitir a Purchase Order.',
      almoxarifado: 'Sem ação operacional nesta etapa.',
      contas_pagar: 'Usa o valor e a condição Net aprovados como referência futura de auditoria.',
      tesouraria: 'Monitora aprovações relevantes de CapEx ou prazos atípicos de desembolso.',
      fornecedor: 'Sem visibilidade da aprovação interna até o envio oficial da Purchase Order.',
    },
  },
  {
    id: 5,
    code: '05',
    acronym: 'PO',
    title: 'Emissão da Purchase Order',
    shortTitle: 'PO',
    macroPhase: 'Contratação e Entrega',
    documentSample: 'PO-450008921',
    documentType: 'Purchase Order',
    ownerRoleId: 'comprador',
    ownerLabel: 'Comprador / Procurement Ops',
    supportArea: 'Jurídico & Contratos',
    slaLabel: 'Mesmo dia útil',
    slaDetail: 'Emissão e envio no mesmo dia útil após aprovação na Matriz de Alçadas',
    slaHours: 4,
    summary:
      'Formaliza o compromisso jurídico-comercial por meio da Purchase Order, consolidando preços aprovados, quantidades, prazo de entrega e condição Net negociada.',
    inputs: [
      'Proposta vencedora aprovada na Matriz de Alçadas',
      'Condições de pagamento (Net), frete e tributação',
      'Cláusulas contratuais e SLA de entrega',
    ],
    outputs: [
      'Purchase Order emitida e transmitida ao fornecedor',
      'Aceite formal eletrônico do fornecedor',
      'Compromisso financeiro atualizado no sistema',
    ],
    governance: {
      principle: 'Política No PO, No Pay',
      rule: 'Nenhum fornecedor está autorizado a entregar bens ou executar serviços sem Purchase Order formalmente emitida e aceita. NF-e sem Purchase Order é bloqueada.',
      controlPoint: 'Trava que impede emissão da Purchase Order com valor ou condição diferente da Alçada aprovada.',
    },
    raci: {
      requisitante: 'I',
      aprovador: 'I',
      comprador: 'R',
      almoxarifado: 'I',
      contas_pagar: 'I',
      tesouraria: 'I',
      fornecedor: 'C',
    },
    profileActions: {
      requisitante: 'Recebe cópia da Purchase Order com previsão de entrega e prepara o futuro Aceite de Recebimento.',
      aprovador: 'Acionado apenas se houver alteração de escopo ou valor após a aprovação.',
      comprador: 'Emite a Purchase Order vinculada à Alçada aprovada e acompanha o aceite do fornecedor.',
      almoxarifado: 'Recebe aviso de entregas físicas previstas para organização de recebimento na doca.',
      contas_pagar: 'Recebe a base contratual da Purchase Order para futura conciliação 3-Way.',
      tesouraria: 'Projeta a saída de caixa com base na condição Net registrada na Purchase Order.',
      fornecedor: 'Confere preço, impostos, local de entrega e confirma o aceite da Purchase Order.',
    },
  },
  {
    id: 6,
    code: '06',
    acronym: 'NF-e',
    title: 'Entrega, Aceite de Recebimento e NF-e',
    shortTitle: 'NF-e',
    macroPhase: 'Entrega e Faturamento',
    documentSample: 'NF-e 004.812',
    documentType: 'NF-e e Aceite',
    ownerRoleId: 'requisitante',
    ownerLabel: 'Área Solicitante / Requisitante',
    supportArea: 'Contas a Pagar / Fiscal e Apoio Logístico',
    slaLabel: 'Conforme prazo de entrega',
    slaDetail: 'Entrega acordada, emissão da NF-e e Aceite de Recebimento pela área solicitante',
    slaHours: 16,
    summary:
      'Registra a entrega do bem ou conclusão do serviço, o Aceite de Recebimento formal pela Área Solicitante/Requisitante e a captura fiscal da NF-e referenciando a Purchase Order.',
    inputs: [
      'Material entregue ou evidência de conclusão do serviço',
      'XML/PDF da Nota Fiscal eletrônica (NF-e / NFS-e)',
      'Número obrigatório da Purchase Order',
    ],
    outputs: [
      'Aceite de Recebimento assinado pela Área Solicitante',
      'NF-e capturada e validada fiscalmente (SEFAZ/retenções)',
      'Conjunto documental encaminhado ao 3-Way',
    ],
    governance: {
      principle: 'Aceite Independente e Conformidade Fiscal',
      rule: 'O Aceite de Recebimento é de responsabilidade da Área Solicitante/Requisitante (nunca do comprador). Notas fiscais sem Purchase Order válida ou com CNPJ divergente são retidas.',
      controlPoint: 'Checagem automática de chave SEFAZ, duplicidade de NF-e e registro formal do Aceite de Recebimento.',
    },
    raci: {
      requisitante: 'R',
      aprovador: 'I',
      comprador: 'I',
      almoxarifado: 'C',
      contas_pagar: 'R',
      tesouraria: 'I',
      fornecedor: 'R',
    },
    profileActions: {
      requisitante: 'Confere a entrega ou serviço executado e registra formalmente o Aceite de Recebimento.',
      aprovador: 'Notificado sobre bloqueios recorrentes de entregas ou NF-e sem Purchase Order.',
      comprador: 'Apoia apenas na resolução de atrasos críticos ou divergências comerciais na entrega.',
      almoxarifado: 'Recebe fisicamente o volume na portaria/doca e avisa a Área Solicitante para o aceite.',
      contas_pagar: 'Captura o XML da NF-e, confere impostos/retenções e aguarda o Aceite de Recebimento.',
      tesouraria: 'Sem ação operacional nesta etapa; acompanha previsibilidade de faturas recebidas.',
      fornecedor: 'Realiza a entrega no prazo pactuado e emite a NF-e com referência exata à Purchase Order.',
    },
  },
  {
    id: 7,
    code: '07',
    acronym: '3-Way',
    title: 'Conciliação 3-Way',
    shortTitle: '3-Way',
    macroPhase: 'Conciliação e Liquidação',
    documentSample: 'MCH-77104',
    documentType: 'Conciliação 3-Way',
    ownerRoleId: 'contas_pagar',
    ownerLabel: 'Contas a Pagar / Analista de Exceções',
    supportArea: 'Procurement Ops e Área Solicitante',
    slaLabel: '1–2 dias úteis',
    slaDetail: 'Confronto entre Purchase Order, Aceite de Recebimento e NF-e',
    slaHours: 12,
    summary:
      'Confronta automaticamente três documentos obrigatórios: Purchase Order, Aceite de Recebimento (emitido pela Área Solicitante) e NF-e. Divergências acionam bloqueio imediato.',
    inputs: [
      'Purchase Order (preço, quantidade e condição Net)',
      'Aceite de Recebimento (volume ou escopo atestado)',
      'NF-e faturada pelo fornecedor',
    ],
    outputs: [
      'Fatura conciliada e liberada para pagamento',
      'Lançamento contábil definitivo no passivo',
      'Ou bloqueio automático por divergência (Hold)',
    ],
    governance: {
      principle: 'Controle Interno 3-Way',
      rule: 'Tolerância máxima automatizada de ±1% em preço unitário e 0% em quantidade faturada acima do Aceite de Recebimento. Qualquer desvio retém o pagamento até saneamento.',
      controlPoint: 'Liberação de bloqueio exige causa raiz tratada (Nota de Crédito, ajuste no Aceite de Recebimento ou revisão da Purchase Order).',
    },
    raci: {
      requisitante: 'C',
      aprovador: 'A',
      comprador: 'C',
      almoxarifado: 'I',
      contas_pagar: 'R',
      tesouraria: 'I',
      fornecedor: 'C',
    },
    profileActions: {
      requisitante: 'Confirma ou retifica o Aceite de Recebimento caso haja entrega parcial ou divergência física.',
      aprovador: 'Reaprova na Matriz de Alçadas se houver aditivo comercial acima da tolerância.',
      comprador: 'Negocia Nota de Crédito, carta de correção ou ajuste da Purchase Order com o fornecedor.',
      almoxarifado: 'Apoia apenas confirmando comprovante de entrada física, se solicitado.',
      contas_pagar: 'Executa a conciliação 3-Way, trata exceções e libera títulos conformes à Tesouraria.',
      tesouraria: 'Recebe somente títulos com conciliação 3-Way concluída e sem bloqueios ativos.',
      fornecedor: 'Emite Nota de Crédito ou substitui a NF-e quando confirmada divergência de faturamento.',
    },
  },
  {
    id: 8,
    code: '08',
    acronym: 'PAY',
    title: 'Liquidação e Pagamento',
    shortTitle: 'Pagamento',
    macroPhase: 'Conciliação e Liquidação',
    documentSample: 'PAY-2026-391',
    documentType: 'Ordem Bancária',
    ownerRoleId: 'tesouraria',
    ownerLabel: 'Tesouraria / Financeiro',
    supportArea: 'Contabilidade & Auditoria',
    slaLabel: 'Vencimento do Net negociado',
    slaDetail: 'Liquidação na data de vencimento do Net pactuado na Purchase Order',
    slaHours: 12,
    summary:
      'Agrupa faturas conciliadas no 3-Way para o lote de pagamento no vencimento exato da condição Net negociada, com validação bancária e conciliação contábil.',
    inputs: [
      'Faturas liberadas pelo 3-Way',
      'Data de vencimento do Net negociado',
      'Dados bancários homologados no cadastro mestre',
    ],
    outputs: [
      'Ordem bancária transmitida (CNAB / PIX / Wire)',
      'Comprovante de liquidação enviado ao fornecedor',
      'Conciliação bancária e encerramento do ciclo',
    ],
    governance: {
      principle: 'Duplo Controle (Dual Control)',
      rule: 'Transmissão de lotes bancários exige dupla assinatura eletrônica. Alterações de dados bancários passam por validação independente e quarentena de 48h.',
      controlPoint: 'Bloqueio automático para contas divergentes da razão social cadastrada na Purchase Order.',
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
      requisitante: 'Recebe notificação de encerramento do processo vinculado à sua Requisição.',
      aprovador: 'Acompanha realizado financeiro consolidado contra o valor aprovado na Alçada.',
      comprador: 'Monitora pontualidade de pagamento e cumprimento da condição Net negociada.',
      almoxarifado: 'Sem ação operacional neste encerramento.',
      contas_pagar: 'Confirma baixa definitiva do título e encerra provisões contábeis.',
      tesouraria: 'Confere liquidez, aprova o lote com segunda assinatura e efetiva o pagamento no vencimento.',
      fornecedor: 'Recebe o pagamento na data de vencimento do Net negociado com aviso de liquidação.',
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
    badgeText: 'Bloqueado · 3-Way',
    headline: 'Preço faturado acima da Purchase Order aprovada',
    description:
      'A NF-e cobrou R$ 199,50 por unidade enquanto a Purchase Order aprovada na Matriz de Alçadas autoriza R$ 187,50. O desvio de +6,4% excede a tolerância de ±1,0%, acionando bloqueio imediato.',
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
        title: 'Bloqueio automático na conciliação',
        owner: 'Contas a Pagar (AP)',
        sla: 'Imediato',
        detail: 'Título marcado com HOLD-P01 e retirado da programação do Net negociado.',
      },
      {
        step: 2,
        title: 'Análise comercial da divergência',
        owner: 'Comprador',
        sla: '12h úteis',
        detail: 'Compara proposta vencedora da cotação e confirma que o acréscimo não foi aprovado.',
      },
      {
        step: 3,
        title: 'Emissão de Nota de Crédito',
        owner: 'Fornecedor',
        sla: '24h úteis',
        detail: 'Fornecedor emite Nota de Crédito de R$ 2.400,00 ou substitui a NF-e correta.',
      },
      {
        step: 4,
        title: 'Reprocessamento 3-Way e liberação',
        owner: 'Contas a Pagar (AP)',
        sla: '4h úteis',
        detail: 'Novo 3-Way concluído sem divergências; título liberado para a etapa 08.',
      },
    ],
    clearedSummary:
      'Nota de Crédito de R$ 2.400,00 aplicada. O 3-Way fechou com 0% de desvio e o título foi programado para pagamento no vencimento do Net negociado.',
  },
  {
    id: 'qty_variance',
    label: 'Divergência de Quantidade (-12 un)',
    shortLabel: 'Quantidade (-12 un)',
    triggerStageId: 7,
    returnStageId: 8,
    holdCode: 'HOLD-Q02',
    badgeText: 'Bloqueado · Aceite Parcial',
    headline: 'Faturamento integral para Aceite de Recebimento parcial',
    description:
      'A Área Solicitante/Requisitante registrou Aceite de Recebimento de 88 unidades, mas o fornecedor faturou as 100 unidades previstas na Purchase Order. O controle bloqueia pagamento de volume não aceito.',
    policyBreached: 'Tolerância quantitativa: 0% acima do Aceite de Recebimento.',
    financialExposure: 'R$ 5.760,00',
    referenceDoc: 'ACE-50001934 × NF-e 004.889',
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
        detail: 'Bloqueio HOLD-Q02 impede liquidação até confirmação do saldo pendente.',
      },
      {
        step: 2,
        title: 'Confirmação do Aceite de Recebimento',
        owner: 'Área Solicitante / Requisitante',
        sla: '8h úteis',
        detail: 'Confirma a entrega parcial registrada e aciona o fornecedor sobre as 12 unidades.',
      },
      {
        step: 3,
        title: 'Entrega complementar ou abatimento',
        owner: 'Fornecedor',
        sla: '36h úteis',
        detail: 'Fornecedor entrega as 12 unidades faltantes ou autoriza ajuste da NF-e.',
      },
      {
        step: 4,
        title: 'Aceite complementar e liberação',
        owner: 'Contas a Pagar (AP)',
        sla: '4h úteis',
        detail: 'Após Aceite de Recebimento totalizar 100 un, o 3-Way libera para a etapa 08.',
      },
    ],
    clearedSummary:
      'Entrega complementar confirmada no Aceite de Recebimento (total 100 un). Saldo equalizado com Purchase Order e NF-e; pagamento liberado.',
  },
  {
    id: 'no_po',
    label: 'NF-e sem Purchase Order',
    shortLabel: 'Sem Purchase Order',
    triggerStageId: 6,
    returnStageId: 7,
    holdCode: 'HOLD-G04',
    badgeText: 'Bloqueado · Violação No PO, No Pay',
    headline: 'NF-e recebida sem Purchase Order prévia',
    description:
      'Uma NFS-e de consultoria foi enviada sem referência de Purchase Order válida. Caracteriza contratação fora do fluxo (Maverick Buying) e é retida automaticamente na etapa 06.',
    policyBreached: 'Política No PO, No Pay — vedada contratação sem Purchase Order prévia.',
    financialExposure: 'R$ 18.500,00',
    referenceDoc: 'NFS-e 001.204 (Sem Purchase Order)',
    supplierName: 'Eixo Consultoria Operacional ME',
    comparisonRows: [
      {
        field: 'Purchase Order',
        poValue: 'Ausente',
        grValue: 'Sem aceite',
        invoiceValue: 'Sem ref.',
        variance: 'Violação de política',
        isDivergent: true,
      },
      {
        field: 'Aceite de Recebimento',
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
        title: 'Retenção fiscal provisória',
        owner: 'Contas a Pagar (AP)',
        sla: 'Imediato',
        detail: 'NFS-e retida com código HOLD-G04 e notificação enviada ao fornecedor.',
      },
      {
        step: 2,
        title: 'Justificativa formal e aceite',
        owner: 'Área Solicitante / Requisitante',
        sla: '12h úteis',
        detail: 'Justifica a contratação excepcional e registra o Aceite de Recebimento do serviço.',
      },
      {
        step: 3,
        title: 'Aprovação na Matriz de Alçadas',
        owner: 'Aprovador / Controladoria',
        sla: '24h úteis',
        detail: 'Controladoria avalia reincidência e autoriza regularização excepcional.',
      },
      {
        step: 4,
        title: 'Emissão da Purchase Order e avanço',
        owner: 'Comprador',
        sla: '8h úteis',
        detail: 'Purchase Order vinculada à NFS-e; processo retorna à trilha na etapa 07.',
      },
    ],
    clearedSummary:
      'Purchase Order de regularização aprovada na Matriz de Alçadas com Aceite de Recebimento anexado. Processo liberado ao 3-Way.',
  },
];

export const GOVERNANCE_PILLARS = [
  {
    code: 'SoD',
    title: 'Segregação de Funções',
    description:
      'Impede concentração de poder entre quem abre a Requisição, conduz a RFQ/cotação, aprova na Matriz de Alçadas, emite o Aceite de Recebimento e paga.',
    stages: 'Etapas 04, 06 e 08',
  },
  {
    code: 'Alçadas',
    title: 'Matriz de Alçadas',
    description:
      'Aprova a proposta vencedora após a cotação conforme faixas de valor, natureza contábil (OpEx/CapEx) e nível hierárquico.',
    stages: 'Etapa 04',
  },
  {
    code: 'No PO',
    title: 'Política No PO, No Pay',
    description:
      'Toda entrega ou faturamento depende de Purchase Order emitida e aceita previamente. Elimina compras à margem de Procurement.',
    stages: 'Etapas 05 e 06',
  },
  {
    code: '3-Way',
    title: 'Conciliação 3-Way',
    description:
      'Validação tripartite obrigatória entre Purchase Order, Aceite de Recebimento e NF-e com tolerância máxima de ±1% em preço e 0% em quantidade.',
    stages: 'Etapa 07',
  },
  {
    code: 'Dual',
    title: 'Duplo Controle Bancário',
    description:
      'Lotes de pagamento no vencimento do Net negociado exigem dupla assinatura eletrônica e quarentena de 48h para alteração bancária.',
    stages: 'Etapa 08',
  },
];

export const RACI_LEGEND: Record<RaciRole, { label: string; description: string }> = {
  R: { label: 'Responsável', description: 'Executa a atividade operacional' },
  A: { label: 'Aprovador', description: 'Responde pela decisão e governança final' },
  C: { label: 'Consultado', description: 'Fornece parecer técnico ou validação prévia' },
  I: { label: 'Informado', description: 'Recebe atualizações de status e registro' },
};
