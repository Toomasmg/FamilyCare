// Consultas sobre el estado: lo que cada pantalla necesita mostrar, calculado en un solo lugar.

import { estadoDe, type EstadoToma } from './estados.ts';
import { diasEntre, fecha, iso, lunesDe, mas, MESES, MESES_CORTOS, minutos } from './fechas.ts';
import { clave, type EstadoCuidado, type Evento, type Medicamento, type Signo } from './tipos.ts';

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
  const horas = Math.floor(abs / 60);
  const texto = [horas ? horas + ' h' : '', abs % 60 || !horas ? (abs % 60) + ' min' : ''].filter(Boolean).join(' ');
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

// ── Historial ──────────────────────────────────────────────────────────────────────────────────

export type MarcaDia = 'ok' | 'alerta' | 'nada';
export type DiaHistorial = { fecha: string; num: number; marca: MarcaDia; hoy: boolean };
export type Faltante = { fecha: string; med: Medicamento; detalle: string };

export type Historial = {
  /** «diciembre de 2026» */
  mesTitulo: string;
  /** Período cerrado: del 1 al día anterior a hoy (o el mes entero si ya pasó). */
  periodo: string;
  administradas: number;
  total: number;
  /** 0 a 100; null si en el período no había medicamentos. */
  cumplimiento: number | null;
  diasCompletos: number;
  diasConMeds: number;
  /** Lugares vacíos antes del día 1 para que el lunes quede en la primera columna. */
  hueco: number;
  dias: DiaHistorial[];
  faltantes: Faltante[];
};

/** Mes de `hoy` corrido `desplazamiento` meses (−1: el anterior). Cuenta solo días cerrados: hoy todavía está en curso. */
export function historialDe(e: EstadoCuidado, hoy: string, ahora: string, desplazamiento = 0): Historial {
  const base = fecha(hoy);
  const primero = new Date(base.getFullYear(), base.getMonth() + desplazamiento, 1, 12);
  const largoMes = new Date(primero.getFullYear(), primero.getMonth() + 1, 0).getDate();
  const dias: DiaHistorial[] = [];
  const faltantes: Faltante[] = [];
  let administradas = 0, total = 0, diasCompletos = 0, diasConMeds = 0, ultimoCerrado = 0;
  for (let n = 1; n <= largoMes; n++) {
    const f = iso(new Date(primero.getFullYear(), primero.getMonth(), n, 12));
    const cerrado = f < hoy;
    const tomas = cerrado ? tomasDe(e, f, hoy, ahora) : [];
    const dadas = tomas.filter((t) => t.estado.clave === 'tomada').length;
    if (cerrado) ultimoCerrado = n;
    if (tomas.length) {
      diasConMeds++;
      administradas += dadas;
      total += tomas.length;
      if (dadas === tomas.length) diasCompletos++;
      for (const t of tomas) {
        if (t.estado.clave === 'tomada') continue;
        const o = e.omitidas[clave(f, t.med.id)];
        faltantes.push({ fecha: f, med: t.med, detalle: t.med.hora + ' · ' + (o ? o.motivo + ' (' + o.quien + ')' : 'Nadie lo marcó') });
      }
    }
    dias.push({ fecha: f, num: n, marca: !tomas.length ? 'nada' : dadas === tomas.length ? 'ok' : 'alerta', hoy: f === hoy });
  }
  const mes = MESES[primero.getMonth()];
  return {
    mesTitulo: mes + ' de ' + primero.getFullYear(),
    periodo: ultimoCerrado ? (ultimoCerrado === 1 ? '1 de ' + mes : 'Del 1 al ' + ultimoCerrado + ' de ' + mes) : 'Sin días cerrados',
    administradas,
    total,
    cumplimiento: total ? Math.round((100 * administradas) / total) : null,
    diasCompletos,
    diasConMeds,
    hueco: (primero.getDay() + 6) % 7,
    dias,
    faltantes: faltantes.reverse(),
  };
}

// ── Notificaciones ─────────────────────────────────────────────────────────────────────────────

export type Notificacion = { id: string; titulo: string; detalle: string; tono: 'alerta' | 'aviso' | 'ok' | 'info'; ruta: string };
export type GrupoNotificaciones = { nombre: string; items: Notificacion[] };

/** Lo que la familia tiene que saber, agrupado: primero lo que pide atención, después lo que pasó hoy. */
export function notificacionesDe(e: EstadoCuidado, hoy: string, ahora: string): GrupoNotificaciones[] {
  const atencion: Notificacion[] = [];
  const hoyLista: Notificacion[] = [];
  for (const t of tomasDe(e, hoy, hoy, ahora)) {
    if (t.estado.clave === 'atrasada') {
      atencion.push({ id: 'atr-' + t.med.id, titulo: t.med.nombre + ' está atrasado', detalle: 'Era a las ' + t.med.hora + '. Nadie lo marcó todavía.', tono: 'alerta', ruta: '/medicacion' });
    }
    const r = e.tomas[clave(hoy, t.med.id)];
    if (r) hoyLista.push({ id: 'reg-' + t.med.id, titulo: r.quien + ' marcó ' + t.med.nombre, detalle: 'Administrado a las ' + r.hora, tono: 'ok', ruta: '/medicacion' });
    const o = e.omitidas[clave(hoy, t.med.id)];
    if (o) hoyLista.push({ id: 'omi-' + t.med.id, titulo: t.med.nombre + ' no se administró', detalle: o.motivo + ' · ' + o.quien + ', ' + o.hora, tono: 'alerta', ruta: '/medicacion' });
  }
  for (const a of e.avisos.filter((x) => !x.leido)) {
    atencion.push({ id: 'avi-' + a.id, titulo: a.titulo, detalle: a.detalle, tono: a.urgente ? 'alerta' : 'info', ruta: '/familia' });
  }
  for (const m of e.meds.filter(porTerminarse)) {
    atencion.push({ id: 'rep-' + m.id, titulo: 'Reponer ' + m.nombre, detalle: quedan(m) + '.', tono: 'aviso', ruta: '/medicacion' });
  }
  for (const ev of e.eventos.filter((x) => x.tipo === 'Turno' && x.fecha >= hoy && diasEntre(hoy, x.fecha) <= 3)) {
    atencion.push({ id: 'tur-' + ev.id, titulo: ev.titulo, detalle: cuantoFalta(hoy, ev.fecha) + ' · ' + ev.detalle, tono: 'info', ruta: '/agenda' });
  }
  for (const s of e.signos.filter((x) => x.fecha === hoy)) {
    hoyLista.push({ id: 'sig-' + s.id, titulo: s.quien + ' registró signos vitales', detalle: textoSigno(s) + ' · ' + s.hora, tono: 'info', ruta: '/signos' });
  }
  return [
    { nombre: 'Necesitan atención', items: atencion },
    { nombre: 'Hoy', items: hoyLista.sort((a, b) => b.detalle.slice(-5).localeCompare(a.detalle.slice(-5))) },
  ].filter((g) => g.items.length);
}

// ── Signos vitales y resumen médico ────────────────────────────────────────────────────────────

/** «Presión 12/8 · Glucemia 104 · 36,5 °C» (solo lo que se midió). */
export function textoSigno(s: Signo) {
  return [s.presion && 'Presión ' + s.presion, s.glucemia && 'Glucemia ' + s.glucemia, s.temperatura && s.temperatura + ' °C'].filter(Boolean).join(' · ');
}

/** El último valor registrado de cada medida, aunque venga de mediciones distintas. */
export function ultimosSignos(e: EstadoCuidado) {
  const ultimo = (k: 'presion' | 'glucemia' | 'temperatura') => e.signos.find((s) => s[k]) ?? null;
  return ([['presion', 'Presión', 'cmHg'], ['glucemia', 'Glucemia', 'mg/dL'], ['temperatura', 'Temperatura', '°C']] as const).map(([k, rotulo, unidad]) => {
    const s = ultimo(k);
    return { clave: k, rotulo, unidad, valor: s ? s[k] : '—', cuando: s ? s.fecha + ' ' + s.hora : null };
  });
}

export const condicionesDe = (e: EstadoCuidado) => e.ficha.condiciones.split(',').map((x) => x.trim()).filter(Boolean);

/** «Marta, 78 años» */
export const personaEdad = (e: EstadoCuidado) => e.persona + (e.ficha.edad ? ', ' + e.ficha.edad + ' años' : '');

/** Texto para copiar o mandar al médico. Sin datos de la familia que el médico no necesita. */
export function resumenMedico(e: EstadoCuidado, hoy: string, ahora: string): string {
  const f = e.ficha;
  const h = historialDe(e, hoy, ahora);
  const corto = (x: string) => fecha(x).getDate() + ' ' + MESES_CORTOS[fecha(x).getMonth()];
  const lineas = [
    'Resumen de ' + personaEdad(e) + ' · Familycare',
    [f.sangre && 'Grupo ' + f.sangre, f.obra && 'Obra social: ' + f.obra].filter(Boolean).join(' · '),
    'Alergias: ' + (f.alergias || 'ninguna conocida'),
    condicionesDe(e).length ? 'Condiciones: ' + condicionesDe(e).join(', ') : '',
    '',
    'Medicación actual:',
    ...(e.meds.filter((m) => !m.solo).length
      ? e.meds.filter((m) => !m.solo).sort((a, b) => a.hora.localeCompare(b.hora)).map((m) => '· ' + m.nombre + ' ' + m.dosis + ' a las ' + m.hora + (m.cuando ? ' (' + m.cuando.toLowerCase() + ')' : ''))
      : ['· Sin medicamentos cargados']),
    '',
    h.cumplimiento === null ? '' : 'Cumplimiento ' + h.periodo.toLowerCase() + ': ' + h.cumplimiento + ' % (' + h.administradas + ' de ' + h.total + ').',
    ...(e.signos.length ? ['', 'Últimas mediciones:', ...e.signos.slice(0, 3).map((s) => '· ' + corto(s.fecha) + ', ' + s.hora + ': ' + textoSigno(s))] : []),
  ];
  return lineas.filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== '')).join('\n').trim();
}
