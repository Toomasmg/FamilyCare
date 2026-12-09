// Guardia · JS compartido (simple, sin librerías)
//
// Arquitectura: MVC en un solo archivo (los módulos ES no andan al abrir con doble clic, file://).
//   MODELO       1. Datos   2. Repositorio   3. Estados (State)   4. Modelo observable (Observer)
//   VISTA        5. Dibujo (se suscribe al modelo)
//   CONTROLADOR  6. Acciones del usuario (Command)   7. Tema   8. Letra   9. Aviso   10. Demo
// Patrones: Repository · State · Observer · Command · Singleton (un solo modelo) · MVC.
// Detalle y porqué en docs/arquitectura.md.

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

/* ===== 2. Repositorio (patrón Repository) =====
   El único lugar que sabe DÓNDE se guardan los datos (hoy, la memoria del navegador).
   Para pasar a un servidor se cambia solo este objeto; el resto de la app no se entera. */
const repositorio = {
  leer(clave, porDefecto) {
    try {
      const valor = localStorage.getItem(clave);
      return valor === null ? porDefecto : JSON.parse(valor);
    } catch {
      return porDefecto;
    }
  },
  guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin memoria: sigue andando */ }
  },
  borrar(clave) {
    try { localStorage.removeItem(clave); } catch { /* sin memoria: sigue andando */ }
  },
};

/* ===== 3. Estados de una toma (patrón State) =====
   Cada estado sabe su color, su texto y qué acción ofrece. Sumar un estado nuevo
   ("salteada", por ejemplo) es agregar una entrada acá, sin tocar los if de la vista. */
function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}
function textoDuracion(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

const ESTADOS = {
  tomada: {
    clase: 'estado-ok',
    texto: (r) => { const t = modelo.tomaDe(r); return `Tomada · ${t.quien} ${t.hora}`; },
    accion: (r) => (modelo.registradaEnDemo(r) ? 'deshacer' : null),  // solo se deshace lo que registraste vos
  },
  atrasada: {
    clase: 'estado-alerta',
    texto: (r) => `Atrasada · ${textoDuracion(aMinutos(modelo.hora) - aMinutos(r.hora))}`,
    accion: () => 'registrar',
  },
  pendiente: {
    clase: 'estado-aviso',
    texto: () => 'Pendiente',
    accion: () => 'registrar',
  },
};

/* ===== 4. Modelo observable (patrones Observer y Singleton) =====
   Un solo modelo para toda la app. Cuando cambia, avisa a quienes se suscribieron
   (las vistas) y ellas se redibujan solas. El modelo no sabe nada del HTML. */
const modelo = {
  registros: repositorio.leer('guardia-registros', {}),  // tomas registradas en la demo
  hora: repositorio.leer('guardia-hora', '19:40'),        // "qué hora es" en la historia de Marta
  suscriptores: [],

  suscribir(funcion) { this.suscriptores.push(funcion); },
  notificar(cambio) { this.suscriptores.forEach((funcion) => funcion(cambio)); },

  // Consultas
  tomaDe(r) { return this.registros[r.id] || r.tomada; },
  registradaEnDemo(r) { return Boolean(this.registros[r.id]); },
  estadoDe(r) {
    if (this.tomaDe(r)) return 'tomada';
    return aMinutos(this.hora) - aMinutos(r.hora) > MINUTOS_TOLERANCIA ? 'atrasada' : 'pendiente';
  },
  contar() {
    const tomadas = REMEDIOS.filter((r) => this.estadoDe(r) === 'tomada').length;
    const atrasadas = REMEDIOS.filter((r) => this.estadoDe(r) === 'atrasada').length;
    return { tomadas, atrasadas, pendientes: REMEDIOS.length - tomadas - atrasadas, total: REMEDIOS.length };
  },
  proximaToma() {
    return REMEDIOS.find((r) => this.estadoDe(r) === 'atrasada') || REMEDIOS.find((r) => this.estadoDe(r) === 'pendiente') || null;
  },

  // Cambios: guardan con el repositorio y avisan
  registrar(id, toma) {
    this.registros[id] = toma;
    repositorio.guardar('guardia-registros', this.registros);
    this.notificar({ tipo: 'registro', id });
  },
  quitar(id) {
    delete this.registros[id];
    repositorio.guardar('guardia-registros', this.registros);
    this.notificar({ tipo: 'quitado', id });
  },
  cambiarHora(hora) {
    this.hora = hora;
    repositorio.guardar('guardia-hora', hora);
    this.notificar({ tipo: 'hora' });
  },
  reiniciar() {
    this.registros = {};
    repositorio.guardar('guardia-registros', this.registros);
    this.notificar({ tipo: 'reinicio' });
  },
};

// Si otro familiar registra en otra pestaña, esta se entera sola (el mismo Observer, entre pestañas)
addEventListener('storage', (e) => {
  if (e.key === 'guardia-registros') { modelo.registros = repositorio.leer('guardia-registros', {}); modelo.notificar({ tipo: 'externo' }); }
  if (e.key === 'guardia-hora') { modelo.hora = repositorio.leer('guardia-hora', '19:40'); modelo.notificar({ tipo: 'hora' }); }
});

function buscarRemedio(id) { return REMEDIOS.find((r) => r.id === id); }

/* ===== 5. Vista: dibujo =====
   Solo lee el modelo y pinta. No guarda nada ni decide reglas. */
function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}
// Etiqueta de estado: siempre color + palabra (la pone el estado, patrón State)
function etiqueta(r) {
  const estado = ESTADOS[modelo.estadoDe(r)];
  return crear('span', `estado ${estado.clase}`, estado.texto(r));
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
  const estado = modelo.estadoDe(r);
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
    const queOfrece = ESTADOS[estado].accion(r);
    if (queOfrece === 'registrar') {
      accion.append(boton('Registrar toma', 'boton-primario', { registrar: r.id }, `Registrar toma de ${r.nombre}`));
    } else if (queOfrece === 'deshacer') {
      accion.append(boton('Deshacer', 'boton-secundario', { deshacer: r.id }, `Deshacer toma de ${r.nombre}`));
    }
    if (accion.childElementCount) li.append(accion);
  }
  return li;
}

function marcaAhora() {
  const li = crear('li', 'ahora-marca');
  const hora = crear('span', 'num');
  hora.append(crear('span', 'solo-lector', 'Ahora: '), document.createTextNode(modelo.hora));
  li.append(hora, crear('span', 'punto-ahora'), crear('span', 'raya'));
  return li;
}

let primeraVez = true;
function dibujarLineas(recien) {
  document.querySelectorAll('[data-linea]').forEach((lista) => {
    const compacta = lista.dataset.linea === 'compacta';
    const filas = [];
    let marcaPuesta = false;
    REMEDIOS.forEach((r) => {
      if (!marcaPuesta && aMinutos(r.hora) > aMinutos(modelo.hora)) { filas.push(marcaAhora()); marcaPuesta = true; }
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
  const { tomadas, atrasadas, pendientes, total } = modelo.contar();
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
  const r = modelo.proximaToma();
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
    const estado = modelo.estadoDe(r);
    zona.dataset.estado = estado;
    const diferencia = aMinutos(r.hora) - aMinutos(modelo.hora);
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

// La vista se suscribe al modelo: cada cambio la redibuja (patrón Observer)
function dibujarTodo(cambio) {
  dibujarResumen();
  dibujarAhora();
  dibujarLineas(cambio?.tipo === 'registro' ? cambio.id : null);  // la recién registrada se ilumina
  primeraVez = false;
}
modelo.suscribir(dibujarTodo);

/* ===== 6. Controlador: acciones del usuario (patrón Command) =====
   Cada acción es un objeto con ejecutar() y deshacer(). Así "Deshacer" (en el aviso o en la fila)
   es simplemente comando.deshacer(), y mañana se puede guardar un historial de quién hizo qué. */
function enfocar(selector) {
  const el = document.querySelector(selector);
  el?.focus();
  return Boolean(el);
}

function comandoRegistrarToma(id) {
  const r = buscarRemedio(id);
  return {
    ejecutar() {
      modelo.registrar(id, { quien: USUARIO, hora: modelo.hora });   // el modelo avisa y la vista se redibuja
      enfocar(`[data-deshacer="${id}"]`) || enfocar('#ahora [data-registrar]') || enfocar('#ahora-titulo') || enfocar('#ahora a');
      mostrarAviso(`${r.nombre} registrada a las ${modelo.hora}.`, { texto: 'Deshacer', alHacer: () => this.deshacer() });
    },
    deshacer() {
      modelo.quitar(id);
      enfocar(`[data-registrar="${id}"]`);
      mostrarAviso(`Se deshizo la toma de ${r.nombre}.`);
    },
  };
}

// Confirmación si se registra mucho antes de hora (fricción a propósito: es salud)
const dialogo = document.getElementById('confirmar');
let pendienteDeConfirmar = null;

function pedirRegistro(id) {
  const r = buscarRemedio(id);
  const falta = aMinutos(r.hora) - aMinutos(modelo.hora);
  if (falta <= MINUTOS_ANTICIPO || !dialogo) { comandoRegistrarToma(id).ejecutar(); return; }
  document.getElementById('confirmar-texto').textContent =
    `${r.nombre} es a las ${r.hora}. Faltan ${textoDuracion(falta)}. ¿Ya se la dio?`;
  pendienteDeConfirmar = id;
  dialogo.returnValue = '';   // si se cierra con Esc, que no quede el "sí" de la vez anterior
  dialogo.showModal();
}

dialogo?.addEventListener('close', () => {
  const id = pendienteDeConfirmar;
  pendienteDeConfirmar = null;
  if (!id) return;
  if (dialogo.returnValue === 'si') comandoRegistrarToma(id).ejecutar();
  else enfocar(`[data-registrar="${id}"]`);
});

// Un solo "escuchador" para todos los botones que se redibujan
document.addEventListener('click', (evento) => {
  const b = evento.target.closest('button[data-registrar], button[data-deshacer]');
  if (!b) return;
  if (b.dataset.registrar) pedirRegistro(b.dataset.registrar);
  else comandoRegistrarToma(b.dataset.deshacer).deshacer();
});

/* ===== 7. Tema claro / oscuro =====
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
  if (destino === delSistema) repositorio.borrar('guardia-tema');
  else localStorage.setItem('guardia-tema', destino);  // texto plano (no JSON): lo lee el script del <head> antes de pintar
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

/* ===== 8. Tamaño de letra (A− / A+) ===== */
const ESCALAS = [1, 1.15, 1.3];
let escala = repositorio.leer('guardia-escala', 0);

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
    repositorio.guardar('guardia-escala', escala);
    aplicarEscala();
  });
});

/* ===== 9. Aviso de abajo ("toast") =====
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

/* ===== 10. Controles de la demo (pie de página) ===== */
const selectorHora = document.getElementById('hora-demo');
if (selectorHora) {
  selectorHora.value = modelo.hora;
  selectorHora.addEventListener('change', () => modelo.cambiarHora(selectorHora.value));
  modelo.suscribir(() => { selectorHora.value = modelo.hora; });
}
document.getElementById('reiniciar-demo')?.addEventListener('click', () => {
  modelo.reiniciar();
  mostrarAviso('Demo reiniciada.');
});

actualizarBotonTema();
aplicarEscala();
dibujarTodo();
