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

/** Ficha médica de la persona cuidada. Todo texto libre: la familia completa lo que sabe. */
export type Ficha = {
  edad: string;
  sangre: string;
  alergias: string;
  /** Separadas por comas. */
  condiciones: string;
  /** «Dra. Paula Ríos · 261 555 0101» */
  medico: string;
  obra: string;
  contacto: string;
  contactoTel: string;
};

/** Una medición de signos vitales. Los campos vacíos no se midieron. */
export type Signo = {
  id: string;
  fecha: string;
  hora: string;
  /** «12/8» (máxima/mínima, en cmHg como se dice en casa). */
  presion: string;
  /** mg/dL */
  glucemia: string;
  /** °C, con coma decimal. */
  temperatura: string;
  quien: string;
};

/** Los dos números del botón SOS. Por defecto, los de Argentina. */
export type Urgencias = { num1Nombre: string; num1: string; num2Nombre: string; num2: string };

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
  ficha: Ficha;
  signos: Signo[];
  urgencias: Urgencias;
};

export const FICHA_VACIA: Ficha = { edad: '', sangre: '', alergias: '', condiciones: '', medico: '', obra: '', contacto: '', contactoTel: '' };
export const URGENCIAS: Urgencias = { num1Nombre: 'Emergencias médicas', num1: '107', num2Nombre: 'Policía y bomberos', num2: '911' };

/** Un estado guardado por una versión anterior de la app (sin ficha, signos ni números) se completa. */
export function completar(e: EstadoCuidado): EstadoCuidado {
  return { ...e, ficha: { ...FICHA_VACIA, ...e.ficha }, signos: e.signos ?? [], urgencias: { ...URGENCIAS, ...e.urgencias } };
}

export const clave = (fecha: string, id: string) => fecha + ' ' + id;
