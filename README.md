<p align="right"><b>🇪🇸 Español</b> · <a href="README.en.md">🇬🇧 English</a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-oscuro.svg">
    <img src="docs/assets/logo-claro.svg" width="150" alt="Logo animado de Familycare">
  </picture>
</p>

<h1 align="center">Familycare</h1>

<h3 align="center">La medicación, los turnos y quién está a cargo de una persona mayor, en un solo lugar para toda la familia.</h3>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2058-20364E?style=for-the-badge&labelColor=0d1117&logo=expo&logoColor=white" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/React%20Native-0.88-2F5F8F?style=for-the-badge&labelColor=0d1117&logo=react&logoColor=white" alt="React Native 0.88">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&labelColor=0d1117&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Android-app-3DDC84?style=for-the-badge&labelColor=0d1117&logo=android&logoColor=white" alt="Android">
</p>

<p align="center">
  <a href="#en-30-segundos">⚡ En 30 segundos</a> ·
  <a href="#el-problema">🩺 El problema</a> ·
  <a href="#funciones">✨ Funciones</a> ·
  <a href="#pantallas">📱 Pantallas</a> ·
  <a href="#instalacion">🛠️ Instalación</a> ·
  <a href="#equipo">👥 Equipo</a>
</p>

---

<a id="en-30-segundos"></a>

## ⚡ En 30 segundos

1. **Entrá con tu cuenta** o creá una y el grupo familiar de la persona cuidada.
2. **En Inicio** ves el avance del día y cuál es la próxima toma. La marcás como administrada con un toque.
3. **Si una toma se atrasa**, la familia recibe un aviso. En **Familia** ves quién está a cargo esa semana y podés llamar o escribir desde ahí.

> Caso de uso: Marta (82 años), cuidada por su hija Lucía, con familiares a distancia.

<a id="el-problema"></a>

## 🩺 El problema

Cuidar a un familiar mayor a distancia obliga a coordinar medicación, turnos médicos y visitas entre varias personas. Hoy eso se hace con mensajes sueltos: se pierden avisos, nadie sabe si una toma ya se dio y no está claro quién está a cargo en cada semana.

**Familycare junta todo en una sola app**, para que todos vean lo mismo y nadie tenga que preguntar.

<a id="funciones"></a>

## ✨ Funciones

| Función | Dónde está | Qué resuelve |
|---|---|---|
| **Medicación del día** | Inicio y Medicación | Saber qué se dio, qué falta y qué se atrasó |
| **Recordatorios y avisos** | Notificaciones del teléfono | Aviso a la hora de cada toma, a los 30 minutos si no se marcó y la noche anterior a cada turno |
| **Agenda de turnos y visitas** | Agenda | Próximo turno y turnos anteriores, con edición |
| **Quién está a cargo** | Familia | Saber quién cuida esta semana, y llamar o escribir desde la misma pantalla |
| **Ficha médica y emergencia** | Ficha y Emergencia | Datos médicos, alergias y los números de emergencia a mano |
| **Resumen para el médico** | Resumen | Copiar o enviar un resumen con medicación y cumplimiento |
| **Signos vitales e historial** | Signos e Historial | Registrar signos vitales y ver el mes de tomas |
| **Modo claro y oscuro** | Menú | Sigue la preferencia del teléfono y respeta el tamaño de letra del sistema |

<a id="pantallas"></a>

## 📱 Pantallas

Capturas tomadas en un celular Android, con datos de ejemplo de Marta.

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

---

## 🧱 Stack

| Capa | Tecnología |
|---|---|
| App | Expo SDK 58, React Native 0.88, Expo Router y TypeScript |
| Diseño | Tipografías Bricolage Grotesque y Figtree; modo claro y oscuro |
| Notificaciones | `expo-notifications`, recordatorios locales de cada toma |
| Servidor | No está en este repo. Se conecta con `EXPO_PUBLIC_API_URL` ([contrato](docs/api-mobile.md)) |

<details>
<summary><b>🛠️ Instalación y ejecución en Windows</b></summary>

<a id="instalacion"></a>

**Requisitos:** Node.js 20 o superior (probado con Node 24), Git. Para compilar en Android: JDK 17 y Android Studio con el SDK. Un celular Android con depuración inalámbrica, o un emulador.

1. **Instalar Node.js.** Descargá la versión LTS desde [nodejs.org](https://nodejs.org/) y dejá las opciones por defecto.
2. **Clonar el repositorio** desde PowerShell:
   ```powershell
   git clone https://github.com/Toomasmg/FamilyCare.git
   cd FamilyCare\mobile
   ```
3. **Instalar las dependencias:**
   ```powershell
   npm install
   ```
4. **Verificar que todo funcione:**
   ```powershell
   npm run typecheck
   npm test
   ```
5. **Crear el archivo de entorno (opcional).** Copiá `.env.example` como `.env`. Si no definís la URL del servidor, la app guarda todo en el teléfono.

**Cómo correrla** (desde `mobile/`):

| Qué querés | Comando |
|---|---|
| Servidor de desarrollo (escaneá el QR con Expo Go) | `npx expo start` |
| Versión web en el navegador | `npx expo start --web` |
| Compilar e instalar en un Android conectado | `npx expo run:android` |

Las notificaciones y otros módulos nativos **no funcionan en Expo Go**: para probarlas hace falta un build de desarrollo (`npx expo run:android`). En la versión web no hay notificaciones locales.

Para pasar la app a un teléfono sin cable, activá la depuración inalámbrica y conectala con `adb pair` y `adb connect`.

</details>

<details>
<summary><b>⚙️ Variables de entorno</b></summary>

Se definen en `mobile/.env`, que nunca se sube al repositorio. Están documentadas en `mobile/.env.example`.

| Variable | Para qué sirve |
|---|---|
| `EXPO_PUBLIC_API_URL` | Dirección del servidor. Si no se define, la app funciona sin conexión, con los datos guardados en el teléfono. |

No hay claves ni contraseñas en el código.

</details>

<details>
<summary><b>🗂️ Estructura del proyecto</b></summary>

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
│   ├── screenshots/           Capturas de la app
│   └── entrega/               Documentación del proyecto
└── README.md
```

El detalle de la app está en [`mobile/README.md`](mobile/README.md).

</details>

<details>
<summary><b>🌐 Prototipo web</b></summary>

En `prototipo/` está el diseño navegable original. Se abre con doble clic en `prototipo/index.html` en Chrome o Edge. No necesita instalar nada.

</details>

<details>
<summary><b>🤝 Cómo contribuir</b></summary>

1. Creá una rama desde la base del trabajo, con un nombre que diga qué hace: `feature/nombre-corto` o `fix/nombre-corto`.
2. Antes de subir los cambios, corré en `mobile/`:
   ```powershell
   npm run typecheck
   npm test
   ```
3. Escribí mensajes de commit que expliquen el porqué del cambio.
4. Abrí un pull request con una descripción corta: qué cambia, cómo se prueba y capturas si hay cambios visuales.

Antes de tocar una pantalla, leé [`docs/decisiones-de-diseno.md`](docs/decisiones-de-diseno.md): los colores significan estado, el texto va en trato de usted y ningún estado depende solo del color.

</details>

<a id="equipo"></a>

## 👥 Equipo

Desarrollada por **Tomás Muñoz** y **Mateo Gomez**.

Reparto de tareas en [`docs/LEEME_Mateo.md`](docs/LEEME_Mateo.md).

---

<p align="center"><sub>Familycare · cuidado y bienestar para la familia</sub></p>
