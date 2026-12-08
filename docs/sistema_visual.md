# Guardia · Sistema visual

Esto es todo lo que hace falta para armar el sistema visual de Guardia. Cada decisión tiene un **por qué**. La idea es que nada esté puesto "porque queda lindo".

---

## 1. Concepto

**Guardia = cuidar a alguien que querés, aunque no estés ahí.**

Tres ideas guían todo:
1. **Familia que rodea**: varias personas se turnan para cuidar a una sola.
2. **Tranquilidad**: abrir la app tiene que bajar la ansiedad, no subirla.
3. **Claridad**: a esta app la usan personas apuradas, y a veces mayores. Se tiene que entender en 5 segundos.

Personalidad: cálida, tranquila, confiable y concreta. **No** clínica, **no** infantil, **no** "startup genérica".

---

## 2. Logo

Es una **"G" abierta que abraza un punto**.

| Elemento | Qué significa |
|---|---|
| El punto del centro | La persona cuidada (Marta). Es el centro de todo. |
| El arco de la G | La familia que la rodea y la contiene. |
| La abertura del arco | La distancia: la familia no vive con ella, pero el círculo sigue ahí. |
| La barra que entra hacia el punto | "Llegar" a ella aunque estés lejos. Es lo que hace la app. |

- Trazo redondeado y grosor parejo: transmite suavidad, nada agresivo.
- Versiones: blanco sobre cuadrado violeta (ícono de app y barra superior) y violeta sobre fondo claro.
- SVG (24×24):
```html
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M18.5 6.2A8.5 8.5 0 1 0 20.5 12H15.5"/>
  <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>
</svg>
```
- Mínimo: 24px. Hay que dejarle aire alrededor de al menos la mitad del ancho del ícono.

---

## 3. Colores y qué significa cada uno

Regla general: **un solo color fuerte (violeta) para lo que se toca**. El resto acompaña.

| Color | Hex | Nombre | Qué significa | Dónde se usa |
|---|---|---|---|---|
| Violeta | `#6D4AE0` | Cuidado | El violeta mezcla azul (calma, confianza) con rojo (cariño, cercanía). Es justo lo que es cuidar a un familiar. Además se aleja del azul/verde "de hospital". | Botones principales, links, logo, acción destacada |
| Violeta oscuro | `#4B2FB0` | Responsabilidad | La parte firme del cuidado: alguien está a cargo. | Títulos, hover, texto sobre lila |
| Lila | `#EEE8FF` | Contención | Un fondo suave que "abraza" el contenido, como el arco del logo. | Fondos de íconos, ítem activo del menú, selecciones |
| Fondo | `#FAF9FE` | Calma | Blanco con un toque de lila. Menos frío que el blanco puro de un consultorio. | Fondo general |
| Texto | `#24213A` | Claridad | Casi negro con un tinte violeta: se lee perfecto (14.8:1) sin la dureza del negro puro. | Texto principal |
| Texto suave | `#5E5A75` | — | Para lo secundario, así no compite con lo principal. | Fechas, detalles |
| Verde | `#17704A` sobre `#E3F6EC` | Tranquilidad | "Está hecho, quedate tranquilo." | Toma hecha, visita ok |
| Ámbar | `#8A5100` sobre `#FFF2DC` | Atención sin pánico | Falta algo, pero no es una emergencia. | Pendientes |
| Rojo | `#C2374A` sobre `#FDE7EA` | Importante | **Solo** para cambios de medicación o alertas reales. Si se usa poco, cuando aparece se nota. | Cambios recientes, alertas |

- Los estados **siempre llevan texto** ("Hecha", "Pendiente"), no solo color. Así es accesible para personas daltónicas (WCAG).
- Todos los pares de texto y fondo superan un contraste de 4.5:1.
- **Prohibido**: degradados violeta-azul, neón, colores nuevos sin justificar.

---

## 4. Tipografía

**Atkinson Hyperlegible** (Google Fonts, gratis). Si no carga, se usa Segoe UI o Roboto.

**Por qué esta:** la diseñó el Braille Institute para **personas con baja visión**. Cada letra está hecha para no confundirse con otra (la I, la l y el 1, por ejemplo). Encaja con los usuarios: familias que cuidan a gente mayor, y muchas veces usuarios mayores también. No es una fuente elegida porque sí: tiene que ver con el problema.

| Nivel | Tamaño | Peso | Uso |
|---|---|---|---|
| Título | 2.2rem | 700 | Uno por pantalla |
| Subtítulo | 1.45rem | 700 | Secciones |
| Título de tarjeta | 1.1rem | 700 | Cabecera de cada bloque |
| Dato grande | 2rem | 700 | Números o fechas que se leen de un vistazo ("3 de 4") |
| Texto | 1rem = **17px** | 400 | Base, un poco más grande de lo normal a propósito |
| Detalle | 0.85rem | 400 | Fechas, aclaraciones |
| Etiqueta de grupo | 0.8rem MAYÚSCULAS | 700 | "ACCIONES RÁPIDAS" |

- Todo en `rem`: si se agranda la base, escala todo junto (sirve para la "escala adaptable" de la Sección).

---

## 5. Grilla y espaciado

- **12 columnas**, ancho máximo **1120px**, márgenes de 24px (`.contenedor`).
- Separación entre tarjetas: 16px. Entre grupos: 28px.
- Espaciado siempre en múltiplos de 4 (4, 8, 12, 16, 24, 32).
- Responsive: 12 columnas en compu → 2 en tablet → 1 en celular.

---

## 6. Íconos

- Estilo **de línea**, trazo de 2px, puntas redondeadas (igual que el logo).
- Siempre **acompañados de texto**. Nunca un ícono solo.
- Van dentro de un cuadrado lila de 42px con bordes de 12px.
- Set usado: tilde (registrar), casa (visita), calendario (turno), globo de chat (avisar), pastilla (medicación).
- **Nada de emojis.**

---

## 7. Componentes base (ya están en `prototipo/css/styles.css`)

- **Botón principal** `.btn-primario`: violeta, 52px de alto mínimo (más fácil de tocar, ley de Fitts).
- **Botón secundario** `.btn-secundario`: blanco con borde lila.
- **Tarjeta** `.tarjeta`: blanca, borde de 16px y sombra casi invisible.
- **Etiquetas de estado** `.chip-ok`, `.chip-aviso`, `.chip-alerta`, `.chip-lila`.
- **Aviso** `.toast`: confirma cada acción ("Toma registrada · Deshacer").

---

## 8. Cómo evitar que se vea "hecho con IA"

- **Textos reales y concretos**: "Marta está bien hoy", "Atorvastatina pasa a la noche". Nada de "Potenciá tu experiencia de cuidado".
- **Datos de un caso real** (Marta, Lucía, horarios y remedios reales), no "Usuario 1" ni lorem ipsum.
- **Sin degradados de moda** violeta-azul, sin brillos, sin ilustraciones 3D genéricas ni gente sonriendo de banco de imágenes.
- **Sin emojis** como íconos.
- **Jerarquía con intención**: no todas las tarjetas iguales. Lo más importante es más grande (Medicación ocupa 2 columnas).
- **Pocos elementos**: si algo no ayuda a una tarea, se saca.
- **Un solo acento de color**. Si todo es llamativo, nada lo es.
- **Que cada cosa se pueda justificar**: si no sabés explicar por qué está, no va.
