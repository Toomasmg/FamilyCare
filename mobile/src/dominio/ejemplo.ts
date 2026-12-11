// Datos de ejemplo: la familia de Marta, la misma historia del prototipo web y del diseño aprobado.
// Se arman a partir del día de hoy, así la demo siempre muestra un día «en curso».

import { mas, masMin, minutos } from './fechas.ts';
import type { EstadoCuidado, Medicamento, Registro } from './tipos.ts';

const MEDS: Omit<Medicamento, 'desde' | 'solo'>[] = [
  { id: 'lev', hora: '07:00', nombre: 'Levotiroxina', dosis: '50 mcg', cuando: 'En ayunas', stock: 26 },
  { id: 'ena', hora: '08:00', nombre: 'Enalapril', dosis: '10 mg', cuando: 'Con el desayuno', stock: 22 },
  { id: 'met', hora: '13:00', nombre: 'Metformina', dosis: '500 mg', cuando: 'Con el almuerzo', stock: 40 },
  { id: 'ato', hora: '21:00', nombre: 'Atorvastatina', dosis: '20 mg', cuando: 'Antes de dormir', stock: 4 },
];

// Quién dio cada toma de hoy y con cuántos minutos de demora (como en el diseño).
const HOY_QUIEN: Record<string, [string, number]> = { lev: ['Lucía', 5], ena: ['Lucía', 10], met: ['Tomás', 20] };

export function familiaDeMarta(hoy: string, ahora: string): EstadoCuidado {
  const desde = mas(hoy, -60);
  const tomas: Record<string, Registro> = {};
  // Dos semanas de historia, con una toma que no se registró hace 5 días.
  for (let d = 14; d >= 1; d--) {
    const f = mas(hoy, -d);
    for (const m of MEDS) {
      if (d === 5 && m.id === 'ato') continue;
      tomas[f + ' ' + m.id] = { quien: d % 2 ? 'Lucía' : 'Tomás', hora: masMin(m.hora, 5) };
    }
  }
  // Hoy: solo lo que ya tendría que haberse dado a esta hora.
  for (const m of MEDS) {
    const q = HOY_QUIEN[m.id];
    if (q && minutos(ahora) >= minutos(m.hora) + q[1]) tomas[hoy + ' ' + m.id] = { quien: q[0], hora: masMin(m.hora, q[1]) };
  }
  return {
    version: 1,
    usuario: 'Tomás',
    persona: 'Marta',
    cuidador: 'Lucía',
    creador: 'Tomás',
    codigo: 'MARTA-4821',
    integrantes: [
      { nombre: 'Lucía', telefono: '261 555 0199' },
      { nombre: 'Tomás', telefono: null },
    ],
    meds: MEDS.map((m) => ({ ...m, desde, solo: null })),
    tomas,
    omitidas: {},
    eventos: [
      { id: 'e1', tipo: 'Turno', fecha: mas(hoy, 2), titulo: 'Control de cardiología', detalle: '10:30 · Acompaña Lucía · Hospital Central, 2.º piso' },
      { id: 'e2', tipo: 'Visita', fecha: mas(hoy, -1), titulo: 'Visita de Lucía', detalle: 'Presión arterial 12/8. Cenó con normalidad.' },
      { id: 'e3', tipo: 'Turno', fecha: mas(hoy, 16), titulo: 'Análisis de sangre', detalle: '08:00 · En ayunas' },
    ],
    avisos: [
      { id: 'a1', titulo: 'Actualización de dosis: Enalapril', detalle: 'Lucía: la dosis ahora es 10 mg.', urgente: true, leido: false },
    ],
  };
}
