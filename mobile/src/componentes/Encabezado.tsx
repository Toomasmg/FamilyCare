import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../tema/tema';
import { T } from './base';
import { useHojas } from './Hoja';
import { HojaMenu } from './hojas';
import { Icono } from './Icono';

/** Encabezado de Medicación, Agenda y Familia: menú, título con bajada y el símbolo de la marca. */
export function Encabezado({ titulo, subtitulo }: { titulo: string; subtitulo: string }) {
  const { c } = useTema();
  const hojas = useHojas();
  const arriba = useSafeAreaInsets().top;
  return (
    <View style={[estilos.caja, { paddingTop: arriba + 12 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Abrir el menú de su cuenta" onPress={() => hojas.abrir(<HojaMenu />, 'izquierda')} style={estilos.menu}>
        <Icono nombre="menu" color={c.titulo} grosor={2.2} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <T v="titulo" accessibilityRole="header" style={{ fontSize: 22 }}>{titulo}</T>
        <T v="suave">{subtitulo}</T>
      </View>
      <Image source={require('../../assets/simbolo.png')} style={estilos.simbolo} accessibilityLabel="Familycare" />
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 10 },
  menu: { width: 44, height: 44, marginLeft: -8, alignItems: 'center', justifyContent: 'center' },
  simbolo: { width: 36, height: 34, resizeMode: 'contain' },
});
