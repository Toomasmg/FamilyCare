// Barra inferior del diseño: cuatro secciones y el botón «Agregar» en el centro, levantado sobre una
// muesca. «Agregar» no es una pantalla: abre la hoja con lo que se puede cargar.

import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { FUENTE, useTema } from '../tema/tema';
import { useHojas } from './Hoja';
import { HojaAgregar } from './hojas';
import { Icono, type NombreIcono } from './Icono';

const SECCIONES: Record<string, [string, NombreIcono]> = {
  inicio: ['Inicio', 'navInicio'],
  medicacion: ['Medicación', 'navMedicacion'],
  agenda: ['Agenda', 'navAgenda'],
  familia: ['Familia', 'navFamilia'],
};

export const ALTO_BARRA = 68;

export function BarraInferior({ state, navigateToTab }: Pick<BottomTabBarProps, 'state' | 'navigateToTab'>) {
  const { c, oscuro } = useTema();
  const hojas = useHojas();
  const abajo = useSafeAreaInsets().bottom;
  const rutas = state.routes.filter((r) => SECCIONES[r.name]);
  const boton = (nombreRuta: string) => {
    const i = state.routes.findIndex((r) => r.name === nombreRuta);
    const ruta = state.routes[i];
    const sel = state.index === i;
    const [nombre, icono] = SECCIONES[nombreRuta];
    return (
      <Pressable
        key={ruta.key}
        accessibilityRole="tab"
        accessibilityLabel={nombre}
        aria-selected={sel}
        onPress={() => { if (!sel) navigateToTab(ruta.key); }}
        style={estilos.item}
      >
        {sel ? <View style={[estilos.marca, { backgroundColor: c.azulClaro }]} /> : null}
        <View style={{ height: 26, justifyContent: 'center' }}>
          <Icono nombre={icono} color={sel ? c.titulo : c.textoSuave} tam={25} grosor={1.7} relleno={sel} />
        </View>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[estilos.nombre, { color: sel ? c.titulo : c.textoSuave, fontFamily: sel ? FUENTE.textoNegrita : FUENTE.textoMedio }]}>{nombre}</Text>
      </Pressable>
    );
  };
  const nombres = rutas.map((r) => r.name);
  return (
    <BlurView intensity={30} tint={oscuro ? 'dark' : 'light'} style={[estilos.barra, { paddingBottom: Math.max(abajo, 12) + 6, backgroundColor: c.superficie + (oscuro ? 'D9' : 'EB'), borderTopColor: c.borde }]}>
      <Svg width={120} height={22} viewBox="0 0 120 22" style={estilos.muesca} pointerEvents="none">
        <Path d="M0 21.5C20 21.5 24 .5 60 .5S100 21.5 120 21.5V22H0z" fill={c.superficie} />
        <Path d="M0 21.5C20 21.5 24 .5 60 .5S100 21.5 120 21.5" stroke={c.borde} fill="none" />
      </Svg>
      {nombres.slice(0, 2).map(boton)}
      <Pressable accessibilityRole="button" accessibilityLabel="Agregar medicamento, visita, turno o aviso" onPress={() => hojas.abrir(<HojaAgregar />)} style={estilos.item}>
        <View style={estilos.zonaIcono}>
          <LinearGradient colors={c.centro} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={estilos.centro}>
            <Icono nombre="mas" color={c.sobreCentro} tam={26} grosor={2} />
          </LinearGradient>
        </View>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[estilos.nombre, { color: c.textoSuave, fontFamily: FUENTE.textoMedio }]}>Agregar</Text>
      </Pressable>
      {nombres.slice(2).map(boton)}
    </BlurView>
  );
}

const estilos = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 8, paddingHorizontal: 6, borderTopWidth: 1 },
  muesca: { position: 'absolute', top: -22, left: '50%', marginLeft: -60 },
  item: { flex: 1, alignItems: 'center', gap: 4, minHeight: 48 },
  marca: { position: 'absolute', top: -9, width: 28, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  nombre: { fontSize: 11, letterSpacing: 0 },
  zonaIcono: { height: 26, width: 52, alignItems: 'center' },
  centro: { position: 'absolute', top: -25, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', shadowColor: '#101E30', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
});
