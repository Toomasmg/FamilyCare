// Recordatorios en el teléfono (expo-notifications). Se reprograman cada vez que cambia el estado:
// - a la hora de cada toma pendiente de hoy y de mañana («Es hora del medicamento»),
// - 30 minutos después, si sigue sin marcarse («Atrasado»; MINUTOS_TOLERANCIA, igual que el estado Atrasada),
// - la noche anterior a cada turno médico, a las 20:00.
// La notificación de una toma trae «Marcar como administrado» y «Posponer 10 min», que funcionan sin abrir la app.
// En la web no hay notificaciones locales: todo esto no hace nada.

import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';
import * as C from '../dominio/comandos';
import { aProgramar, type DatosRecordatorio as Datos } from '../dominio/recordatorios';
import type { EstadoCuidado, Medicamento } from '../dominio/tipos';
import { almacen } from './almacen';

const ACTIVAS = Platform.OS !== 'web';
const CATEGORIA_TOMA = 'toma';
// Canal nuevo: Android no actualiza los ajustes de un canal ya creado en el teléfono.
const CANAL = 'tomas-v2';

let permiso: boolean | null = null;

async function pedirPermiso() {
  if (permiso !== null) return permiso;
  const actual = await Notifications.getPermissionsAsync();
  permiso = actual.granted || (await Notifications.requestPermissionsAsync()).granted;
  return permiso;
}

/** Una vez, al abrir la app: canal de Android, botones de la notificación y qué hacer al tocarla. */
export async function prepararNotificaciones() {
  if (!ACTIVAS) return () => {};
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  // Cada paso por separado: si uno falla (p. ej. en Expo Go), los otros siguen.
  if (Platform.OS === 'android') {
    // 6 = AndroidImportance.HIGH. El enum no se exporta en el índice del paquete: en ejecución vale undefined
    // y Android rechaza el canal (lo encontró la prueba en el emulador).
    await Notifications.setNotificationChannelAsync(CANAL, { name: 'Medicación y turnos', importance: 6 as Notifications.NotificationChannelInput['importance'], vibrationPattern: [0, 300, 200, 300], lockscreenVisibility: 1 as Notifications.NotificationChannelInput['lockscreenVisibility'], enableLights: true, showBadge: true })
      .catch(() => {});
  }
  await Notifications.setNotificationCategoryAsync(CATEGORIA_TOMA, [
    { identifier: 'marcar', buttonTitle: 'Marcar como administrado', options: { opensAppToForeground: false } },
    { identifier: 'posponer', buttonTitle: 'Posponer 10 min', options: { opensAppToForeground: false } },
  ]).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener((r) => responder(r));
  const ultima = await Notifications.getLastNotificationResponseAsync().catch(() => null);
  if (ultima) responder(ultima);
  return () => sub.remove();
}

function responder(r: Notifications.NotificationResponse) {
  const d = r.notification.request.content.data as Partial<Datos> | undefined;
  const e = almacen.obtener().estado;
  if (!d?.id || !d.fecha || !e) return;
  const med = e.meds.find((m) => m.id === d.id);
  if (r.actionIdentifier === 'marcar' && med) {
    almacen.ejecutar(C.marcarToma(med, d.fecha, e.usuario, almacen.reloj.ahora()));
    return;
  }
  if (r.actionIdentifier === 'posponer' && med) {
    posponer(med, d.fecha, e.persona);
    return;
  }
  router.push({ pathname: '/recordatorio', params: { tipo: d.tipo ?? 'toma', id: d.id, fecha: d.fecha } });
}

let pendiente: ReturnType<typeof setTimeout> | null = null;

/** Borra lo programado y lo vuelve a armar. Espera un segundo para juntar varios cambios seguidos. */
export function reprogramar(e: EstadoCuidado | null) {
  if (!ACTIVAS) return;
  if (pendiente) clearTimeout(pendiente);
  pendiente = setTimeout(async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!e || !(await pedirPermiso())) return;
      for (const p of aProgramar(e, new Date())) {
        await Notifications.scheduleNotificationAsync({
          content: { title: p.titulo, body: p.cuerpo, data: p.datos, categoryIdentifier: p.datos.tipo === 'turno' ? undefined : CATEGORIA_TOMA, sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: p.cuando, channelId: CANAL },
        });
      }
    } catch {
      // Sin permiso o sin soporte: la app sigue funcionando; los avisos se ven en Inicio y en Notificaciones.
    }
  }, 1000);
}

export function posponer(med: Medicamento, f: string, persona: string) {
  if (!ACTIVAS) return;
  Notifications.scheduleNotificationAsync({
    content: { title: 'Recordatorio: ' + med.nombre + ' ' + med.dosis, body: 'Lo pospuso hace 10 minutos. Para ' + persona + '.', data: { tipo: 'toma', id: med.id, fecha: f }, categoryIdentifier: CATEGORIA_TOMA, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 600, channelId: CANAL },
  }).catch(() => {});
}
