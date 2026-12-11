// Fechas sin librerías: todo se maneja como texto AAAA-MM-DD y se convierte al mediodía para evitar
// saltos por cambio de horario.

export const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const DIAS_CORTOS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const MESES_CORTOS = MESES.map((m) => m.slice(0, 3));

const dos = (n: number) => String(n).padStart(2, '0');

export const iso = (d: Date) => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
export const fecha = (s: string) => new Date(s + 'T12:00:00');
export const mas = (s: string, dias: number) => {
  const d = fecha(s);
  d.setDate(d.getDate() + dias);
  return iso(d);
};
export const minutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
export const hhmm = (min: number) => dos(Math.floor(min / 60) % 24) + ':' + dos(((min % 60) + 60) % 60);
export const masMin = (hora: string, n: number) => hhmm(minutos(hora) + n);
export const diasEntre = (desde: string, hasta: string) => Math.round((fecha(hasta).getTime() - fecha(desde).getTime()) / 86400000);

/** «Miércoles 9 de diciembre» */
export const largo = (s: string) => {
  const d = fecha(s);
  return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
};

/** Lunes de la semana de la fecha. */
export const lunesDe = (s: string) => mas(s, -((fecha(s).getDay() + 6) % 7));

export const esHora = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
export const esFecha = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(fecha(s)) === s;

/**
 * Reloj de la app. Se inyecta para poder probar los estados a una hora fija
 * (la demo de la defensa usa 13:49 y 21:45, como el diseño).
 */
export type Reloj = { hoy: () => string; ahora: () => string };

export const relojReal: Reloj = {
  hoy: () => iso(new Date()),
  ahora: () => hhmm(new Date().getHours() * 60 + new Date().getMinutes()),
};

export const relojFijo = (hoy: string, ahora: string): Reloj => ({ hoy: () => hoy, ahora: () => ahora });
