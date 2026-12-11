// Contenido de las hojas inferiores. Cada una arma un comando (dominio/comandos) y se lo pasa al
// almacén; la hoja no toca el estado directamente.

import { useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import * as C from '../dominio/comandos';
import { quedan, registroDe, omisionDe, textoSigno } from '../dominio/consultas';
import { estadoDe, MINUTOS_ANTICIPO } from '../dominio/estados';
import { esFecha, esHora, fecha, mas, minutos, DIAS } from '../dominio/fechas';
import type { Aviso, Evento, Ficha, Medicamento, Signo, TipoEvento, Urgencias } from '../dominio/tipos';
import { almacen, useEstado } from '../estado/almacen';
import { useReloj } from '../estado/reloj';
import { FUENTE, useTema } from '../tema/tema';
import { FilaAccion, T } from './base';
import { Campo } from './Campo';
import { Hoja, useHojas } from './Hoja';

const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Fechas en los formularios: la familia escribe 11/12/2026; el modelo guarda 2026-12-11.
const aTexto = (f: string) => (f ? f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : '');
const deTexto = (t: string) => {
  const m = t.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const f = m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  return esFecha(f) ? f : null;
};

const OBLIGATORIO = 'Este campo es obligatorio.';

/** Acciones sobre una toma que piden hoja (confirmar si es muy temprano). */
export function useAccionesToma() {
  const hojas = useHojas();
  const e = useEstado();
  const { hoy, ahora } = useReloj();
  return {
    dar(med: Medicamento) {
      if (minutos(med.hora) - minutos(ahora) > MINUTOS_ANTICIPO) {
        hojas.abrir(
          <Hoja
            titulo="Aún no es el horario"
            texto={'El horario de ' + med.nombre + ' es a las ' + med.hora + ' y son las ' + ahora + '. Confirme solo si ya se le administró a ' + e.persona + '.'}
            principal={{ texto: 'Sí, se administró', onPress: () => { hojas.cerrar(); almacen.ejecutar(C.marcarToma(med, hoy, e.usuario, ahora)); } }}
          />,
        );
      } else {
        hojas.cerrar();
        almacen.ejecutar(C.marcarToma(med, hoy, e.usuario, ahora));
      }
    },
    detalle(med: Medicamento, f: string) {
      hojas.abrir(<HojaDetalle med={med} f={f} />);
    },
    omitir(med: Medicamento) {
      hojas.abrir(<HojaOmitir med={med} />);
    },
  };
}

function HojaDetalle({ med, f }: { med: Medicamento; f: string }) {
  const e = useEstado();
  const hojas = useHojas();
  const { hoy, ahora } = useReloj();
  const acciones = useAccionesToma();
  const r = registroDe(e, f, med.id);
  const om = omisionDe(e, f, med.id);
  const estado = estadoDe(e, f, med, hoy, ahora);
  const texto = om
    ? 'Horario: ' + med.hora + '. No se administró: ' + om.motivo + ' (' + om.quien + ', ' + om.hora + ').'
    : 'Horario: ' + med.hora + (med.cuando ? ' · ' + med.cuando : '') + '. ' + (r ? 'Administrado por ' + r.quien + ' a las ' + r.hora + '.' : 'Aún sin administrar.') + (typeof med.stock === 'number' ? ' ' + quedan(med) + '.' : '');
  return (
    <Hoja
      titulo={med.nombre + ' ' + med.dosis}
      texto={texto}
      principal={estado.marcable && f === hoy ? { texto: 'Marcar como administrado', onPress: () => acciones.dar(med) } : undefined}
      secundaria={{ texto: 'Cerrar' }}
    >
      {f === hoy && estado.corregible ? (
        <FilaAccion icono="reloj" titulo="Corregir el registro" sub="Vuelve a quedar pendiente" onPress={() => { hojas.cerrar(); almacen.ejecutar(C.corregirToma(med, f)); }} />
      ) : f === hoy && estado.marcable ? (
        <FilaAccion icono="triangulo" titulo="No se administró" sub="Registrar el motivo" onPress={() => acciones.omitir(med)} />
      ) : null}
      <FilaAccion icono="editar" titulo="Editar medicamento" sub="Modificar nombre, dosis u horario" onPress={() => hojas.abrir(<HojaMedicamento med={med} />)} />
      <FilaAccion icono="borrar" peligro titulo="Eliminar del plan" sub="Deja de figurar en Medicación" onPress={() => hojas.abrir(
        <Hoja
          titulo={'¿Eliminar ' + med.nombre + '?'}
          texto={'Se quita del plan de ' + e.persona + '. Puede deshacerlo enseguida.'}
          principal={{ texto: 'Eliminar', variante: 'peligro', onPress: () => { hojas.cerrar(); almacen.ejecutar(C.eliminarMedicamento(med)); } }}
        />,
      )} />
    </Hoja>
  );
}

const MOTIVOS: [string, string][] = [
  ['Rechazó el medicamento', 'No quiso recibirlo'],
  ['Indicación médica', 'Un profesional pidió suspenderlo'],
  ['Sin existencias', 'No quedaban unidades en casa'],
  ['Otro motivo', 'Ninguno de los anteriores'],
];

function HojaOmitir({ med }: { med: Medicamento }) {
  const e = useEstado();
  const hojas = useHojas();
  const { hoy, ahora } = useReloj();
  return (
    <Hoja titulo="Motivo de no administración" texto={med.nombre + ' ' + med.dosis + ' · ' + med.hora + '. El motivo queda visible para la familia.'}>
      {MOTIVOS.map(([motivo, sub]) => (
        <FilaAccion key={motivo} icono="triangulo" titulo={motivo} sub={sub} onPress={() => { hojas.cerrar(); almacen.ejecutar(C.omitirToma(med, hoy, e.usuario, ahora, motivo)); }} />
      ))}
    </Hoja>
  );
}

/** «Agregar», el botón del centro de la barra. */
export function HojaAgregar() {
  const e = useEstado();
  const hojas = useHojas();
  return (
    <Hoja titulo="Agregar">
      <FilaAccion icono="receta" titulo="Medicamento" sub="Nombre, dosis y horario" onPress={() => hojas.abrir(<HojaMedicamento />)} />
      <FilaAccion icono="visita" titulo="Visita" sub={'Registrar el estado de ' + e.persona} onPress={() => hojas.abrir(<HojaEvento tipo="Visita" />)} />
      <FilaAccion icono="turno" titulo="Turno médico" sub="Fecha, horario y lugar" onPress={() => hojas.abrir(<HojaEvento tipo="Turno" />)} />
      <FilaAccion icono="signos" titulo="Signos vitales" sub="Presión, glucemia y temperatura" onPress={() => hojas.abrir(<HojaSigno />)} />
      <FilaAccion icono="aviso" titulo="Aviso a la familia" sub="Notificar a todos los integrantes" onPress={() => hojas.abrir(<HojaAviso />)} />
    </Hoja>
  );
}

function Interruptor({ rotulo, valor, onCambio }: { rotulo: string; valor: boolean; onCambio: (v: boolean) => void }) {
  const { c } = useTema();
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: valor }} onPress={() => onCambio(!valor)} style={[estilos.interruptor, { borderColor: c.plata }]}>
      <T v="fuerte">{rotulo}</T>
      <Switch value={valor} onValueChange={onCambio} trackColor={{ true: c.azul, false: c.plata }} thumbColor="#FFFFFF" accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
}

const ATAJOS_HORA = [{ texto: 'Desayuno 08:00', valor: '08:00' }, { texto: 'Almuerzo 13:00', valor: '13:00' }, { texto: 'Noche 21:00', valor: '21:00' }];

export function HojaMedicamento({ med }: { med?: Medicamento }) {
  const hojas = useHojas();
  const { hoy } = useReloj();
  const [v, setV] = useState({
    nombre: med?.nombre ?? '', dosis: med?.dosis ?? '', hora: med?.hora ?? '', cuando: med?.cuando ?? '',
    stock: med?.stock == null ? '' : String(med.stock), fecha: aTexto(med?.solo ?? hoy),
  });
  const [repite, setRepite] = useState(med ? !med.solo : true);
  const [intento, setIntento] = useState(false);
  const f = deTexto(v.fecha);
  const errores = {
    nombre: v.nombre.trim() ? '' : OBLIGATORIO,
    dosis: v.dosis.trim() ? '' : OBLIGATORIO,
    hora: !v.hora.trim() ? OBLIGATORIO : esHora(v.hora.trim()) ? '' : 'Escriba la hora así: 08:30.',
    stock: !v.stock.trim() || /^\d+$/.test(v.stock.trim()) ? '' : 'Ingrese una cantidad entera.',
    fecha: !f ? 'Escriba la fecha así: 11/12/2026.' : f < hoy ? 'La fecha debe ser hoy o posterior.' : '',
  };
  const cambiar = (k: keyof typeof v) => (t: string) => setV({ ...v, [k]: t });
  const guardar = () => {
    if (Object.values(errores).some(Boolean) || !f) return setIntento(true);
    const nuevo: Medicamento = {
      id: med?.id ?? 'm' + id(), nombre: v.nombre.trim(), dosis: v.dosis.trim(), hora: v.hora.trim(), cuando: v.cuando.trim(),
      stock: v.stock.trim() ? Number(v.stock) : null,
      desde: repite ? (med && !med.solo && f === hoy ? med.desde : f) : f,
      solo: repite ? null : f,
    };
    hojas.cerrar();
    almacen.ejecutar(C.guardarMedicamento(nuevo, !med));
    router.navigate('/medicacion');
  };
  return (
    <Hoja titulo={med ? 'Editar medicamento' : 'Nuevo medicamento'} principal={{ texto: 'Guardar medicamento', onPress: guardar }}>
      <Campo rotulo="Nombre del medicamento" valor={v.nombre} onCambio={cambiar('nombre')} placeholder="Ej.: Ibuprofeno" error={errores.nombre} mostrarError={intento} />
      <Campo rotulo="Dosis" valor={v.dosis} onCambio={cambiar('dosis')} placeholder="Ej.: 400 mg" error={errores.dosis} mostrarError={intento} />
      <Campo rotulo="Horario" valor={v.hora} onCambio={cambiar('hora')} placeholder="08:30" keyboardType="numbers-and-punctuation" error={errores.hora} mostrarError={intento} atajos={ATAJOS_HORA} />
      <Campo rotulo="Indicación (opcional)" valor={v.cuando} onCambio={cambiar('cuando')} placeholder="Ej.: Con las comidas" />
      <Campo rotulo="Unidades disponibles (opcional)" valor={v.stock} onCambio={cambiar('stock')} placeholder="Ej.: 30" keyboardType="number-pad" error={errores.stock} mostrarError={intento} />
      <Campo rotulo={repite ? 'Fecha de inicio' : 'Fecha'} valor={v.fecha} onCambio={cambiar('fecha')} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" error={errores.fecha} mostrarError={intento}
        atajos={[{ texto: 'Hoy', valor: aTexto(hoy) }, { texto: 'Mañana', valor: aTexto(mas(hoy, 1)) }]} />
      <Interruptor rotulo="Repetir todos los días" valor={repite} onCambio={setRepite} />
    </Hoja>
  );
}

export function HojaEvento({ tipo, ev }: { tipo: TipoEvento; ev?: Evento }) {
  const e = useEstado();
  const hojas = useHojas();
  const { hoy } = useReloj();
  const turno = tipo === 'Turno';
  const partes = ev && turno ? ev.detalle.split(' · ') : [];
  const acompania = (partes.find((x) => x.startsWith('Acompaña ')) ?? '').slice(9);
  const [v, setV] = useState({
    nombre: ev ? (turno ? ev.titulo : ev.titulo.replace('Visita de ', '')) : turno ? '' : e.usuario,
    fecha: aTexto(ev?.fecha ?? hoy),
    hora: partes[0] ?? '',
    acompania,
    lugar: partes.slice(1).filter((x) => !x.startsWith('Acompaña ')).join(' · '),
    nota: ev && !turno ? ev.detalle : '',
  });
  const [intento, setIntento] = useState(false);
  const f = deTexto(v.fecha);
  const errores = {
    nombre: v.nombre.trim() ? '' : OBLIGATORIO,
    fecha: !f ? 'Escriba la fecha así: 11/12/2026.' : turno && f < hoy ? 'La fecha debe ser hoy o posterior.' : !turno && f > hoy ? 'La fecha de la visita no puede ser futura.' : '',
    hora: !turno ? '' : !v.hora.trim() ? OBLIGATORIO : esHora(v.hora.trim()) ? '' : 'Escriba la hora así: 10:30.',
    nota: turno || v.nota.trim() ? '' : OBLIGATORIO,
  };
  const cambiar = (k: keyof typeof v) => (t: string) => setV({ ...v, [k]: t });
  const integrantes = e.integrantes.map((i) => ({ texto: i.nombre, valor: i.nombre }));
  const guardar = () => {
    if (Object.values(errores).some(Boolean) || !f) return setIntento(true);
    const nuevo: Evento = {
      id: ev?.id ?? 'e' + id(), tipo, fecha: f,
      titulo: turno ? v.nombre.trim() : 'Visita de ' + v.nombre.trim(),
      detalle: turno ? [v.hora.trim(), v.acompania.trim() && 'Acompaña ' + v.acompania.trim(), v.lugar.trim()].filter(Boolean).join(' · ') : v.nota.trim(),
    };
    hojas.cerrar();
    almacen.ejecutar(C.guardarEvento(nuevo, !ev));
    router.navigate('/agenda');
  };
  const atajosFecha = turno
    ? [{ texto: 'Hoy', valor: aTexto(hoy) }, { texto: 'Mañana', valor: aTexto(mas(hoy, 1)) }]
    : [{ texto: 'Hoy', valor: aTexto(hoy) }, { texto: 'Ayer', valor: aTexto(mas(hoy, -1)) }];
  return (
    <Hoja
      titulo={ev ? (turno ? 'Editar turno' : 'Editar visita') : turno ? 'Nuevo turno médico' : 'Nueva visita'}
      principal={{ texto: turno ? 'Guardar turno' : 'Guardar visita', onPress: guardar }}
    >
      {turno ? (
        <>
          <Campo rotulo="Especialidad o profesional" valor={v.nombre} onCambio={cambiar('nombre')} placeholder="Ej.: Cardiología" error={errores.nombre} mostrarError={intento} />
          <Campo rotulo="Fecha" valor={v.fecha} onCambio={cambiar('fecha')} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" error={errores.fecha} mostrarError={intento} atajos={atajosFecha} />
          <Campo rotulo="Hora" valor={v.hora} onCambio={cambiar('hora')} placeholder="10:30" keyboardType="numbers-and-punctuation" error={errores.hora} mostrarError={intento} />
          <Campo rotulo="Acompaña (opcional)" valor={v.acompania} onCambio={cambiar('acompania')} placeholder="Ej.: Lucía" atajos={integrantes} />
          <Campo rotulo="Lugar (opcional)" valor={v.lugar} onCambio={cambiar('lugar')} placeholder="Ej.: Sanatorio, 2.º piso" />
        </>
      ) : (
        <>
          <Campo rotulo="Realizada por" valor={v.nombre} onCambio={cambiar('nombre')} placeholder="Ej.: Tomás" error={errores.nombre} mostrarError={intento} atajos={integrantes} />
          <Campo rotulo="Fecha" valor={v.fecha} onCambio={cambiar('fecha')} placeholder="DD/MM/AAAA" keyboardType="numbers-and-punctuation" error={errores.fecha} mostrarError={intento} atajos={atajosFecha} />
          <Campo rotulo="Estado y observaciones" valor={v.nota} onCambio={cambiar('nota')} placeholder="Ej.: Estable, almorzó con normalidad" multiline style={{ minHeight: 80 }} error={errores.nota} mostrarError={intento} />
        </>
      )}
    </Hoja>
  );
}

export function HojaVerEvento({ ev }: { ev: Evento }) {
  const hojas = useHojas();
  const d = fecha(ev.fecha);
  return (
    <Hoja
      titulo={ev.titulo}
      texto={(ev.tipo === 'Turno' ? 'Turno médico' : 'Visita') + ' · ' + DIAS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + ' · ' + ev.detalle}
      secundaria={{ texto: 'Cerrar' }}
    >
      <FilaAccion icono="editar" titulo="Editar" sub="Modificar los datos" onPress={() => hojas.abrir(<HojaEvento tipo={ev.tipo} ev={ev} />)} />
      <FilaAccion icono="borrar" peligro titulo="Eliminar" sub="Puede deshacerlo enseguida" onPress={() => { hojas.cerrar(); almacen.ejecutar(C.eliminarEvento(ev)); }} />
    </Hoja>
  );
}

export function HojaAviso({ aviso, prioritario }: { aviso?: Aviso; prioritario?: boolean }) {
  const e = useEstado();
  const hojas = useHojas();
  const [nota, setNota] = useState(aviso?.titulo ?? '');
  const [urgente, setUrgente] = useState(aviso?.urgente ?? !!prioritario);
  const [intento, setIntento] = useState(false);
  const guardar = () => {
    if (!nota.trim()) return setIntento(true);
    const nuevo: Aviso = aviso ? { ...aviso, titulo: nota.trim(), urgente } : { id: 'a' + id(), titulo: nota.trim(), detalle: e.usuario + ' · recién', urgente, leido: false };
    hojas.cerrar();
    almacen.ejecutar(C.guardarAviso(nuevo, !aviso));
    router.navigate('/familia');
  };
  return (
    <Hoja titulo={aviso ? 'Editar aviso' : 'Aviso a la familia'} principal={{ texto: aviso ? 'Guardar aviso' : 'Enviar aviso', onPress: guardar }}>
      <Campo rotulo="Mensaje para la familia" valor={nota} onCambio={setNota} placeholder="Ej.: Reponer Enalapril esta semana" multiline style={{ minHeight: 80 }} error={nota.trim() ? '' : OBLIGATORIO} mostrarError={intento} />
      <Interruptor rotulo="Marcar como prioritario" valor={urgente} onCambio={setUrgente} />
    </Hoja>
  );
}

export function HojaVerAviso({ aviso }: { aviso: Aviso }) {
  const hojas = useHojas();
  return (
    <Hoja titulo={aviso.titulo} texto={aviso.detalle} secundaria={{ texto: 'Cerrar' }}>
      <FilaAccion icono="editar" titulo="Editar" sub="Modificar el mensaje" onPress={() => hojas.abrir(<HojaAviso aviso={aviso} />)} />
      <FilaAccion icono="borrar" peligro titulo="Eliminar" sub="Puede deshacerlo enseguida" onPress={() => { hojas.cerrar(); almacen.ejecutar(C.eliminarAviso(aviso)); }} />
    </Hoja>
  );
}

export function HojaCuidador() {
  const e = useEstado();
  const hojas = useHojas();
  const puede = e.creador === e.usuario;
  if (!puede) {
    return <Hoja titulo={e.cuidador + ' está a cargo'} texto="Solo quien creó el grupo puede cambiarlo." secundaria={{ texto: 'Cerrar' }} />;
  }
  return (
    <Hoja titulo="¿Quién queda a cargo?">
      {e.integrantes.map((i) => (
        <FilaAccion key={i.nombre} icono="familia" titulo={i.nombre} sub={i.nombre === e.cuidador ? 'Responsable actual' : 'Asignar como responsable'}
          onPress={() => { hojas.cerrar(); if (i.nombre !== e.cuidador) almacen.ejecutar(C.cambiarCuidador(i.nombre)); }} />
      ))}
    </Hoja>
  );
}

export function HojaInvitar() {
  const e = useEstado();
  const { c } = useTema();
  const compartir = () => Share.share({ message: 'Sumate al grupo de cuidado de ' + e.persona + ' en Familycare con el código ' + e.codigo + '.' });
  return (
    <Hoja
      titulo="Invitar a un familiar"
      texto="Comparta este código. Al ingresarlo cuando crea su cuenta, su familiar accede a la misma información."
      principal={{ texto: 'Compartir código', onPress: compartir }}
      secundaria={{ texto: 'Listo' }}
    >
      <View style={[estilos.codigo, { backgroundColor: c.superficie, borderColor: c.azul }]}>
        <T v="chico" color={c.textoSuave}>Código de invitación</T>
        <T selectable style={{ fontFamily: FUENTE.titulo, fontSize: 30, letterSpacing: 2.4, color: c.titulo, marginTop: 4 }}>{e.codigo}</T>
      </View>
    </Hoja>
  );
}

/** Llamada con confirmación: evita marcar al 107 por un toque sin querer. */
export function HojaLlamar({ numero, nombre }: { numero: string; nombre: string }) {
  const hojas = useHojas();
  return (
    <Hoja
      titulo={'¿Llamar a ' + nombre + '?'}
      texto={numero === '107' ? 'Use este número solo ante una urgencia.' : 'Se abre el teléfono con el número ' + numero + '.'}
      principal={{ texto: 'Sí, llamar', onPress: () => { hojas.cerrar(); Linking.openURL('tel:' + numero.replace(/\s/g, '')); } }}
    />
  );
}

export function HojaMenu() {
  const e = useEstado();
  const hojas = useHojas();
  const { oscuro, alternar } = useTema();
  const ir = (ruta: string) => { hojas.cerrar(); router.push(ruta as never); };
  return (
    <Hoja
      titulo={e.usuario}
      texto={'Integrante de la familia de ' + e.persona + '.'}
      principal={{ texto: 'Cerrar sesión', onPress: () => { hojas.cerrar(); almacen.salir().then(() => router.replace('/ingreso')); } }}
      secundaria={{ texto: 'Volver' }}
    >
      <FilaAccion icono="persona" titulo="Mi cuenta" sub="Nombre, correo y contraseña" onPress={() => ir('/cuenta')} />
      <FilaAccion icono="ficha" titulo={'Ficha médica de ' + e.persona} sub="Alergias, condiciones y contactos" onPress={() => ir('/ficha')} />
      <FilaAccion icono="calendario" titulo="Historial" sub="Cumplimiento del mes y faltantes" onPress={() => ir('/historial')} />
      <FilaAccion icono="signos" titulo="Signos vitales" sub="Presión, glucemia y temperatura" onPress={() => ir('/signos')} />
      <FilaAccion icono="campana" titulo="Notificaciones" sub="Atrasos, turnos y reposiciones" onPress={() => ir('/notificaciones')} />
      <FilaAccion icono={oscuro ? 'sol' : 'luna'} titulo="Apariencia" sub={oscuro ? 'Oscura · toque para pasar a clara' : 'Clara · toque para pasar a oscura'} onPress={() => { alternar(); hojas.cerrar(); }} />
      <FilaAccion icono="invitar" titulo="Invitar a un familiar" sub={'Código ' + e.codigo} onPress={() => hojas.abrir(<HojaInvitar />)} />
      <FilaAccion icono="ayuda" titulo="Ayuda" sub="Preguntas frecuentes y soporte" onPress={() => ir('/ayuda')} />
      <FilaAccion icono="receta" titulo="Volver a cargar el ejemplo" sub="Reinicia la demo con la familia de Marta" onPress={() => { hojas.cerrar(); almacen.verEjemplo(); router.navigate('/inicio'); }} />
    </Hoja>
  );
}

const CAMPOS_FICHA: [keyof Ficha, string, string, ('default' | 'numeric' | 'phone-pad')?][] = [
  ['edad', 'Edad', 'Ej.: 78', 'numeric'],
  ['sangre', 'Grupo sanguíneo', 'Ej.: A+'],
  ['alergias', 'Alergias', 'Ej.: Penicilina'],
  ['condiciones', 'Condiciones (separadas por comas)', 'Ej.: Hipertensión, diabetes'],
  ['medico', 'Médico de cabecera y teléfono', 'Ej.: Dra. Ríos · 261 555 0101'],
  ['obra', 'Obra social', 'Ej.: PAMI'],
  ['contacto', 'Contacto de emergencia', 'Nombre y apellido'],
  ['contactoTel', 'Teléfono del contacto', 'Ej.: 261 555 0199', 'phone-pad'],
];

export function HojaFicha() {
  const e = useEstado();
  const hojas = useHojas();
  const [v, setV] = useState<Ficha>(e.ficha);
  const [intento, setIntento] = useState(false);
  const errores: Partial<Record<keyof Ficha, string>> = {
    edad: !v.edad.trim() || /^\d{1,3}$/.test(v.edad.trim()) ? '' : 'Escriba solo el número, por ejemplo 78.',
    contactoTel: !v.contactoTel.trim() || /^[\d\s+()-]{6,}$/.test(v.contactoTel.trim()) ? '' : 'Escriba solo números, por ejemplo 261 555 0199.',
  };
  const guardar = () => {
    if (Object.values(errores).some(Boolean)) return setIntento(true);
    const limpia = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()])) as Ficha;
    hojas.cerrar();
    almacen.ejecutar(C.guardarFicha(limpia));
  };
  return (
    <Hoja titulo="Ficha médica" texto="Todo es opcional. Lo que complete lo ve solo su grupo familiar." principal={{ texto: 'Guardar ficha', onPress: guardar }}>
      {CAMPOS_FICHA.map(([k, rotulo, ejemplo, teclado]) => (
        <Campo key={k} rotulo={rotulo} valor={v[k]} onCambio={(t) => setV({ ...v, [k]: t })} placeholder={ejemplo} keyboardType={teclado ?? 'default'}
          error={errores[k]} mostrarError={intento} />
      ))}
    </Hoja>
  );
}

/** Acepta «12/8», «120/80» y «12,5/8». */
const esPresion = (s: string) => /^\d{1,3}([.,]\d)?\/\d{1,3}([.,]\d)?$/.test(s);

export function HojaSigno() {
  const e = useEstado();
  const hojas = useHojas();
  const { hoy, ahora } = useReloj();
  const [v, setV] = useState({ presion: '', glucemia: '', temperatura: '' });
  const [intento, setIntento] = useState(false);
  const p = v.presion.trim(), g = v.glucemia.trim(), t = v.temperatura.trim().replace('.', ',');
  const errores = {
    presion: !p || esPresion(p) ? '' : 'Escriba máxima y mínima así: 12/8.',
    glucemia: !g || (/^\d{2,3}$/.test(g) && +g >= 20 && +g <= 600) ? '' : 'Escriba el valor en mg/dL, por ejemplo 104.',
    temperatura: !t || (/^\d{2}(,\d)?$/.test(t) && +t.replace(',', '.') >= 34 && +t.replace(',', '.') <= 43) ? '' : 'Escriba la temperatura así: 36,5.',
  };
  const vacio = !p && !g && !t;
  const guardar = () => {
    if (vacio || Object.values(errores).some(Boolean)) return setIntento(true);
    const s: Signo = { id: 's' + id(), fecha: hoy, hora: ahora, presion: p, glucemia: g, temperatura: t, quien: e.usuario };
    hojas.cerrar();
    almacen.ejecutar(C.registrarSigno(s));
    router.navigate('/signos' as never);
  };
  return (
    <Hoja titulo="Registrar medición" texto={'Hoy, ' + ahora + '. Complete solo lo que midió.'} principal={{ texto: 'Guardar medición', onPress: guardar }}>
      <Campo rotulo="Presión arterial (cmHg)" valor={v.presion} onCambio={(x) => setV({ ...v, presion: x })} placeholder="Ej.: 12/8" keyboardType="numbers-and-punctuation" error={errores.presion} mostrarError={intento} />
      <Campo rotulo="Glucemia (mg/dL)" valor={v.glucemia} onCambio={(x) => setV({ ...v, glucemia: x })} placeholder="Ej.: 104" keyboardType="numeric" error={errores.glucemia} mostrarError={intento} />
      <Campo rotulo="Temperatura (°C)" valor={v.temperatura} onCambio={(x) => setV({ ...v, temperatura: x })} placeholder="Ej.: 36,5" keyboardType="decimal-pad" error={errores.temperatura} mostrarError={intento} />
      {vacio && intento ? <T v="fuerte" accessibilityRole="alert" style={{ fontSize: 14 }}>Complete al menos un valor.</T> : null}
    </Hoja>
  );
}

export function HojaVerSigno({ s }: { s: Signo }) {
  const hojas = useHojas();
  return (
    <Hoja titulo={'Medición de ' + s.quien} texto={aTexto(s.fecha) + ', ' + s.hora + '\n' + textoSigno(s)} secundaria={{ texto: 'Cerrar' }}>
      <FilaAccion icono="borrar" peligro titulo="Eliminar medición" sub="Puede deshacerlo enseguida" onPress={() => { hojas.cerrar(); almacen.ejecutar(C.eliminarSigno(s)); }} />
    </Hoja>
  );
}

export function HojaNumeros() {
  const e = useEstado();
  const hojas = useHojas();
  const [v, setV] = useState<Urgencias>(e.urgencias);
  const [intento, setIntento] = useState(false);
  const tel = (x: string) => (/^[\d\s+()-]{2,}$/.test(x.trim()) ? '' : x.trim() ? 'Escriba solo números.' : OBLIGATORIO);
  const errores = { num1Nombre: v.num1Nombre.trim() ? '' : OBLIGATORIO, num1: tel(v.num1), num2Nombre: v.num2Nombre.trim() ? '' : OBLIGATORIO, num2: tel(v.num2) };
  const c = (k: keyof Urgencias) => (x: string) => setV({ ...v, [k]: x });
  const guardar = () => {
    if (Object.values(errores).some(Boolean)) return setIntento(true);
    hojas.cerrar();
    almacen.ejecutar(C.guardarUrgencias({ num1Nombre: v.num1Nombre.trim(), num1: v.num1.trim(), num2Nombre: v.num2Nombre.trim(), num2: v.num2.trim() }));
  };
  return (
    <Hoja titulo="Números de emergencia" texto="Son los que marca el botón SOS. En Argentina: 107 y 911." principal={{ texto: 'Guardar números', onPress: guardar }}>
      <Campo rotulo="Servicio médico" valor={v.num1Nombre} onCambio={c('num1Nombre')} placeholder="Ej.: Emergencias médicas" error={errores.num1Nombre} mostrarError={intento} />
      <Campo rotulo="Número médico" valor={v.num1} onCambio={c('num1')} placeholder="Ej.: 107" keyboardType="phone-pad" error={errores.num1} mostrarError={intento} />
      <Campo rotulo="Segundo servicio" valor={v.num2Nombre} onCambio={c('num2Nombre')} placeholder="Ej.: Policía y bomberos" error={errores.num2Nombre} mostrarError={intento} />
      <Campo rotulo="Número del segundo servicio" valor={v.num2} onCambio={c('num2')} placeholder="Ej.: 911" keyboardType="phone-pad" error={errores.num2} mostrarError={intento} />
    </Hoja>
  );
}

export function HojaEliminarCuenta() {
  const hojas = useHojas();
  return (
    <Hoja
      titulo="¿Eliminar su cuenta?"
      texto="Se borran su cuenta y sus datos de este teléfono. El grupo familiar y lo que registró siguen disponibles para el resto de la familia."
      principal={{ texto: 'Sí, eliminar mi cuenta', variante: 'peligro', onPress: () => { hojas.cerrar(); almacen.eliminarCuenta().then(() => { almacen.avisar('Cuenta eliminada'); router.replace('/ingreso'); }); } }}
    />
  );
}

const estilos = StyleSheet.create({
  interruptor: { minHeight: 50, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  codigo: { alignItems: 'center', paddingVertical: 16, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed' },
});

