// Modelo del cuidado de una persona. Es el mismo contrato que va a usar el servidor (ver docs/api-mobile.md).
// Fechas en formato ISO corto (AAAA-MM-DD) y horas en HH:MM, siempre en la hora local de la familia.

export type Medicamento = {
  id: string;
  nombre: string;
  dosis: string;
  hora: string;
  cuando: string;
  /** Unidades que quedan en casa; null si no se lleva la cuenta. */
  stock: number | null;
  /** Primer día del plan. */
  desde: string;
  /** Si no es null, la toma es de un solo día (no se repite). */
  solo: string | null;
};

/** Toma administrada: quién y a qué hora la marcó. */
export type Registro = { quien: string; hora: string };

/** Toma que no se administró, con su motivo visible para la familia. */
export type Omision = { quien: string; hora: string; motivo: string };

export type TipoEvento = 'Turno' | 'Visita';

export type Evento = {
  id: string;
  tipo: TipoEvento;
  fecha: string;
  titulo: string;
  /** Turno: «10:30 · Acompaña Lucía · Sanatorio». Visita: la observación. */
  detalle: string;
};

export type Aviso = {
  id: string;
  titulo: string;
  detalle: string;
  urgente: boolean;
  leido: boolean;
};

export type Integrante = {
  nombre: string;
  telefono: string | null;
};

export type EstadoCuidado = {
  version: 1;
  /** Quien usa la app en este teléfono. */
  usuario: string;
  /** La persona cuidada. */
  persona: string;
  /** Quien está a cargo esta semana. */
  cuidador: string;
  creador: string;
  codigo: string;
  integrantes: Integrante[];
  meds: Medicamento[];
  /** Clave «AAAA-MM-DD id» → registro. */
  tomas: Record<string, Registro>;
  omitidas: Record<string, Omision>;
  eventos: Evento[];
  avisos: Aviso[];
};

export const clave = (fecha: string, id: string) => fecha + ' ' + id;
