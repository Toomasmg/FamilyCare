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

Es una **"G" con una cruz adentro y una persona a su lado**, en degradado de azul claro a marino, con un tramo plateado. Abajo, la palabra **GUARDIA** en mayúsculas espaciadas.

| Elemento | Qué significa |
|---|---|
| La G | Guardia: la familia que rodea y contiene a quien cuida. |
| La cruz dentro de la G | La salud: remedios y turnos médicos, lo que la app ordena. |
| La persona (punto y trazo) unida al arco | La persona cuidada, abrazada por la G: nunca queda sola aunque la familia esté lejos. |
| El degradado de azul claro a marino | De la calma a la responsabilidad: el cuidado que se reparte. |
| El tramo plateado | La tecnología que acompaña, discreta. |

- Archivos (en `docs/marca/` el original; en `prototipo/img/` los recortes para la web):
  - `logo-guardia-original.png`: logo completo, fondo blanco.
  - `logo-guardia-transparente.png`: logo completo, fondo transparente.
  - `logo-simbolo.png`: solo el símbolo (barra superior). `favicon.png`: ícono de la pestaña.
- En la barra superior va el símbolo + la palabra GUARDIA en marino, mayúsculas y espaciada (como en el logo).
- Mínimo: 24px. Dejarle aire alrededor de al menos la mitad del ancho del símbolo.
- El degradado es **solo del logo**: la interfaz usa colores planos.

---

## 3. Colores y qué significa cada uno

Todos los colores salen del logo. Regla general: **un solo color fuerte (azul) para lo que se toca**. El resto acompaña.

| Color | Hex | Nombre | Qué significa | Dónde se usa |
|---|---|---|---|---|
| Azul | `#0172BF` | Cuidado | El azul medio del logo: calma y confianza. Blanco encima: 5.05:1. | Botones principales, links, acción destacada, foco |
| Azul cruz | `#01589C` | — | El azul de la cruz. | Hover de botones (7.3:1) |
| Azul claro | `#038EDB` | Luz | La parte más clara del arco. **No alcanza para texto** (3.56:1 con blanco). | Solo acentos sin texto: barra de progreso |
| Marino | `#031D4C` | Responsabilidad | El arco oscuro y la palabra GUARDIA: alguien está a cargo. | Títulos, texto sobre celeste, logo en texto |
| Plata | `#BFC4CC` | Tecnología discreta | El tramo plateado de la G. | Borde de botones secundarios |
| Celeste | `#E6F2FC` | Contención | Un fondo suave que "abraza" el contenido, como la G a la persona. | Fondos de íconos, ítem activo del menú, selecciones |
| Fondo | `#F6F9FC` | Calma | Blanco con un toque de azul. Menos frío que el blanco puro de un consultorio. | Fondo general |
| Texto | `#0E1F40` | Claridad | Casi negro con tinte marino: se lee perfecto (15.4:1) sin la dureza del negro puro. | Texto principal |
| Texto suave | `#4E5B73` | — | Para lo secundario, así no compite con lo principal (6.5:1). | Fechas, detalles |
| Verde | `#17704A` sobre `#E3F6EC` | Tranquilidad | "Está hecho, quedate tranquilo." | Toma hecha, visita ok |
| Ámbar | `#8A5100` sobre `#FFF2DC` | Atención sin pánico | Falta algo, pero no es una emergencia. | Pendientes |
| Rojo | `#C2374A` sobre `#FDE7EA` | Importante | **Solo** para cambios de medicación o alertas reales. Si se usa poco, cuando aparece se nota. | Cambios recientes, alertas |

- Los estados **siempre llevan texto** ("Hecha", "Pendiente"), no solo color. Así es accesible para personas daltónicas (WCAG).
- Todos los pares de texto y fondo superan un contraste de 4.5:1.
- **Prohibido**: degradados en la interfaz (solo el logo los tiene), neón, colores nuevos sin justificar.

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
- Van dentro de un cuadrado celeste de 42px con bordes de 12px.
- Set usado: tilde (registrar), casa (visita), calendario (turno), globo de chat (avisar), pastilla (medicación).
- **Nada de emojis.**

---

## 7. Componentes base (ya están en `prototipo/css/styles.css`)

- **Botón principal** `.btn-primario`: azul, 52px de alto mínimo (más fácil de tocar, ley de Fitts).
- **Botón secundario** `.btn-secundario`: blanco con borde plateado.
- **Tarjeta** `.tarjeta`: blanca, borde de 16px y sombra casi invisible.
- **Etiquetas de estado** `.chip-ok`, `.chip-aviso`, `.chip-alerta`, `.chip-celeste`.
- **Aviso** `.toast`: confirma cada acción ("Toma registrada · Deshacer").

---

## 8. Cómo evitar que se vea "hecho con IA"

- **Textos reales y concretos**: "Marta está bien hoy", "Atorvastatina pasa a la noche". Nada de "Potenciá tu experiencia de cuidado".
- **Datos de un caso real** (Marta, Lucía, horarios y remedios reales), no "Usuario 1" ni lorem ipsum.
- **Sin degradados de moda** en la interfaz, sin brillos, sin ilustraciones 3D genéricas ni gente sonriendo de banco de imágenes.
- **Sin emojis** como íconos.
- **Jerarquía con intención**: no todas las tarjetas iguales. Lo más importante es más grande (Medicación ocupa 2 columnas).
- **Pocos elementos**: si algo no ayuda a una tarea, se saca.
- **Un solo acento de color**. Si todo es llamativo, nada lo es.
- **Que cada cosa se pueda justificar**: si no sabés explicar por qué está, no va.
