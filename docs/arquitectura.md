# Guardia · Arquitectura del prototipo

Complementa a [`decisiones-de-diseno.md`](decisiones-de-diseno.md). Acá está el porqué de **cómo está construido** `prototipo/js/app.js`.

## Restricción de partida

El prototipo se abre con doble clic (`file://`). Ahí los módulos de JavaScript (`import`) no cargan, así que todo el JS vive en **un solo archivo**, separado en secciones.

## Capas (MVC)

| Capa | Secciones de `app.js` | Qué hace | Qué no hace |
|---|---|---|---|
| Modelo | 1. Datos · 2. Repositorio · 3. Estados · 4. Modelo observable | Remedios, reglas (cuándo una toma está atrasada) y lo registrado | No toca el HTML |
| Vista | 5. Dibujo | Pinta línea de tiempo, anillo, "Ahora" y resumen | No guarda ni decide reglas |
| Controlador | 6. Acciones · 7–10 | Escucha toques y le pide cambios al modelo | No dibuja a mano |

Recorrido de una toma: **botón → Command → modelo → repositorio → notificar (Observer) → la vista se redibuja**, en esta pestaña y en las otras abiertas.

## Patrones

| Patrón | Dónde | ¿Para qué? |
|---|---|---|
| **Repository** | `repositorio.leer / guardar / borrar` | Único lugar que sabe dónde se guarda (hoy `localStorage`). Pasar a un servidor es cambiar solo este objeto. |
| **State** | `ESTADOS.tomada / pendiente / atrasada` | Cada estado trae su clase de color, su texto y la acción que ofrece. Un estado nuevo es una entrada más, sin `if` en la vista. |
| **Observer** | `modelo.suscribir / notificar` + evento `storage` | Las vistas se redibujan solas al cambiar el modelo. Entre pestañas: lo que registra uno lo ve el resto de la familia. |
| **Command** | `comandoRegistrarToma(id).ejecutar() / deshacer()` | "Deshacer" (aviso o fila) es el `deshacer()` del comando. Base para un historial de quién hizo qué. |
| **Singleton** | `modelo` | Una sola fuente de verdad para Inicio, Panel y Medicación. |
| **Delegación de eventos** | un `click` en `document` | Los botones se redibujan; un único escuchador evita reconectarlos. |

## Cómo probarlo

1. Abrir `prototipo/dashboard.html` en dos pestañas.
2. En una, ir a Medicación y registrar Atorvastatina.
3. La otra pestaña pasa sola a "Ya tomó todo".

## Qué cambiaría con un backend real

Solo el **Repository** (llamadas a una API en vez de `localStorage`) y el origen de los avisos del **Observer** (WebSocket o notificaciones push en vez del evento `storage`). Vista, estados y comandos quedan iguales.
