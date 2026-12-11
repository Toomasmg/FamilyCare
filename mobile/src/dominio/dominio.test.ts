// Pruebas del dominio, sin pantalla: `npm test` (usa el corredor de pruebas de Node).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codigoPara, familiaDeMarta, grupoNuevo } from './ejemplo.ts';
import { estadoDe, sePuedeMarcar } from './estados.ts';
import { lapso, medsDe, resumenDe, semanaDe, eventosOrdenados, porTerminarse, historialDe, notificacionesDe, resumenMedico, ultimosSignos } from './consultas.ts';
import { cambiarNombre, corregirToma, eliminarEvento, marcarToma, omitirToma, registrarSigno } from './comandos.ts';
import { completar, type EstadoCuidado } from './tipos.ts';
import { aProgramar } from './recordatorios.ts';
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
  assert.equal(estadoDe(e, HOY, med('ato'), HOY, '21:29').clave, 'pendiente');
  assert.equal(estadoDe(e, HOY, med('ato'), HOY, '21:30').clave, 'atrasada');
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

test('el historial cuenta solo días cerrados y lista la toma que faltó hace 5 días', () => {
  const h = historialDe(marta(), HOY, '13:49');
  assert.equal(h.mesTitulo, 'diciembre de 2026');
  assert.equal(h.periodo, 'Del 1 al 8 de diciembre');
  assert.equal(h.total, 8 * 4);
  assert.equal(h.administradas, 8 * 4 - 1);
  assert.equal(h.cumplimiento, 97);
  assert.equal(h.diasCompletos, 7);
  assert.equal(h.hueco, 1); // el 1 de diciembre de 2026 es martes
  assert.deepEqual(h.faltantes.map((f) => [f.fecha, f.med.id]), [[mas(HOY, -5), 'ato']]);
  assert.equal(h.dias.find((d) => d.fecha === mas(HOY, -5))?.marca, 'alerta');
  assert.equal(h.dias.find((d) => d.fecha === HOY)?.marca, 'nada');
});

test('un grupo nuevo no tiene historial ni notificaciones', () => {
  const e = grupoNuevo('Ana', 'Rosa', codigoPara('Rosa', 0.5));
  assert.equal(e.codigo, 'ROSA-5500');
  assert.equal(historialDe(e, HOY, '10:00').cumplimiento, null);
  assert.deepEqual(notificacionesDe(e, HOY, '10:00'), []);
});

test('a las 21:45 la Atorvastatina atrasada encabeza las notificaciones', () => {
  const g = notificacionesDe(marta('21:45'), HOY, '21:45');
  assert.equal(g[0].nombre, 'Necesitan atención');
  assert.equal(g[0].items[0].titulo, 'Atorvastatina está atrasado');
  assert.ok(g[0].items.some((n) => n.titulo === 'Reponer Atorvastatina'));
});

test('registrar una medición la pone primera y actualiza los últimos valores', () => {
  const e = registrarSigno({ id: 'n', fecha: HOY, hora: '20:00', presion: '14/9', glucemia: '', temperatura: '', quien: 'Tomás' }).aplicar(marta('21:00'));
  assert.equal(e.signos[0].id, 'n');
  const u = ultimosSignos(e);
  assert.equal(u[0].valor, '14/9');
  assert.equal(u[1].valor, '104'); // la glucemia sale de la medición anterior
});

test('cambiar el nombre lo cambia en el grupo y en quién dio cada toma', () => {
  const e = cambiarNombre('Tomi').aplicar(marta());
  assert.equal(e.usuario, 'Tomi');
  assert.equal(e.creador, 'Tomi');
  assert.ok(e.integrantes.some((i) => i.nombre === 'Tomi'));
  assert.equal(e.tomas[HOY + ' met'].quien, 'Tomi');
});

test('un estado guardado por la versión anterior se completa con ficha y números', () => {
  const viejo = { ...marta() } as Partial<EstadoCuidado>;
  delete viejo.ficha; delete viejo.signos; delete viejo.urgencias;
  const e = completar(viejo as EstadoCuidado);
  assert.equal(e.urgencias.num1, '107');
  assert.deepEqual(e.signos, []);
  assert.equal(e.ficha.alergias, '');
});

test('el resumen para el médico lleva alergias, medicación y cumplimiento', () => {
  const r = resumenMedico(marta(), HOY, '13:49');
  assert.match(r, /^Resumen de Marta, 78 años/);
  assert.match(r, /Alergias: Penicilina/);
  assert.match(r, /· Enalapril 10 mg a las 08:00 \(con el desayuno\)/);
  assert.match(r, /Cumplimiento del 1 al 8 de diciembre: 97 %/);
  assert.doesNotMatch(r, /\n\n\n/);
});

test('a las 13:49 se programan Atorvastatina hoy, su alerta 30 min después, las de mañana y el turno', () => {
  const ahora = new Date(2026, 11, 9, 13, 49);
  const p = aProgramar(marta(), ahora);
  assert.equal(p[0].titulo, 'Es hora: Atorvastatina 20 mg');
  assert.equal(p[0].cuando.getHours(), 21);
  assert.equal(p[1].datos.tipo, 'alerta');
  assert.equal(p[1].cuando.getMinutes(), 30);
  assert.ok(p.some((x) => x.datos.tipo === 'turno' && x.titulo === 'Mañana: Control de cardiología'));
  assert.ok(p.every((x) => x.cuando > ahora));
  // Lo ya marcado no se recuerda.
  assert.ok(!p.some((x) => x.datos.fecha === HOY && x.datos.id === 'met'));
});
