// Guardia · JS compartido (simple, sin librerías)

/* ===== 1. Datos del caso de Marta =====
   Los 4 remedios se definen UNA sola vez. El Panel, la Sección y la vista
   previa de Inicio leen esta misma lista, así nunca quedan distintos. */
const FECHA_HOY = 'Miércoles 9 de diciembre';
const USUARIO = 'Tomy';

const REMEDIOS = [
  { id: 'levotiroxina',  hora: '07:00', nombre: 'Levotiroxina',  dosis: '50 mcg', cuando: 'En ayunas',       tomada: { quien: 'Lucía', hora: '07:05' } },
  { id: 'enalapril',     hora: '08:00', nombre: 'Enalapril',     dosis: '10 mg',  cuando: 'Con el desayuno', tomada: { quien: 'Lucía', hora: '08:10' } },
  { id: 'metformina',    hora: '13:00', nombre: 'Metformina',    dosis: '500 mg', cuando: 'Con el almuerzo', tomada: { quien: 'Tomy',  hora: '13:20' } },
  { id: 'atorvastatina', hora: '21:00', nombre: 'Atorvastatina', dosis: '20 mg',  cuando: 'Antes de dormir', tomada: null },
];

// Tolerancia: pasada la hora + 30 min sin registrar, la toma está "atrasada".
const MINUTOS_TOLERANCIA = 30;
// Si se registra más de 1 hora antes de su horario, pedimos confirmación (prevención de errores).
const MINUTOS_ANTICIPO = 60;

/* ===== 2. Memoria del navegador =====
   Guarda lo que registrás para que el Panel lo vea al volver.
   Si el navegador no deja guardar, el prototipo igual funciona hasta recargar. */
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

/* ===== 3. Cálculo del estado de cada toma ===== */
function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

function tomaDe(remedio) {
  return registros[remedio.id] || remedio.tomada;
}

function estadoDe(remedio) {
  if (tomaDe(remedio)) return 'tomada';
  const atraso = aMinutos(horaDemo) - aMinutos(remedio.hora);
  return atraso > MINUTOS_TOLERANCIA ? 'atrasada' : 'pendiente';
}

// Texto y color de la etiqueta. El estado siempre lleva palabra, no solo color.
function etiquetaDe(remedio) {
  const estado = estadoDe(remedio);
  if (estado === 'tomada') {
    const toma = tomaDe(remedio);
    return { clase: 'chip-ok', texto: `Tomada · ${toma.quien} ${toma.hora}` };
  }
  if (estado === 'atrasada') {
    const atraso = aMinutos(horaDemo) - aMinutos(remedio.hora);
    return { clase: 'chip-alerta', texto: `Atrasada · ${atraso} min` };
  }
  return { clase: 'chip-aviso', texto: 'Pendiente' };
}

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

function chip(remedio) {
  const { clase, texto } = etiquetaDe(remedio);
  return crear('span', `chip ${clase}`, texto);
}

/* ===== 4. Resumen del día (Panel e Inicio) ===== */
function dibujarResumen() {
  const tomadas = REMEDIOS.filter((r) => estadoDe(r) === 'tomada').length;
  const atrasadas = REMEDIOS.filter((r) => estadoDe(r) === 'atrasada').length;
  const pendientes = REMEDIOS.length - tomadas - atrasadas;

  document.querySelectorAll('[data-fecha]').forEach((el) => { el.textContent = FECHA_HOY; });

  const numero = document.getElementById('resumen-tomas');
  if (numero) numero.textContent = `${tomadas} de ${REMEDIOS.length}`;

  const barra = document.getElementById('barra-tomas');
  if (barra) {
    const porcentaje = Math.round((tomadas / REMEDIOS.length) * 100);
    barra.firstElementChild.style.width = `${porcentaje}%`;
    barra.setAttribute('aria-valuenow', porcentaje);
  }

  // Estado general: rojo solo si hay algo atrasado de verdad.
  const general = document.getElementById('estado-general');
  const frase = document.getElementById('saludo-estado');
  if (general) {
    let clase = 'chip-ok';
    let texto = 'Todas las tomas hechas';
    if (atrasadas) { clase = 'chip-alerta'; texto = atrasadas === 1 ? '1 toma atrasada' : `${atrasadas} tomas atrasadas`; }
    else if (pendientes) { clase = 'chip-aviso'; texto = pendientes === 1 ? '1 toma pendiente' : `${pendientes} tomas pendientes`; }
    general.className = `chip ${clase}`;
    general.replaceChildren(crear('span', 'punto'), document.createTextNode(texto));
  }
  if (frase) frase.textContent = atrasadas ? 'A Marta le falta una toma.' : 'Marta está bien hoy.';
}

function dibujarListaCorta() {
  const lista = document.getElementById('lista-tomas');
  if (!lista) return;
  lista.replaceChildren(...REMEDIOS.map((r) => {
    const li = crear('li');
    li.append(crear('span', null, `${r.hora} · ${r.nombre} ${r.dosis}`), chip(r));
    return li;
  }));
}

/* ===== 5. Sección: Medicación de hoy ===== */
function dibujarRemedios() {
  const lista = document.getElementById('lista-remedios');
  if (!lista) return;

  lista.replaceChildren(...REMEDIOS.map((r) => {
    const estado = estadoDe(r);
    const tarjeta = crear('li', 'tarjeta remedio');
    tarjeta.dataset.estado = estado;
    tarjeta.setAttribute('aria-labelledby', `r-${r.id}`);

    // Jerarquía: hora (grande) → nombre → dosis y cuándo
    const hora = crear('span', 'dato-grande', r.hora);
    const info = crear('div');
    const titulo = crear('h2', null, r.nombre);
    titulo.id = `r-${r.id}`;
    info.append(titulo, crear('p', 'chico', `${r.dosis} · ${r.cuando}`), chip(r));

    const accion = crear('div', 'remedio-accion');
    if (estado === 'tomada') {
      // Solo se puede deshacer lo que registraste vos en esta demo.
      if (registros[r.id]) {
        const deshacer = crear('button', 'btn btn-secundario', 'Deshacer');
        deshacer.setAttribute('aria-label', `Deshacer toma de ${r.nombre}`);
        deshacer.dataset.deshacer = r.id;
        accion.append(deshacer);
      }
    } else {
      const registrar = crear('button', 'btn btn-primario', 'Registrar toma');
      registrar.setAttribute('aria-label', `Registrar toma de ${r.nombre}`);
      registrar.dataset.registrar = r.id;
      accion.append(registrar);
    }

    tarjeta.append(hora, info, accion);
    return tarjeta;
  }));
}

function dibujarTodo() {
  dibujarResumen();
  dibujarListaCorta();
  dibujarRemedios();
}

function enfocar(selector) {
  document.querySelector(selector)?.focus();
}

function registrar(id) {
  const remedio = REMEDIOS.find((r) => r.id === id);
  registros[id] = { quien: USUARIO, hora: horaDemo };
  guardar('guardia-registros', registros);
  dibujarTodo();
  enfocar(`[data-deshacer="${id}"]`);
  mostrarAviso(`${remedio.nombre} registrada a las ${horaDemo}.`, {
    texto: 'Deshacer',
    alHacer: () => deshacer(id),
  });
}

function deshacer(id) {
  const remedio = REMEDIOS.find((r) => r.id === id);
  delete registros[id];
  guardar('guardia-registros', registros);
  dibujarTodo();
  enfocar(`[data-registrar="${id}"]`);
  mostrarAviso(`Se deshizo la toma de ${remedio.nombre}.`);
}

// Confirmación si se registra mucho antes de hora (fricción a propósito: es salud).
const dialogo = document.getElementById('confirmar');
let pendienteDeConfirmar = null;

function pedirRegistro(id) {
  const remedio = REMEDIOS.find((r) => r.id === id);
  const falta = aMinutos(remedio.hora) - aMinutos(horaDemo);
  if (falta <= MINUTOS_ANTICIPO || !dialogo) {
    registrar(id);
    return;
  }
  const horas = Math.floor(falta / 60);
  const minutos = falta % 60;
  const textoFalta = horas ? `${horas} h ${minutos} min` : `${minutos} min`;
  document.getElementById('confirmar-texto').textContent =
    `${remedio.nombre} es a las ${remedio.hora}. Faltan ${textoFalta}. ¿Ya se la dio?`;
  pendienteDeConfirmar = id;
  dialogo.returnValue = '';   // si se cierra con Esc, que no quede el "sí" de la vez anterior
  dialogo.showModal();
}

dialogo?.addEventListener('close', () => {
  const id = pendienteDeConfirmar;
  pendienteDeConfirmar = null;
  if (dialogo.returnValue === 'si' && id) registrar(id);
  else if (id) enfocar(`[data-registrar="${id}"]`);
});

// Un solo "escuchador" para todos los botones de la lista (aunque se redibujen).
document.getElementById('lista-remedios')?.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button');
  if (!boton) return;
  if (boton.dataset.registrar) pedirRegistro(boton.dataset.registrar);
  if (boton.dataset.deshacer) deshacer(boton.dataset.deshacer);
});

/* ===== 6. Tamaño de letra (A− / A+) ===== */
const ESCALAS = [1, 1.15, 1.3];
let escala = leer('guardia-escala', 0);

function aplicarEscala() {
  document.documentElement.style.setProperty('--escala', ESCALAS[escala]);
  const menos = document.querySelector('[data-escala="-1"]');
  const mas = document.querySelector('[data-escala="1"]');
  if (menos) menos.disabled = escala === 0;
  if (mas) mas.disabled = escala === ESCALAS.length - 1;
}

document.querySelectorAll('[data-escala]').forEach((boton) => {
  boton.addEventListener('click', () => {
    escala = Math.min(ESCALAS.length - 1, Math.max(0, escala + Number(boton.dataset.escala)));
    guardar('guardia-escala', escala);
    aplicarEscala();
  });
});

/* ===== 7. Aviso de abajo ("toast") =====
   Muestra un aviso para que el usuario siempre sepa qué pasó después de tocar algo.
   Puede traer una acción (ej. "Deshacer") que también existe fuera del aviso. */
const toast = document.getElementById('toast');
const toastTexto = document.getElementById('toast-texto');
const toastAccion = document.getElementById('toast-accion');
let temporizador;
let accionActual = null;

function programarCierre() {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => toast.classList.remove('visible'), 6000);
}

function mostrarAviso(texto, accion) {
  if (!toast) return;
  toastTexto.textContent = texto;
  accionActual = accion || null;
  if (toastAccion) {
    toastAccion.hidden = !accion;
    toastAccion.textContent = accion ? accion.texto : '';
  }
  toast.classList.add('visible');
  programarCierre();
  anunciar(accion ? `${texto} Acción disponible: ${accion.texto}.` : texto);
}

// Para lectores de pantalla: una zona invisible que siempre está en la página.
// Se vacía y se vuelve a llenar para que lea el mensaje aunque se repita.
const anunciador = document.getElementById('anuncio');
function anunciar(texto) {
  if (!anunciador) return;
  anunciador.textContent = '';
  setTimeout(() => { anunciador.textContent = texto; }, 50);
}

// Si el foco está dentro del aviso, no lo cerramos solos.
toast?.addEventListener('focusin', () => clearTimeout(temporizador));
toast?.addEventListener('focusout', programarCierre);

toastAccion?.addEventListener('click', () => {
  toast.classList.remove('visible');
  accionActual?.alHacer();
});

document.getElementById('toast-cerrar')?.addEventListener('click', () => {
  toast.classList.remove('visible');
});

// Cualquier botón con data-aviso muestra ese mensaje
document.querySelectorAll('[data-aviso]').forEach((boton) => {
  boton.addEventListener('click', () => mostrarAviso(boton.dataset.aviso));
});

/* ===== 8. Controles de la demo (pie de página) =====
   Sirven para mostrar los 3 estados en la presentación sin esperar a las 21:30. */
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

aplicarEscala();
dibujarTodo();
