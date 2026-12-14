import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EstadoCuidado } from '../dominio/tipos';
import { CODIGO_EJEMPLO, type Alta, type RepositorioCuidado, type Sesion } from './repositorio';

const CLAVE = 'familycare:v1';

/**
 * Guarda todo en el teléfono (AsyncStorage). Sirve para la demo y para usar la app sin conexión.
 * No valida la contraseña: cualquier correo válido entra al grupo de ejemplo. La validación real
 * la hace el servidor (RepositorioApi).
 */
export class RepositorioLocal implements RepositorioCuidado {
  async ingresar(): Promise<EstadoCuidado | null> {
    const previo = await this.cargar();
    return previo ? previo.estado : null;
  }

  async cargar() {
    const texto = await AsyncStorage.getItem(CLAVE);
    if (!texto) return null;
    try {
      const dato = JSON.parse(texto) as { sesion: Sesion; estado: EstadoCuidado };
      return dato.estado?.version === 1 ? dato : null;
    } catch {
      return null;
    }
  }

  async guardar(sesion: Sesion, estado: EstadoCuidado) {
    await AsyncStorage.setItem(CLAVE, JSON.stringify({ sesion, estado }));
  }

  async salir() {
    await AsyncStorage.removeItem(CLAVE);
  }

  // Sin servidor no hay a quién preguntarle por otros grupos: solo existe el de ejemplo.
  async registrar(alta: Alta) {
    if (alta.codigo && alta.codigo.trim().toUpperCase() !== CODIGO_EJEMPLO) {
      throw new Error('No encontramos un grupo con ese código. Revíselo con su familia.');
    }
    return null;
  }

  async recuperar() {}

  async cambiarClave() {}

  async eliminarCuenta() {
    await this.salir();
  }
}
