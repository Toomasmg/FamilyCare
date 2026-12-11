// Patrón Repository: la app nunca habla directo con el almacenamiento ni con el servidor. Habla con
// esta interfaz. Hoy la implementa RepositorioLocal (el teléfono); cuando esté el servidor en AWS que
// arma Tomás, la implementa RepositorioApi y las pantallas no cambian una línea.

import type { EstadoCuidado } from '../dominio/tipos';

export type Sesion = { correo: string };

export interface RepositorioCuidado {
  /** Inicia sesión y devuelve el estado del grupo familiar (null si la cuenta todavía no tiene grupo). */
  ingresar(correo: string, clave: string): Promise<EstadoCuidado | null>;
  /** Estado guardado de la última sesión, para abrir la app sin volver a ingresar. */
  cargar(): Promise<{ sesion: Sesion; estado: EstadoCuidado } | null>;
  guardar(sesion: Sesion, estado: EstadoCuidado): Promise<void>;
  salir(): Promise<void>;
}
