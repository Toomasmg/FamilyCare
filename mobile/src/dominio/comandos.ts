// Patrón Command: cada cambio que hace la familia es un objeto con su texto de confirmación y una
// función pura que recibe el estado y devuelve el nuevo. El almacén guarda el estado anterior, así
// cualquier comando deshacible se revierte con «Deshacer» sin escribir la vuelta atrás de cada uno.
// Al ser funciones puras, se prueban sin pantalla (comandos.test.ts) y se pueden mandar al servidor.

import { clave, type Aviso, type EstadoCuidado, type Evento, type Ficha, type Medicamento, type Signo, type Urgencias } from './tipos.ts';

export type Comando = {
  /** Texto del aviso que confirma la acción. */
  texto: string;
  deshacible: boolean;
  aplicar: (e: EstadoCuidado) => EstadoCuidado;
};

const sin = <T,>(obj: Record<string, T>, k: string) => {
  const copia = { ...obj };
  delete copia[k];
  return copia;
};

export function marcarToma(med: Medicamento, f: string, quien: string, hora: string): Comando {
  return {
    texto: 'Administrado: ' + med.nombre,
    deshacible: true,
    aplicar: (e) => {
      const k = clave(f, med.id);
      return {
        ...e,
        tomas: { ...e.tomas, [k]: { quien, hora } },
        omitidas: sin(e.omitidas, k),
        meds: e.meds.map((m) => (m.id === med.id && typeof m.stock === 'number' && m.stock > 0 ? { ...m, stock: m.stock - 1 } : m)),
      };
    },
  };
}

export function omitirToma(med: Medicamento, f: string, quien: string, hora: string, motivo: string): Comando {
  return {
    texto: 'Registrado como no administrado: ' + med.nombre,
    deshacible: true,
    aplicar: (e) => ({ ...e, omitidas: { ...e.omitidas, [clave(f, med.id)]: { quien, hora, motivo } } }),
  };
}

/** Vuelve la toma a pendiente; si estaba administrada, devuelve la unidad al stock. */
export function corregirToma(med: Medicamento, f: string): Comando {
  return {
    texto: med.nombre + ' vuelve a quedar pendiente',
    deshacible: true,
    aplicar: (e) => {
      const k = clave(f, med.id);
      const estaba = !!e.tomas[k];
      return {
        ...e,
        tomas: sin(e.tomas, k),
        omitidas: sin(e.omitidas, k),
        meds: e.meds.map((m) => (m.id === med.id && estaba && typeof m.stock === 'number' ? { ...m, stock: m.stock + 1 } : m)),
      };
    },
  };
}

export function guardarMedicamento(med: Medicamento, nuevo: boolean): Comando {
  return {
    texto: med.nombre + (nuevo ? ' se agregó al plan' : ' se actualizó'),
    deshacible: true,
    aplicar: (e) => ({ ...e, meds: nuevo ? e.meds.concat(med) : e.meds.map((m) => (m.id === med.id ? med : m)) }),
  };
}

export function eliminarMedicamento(med: Medicamento): Comando {
  return {
    texto: med.nombre + ' se eliminó',
    deshacible: true,
    aplicar: (e) => ({ ...e, meds: e.meds.filter((m) => m.id !== med.id) }),
  };
}

export function guardarEvento(ev: Evento, nuevo: boolean): Comando {
  const texto = ev.tipo === 'Turno' ? (nuevo ? 'Turno agendado' : 'Turno actualizado') : nuevo ? 'Visita guardada' : 'Visita actualizada';
  return {
    texto,
    deshacible: true,
    aplicar: (e) => ({ ...e, eventos: nuevo ? e.eventos.concat(ev) : e.eventos.map((x) => (x.id === ev.id ? ev : x)) }),
  };
}

export function eliminarEvento(ev: Evento): Comando {
  return {
    texto: ev.tipo === 'Turno' ? 'Turno eliminado' : 'Visita eliminada',
    deshacible: true,
    aplicar: (e) => ({ ...e, eventos: e.eventos.filter((x) => x.id !== ev.id) }),
  };
}

export function guardarAviso(a: Aviso, nuevo: boolean): Comando {
  return {
    texto: nuevo ? 'Aviso enviado a la familia' : 'Aviso actualizado',
    deshacible: true,
    aplicar: (e) => ({ ...e, avisos: nuevo ? [a].concat(e.avisos) : e.avisos.map((x) => (x.id === a.id ? a : x)) }),
  };
}

export function eliminarAviso(a: Aviso): Comando {
  return {
    texto: 'Aviso eliminado',
    deshacible: true,
    aplicar: (e) => ({ ...e, avisos: e.avisos.filter((x) => x.id !== a.id) }),
  };
}

export function leerAviso(a: Aviso): Comando {
  return {
    texto: '',
    deshacible: false,
    aplicar: (e) => ({ ...e, avisos: e.avisos.map((x) => (x.id === a.id ? { ...x, leido: true } : x)) }),
  };
}

export function cambiarCuidador(nombre: string): Comando {
  return {
    texto: nombre + ' queda a cargo',
    deshacible: true,
    aplicar: (e) => ({ ...e, cuidador: nombre }),
  };
}

export function guardarFicha(ficha: Ficha): Comando {
  return { texto: 'Ficha médica guardada', deshacible: true, aplicar: (e) => ({ ...e, ficha }) };
}

/** Las mediciones quedan ordenadas de la más nueva a la más vieja. */
export function registrarSigno(s: Signo): Comando {
  return {
    texto: 'Medición registrada',
    deshacible: true,
    aplicar: (e) => ({ ...e, signos: [s, ...e.signos.filter((x) => x.id !== s.id)].sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)) }),
  };
}

export function eliminarSigno(s: Signo): Comando {
  return { texto: 'Medición eliminada', deshacible: true, aplicar: (e) => ({ ...e, signos: e.signos.filter((x) => x.id !== s.id) }) };
}

export function guardarUrgencias(u: Urgencias): Comando {
  return { texto: 'Números de emergencia guardados', deshacible: true, aplicar: (e) => ({ ...e, urgencias: u }) };
}

/** Cambia el nombre de quien usa la app en todo el grupo: integrantes, creador, responsable y quién dio cada toma. */
export function cambiarNombre(nuevo: string): Comando {
  return {
    texto: 'Datos guardados',
    deshacible: true,
    aplicar: (e) => {
      const viejo = e.usuario;
      const r = (n: string) => (n === viejo ? nuevo : n);
      const tomas = Object.fromEntries(Object.entries(e.tomas).map(([k, v]) => [k, { ...v, quien: r(v.quien) }]));
      return {
        ...e,
        usuario: nuevo,
        creador: r(e.creador),
        cuidador: r(e.cuidador),
        integrantes: e.integrantes.map((i) => ({ ...i, nombre: r(i.nombre) })),
        tomas,
        signos: e.signos.map((s) => ({ ...s, quien: r(s.quien) })),
      };
    },
  };
}
