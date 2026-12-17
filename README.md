# Familycare

Aplicación móvil para familias que cuidan a un adulto mayor a distancia. Junta en un solo lugar la **medicación del día, los turnos médicos y quién está a cargo** de la persona cuidada, para que todos vean lo mismo.

## El problema

Cuidar a un familiar mayor a distancia obliga a coordinar medicación, turnos médicos y visitas entre varias personas. Hoy eso se hace con mensajes sueltos: se pierden avisos, nadie sabe si una toma ya se dio y no está claro quién está a cargo en cada semana.

## Qué hace la aplicación

- Muestra la medicación del día, con el estado de cada toma y el botón para marcarla. Si una toma se atrasa, avisa a la familia.
- Lleva la agenda de turnos médicos y visitas.
- Indica quién está a cargo del cuidado y permite llamar o escribir desde la misma pantalla.
- Guarda la ficha médica, los números de emergencia y un resumen para llevar al médico.
- Funciona en modo claro y oscuro, y respeta el tamaño de letra del teléfono.

Caso de uso: Marta (82 años), cuidada por su hija Lucía, con familiares a distancia.

Desarrollada por Tomás Muñoz y Mateo Gomez.

## Pantallas principales

Capturas tomadas en un celular Android con datos de ejemplo de Marta.

### Inicio · dashboard del día

<p align="center"><img src="docs/screenshots/inicio.png" width="280" alt="Pantalla Inicio de Familycare"></p>

Muestra el avance del día (0 de 4 tomas), la toma atrasada con su botón **Marcar como administrado** y el tiempo de demora. Si la familia ya fue avisada, aparece la hora del aviso. Debajo están los medicamentos por terminarse y la barra para cambiar de sección.

### Medicación · tomas de la semana

<p align="center"><img src="docs/screenshots/medicacion.png" width="280" alt="Pantalla Medicación de Familycare"></p>

Calendario semanal con las tomas administradas de cada día y el día seleccionado. Cada toma muestra horario, dosis, indicación (por ejemplo, «En ayunas») y su estado (**Atrasado**, **Pendiente** o **Administrado**), con el botón para marcarla.

### Agenda · turnos y visitas

<p align="center"><img src="docs/screenshots/agenda.png" width="280" alt="Pantalla Agenda de Familycare"></p>

Destaca el próximo turno con fecha, hora e indicación, y lista los anteriores con su opción de editar o eliminar. Los filtros **Todo**, **Turnos** y **Visitas** separan la lista por tipo.

### Familia · a cargo y avisos

<p align="center"><img src="docs/screenshots/familia.png" width="280" alt="Pantalla Familia de Familycare"></p>

Indica quién está a cargo del cuidado, con los botones **Llamar** y **Mensaje**. Debajo están los avisos prioritarios que ve todo el grupo y la lista de integrantes.

## Stack

- **App:** Expo SDK 58 con React Native 0.88 y Expo Router (TypeScript).
- **Diseño:** tipografías Bricolage Grotesque y Figtree; modo claro y oscuro.
- **Notificaciones:** `expo-notifications` (recordatorios locales de cada toma).
- **Servidor:** no está en este repo. Se conecta por la URL definida en `EXPO_PUBLIC_API_URL` (ver [`docs/api-mobile.md`](docs/api-mobile.md)).

## Requisitos

- Windows 10 u 11, macOS o Linux.
- [Node.js](https://nodejs.org/) 20 o superior (probado con Node 24).
- Git.
- Para compilar en Android: JDK 17 y Android Studio con el SDK de Android.
- Un celular Android con **depuración inalámbrica** activada, o un emulador.

## Instalación en Windows, paso a paso

1. **Instalar Node.js.** Descargá la versión LTS desde nodejs.org y terminá el instalador con las opciones por defecto.
2. **Clonar el repositorio.** Abrí PowerShell y ejecutá:
   ```powershell
   git clone https://github.com/Toomasmg/FamilyCare.git
   cd FamilyCare\mobile
   ```
3. **Instalar las dependencias.**
   ```powershell
   npm install
   ```
4. **Verificar que todo funcione.**
   ```powershell
   npm run typecheck
   npm test
   ```
5. **Crear el archivo de entorno (opcional).** Copiá `.env.example` como `.env`. Si no definís la URL del servidor, la app guarda todo en el teléfono.

## Cómo correrla

Desde la carpeta `mobile/`:

| Qué querés | Comando |
|---|---|
| Servidor de desarrollo (escaneá el QR con Expo Go) | `npx expo start` |
| Versión web en el navegador | `npx expo start --web` |
| Compilar e instalar en un Android conectado | `npx expo run:android` |

Las notificaciones y otros módulos nativos **no funcionan en Expo Go**: para probarlas hace falta un build de desarrollo (`npx expo run:android`). En la versión web no hay notificaciones locales.

Para pasar la app a un teléfono sin cable, activá la depuración inalámbrica en el celular y conectala con `adb pair` y `adb connect`.

## Variables de entorno

Se definen en `mobile/.env` (nunca se suben al repositorio). Están documentadas en `mobile/.env.example`.

| Variable | Para qué sirve |
|---|---|
| `EXPO_PUBLIC_API_URL` | Dirección del servidor. Si no se define, la app funciona sin conexión, con los datos guardados en el teléfono. |

No hay claves ni contraseñas en el código.

## Estructura

```
FamilyCare/
├── mobile/                    App móvil (Expo)
│   ├── src/app/               Pantallas (Expo Router): ingreso, registro, (tabs), (grupo)
│   ├── src/componentes/       Componentes reutilizables y hojas de Agregar
│   ├── src/dominio/           Reglas de negocio: tomas, estados, recordatorios, tests
│   ├── src/datos/             Repositorios: local (teléfono) y API (servidor)
│   ├── src/estado/            Estado global, notificaciones y reloj
│   └── src/tema/              Colores, tonos y tipografía
├── prototipo/                 Prototipo web navegable (HTML, CSS y JS)
├── docs/
│   ├── api-mobile.md          Contrato entre la app y el servidor
│   ├── arquitectura.md        Capas y patrones de diseño
│   ├── decisiones-de-diseno.md
│   ├── sistema_visual.md      Logo, colores, tipografía, grilla e íconos
│   ├── guion-defensa.md
│   ├── screenshots/           Capturas de la app
│   └── entrega/               Documentación del proyecto
└── README.md
```

Para el detalle de la app, ver [`mobile/README.md`](mobile/README.md).

## Prototipo web

En `prototipo/` está el diseño navegable original. Se abre con doble clic en `prototipo/index.html` en Chrome o Edge. No necesita instalar nada.

## Cómo contribuir

1. Creá una rama desde la base del trabajo, con un nombre que diga qué hace: `feature/nombre-corto` o `fix/nombre-corto`.
2. Antes de subir los cambios, corré en `mobile/`:
   ```powershell
   npm run typecheck
   npm test
   ```
3. Escribí mensajes de commit en infinitivo o en pasado y que expliquen el porqué del cambio.
4. Abrí un pull request con una descripción corta: qué cambia, cómo se prueba y capturas si hay cambios visuales.

Antes de tocar una pantalla, leé las decisiones de diseño en `docs/decisiones-de-diseno.md`: los colores significan estado, el texto es en trato de usted y ningún estado depende solo del color.

## Equipo

- Tomás Muñoz
- Mateo Gomez

Reparto de tareas en [`docs/LEEME_Mateo.md`](docs/LEEME_Mateo.md).
