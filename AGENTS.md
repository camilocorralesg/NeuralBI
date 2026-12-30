# NeuralBI - Reglas y Directivas para Agentes de IA

Este archivo contiene las directivas operativas obligatorias para cualquier agente que trabaje en el repositorio **NeuralBI**. Deben cumplirse sin excepción en cada tarea y ciclo de desarrollo.

---

## 1. Regla Mandatoria: Ejecución Obligatoria de Pruebas Antes de Publicar Código

> [!IMPORTANT]
> **NUNCA hagas commit, push ni despliegues código nuevo sin antes haber ejecutado y aprobado la suite de pruebas.**
> El usuario no debe tener que recordarte correr las pruebas; esta validación es automática y autónoma.

### Flujo de Verificación Obligatorio:

1. **Antes de hacer `git commit` o `git push`:**
   Ejecuta siempre la suite completa de pruebas:
   ```bash
   npm run test
   ```
   Todas las pruebas deben finalizar en verde (`100% passed`, código de salida `0`).

2. **Antes de entregas mayores, cambios estructurales o releases a producción:**
   Ejecuta el pipeline unificado de pre-despliegue:
   ```bash
   npm run checklist
   ```
   Este comando valida en cadena:
   - `oxlint`: Calidad y sintaxis del código sin errores.
   - `vitest run`: Suite completa de Unit Tests y Pruebas de Integración.
   - `next build`: Generación y compilación estática de todas las páginas de producción sin advertencias críticas.

3. **Mantenimiento y Actualización de Pruebas:**
   - Si una modificación de código altera intencionalmente una funcionalidad existente (validaciones de formulario, URLs de SEO, campos de Zoho CRM, etc.), es responsabilidad del agente **actualizar las pruebas asociadas en `test/`** en el mismo commit para mantener el 100% de cobertura funcional.
   - Prohibido eliminar o desactivar tests (`skip` / `todo`) para forzar un pase artificial.

---

## 2. Regla: Un Solo Servidor de Desarrollo y Carpetas Separadas

Varios agentes pueden trabajar en este repositorio a la vez. Para que no se pisen:

- **Desarrollo:** `npm run dev` en `http://localhost:3000/NeuralBI`, escribe en `.next-dev/`. Debe haber **un solo** servidor de desarrollo. Antes de arrancar otro, comprueba si el puerto 3000 ya responde y reutilízalo.
- **Build:** `npm run build` / `npm run checklist` / `next start` usan `.next/`. `next.config.mjs` separa las carpetas por fase, así que un build puede correr con el servidor de desarrollo encendido sin romperlo.
- **Servidores de QA temporales** (`next start -p <puerto>`, arneses de capturas): ciérralos al terminar, incluido el árbol de procesos (en Windows, `taskkill /pid <pid> /T /F`).
- No borres `.next-dev/` mientras el servidor de desarrollo esté corriendo.

---

## 3. Regla: Un Sitio a la Vez, Sección por Sección

La home de NeuralBI va a existir más de una vez, y quien entre verá uno de los diseños al azar. **Se hace uno de principio a fin y después se empieza el siguiente** (decidido por el usuario el 24 de diciembre de 2026).

- **«Encuentro» es la home desde el 29 de diciembre de 2026** (*«pon /encuentro como la home, borra las versiones que no fueron elegidas. El blueprint no lo borres»*): las manos de un robot y de una persona, que construyen con los bloques del símbolo. Es en 3D hasta «Cómo entregamos». De «Servicios en Power Platform» en adelante va en 2D, o en 3D más sofisticado que no dependa del scroll (pedido por el usuario el 26 de diciembre de 2026).
- **El orden de sus secciones:** portada, «Por qué NeuralBI», «Cómo entregamos», «Servicios en Power Platform», «Integraciones», industrias, resultados y cierre. Las cifras de resultados se quitaron porque no eran reales; en su lugar va un bento sin cifras, que **se mantiene aunque una herramienta lo señale** como plantilla (*«me parece un falso trigger de slop»*, 30 de diciembre de 2026). **No hay sección de preguntas** desde el 30 de diciembre de 2026: cada una se responde donde aparece la duda (`DESIGN.encuentro.md`, sección 11).
- **Dónde está:** `app/page.jsx` muestra `components/lab/encuentro/Site.jsx`, y las secciones están en `components/lab/encuentro/`. `/encuentro` lleva a la home. Las páginas de gracias, la 404 y las legales tienen el mismo diseño (`encuentro/alone/` y `encuentro/legal/`). Las páginas del taller que llegan hasta el pie usan el mismo `components/lab/encuentro/Whole.jsx`.
- **Una versión por sección, siempre la 1:** `/lab/encuentro/1` («Por qué NeuralBI»), `/lab/encuentro/fases/1`, `servicios/1`, `integraciones/1`, `industrias/1`, `resultados/1`, `preguntas/1` y `cierre/1`. Las que no se eligieron se borraron. **«El blueprint» (`/lab/encuentro/blueprint/1`) no está en ninguna página y no se borra**, a pedido del usuario. «Cuatro discos» (`preguntas/1`) tampoco está en la página, y se guarda.
- **Copias fuera del repositorio** de lo que se borró: `components/lab/BRIEF.md`, punto 8. No se rehace ni se restaura nada sin que el usuario lo pida.
- **La home anterior y el tablero de diez ideas para industrias se borraron** ese mismo día, a pedido del usuario, con sus pruebas. Su copia está en la misma lista.

Lo nuevo se diseña en `/lab`, una sección a la vez, y la home no cambia hasta que el usuario lo pida.

### Qué leer, según la tarea

| Tarea | Archivos, en este orden |
| :--- | :--- |
| Diseñar o tocar una sección de la home | `DESIGN.md` (sección 8), `DESIGN.encuentro.md`, `components/lab/BRIEF.md` |
| Las páginas de gracias, la 404 o las legales | `DESIGN.encuentro.md`, sección 6 |
| Algo que no es de un sitio en particular (`components/lab/base/`) | `DESIGN.md` (sección 8) |
| Los tokens, la letra, el movimiento, lo que carga y cuándo | `DESIGN.md`, secciones 3, 6 y 7 |

### Cómo se trabaja

1. **Cada sección se diseña desde la idea del sitio.** Prohibido un componente de sección con varias pieles o una propiedad `site` que cambie la apariencia.
2. **Primero las opciones, después el código:** un tablero con cada idea dibujada, sus referencias con enlace, su esfuerzo y su riesgo, y una recomendada. El usuario elige qué se construye. Lo que se construye va en `/lab/encuentro/<sección>/<n>` y se describe en `components/lab/about/encuentro.js` y `components/lab/catalog.js`. Cada una tiene una idea distinta, no otro color ni otro orden. Se dice cuánto cuesta. Lo que se eligió, y por qué, está en `components/lab/BRIEF.md`.
3. **No se borra ninguna variación hasta que el usuario elija.** Cuando elija, se le pregunta qué hacer con las otras: borrarlas (con sus pruebas, sus imágenes y su entrada en el catálogo, y con una copia fuera del repositorio) o guardarlas para otra sección.
4. **Los textos salen de `lib/translations.*`**, en los dos idiomas y tratando de *usted*. Lo único propio del sitio son las palabras de sus dibujos, en `components/lab/words/`: `encuentro.js`, `encuentro-sectors.js`, `encuentro-results.js`, `encuentro-questions.js`, `encuentro-blueprint.js`, `ui.js` (la cabecera, la pausa y el aviso) y la carpeta `industries/` (cada industria con sus cuatro productos). No se inventan cifras, plazos, resultados ni clientes; lo que un dibujo necesita de ejemplo dice que es un ejemplo, y sus cuentas cuadran.
5. **Lo que se lee en la primera pantalla va en los dos idiomas** (`components/lab/base/Both.jsx` y `words/first.js`), para que nadie lo lea primero en un idioma que no es el suyo. Un componente que le pasa una función a otro empieza por `'use client'`: si no, el servidor de desarrollo lo muestra y la compilación falla.
6. **`base/` no importa nada del sitio**: sobre ella se hará el siguiente. `test/lab/design.test.js` lo comprueba, y también que los colores del archivo de diseño existan en el código.
7. **Cada decisión que se apruebe pasa el mismo día al archivo de diseño de su sitio**: valores, regla con nombre y motivo. Si el código y el documento no coinciden, el trabajo no está terminado.
8. **Solo «Encuentro» es 3D**, y hasta «Cómo entregamos». De ahí en adelante, 2D o un 3D que no dependa del scroll, según la idea que se elija; el cierre lleva las manos de la portada, con su mismo motor. Cualquier otro sitio que se haga después se dibuja de frente: sin perspectiva, giros en profundidad, grosor ni paralaje de cámara (The Flat Rule, `DESIGN.md`, sección 8).
9. **Antes de enseñar una sección** se cumple la lista «Before a section is shown» de `DESIGN.md`, sección 8.
