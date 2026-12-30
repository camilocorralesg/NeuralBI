const LEARN = 'https://learn.microsoft.com/en-us/';

/** The columns of the footer: the words are `t.footer.columns` and `t.footer.links`, and the addresses, the ones the footer has always had. */
export const COLUMNS = [
  { id: 'powerBi', links: [['powerBiDocs', `${LEARN}power-bi/`], ['directLake', `${LEARN}fabric/get-started/direct-lake-overview`], ['enterpriseData', `${LEARN}power-bi/guidance/`]] },
  { id: 'powerApps', links: [['powerAppsDocs', `${LEARN}power-apps/`], ['pcfReact', `${LEARN}power-apps/developer/component-framework/overview`], ['modelDriven', `${LEARN}power-apps/maker/`]] },
  { id: 'powerAutomate', links: [['powerAutomateDocs', `${LEARN}power-automate/`], ['headlessRpa', `${LEARN}power-automate/desktop-flows/introduction`], ['cloudFlows', `${LEARN}power-automate/guidance/`]] },
  { id: 'copilotStudio', links: [['copilotDocs', `${LEARN}microsoft-copilot-studio/`], ['genAi', `${LEARN}microsoft-copilot-studio/nlu-gpt-overview`], ['actionPlugins', `${LEARN}microsoft-copilot-studio/advanced-plugin-actions`]] },
  { id: 'legal', links: [['privacyPolicy', '/privacy'], ['termsOfService', '/terms'], ['contactArchitects', 'mailto:automation@aineuralnet.onmicrosoft.com']] },
];
export const LINKEDIN = 'https://www.linkedin.com/company/neuralnet/';
