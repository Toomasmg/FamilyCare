// Guardia · JS compartido (simple, sin librerías)
//  1. Datos   2. Memoria   3. Estados   4. Dibujo   5. Registrar   6. Tema   7. Letra   8. Aviso   9. Demo

/* ===== 1. Datos del caso de Marta =====
   Los 4 remedios se definen UNA sola vez. Inicio, Panel y Medicación leen esta misma lista. */
const FECHA_HOY = 'Miércoles 9 de diciembre';
const USUARIO = 'Tomy';

const REMEDIOS = [
  { id: 'levotiroxina',  hora: '07:00', nombre: 'Levotiroxina',  dosis: '50 mcg', cuando: 'En ayunas',       tomada: { quien: 'Lucía', hora: '07:05' } },
  { id: 'enalapril',     hora: '08:00', nombre: 'Enalapril',     dosis: '10 mg',  cuando: 'Con el desayuno', tomada: { quien: 'Lucía', hora: '08:10' } },
  { id: 'metformina',    hora: '13:00', nombre: 'Metformina',    dosis: '500 mg', cuando: 'Con el almuerzo', tomada: { quien: 'Tomy',  hora: '13:20' } },
  { id: 'atorvastatina', hora: '21:00', nombre: 'Atorvastatina', dosis: '20 mg',  cuando: 'Antes de dormir', tomada: null },
];

const MINUTOS_TOLERANCIA = 30;  // pasada la hora + 30 min sin registrar → "atrasada"
const MINUTOS_ANTICIPO = 60;    // registrar más de 1 h antes pide confirmación (prevención de errores)

const ICONO_TILDE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ===== 2. Memoria del navegador =====
   Guarda lo registrado para que las otras pantallas lo vean. Si no se puede guardar, igual funciona. */
function leer(clave, porDefecto) {
  try {
    const valor = localStorage.getItem(clave);
    return valor === null ? porDefecto : JSON.parse(valor);
  } catch {
    return porDefecto;
  }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin memoria: sigue andando */ }
}

let registros = leer('guardia-registros', {});   // tomas registradas en la demo
let horaDemo = leer('guardia-hora', '19:40');    // "qué hora es" en la historia de Marta
let recien = null;                               // la toma que se acaba de registrar (para animarla)

/* ===== 3. Estados ===== */
function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}
function tomaDe(remedio) { return registros[remedio.id] || remedio.tomada; }
function estadoDe(remedio) {
  if (tomaDe(remedio)) return 'tomada';
  return aMinutos(horaDemo) - aMinutos(remedio.hora) > MINUTOS_TOLERANCIA ? 'atrasada' : 'pendiente';
}
function textoDuracion(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
// Etiqueta de estado: siempre color + palabra
function etiquetaDe(remedio) {
  const estado = estadoDe(remedio);
  if (estado === 'tomada') {
    const toma = tomaDe(remedio);
    return { clase: 'estado-ok', texto: `Tomada · ${toma.quien} ${toma.hora}` };
  }
  if (estado === 'atrasada') {
    return { clase: 'estado-alerta', texto: `Atrasada · ${textoDuracion(aMinutos(horaDemo) - aMinutos(remedio.hora))}` };
  }
  return { clase: 'estado-aviso', texto: 'Pendiente' };
}
function contar() {
  const tomadas = REMEDIOS.filter((r) => estadoDe(r) === 'tomada').length;
  const atrasadas = REMEDIOS.filter((r) => estadoDe(r) === 'atrasada').length;
  return { tomadas, atrasadas, pendientes: REMEDIOS.length - tomadas - atrasadas, total: REMEDIOS.length };
}
function proximaToma() {
  return REMEDIOS.find((r) => estadoDe(r) === 'atrasada') || REMEDIOS.find((r) => estadoDe(r) === 'pendiente') || null;
}

/* ===== 4. Dibujo ===== */
function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}
function etiqueta(remedio) {
  const { clase, texto } = etiquetaDe(remedio);
  return crear('span', `estado ${clase}`, texto);
}
function boton(texto, clase, datos, etiquetaAccesible) {
  const b = crear('button', `boton ${clase}`, texto);
  b.type = 'button';
  Object.assign(b.dataset, datos);
  if (etiquetaAccesible) b.setAttribute('aria-label', etiquetaAccesible);
  return b;
}

// Una fila de la línea de tiempo. compacta = sin botones (Inicio y Panel).
function filaToma(r, compacta) {
  const estado = estadoDe(r);
  const li = crear('li', 'toma');
  li.dataset.estado = estado;
  li.dataset.id = r.id;

  const nodo = crear('span', 'toma-nodo');
  nodo.setAttribute('aria-hidden', 'true');
  if (estado === 'tomada') nodo.innerHTML = ICONO_TILDE;

  const cuerpo = crear('div', 'toma-cuerpo');
  cuerpo.append(crear('h3', null, r.nombre));
  if (compacta) cuerpo.append(crear('p', null, r.dosis));
  else cuerpo.append(crear('p', null, `${r.dosis} · ${r.cuando}`), etiqueta(r));

  li.append(crear('span', 'toma-hora', r.hora), nodo, cuerpo);

  if (compacta) {
    li.append(etiqueta(r));
  } else {
    const accion = crear('div', 'toma-accion');
    if (estado !== 'tomada') {
      accion.append(boton('Registrar toma', 'boton-primario', { registrar: r.id }, `Registrar toma de ${r.nombre}`));
    } else if (registros[r.id]) {
      // Solo se puede deshacer lo que registraste vos en esta demo
      accion.append(boton('Deshacer', 'boton-secundario', { deshacer: r.id }, `Deshacer toma de ${r.nombre}`));
    }
    if (accion.childElementCount) li.append(accion);
  }
  return li;
}

function marcaAhora() {
  const li = crear('li', 'ahora-marca');
  const hora = crear('span', 'num');
  hora.append(crear('span', 'solo-lector', 'Ahora: '), document.createTextNode(horaDemo));
  li.append(hora, crear('span', 'punto-ahora'), crear('span', 'raya'));
  return li;
}

let primeraVez = true;
function dibujarLineas() {
  document.querySelectorAll('[data-linea]').forEach((lista) => {
    const compacta = lista.dataset.linea === 'compacta';
    const filas = [];
    let marcaPuesta = false;
    REMEDIOS.forEach((r) => {
      if (!marcaPuesta && aMinutos(r.hora) > aMinutos(horaDemo)) { filas.push(marcaAhora()); marcaPuesta = true; }
      filas.push(filaToma(r, compacta));
    });
    if (!marcaPuesta) filas.push(marcaAhora());
    // Entrada en cascada solo la primera vez (no en cada registro)
    if (primeraVez) filas.forEach((f, i) => { f.classList.add('entra'); f.style.setProperty('--i', i); });
    lista.replaceChildren(...filas);
    if (recien) lista.querySelector(`[data-id="${recien}"]`)?.classList.add('recien');
  });
}

function dibujarResumen() {
  const { tomadas, atrasadas, pendientes, total } = contar();
  document.querySelectorAll('[data-fecha]').forEach((el) => { el.textContent = FECHA_HOY; });
  document.querySelectorAll('[data-resumen]').forEach((el) => { el.textContent = `${tomadas} de ${total} tomas registradas`; });

  // Anillo de progreso
  document.querySelectorAll('.anillo').forEach((anillo) => {
    const avance = anillo.querySelector('.avance');
    const largo = 2 * Math.PI * Number(avance.getAttribute('r'));
    avance.style.strokeDasharray = largo;
    avance.style.strokeDashoffset = largo * (1 - tomadas / total);
    anillo.querySelector('.anillo-texto').textContent = `${tomadas}/${total}`;
    anillo.setAttribute('aria-valuenow', tomadas);
  });

  // Frase de estado del Panel: rojo solo si hay algo atrasado de verdad
  const frase = document.getElementById('saludo-estado');
  if (frase) {
    if (atrasadas) frase.textContent = `A Marta le falta ${atrasadas === 1 ? 'una toma' : `${atrasadas} tomas`}.`;
    else if (pendientes) frase.textContent = `Marta está bien hoy. ${pendientes === 1 ? 'Queda 1 toma' : `Quedan ${pendientes} tomas`} para más tarde.`;
    else frase.textContent = 'Marta está bien hoy. Ya tomó todo.';
  }
}

// Panel: la próxima acción, una sola y bien visible
function dibujarAhora() {
  const zona = document.getElementById('ahora');
  if (!zona) return;
  const r = proximaToma();
  const contenido = crear('div');
  const accion = crear('div');

  if (!r) {
    zona.dataset.estado = 'listo';
    contenido.append(crear('p', 'titulo-grupo', 'Hoy'), crear('h2', null, 'Todas las tomas están registradas'));
    contenido.append(crear('p', 'ahora-detalle', `La próxima es ${REMEDIOS[0].nombre}, mañana a las ${REMEDIOS[0].hora}.`));
    const ver = crear('a', 'boton boton-secundario', 'Ver el detalle');
    ver.href = 'seccion.html';
    accion.append(ver);
  } else {
    const estado = estadoDe(r);
    zona.dataset.estado = estado;
    const diferencia = aMinutos(r.hora) - aMinutos(horaDemo);
    const cuando = diferencia > 0 ? `en ${textoDuracion(diferencia)}` : `hace ${textoDuracion(-diferencia)}`;
    contenido.append(crear('p', 'titulo-grupo', estado === 'atrasada' ? 'Toma atrasada' : 'Próxima toma'));
    const dato = crear('div', 'ahora-dato');
    const titulo = crear('h2', null, `${r.nombre} ${r.dosis}`);
    titulo.id = 'ahora-titulo';
    titulo.tabIndex = -1;
    dato.append(crear('span', 'ahora-hora', r.hora), titulo);
    const detalle = crear('p', 'ahora-detalle', `${r.cuando} · ${cuando} `);
    detalle.append(etiqueta(r));
    contenido.append(dato, detalle);
    accion.append(boton('Registrar toma', 'boton-primario boton-grande', { registrar: r.id }, `Registrar toma de ${r.nombre}`));
  }
  zona.replaceChildren(contenido, accion);
}

function dibujarTodo() {
  dibujarResumen();
  dibujarAhora();
  dibujarLineas();
  primeraVez = false;
}

/* ===== 5. Registrar y deshacer ===== */
function enfocar(selector) {
  const el = document.querySelector(selector);
  el?.focus();
  return Boolean(el);
}

function registrar(id) {
  const remedio = REMEDIOS.find((r) => r.id === id);
  registros[id] = { quien: USUARIO, hora: horaDemo };
  guardar('guardia-registros', registros);
  recien = id;
  dibujarTodo();
  recien = null;
  enfocar(`[data-deshacer="${id}"]`) || enfocar('#ahora [data-registrar]') || enfocar('#ahora-titulo') || enfocar('#ahora a');
  mostrarAviso(`${remedio.nombre} registrada a las ${horaDemo}.`, { texto: 'Deshacer', alHacer: () => deshacer(id) });
}

function deshacer(id) {
  const remedio = REMEDIOS.find((r) => r.id === id);
  delete registros[id];
  guardar('guardia-registros', registros);
  dibujarTodo();
  enfocar(`[data-registrar="${id}"]`);
  mostrarAviso(`Se deshizo la toma de ${remedio.nombre}.`);
}

// Confirmación si se registra mucho antes de hora (fricción a propósito: es salud)
const dialogo = document.getElementById('confirmar');
let pendienteDeConfirmar = null;

function pedirRegistro(id) {
  const remedio = REMEDIOS.find((r) => r.id === id);
  const falta = aMinutos(remedio.hora) - aMinutos(horaDemo);
  if (falta <= MINUTOS_ANTICIPO || !dialogo) { registrar(id); return; }
  document.getElementById('confirmar-texto').textContent =
    `${remedio.nombre} es a las ${remedio.hora}. Faltan ${textoDuracion(falta)}. ¿Ya se la dio?`;
  pendienteDeConfirmar = id;
  dialogo.returnValue = '';   // si se cierra con Esc, que no quede el "sí" de la vez anterior
  dialogo.showModal();
}

dialogo?.addEventListener('close', () => {
  const id = pendienteDeConfirmar;
  pendienteDeConfirmar = null;
  if (!id) return;
  if (dialogo.returnValue === 'si') registrar(id);
  else enfocar(`[data-registrar="${id}"]`);
});

// Un solo "escuchador" para todos los botones que se redibujan
document.addEventListener('click', (evento) => {
  const b = evento.target.closest('button[data-registrar], button[data-deshacer]');
  if (!b) return;
  if (b.dataset.registrar) pedirRegistro(b.dataset.registrar);
  else deshacer(b.dataset.deshacer);
});

/* ===== 6. Tema claro / oscuro =====
   Sin elegir nada, sigue al sistema. El botón guarda "light" o "dark" solo si es distinto del sistema;
   si volvés a lo mismo que el sistema, se borra la elección (así sigue cambiando con el sistema). */
const metaTema = document.querySelector('meta[name="color-scheme"]');
const sistemaOscuro = matchMedia('(prefers-color-scheme: dark)');
const botonTema = document.querySelector('[data-tema]');

function temaVisible() {
  const elegido = metaTema.content;
  if (elegido === 'light' || elegido === 'dark') return elegido;
  return sistemaOscuro.matches ? 'dark' : 'light';
}
function actualizarBotonTema() {
  botonTema?.setAttribute('aria-checked', String(temaVisible() === 'dark'));
}
function aplicarTema(destino) {
  const delSistema = sistemaOscuro.matches ? 'dark' : 'light';
  try {
    if (destino === delSistema) localStorage.removeItem('guardia-tema');
    else localStorage.setItem('guardia-tema', destino);
  } catch { /* sin memoria: se aplica igual */ }
  metaTema.content = destino === delSistema ? 'light dark' : destino;
  actualizarBotonTema();
}

botonTema?.addEventListener('click', () => {
  const destino = temaVisible() === 'dark' ? 'light' : 'dark';
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || sinMovimiento) { aplicarTema(destino); return; }

  // El color nuevo se expande en círculo desde el botón (causa → efecto)
  const caja = botonTema.getBoundingClientRect();
  const x = caja.left + caja.width / 2;
  const y = caja.top + caja.height / 2;
  const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.documentElement.classList.add('tema-cambiando');
  const transicion = document.startViewTransition(() => aplicarTema(destino));
  transicion.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
      { duration: 480, easing: 'cubic-bezier(.2, .8, .2, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
  transicion.finished.finally(() => document.documentElement.classList.remove('tema-cambiando'));
});

// Si cambia el sistema o se cambia el tema en otra pestaña, el botón se mantiene al día
sistemaOscuro.addEventListener('change', actualizarBotonTema);
addEventListener('storage', (e) => {
  if (e.key !== 'guardia-tema') return;
  metaTema.content = e.newValue || 'light dark';
  actualizarBotonTema();
});

/* ===== 7. Tamaño de letra (A− / A+) ===== */
const ESCALAS = [1, 1.15, 1.3];
let escala = leer('guardia-escala', 0);

function aplicarEscala() {
  document.documentElement.style.setProperty('--escala', ESCALAS[escala]);
  const menos = document.querySelector('[data-escala="-1"]');
  const mas = document.querySelector('[data-escala="1"]');
  if (menos) menos.disabled = escala === 0;
  if (mas) mas.disabled = escala === ESCALAS.length - 1;
}
document.querySelectorAll('[data-escala]').forEach((b) => {
  b.addEventListener('click', () => {
    escala = Math.min(ESCALAS.length - 1, Math.max(0, escala + Number(b.dataset.escala)));
    guardar('guardia-escala', escala);
    aplicarEscala();
  });
});

/* ===== 8. Aviso de abajo ("toast") =====
   Confirma cada acción. La acción que trae (ej. "Deshacer") también existe fuera del aviso. */
const toast = document.getElementById('toast');
const toastTexto = document.getElementById('toast-texto');
const toastAccion = document.getElementById('toast-accion');
const anunciador = document.getElementById('anuncio');
let temporizador;
let accionActual = null;

function programarCierre() {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => toast.classList.remove('visible'), 6000);
}
// Para lectores de pantalla: zona invisible que siempre está en la página
function anunciar(texto) {
  if (!anunciador) return;
  anunciador.textContent = '';
  setTimeout(() => { anunciador.textContent = texto; }, 50);
}
function mostrarAviso(texto, accion) {
  if (!toast) return;
  toastTexto.textContent = texto;
  accionActual = accion || null;
  toastAccion.hidden = !accion;
  toastAccion.textContent = accion ? accion.texto : '';
  toast.classList.add('visible');
  programarCierre();
  anunciar(accion ? `${texto} Acción disponible: ${accion.texto}.` : texto);
}
// Si el foco está dentro del aviso, no lo cerramos solos
toast?.addEventListener('focusin', () => clearTimeout(temporizador));
toast?.addEventListener('focusout', programarCierre);
toastAccion?.addEventListener('click', () => { toast.classList.remove('visible'); accionActual?.alHacer(); });
document.getElementById('toast-cerrar')?.addEventListener('click', () => toast.classList.remove('visible'));

// Botones de funciones que llegan en la próxima versión
document.querySelectorAll('[data-aviso]').forEach((b) => {
  b.addEventListener('click', () => mostrarAviso(b.dataset.aviso));
});

/* ===== 9. Controles de la demo (pie de página) ===== */
const selectorHora = document.getElementById('hora-demo');
if (selectorHora) {
  selectorHora.value = horaDemo;
  selectorHora.addEventListener('change', () => {
    horaDemo = selectorHora.value;
    guardar('guardia-hora', horaDemo);
    dibujarTodo();
  });
}
document.getElementById('reiniciar-demo')?.addEventListener('click', () => {
  registros = {};
  guardar('guardia-registros', registros);
  dibujarTodo();
  mostrarAviso('Demo reiniciada.');
});

actualizarBotonTema();
aplicarEscala();
dibujarTodo();
