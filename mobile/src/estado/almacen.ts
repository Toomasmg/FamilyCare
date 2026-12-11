// Almacén del estado de la app.
// - Singleton: hay un solo almacén (`almacen`), compartido por todas las pantallas.
// - Observer: las pantallas se suscriben (hook useCuidado) y se redibujan solas cuando algo cambia;
//   marcar una toma en Medicación actualiza Inicio sin que Medicación sepa que Inicio existe.
// - Command: los cambios entran solo por `ejecutar(comando)`, que guarda el estado anterior para
//   «Deshacer» y persiste el resultado en el repositorio.

import { useSyncExternalStore } from 'react';
import type { Comando } from '../dominio/comandos';
import { familiaDeMarta } from '../dominio/ejemplo';
import { relojReal, type Reloj } from '../dominio/fechas';
import type { EstadoCuidado } from '../dominio/tipos';
import type { RepositorioCuidado, Sesion } from '../datos/repositorio';
import { RepositorioApi } from '../datos/repositorioApi';
import { RepositorioLocal } from '../datos/repositorioLocal';

export type Toast = { id: number; texto: string; deshacer: boolean };

export type Instantanea = {
  listo: boolean;
  sesion: Sesion | null;
  estado: EstadoCuidado | null;
  toast: Toast | null;
  error: string | null;
};

const URL_API = process.env.EXPO_PUBLIC_API_URL;

class Almacen {
  private snap: Instantanea = { listo: false, sesion: null, estado: null, toast: null, error: null };
  private oyentes = new Set<() => void>();
  private anterior: EstadoCuidado | null = null;
  private idToast = 0;
  readonly repo: RepositorioCuidado = URL_API ? new RepositorioApi(URL_API) : new RepositorioLocal();
  reloj: Reloj = relojReal;

  suscribir = (oyente: () => void) => {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  };

  obtener = () => this.snap;

  private poner(cambios: Partial<Instantanea>) {
    this.snap = { ...this.snap, ...cambios };
    this.oyentes.forEach((o) => o());
  }

  private persistir() {
    const { sesion, estado } = this.snap;
    if (sesion && estado) this.repo.guardar(sesion, estado).catch((e: Error) => this.poner({ error: e.message }));
  }

  /** Al abrir la app: recupera la sesión guardada, si hay. */
  async iniciar() {
    try {
      const previo = await this.repo.cargar();
      this.poner({ listo: true, sesion: previo?.sesion ?? null, estado: previo?.estado ?? null });
    } catch {
      this.poner({ listo: true });
    }
  }

  async ingresar(correo: string, clave: string) {
    const estado = (await this.repo.ingresar(correo, clave)) ?? familiaDeMarta(this.reloj.hoy(), this.reloj.ahora());
    this.anterior = null;
    this.poner({ sesion: { correo }, estado, toast: null, error: null });
    this.persistir();
  }

  /** «Ver la app de ejemplo»: arranca siempre con la familia de Marta recién armada. */
  verEjemplo() {
    this.anterior = null;
    this.poner({ sesion: { correo: 'ejemplo@familycare.app' }, estado: familiaDeMarta(this.reloj.hoy(), this.reloj.ahora()), toast: null });
    this.persistir();
  }

  async salir() {
    await this.repo.salir();
    this.anterior = null;
    this.poner({ sesion: null, estado: null, toast: null });
  }

  ejecutar(comando: Comando) {
    const actual = this.snap.estado;
    if (!actual) return;
    this.anterior = comando.deshacible ? actual : null;
    const toast = comando.texto ? { id: ++this.idToast, texto: comando.texto, deshacer: comando.deshacible } : this.snap.toast;
    this.poner({ estado: comando.aplicar(actual), toast });
    this.persistir();
  }

  deshacer() {
    if (!this.anterior) return;
    this.poner({ estado: this.anterior, toast: null });
    this.anterior = null;
    this.persistir();
  }

  avisar(texto: string) {
    this.poner({ toast: { id: ++this.idToast, texto, deshacer: false } });
  }

  cerrarToast() {
    this.poner({ toast: null });
  }
}

export const almacen = new Almacen();

export function useCuidado() {
  return useSyncExternalStore(almacen.suscribir, almacen.obtener, almacen.obtener);
}

/** Atajo para las pantallas de la app, que solo se muestran con un grupo cargado. */
export function useEstado(): EstadoCuidado {
  const { estado } = useCuidado();
  if (!estado) throw new Error('Sin grupo familiar cargado');
  return estado;
}
