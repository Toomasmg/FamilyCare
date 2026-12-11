import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EstadoCuidado } from '../dominio/tipos';
import type { Alta, RepositorioCuidado, Sesion } from './repositorio';

const CLAVE_TOKEN = 'familycare:token';

/**
 * Conector con el servidor en AWS (lo arma Tomás Muñoz). Se activa definiendo EXPO_PUBLIC_API_URL
 * en mobile/.env. El contrato está en docs/api-mobile.md:
 *   POST /sesion            { correo, clave }  → { token, estado | null }
 *   GET  /grupo             (Bearer token)     → EstadoCuidado
 *   PUT  /grupo             (Bearer token)     EstadoCuidado → 204
 *   POST /cuenta            Alta               → { token, estado }   (409 si el correo existe, 404 si el código no)
 *   POST /cuenta/recuperar  { correo }         → 204
 *   PUT  /cuenta/clave      { actual, nueva }  → 204   (actual null + token del enlace del correo)
 *   DELETE /cuenta          (Bearer token)     → 204
 * Mientras el servidor no exista, la app usa RepositorioLocal y funciona igual.
 */
export class RepositorioApi implements RepositorioCuidado {
  private readonly base: string;

  constructor(base: string) {
    this.base = base.replace(/\/$/, '');
  }

  private async pedir(ruta: string, init: RequestInit = {}) {
    const token = await AsyncStorage.getItem(CLAVE_TOKEN);
    const r = await fetch(this.base + ruta, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...init.headers },
    });
    if (r.status === 401) throw new Error(ruta === '/sesion' ? 'El correo o la contraseña no coinciden.' : 'La sesión venció. Vuelva a iniciar sesión.');
    if (r.status === 404 && ruta === '/cuenta') throw new Error('No encontramos un grupo con ese código. Revíselo con su familia.');
    if (r.status === 409) throw new Error('Ya hay una cuenta con ese correo. Inicie sesión o recupere la contraseña.');
    if (!r.ok) throw new Error('No se pudo conectar con el servidor (' + r.status + ').');
    return r.status === 204 ? null : r.json();
  }

  async ingresar(correo: string, clave: string) {
    const r = (await this.pedir('/sesion', { method: 'POST', body: JSON.stringify({ correo, clave }) })) as { token: string; estado: EstadoCuidado | null };
    await AsyncStorage.setItem(CLAVE_TOKEN, r.token);
    return r.estado;
  }

  async cargar() {
    const token = await AsyncStorage.getItem(CLAVE_TOKEN);
    if (!token) return null;
    const estado = (await this.pedir('/grupo')) as EstadoCuidado;
    return { sesion: { correo: '' }, estado };
  }

  async guardar(_sesion: Sesion, estado: EstadoCuidado) {
    await this.pedir('/grupo', { method: 'PUT', body: JSON.stringify(estado) });
  }

  async salir() {
    await AsyncStorage.removeItem(CLAVE_TOKEN);
  }

  async registrar(alta: Alta) {
    const r = (await this.pedir('/cuenta', { method: 'POST', body: JSON.stringify(alta) })) as { token: string; estado: EstadoCuidado };
    await AsyncStorage.setItem(CLAVE_TOKEN, r.token);
    return r.estado;
  }

  async recuperar(correo: string) {
    await this.pedir('/cuenta/recuperar', { method: 'POST', body: JSON.stringify({ correo }) });
  }

  async cambiarClave(actual: string | null, nueva: string) {
    await this.pedir('/cuenta/clave', { method: 'PUT', body: JSON.stringify({ actual, nueva }) });
  }

  async eliminarCuenta() {
    await this.pedir('/cuenta', { method: 'DELETE' });
    await this.salir();
  }
}
