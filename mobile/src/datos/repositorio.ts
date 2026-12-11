// Patrón Repository: la app nunca habla directo con el almacenamiento ni con el servidor. Habla con
// esta interfaz. Hoy la implementa RepositorioLocal (el teléfono); cuando esté el servidor en AWS que
// arma Tomás, la implementa RepositorioApi y las pantallas no cambian una línea.

import type { EstadoCuidado } from '../dominio/tipos';

export type Sesion = { correo: string };

/** Alta desde «Crear cuenta»: con `persona` crea un grupo nuevo; con `codigo` se une al de su familia. */
export type Alta = { nombre: string; correo: string; clave: string; persona?: string; codigo?: string };

/** Código de grupo de la app de ejemplo: unirse con él entra a la familia de Marta. */
export const CODIGO_EJEMPLO = 'MARTA-4821';

export interface RepositorioCuidado {
  /** Inicia sesión y devuelve el estado del grupo familiar (null si la cuenta todavía no tiene grupo). */
  ingresar(correo: string, clave: string): Promise<EstadoCuidado | null>;
  /** Estado guardado de la última sesión, para abrir la app sin volver a ingresar. */
  cargar(): Promise<{ sesion: Sesion; estado: EstadoCuidado } | null>;
  guardar(sesion: Sesion, estado: EstadoCuidado): Promise<void>;
  salir(): Promise<void>;
  /** Crea la cuenta. Devuelve el grupo, o null si el grupo lo arma la app (modo local). Falla si el código no existe. */
  registrar(alta: Alta): Promise<EstadoCuidado | null>;
  /** Manda el correo con el enlace para crear una contraseña nueva. */
  recuperar(correo: string): Promise<void>;
  /** `actual` es null cuando se llega desde el enlace del correo. */
  cambiarClave(actual: string | null, nueva: string): Promise<void>;
  eliminarCuenta(): Promise<void>;
}
