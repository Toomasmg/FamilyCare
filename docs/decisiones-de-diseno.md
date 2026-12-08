# Guardia · Decisiones de diseño del prototipo

Complementa a [`sistema_visual.md`](sistema_visual.md). Acá está el porqué de las decisiones de **pantalla y comportamiento**; el sistema visual explica colores, logo y tipografía.

## Contexto asumido

- **Quién lo usa:** un familiar que cuida a distancia, muchas veces apurado y con el celular en una mano. A veces es una persona mayor.
- **Qué quiere lograr:** saber en segundos si Marta tomó sus remedios y registrar una toma sin equivocarse.
- **Qué busca el producto:** bajar la ansiedad de la familia y repartir el cuidado sin discusiones.

## Decisiones por pantalla

### Inicio
| Decisión | Por qué |
|---|---|
| Una frase de valor + un solo botón fuerte, **Cargar hoy** | Un solo color fuerte para lo que se toca: el ojo encuentra la acción principal sin buscar (Nielsen 8, estética minimalista). |
| Vista previa con los datos reales de Marta en vez de una ilustración | Muestra el producto en vez de describirlo y evita el aspecto genérico (sistema visual, punto 8). |
| Título más grande que en las otras pantallas (hasta 3rem en compu) | **Excepción a propósito**: es la portada. En celular vuelve a 2.2rem, como el resto. |
| En celular, los botones ocupan todo el ancho | Se alcanzan con el pulgar usando una sola mano (ley de Fitts). |

### Panel
| Decisión | Por qué |
|---|---|
| Medicación ocupa 8 de 12 columnas; el resto, 4 | Jerarquía con intención: lo más importante es lo más grande. |
| 4 acciones + 5 bloques de estado | Máximo 5–7 elementos por grupo para no saturar (carga cognitiva). |
| El saludo y la etiqueta de arriba resumen el día ("1 toma atrasada") | Visibilidad del estado del sistema (Nielsen 1): se entiende sin leer la lista. |
| El rojo de "Cambios recientes" se mantiene | El sistema visual reserva el rojo para cambios de medicación y alertas reales. |

### Medicación de hoy
| Decisión | Por qué |
|---|---|
| Orden dentro de cada tarjeta: **hora → remedio → dosis** | Es el orden en que se busca la información ("¿qué toca ahora?"). |
| Estado por color de borde **y** por palabra | Accesible para personas daltónicas (WCAG 1.4.1). |
| **Registrar toma** cambia la tarjeta al instante y muestra un aviso con **Deshacer** | Retroalimentación inmediata (Norman, nivel conductual) y salida de emergencia (Nielsen 3). |
| "Deshacer" también queda en la tarjeta, no solo en el aviso | Si el aviso desaparece, la acción sigue disponible. |
| Si se registra más de 1 hora antes del horario, se pide confirmar | **Fricción intencional**: en salud, un registro equivocado es grave (Nielsen 5, prevención de errores). |
| Botones A− / A+ para el tamaño de letra, que se recuerda entre pantallas | Usuarios mayores o con baja visión. En celular la hora pasa arriba del nombre para que nada se corte con la letra al máximo. |

## Estados de una toma

| Estado | Regla | Color |
|---|---|---|
| Tomada | Alguien la registró | Verde (tranquilidad) |
| Pendiente | Todavía no pasaron 30 min de su hora | Ámbar (atención sin pánico) |
| Atrasada | Pasaron más de 30 min y nadie la registró | Rojo (alerta real) |

La regla está en `prototipo/js/app.js` (`MINUTOS_TOLERANCIA`), no escrita a mano en cada pantalla.

## Accesibilidad

- Foco visible en todos los controles y navegación completa con teclado.
- Los avisos se leen en voz alta con lectores de pantalla (zona `role="status"` que siempre está en la página).
- La confirmación usa `<dialog>` nativo: atrapa el foco y se cierra con Esc.
- Se respeta `prefers-reduced-motion` (sin animaciones si la persona lo pidió).
- Botones de al menos 44–52px de alto.

## Fechas del caso

Miércoles 9 de diciembre de 2026. Lucía está a cargo del lunes 7 al domingo 13 y el próximo turno es el viernes 11 a las 10:30.
