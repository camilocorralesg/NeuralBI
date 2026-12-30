// The English copy: the language the server renders and every component's fallback, so it ships with the page.
// Spanish is a chunk of its own (lib/translations.es.js), fetched only for a visitor who reads it
// (context/LanguageContext.jsx). Both files share one shape: a key added here is added there.
const en = {
  nav: {
    arsenal: 'Services',
    protocol: 'Process',
    integrations: 'Integrations',
    verticals: 'Industries',
    results: 'Results',
    bookCall: 'Book a Call',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    selectLanguage: 'Select language',
    languages: {
      es: 'Español',
      en: 'English',
    },
  },
  hero: {
    h1Line1: 'Microsoft data & AI consulting',
    h1Line2: 'in production in weeks.',
    sub: 'Data platforms, business apps and AI agents on Power Platform and Microsoft Fabric, built inside your Microsoft tenant.',
    cta: 'Book a Call',
    fact: 'Technical blueprint in 5 business days · Mutual NDA before we see your data',
  },
  stickyCta: {
    badge: 'Live Engineering',
    question: 'Ready to transform data?',
    cta: 'Book a Call',
  },
  manifesto: {
    sectionTitle: 'Why NeuralBI',
    sectionSubtitle: 'Traditional firms deliver reports and months-long projects. We put them in production in weeks and train your team.',
    cards: [
      {
        id: 'ai-native',
        title: 'Agents that act on your data',
        body: 'Copilot Studio grounded in your internal databases, without exposing data to public LLMs.',
      },
      {
        id: 'warp-speed',
        title: 'In production in weeks, not quarters',
        body: 'Power Platform foundations with pro-code React components, built around your operation.',
      },
      {
        id: 'zero-friction',
        title: 'Adoption from day one',
        body: 'Consumer-grade interfaces with zero training friction.',
      },
    ],
  },
  arsenal: {
    sectionTitle: 'Power Platform services',
    sectionSubtitle: 'Four Microsoft products, built to measure: reports, business apps, automations and AI agents.',
    scrollHint: 'Scroll down to slide',
    expandBtn: 'Expand Architecture',
    tools: {
      powerBi: {
        tool: 'Power BI',
        title: 'Reports your teams actually use',
        body: 'Power BI reports that explain why a trend happened, not only what happened, built on clean semantic models.',
        metric: 'Data storytelling',
        specs: ['Beautiful Reports', 'Semantic Modelling', 'AI Storytelling'],
        architecture: 'Data storytelling',
        cta: 'Explore Dashboards 2.0 →',
      },
      powerApps: {
        tool: 'Power Apps',
        title: 'Business apps without low-code limits',
        body: 'Power Apps and its native security, extended with custom React and TypeScript components where standard low-code falls short, fitted to how your team works.',
        metric: 'Canvas & Pro-Code Engineering',
        specs: ['React & PCF Code', 'Model-Driven Flows', 'Enterprise API'],
        architecture: 'Canvas and pro-code apps',
        cta: 'Explore App Stack →',
      },
      powerAutomate: {
        tool: 'Power Automate',
        title: 'Automation and process migration',
        body: 'Flows that run in the background: they sync legacy ERPs, send alerts and replace manual data entry and spreadsheet handoffs.',
        metric: 'Zero Manual Effort',
        specs: ['Legacy Migration', 'Advanced Logic', 'Data Sync'],
        architecture: 'Workflow automation',
        cta: 'Explore Workflows →',
      },
      copilotStudio: {
        tool: 'Copilot Studio',
        title: 'AI agents that do the work',
        body: 'Copilot Studio agents that run tasks, query your internal databases and act on the answer, not Q&A chatbots.',
        metric: 'AI Decisions',
        specs: ['Task Execution', 'Local Analysis', 'Strategic Focus'],
        architecture: 'AI agents',
        cta: 'Explore Agentic AI →',
      },
    },
    modal: {
      close: 'Close',
      expand: 'Expand Architecture',
      exploreTitle: 'Detailed Technical Breakdown',
    },
    modalDetails: {
      'power-bi': {
        badge: 'Semantic Data Storytelling',
        headline: 'The Architecture Behind the Story.',
        subheadline: "Enterprise Power BI fails when it's just a report. We build semantic decision-support models that integrate interactive AI narratives, multimedia insights, and pixel-perfect clarity, ensuring your data experiences are actually used.",
        roiMetric: '100%',
        roiLabel: 'Team Adoption & Zero Excel Chaos',
        capabilities: [
          { label: 'AI Narrative Engine', desc: 'Automated natural language insights explaining trend drivers instantly' },
          { label: 'Persona-Based UX', desc: 'Role-adaptive executive views tailored for CEO, CFO, and Ops leads' },
          { label: 'Direct Lake Speed', desc: 'Zero-copy OneLake Direct Lake engine for sub-second query latency' },
          { label: 'Multimedia BI', desc: 'Immersive reporting experiences with integrated video and interactive loops' },
        ],
        differentiators: [
          'Semantic decision-support models eliminating static dead metrics',
          'Executive-first persona drill-downs with role-based security',
          'Direct Lake lakehouse architecture over Microsoft Fabric',
          'White-label pixel-perfect dashboards team members actually use',
        ],
      },
      'power-apps': {
        badge: 'Canvas and pro-code apps',
        headline: 'Enterprise Apps Without Low-Code Limits.',
        subheadline: 'We eliminate the rigid boundaries of standard low-code. By pairing the speed and native security of Power Apps with custom React and TypeScript components, we engineer high-performance tools tailored to your exact operational workflows.',
        roiMetric: '-70%',
        roiLabel: 'Faster Than Custom Web Dev',
        capabilities: [
          { label: 'Canvas & Model Workflows', desc: 'Pixel-perfect Canvas UIs paired with Dataverse business rules and security roles' },
          { label: 'React & PCF Controls', desc: 'Custom React/TypeScript components compiled to native PCF controls, with zero low-code limits' },
          { label: 'Dataverse & API Engine', desc: 'Relational Dataverse schemas integrated with enterprise APIs and row-level security' },
          { label: 'Tailored UI/UX', desc: 'Enterprise-grade user experiences designed to ensure 100% operational uptake' },
        ],
        differentiators: [
          'Custom React & PCF components eliminating low-code UX limits',
          'Dataverse & enterprise API connectors for real-time data sync',
          'Automated ALM pipelines layering solutions from Dev → UAT → Prod',
          'Offline-capable mobile apps with background sync and conflict resolution',
        ],
      },
      'power-automate': {
        badge: 'Process Neural Mesh',
        headline: 'Self-Healing Autonomous Workflows',
        subheadline: 'We do not chain actions. We engineer resilient process architectures. Our flows handle thousands of concurrent transactions with automated retry logic, dead-letter queues, and real-time observability that catches failures before users notice.',
        roiMetric: '99.9%',
        roiLabel: 'Transaction Success Rate',
        capabilities: [
          { label: 'Cloud Flows', desc: 'Event-driven flows with parallel branching, scoping, and custom error handling' },
          { label: 'Desktop RPA', desc: 'Headless bot pools automating legacy systems: SAP, AS400, mainframe screen scraping' },
          { label: 'Custom Connectors', desc: 'OpenAPI-spec connectors bridging proprietary REST/GraphQL/SOAP endpoints' },
          { label: 'Process Mining', desc: 'AI-powered bottleneck discovery analyzing millions of event logs automatically' },
        ],
        differentiators: [
          'Exponential retry with jitter preventing cascading API failures',
          'Dead-letter queues capturing and auto-reprocessing failed transactions',
          'Concurrency throttling processing 10,000+ daily events without drops',
          'PagerDuty + Teams alerting with SLA breach prediction',
        ],
      },
      'copilot-studio': {
        badge: 'Agent framework',
        headline: 'Enterprise AI That Acts, Not Just Answers',
        subheadline: 'We build AI agents that do not hallucinate. Every response is grounded in your enterprise data (SharePoint, Dataverse, SQL), with multi-step reasoning chains, plugin actions, and strict security boundaries that make autonomous decisions safely.',
        roiMetric: '10x',
        roiLabel: 'Faster Knowledge Resolution',
        capabilities: [
          { label: 'Grounded RAG', desc: 'Retrieval-augmented generation pulling verified answers from internal knowledge bases' },
          { label: 'Plugin Actions', desc: 'Agents that trigger Power Automate flows, update Dataverse records, and send emails autonomously' },
          { label: 'Multi-Agent', desc: 'Specialized agent orchestration: each agent handles a domain and a coordinator routes intent' },
          { label: 'Guardrails', desc: 'Content moderation, topic blocking, and response validation preventing off-topic drift' },
        ],
        differentiators: [
          'Zero-hallucination architecture with citation-backed responses',
          'Dynamic knowledge ingestion from SharePoint, Dataverse, and custom APIs',
          'Conversation analytics dashboard tracking resolution rates and CSAT',
          'Enterprise SSO with conditional access and DLP policy enforcement',
        ],
      },
    },
  },
  methodology: {
    sectionTitle: 'How we deliver, in three phases',
    sectionSubtitle: 'From 2 weeks for an automation pilot to 8 for a full data and app platform.',
    phasePrefix: 'Phase',
    indexLabel: 'Protocol phases',
    phases: [
      {
        num: '01',
        title: 'Audit & Blueprint',
        desc: 'We analyze your existing data estate, isolate performance bottlenecks, and deliver a fixed-scope technical blueprint within 5 business days.',
        sceneLabel: 'Audit & Blueprint: isometric architecture',
        sceneDescription: 'An isometric audit table separates into data, connections, and blueprint layers. A magnifying lens inspects the schema, relationships are traced, and the layers align into a completed engineering blueprint.',
      },
      {
        num: '02',
        title: 'Architect & Build',
        desc: 'We model high-performance Fabric semantic layers, build intuitive Power Apps, and engineer resilient background automations.',
        sceneLabel: 'Architect & Build: from data to application',
        sceneDescription: 'An isometric software workshop connects a semantic database, a data filter, and a custom application. Records align, irregular inputs become three structured modules, and those modules assemble the application\'s navigation, form, and data table before activation.',
      },
      {
        num: '03',
        title: 'Deploy & Scale',
        desc: 'We deploy to production, train your team hands-on, and activate AI copilots with strict tenant boundaries. Measurable business impact on Day 1.',
        sceneLabel: 'Deploy & Scale: production, people and copilots',
        sceneDescription: 'An isometric production platform receives an application deployment, connects the team, and activates a cloud copilot. The scene builds progressively: the production base and server assemble first, connections reveal the dashboard, team members join one by one, and the copilot appears last. An additional server tier adds capacity before the completed system holds and gently resets.',
      },
    ],
  },
  verticals: {
    sectionTitle: 'Solutions by industry',
    industries: [
      {
        id: 'supply-chain',
        title: 'Supply Chain & Logistics',
        headlineTitle: 'Autonomous Supply Networks & Predictive Routing.',
        headlineBody: 'Complex supply chains rarely fail from a lack of data. They fail because that data is trapped across disconnected ERPs, legacy terminals, and manual spreadsheets. We engineer unified data architectures and custom web apps that turn reactive logistics into predictive, self-correcting supply networks.',
        cards: [
          {
            title: 'Advanced Analytics & Real-Time Telemetry',
            tag: 'Fabric + Power BI',
            body: 'Multi-country inventory tracking featuring real-time bottleneck prediction, dynamic lead-time analysis, and stockout forecasting built over high-speed Direct Lake layers.',
          },
          {
            title: 'Custom Apps & Field Operations',
            tag: 'Power Apps + React/PCF',
            body: 'Offline-first mobile and warehouse applications built with custom React/PCF components. Enables floor operators and drivers to manage dispatch, scan inventory, and update manifests in real time without paper.',
          },
          {
            title: 'Document Automation',
            tag: 'Power Automate',
            body: 'Headless RPA bots that automate cross-border document ingestion (invoices, customs declarations, bills of lading), integrated with AI-driven discrepancy matching engines.',
          },
          {
            title: 'Autonomous Agents & Fleet Coordination',
            tag: 'Copilot Studio',
            body: 'AI Logistics Co-pilots grounded directly in warehouse databases, capable of rerouting shipments, querying supplier APIs, and updating fleet allocation schedules without manual intervention.',
          },
        ],
      },
      {
        id: 'fintech',
        title: 'Fintech & Banking',
        headlineTitle: 'High-Throughput Liquidity & Automated Compliance.',
        headlineBody: 'Financial platforms require zero-latency data synthesis and strict audit enforcement. We build real-time ledger sync, fraud detection algorithms, and automated regulatory reporting suites.',
        cards: [
          {
            title: 'Real-Time Liquidity Telemetry',
            tag: 'Power BI + Direct Lake',
            body: 'Sub-second financial analytics monitoring cross-border currency flows, treasury reserves, and intra-day risk metrics.',
          },
          {
            title: 'Credit Risk & Loan Approval Portals',
            tag: 'Power Apps + React/PCF',
            body: 'Audit-ready applications for credit risk assessment, commercial loan origination, and deal committee reviews. Combines Microsoft 365 security with tailored React/PCF controls for accelerated, compliant financial approvals.',
          },
          {
            title: 'Automated Compliance Flows',
            tag: 'Power Automate',
            body: 'Event-driven flows enforcing Anti-Money Laundering (AML) checks, automated KYC verification, and instant audit trail logging.',
          },
          {
            title: 'Fraud Detection Copilots',
            tag: 'Copilot Studio',
            body: 'Autonomous AI agents detecting transaction anomalies, generating compliance risk digests, and flagging high-risk transfers.',
          },
        ],
      },
      {
        id: 'manufacturing',
        title: 'Manufacturing 4.0',
        headlineTitle: 'Predictive Maintenance & Smart Factory Intelligence.',
        headlineBody: 'Unplanned downtime costs millions. We convert raw IoT telemetry into predictive machine maintenance schedules, automated shop floor workflows, and real-time OEE dashboards.',
        cards: [
          {
            title: 'IoT Telemetry & OEE Analytics',
            tag: 'Fabric + Power BI',
            body: 'Live sensor data streaming into real-time Overall Equipment Effectiveness (OEE) telemetry, thermal monitoring, and vibration alerts.',
          },
          {
            title: 'Floor Inspector Mobile Apps',
            tag: 'Power Apps + React',
            body: 'Ruggedized mobile interfaces for line operators to record quality control checks, trigger work orders, and inspect parts.',
          },
          {
            title: 'Autonomous Maintenance Flows',
            tag: 'Power Automate',
            body: 'Automated spare parts re-ordering and technician dispatch triggered instantly when sensor thresholds detect wear.',
          },
          {
            title: 'Factory Floor AI Assistant',
            tag: 'Copilot Studio',
            body: 'Voice & chat Copilots providing engineers with instant access to machine repair manuals, schematics, and historical repair logs.',
          },
        ],
      },
      {
        id: 'retail',
        title: 'Retail & E-Commerce',
        headlineTitle: 'Omnichannel Demand Forecasting & Customer Intelligence.',
        headlineBody: 'Modern retail demands real-time inventory visibility and personalized customer journeys. We integrate point-of-sale data, e-commerce platforms, and marketing channels into unified business engines.',
        cards: [
          {
            title: 'Omnichannel Sales Dashboards',
            tag: 'Power BI + Direct Lake',
            body: 'Unified analytics merging online store orders, physical POS transactions, and customer lifetime value (LTV) cohort metrics.',
          },
          {
            title: 'Store Manager Operations Apps',
            tag: 'Power Apps + PCF',
            body: 'Dynamic inventory intake, shift scheduling, and returns authorization apps built to eliminate back-office paperwork.',
          },
          {
            title: 'Automated Restocking Pipelines',
            tag: 'Power Automate',
            body: 'Automatic purchase order creation and supplier notifications triggered as stock levels cross dynamic safety thresholds.',
          },
          {
            title: 'Merchandising Strategy Copilot',
            tag: 'Copilot Studio',
            body: 'AI agent analyzing product affinity clusters, recommending seasonal markdown schedules, and drafting supplier negotiation terms.',
          },
        ],
      },
    ],
  },
  impact: {
    titleLine1: 'Results,',
    titleLine2: 'in numbers',
    subtitle: 'What changes when reports, apps and automations run on one architecture: faster releases, lower reporting costs and data that keeps moving.',
    // Each figure carries what proves it: the instrument draws it once, and `spoken` is what a screen reader hears.
    metrics: {
      speed: {
        value: 7, unit: '×', label: 'Faster deployment cycles vs. traditional development.',
        spoken: '7 times faster deployment cycles than traditional development.',
        bars: ['Traditional', 'NeuralBI'], caption: 'Delivery cycles in the same span of time',
      },
      cost: {
        value: 65, sign: '−', unit: '%', label: 'Operational and manual reporting costs.',
        spoken: '65% lower operational and manual reporting costs.',
        before: 'Before', after: 'After', saved: 'Saved',
      },
      rows: {
        value: 25, unit: 'M+', label: 'Data rows centralized every day.',
        spoken: 'More than 25 million data rows centralized every day.',
        rate: '≈ 290 rows every second, around the clock', hours: '24 h',
      },
    },
    cta: 'Estimate your savings with an architect',
  },
  // A representative scenario, not a named client: no person or company is invented.
  faq: {
    sectionTitle: 'Frequently asked questions',
    sectionSubtitle: 'Power Platform, timelines, security and how we work.',
    answerLabel: 'Answer',
    selectTopic: 'Select a topic:',
    items: [
      {
        q: 'What is Microsoft Power Platform?',
        a: "Microsoft's suite for business software: Power BI for analytics, Power Apps for applications, Power Automate for workflows and Copilot Studio for AI agents, all on the same data and security.",
      },
      {
        q: 'How does NeuralBI differ from traditional IT consultancies?',
        a: 'Traditional firms hand over reports and months-long projects. We build the reports, apps, automations and AI agents inside your Microsoft environment, put them in production in weeks and train your team to run them.',
      },
      {
        q: 'How long does a project take?',
        a: 'From 2 weeks for a focused automation pilot to 8 weeks for a full data and application platform, in three phases: audit, build and deploy.',
      },
      {
        q: 'Is our enterprise data secure with NeuralBI solutions?',
        a: 'Yes. Everything runs inside your own Microsoft tenant, under your security and governance policies, and your data is not shared with public AI models. We sign a mutual NDA before we see any of it.',
      },
    ],
  },
  footerCta: {
    headlinePart1: 'In 5 business days',
    headlinePart2: "*you have your project's blueprint.*",
    subtitle: 'Tell us what you want to solve. The blueprint sets the scope before anything is built, under a mutual NDA.',
    nameLabel: 'Name',
    nameLabelFormatted: '01 / YOUR NAME',
    namePlaceholder: 'e.g. Alex Morgan',
    emailLabel: 'Work Email',
    emailLabelFormatted: '02 / CORPORATE EMAIL',
    emailPlaceholder: 'e.g. alex@company.com',
    messageLabel: 'What do you want to explore?',
    messageLabelFormatted: '03 / ARCHITECTURAL OBJECTIVE',
    messagePlaceholder: 'e.g. Migrating legacy reporting to Power BI Direct Lake or building an autonomous Copilot agent...',
    submitBtn: 'Book a Call',
    submittingBtn: 'Sending…',
    confidentialNote: '100% confidential. Mutual NDA signed before accessing data.',
    errors: {
      nameRequired: 'Please enter your full name.',
      emailRequired: 'Work email address is required.',
      emailInvalid: 'Please enter a valid work email (e.g. name@company.com).',
      messageRequired: 'Please tell us what you would like to explore or optimize.',
      submitFailed: 'Failed to submit inquiry. Please try again.',
      networkError: 'Network error. Please try again later.',
    },
    success: {
      headline: 'Ball is in our court.',
      body: 'We got your message and we’re on it. Someone from the team will review the details and reach out shortly to talk next steps.',
      resetBtn: 'Send another inquiry',
    },
  },
  // The pages of one screen: they come with the page in both languages, so that nobody reads them first in the other.
  thankYou: {
    title: 'We have your request.',
    lead: 'A data architect will review it and write back within 24 business hours.',
    steps: [
      { title: 'We read your case', body: 'Our architects go over what you want to solve and how you use Microsoft today.' },
      { title: 'We write to you', body: 'With notes on your case and times for a call.' },
      { title: 'We present a plan', body: 'An architecture blueprint with clear milestones.' },
    ],
    back: 'Back to the home page',
    sooner: 'Need an answer sooner? Write to',
  },
  notFound: {
    title: 'This page does not exist.',
    lead: 'The address has changed or was mistyped.',
    back: 'Back to the home page',
    services: 'See services',
  },
  footer: {
    brandDesc: 'Microsoft data and AI consulting: Power BI, Power Apps, Power Automate, Copilot Studio and Microsoft Fabric.',
    docTitle: 'Official Documentation',
    links: {
      privacyPolicy: 'Privacy',
      termsOfService: 'Terms',
      contact: 'Contact',
    },
    copyright: '© 2026 NeuralBI',
    trademarks: 'Product names and logos are trademarks of their respective owners.',
  },
  cookieBanner: {
    title: 'Cookie-free analytics',
    text: 'We measure, anonymously, which sections get read so we can improve the site. No advertising, no cross-site tracking. See the',
    privacyLink: 'privacy policy',
    accept: 'Accept',
    decline: 'Decline',
    closeAria: 'Close the cookie notice',
  },
  graphics: {
    ai: {
      title: 'Autonomous reasoning',
      before: 'Enterprise data ingress',
      after: 'Actionable business impact',
      desc: 'Data from two sources converges in an autonomous AI reasoning node and becomes business impact, represented by a dollar symbol.',
      sceneDesc: 'Internal databases and documents ground an AI agent inside the company tenant. The agent reasons, a call toward a public language model is stopped at the tenant boundary, and the agent executes the work instead: an invoice is reconciled, a supplier route is chosen, and business results rise.',
    },
    speed: {
      title: 'Time to value',
      before: 'Traditional delivery · quarters',
      after: 'Accelerated delivery · weeks',
      desc: 'A slow delivery baseline gives way to an accelerating curve. Quarter markers become week markers as the curve reaches deployment.',
      quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
      weeks: ['WK 1', 'WK 2', 'WK 3', 'LIVE'],
    },
    adoption: {
      title: 'Designed for adoption',
      before: 'Scattered components',
      after: 'One intuitive experience',
      desc: 'Four scattered interface modules align into a clear dashboard: an efficiency indicator, a chart, a data table, and a synchronized action.',
      efficiency: 'EFFICIENCY',
      unbound: 'UNBOUND',
      synced: 'SYNCED',
    },
  },
};

export default en;
