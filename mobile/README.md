# Familycare · app móvil

App en Expo (React Native) del diseño aprobado por la profesora (artifact «Familycare», 23 pantallas). Esta primera etapa programa el **núcleo**: lo que una familia usa todos los días.

| # del diseño | Pantalla | Archivo |
|---|---|---|
| 01 | Pantalla de carga | `src/app/index.tsx` |
| 02 | Inicio de sesión | `src/app/ingreso.tsx` |
| 07 | Inicio | `src/app/(tabs)/inicio.tsx` |
| 14 | Medicación | `src/app/(tabs)/medicacion.tsx` |
| 16 | Agenda | `src/app/(tabs)/agenda.tsx` |
| 18 | Familia | `src/app/(tabs)/familia.tsx` |
| — | Agregar (medicamento, visita, turno, aviso), detalle de cada toma, motivo de no administración, confirmaciones, invitar, menú | `src/componentes/hojas.tsx` |

Modo claro y oscuro (sigue al teléfono, se cambia desde el menú ☰), letra que respeta el tamaño elegido en el teléfono y toques de 44 px como mínimo.

Quedan para la próxima etapa: crear cuenta y grupo familiar, recuperar contraseña, notificaciones, recordatorio en pantalla bloqueada, emergencia completa, historial del mes, ficha médica, signos vitales, resumen para el médico, mi cuenta y ayuda.

## Cómo correrla

```bash
cd mobile
npm install
npx expo start        # y escanear el QR con Expo Go, o tocar «a» para el emulador de Android
```

En el inicio de sesión, **«Ver la app de ejemplo»** carga la familia de Marta (la misma historia del prototipo web). También entra cualquier correo válido con cualquier contraseña: la validación real llega con el servidor.

```bash
npm test              # pruebas del dominio (estados, comandos, semana, agenda)
npm run typecheck     # TypeScript
```

## Cómo está armada

```
src/
├── app/           Pantallas (Expo Router: cada archivo es una ruta)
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
