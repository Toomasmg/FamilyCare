# Guardia · Lo que queda para Mateo

Tomy ya hizo: Brief, Moodboard y la pantalla Dashboard (Panel).

## Te toca a vos
1. **Storyboard** (en el PDF hay una idea de 5 escenas de base, cambiala si querés).
2. **Wireframes** de las 3 pantallas (en grises).
3. **Pantalla Inicio** → `prototipo/index.html` (borrá el bloque `placeholder` y armala ahí).
4. **Pantalla Sección "Medicación de hoy"** → `prototipo/seccion.html` (igual).
5. Tu parte del PDF: editá `docs/entrega/documentacion.html` (las cajas que dicen "Pendiente: lo completa Mateo") y exportalo a PDF desde el navegador (Ctrl+P → Guardar como PDF, sin encabezados).

## Sistema visual (leelo antes de diseñar)
Todo está en **`docs/sistema_visual.md`**: concepto, logo y su significado, qué significa cada color, tipografía (Atkinson Hyperlegible, pensada para baja visión), grilla, íconos y una lista de cosas para que **no se vea hecho con IA**. Cada decisión que tomes en tus pantallas tiene que poder justificarse con eso.

Resumen rápido:
- Logo: una "G" con una cruz adentro y una persona a su lado (la G es la familia que la contiene; la cruz, la salud). Archivos en `docs/marca/`.
- Azul `#0172BF` = cuidado: solo para lo que se toca. Marino `#031D4C` = títulos. Celeste = contención. Verde = tranquilidad. Ámbar = atención sin pánico. Rojo = **solo** alertas reales.
- Nada de degradados, emojis ni textos de relleno. Usá datos concretos del caso de Marta.

## Para que todo quede coherente
- Usá los colores y clases de `prototipo/css/styles.css` (`.btn-primario`, `.tarjeta`, `.chip-ok`, `.chip-aviso`, etc.). No inventes colores nuevos sin hablarlo.
- Grilla: 12 columnas, ancho máx. 1120px (clase `.contenedor`).
- La barra de navegación ya está en las 3 páginas: no la cambies.
- La Sección tiene que usar los mismos remedios que el Panel: Levotiroxina 07:00, Enalapril 08:00, Metformina 13:00, Atorvastatina 21:00 (pendiente).
- "Registrar toma" y "Ver todo" del Panel llevan a `seccion.html`.
- Si querés mostrar un aviso tipo "Toma registrada", copiá el bloque `toast` del final de `dashboard.html` y usá `mostrarAviso("texto")` de `prototipo/js/app.js`.
