/**
 * Verified sample operational datasets for Prototype 1 («Foco»).
 * All sample numbers reconcile mathematically and are explicitly marked as samples.
 */

export const FOCO_INVOICE = {
  id: 'FE-4821',
  supplier: 'Andina Empaques S.A.S.',
  contractId: 'CT-2026-09',
  subtotal: 14200,
  taxRate: 0.19,
  tax: 2698,
  total: 16898,
  contractTotal: 15478,
  variance: 1420,
  stepsMs: [240, 310, 410, 220],
  totalMs: 1180,
};

export const FOCO_MILESTONES = [
  {
    week: 1,
    angleDeg: -116,
    es: { tag: 'Día 5', title: 'Blueprint técnico cerrado', detail: 'Arquitectura, modelo semántico y NDA mutuo firmados.' },
    en: { tag: 'Day 5', title: 'Fixed-scope blueprint', detail: 'Architecture, semantic model, and mutual NDA signed.' },
  },
  {
    week: 2,
    angleDeg: -95,
    es: { tag: 'Sem 2', title: 'Capa Direct Lake en Fabric', detail: 'Conexión privada a ERP y modelo semántico validado.' },
    en: { tag: 'Wk 2', title: 'Fabric Direct Lake layer', detail: 'Private ERP connection and validated semantic model.' },
  },
  {
    week: 4,
    angleDeg: -53,
    es: { tag: 'Sem 4', title: 'Power Apps + React PCF', detail: 'Componentes pro-code probados con usuarios reales.' },
    en: { tag: 'Wk 4', title: 'Power Apps + React PCF', detail: 'Pro-code components tested with real operators.' },
  },
  {
    week: 6,
    angleDeg: -12,
    es: { tag: 'Sem 6', title: 'Producción en su tenant', detail: 'Agentes Copilot activos, gobierno DLP y adopción inmediata.' },
    en: { tag: 'Wk 6', title: 'Live inside your tenant', detail: 'Copilot agents live, DLP governance, day-one adoption.' },
  },
];

export const FOCO_SOURCES = [
  { label: 'SAP ERP', angle: -152 },
  { label: 'Azure SQL', angle: -96 },
  { label: 'Salesforce', angle: -38 },
  { label: 'Oracle DB', angle: 26 },
  { label: 'HubSpot', angle: 92 },
  { label: 'OneLake', angle: 148 },
];

export const FOCO_COPY = {
  es: {
    skip: 'Ir al contenido principal',
    pause: 'Pausar',
    resume: 'Reanudar',
    canvasAria: 'Instrumento óptico con 72 filamentos de datos convergiendo en el tenant de Microsoft',
    coreLabel: 'Tenant Microsoft',
    coreSub: '0 bytes externos',
    scrollPrompt: 'Por qué NeuralBI',
    whyAria: 'Razones para elegir NeuralBI',
    sampleTag: 'Ejemplo interactivo',
    reasonsMeta: [
      'Perímetro Zero-Trust · 0 bytes hacia LLMs públicos',
      '2 a 8 semanas frente a 13 semanas de consultoría clásica',
      '1 acción adaptada al rol frente a 14 campos heredados',
    ],
    agent: {
      badge: 'Ejemplo · Perímetro del tenant',
      blockedLabel: 'LLM público bloqueado',
      blockedSub: '0 bytes externos',
      summary: 'FE-4821 ($16,898) frente a CT-2026-09 ($15,478) · Diferencia +$1,420 retenida en Teams.',
      steps: [
        'SharePoint: lectura de FE-4821 ($14,200 + $2,698 IVA)',
        'Dataverse: cruce con contrato CT-2026-09 ($15,478)',
        'Política DLP: salida a LLM público bloqueada',
        'Teams: retención de +$1,420 enviada a Finanzas',
      ],
    },
    speed: {
      badge: 'Ejemplo · Cronógrafo de 13 semanas',
      traditional: 'vs. 13 sem. tradicional',
      neural: 'NeuralBI: 2–8 sem. en producción',
      centerNum: '2–8',
      centerUnit: 'semanas',
      markers: ['S1', 'S6', 'S13'],
    },
    adoption: {
      badge: 'Ejemplo · Orden operativa OT-904',
      legacyNote: 'Antes: 14 campos ERP y manual de 18 páginas',
      orderTitle: 'OT-904 · Línea de Empaque 2',
      orderDetail: 'Rodamiento SKF-6205 · Stock verificado (18 u.)',
      approveBtn: 'Aprobar orden en planta',
      approvedBtn: 'Sincronizada en Dataverse · 42 ms',
      resetBtn: 'Restablecer',
      statLeft: '14 campos ERP → 1 acción en planta',
      statRight: 'Adopción inmediata · 0 capacitación',
    },
    nextCta: {
      heading: 'Blueprint técnico en 5 días hábiles.',
      body: 'Con NDA mutuo firmado antes de revisar sus datos.',
      action: 'Agendar Llamada',
    },
  },
  en: {
    skip: 'Skip to main content',
    pause: 'Pause',
    resume: 'Resume',
    canvasAria: 'Calibrated optical instrument converging 72 enterprise data filaments inside your Microsoft tenant',
    coreLabel: 'Microsoft Tenant',
    coreSub: '0 external bytes',
    scrollPrompt: 'Why NeuralBI',
    whyAria: 'Reasons to choose NeuralBI',
    sampleTag: 'Interactive sample',
    reasonsMeta: [
      'Zero-Trust boundary · 0 bytes sent to public LLMs',
      '2 to 8 weeks vs. a 13-week traditional quarter',
      '1 role-fitted action vs. 14 legacy ERP fields',
    ],
    agent: {
      badge: 'Sample · Tenant perimeter',
      blockedLabel: 'Public LLM blocked',
      blockedSub: '0 external bytes',
      summary: 'FE-4821 ($16,898) vs. CT-2026-09 ($15,478) · +$1,420 variance held in Teams.',
      steps: [
        'SharePoint: parsed FE-4821 ($14,200 + $2,698 tax)',
        'Dataverse: matched contract CT-2026-09 ($15,478)',
        'DLP policy: public LLM egress blocked at boundary',
        'Teams: +$1,420 variance routed to Finance',
      ],
    },
    speed: {
      badge: 'Sample · 13-week orbital chronograph',
      traditional: 'vs. 13 wks traditional',
      neural: 'NeuralBI: 2–8 wks to production',
      centerNum: '2–8',
      centerUnit: 'weeks',
      markers: ['W1', 'W6', 'W13'],
    },
    adoption: {
      badge: 'Sample · Plant work order OT-904',
      legacyNote: 'Before: 14 ERP fields and an 18-page manual',
      orderTitle: 'OT-904 · Packaging Line 2',
      orderDetail: 'SKF-6205 Bearing · Verified stock (18 units)',
      approveBtn: 'Approve floor work order',
      approvedBtn: 'Synced to Dataverse · 42 ms',
      resetBtn: 'Reset',
      statLeft: '14 ERP fields → 1 floor action',
      statRight: 'Day-one adoption · 0 training friction',
    },
    nextCta: {
      heading: 'Technical blueprint in 5 business days.',
      body: 'Mutual NDA signed before we inspect any data.',
      action: 'Book a Call',
    },
  },
};
