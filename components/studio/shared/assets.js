/**
 * Verified static asset paths under public/assets (with /NeuralBI basePath).
 */
export const BRAND_ASSETS = {
  logoFull: '/NeuralBI/assets/Neuralbi logo.svg',
  logoMark: '/NeuralBI/assets/Neuralbi logo solo.svg',
};

export const PRODUCT_ASSETS = {
  powerBi: {
    id: 'powerBi',
    modalKey: 'power-bi',
    anchor: 'powerBi',
    icon: '/NeuralBI/assets/New_Power_BI_Logo.svg',
    color: '#f2c811',
    docsUrl: 'https://learn.microsoft.com/en-us/power-bi/',
  },
  powerApps: {
    id: 'powerApps',
    modalKey: 'power-apps',
    anchor: 'powerApps',
    icon: '/NeuralBI/assets/Powerapps-logo.svg.svg',
    color: '#e7a2cd',
    docsUrl: 'https://learn.microsoft.com/en-us/power-apps/',
  },
  powerAutomate: {
    id: 'powerAutomate',
    modalKey: 'power-automate',
    anchor: 'powerAutomate',
    icon: '/NeuralBI/assets/Power Automate logo.svg',
    color: '#9bc5ec',
    docsUrl: 'https://learn.microsoft.com/en-us/power-automate/',
  },
  copilotStudio: {
    id: 'copilotStudio',
    modalKey: 'copilot-studio',
    anchor: 'copilotStudio',
    icon: '/NeuralBI/assets/Copilot Studio.svg',
    color: '#a2d8c1',
    docsUrl: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/',
  },
};

export const PRODUCT_LIST = [
  PRODUCT_ASSETS.powerBi,
  PRODUCT_ASSETS.powerApps,
  PRODUCT_ASSETS.powerAutomate,
  PRODUCT_ASSETS.copilotStudio,
];

export const INTEGRATION_ASSETS = [
  {
    id: 'sap',
    name: 'SAP ERP',
    logo: '/NeuralBI/assets/integrations/sap.svg',
    wordmark: true,
    width: 58,
    height: 26,
    protocol: 'OData / RFC Gateway',
    target: 'OneLake · Direct Lake',
    es: 'Sincronización de órdenes de compra, facturas e inventarios sin copias intermedias.',
    en: 'Purchase order, invoice, and inventory sync with zero manual exports.',
  },
  {
    id: 'salesforce',
    name: 'Salesforce CRM',
    logo: '/NeuralBI/assets/integrations/salesforce.svg',
    wordmark: false,
    width: 28,
    height: 20,
    protocol: 'REST / Bulk API 2.0',
    target: 'Dataverse + Fabric',
    es: 'Oportunidades, cuentas y forecast unificados con finanzas y operaciones.',
    en: 'Opportunities, accounts, and forecasts unified with finance and operations.',
  },
  {
    id: 'azure',
    name: 'Azure SQL Database',
    logo: '/NeuralBI/assets/integrations/azure.svg',
    wordmark: false,
    width: 24,
    height: 24,
    protocol: 'Private Endpoint · Mirroring',
    target: 'Microsoft Fabric',
    es: 'Replicación continua dentro de su red privada con seguridad a nivel de fila.',
    en: 'Continuous mirroring inside your private network with row-level security.',
  },
  {
    id: 'oracle',
    name: 'Oracle Database',
    logo: '/NeuralBI/assets/integrations/oracle.svg',
    wordmark: true,
    width: 96,
    height: 14,
    protocol: 'On-Premises Data Gateway',
    target: 'OneLake + Power Automate',
    es: 'Lectura incremental de bases legadas y conciliación automática sin migrar el núcleo.',
    en: 'Incremental reads from legacy databases and automated reconciliation without core rewrites.',
  },
  {
    id: 'hubspot',
    name: 'HubSpot CRM',
    logo: '/NeuralBI/assets/integrations/hubspot.svg',
    wordmark: false,
    width: 22,
    height: 22,
    protocol: 'Webhooks + REST',
    target: 'Dataverse + Copilot Studio',
    es: 'Activación de flujos comerciales y enriquecimiento de clientes en tiempo real.',
    en: 'Commercial workflow triggers and real-time customer enrichment.',
  },
  {
    id: 'fabric',
    name: 'Microsoft Fabric',
    logo: '/NeuralBI/assets/integrations/fabric.svg',
    wordmark: false,
    width: 24,
    height: 24,
    protocol: 'OneLake · Delta Parquet',
    target: 'Tenant Microsoft',
    es: 'Capa semántica única donde operan Power BI, Power Apps y Copilot Studio.',
    en: 'Single semantic layer powering Power BI, Power Apps, and Copilot Studio.',
  },
];

export const MICROSOFT_DOCS = {
  powerBi: [
    { key: 'powerBiDocs', href: 'https://learn.microsoft.com/en-us/power-bi/' },
    { key: 'directLake', href: 'https://learn.microsoft.com/en-us/fabric/get-started/direct-lake-overview' },
    { key: 'enterpriseData', href: 'https://learn.microsoft.com/en-us/power-bi/guidance/' },
  ],
  powerApps: [
    { key: 'powerAppsDocs', href: 'https://learn.microsoft.com/en-us/power-apps/' },
    { key: 'pcfReact', href: 'https://learn.microsoft.com/en-us/power-apps/developer/component-framework/overview' },
    { key: 'modelDriven', href: 'https://learn.microsoft.com/en-us/power-apps/maker/' },
  ],
  powerAutomate: [
    { key: 'powerAutomateDocs', href: 'https://learn.microsoft.com/en-us/power-automate/' },
    { key: 'headlessRpa', href: 'https://learn.microsoft.com/en-us/power-automate/desktop-flows/introduction' },
    { key: 'cloudFlows', href: 'https://learn.microsoft.com/en-us/power-automate/guidance/' },
  ],
  copilotStudio: [
    { key: 'copilotDocs', href: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/' },
    { key: 'genAi', href: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/nlu-gpt-overview' },
    { key: 'actionPlugins', href: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-plugin-actions' },
  ],
};
