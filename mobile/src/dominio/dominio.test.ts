// Pruebas del dominio, sin pantalla: `npm test` (usa el corredor de pruebas de Node).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familiaDeMarta } from './ejemplo.ts';
import { estadoDe, sePuedeMarcar } from './estados.ts';
import { lapso, medsDe, resumenDe, semanaDe, eventosOrdenados, porTerminarse } from './consultas.ts';
import { corregirToma, eliminarEvento, marcarToma, omitirToma } from './comandos.ts';
import { mas } from './fechas.ts';

const HOY = '2026-12-09';
const marta = (ahora = '13:49') => familiaDeMarta(HOY, ahora);
const med = (id: string) => marta().meds.find((m) => m.id === id)!;

test('a las 13:49 hay tres administradas y la próxima es Atorvastatina, pendiente', () => {
  const r = resumenDe(marta(), HOY, '13:49');
  assert.equal(r.administradas, 3);
  assert.equal(r.proxima?.med.id, 'ato');
  assert.equal(r.proxima?.estado.clave, 'pendiente');
  assert.equal(lapso(r.falta), 'Faltan 7 h 11 min');
});

test('pasados 30 minutos del horario, la toma queda atrasada', () => {
  const e = marta('21:45');
  assert.equal(estadoDe(e, HOY, med('ato'), HOY, '21:30').clave, 'pendiente');
  assert.equal(estadoDe(e, HOY, med('ato'), HOY, '21:31').clave, 'atrasada');
  assert.equal(lapso(resumenDe(e, HOY, '21:45').falta), 'Demora de 45 min');
});

test('un día pasado sin registro figura como no administrado y no se puede marcar', () => {
  const e = marta();
  const f = mas(HOY, -5);
  const estado = estadoDe(e, f, med('ato'), HOY, '13:49');
  assert.equal(estado.clave, 'atrasada');
  assert.equal(estado.texto({ e, fecha: f, hoy: HOY, med: med('ato') }), 'No administrado');
  assert.equal(sePuedeMarcar(estado, f, HOY), false);
});

test('los días futuros quedan programados', () => {
  assert.equal(estadoDe(marta(), mas(HOY, 1), med('lev'), HOY, '13:49').clave, 'programado');
});

test('marcar una toma la registra con quién y a qué hora, y descuenta una unidad', () => {
  const e = marcarToma(med('ato'), HOY, 'Tomás', '21:02').aplicar(marta());
  assert.deepEqual(e.tomas[HOY + ' ato'], { quien: 'Tomás', hora: '21:02' });
  assert.equal(e.meds.find((m) => m.id === 'ato')!.stock, 3);
});

test('corregir una toma administrada la devuelve a pendiente y repone la unidad', () => {
  const dada = marcarToma(med('ato'), HOY, 'Tomás', '21:02').aplicar(marta());
  const e = corregirToma(med('ato'), HOY).aplicar(dada);
  assert.equal(e.tomas[HOY + ' ato'], undefined);
  assert.equal(e.meds.find((m) => m.id === 'ato')!.stock, 4);
});

test('omitir guarda el motivo y el resumen deja de tener próxima', () => {
  const e = omitirToma(med('ato'), HOY, 'Tomás', '21:40', 'Rechazó el medicamento').aplicar(marta('21:45'));
  const r = resumenDe(e, HOY, '21:45');
  assert.equal(r.omitidas, 1);
  assert.equal(r.proxima, null);
});

test('la semana marca en alerta el día con una toma sin registrar', () => {
  const semana = semanaDe(marta(), mas(HOY, -5), HOY, '13:49');
  assert.equal(semana.length, 7);
  assert.equal(semana.find((d) => d.fecha === mas(HOY, -5))?.tono, 'alerta');
});

test('una toma de un solo día no aparece los demás días', () => {
  const e = marta();
  e.meds.push({ id: 'ibu', nombre: 'Ibuprofeno', dosis: '400 mg', hora: '15:00', cuando: '', stock: null, desde: HOY, solo: HOY });
  assert.equal(medsDe(e, HOY).length, 5);
  assert.equal(medsDe(e, mas(HOY, 1)).length, 4);
});

test('la agenda ordena primero los próximos y después los anteriores', () => {
  const orden = eventosOrdenados(marta(), HOY, 'todo').map((x) => x.id);
  assert.deepEqual(orden, ['e1', 'e3', 'e2']);
  const sin = eliminarEvento(marta().eventos[0]).aplicar(marta());
  assert.deepEqual(eventosOrdenados(sin, HOY, 'Turno').map((x) => x.id), ['e3']);
});

test('Atorvastatina, con 4 unidades, figura por terminarse', () => {
  assert.equal(porTerminarse(med('ato')), true);
  assert.equal(porTerminarse(med('met')), false);
});
