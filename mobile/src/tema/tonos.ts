import type { Tono } from '../dominio/estados';
import type { Paleta } from './colores';

/** Color de texto y de fondo de cada tono de estado. El rojo del diseño lleva texto en azul marino, no rojo. */
export function tono(c: Paleta, t: Tono | 'plata') {
  switch (t) {
    case 'ok': return { fg: c.ok, bg: c.okBg, punto: c.ok };
    case 'aviso': return { fg: c.aviso, bg: c.avisoBg, punto: c.aviso };
    case 'alerta': return { fg: c.titulo, bg: c.alertaBg, punto: c.alerta };
    case 'programado': return { fg: c.azulTexto, bg: c.celeste, punto: c.plata };
    default: return { fg: c.textoSuave, bg: c.bordeSuave, punto: c.plata };
  }
}
