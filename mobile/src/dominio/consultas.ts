// Consultas sobre el estado: lo que cada pantalla necesita mostrar, calculado en un solo lugar.

import { estadoDe, type EstadoToma } from './estados.ts';
import { diasEntre, fecha, lunesDe, mas, minutos } from './fechas.ts';
import { clave, type EstadoCuidado, type Evento, type Medicamento } from './tipos.ts';

export const UMBRAL_REPONER = 7;

/** Medicamentos que corresponden a una fecha, ordenados por horario. */
export function medsDe(e: EstadoCuidado, f: string): Medicamento[] {
  return e.meds
    .filter((m) => (m.solo ? m.solo === f : f >= m.desde))
    .sort((a, b) => a.hora.localeCompare(b.hora));
}

export type Toma = { med: Medicamento; estado: EstadoToma };

export function tomasDe(e: EstadoCuidado, f: string, hoy: string, ahora: string): Toma[] {
  return medsDe(e, f).map((med) => ({ med, estado: estadoDe(e, f, med, hoy, ahora) }));
}

export type ResumenDia = {
  tomas: Toma[];
  administradas: number;
  omitidas: number;
  /** La primera toma de hoy que falta resolver (ni dada ni omitida). */
  proxima: Toma | null;
  /** Minutos que faltan para la próxima (negativo si ya pasó). */
  falta: number;
};

export function resumenDe(e: EstadoCuidado, hoy: string, ahora: string): ResumenDia {
  const tomas = tomasDe(e, hoy, hoy, ahora);
  const proxima = tomas.find((t) => t.estado.clave === 'pendiente' || t.estado.clave === 'atrasada') ?? null;
  return {
    tomas,
    administradas: tomas.filter((t) => t.estado.clave === 'tomada').length,
    omitidas: tomas.filter((t) => t.estado.clave === 'omitida').length,
    proxima,
    falta: proxima ? minutos(proxima.med.hora) - minutos(ahora) : 0,
  };
}

/** «Faltan 1 h 11 min» / «Demora de 25 min» */
export function lapso(falta: number) {
  const abs = Math.abs(falta);
  const texto = (abs >= 60 ? Math.floor(abs / 60) + ' h ' : '') + (abs % 60) + ' min';
  return falta >= 0 ? 'Faltan ' + texto : 'Demora de ' + texto;
}

export type DiaSemana = { fecha: string; tono: 'ok' | 'alerta' | 'plata' };

export function semanaDe(e: EstadoCuidado, dia: string, hoy: string, ahora: string): DiaSemana[] {
  const lunes = lunesDe(dia);
  return [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const f = mas(lunes, i);
    const estados = tomasDe(e, f, hoy, ahora).map((t) => t.estado.clave);
    const tono = !estados.length ? 'plata'
      : estados.includes('atrasada') || estados.includes('omitida') ? 'alerta'
      : estados.every((x) => x === 'tomada') ? 'ok' : 'plata';
    return { fecha: f, tono };
  });
}

export const FRANJAS: [string, number, number][] = [['Mañana', 0, 720], ['Tarde', 720, 1140], ['Noche', 1140, 1440]];

export function porFranja(tomas: Toma[]) {
  return FRANJAS.map(([nombre, desde, hasta]) => ({
    nombre,
    tomas: tomas.filter((t) => minutos(t.med.hora) >= desde && minutos(t.med.hora) < hasta),
  })).filter((g) => g.tomas.length);
}

/** Próximos primero (del más cercano al más lejano), después los anteriores (del más reciente). */
export function eventosOrdenados(e: EstadoCuidado, hoy: string, filtro: 'todo' | Evento['tipo']): Evento[] {
  return e.eventos
    .filter((x) => filtro === 'todo' || x.tipo === filtro)
    .slice()
    .sort((a, b) => {
      const pa = a.fecha < hoy, pb = b.fecha < hoy;
      if (pa !== pb) return pa ? 1 : -1;
      return pa ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha);
    });
}

export function proximoTurno(e: EstadoCuidado, hoy: string): Evento | null {
  return e.eventos.filter((x) => x.tipo === 'Turno' && x.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha))[0] ?? null;
}

/** «Hoy», «Mañana», «En 3 días» */
export function cuantoFalta(desde: string, hasta: string) {
  const n = diasEntre(desde, hasta);
  return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : 'En ' + n + ' días';
}

export const porTerminarse = (m: Medicamento) => typeof m.stock === 'number' && m.stock <= UMBRAL_REPONER;
export const quedan = (m: Medicamento) =>
  !m.stock ? 'Sin unidades' : m.stock === 1 ? 'Queda 1 unidad' : 'Quedan ' + m.stock + ' unidades';

export const avisoUrgente = (e: EstadoCuidado) => e.avisos.find((a) => a.urgente && !a.leido) ?? null;

export const registroDe = (e: EstadoCuidado, f: string, id: string) => e.tomas[clave(f, id)] ?? null;
export const omisionDe = (e: EstadoCuidado, f: string, id: string) => e.omitidas[clave(f, id)] ?? null;

/** Día y mes cortos para las fichas de fecha: { dia: 11, mes: 'dic' } */
export const diaMes = (f: string) => ({ dia: fecha(f).getDate(), mes: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][fecha(f).getMonth()] });
