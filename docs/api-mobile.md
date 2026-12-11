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

`estado: null` en `/sesion` quiere decir que la cuenta todavía no tiene grupo familiar.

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
  ]
}
```

| Campo | Qué es |
|---|---|
| `usuario` | Quién usa la app en ese teléfono (lo completa el servidor según el token). |
| `meds[].stock` | Unidades en casa; `null` si no se lleva la cuenta. Marcar una toma descuenta una. |
| `meds[].solo` | Si tiene fecha, la toma es de ese único día. |
| `tomas` / `omitidas` | Clave `"<fecha> <id del medicamento>"`. Una toma está en una de las dos o en ninguna (pendiente). |

## Qué calcula la app y qué tiene que hacer el servidor

La app calcula sola los estados (Administrado, Pendiente, Atrasado, No administrado, Programado) a partir de la hora: no hace falta guardarlos.

Lo que la app **no** puede hacer y queda del lado del servidor:

- **Avisar a la familia** cuando una toma pasa 30 minutos sin marcarse (notificación push). La app muestra «Se avisó a la familia a las 21:30», pero el envío lo hace el servidor.
- Validar la contraseña, crear cuentas y unir a alguien con el código de invitación.
- Resolver dos cambios al mismo tiempo desde dos teléfonos (hoy el último `PUT` gana).
