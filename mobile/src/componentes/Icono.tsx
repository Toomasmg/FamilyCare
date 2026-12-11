import Svg, { Circle, Path } from 'react-native-svg';

// Trazos de los íconos, copiados del diseño aprobado (ICONOS y DIBUJOS de Main.dc.html).
// [trazo, círculo de acento cx, cy, r] — el acento es el punto de color que llevan algunos íconos.
const ICONOS = {
  menu: ['M4 7h16M4 12h16M4 17h16'],
  campana: ['M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4'],
  volver: ['M15 5l-7 7 7 7'],
  avanzar: ['M9 5l7 7-7 7'],
  check: ['M5 12l5 5L20 7'],
  cruz: ['M7 7l10 10M17 7L7 17'],
  mas: ['M12 5v14M5 12h14'],
  flecha: ['M5 12h14M13 6l6 6-6 6'],
  reloj: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2'],
  telefono: ['M5 4h3.5l2 5-2.4 1.5a11 11 0 0 0 5.4 5.4L15 13.5l5 2V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z'],
  mensaje: ['M4 6.5A2 2 0 0 1 6 4.5h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4a2 2 0 0 1-2-2zM8.5 9h7M8.5 12h4'],
  triangulo: ['M12 4l9 16H3zM12 10v4M12 17.2v.1'],
  correo: ['M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75'],
  candado: ['M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3'],
  ficha: ['M6 3.5h8l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5zM8.5 12h7M8.5 16h5'],
  receta: ['M6 3.5h8l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5zM14 3.5V8h4.5M11.5 11v6M8.5 14h6'],
  visita: ['M12 20.5S3.5 15.7 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.4-8.5 11.2-8.5 11.2z', 12, 11.5, 2.4],
  turno: ['M6 3.5v6a5 5 0 0 0 10 0v-6M11 14.5v1.5a5 5 0 0 0 9 3v-3.5', 20, 13, 2.4],
  aviso: ['M6 10a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 16 6 10zM10 20.5h4', 18, 5.5, 2.8],
  editar: ['M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4'],
  borrar: ['M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'],
  invitar: ['M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20.5c0-4 3-6.3 6.5-6.3 1.5 0 3 .4 4 1.2M18 13v7M14.5 16.5h7'],
  familia: ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20.5c0-4 3-6.3 6.5-6.3s6.5 2.3 6.5 6.3M17 14.5c2.4.6 4.2 2.8 4.5 6', 17.5, 8, 2.6],
  sol: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4'],
  luna: ['M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'],
  salir: ['M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 8l-4 4 4 4M5 12h10'],
  lugar: ['M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  persona: ['M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 20a8 8 0 0 1 16 0'],
  puntos: ['M12 5h.01M12 12h.01M12 19h.01'],
  signos: ['M3 12h4l2.5-6 4.5 12 2.5-6H21'],
  ayuda: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9.6 9.6a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.8-.9 1.4v.6M12 16.8v.1'],
  copiar: ['M9 9h10v11H9zM5 15V4h10'],
  calendario: ['M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5zM4 10h16M8 3v4M16 3v4', 15.5, 15, 2.2],
  compartir: ['M12 3.5v12M7.5 8 12 3.5 16.5 8M5 13v6a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6'],
  // Barra inferior: [relleno de la pestaña activa, trazo]
  navInicio: ['M4 10.4 12 4l8 6.4V19a1.2 1.2 0 0 1-1.2 1.2H5.2A1.2 1.2 0 0 1 4 19zM9.6 20.2v-4.6a2.4 2.4 0 0 1 4.8 0v4.6M2.5 11.6 4 10.4M21.5 11.6 20 10.4'],
  navMedicacion: ['M9.9 18.9a4.1 4.1 0 0 1-5.8-5.8l6.9-6.9a4.1 4.1 0 0 1 5.8 5.8zM7.5 9.7l5.8 5.8M12.4 7.4a2.4 2.4 0 0 1 3 .2M18 15.6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM15.9 20.7l4.2-4.2'],
  navAgenda: ['M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8.5 3v4M15.5 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01'],
  navFamilia: ['M9 11.2a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8zM17 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 19.8c0-3.5 2.7-5.7 6-5.7s6 2.2 6 5.7M16.2 14.8c2.8-.2 4.8 1.6 4.8 4.2'],
} as const;

export const RELLENOS = {
  navInicio: 'M4 10.4 12 4l8 6.4V19a1.2 1.2 0 0 1-1.2 1.2H5.2A1.2 1.2 0 0 1 4 19z',
  navMedicacion: 'M9.9 18.9a4.1 4.1 0 0 1-5.8-5.8l6.9-6.9a4.1 4.1 0 0 1 5.8 5.8z',
  navAgenda: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3H4z',
  navFamilia: 'M9 11.2a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8zM17 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
} as const;

export type NombreIcono = keyof typeof ICONOS;

type Props = {
  nombre: NombreIcono;
  color: string;
  tam?: number;
  grosor?: number;
  /** Color del punto de acento, si el ícono lo tiene. */
  acento?: string;
  /** Relleno suave para la pestaña activa de la barra. */
  relleno?: boolean;
};

export function Icono({ nombre, color, tam = 22, grosor = 1.9, acento, relleno }: Props) {
  const [d, cx, cy, r] = ICONOS[nombre] as readonly [string, number?, number?, number?];
  const fondo = relleno ? RELLENOS[nombre as keyof typeof RELLENOS] : undefined;
  return (
    <Svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" accessible={false}>
      {fondo ? <Path d={fondo} fill={color} fillOpacity={0.22} /> : null}
      <Path d={d} stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" />
      {acento && r ? <Circle cx={cx} cy={cy} r={r} fill={acento} /> : null}
    </Svg>
  );
}
