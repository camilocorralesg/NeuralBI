// What the section of the blueprint says: what the visitor gets first. That it takes 5 business days, that its scope is fixed, that it says what
// slows the platform down, and that there is a mutual NDA, are in `lib/translations.*`. What is on the sheets is an example, and says so.
export const BLUEPRINT = {
  es: {
    title: 'En 5 días hábiles tiene su blueprint',
    lead: 'Un documento que dice cómo está su plataforma de datos, qué la frena y qué construir.',
    nda: 'Firmamos un NDA mutuo antes de ver sus datos.',
    list: 'Las hojas del blueprint',
    sample: 'Documento de ejemplo',
    paper: 'Blueprint técnico',
    of: (page) => `Hoja ${page} de 4`,
    pages: [
      { name: 'Su plataforma, hoy', says: 'Qué sistemas tiene y cómo se conectan.' },
      { name: 'Qué la frena', says: 'Los cuellos de botella, por gravedad.' },
      { name: 'Qué construir', says: 'La arquitectura en Microsoft, pieza por pieza.' },
      { name: 'Alcance e hitos', says: 'Qué incluye, qué no, y cuándo llega.' },
    ],
    today: { systems: ['ERP', 'CRM', 'Excel'], middle: ['Carga de noche', 'Copiar y pegar'], reports: ['Ventas', 'Caja', 'Inventario'], head: ['Sistema', 'Se actualiza'], rows: [['ERP', 'Cada noche'], ['CRM', 'Cada hora'], ['Excel', 'A mano']] },
    slows: { head: ['Qué pasa', 'Efecto'], levels: ['Alto', 'Medio', 'Bajo'], rows: [['Alguien une las ventas a mano', 'El reporte llega tarde los lunes.', 0], ['El inventario se copia dos veces', 'Hay dos cifras para lo mismo.', 0], ['El reporte lee todo cada vez', 'Tarda en abrir.', 1], ['Si la carga falla, nadie lo sabe', 'Se decide con datos de ayer.', 1], ['Los permisos se dan uno por uno', 'Cada ingreso toma un trámite.', 2]] },
    build: { systems: 'Sus sistemas', fabric: ['Microsoft Fabric', 'Una sola copia de los datos'], model: ['Modelo semántico', 'Cada cifra, definida una vez'], makes: ['Reportes', 'Aplicaciones', 'Flujos', 'Agentes'], guard: 'Todo dentro de su tenant de Microsoft' },
    plan: { weeks: 'Semanas', rows: [['Auditoría', 0, 1], ['Datos y modelo', 1, 4], ['Reportes y aplicación', 3, 7], ['Despliegue', 6, 8]], marks: ['Blueprint', 'Primer reporte', 'En producción'], inside: ['Incluye', ['Tres fuentes de datos', 'Dos reportes y una aplicación', 'Capacitación de su equipo']], outside: ['No incluye', ['Migrar el ERP', 'Licencias de Microsoft']] },
  },
  en: {
    title: 'In 5 business days you have your blueprint',
    lead: 'A document that says how your data platform is, what slows it down and what to build.',
    nda: 'We sign a mutual NDA before we see your data.',
    list: 'The sheets of the blueprint',
    sample: 'Sample document',
    paper: 'Technical blueprint',
    of: (page) => `Sheet ${page} of 4`,
    pages: [
      { name: 'Your platform today', says: 'Which systems you have and how they connect.' },
      { name: 'What slows it down', says: 'The bottlenecks, the worst first.' },
      { name: 'What to build', says: 'The architecture on Microsoft, piece by piece.' },
      { name: 'Scope and milestones', says: 'What is included, what is not, and when.' },
    ],
    today: { systems: ['ERP', 'CRM', 'Excel'], middle: ['Nightly load', 'Copy and paste'], reports: ['Sales', 'Cash', 'Inventory'], head: ['System', 'Updates'], rows: [['ERP', 'Every night'], ['CRM', 'Every hour'], ['Excel', 'By hand']] },
    slows: { head: ['What happens', 'Effect'], levels: ['High', 'Medium', 'Low'], rows: [['Someone joins the sales by hand', 'The report is late on Mondays.', 0], ['Inventory is copied twice', 'There are two figures for one thing.', 0], ['The report reads everything each time', 'It is slow to open.', 1], ['If the load fails, nobody knows', 'People decide on yesterday’s data.', 1], ['Access is granted one by one', 'Each new person takes paperwork.', 2]] },
    build: { systems: 'Your systems', fabric: ['Microsoft Fabric', 'A single copy of the data'], model: ['Semantic model', 'Each figure, defined once'], makes: ['Reports', 'Apps', 'Flows', 'Agents'], guard: 'All of it inside your Microsoft tenant' },
    plan: { weeks: 'Weeks', rows: [['Audit', 0, 1], ['Data and model', 1, 4], ['Reports and app', 3, 7], ['Deployment', 6, 8]], marks: ['Blueprint', 'First report', 'In production'], inside: ['Included', ['Three data sources', 'Two reports and an app', 'Training for your team']], outside: ['Not included', ['Moving the ERP', 'Microsoft licences']] },
  },
};
