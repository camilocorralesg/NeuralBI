/**
 * What is read inside the four products of retail. All of it is an example, and it adds up. They tell one case: a raincoat that sells out when it
 * rains. Wednesday, 3 are left in Chapinero and 8 come from Usaquén (11); Thursday, 36 are ordered (with 18 boots and 40 umbrellas: 94);
 * Saturday they come in 12 boxes and one is missing, with 6 raincoats; Monday, the terms with whoever makes them are written again.
 */
export const RETAIL_PRODUCTS = {
  es: [
    {
      path: ['Reportes', 'Ventas en todos los canales'], fresh: 'Miércoles',
      figures: [['Ventas de hoy, en pesos', '73,6 M', 'con la lluvia', '+18 %'], ['Compras de hoy', '412', 'en la web y en 4 tiendas'], ['Compran en los dos canales', '6.100', '1 de cada 5 clientes'], ['Se puede agotar', '1 producto', 'en Chapinero', '', 'Ninguno', 'llegan 8 mañana']],
      chart: 'Ventas a lo largo del día', unit: 'millones de pesos', sides: [['En línea', '24,8'], ['En tienda', '48,8']], rain: 'Empieza a llover', parts: ['Mañana', 'Tarde', 'Noche'],
      circles: 'Clientes de los últimos 6 meses', groups: [['En línea', '14.100'], ['En tienda', '22.300'], ['En los dos', '6.100']], only: ['8.000', '6.100', '16.200'],
      worth: 'Lo que lleva comprado cada cliente', per: 'miles de pesos', came: 'Llegó en', month: 'mes', months: ['junio', 'julio', 'agosto', 'sept.', 'octubre', 'nov.'], who: ['Todos', 'En los dos'], sum: [['296', 'en 6 meses, en promedio'], ['1,8 veces', 'lo que compra el promedio']],
      shelf: 'La web y la tienda de Chapinero', heads: ['', 'Vendidos', 'Web', 'Tienda'], goods: ['Impermeable M', 'Paraguas', 'Botas 38', 'Buzo', 'Tenis'],
      stock: 'Impermeable M', places: ['Usaquén', 'Chapinero'], ask: ['Hay 50 entre las cuatro tiendas.', 'La web ofrece 11 en Chapinero y quedan 3. ¿Traer 8 de Usaquén?', 'Llegan mañana temprano. Mientras tanto, la web dice 3.'], press: ['Traer 8', 'En camino'], calm: 'Sin avisos',
    },
    {
      me: 'LM',
      takes: {
        title: 'Recibir mercancía', says: 'Orden 9120, Chapinero', box: 'Caja', of: 'de 12', piece: ['Impermeable M', 'Botas 38'], inside: ['6 unidades', '3 pares'], boxes: 'cajas recibidas',
        goods: [['Impermeable M', 'de 36'], ['Botas 38', 'de 18']], waits: ['Faltan por leer', 'Acerque la caja a la cámara'], lost: ['Falta la caja 12', '6 impermeables M'], asked: ['La fábrica ya lo sabe', 'La caja 12 llega el lunes'], press: ['Reclamar', 'Reclamada'], web: 'La web ya muestra las 48 que llegaron.',
      },
      shift: {
        title: 'Turnos', says: 'Sábado, lluvia todo el día', out: ['Camila no puede venir', 'Caja 2, de la tarde al cierre'], people: 'Clientes que se esperan', parts: ['Apertura', 'Tarde', 'Cierre'], posts: ['Caja 1', 'Caja 2', 'Piso'], names: ['Andrés', 'Camila', 'Julián, Rosa'], cover: ['Falta', 'Sofía'],
        can: 'Quién puede', team: [['SR', 'Sofía R.', '3 turnos esta semana', 'Libre'], ['MP', 'Mateo P.', '6 turnos esta semana', 'Extras']], chat: ['¿Cubre la caja 2, de la tarde al cierre?', 'Sí, yo la cubro.', 'Todavía no se le ha escrito.'], press: ['Pedírselo a Sofía', 'Sofía lo cubre'],
      },
      back: {
        title: 'Devolución', says: 'En línea, hace 12 días', item: ['Impermeable M', 'Le quedó pequeño'], price: '189.000', checks: [['Dentro de los 30 días', '12 días'], ['Con su factura', 'W-5821'], ['Sin uso y con etiqueta', 'Revisada']],
        bill: [['Se devuelve a', 'Tarjeta ••4417'], ['Costo para el cliente', '0'], ['Total, en pesos', '189.000']], where: ['Vuelve al estante A12,', 'y la web suma 1 en Chapinero.'], press: ['Autorizar', 'Autorizada'],
      },
    },
    {
      path: ['Flujos', 'Pedidos a proveedores'], fresh: 'Jueves',
      stock: 'Existencias en Chapinero', least: 'Mínimo', coming: 'En camino', goods: ['Impermeable M', 'Impermeable L', 'Paraguas', 'Botas 38', 'Buzo', 'Jean', 'Tenis', 'Camiseta', 'Gorra', 'Medias'],
      rain: 'Lluvia, próximos 7 días', chance: '% de probabilidad', days: ['jue', 'vie', 'sáb', 'dom', 'lun', 'mar', 'mié'], lifts: ['+60 %', 'más ventas de ropa de lluvia'],
      steps: [['Todos los días', 'Antes de abrir'], ['Pronóstico', '+60 % por la lluvia', 'Lee el clima'], ['Bajo el mínimo', '3 de 10 productos', 'Mira 10 productos'], ['Cuánto pedir', '94 unidades', 'Hace la cuenta']],
      list: [['Impermeable M', '36'], ['Botas 38', '18'], ['Paraguas', '40']], units: ['En total', '94'], ask: ['Con lo que hay, alcanza.', 'Viene lluvia y va a faltar. ¿Enviar las dos órdenes?', 'Enviadas a los dos proveedores.'], press: ['Enviar', 'Enviadas'],
      order: 'Orden', draft: 'Borrador', sent: 'Enviada', sure: 'Confirmada', total: 'Total', waits: 'Espera respuesta',
      orders: [
        { number: '9120', to: 'Fábrica de abrigos', lines: [['36', 'Impermeable M', '3.960.000'], ['18', 'Botas 38', '1.620.000']], total: '5.580.000', says: 'Buenos días. Va la orden 9120. La necesitamos el sábado: viene lluvia.', back: 'Recibida. Sale mañana y llega el sábado, en 12 cajas.' },
        { number: '9121', to: 'Fábrica de paraguas', lines: [['40', 'Paraguas', '1.120.000']], total: '1.120.000', says: 'Buenos días. Va la orden 9121, de 40 paraguas para Chapinero.', back: 'Con gusto. Los entregamos mañana.' },
      ],
    },
    {
      path: ['Agentes', 'Agente de compras'], fresh: 'Solo prepara. Firma usted', who: 'Compras, lunes', name: 'Agente de compras',
      asks: '¿Cómo cerramos la temporada de lluvia? ¿Qué juntamos, qué rebajamos y qué le pedimos a la fábrica?',
      looks: [['Lee las compras de 26 semanas', '74.200'], ['Busca qué se lleva junto', '3 grupos'], ['Prueba rebajas por semana', 'margen 39 %'], ['Revisa el acuerdo con la fábrica', '5 cambios']],
      answer: 'Impermeable, paraguas y botas se compran juntos: véndalos como un kit, sin rebaja. Camisetas y sandalias sí se rebajan, por pasos, y pasan de 41 % a 86 % vendido. A la fábrica le pido cinco cambios. El borrador está listo y lo firma usted.',
      sources: ['Ventas', 'Precios', 'Acuerdo'], more: 'Pregunte algo más',
      together: 'Lo que se compra junto', span: '26 semanas', kit: 'Kit de lluvia', of: ['46 de cada 100', '31 de cada 100'], names: ['Impermeable', 'Paraguas', 'Botas', 'Camiseta', 'Sandalias', 'Jean', 'Tenis'],
      cuts: 'Rebajas, semana a semana', left: 'Por vender', weeks: [['9', 'nov.'], ['16', ''], ['23', ''], ['30', ''], ['7', 'dic.'], ['14', '']], lines: [['Camisetas', '240'], ['Sandalias', '115'], ['Impermeable', '400']], full: 'Precio completo', sign: ' %', ends: [['Vendido', '41 %', '86 %'], ['Margen', '44 %', '39 %'], ['Mínimo', '38 %']],
      deal: 'Acuerdo con la fábrica', state: ['Vigente', 'Borrador', 'Falta la fábrica'], page: ['Acuerdo de compra', 'Fábrica de abrigos', '9 de noviembre'],
      terms: [['Cantidad', ['', '250', '400', ' impermeables este año.']], ['Precio', ['', '110.000', '104.000', ' pesos por unidad.']], ['Si falta una caja', ['Se repone en ', '10', '2', ' días.']], ['Lo que no se venda', ['', 'No se devuelve.', 'Se devuelve hasta el 20 %.', '']], ['Pago', ['A ', '30', '60', ' días de cada entrega.']]],
      signs: ['Por la tienda', 'Por la fábrica'], pending: 'Pendiente', press: ['Firmar', 'Firmado'],
    },
  ],
  en: [
    {
      path: ['Reports', 'Sales in every channel'], fresh: 'Wednesday',
      figures: [['Sales today, in pesos', '73.6 M', 'with the rain', '+18%'], ['Purchases today', '412', 'online and in 4 stores'], ['Buy in both channels', '6,100', '1 in 5 customers'], ['May run out', '1 product', 'in Chapinero', '', 'None', '8 arrive tomorrow']],
      chart: 'Sales through the day', unit: 'millions of pesos', sides: [['Online', '24.8'], ['In store', '48.8']], rain: 'It starts to rain', parts: ['Morning', 'Afternoon', 'Evening'],
      circles: 'Customers in the last 6 months', groups: [['Online', '14,100'], ['In store', '22,300'], ['In both', '6,100']], only: ['8,000', '6,100', '16,200'],
      worth: 'What each customer has bought', per: 'thousands of pesos', came: 'Came in', month: 'month', months: ['June', 'July', 'August', 'Sept.', 'October', 'Nov.'], who: ['Everyone', 'In both'], sum: [['296', 'in 6 months, on average'], ['1.8 times', 'what the average buys']],
      shelf: 'The website and the Chapinero store', heads: ['', 'Sold', 'Web', 'Store'], goods: ['Raincoat M', 'Umbrella', 'Boots 38', 'Sweater', 'Sneakers'],
      stock: 'Raincoat M', places: ['Usaquén', 'Chapinero'], ask: ['There are 50 across the four stores.', 'The website offers 11 in Chapinero and 3 are left. Bring 8 from Usaquén?', 'They arrive early tomorrow. Until then, the website says 3.'], press: ['Bring 8', 'On the way'], calm: 'No alerts',
    },
    {
      me: 'LM',
      takes: {
        title: 'Receive stock', says: 'Order 9120, Chapinero', box: 'Box', of: 'of 12', piece: ['Raincoat M', 'Boots 38'], inside: ['6 units', '3 pairs'], boxes: 'boxes received',
        goods: [['Raincoat M', 'of 36'], ['Boots 38', 'of 18']], waits: ['Still to be read', 'Hold it up to the camera'], lost: ['Box 12 is missing', '6 raincoats M'], asked: ['The factory knows', 'Box 12 arrives on Monday'], press: ['Claim it', 'Claimed'], web: 'The website already shows the 48 that came.',
      },
      shift: {
        title: 'Shifts', says: 'Saturday, rain all day', out: ['Camila cannot come', 'Till 2, late afternoon to close'], people: 'Customers expected', parts: ['Opening', 'Afternoon', 'Close'], posts: ['Till 1', 'Till 2', 'Floor'], names: ['Andrés', 'Camila', 'Julián, Rosa'], cover: ['Empty', 'Sofía'],
        can: 'Who can do it', team: [['SR', 'Sofía R.', '3 shifts this week', 'Free'], ['MP', 'Mateo P.', '6 shifts this week', 'Overtime']], chat: ['Can you cover till 2 until close?', 'Yes, I can do it.', 'She has not been asked yet.'], press: ['Ask Sofía', 'Sofía will do it'],
      },
      back: {
        title: 'Return', says: 'Bought online 12 days ago', item: ['Raincoat M', 'Too small'], price: '189,000', checks: [['Within 30 days', '12 days'], ['With its invoice', 'W-5821'], ['Not worn, label on', 'Checked']],
        bill: [['Refunded to', 'Card ••4417'], ['Cost to the customer', '0'], ['Total, in pesos', '189,000']], where: ['It goes back to shelf A12,', 'and the website adds 1 in Chapinero.'], press: ['Authorise', 'Authorised'],
      },
    },
    {
      path: ['Flows', 'Supplier orders'], fresh: 'Thursday',
      stock: 'Stock in Chapinero', least: 'Minimum', coming: 'On the way', goods: ['Raincoat M', 'Raincoat L', 'Umbrella', 'Boots 38', 'Sweater', 'Jeans', 'Sneakers', 'T-shirt', 'Cap', 'Socks'],
      rain: 'Rain, next 7 days', chance: '% chance', days: ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'], lifts: ['+60%', 'more sales of rainwear'],
      steps: [['Every day', 'Before opening'], ['Forecast', '+60% for the rain', 'Reads the weather'], ['Below minimum', '3 of 10 products', 'Looks at 10 products'], ['How much', '94 units', 'Works it out']],
      list: [['Raincoat M', '36'], ['Boots 38', '18'], ['Umbrella', '40']], units: ['In all', '94'], ask: ['There is enough.', 'Rain is coming and there is not enough. Send both orders?', 'Sent to both suppliers.'], press: ['Send', 'Sent'],
      order: 'Order', draft: 'Draft', sent: 'Sent', sure: 'Confirmed', total: 'Total', waits: 'Waiting for an answer',
      orders: [
        { number: '9120', to: 'Coat factory', lines: [['36', 'Raincoat M', '3,960,000'], ['18', 'Boots 38', '1,620,000']], total: '5,580,000', says: 'Hello. Here is order 9120. We need it on Saturday: rain is coming.', back: 'Got it. It leaves tomorrow and arrives on Saturday, in 12 boxes.' },
        { number: '9121', to: 'Umbrella factory', lines: [['40', 'Umbrella', '1,120,000']], total: '1,120,000', says: 'Hello. Here is order 9121, 40 umbrellas for Chapinero.', back: 'With pleasure. We deliver them tomorrow.' },
      ],
    },
    {
      path: ['Agents', 'Buying agent'], fresh: 'It only prepares. You sign', who: 'Buying, Monday', name: 'Buying agent',
      asks: 'How do we close the rainy season? What do we sell together, what do we mark down and what do we ask the factory for?',
      looks: [['Reads 26 weeks of purchases', '74,200'], ['Finds what goes together', '3 groups'], ['Tries markdowns by week', '39% margin'], ['Checks the factory agreement', '5 changes']],
      answer: 'Raincoat, umbrella and boots are bought together: sell them as a kit, at full price. T-shirts and sandals do get marked down, in steps, and go from 41% to 86% sold. I ask the factory for five changes. The draft is ready and you sign it.',
      sources: ['Sales', 'Prices', 'Agreement'], more: 'Ask something else',
      together: 'What is bought together', span: '26 weeks', kit: 'Rain kit', of: ['46 in 100', '31 in 100'], names: ['Raincoat', 'Umbrella', 'Boots', 'T-shirt', 'Sandals', 'Jeans', 'Sneakers'],
      cuts: 'Markdowns, week by week', left: 'To be sold', weeks: [['9', 'Nov'], ['16', ''], ['23', ''], ['30', ''], ['7', 'Dec'], ['14', '']], lines: [['T-shirts', '240'], ['Sandals', '115'], ['Raincoat', '400']], full: 'Full price', sign: '%', ends: [['Sold', '41%', '86%'], ['Margin', '44%', '39%'], ['Minimum', '38%']],
      deal: 'Agreement with the factory', state: ['In force', 'Draft', 'Factory to sign'], page: ['Purchase agreement', 'Coat factory', '9 November'],
      terms: [['Quantity', ['', '250', '400', ' raincoats this year.']], ['Price', ['', '110,000', '104,000', ' pesos per unit.']], ['If a box is missing', ['Replaced within ', '10', '2', ' days.']], ['What is not sold', ['', 'Cannot be returned.', 'Up to 20% can be returned.', '']], ['Payment', ['', '30', '60', ' days after each delivery.']]],
      signs: ['For the store', 'For the factory'], pending: 'Pending', press: ['Sign', 'Signed'],
    },
  ],
};
