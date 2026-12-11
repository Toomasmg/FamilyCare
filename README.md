# Guardia

Tablero para familias que cuidan a un adulto mayor a distancia: **medicación del día, turnos médicos y quién está a cargo cada semana**.

Prototipo navegable del trabajo final de la Tecnicatura · *Diseño y Arquitectura de Software* (2026). Caso de uso: Marta, cuidada por su familia (Lucía, Tomy y Mateo).

## App móvil

La app para el teléfono (Expo / React Native) está en [`mobile/`](mobile/README.md): pantalla de carga, inicio de sesión, Inicio, Medicación, Agenda y Familia, con el diseño aprobado. El contrato con el servidor está en [`docs/api-mobile.md`](docs/api-mobile.md).

```bash
cd mobile && npm install && npx expo start
```

## Cómo abrirlo (prototipo web)

No necesita instalar nada. Hacé **doble clic en [`prototipo/index.html`](prototipo/index.html)** y recorré las pantallas desde el menú de arriba.

> Usá Chrome o Edge: guardan las tomas registradas entre pantallas aunque el archivo se abra con doble clic.
> La tipografía Atkinson Hyperlegible se baja de Google Fonts; sin internet se usa Segoe UI y todo sigue funcionando.

## Pantallas

| Pantalla | Archivo | Qué hace |
|---|---|---|
| **Inicio** | `prototipo/index.html` | Propuesta de valor, botón principal **Cargar hoy** y el día de Marta como línea de tiempo |
| **Panel** | `prototipo/dashboard.html` | **Ahora** (próxima toma con su botón), línea de tiempo del día y "Familia y agenda" |
| **Medicación de hoy** | `prototipo/seccion.html` | Las 4 tomas con **Registrar toma**, deshacer, anillo de progreso y letra ajustable (A− / A+) |

Modo **claro y oscuro** con el interruptor sol/luna de la barra superior (arranca con la preferencia del sistema).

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
│   ├── css/styles.css         Colores (salen del logo), tipografía, grilla de 12 columnas y componentes
│   ├── img/                   Símbolo del logo y favicon
│   └── js/app.js              Datos de Marta, estados de las tomas, avisos y demo
├── mobile/                    App móvil en Expo (ver mobile/README.md)
└── docs/
    ├── api-mobile.md          Contrato entre la app móvil y el servidor
    ├── sistema_visual.md      Concepto, logo, colores, tipografía, grilla e íconos (con su porqué)
    ├── decisiones-de-diseno.md  Decisiones de UX/UI del prototipo y su justificación
    ├── arquitectura.md        Capas MVC y patrones (Repository, State, Observer, Command)
    ├── LEEME_Mateo.md         Reparto de tareas del equipo
    ├── marca/                 Logo original y versión con fondo transparente
    └── entrega/
        ├── documentacion.html Fuente de la documentación (se exporta a PDF con Ctrl+P)
        ├── img/               Capturas usadas en la documentación
        └── Guardia_Documentacion.pdf
```

## Cómo está armado

- **Una sola fuente de datos.** Los 4 remedios están definidos una vez en `js/app.js` (`REMEDIOS`). Inicio, Panel y Medicación los leen de ahí, así nunca quedan distintos.
- **Un solo archivo de estilos.** Todos los colores son variables en `:root` de `css/styles.css`; no hay colores sueltos en el HTML.
- **Grilla de 12 columnas** (`.grilla-12` + `.col-N`), ancho máximo 1120px. En tablet pasa a 2 columnas y en celular a 1.
- **Memoria del navegador** (`localStorage`) para que una toma registrada en Medicación se vea en el Panel, incluso en otra pestaña abierta.
- **MVC con patrones** Repository, State, Observer y Command: ver [`docs/arquitectura.md`](docs/arquitectura.md).

Ver [`docs/sistema_visual.md`](docs/sistema_visual.md) y [`docs/decisiones-de-diseno.md`](docs/decisiones-de-diseno.md) para el porqué de cada decisión.

## Pendiente

- [x] Storyboard y wireframes en grises de las 3 pantallas.
- [x] Completar las secciones de Mateo en `docs/entrega/documentacion.html` y volver a exportar el PDF.
- [x] Actualizar las capturas de `docs/entrega/img/` (cambiaron el logo, los colores, la tipografía y las fechas).
- [x] Pasar la paleta azul del logo a la sección de colores de `docs/entrega/documentacion.html`.
- [ ] "Anotar visita" y "Agendar turno" todavía son simulados en el prototipo web (en la app móvil ya funcionan).
- [ ] App móvil: pantallas fuera del núcleo y conexión con el servidor en AWS.
