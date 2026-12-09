# Guardia · Decisiones de diseño del prototipo

Complementa a [`sistema_visual.md`](sistema_visual.md) (logo, colores, tipografía). Acá está el porqué de la **estructura, la navegación y el comportamiento**.

## Contexto asumido

- **Quién lo usa:** un familiar que cuida a distancia, apurado y con el celular en una mano. A veces es una persona mayor.
- **Qué quiere lograr:** saber en segundos si Marta tomó sus remedios y registrar una toma sin equivocarse.
- **Qué busca el producto:** bajar la ansiedad de la familia y repartir el cuidado sin discusiones.

## Patrones de interfaz

| Patrón | Dónde | Por qué |
|---|---|---|
| **Navegación adaptativa** | Las 3 pantallas | En compu, menú arriba con indicador de pantalla actual. En celular, **barra inferior con ícono + texto** (3 destinos, máx. 5 según Material): queda en la zona del pulgar para usar con una mano. |
| **Una sola acción principal por pantalla** | Inicio: "Cargar hoy". Panel: "Registrar toma" en *Ahora*. | El ojo encuentra qué hacer sin buscar (Apple HIG, Nielsen 8). Lo secundario va con menos peso visual. |
| **Próxima acción ("Ahora")** | Panel | Responde la pregunta real del usuario —"¿qué falta?"— y permite resolverla ahí mismo, sin cambiar de pantalla (Nielsen 7, eficiencia). |
| **Línea de tiempo del día** con marcador "Ahora" | Inicio, Panel, Medicación | El día se entiende como un recorrido: lo que ya pasó, dónde estamos y lo que falta (Nielsen 1, visibilidad del estado; reconocimiento antes que recuerdo). |
| **Lista agrupada** en vez de tarjetas sueltas | Panel: "Familia y agenda" | Agrupar por cercanía (Gestalt) baja el ruido visual: 4 datos relacionados en un solo bloque. |
| **Anillo de progreso** | Medicación | "3/4" se lee de un vistazo; el número acompaña al color. |

## Decisiones por pantalla

### Inicio
- Antetítulo que dice para quién es + frase de valor + **un** botón fuerte. "Ver el panel" es un link, para no competir.
- A la derecha, el día real de Marta (misma línea de tiempo que el Panel): muestra el producto en vez de describirlo.
- "Cómo funciona" en 3 pasos numerados, sin íconos decorativos.
- **Excepción a propósito:** el título es más grande que en las otras pantallas (hasta 3.1rem) porque es la portada; en celular vuelve al tamaño normal.

### Panel
- Saludo + una frase de estado que cambia sola ("Queda 1 toma para más tarde" / "A Marta le falta una toma").
- Acciones secundarias (visita, turno, avisar) arriba pero con estilo liviano.
- *Ahora*: borde ámbar si está pendiente, **rojo si está atrasada**, verde cuando todo está registrado (estado vacío con mensaje útil y próximo paso).
- Grupos: 3 acciones · 1 próxima acción · 4 tomas · 4 datos de familia (máximo 5–7 por grupo).

### Medicación de hoy
- Orden dentro de cada fila: **hora → remedio → dosis → acción**, el orden en que se busca la información.
- **Registrar toma** cambia la fila al instante, dibuja el tilde y avanza el anillo (Norman, nivel conductual: respuesta inmediata).
- **Deshacer** en el aviso y en la fila (Nielsen 3, control y libertad).
- **Fricción intencional**: si se registra más de 1 hora antes, pide confirmar. En salud un error es grave (Nielsen 5).
- A− / A+ cambia el tamaño de letra de toda la app y se recuerda. En celular el botón pasa debajo del remedio, a todo el ancho.

## Estados de una toma

| Estado | Regla | Color |
|---|---|---|
| Tomada | Alguien la registró | Verde (tranquilidad) |
| Pendiente | Todavía no pasaron 30 min de su hora | Ámbar (atención sin pánico) |
| Atrasada | Pasaron más de 30 min y nadie la registró | Rojo (alerta real) |

Siempre **color + palabra** (WCAG 1.4.1). La regla vive en `prototipo/js/app.js` (`MINUTOS_TOLERANCIA`).

## Modo claro y oscuro

- Arranca con la **preferencia del sistema**. El interruptor sol/luna elige el otro modo; si volvés al del sistema, se borra la elección y sigue al sistema (no "congela" un modo sin querer).
- Cada color es un solo token con dos valores (`light-dark(claro, oscuro)`), así no hay reglas duplicadas.
- En oscuro, el logo va sobre una placa blanca: su marino se perdería sobre fondo oscuro.
- Todos los pares de texto superan 4.5:1 en los dos modos.

## Movimiento (siempre con significado)

| Efecto | Qué comunica |
|---|---|
| Transición entre pantallas (la barra queda quieta) | Continuidad: seguís en la misma app. |
| Filas que entran en cascada | El orden del día, de arriba hacia abajo. |
| Tilde que se dibuja + fila que se ilumina | "Esto que tocaste quedó registrado". |
| Anillo que avanza | Progreso del día. |
| Tema que se expande en círculo desde el botón | Causa → efecto: el cambio sale de donde tocaste. |
| Punto "Ahora" que late suave | Es el presente. |

Entradas desaceleran y salidas aceleran; la salida dura menos que la entrada (Material). **Todo se apaga** si la persona pidió menos movimiento en su sistema (`prefers-reduced-motion`).

## Accesibilidad

- Foco visible en todos los controles; todo se usa con teclado.
- Interruptor de tema con `role="switch"` y estado leído por lector de pantalla.
- Avisos leídos en voz alta (zona `role="status"` que siempre está en la página).
- Confirmación con `<dialog>` nativo: atrapa el foco y se cierra con Esc.
- Botones de 48–60 px de alto; letra base de 17 px.

## Fechas del caso

Miércoles 9 de diciembre de 2026. Lucía a cargo del lunes 7 al domingo 13; próximo turno el viernes 11 a las 10:30.
