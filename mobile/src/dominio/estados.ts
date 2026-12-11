// Patrón State: cada toma está en uno de cinco estados y cada estado sabe cómo se muestra y qué se
// puede hacer con él. Las pantallas no preguntan «si está atrasada, pintá de rojo»: le piden al
// estado su tono y su texto. Agregar un estado nuevo es agregar un objeto acá.

import { minutos } from './fechas.ts';
import { clave, type EstadoCuidado, type Medicamento } from './tipos.ts';

/** Minutos después del horario en los que una toma sigue «pendiente»; después, «atrasada» y se avisa a la familia. */
export const MINUTOS_TOLERANCIA = 30;
/** Si se marca con más de esta anticipación, se pide confirmar. */
export const MINUTOS_ANTICIPO = 60;

export type Tono = 'ok' | 'aviso' | 'alerta' | 'programado';
export type ClaveEstado = 'tomada' | 'pendiente' | 'atrasada' | 'omitida' | 'programado';

export type EstadoToma = {
  clave: ClaveEstado;
  tono: Tono;
  /** Se puede marcar como administrado (solo el día de hoy). */
  marcable: boolean;
  /** Se puede corregir (volver a pendiente). */
  corregible: boolean;
  texto: (ctx: ContextoToma) => string;
};

export type ContextoToma = { e: EstadoCuidado; fecha: string; hoy: string; med: Medicamento };

const TOMADA: EstadoToma = {
  clave: 'tomada', tono: 'ok', marcable: false, corregible: true,
  texto: ({ e, fecha, med }) => {
    const r = e.tomas[clave(fecha, med.id)];
    return 'Administrado por ' + r.quien + ' · ' + r.hora;
  },
};

const OMITIDA: EstadoToma = {
  clave: 'omitida', tono: 'alerta', marcable: false, corregible: true,
  texto: ({ e, fecha, med }) => 'No administrado · ' + e.omitidas[clave(fecha, med.id)].motivo,
};

const PENDIENTE: EstadoToma = {
  clave: 'pendiente', tono: 'aviso', marcable: true, corregible: false,
  texto: () => 'Pendiente',
};

const ATRASADA: EstadoToma = {
  clave: 'atrasada', tono: 'alerta', marcable: true, corregible: false,
  texto: ({ fecha, hoy }) => (fecha < hoy ? 'No administrado' : 'Atrasado'),
};

const PROGRAMADO: EstadoToma = {
  clave: 'programado', tono: 'programado', marcable: false, corregible: false,
  texto: () => 'Programado',
};

export const ESTADOS: Record<ClaveEstado, EstadoToma> = {
  tomada: TOMADA, omitida: OMITIDA, pendiente: PENDIENTE, atrasada: ATRASADA, programado: PROGRAMADO,
};

/** Decide el estado de una toma en una fecha, a la hora indicada. */
export function estadoDe(e: EstadoCuidado, fecha: string, med: Medicamento, hoy: string, ahora: string): EstadoToma {
  const k = clave(fecha, med.id);
  if (e.tomas[k]) return TOMADA;
  if (e.omitidas[k]) return OMITIDA;
  if (fecha > hoy) return PROGRAMADO;
  if (fecha < hoy) return ATRASADA;
  // Un día pasado sin marcar ya no se puede marcar; hoy sí.
  return minutos(ahora) - minutos(med.hora) >= MINUTOS_TOLERANCIA ? ATRASADA : PENDIENTE;
}

/** La marca solo se ofrece hoy: los días pasados se corrigen desde el historial. */
export const sePuedeMarcar = (estado: EstadoToma, fecha: string, hoy: string) => estado.marcable && fecha === hoy;
