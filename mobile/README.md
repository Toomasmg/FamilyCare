# Familycare · app móvil

App en Expo (React Native) del diseño aprobado por la profesora (artifact «Familycare»). Están programadas todas las pantallas del diseño:

| # del diseño | Pantalla | Archivo |
|---|---|---|
| 01 | Pantalla de carga | `src/app/index.tsx` |
| 02 | Inicio de sesión | `src/app/ingreso.tsx` |
| 03 | Crear cuenta y grupo familiar (3 pasos, con código para invitar) | `src/app/registro.tsx` |
| 04 | Recuperar contraseña | `src/app/recuperar.tsx` |
| 05 | Nueva contraseña / Cambiar contraseña | `src/app/clave.tsx` |
| 07 | Inicio (claro y oscuro) | `src/app/(tabs)/inicio.tsx` |
| 08 | Recordatorio en pantalla bloqueada (toma, atraso y turno) | `src/app/(grupo)/recordatorio.tsx` |
| 14 | Medicación | `src/app/(tabs)/medicacion.tsx` |
| 16 | Agenda | `src/app/(tabs)/agenda.tsx` |
| 18 | Familia | `src/app/(tabs)/familia.tsx` |
| 19 | Ficha médica | `src/app/(grupo)/ficha.tsx` |
| 20 | Emergencia (107, 911, familia y datos para el médico) | `src/app/(grupo)/emergencia.tsx` |
| 21 | Historial del mes | `src/app/(grupo)/historial.tsx` |
| 22 | Signos vitales | `src/app/(grupo)/signos.tsx` |
| 23 | Resumen médico (copiar o mandar) | `src/app/(grupo)/resumen.tsx` |
| 24 | Notificaciones | `src/app/(grupo)/notificaciones.tsx` |
| 25 | Mi cuenta | `src/app/(grupo)/cuenta.tsx` |
| 26 | Ayuda, términos y privacidad | `src/app/ayuda.tsx` |
| — | Agregar (medicamento, visita, turno, signos, aviso), detalle de cada toma, motivo de no administración, ficha, números de emergencia, confirmaciones, invitar, menú | `src/componentes/hojas.tsx` |

Modo claro y oscuro (sigue al teléfono, se cambia desde el menú ☰), letra que respeta el tamaño elegido en el teléfono y toques de 44 px como mínimo.

**Recordatorios en el teléfono** (`src/estado/notificaciones.ts`, con `expo-notifications`): a la hora de cada toma pendiente de hoy y de mañana, otro a los 31 minutos si sigue sin marcarse, y la noche anterior a cada turno. La notificación de una toma trae «Marcar como administrado» y «Posponer 10 min», que funcionan sin abrir la app; tocarla abre el Recordatorio. Se reprograman solas con cada cambio. En la web no hay notificaciones locales.

Lo que depende del servidor de Tomás (ver [`../docs/api-mobile.md`](../docs/api-mobile.md)): validar contraseñas, mandar el correo de recuperación, unirse con códigos que no sean el de ejemplo y el aviso push a **toda** la familia cuando algo se atrasa (los recordatorios de arriba son de cada teléfono).

## Cómo correrla

```bash
cd mobile
npm install
npx expo start        # y escanear el QR con Expo Go, o tocar «a» para el emulador de Android
```

En el inicio de sesión, **«Ver la app de ejemplo»** carga la familia de Marta (la misma historia del prototipo web). También entra cualquier correo válido con cualquier contraseña: la validación real llega con el servidor.

En **Crear cuenta** se puede crear un grupo nuevo (arranca vacío, con su código) o unirse con el código `MARTA-4821` al grupo de ejemplo. Otro código da el error «No encontramos un grupo con ese código».

**Recordatorios:** en Expo Go llegan, pero sin los botones Marcar y Posponer, y Expo Go se cierra al tocarlos. Para probarlos hay que compilar la app (`npx expo run:android`, con el JDK 17 y el SDK de Android). En Windows, compilar desde una carpeta de ruta corta (por ejemplo, una copia en `C:\f`), porque si no, los archivos intermedios de C++ pasan los 260 caracteres y Gradle falla.

```bash
npm test              # pruebas del dominio (estados, comandos, semana, agenda)
npm run typecheck     # TypeScript
```

## Cómo está armada

```
src/
├── app/           Pantallas (Expo Router: cada archivo es una ruta)
│   ├── (tabs)/    Las cuatro secciones con barra inferior
│   └── (grupo)/   Pantallas internas; las dos carpetas piden sesión y grupo cargado
├── componentes/   Piezas de interfaz: botones, tarjetas, campos, hoja inferior, barra, íconos
├── dominio/       Reglas del cuidado, sin pantalla: tipos, estados, comandos, consultas, fechas
├── datos/         Repositorio: dónde se guarda (teléfono hoy, servidor mañana)
├── estado/        Almacén compartido y reloj
└── tema/          Colores claro/oscuro, tipografía y medidas
```

Las mismas capas y patrones que el prototipo web (ver `docs/arquitectura.md`), ahora con un archivo por responsabilidad:

| Patrón | Dónde | Para qué |
|---|---|---|
| **Repository** | `datos/repositorio.ts`, `repositorioLocal.ts`, `repositorioApi.ts` | Las pantallas no saben si los datos están en el teléfono o en AWS. Cambiar de uno a otro es definir `EXPO_PUBLIC_API_URL`. |
| **State** | `dominio/estados.ts` | Cada toma está en un estado (Administrado, Pendiente, Atrasado, No administrado, Programado) que sabe su color, su texto y si se puede marcar. |
| **Command** | `dominio/comandos.ts` | Cada acción de la familia (marcar, omitir, agendar…) es un objeto con su texto de confirmación. Por eso todas se pueden deshacer igual. |
| **Observer** | `estado/almacen.ts` (`useCuidado`) | Marcar una toma en Medicación actualiza Inicio solo. |
| **Singleton** | `estado/almacen.ts` (`almacen`) | Un solo estado compartido por toda la app. |

El contrato con el servidor está en [`../docs/api-mobile.md`](../docs/api-mobile.md).

## Del diseño al código

- Colores, tipografías (Bricolage Grotesque y Figtree), radios e íconos salen tal cual del diseño aprobado (`src/tema/colores.ts`, `src/componentes/Icono.tsx`).
- Logo y símbolo: exportados del mismo diseño (`assets/`).
- Los ejemplos de los campos llevan «Ej.:» delante (como en Crear cuenta del diseño) para que no se confundan con un dato ya cargado.
