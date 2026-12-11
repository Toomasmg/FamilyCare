// Qué recordatorios corresponden en las próximas 48 h. Función pura, sin teléfono: la usa
// estado/notificaciones.ts para programarlos y dominio.test.ts para probarla.

import { medsDe } from './consultas.ts';
import { MINUTOS_TOLERANCIA } from './estados.ts';
import { fecha, iso, mas } from './fechas.ts';
import { clave, type EstadoCuidado } from './tipos.ts';

export type DatosRecordatorio = { tipo: 'toma' | 'alerta' | 'turno'; id: string; fecha: string };
type Datos = DatosRecordatorio;

/** Momento exacto de «AAAA-MM-DD» a las «HH:MM», en la hora del teléfono. */
const momento = (f: string, hora: string) => {
  const d = fecha(f);
  d.setHours(Number(hora.slice(0, 2)), Number(hora.slice(3, 5)), 0, 0);
  return d;
};

export type Programada = { cuando: Date; titulo: string; cuerpo: string; datos: Datos };

/** Qué hay que avisar en las próximas 48 h. Función pura: se prueba sin teléfono. */
export function aProgramar(e: EstadoCuidado, ahora: Date): Programada[] {
  const lista: Programada[] = [];
  const hoy = iso(ahora);
  for (const f of [hoy, mas(hoy, 1)]) {
    for (const m of medsDe(e, f)) {
      const k = clave(f, m.id);
      if (e.tomas[k] || e.omitidas[k]) continue;
      const a = momento(f, m.hora);
      const datos = { id: m.id, fecha: f };
      lista.push({ cuando: a, titulo: 'Es hora: ' + m.nombre + ' ' + m.dosis, cuerpo: [m.cuando, 'Para ' + e.persona].filter(Boolean).join(' · '), datos: { tipo: 'toma', ...datos } });
      lista.push({
        cuando: new Date(a.getTime() + (MINUTOS_TOLERANCIA + 1) * 60000),
        titulo: 'Atrasado: ' + m.nombre,
        cuerpo: 'Era a las ' + m.hora + ' y nadie lo marcó. ¿Ya se le dio a ' + e.persona + '?',
        datos: { tipo: 'alerta', ...datos },
      });
    }
  }
  for (const ev of e.eventos.filter((x) => x.tipo === 'Turno')) {
    const aviso = momento(mas(ev.fecha, -1), '20:00');
    lista.push({ cuando: aviso, titulo: 'Mañana: ' + ev.titulo, cuerpo: ev.detalle, datos: { tipo: 'turno', id: ev.id, fecha: ev.fecha } });
  }
  return lista.filter((p) => p.cuando > ahora).sort((a, b) => a.cuando.getTime() - b.cuando.getTime()).slice(0, 60);
}

