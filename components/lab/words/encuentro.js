/** What its opening says. The action is the site's own (`t.hero.cta`), so it reads the same everywhere. */
export const OPENING = {
  es: {
    title: ['Inteligencia artificial', 'al alcance de su equipo.'],
    lead: 'Agentes, apps y reportes en Microsoft que le quitan trabajo manual a su gente.',
    products: 'Con qué trabajamos',
    drawing: 'La mano de un robot y la de una persona, hechas de puntos, se acercan al símbolo de NeuralBI.',
  },
  en: {
    title: ['Artificial intelligence', 'within your team’s reach.'],
    lead: 'Agents, apps and reports on Microsoft that take manual work off your people’s hands.',
    products: 'What we work with',
    drawing: 'A robot’s hand and a person’s, made of dots, reach for the NeuralBI symbol.',
  },
};

/** The same in each phase (`t.methodology.phases`): what lights up while the hands do it. */
export const PHASE_WORDS = {
  es: {
    audit: ['Analizamos su infraestructura de datos actual', 'aislamos cuellos de botella', 'hoja de ruta técnica'],
    build: ['capas semánticas', 'Power Apps intuitivas', 'automatizaciones resilientes'],
    launch: ['Desplegamos en producción', 'capacitamos a sus equipos de forma práctica', 'activamos copilotos de IA con límites estrictos'],
  },
  en: {
    audit: ['analyze your existing data estate', 'isolate performance bottlenecks', 'technical blueprint'],
    build: ['Fabric semantic layers', 'intuitive Power Apps', 'resilient background automations'],
    launch: ['deploy to production', 'train your team hands-on', 'activate AI copilots with strict tenant boundaries'],
  },
};

/** What the picture of each phase shows, for who cannot see it. */
export const PHASE_PICTURES = {
  es: {
    audit: 'El símbolo de NeuralBI, acostado como un plano. El dedo del robot toca sus cinco piezas, una por una, y cada una responde con luz.',
    build: 'El robot pone en pie las piezas de otro símbolo igual, una por una. La última sigue entre sus dedos.',
    launch: 'La mano de una persona levanta el tercer símbolo de una sola vez. Queda de pie sobre su base, encendido.',
  },
  en: {
    audit: 'The NeuralBI symbol, lying down as a plan. The robot’s finger touches its five pieces, one by one, and each one answers with light.',
    build: 'The robot stands up the pieces of another symbol just like it, one by one. The last one is still in its fingers.',
    launch: 'A person’s hand stands the third symbol up all at once. It stays on its base, lit.',
  },
};

/** What the picture writes beside a reason, only where the drawing needs it. The reasons are the site's (`t.manifesto`). */
export const NOTES = {
  es: { data: 'Sus bases internas', done: 'En producción: de 2 a 8 semanas', quarter: 'Un trimestre: 13 semanas' },
  en: { data: 'Your internal databases', done: 'In production: 2 to 8 weeks', quarter: 'A quarter: 13 weeks' },
};

/**
 * What there is in each field of «Cuatro campos»: the four characteristics of its product, in the order its scenes have
 * (`services/fields/scenes`), and what each one means in one sentence. The names are Microsoft's or the ones the trade uses.
 */
export const FIELD_WORDS = {
  es: {
    powerBi: [
      ['Modelo semántico', 'Cada cifra se define una sola vez y todos los reportes usan la misma.'],
      ['Direct Lake', 'El reporte lee los datos donde están, sin hacer copias.'],
      ['Seguridad por fila', 'Cada persona ve solo lo que le corresponde.'],
      ['Narrativa con IA', 'El reporte explica por qué cambió la tendencia, en palabras.'],
    ],
    powerApps: [
      ['Canvas y model-driven', 'Pantallas a su medida, con las reglas de su negocio detrás.'],
      ['Componentes React', 'Donde el low-code se queda corto, hacemos la pieza a la medida.'],
      ['Dataverse y APIs', 'Una sola base, conectada a los sistemas que ya usa.'],
      ['Sin conexión', 'La app sigue trabajando sin señal y se pone al día al volver.'],
    ],
    powerAutomate: [
      ['Flujos en la nube', 'Un evento pone en marcha varias tareas a la vez.'],
      ['RPA', 'Un robot usa sus sistemas antiguos como lo haría una persona.'],
      ['Minería de procesos', 'Encuentra dónde se atasca el trabajo.'],
      ['Reintentos', 'Si algo falla, el flujo vuelve a intentarlo solo.'],
    ],
    copilotStudio: [
      ['Respuestas con fuente', 'Cada respuesta sale de sus documentos y dice de cuál.'],
      ['Acciones', 'El agente no solo responde: también hace la tarea.'],
      ['Orquestación de agentes', 'Un coordinador reparte el trabajo entre agentes especializados.'],
      ['Límites', 'Lo que no está autorizado no pasa.'],
    ],
  },
  en: {
    powerBi: [
      ['Semantic model', 'Each figure is defined once, and every report uses the same one.'],
      ['Direct Lake', 'The report reads the data where it is, without making copies.'],
      ['Row-level security', 'Each person sees only what is theirs to see.'],
      ['AI narrative', 'The report explains why the trend changed, in words.'],
    ],
    powerApps: [
      ['Canvas and model-driven', 'Screens made to measure, with your business rules behind them.'],
      ['React components', 'Where low-code falls short, we build the piece to measure.'],
      ['Dataverse and APIs', 'One database, connected to the systems you already use.'],
      ['Offline', 'The app keeps working without a signal and catches up when it is back.'],
    ],
    powerAutomate: [
      ['Cloud flows', 'One event sets several tasks going at once.'],
      ['RPA', 'A robot uses your older systems the way a person would.'],
      ['Process mining', 'It finds where the work gets stuck.'],
      ['Retries', 'If something fails, the flow tries again by itself.'],
    ],
    copilotStudio: [
      ['Answers with a source', 'Each answer comes from your documents and says which one.'],
      ['Actions', 'The agent does more than answer: it also does the task.'],
      ['Agent orchestration', 'A coordinator shares out the work among specialised agents.'],
      ['Limits', 'What is not authorised does not get through.'],
    ],
  },
};

/** What goes under the title of the four fields: one line, on any screen. The home keeps its own, that is longer. */
export const FIELDS_LEAD = { es: 'Cuatro productos, a su medida.', en: 'Four products, made to measure.' };

/**
 * The integrations with one colour at a time: what each thing that is made does, in a line, and what is read in the three drawings. They tell
 * how it works, with nobody's figures, and in the order of the systems: `boards` is the report of each one, `apps` its app and `flows` its agent. The
 * last two words of an app and of an agent are its button, before and after somebody presses it.
 */
export const CALM_WORDS = {
  es: {
    does: [
      ['Qué se agota primero', 'El conteo, desde el celular', 'Compara proveedores y arma el pedido'],
      ['Cómo va el cierre', 'El banco contra los libros', 'Encuentra el asiento que no cuadra'],
      ['Dónde se frena el embudo', 'Cada cuenta, en su etapa', 'Decide a quién escribir, y redacta'],
      ['Qué canal trae prospectos', 'El calendario de campañas', 'Prueba tres versiones y deja una'],
      ['Qué tabla pide revisión', 'Los registros, sin escribir a mano', 'Escribe la consulta y corrige su error'],
      ['Del dato crudo al que se usa', 'El catálogo, para compartir datos', 'Reparte la pregunta entre especialistas'],
    ],
    boards: [
      ['Bodega', 'Existencias', 'Punto de pedido', 'Se agota primero', 'Cajas', 'Cinta', 'Etiquetas'],
      ['Resultado', 'Ingresos', 'Costos', 'Gastos', 'Utilidad', 'Cierre', 'Bancos', 'Clientes', 'Nómina'],
      ['Embudo', 'Contacto', 'Propuesta', 'Cierre', 'Meta por zona', 'Norte', 'Centro', 'Sur'],
      ['Prospectos por canal', 'Correo', 'Redes', 'Buscador', 'Mejor hora', 'L', 'M', 'M', 'J', 'V'],
      ['Tabla', 'Registros', 'Movimiento', 'Estado', 'Clientes', 'Pedidos', 'Productos', 'Envíos', 'Al día', 'Revisar'],
      ['Crudo', 'Limpio', 'Listo'],
    ],
    apps: [
      ['Conteo', 'Cajas', 'Cinta', 'Etiquetas', 'Guardar', 'Guardado'],
      ['Banco', 'Libros', 'Nómina', 'Arriendo', 'Comisión', 'Conciliar', 'Conciliado'],
      ['Contacto', 'Propuesta', 'Cierre', 'Tienda', 'Hotel', 'Fábrica', 'Colegio', 'Clínica', 'Guardar', 'Guardado'],
      ['L', 'M', 'M', 'J', 'V', 'Correo', 'Anuncio', 'Evento', 'Programar', 'Programado'],
      ['Clientes', 'Nombre', 'Zona', 'Estado', 'Tienda', 'Hotel', 'Fábrica', 'Norte', 'Centro', 'Sur', 'Elija uno', 'Activo', 'En pausa', 'Cerrado', 'Guardar', 'Guardado'],
      ['Ventas', 'Clientes', 'Productos', 'Envíos', 'Certificada', 'Compartir', 'Compartida'],
    ],
    flows: [
      ['Poca existencia', 'Proveedor A', 'Proveedor B', 'Proveedor C', 'Pedir al proveedor B', 'Aprobar', 'Aprobado'],
      ['Revisa asiento por asiento', 'Corregir su cuenta contable', 'Aprobar', 'Aprobado'],
      ['Hotel', 'Llamar', 'Escribir', 'Esperar', 'Hola. ¿Retomamos la propuesta esta semana?', 'Aprobar', 'Aprobado'],
      ['A', 'B', 'C', 'Enviar la B a toda la lista', 'Aprobar', 'Aprobado'],
      ['¿Quién dejó de comprar?', 'SELECT cliente', 'FROM pedidos', 'FROM pedido', 'Esa tabla no existe', 'Corregida', 'Tienda', 'Hotel', 'Fábrica', 'Aprobar', 'Aprobado'],
      ['¿Por qué bajó el margen?', 'Ventas', 'Costos', 'Envíos', 'Aprobar', 'Aprobado'],
    ],
  },
  en: {
    does: [
      ['What runs out first', 'The count, from a phone', 'Compares suppliers and drafts the order'],
      ['How the close is going', 'The bank against the books', 'Finds the entry that does not add up'],
      ['Where the pipeline stalls', 'Every account, in its stage', 'Decides who to write to, and drafts it'],
      ['Which channel brings leads', 'The campaign calendar', 'Tries three versions and keeps one'],
      ['Which table needs a look', 'Records, with nothing typed by hand', 'Writes the query and fixes its own error'],
      ['From raw data to data you use', 'The catalogue, to share data', 'Splits the question among specialists'],
    ],
    boards: [
      ['Warehouse', 'Stock', 'Reorder point', 'Runs out first', 'Boxes', 'Tape', 'Labels'],
      ['Result', 'Revenue', 'Costs', 'Expenses', 'Profit', 'Close', 'Banks', 'Customers', 'Payroll'],
      ['Pipeline', 'Contact', 'Proposal', 'Closing', 'Goal by area', 'North', 'Centre', 'South'],
      ['Leads by channel', 'Email', 'Social', 'Search', 'Best time', 'M', 'T', 'W', 'T', 'F'],
      ['Table', 'Records', 'Activity', 'Status', 'Customers', 'Orders', 'Products', 'Shipments', 'Current', 'Review'],
      ['Raw', 'Clean', 'Ready'],
    ],
    apps: [
      ['Count', 'Boxes', 'Tape', 'Labels', 'Save', 'Saved'],
      ['Bank', 'Books', 'Payroll', 'Rent', 'Fee', 'Reconcile', 'Reconciled'],
      ['Contact', 'Proposal', 'Closing', 'Shop', 'Hotel', 'Factory', 'School', 'Clinic', 'Save', 'Saved'],
      ['M', 'T', 'W', 'T', 'F', 'Email', 'Ad', 'Event', 'Schedule', 'Scheduled'],
      ['Customers', 'Name', 'Area', 'Status', 'Shop', 'Hotel', 'Factory', 'North', 'Centre', 'South', 'Pick one', 'Active', 'On hold', 'Closed', 'Save', 'Saved'],
      ['Sales', 'Customers', 'Products', 'Shipments', 'Certified', 'Share', 'Shared'],
    ],
    flows: [
      ['Low stock', 'Supplier A', 'Supplier B', 'Supplier C', 'Order from supplier B', 'Approve', 'Approved'],
      ['Checks entry by entry', 'Correct its ledger account', 'Approve', 'Approved'],
      ['Hotel', 'Call', 'Write', 'Wait', 'Hi. Shall we pick the proposal up again this week?', 'Approve', 'Approved'],
      ['A', 'B', 'C', 'Send B to the whole list', 'Approve', 'Approved'],
      ['Who stopped buying?', 'SELECT customer', 'FROM orders', 'FROM order', 'No such table', 'Fixed', 'Shop', 'Hotel', 'Factory', 'Approve', 'Approved'],
      ['Why did the margin fall?', 'Sales', 'Costs', 'Shipments', 'Approve', 'Approved'],
    ],
  },
};

/**
 * The section of the integrations. The title and what goes under it are the ones of the home
 * before this one, that kept them in itself, and what each system brings is the short of what it said there.
 */
export const CHANNEL_WORDS = {
  es: {
    title: 'Integraciones con sus sistemas',
    lead: 'Conectamos SAP, Salesforce, Oracle, Azure SQL, HubSpot y Microsoft Fabric con reportes, aplicaciones de negocio y agentes de IA, dentro de su tenant.',
    systems: [['SAP', 'Inventario, compras y libros'], ['Oracle', 'Libros contables y tablas'], ['Salesforce', 'Embudos, cuentas y contactos'], ['HubSpot', 'Campañas y prospectos'], ['Azure SQL', 'Bases de datos relacionales'], ['Fabric', 'Lakehouses y almacenes']],
    ends: ['Reportes', 'Aplicaciones', 'Agentes de IA'],
  },
  en: {
    title: 'Integrations with your systems',
    lead: 'We connect SAP, Salesforce, Oracle, Azure SQL, HubSpot and Microsoft Fabric to reports, business apps and AI agents, inside your tenant.',
    systems: [['SAP', 'Inventory, purchases and ledgers'], ['Oracle', 'Ledgers and tables'], ['Salesforce', 'Pipelines, accounts and contacts'], ['HubSpot', 'Campaigns and leads'], ['Azure SQL', 'Relational databases'], ['Fabric', 'Lakehouses and warehouses']],
    ends: ['Reports', 'Apps', 'AI agents'],
  },
};
