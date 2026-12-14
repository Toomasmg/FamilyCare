# Contrato entre la app móvil y el servidor

Para Tomás: esto es lo que la app espera del servidor en AWS. La app ya funciona sin servidor (guarda todo en el teléfono); cuando el servidor esté, se define `EXPO_PUBLIC_API_URL` en `mobile/.env` y la app pasa a usarlo sin cambiar ninguna pantalla.

El código del lado de la app está en `mobile/src/datos/repositorioApi.ts`.

## Autenticación

Token tipo Bearer. La app lo guarda en el teléfono y lo manda en cada pedido: `Authorization: Bearer <token>`.
Si el servidor responde `401`, la app pide volver a iniciar sesión.

## Endpoints

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| `POST` | `/sesion` | `{ "correo": "...", "clave": "..." }` | `200 { "token": "...", "estado": EstadoCuidado \| null }` · `401` si los datos no coinciden |
| `GET` | `/grupo` | — | `200 EstadoCuidado` |
| `PUT` | `/grupo` | `EstadoCuidado` | `204` |
| `POST` | `/cuenta` | `{ "nombre", "correo", "clave", "persona"? , "codigo"? }` | `200 { "token", "estado": EstadoCuidado }` · `409` si el correo ya tiene cuenta · `404` si el código no existe |
| `POST` | `/cuenta/recuperar` | `{ "correo": "..." }` | `204` (también si el correo no existe, para no revelar cuentas) |
| `PUT` | `/cuenta/clave` | `{ "actual": "..." \| null, "nueva": "..." }` | `204` · `401` si la actual no coincide |
| `DELETE` | `/cuenta` | — | `204` |

`estado: null` en `/sesion` quiere decir que la cuenta todavía no tiene grupo familiar.

`POST /cuenta` lleva `persona` (crea un grupo nuevo para cuidar a esa persona, con un código como `ROSA-5022`) **o** `codigo` (se une al grupo de ese código). En `PUT /cuenta/clave`, `actual: null` llega desde el enlace del correo: ahí el token es el del enlace, que vence a los 30 minutos.

Es el mínimo para que funcione el núcleo. Más adelante conviene partir `PUT /grupo` en pedidos chicos (`POST /tomas`, `POST /eventos`, …): los comandos de la app (`mobile/src/dominio/comandos.ts`) ya están separados uno por acción, así que cada uno se puede mandar por su lado.

## EstadoCuidado

Definido en `mobile/src/dominio/tipos.ts`. Fechas `AAAA-MM-DD`, horas `HH:MM`, en la hora local de la familia.

```json
{
  "version": 1,
  "usuario": "Tomás",
  "persona": "Marta",
  "cuidador": "Lucía",
  "creador": "Tomás",
  "codigo": "MARTA-4821",
  "integrantes": [
    { "nombre": "Lucía", "telefono": "261 555 0199" },
    { "nombre": "Tomás", "telefono": null }
  ],
  "meds": [
    { "id": "lev", "nombre": "Levotiroxina", "dosis": "50 mcg", "hora": "07:00", "cuando": "En ayunas", "stock": 26, "desde": "2026-10-12", "solo": null }
  ],
  "tomas":    { "2026-12-11 lev": { "quien": "Lucía", "hora": "07:05" } },
  "omitidas": { "2026-12-11 ato": { "quien": "Tomás", "hora": "21:40", "motivo": "Rechazó el medicamento" } },
  "eventos": [
    { "id": "e1", "tipo": "Turno", "fecha": "2026-12-13", "titulo": "Control de cardiología", "detalle": "10:30 · Acompaña Lucía · Hospital Central, 2.º piso" }
  ],
  "avisos": [
    { "id": "a1", "titulo": "Actualización de dosis: Enalapril", "detalle": "Lucía: la dosis ahora es 10 mg.", "urgente": true, "leido": false }
  ],
  "ficha": {
    "edad": "78", "sangre": "A+", "alergias": "Penicilina", "condiciones": "Hipertensión, Diabetes tipo 2",
    "medico": "Dra. Paula Ríos · 261 555 0101", "obra": "PAMI", "contacto": "Lucía", "contactoTel": "261 555 0199"
  },
  "signos": [
    { "id": "s1", "fecha": "2026-12-11", "hora": "09:00", "presion": "12/8", "glucemia": "104", "temperatura": "36,5", "quien": "Lucía" }
  ],
  "urgencias": { "num1Nombre": "Emergencias médicas", "num1": "107", "num2Nombre": "Policía y bomberos", "num2": "911" }
}
```

| Campo | Qué es |
|---|---|
| `usuario` | Quién usa la app en ese teléfono (lo completa el servidor según el token). |
| `meds[].stock` | Unidades en casa; `null` si no se lleva la cuenta. Marcar una toma descuenta una. |
| `meds[].solo` | Si tiene fecha, la toma es de ese único día. |
| `tomas` / `omitidas` | Clave `"<fecha> <id del medicamento>"`. Una toma está en una de las dos o en ninguna (pendiente). |
| `ficha` | Todo texto libre y opcional; `condiciones` separadas por comas. |
| `signos` | De la más nueva a la más vieja. Un valor vacío (`""`) no se midió. |
| `urgencias` | Los números del botón SOS. Si falta, la app usa 107 y 911. |

Un estado sin `ficha`, `signos` o `urgencias` (guardado por la versión anterior) la app lo completa sola (`completar` en `tipos.ts`).

## Qué calcula la app y qué tiene que hacer el servidor

La app calcula sola los estados (Administrado, Pendiente, Atrasado, No administrado, Programado) a partir de la hora: no hace falta guardarlos.

Lo que la app **no** puede hacer y queda del lado del servidor:

- **Avisar a la familia** cuando una toma pasa 30 minutos sin marcarse (notificación push). La app muestra «Se avisó a la familia a las 21:30», pero el envío lo hace el servidor.
- Validar la contraseña, crear cuentas, mandar el correo para recuperar la contraseña y unir a alguien con el código de invitación.

Los recordatorios de cada teléfono (la hora de la toma, el atraso a los 30 minutos y el turno de mañana) ya los programa la app sola con notificaciones locales; el servidor solo tiene que sumar el aviso push a los **otros** integrantes.
- Resolver dos cambios al mismo tiempo desde dos teléfonos (hoy el último `PUT` gana).
