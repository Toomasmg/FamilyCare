<p align="right"><a href="README.md">🇪🇸 Español</a> · <b>🇬🇧 English</b></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-oscuro.svg">
    <img src="docs/assets/logo-claro.svg" width="150" alt="Familycare animated logo">
  </picture>
</p>

<h1 align="center">Familycare</h1>

<h3 align="center">Medication, medical appointments and who is in charge of an older person's care, all in one place for the whole family.</h3>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2058-20364E?style=for-the-badge&labelColor=0d1117&logo=expo&logoColor=white" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/React%20Native-0.88-2F5F8F?style=for-the-badge&labelColor=0d1117&logo=react&logoColor=white" alt="React Native 0.88">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&labelColor=0d1117&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Android-app-3DDC84?style=for-the-badge&labelColor=0d1117&logo=android&logoColor=white" alt="Android">
</p>

<p align="center">
  <a href="#in-30-seconds">⚡ In 30 seconds</a> ·
  <a href="#the-problem">🩺 The problem</a> ·
  <a href="#features">✨ Features</a> ·
  <a href="#screens">📱 Screens</a> ·
  <a href="#installation">🛠️ Installation</a> ·
  <a href="#team">👥 Team</a>
</p>

---

<a id="in-30-seconds"></a>

## ⚡ In 30 seconds

1. **Sign in** with your account, or create one together with the family group of the person being cared for.
2. **On Home** you see the progress of the day and the next dose. Mark it as given with one tap.
3. **If a dose is late**, the family gets a notice. On **Family** you see who is in charge that week, and you can call or message from there.

> Use case: Marta (82), cared for by her daughter Lucía, with relatives far away.

<a id="the-problem"></a>

## 🩺 The problem

Caring for an older relative from a distance means coordinating medication, medical appointments and visits among several people. Today this happens through scattered messages: notices get lost, nobody knows whether a dose was already given, and it is unclear who is in charge each week.

**Familycare puts everything in one app**, so everyone sees the same thing and nobody has to ask.

<a id="features"></a>

## ✨ Features

| Feature | Where | What it solves |
|---|---|---|
| **Daily medication** | Home and Medication | Knowing what was given, what is missing and what is late |
| **Reminders and alerts** | Phone notifications | An alert at each dose time, another after 30 minutes if it was not marked, and the night before each appointment |
| **Appointments and visits** | Agenda | Next appointment and past ones, editable |
| **Who is in charge** | Family | Knowing who cares this week, and calling or messaging from the same screen |
| **Medical record and emergency** | Record and Emergency | Medical data, allergies and emergency numbers at hand |
| **Summary for the doctor** | Summary | Copying or sending a summary with medication and adherence |
| **Vital signs and history** | Vitals and History | Recording vital signs and reviewing the month's doses |
| **Light and dark mode** | Menu | Follows the phone's setting and respects the system text size |

<a id="screens"></a>

## 📱 Screens

Screenshots taken on an Android phone, with sample data for Marta.

### Home · daily dashboard

<p align="center"><img src="docs/screenshots/inicio.png" width="280" alt="Familycare Home screen"></p>

Shows the progress of the day (0 of 4 doses), the late dose with its **Mark as given** button and how late it is. If the family has already been notified, the notice time appears. Below are medications running out and the bar to switch sections.

### Medication · the week's doses

<p align="center"><img src="docs/screenshots/medicacion.png" width="280" alt="Familycare Medication screen"></p>

A weekly calendar with the doses given on each day and the selected day. Each dose shows its time, dose, instruction (for example, "On an empty stomach") and its status (**Late**, **Pending** or **Given**), with the button to mark it.

### Agenda · appointments and visits

<p align="center"><img src="docs/screenshots/agenda.png" width="280" alt="Familycare Agenda screen"></p>

Highlights the next appointment with date, time and instruction, and lists the past ones with the option to edit or delete. The **All**, **Appointments** and **Visits** filters separate the list by type.

### Family · in charge and notices

<p align="center"><img src="docs/screenshots/familia.png" width="280" alt="Familycare Family screen"></p>

Shows who is in charge of the care, with the **Call** and **Message** buttons. Below are the priority notices everyone in the group sees and the list of members.

---

## 🧱 Stack

| Layer | Technology |
|---|---|
| App | Expo SDK 58, React Native 0.88, Expo Router and TypeScript |
| Design | Bricolage Grotesque and Figtree typefaces; light and dark mode |
| Notifications | `expo-notifications`, local reminders for each dose |
| Server | Not in this repository. It connects through `EXPO_PUBLIC_API_URL` ([contract](docs/api-mobile.md)) |

<details>
<summary><b>🛠️ Installation and running on Windows</b></summary>

<a id="installation"></a>

**Requirements:** Node.js 20 or newer (tested with Node 24), Git. To build for Android: JDK 17 and Android Studio with the Android SDK. An Android phone with wireless debugging enabled, or an emulator.

1. **Install Node.js.** Download the LTS version from [nodejs.org](https://nodejs.org/) and keep the default options.
2. **Clone the repository** from PowerShell:
   ```powershell
   git clone https://github.com/Toomasmg/FamilyCare.git
   cd FamilyCare\mobile
   ```
3. **Install the dependencies:**
   ```powershell
   npm install
   ```
4. **Check that everything works:**
   ```powershell
   npm run typecheck
   npm test
   ```
5. **Create the environment file (optional).** Copy `.env.example` as `.env`. If you do not set the server URL, the app stores everything on the phone.

**How to run it** (from `mobile/`):

| What you want | Command |
|---|---|
| Development server (scan the QR code with Expo Go) | `npx expo start` |
| Web version in the browser | `npx expo start --web` |
| Build and install on a connected Android | `npx expo run:android` |

Notifications and other native modules **do not work in Expo Go**: to test them you need a development build (`npx expo run:android`). The web version has no local notifications.

To install the app on a phone without a cable, enable wireless debugging and connect with `adb pair` and `adb connect`.

</details>

<details>
<summary><b>⚙️ Environment variables</b></summary>

They are set in `mobile/.env`, which is never committed to the repository. They are documented in `mobile/.env.example`.

| Variable | What it is for |
|---|---|
| `EXPO_PUBLIC_API_URL` | Server address. If it is not set, the app works offline, with the data stored on the phone. |

There are no keys or passwords in the code.

</details>

<details>
<summary><b>🗂️ Project structure</b></summary>

```
FamilyCare/
├── mobile/                    Mobile app (Expo)
│   ├── src/app/               Screens (Expo Router): sign-in, sign-up, (tabs), (grupo)
│   ├── src/componentes/       Reusable components and the Add sheets
│   ├── src/dominio/           Business rules: doses, statuses, reminders, tests
│   ├── src/datos/             Repositories: local (phone) and API (server)
│   ├── src/estado/            Global state, notifications and clock
│   └── src/tema/              Colors, tones and typography
├── prototipo/                 Navigable web prototype (HTML, CSS and JS)
├── docs/
│   ├── api-mobile.md          Contract between the app and the server
│   ├── arquitectura.md        Layers and design patterns
│   ├── decisiones-de-diseno.md
│   ├── sistema_visual.md      Logo, colors, typography, grid and icons
│   ├── screenshots/           App screenshots
│   └── entrega/               Project documentation
└── README.md
```

Details about the app are in [`mobile/README.md`](mobile/README.md).

</details>

<details>
<summary><b>🌐 Web prototype</b></summary>

`prototipo/` contains the original navigable design. Open `prototipo/index.html` with a double click in Chrome or Edge. Nothing needs to be installed.

</details>

<details>
<summary><b>🤝 How to contribute</b></summary>

1. Create a branch from the base of the work, with a name that says what it does: `feature/short-name` or `fix/short-name`.
2. Before pushing, run in `mobile/`:
   ```powershell
   npm run typecheck
   npm test
   ```
3. Write commit messages that explain why the change was made.
4. Open a pull request with a short description: what changes, how it was tested, and screenshots if the visuals changed.

Before touching a screen, read [`docs/decisiones-de-diseno.md`](docs/decisiones-de-diseno.md): colors mean status, the text uses the formal "usted" form, and no status depends on color alone.

</details>

<a id="team"></a>

## 👥 Team

Developed by **Tomás Muñoz** and **Mateo Gomez**.

Task split in [`docs/LEEME_Mateo.md`](docs/LEEME_Mateo.md) (in Spanish).

---

<p align="center"><sub>Familycare · care and wellbeing for the family</sub></p>
