# Guardia

Tablero para familias que cuidan a un adulto mayor a distancia: **medicación del día, turnos médicos y quién está a cargo cada semana**.

Prototipo navegable del trabajo final de la Tecnicatura · *Diseño y Arquitectura de Software* (2026). Caso de uso: Marta, cuidada por su familia (Lucía, Tomy y Mateo).

## Cómo abrirlo

No necesita instalar nada. Hacé **doble clic en [`prototipo/index.html`](prototipo/index.html)** y recorré las pantallas desde el menú de arriba.

> Usá Chrome o Edge: guardan las tomas registradas entre pantallas aunque el archivo se abra con doble clic.
> La tipografía Atkinson Hyperlegible se baja de Google Fonts; sin internet se usa Segoe UI y todo sigue funcionando.

## Pantallas

| Pantalla | Archivo | Qué hace |
|---|---|---|
| **Inicio** | `prototipo/index.html` | Propuesta de valor, botón principal **Cargar hoy** y vista previa del día de Marta |
| **Panel** | `prototipo/dashboard.html` | Acciones rápidas y 5 bloques de estado: medicación, a cargo, turno, visita y cambios |
| **Medicación de hoy** | `prototipo/seccion.html` | Las 4 tomas del día con **Registrar toma**, deshacer y letra ajustable (A− / A+) |

Estados de cada toma: **Tomada** (verde), **Pendiente** (ámbar) y **Atrasada** (rojo, pasados 30 min de la hora).

### Controles de la demo

En el pie de cada pantalla:
- **Demo · hora**: cambia la hora de la historia (19:40 o 21:45) para mostrar la toma pendiente o atrasada.
- **Reiniciar demo**: borra las tomas registradas durante la prueba.

## Estructura

```
Guardia-Arq/
├── prototipo/                 Prototipo navegable (HTML, CSS y JS, sin librerías)
│   ├── index.html             Inicio
│   ├── dashboard.html         Panel
│   ├── seccion.html           Medicación de hoy
│   ├── css/styles.css         Colores, tipografía, grilla de 12 columnas y componentes
│   └── js/app.js              Datos de Marta, estados de las tomas, avisos y demo
└── docs/
    ├── sistema_visual.md      Concepto, logo, colores, tipografía, grilla e íconos (con su porqué)
    ├── decisiones-de-diseno.md  Decisiones de UX/UI del prototipo y su justificación
    ├── LEEME_Mateo.md         Reparto de tareas del equipo
    └── entrega/
        ├── documentacion.html Fuente de la documentación (se exporta a PDF con Ctrl+P)
        ├── img/               Capturas usadas en la documentación
        └── Guardia_Documentacion.pdf
```

## Cómo está armado

- **Una sola fuente de datos.** Los 4 remedios están definidos una vez en `js/app.js` (`REMEDIOS`). Inicio, Panel y Medicación los leen de ahí, así nunca quedan distintos.
- **Un solo archivo de estilos.** Todos los colores son variables en `:root` de `css/styles.css`; no hay colores sueltos en el HTML.
- **Grilla de 12 columnas** (`.grilla-12` + `.col-N`), ancho máximo 1120px. En tablet pasa a 2 columnas y en celular a 1.
- **Memoria del navegador** (`localStorage`) para que una toma registrada en Medicación se vea en el Panel.

Ver [`docs/sistema_visual.md`](docs/sistema_visual.md) y [`docs/decisiones-de-diseno.md`](docs/decisiones-de-diseno.md) para el porqué de cada decisión.

## Pendiente

- [ ] Storyboard y wireframes en grises de las 3 pantallas.
- [ ] Completar las secciones de Mateo en `docs/entrega/documentacion.html` y volver a exportar el PDF.
- [ ] Actualizar las capturas de `docs/entrega/img/` (cambiaron el logo, la tipografía y las fechas).
- [ ] "Anotar visita" y "Agendar turno" todavía son simulados.
