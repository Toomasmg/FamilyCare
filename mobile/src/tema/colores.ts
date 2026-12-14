// Tokens de color del diseño aprobado (artifact «Familycare», Main.dc.html: CLARO y OSCURO).
// Ninguna pantalla usa un color suelto: todo sale de acá, así el modo oscuro cambia la app entera.

export type Paleta = {
  fondo: string;
  superficie: string;
  borde: string;
  bordeSuave: string;
  plata: string;
  campo: string;
  texto: string;
  textoSuave: string;
  titulo: string;
  azul: string;
  sobreAzul: string;
  azulTexto: string;
  azulClaro: string;
  celeste: string;
  contorno: string;
  ok: string;
  okBg: string;
  aviso: string;
  avisoBg: string;
  alerta: string;
  alertaBg: string;
  sos: string;
  sosTexto: string;
  peligro: string;
  // Degradados: [desde, hasta]
  heroe: [string, string];
  medalla: [string, string];
  centro: [string, string];
  sobreCentro: string;
  velo: string;
};

export const CLARO: Paleta = {
  fondo: '#F5F4F0',
  superficie: '#FFFFFF',
  borde: '#C9D6E3',
  bordeSuave: '#E6ECF2',
  plata: '#8FA3B8',
  campo: '#8FA3B8',
  texto: '#20364E',
  textoSuave: '#4B5E72',
  titulo: '#20364E',
  azul: '#20364E',
  sobreAzul: '#FFFFFF',
  azulTexto: '#20364E',
  azulClaro: '#5C90B8',
  celeste: '#DCE8F2',
  contorno: '#20364E',
  ok: '#1F7A55',
  okBg: '#DDF3E8',
  aviso: '#8A5A12',
  avisoBg: '#FBEBCB',
  alerta: '#E29F82',
  alertaBg: '#F8E4DA',
  sos: '#E29F82',
  sosTexto: '#20364E',
  peligro: '#9E3D28',
  heroe: ['#20364E', '#2F5F8F'],
  medalla: ['#2F5F8F', '#20364E'],
  centro: ['#2F5F8F', '#20364E'],
  sobreCentro: '#FFFFFF',
  velo: 'rgba(10,20,34,0.32)',
};

export const OSCURO: Paleta = {
  fondo: '#0E1824',
  superficie: '#172639',
  borde: '#28405A',
  bordeSuave: '#213449',
  plata: '#66819D',
  campo: '#5B7A9A',
  texto: '#EDF0F3',
  textoSuave: '#A6B8CC',
  titulo: '#F5F4F0',
  azul: '#A9CCEA',
  sobreAzul: '#0E1824',
  azulTexto: '#A9CCEA',
  azulClaro: '#6FA6D0',
  celeste: '#213A55',
  contorno: '#4F789F',
  ok: '#7ED3AB',
  okBg: '#143A31',
  aviso: '#F0C377',
  avisoBg: '#3A2F1B',
  alerta: '#EFAA8C',
  alertaBg: '#3F2823',
  sos: '#EFAA8C',
  sosTexto: '#201310',
  peligro: '#EFAA8C',
  heroe: ['#1D3856', '#3A6C96'],
  medalla: ['#4A7FAC', '#24466A'],
  centro: ['#CBE0F2', '#8DB8DB'],
  sobreCentro: '#0E1824',
  velo: 'rgba(6,11,18,0.6)',
};

// Colores fijos que el diseño usa sobre el degradado del encabezado, iguales en los dos modos.
export const SOBRE_HEROE = {
  texto: '#FFFFFF',
  suave: '#D8E8F8',
  insignia: '#FBEBCB',
  insigniaTexto: '#5C3D0C',
  anilloFondo: 'rgba(255,255,255,0.18)',
  anilloOk: '#52B98A',
  anilloAviso: '#E8AE45',
  anilloAlerta: '#E29F82',
};
