/**
 * What the industries section says: the industries and what each one is told. The headlines and the lines under them were approved on
 * 2026-12-27. The sentences of each story are in `industries/`; what is read inside the products comes later, with the drawings.
 */
export const SECTOR_WORDS = {
  es: {
    title: 'Soluciones por industria', sample: 'Datos de ejemplo', choose: 'Elija una industria', story: 'La historia, producto por producto',
    sectors: [
      { id: 'logistica', name: 'Logística', headline: 'El inventario está en un sistema y los despachos, en otro.', body: 'Los reunimos, para que usted vea qué viene atrasado y qué se puede agotar.' },
      { id: 'finanzas', name: 'Finanzas', headline: 'La posición de caja de hoy se conoce mañana.', body: 'Conectamos la contabilidad con los movimientos del día, y cada revisión queda registrada para la auditoría.' },
      { id: 'manufactura', name: 'Manufactura', headline: 'La falla se descubre cuando la línea ya paró.', body: 'Con los datos de los sensores, el desgaste se ve antes y el mantenimiento se programa.' },
      { id: 'retail', name: 'Retail', headline: 'La web dice que hay. En la tienda ya no queda.', body: 'Reunimos las cajas, la tienda en línea y el mercadeo, para que todos vean las mismas existencias.' },
    ],
  },
  en: {
    title: 'Solutions by industry', sample: 'Sample data', choose: 'Choose an industry', story: 'The story, product by product',
    sectors: [
      { id: 'logistica', name: 'Logistics', headline: 'Inventory lives in one system and dispatch in another.', body: 'We bring them together, so you can see what is running late and what may run out.' },
      { id: 'finanzas', name: 'Finance', headline: 'Today’s cash position is known tomorrow.', body: 'We connect the ledger to the day’s movements, and every check stays on record for the audit.' },
      { id: 'manufactura', name: 'Manufacturing', headline: 'The fault is found once the line has stopped.', body: 'With sensor data, wear shows up earlier and maintenance can be scheduled.' },
      { id: 'retail', name: 'Retail', headline: 'The website says it’s in stock. The store has none left.', body: 'We bring tills, online store and marketing together, so everyone sees the same stock.' },
    ],
  },
};
