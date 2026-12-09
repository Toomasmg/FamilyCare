// Guardia · JS compartido (simple, sin librerías)
//
// Arquitectura: MVC en un solo archivo (los módulos ES no andan al abrir con doble clic, file://).
//   MODELO       1. Datos   2. Repositorio   3. Estados (State)   4. Modelo observable (Observer)
//   VISTA        5. Dibujo (se suscribe al modelo)
//   CONTROLADOR  6. Acciones del usuario (Command)   7. Tema   8. Menú   9. Aviso   10. Formularios
// Patrones: Repository · State · Observer · Command · Singleton (un solo modelo) · MVC.
// Detalle y porqué en docs/arquitectura.md.

/* ===== 1. Datos del caso de Marta =====
   Los 4 remedios se definen UNA sola vez. Inicio, Panel y Medicación leen esta misma lista. */
const FECHA_HOY = 'Miércoles 9 de diciembre';
const USUARIO = 'Tomy';

// dias: 'todos' = se repite cada día; si no, la fecha (AAAA-MM-DD) del único día en que se toma
const REMEDIOS_INICIALES = [
  { id: 'levotiroxina',  hora: '07:00', nombre: 'Levotiroxina',  dosis: '50 mcg', cuando: 'En ayunas',       dias: 'todos', tomada: { quien: 'Lucía', hora: '07:05' } },
  { id: 'enalapril',     hora: '08:00', nombre: 'Enalapril',     dosis: '10 mg',  cuando: 'Con el desayuno', dias: 'todos', tomada: { quien: 'Lucía', hora: '08:10' } },
  { id: 'metformina',    hora: '13:00', nombre: 'Metformina',    dosis: '500 mg', cuando: 'Con el almuerzo', dias: 'todos', tomada: { quien: 'Tomy',  hora: '13:20' } },
  { id: 'atorvastatina', hora: '21:00', nombre: 'Atorvastatina', dosis: '20 mg',  cuando: 'Antes de dormir', dias: 'todos', tomada: null },
];

const MINUTOS_TOLERANCIA = 30;  // pasada la hora + 30 min sin registrar → "atrasada"
const MINUTOS_ANTICIPO = 60;    // registrar más de 1 h antes pide confirmación (prevención de errores)

// Familia y agenda: datos de inicio. Lo que cargues con los botones del Panel se guarda encima.
const FECHA_ISO = '2026-12-09';   // "hoy" de la historia, en formato para calcular días
const INTEGRANTES = ['Lucía', 'Mateo', 'Tomy'];
const FAMILIA_INICIAL = {
  visitas: [{ quien: 'Mateo', fecha: '2026-12-08', desde: '18:00', hasta: '20:00', nota: 'Comió bien, salieron a caminar.' }],
  turnos: [{ medico: 'Cardiología · Dr. Ruiz', fecha: '2026-12-11', hora: '10:30', acompana: 'Lucía' }],
  avisos: [],
};

const ICONO_TILDE ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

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

// Los medicamentos del día: arrancan con los de Marta y lo que se agregue queda guardado en el navegador
let REMEDIOS = repositorio.leer('guardia-remedios', structuredClone(REMEDIOS_INICIALES));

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
    // Color según cuándo se dio: a su hora (verde), antes (celeste) o tarde (ámbar)
    clase: (r) => {
      const diferencia = aMinutos(modelo.tomaDe(r).hora) - aMinutos(r.hora);
      return diferencia > 0 ? 'estado-aviso' : diferencia < 0 ? 'estado-info' : 'estado-ok';
    },
    texto: (r) => {
      // Muestra la hora en que se dio el remedio y cuánto antes o después de la hora programada
      const t = modelo.tomaDe(r);
      const diferencia = aMinutos(t.hora) - aMinutos(r.hora);
      const cuanto = diferencia > 0 ? `${textoDuracion(diferencia)} tarde`
                   : diferencia < 0 ? `${textoDuracion(-diferencia)} antes`
                   : 'a su hora';
      return `Dado por ${t.quien} a las ${t.hora} · ${cuanto}`;
    },
    accion: (r) => (modelo.registradaEnDemo(r) ? 'deshacer' : null),  // solo se deshace lo que registraste vos
  },
  atrasada: {
    clase: 'estado-alerta',
    texto: (r) => `Atrasado · ${textoDuracion(aMinutos(modelo.hora) - aMinutos(r.hora))}`,
    accion: () => 'registrar',
  },
  // Días que no son hoy: nada que registrar. Se puede quitar lo que agendaste vos.
  programado: {
    clase: 'estado-info',
    texto: () => 'Programado',
    accion: (r) => (r.propio ? 'quitar' : null),
  },
  sinregistro: {
    clase: 'estado-pendiente',
    texto: () => 'Sin registro',
    accion: () => null,
  },
  pendiente: {
    clase: 'estado-pendiente',
    texto: () => 'Pendiente',
    accion: () => 'registrar',
  },
};

/* ===== 4. Modelo observable (patrones Observer y Singleton) =====
   Un solo modelo para toda la app. Cuando cambia, avisa a quienes se suscribieron
   (las vistas) y ellas se redibujan solas. El modelo no sabe nada del HTML. */
const modelo = {
  registros: repositorio.leer('guardia-registros', {}),  // tomas registradas en la demo
  hora: horaActual(),                                     // la hora del reloj; se actualiza sola (ver abajo)
  familia: repositorio.leer('guardia-familia', structuredClone(FAMILIA_INICIAL)),  // visitas, turnos y avisos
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
    const hoy = remediosDe(FECHA_ISO);
    const tomadas = hoy.filter((r) => this.estadoDe(r) === 'tomada').length;
    const atrasadas = hoy.filter((r) => this.estadoDe(r) === 'atrasada').length;
    return { tomadas, atrasadas, pendientes: hoy.length - tomadas - atrasadas, total: hoy.length };
  },
  proximaToma() {
    const hoy = remediosDe(FECHA_ISO);
    return hoy.find((r) => this.estadoDe(r) === 'atrasada') || hoy.find((r) => this.estadoDe(r) === 'pendiente') || null;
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
  agregarRemedio(datos) {
    this.insertarRemedio({ id: `r-${Date.now()}`, ...datos, propio: true, tomada: null });
  },
  insertarRemedio(remedio) {
    REMEDIOS = [...REMEDIOS, remedio].sort((a, b) => aMinutos(a.hora) - aMinutos(b.hora));   // el horario queda en orden
    repositorio.guardar('guardia-remedios', REMEDIOS);
    this.notificar({ tipo: 'remedio' });
  },
  quitarRemedio(id) {
    REMEDIOS = REMEDIOS.filter((r) => r.id !== id);
    repositorio.guardar('guardia-remedios', REMEDIOS);
    this.notificar({ tipo: 'remedio' });
  },
  agregarFamilia(coleccion, item) {
    this.familia[coleccion].unshift(item);   // lo más nuevo primero
    repositorio.guardar('guardia-familia', this.familia);
    this.notificar({ tipo: 'familia' });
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
  if (e.key === 'guardia-remedios') { REMEDIOS = repositorio.leer('guardia-remedios', structuredClone(REMEDIOS_INICIALES)); modelo.notificar({ tipo: 'externo' }); }
});

// La hora es la del reloj: las tomas se miden contra ella, así que se actualiza sola cada 30 segundos
function horaActual() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
setInterval(() => {
  const ahora = horaActual();
  if (ahora !== modelo.hora) { modelo.hora = ahora; modelo.notificar({ tipo: 'hora' }); }
}, 30000);

function buscarRemedio(id) { return REMEDIOS.find((r) => r.id === id); }
// Los remedios que se toman un día (AAAA-MM-DD): los diarios y los agendados para esa fecha
function remediosDe(iso) { return REMEDIOS.filter((r) => !r.dias || r.dias === 'todos' || r.dias === iso); }

/* ===== 5. Vista: dibujo =====
   Solo lee el modelo y pinta. No guarda nada ni decide reglas. */
function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}
// Etiqueta de estado: siempre color + palabra (la pone el estado, patrón State)
function claseDe(clave, r) {
  const estado = ESTADOS[clave];
  return typeof estado.clase === 'function' ? estado.clase(r) : estado.clase;
}
function etiqueta(r, clave = modelo.estadoDe(r)) {
  return crear('span', `estado ${claseDe(clave, r)}`, ESTADOS[clave].texto(r));
}
function boton(texto, clase, datos, etiquetaAccesible) {
  const b = crear('button', `boton ${clase}`, texto);
  b.type = 'button';
  Object.assign(b.dataset, datos);
  if (etiquetaAccesible) b.setAttribute('aria-label', etiquetaAccesible);
  return b;
}

// Qué día se ve: hoy, uno futuro (programado) o uno pasado (sin registro)
function modoDe(iso) { return iso === FECHA_ISO ? 'hoy' : iso > FECHA_ISO ? 'futuro' : 'pasado'; }

// Una toma, en tres formatos: 'completa' (línea de tiempo con acciones, Medicación),
// 'filas' (fila con acciones, Panel) y 'lectura' (fila sin botones, Inicio).
function filaToma(r, tipo, modo) {
  const clave = modo === 'futuro' ? 'programado' : modo === 'pasado' ? 'sinregistro' : modelo.estadoDe(r);
  const linea = tipo === 'completa';
  const li = crear('li', linea ? 'toma' : 'toma fila-toma');
  li.dataset.estado = clave;
  li.dataset.tono = claseDe(clave, r).replace('estado-', '');   // ok · aviso · info · alerta · pendiente
  li.dataset.id = r.id;

  const cuerpo = crear('div', 'toma-cuerpo');
  cuerpo.append(crear(linea ? 'h3' : 'strong', null, r.nombre), crear('p', null, `${r.dosis} · ${r.cuando}`), etiqueta(r, clave));

  li.append(crear('span', 'toma-hora num', r.hora));
  if (linea) {
    const nodo = crear('span', 'toma-nodo');
    nodo.setAttribute('aria-hidden', 'true');
    if (clave === 'tomada') nodo.innerHTML = ICONO_TILDE;
    const riel = crear('span', 'riel');
    riel.append(nodo);
    li.append(riel);
  }
  li.append(cuerpo);

  if (tipo !== 'lectura') {
    const accion = crear('div', 'toma-accion');
    const chico = linea ? '' : ' boton-chico';
    const queOfrece = ESTADOS[clave].accion(r);
    if (queOfrece === 'registrar') {
      accion.append(boton('Marcar como dado', `boton-primario${chico}`, { registrar: r.id }, `Marcar como dado: ${r.nombre}`));
    } else if (queOfrece === 'deshacer') {
      accion.append(boton('Deshacer', `boton-secundario${chico}`, { deshacer: r.id }, `Deshacer el registro de ${r.nombre}`));
    } else if (queOfrece === 'quitar') {
      accion.append(boton('Quitar', 'boton-secundario boton-chico', { quitar: r.id }, `Quitar ${r.nombre} del horario`));
    }
    if (accion.childElementCount) li.append(accion);
  }
  return li;
}

function marcaAhora() {
  const li = crear('li', 'ahora-marca');
  const hora = crear('span', 'num');
  hora.append(crear('span', 'solo-lector', 'Ahora: '), document.createTextNode(modelo.hora));
  const riel = crear('span', 'riel');
  riel.append(crear('span', 'punto-ahora'));
  const texto = crear('span', 'ahora-linea');
  texto.append(crear('b', null, 'Ahora'), crear('span', 'raya'));
  li.append(hora, riel, texto);
  return li;
}

let primeraVez = true;
function dibujarLineas(recien) {
  document.querySelectorAll('[data-linea]').forEach((lista) => {
    const tipo = lista.dataset.linea;
    const iso = tipo === 'completa' ? diaElegido : FECHA_ISO;   // Inicio y Panel siempre muestran hoy
    const modo = modoDe(iso);
    const conMarca = tipo === 'completa' && modo === 'hoy';
    const filas = [];
    let marcaPuesta = false;
    remediosDe(iso).forEach((r) => {
      if (conMarca && !marcaPuesta && aMinutos(r.hora) > aMinutos(modelo.hora)) { filas.push(marcaAhora()); marcaPuesta = true; }
      filas.push(filaToma(r, tipo, modo));
    });
    if (conMarca && !marcaPuesta) filas.push(marcaAhora());
    if (!filas.length) filas.push(crear('li', 'vacia', 'No hay medicamentos agendados para este día.'));
    // Entrada en cascada solo la primera vez (no en cada registro)
    if (primeraVez) filas.forEach((f, i) => { f.classList.add('entra'); f.style.setProperty('--i', i); });
    lista.replaceChildren(...filas);
    if (recien) lista.querySelector(`[data-id="${recien}"]`)?.classList.add('recien');
  });
}

function dibujarResumen() {
  const { tomadas, atrasadas, pendientes, total } = modelo.contar();
  document.querySelectorAll('[data-fecha]').forEach((el) => { el.textContent = FECHA_HOY; });
  document.querySelectorAll('[data-resumen]').forEach((el) => {
    el.textContent = `${tomadas} de ${total} remedios dados${el.dataset.resumen === 'hoy' ? ' hoy' : ''}`;
  });

  // Anillo de progreso
  document.querySelectorAll('.anillo').forEach((anillo) => {
    const avance = anillo.querySelector('.avance');
    const largo = 2 * Math.PI * Number(avance.getAttribute('r'));
    avance.style.strokeDasharray = largo;
    avance.style.strokeDashoffset = total ? largo * (1 - tomadas / total) : largo;
    anillo.querySelector('.anillo-texto').textContent = `${tomadas}/${total}`;
    anillo.setAttribute('aria-valuemax', total);
    anillo.setAttribute('aria-valuenow', tomadas);
  });

  // Frase de estado del Panel: rojo solo si hay algo atrasado de verdad
  const frase = document.getElementById('saludo-estado');
  if (frase) {
    if (atrasadas) frase.textContent = `Falta dar ${atrasadas === 1 ? '1 remedio' : `${atrasadas} remedios`} a Marta.`;
    else if (pendientes) frase.textContent = `Marta está bien hoy. ${pendientes === 1 ? 'Queda 1 remedio' : `Quedan ${pendientes} remedios`} para más tarde.`;
    else frase.textContent = 'Marta está bien hoy. Ya se dieron todos los remedios.';
  }
}

// Panel: la próxima acción, una sola y bien visible
function dibujarAhora() {
  const zona = document.getElementById('ahora');
  if (!zona) return;
  const r = modelo.proximaToma();

  if (!r) {
    zona.dataset.estado = 'listo';
    const listo = crear('div', 'ahora-listo');
    const check = crear('span', 'check');
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = ICONO_TILDE;
    const textos = crear('div');
    const primera = remediosDe(FECHA_ISO)[0];
    textos.append(crear('h2', null, 'Todos los remedios de hoy están dados'),
      crear('p', 'ahora-detalle', primera ? `La próxima es ${primera.nombre}, mañana a las ${primera.hora}.` : 'No falta nada por hoy.'));
    listo.append(check, textos);
    const ver = crear('a', 'boton boton-blanco', 'Ver el detalle');
    ver.href = 'seccion.html';
    zona.replaceChildren(listo, ver);
    return;
  }

  const estado = modelo.estadoDe(r);
  zona.dataset.estado = estado;
  const diferencia = aMinutos(r.hora) - aMinutos(modelo.hora);
  const cuando = diferencia > 0 ? `en ${textoDuracion(diferencia)}` : `hace ${textoDuracion(-diferencia)}`;

  const texto = crear('div', 'ahora-texto');
  const rotulo = crear('p', 'ahora-rotulo');
  rotulo.append(crear('span', 'punto'), document.createTextNode(estado === 'atrasada' ? 'Remedio atrasado' : 'Próximo remedio'));
  const dato = crear('div', 'ahora-dato');
  const titulo = crear('h2', 'ahora-nombre', `${r.nombre} ${r.dosis}`);
  titulo.id = 'ahora-titulo';
  titulo.tabIndex = -1;
  dato.append(crear('span', 'ahora-hora', r.hora), titulo);
  texto.append(rotulo, dato, crear('p', 'ahora-detalle', `${r.cuando} · ${cuando}`), etiqueta(r));
  zona.replaceChildren(texto, boton('Marcar como dado', 'boton-blanco boton-grande', { registrar: r.id }, `Marcar como dado: ${r.nombre}`));
}

/* ----- Semana (solo en Medicación): moverse entre días para ver o agendar ----- */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
let diaElegido = FECHA_ISO;   // el día que se ve en la línea de tiempo
let semana = 0;               // 0 = esta semana, 1 = la que viene, -1 = la anterior

function sumarDias(iso, n) {
  const d = aDia(iso);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function lunesDe(n) { return sumarDias(FECHA_ISO, -((aDia(FECHA_ISO).getDay() + 6) % 7) + n * 7); }
function fechaTexto(iso) { const d = aDia(iso); return `${DIAS_LARGO[d.getDay()].toLowerCase()} ${d.getDate()} de ${MESES[d.getMonth()]}`; }

function dibujarSemana() {
  const contenedor = document.getElementById('semana-dias');
  if (!contenedor) return;   // no estamos en Medicación
  const lunes = lunesDe(semana);
  const domingo = sumarDias(lunes, 6);
  const dl = aDia(lunes);
  const dd = aDia(domingo);
  document.getElementById('semana-rango').textContent = dl.getMonth() === dd.getMonth()
    ? `Del ${dl.getDate()} al ${dd.getDate()} de ${MESES[dd.getMonth()]}`
    : `Del ${dl.getDate()} de ${MESES[dl.getMonth()]} al ${dd.getDate()} de ${MESES[dd.getMonth()]}`;

  const botones = [];
  for (let i = 0; i < 7; i++) {
    const iso = sumarDias(lunes, i);
    const d = aDia(iso);
    const cantidad = remediosDe(iso).length;
    const b = crear('button', 'dia');
    b.type = 'button';
    b.dataset.dia = iso;
    if (iso === FECHA_ISO) b.dataset.hoy = '';
    b.setAttribute('aria-pressed', String(iso === diaElegido));
    b.setAttribute('aria-label', `${fechaTexto(iso)}${iso === FECHA_ISO ? ', hoy' : ''}, ${cantidad} ${cantidad === 1 ? 'remedio' : 'remedios'}`);
    b.append(crear('span', 'nom', DIAS_CORTO[d.getDay()]), crear('span', 'dnum', String(d.getDate())),
      crear('span', 'dpie', iso === FECHA_ISO ? 'Hoy' : `${cantidad} ${cantidad === 1 ? 'remedio' : 'remedios'}`));
    botones.push(b);
  }
  contenedor.replaceChildren(...botones);

  const modo = modoDe(diaElegido);
  document.getElementById('dia-titulo').textContent = modo === 'hoy' ? 'Horario de hoy' : `Horario del ${fechaTexto(diaElegido)}`;
  document.getElementById('agregar-remedio').disabled = modo === 'pasado';   // no se agenda hacia atrás
}

/* ----- Familia y agenda (solo en el Panel) ----- */
const DIAS_LARGO = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DIAS_CORTO = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const aDia = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const diasEntre = (iso) => Math.round((aDia(iso) - aDia(FECHA_ISO)) / 86400000);  // negativo = pasado
const cuandoFuturo = (n) => (n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`);
const cuandoPasado = (n) => (n === 0 ? 'hoy' : n === -1 ? 'ayer' : `hace ${-n} días`);
const cuandoDe = (iso) => { const n = diasEntre(iso); return n >= 0 ? cuandoFuturo(n) : cuandoPasado(n); };
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* ----- Familia y agenda: filtros + paginado de a 3 (Panel) -----
   Cada elemento es { tipo, fila() }: "fila" construye el <li> recién cuando se muestra. */
const POR_PAGINA = 3;
let filtroFamilia = 'todos';   // todos | turno | visita | aviso | medicacion
let paginaFamilia = 0;

// Una fila: etiqueta del tipo + cuándo, título y detalle (todo con textContent, nunca innerHTML)
function filaFamilia(rotulo, claseRotulo, cuando, titulo, detalle) {
  const li = crear('li', 'fam-fila');
  const cab = crear('div', 'fam-cab');
  cab.append(crear('span', `etiqueta ${claseRotulo}`.trim(), rotulo), crear('span', 'fam-cuando', mayuscula(cuando)));
  li.append(cab, crear('strong', null, titulo), crear('p', null, detalle));
  return li;
}
function filaTurno(t) {
  const d = aDia(t.fecha);
  const acompana = t.acompana === 'Nadie' ? 'Falta quien la acompañe.' : `La acompaña ${t.acompana}.`;
  return filaFamilia('Turno', '', cuandoDe(t.fecha), t.medico,
    `${DIAS_LARGO[d.getDay()]} ${d.getDate()}, ${t.hora} h${t.lugar ? ` · ${t.lugar}` : ''}. ${acompana}`);
}
function filaVisita(v) {
  return filaFamilia('Visita', 'etiqueta-ok', cuandoDe(v.fecha), `${v.quien}, de ${v.desde} a ${v.hasta} h`, v.nota || 'Sin notas.');
}
function filaAviso(a) {
  return filaFamilia(a.urgente ? 'Aviso urgente' : 'Aviso', a.urgente ? 'etiqueta-alerta' : 'etiqueta-neutra', a.cuando, `Para ${a.para}`, a.texto);
}

// Todo lo de la familia en un solo orden: lo fijo, turnos por fecha, visitas y avisos más nuevos primero
function itemsFamilia() {
  const f = modelo.familia;
  const items = [];
  items.push({ tipo: 'cargo', fila: () => filaFamilia('A cargo', '', 'Esta semana', 'Lucía (hija)', 'Del lunes 7 al domingo 13. Después sigue Tomy.') });
  [...f.turnos].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
    .forEach((t) => items.push({ tipo: 'turno', fila: () => filaTurno(t) }));
  [...f.visitas].sort((a, b) => (b.fecha + b.desde).localeCompare(a.fecha + a.desde))
    .forEach((v) => items.push({ tipo: 'visita', fila: () => filaVisita(v) }));
  f.avisos.forEach((a) => items.push({ tipo: 'aviso', fila: () => filaAviso(a) }));
  items.push({ tipo: 'medicacion', fila: () => filaFamilia('Cambio de medicación', 'etiqueta-alerta', 'Hace 3 días',
    'Atorvastatina pasa a la noche', 'Indicó el Dr. Ruiz.') });
  return items;
}

function dibujarFamilia() {
  const lista = document.getElementById('familia-lista');
  if (!lista) return;   // no estamos en el Panel

  const filtrados = itemsFamilia().filter((i) => filtroFamilia === 'todos' || i.tipo === filtroFamilia);
  const paginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  paginaFamilia = Math.min(paginaFamilia, paginas - 1);
  const desde = paginaFamilia * POR_PAGINA;
  const visibles = filtrados.slice(desde, desde + POR_PAGINA);

  if (visibles.length) lista.replaceChildren(...visibles.map((i) => i.fila()));
  else lista.replaceChildren(crear('li', 'vacia', 'No hay nada de este tipo todavía.'));

  document.getElementById('fam-cuenta').textContent = filtrados.length
    ? `${desde + 1}–${Math.min(desde + POR_PAGINA, filtrados.length)} de ${filtrados.length}`
    : '0 de 0';
  document.getElementById('fam-ant').disabled = paginaFamilia === 0;
  document.getElementById('fam-sig').disabled = paginaFamilia >= paginas - 1;
}

// La vista se suscribe al modelo: cada cambio la redibuja (patrón Observer)
function dibujarTodo(cambio) {
  dibujarResumen();
  dibujarAhora();
  dibujarFamilia();
  dibujarSemana();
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
      mostrarAviso(`${r.nombre} marcado como dado a las ${modelo.hora}.`, { texto: 'Deshacer', alHacer: () => this.deshacer() });
    },
    deshacer() {
      modelo.quitar(id);
      enfocar(`[data-registrar="${id}"]`);
      mostrarAviso(`Se deshizo el registro de ${r.nombre}.`);
    },
  };
}

function comandoQuitarRemedio(id) {
  const r = buscarRemedio(id);
  return {
    ejecutar() {
      modelo.quitarRemedio(id);
      mostrarAviso(`${r.nombre} quitado del horario.`, { texto: 'Deshacer', alHacer: () => this.deshacer() });
    },
    deshacer() {
      modelo.insertarRemedio(r);
      mostrarAviso(`${r.nombre} volvió al horario.`);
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
    `${r.nombre} es a las ${r.hora}. Faltan ${textoDuracion(falta)}. Marcalo solo si ya se lo diste.`;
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
  const b = evento.target.closest('button[data-registrar], button[data-deshacer], button[data-quitar]');
  if (!b) return;
  if (b.dataset.registrar) pedirRegistro(b.dataset.registrar);
  else if (b.dataset.quitar) comandoQuitarRemedio(b.dataset.quitar).ejecutar();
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
  const modo = temaVisible();
  document.documentElement.dataset.modo = modo;   // el CSS mueve la perilla según este valor
  botonTema?.setAttribute('aria-checked', String(modo === 'dark'));
}
function aplicarTema(destino) {
  const delSistema = sistemaOscuro.matches ? 'dark' : 'light';
  if (destino === delSistema) repositorio.borrar('guardia-tema');
  else localStorage.setItem('guardia-tema', destino);  // texto plano (no JSON): lo lee el script del <head> antes de pintar
  metaTema.content = destino === delSistema ? 'light dark' : destino;
  actualizarBotonTema();
}

function cambiarTema(destino) {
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
}

botonTema?.addEventListener('click', () => {
  cambiarTema(temaVisible() === 'dark' ? 'light' : 'dark');
});

// Si cambia el sistema o se cambia el tema en otra pestaña, el botón se mantiene al día
sistemaOscuro.addEventListener('change', actualizarBotonTema);
addEventListener('storage', (e) => {
  if (e.key !== 'guardia-tema') return;
  metaTema.content = e.newValue || 'light dark';
  actualizarBotonTema();
});

/* ===== 8. Menú lateral plegable =====
   Plegado deja solo los íconos y se acuerda en el navegador (el <head> lo aplica antes de pintar). */
const botonPlegar = document.querySelector('[data-plegar]');
function aplicarMenu(plegado) {
  document.documentElement.classList.toggle('menu-min', plegado);
  if (!botonPlegar) return;
  botonPlegar.setAttribute('aria-expanded', String(!plegado));
  botonPlegar.setAttribute('aria-label', plegado ? 'Mostrar menú' : 'Ocultar menú');
  botonPlegar.title = plegado ? 'Mostrar menú' : '';
  botonPlegar.querySelector('[data-plegar-texto]').textContent = plegado ? 'Mostrar' : 'Ocultar';
}
botonPlegar?.addEventListener('click', () => {
  const plegado = !document.documentElement.classList.contains('menu-min');
  localStorage.setItem('guardia-menu-min', String(plegado));
  aplicarMenu(plegado);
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

// Medicación: elegir un día de la semana y moverse a la anterior o la siguiente
function redibujarDia() { dibujarSemana(); dibujarLineas(); }
function irASemana(n) {
  semana = n;
  diaElegido = n === 0 ? FECHA_ISO : lunesDe(n);   // al cambiar de semana se ve su lunes (o hoy)
  redibujarDia();
}
document.getElementById('semana-dias')?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-dia]');
  if (!b) return;
  diaElegido = b.dataset.dia;
  redibujarDia();
  enfocar(`[data-dia="${diaElegido}"]`);   // la fila se redibuja: el foco vuelve al mismo día
});
// Si se repite todos los días, la fecha no hace falta
document.getElementById('m-repite')?.addEventListener('change', (e) => { document.getElementById('m-fecha').disabled = e.target.value === 'todos'; });
document.getElementById('sem-ant')?.addEventListener('click', () => irASemana(semana - 1));
document.getElementById('sem-hoy')?.addEventListener('click', () => irASemana(0));
document.getElementById('sem-sig')?.addEventListener('click', () => irASemana(semana + 1));

// Familia y agenda: filtro por tipo y paginado (Anterior / Siguiente)
document.getElementById('fam-filtro')?.addEventListener('change', (e) => {
  filtroFamilia = e.target.value;
  paginaFamilia = 0;
  dibujarFamilia();
});
document.getElementById('fam-ant')?.addEventListener('click', () => { paginaFamilia--; dibujarFamilia(); });
document.getElementById('fam-sig')?.addEventListener('click', () => { paginaFamilia++; dibujarFamilia(); });

// Formularios de "Familia y agenda": cada botón abre su diálogo; al guardar, el modelo se actualiza
const FORMULARIOS = {
  visita: {
    coleccion: 'visitas',
    guardado: (d) => { modelo.agregarFamilia('visitas', { quien: d.quien, fecha: d.fecha, desde: d.desde, hasta: d.hasta, nota: d.nota.trim() }); return `Visita de ${d.quien} anotada.`; },
  },
  remedio: {
    // Antes de abrir: la fecha arranca en el día que estás viendo (y no deja elegir días pasados)
    antes: () => {
      const fecha = document.getElementById('m-fecha');
      fecha.min = FECHA_ISO;
      fecha.value = diaElegido < FECHA_ISO ? FECHA_ISO : diaElegido;
      fecha.disabled = false;
    },
    guardado: (d) => {
      const diario = d.repite === 'todos';
      modelo.agregarRemedio({ nombre: d.nombre.trim(), dosis: d.dosis.trim(), hora: d.hora, cuando: d.cuando, dias: diario ? 'todos' : d.fecha });
      if (!diario) {   // se muestra el día donde quedó agendado, aunque sea de otra semana
        const lunes = sumarDias(d.fecha, -((aDia(d.fecha).getDay() + 6) % 7));
        semana = Math.round((aDia(lunes) - aDia(lunesDe(0))) / (7 * 86400000));
        diaElegido = d.fecha;
        redibujarDia();
      }
      return `${d.nombre.trim()} agendado ${diario ? 'todos los días' : `para el ${fechaTexto(d.fecha)}`} a las ${d.hora}.`;
    },
  },
  turno: {
    coleccion: 'turnos',
    guardado: (d) => { modelo.agregarFamilia('turnos', { medico: d.medico.trim(), fecha: d.fecha, hora: d.hora, lugar: d.lugar.trim(), acompana: d.acompana }); return 'Turno guardado en «Familia y agenda».'; },
  },
  aviso: {
    coleccion: 'avisos',
    guardado: (d) => { modelo.agregarFamilia('avisos', { para: d.para, texto: d.texto.trim(), urgente: d.urgencia === 'Urgente', cuando: `hoy ${modelo.hora}` }); return 'Aviso guardado. En el prototipo no sale por WhatsApp.'; },
  },
};

document.querySelectorAll('[data-abrir]').forEach((b) => {
  const nombre = b.dataset.abrir;
  const dlg = document.getElementById(`dlg-${nombre}`);
  if (!dlg) return;
  b.addEventListener('click', () => {
    dlg.querySelector('form').reset();   // cada vez empieza con los valores de inicio
    FORMULARIOS[nombre].antes?.();
    dlg.returnValue = '';                // Esc no debe guardar nada
    dlg.showModal();
  });
  dlg.addEventListener('close', () => {
    if (dlg.returnValue !== 'guardar') return;
    const datos = Object.fromEntries(new FormData(dlg.querySelector('form')));
    mostrarAviso(FORMULARIOS[nombre].guardado(datos));
  });
});

actualizarBotonTema();
aplicarMenu(document.documentElement.classList.contains('menu-min'));
dibujarTodo();
