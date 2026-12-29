# NeuralBI

El sitio web de NeuralBI, consultoría de datos e IA de Microsoft. Next.js 15 (App Router) con React 19, CSS Modules y animaciones propias en WebGL, SVG y CSS. En español e inglés.

## Empezar

```bash
npm install
npm run dev
```

Abre `http://localhost:3000/NeuralBI`: todo el sitio vive bajo `/NeuralBI` (`basePath`).

El formulario de contacto guarda cada solicitud en Zoho CRM. Para probarlo, copia `.env.example` a `.env.local` y complétalo; esas claves no se suben al repositorio.

| Comando | Qué hace |
| :--- | :--- |
| `npm run dev` | Servidor de desarrollo (escribe en `.next-dev/`) |
| `npm run test` | Todas las pruebas, con Vitest |
| `npm run lint` | Revisión del código, con Oxlint |
| `npm run build` | Versión de producción (escribe en `.next/`) |
| `npm run checklist` | Las tres anteriores en cadena. Obligatorio antes de una entrega mayor |

## Dónde está cada cosa

| Carpeta | Contenido |
| :--- | :--- |
| `app/` | Las páginas, el formulario (`api/lead`), las fuentes y los estilos globales |
| `components/lab/` | La home, «Encuentro», y el taller donde se diseña (`/lab`) |
| `components/` | Lo que comparte todo el sitio: la intro, el logo, el desplazamiento y la analítica |
| `lib/` | Textos en los dos idiomas, consentimiento, desplazamiento |
| `test/` | Las pruebas |

## Varios sitios, uno al azar

La home va a tener más de un diseño completo y cada visita verá uno al azar. Se hacen uno por uno. El primero es «Encuentro», que es la home desde el 29 de diciembre de 2026; cada una de sus secciones se puede ver sola en `/lab`. Todavía no hay un segundo.

## Qué leer

| Documento | Para qué |
| :--- | :--- |
| [AGENTS.md](AGENTS.md) | Cómo se trabaja en este repositorio. Obligatorio para agentes de IA |
| [PRODUCT.md](PRODUCT.md) | Qué es NeuralBI, para quién y con qué carácter |
| [DESIGN.md](DESIGN.md) | Lo que comparte todo el sitio: tokens, letra, movimiento, rendimiento y las reglas de cada diseño (sección 8). Guarda, como registro, el diseño de la home anterior |
| [DESIGN.encuentro.md](DESIGN.encuentro.md) | El diseño de la home, «Encuentro» |
| [components/lab/BRIEF.md](components/lab/BRIEF.md) | El encargo del rediseño, lo que se eligió en cada sección, lo que falta por decidir y dónde están las copias de lo que se borró |
