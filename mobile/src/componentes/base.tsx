// Piezas básicas: texto, botones y tarjetas. Toman los colores del tema, nunca colores sueltos.

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { FUENTE, MEDIDA, useTema } from '../tema/tema';
import { Icono, type NombreIcono } from './Icono';

type Variante = 'titulo' | 'subtitulo' | 'seccion' | 'cuerpo' | 'fuerte' | 'suave' | 'chico' | 'rotulo';

const VARIANTES: Record<Variante, TextStyle> = {
  titulo: { fontFamily: FUENTE.titulo, fontSize: 22, lineHeight: 27, letterSpacing: -0.4 },
  subtitulo: { fontFamily: FUENTE.titulo, fontSize: 18, lineHeight: 23 },
  seccion: { fontFamily: FUENTE.titulo, fontSize: 16, lineHeight: 21, letterSpacing: -0.3 },
  cuerpo: { fontFamily: FUENTE.textoMedio, fontSize: 15, lineHeight: 21 },
  fuerte: { fontFamily: FUENTE.textoNegrita, fontSize: 15, lineHeight: 21 },
  suave: { fontFamily: FUENTE.texto, fontSize: 13, lineHeight: 18 },
  chico: { fontFamily: FUENTE.textoFuerte, fontSize: 12, lineHeight: 16 },
  rotulo: { fontFamily: FUENTE.textoNegrita, fontSize: 13, lineHeight: 18 },
};

export function T({ v = 'cuerpo', color, style, ...props }: TextProps & { v?: Variante; color?: string }) {
  const { c } = useTema();
  const porDefecto = v === 'suave' ? c.textoSuave : v === 'titulo' || v === 'subtitulo' || v === 'seccion' ? c.titulo : c.texto;
  // Los títulos crecen menos que el cuerpo con la fuente grande del sistema, para no perder la jerarquía.
  const tope = v === 'titulo' || v === 'subtitulo' || v === 'seccion' ? 1.15 : 1.3;
  return <Text maxFontSizeMultiplier={tope} {...props} style={[VARIANTES[v], { color: color ?? porDefecto }, style]} />;
}

type VarianteBoton = 'primario' | 'contorno' | 'texto' | 'peligro';

type BotonProps = Omit<PressableProps, 'style' | 'children'> & {
  texto: string;
  variante?: VarianteBoton;
  icono?: NombreIcono;
  alto?: number;
  tamTexto?: number;
  /** Texto en una sola línea (se achica un poco si no entra), para botones lado a lado. */
  unaLinea?: boolean;
  /** Solo para botones sobre un fondo propio (el SOS): pisa el color del texto y del ícono. */
  colorTexto?: string;
  style?: StyleProp<ViewStyle>;
};

export function Boton({ texto, variante = 'primario', icono, alto, tamTexto, unaLinea, colorTexto, style, ...props }: BotonProps) {
  const { c } = useTema();
  const colores: Record<VarianteBoton, { fondo: string; texto: string; borde: string }> = {
    primario: { fondo: c.azul, texto: c.sobreAzul, borde: c.azul },
    contorno: { fondo: 'transparent', texto: c.azulTexto, borde: c.contorno },
    texto: { fondo: 'transparent', texto: c.azulTexto, borde: 'transparent' },
    peligro: { fondo: 'transparent', texto: c.peligro, borde: c.peligro },
  };
  const k = colorTexto ? { ...colores[variante], texto: colorTexto } : colores[variante];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={texto}
      {...props}
      style={({ pressed }) => [
        estilos.boton,
        { minHeight: alto ?? (variante === 'texto' ? MEDIDA.toque : MEDIDA.boton), backgroundColor: k.fondo, borderColor: k.borde, borderWidth: variante === 'primario' || variante === 'texto' ? 0 : 1.5 },
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {icono ? <Icono nombre={icono} color={k.texto} tam={18} grosor={2.4} /> : null}
      <Text maxFontSizeMultiplier={1.2} {...(unaLinea ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.8 } : {})} style={[estilos.botonTexto, { flexShrink: 1, textAlign: 'center' }, { color: k.texto, fontSize: tamTexto ?? (variante === 'texto' ? 15 : 15) }]}>{texto}</Text>
    </Pressable>
  );
}

export function Tarjeta({ children, style, sombra }: { children: ReactNode; style?: StyleProp<ViewStyle>; sombra?: boolean }) {
  const { c, oscuro } = useTema();
  return (
    <View style={[estilos.tarjeta, { backgroundColor: c.superficie, borderColor: c.borde }, sombra && !oscuro && estilos.sombra, style]}>
      {children}
    </View>
  );
}

/** Fila tocable con ícono en cuadradito, título, bajada y flecha (Ficha, Agregar, menú). */
export function FilaAccion({ icono, titulo, sub, onPress, peligro }: { icono: NombreIcono; titulo: string; sub?: string; onPress: () => void; peligro?: boolean }) {
  const { c } = useTema();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sub ? titulo + '. ' + sub : titulo}
      onPress={onPress}
      style={({ pressed }) => [estilos.fila, { backgroundColor: c.superficie, borderColor: peligro ? c.peligro : c.borde }, pressed && { backgroundColor: c.celeste }]}
    >
      <View style={[estilos.cuadradito, { backgroundColor: c.celeste }]}>
        <Icono nombre={icono} color={peligro ? c.peligro : c.azulTexto} tam={22} acento={c.azulClaro} />
      </View>
      <View style={{ flex: 1 }}>
        <T v="fuerte" color={peligro ? c.peligro : c.titulo}>{titulo}</T>
        {sub ? <T v="suave">{sub}</T> : null}
      </View>
      <Icono nombre="avanzar" color={c.textoSuave} tam={18} />
    </Pressable>
  );
}

/** Chip de estado (Administrado, Pendiente, Atrasado…). */
export function Chip({ texto, fondo, color }: { texto: string; fondo: string; color: string }) {
  return (
    <View style={[estilos.chip, { backgroundColor: fondo }]}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: FUENTE.textoNegrita, fontSize: 12, color }}>{texto}</Text>
    </View>
  );
}

/** Ficha de fecha: día grande y mes corto. */
export function FichaFecha({ dia, mes, fondo }: { dia: number | string; mes: string; fondo?: string }) {
  const { c } = useTema();
  return (
    <View style={[estilos.fecha, { backgroundColor: fondo ?? c.celeste }]}>
      <T v="fuerte" color={c.titulo} style={{ fontSize: 18, lineHeight: 20 }}>{dia}</T>
      <T v="chico" color={c.titulo}>{mes}</T>
    </View>
  );
}

export const estilos = StyleSheet.create({
  boton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 16, borderRadius: 15 },
  botonTexto: { fontFamily: FUENTE.textoNegrita },
  tarjeta: { borderWidth: 1, borderRadius: MEDIDA.radio, padding: 14 },
  sombra: { shadowColor: '#1E3650', shadowOpacity: 0.18, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 3 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
  cuadradito: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chip: { alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999 },
  fecha: { width: 46, paddingVertical: 6, borderRadius: 12, alignItems: 'center' },
});
