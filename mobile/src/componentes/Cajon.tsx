// Cajón lateral del menú de la cuenta (el de las tres líneas), igual al del prototipo: entra desde la
// izquierda, es de vidrio esmerilado, lleva el avatar, dos grupos de filas («Cuidado» y «Preferencias»),
// «Cerrar sesión» y la marca al pie.

import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FUENTE, useTema } from '../tema/tema';
import { T } from './base';
import { useHojas } from './Hoja';
import { Icono, type NombreIcono } from './Icono';
import { Vidrio } from './Vidrio';

export type FilaCajon = { icono: NombreIcono; titulo: string; sub: string; ir: () => void; interruptor?: boolean };

function Grupo({ filas }: { filas: FilaCajon[] }) {
  const { c } = useTema();
  return (
    <View style={[estilos.grupo, { backgroundColor: c.superficie + 'AD', borderColor: c.borde + 'B3' }]}>
      {filas.map((f, i) => (
        <Pressable
          key={f.titulo}
          accessibilityRole={f.interruptor === undefined ? 'button' : 'switch'}
          accessibilityState={f.interruptor === undefined ? undefined : { checked: f.interruptor }}
          accessibilityLabel={f.titulo + '. ' + f.sub}
          onPress={f.ir}
          style={({ pressed }) => [estilos.fila, i > 0 && { borderTopWidth: 1, borderTopColor: c.borde + 'A6' }, pressed && { backgroundColor: c.celeste + '99' }]}
        >
          <Icono nombre={f.icono} color={c.azulTexto} tam={22} grosor={1.7} acento={c.azulClaro} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <T v="fuerte" style={{ fontSize: 15 }}>{f.titulo}</T>
            <T v="suave" style={{ fontSize: 12 }}>{f.sub}</T>
          </View>
          {f.interruptor === undefined
            ? <Icono nombre="avanzar" color={c.textoSuave} tam={18} />
            : <Switch value={f.interruptor} onValueChange={f.ir} trackColor={{ false: c.plata, true: c.azul }} thumbColor="#FFFFFF" accessible={false} />}
        </Pressable>
      ))}
    </View>
  );
}

export function Cajon({ titulo, subtitulo, inicial, cuidado, preferencias, salir }: {
  titulo: string; subtitulo: string; inicial: string; cuidado: FilaCajon[]; preferencias: FilaCajon[]; salir: () => void;
}) {
  const { c } = useTema();
  const { cerrar } = useHojas();
  const insets = useSafeAreaInsets();
  return (
    <Vidrio intensidad={60} style={[estilos.cajon, { backgroundColor: c.fondo + 'AD', borderRightColor: c.borde, paddingTop: insets.top + 18, paddingBottom: Math.max(insets.bottom, 12) + 2 }]}>
      <View accessibilityViewIsModal style={{ flex: 1 }}>
        <View style={estilos.cabeza}>
          <LinearGradient colors={c.medalla} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.medalla}>
            <T style={{ fontFamily: FUENTE.titulo, fontSize: 22, color: '#FFFFFF' }}>{inicial}</T>
          </LinearGradient>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T v="titulo" accessibilityRole="header" style={{ fontSize: 20, lineHeight: 24 }}>{titulo}</T>
            <T v="suave" style={{ fontSize: 12, lineHeight: 16 }}>{subtitulo}</T>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar menú" onPress={cerrar} style={estilos.cerrar}>
            <Icono nombre="cruz" color={c.texto} tam={20} grosor={2} />
          </Pressable>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
          <T v="suave" accessibilityRole="header" style={estilos.rotulo}>Cuidado</T>
          <Grupo filas={cuidado} />
          <T v="suave" accessibilityRole="header" style={estilos.rotulo}>Preferencias</T>
          <Grupo filas={preferencias} />
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
          onPress={salir}
          style={({ pressed }) => [estilos.salir, { backgroundColor: c.superficie + 'AD', borderColor: c.borde + 'B3' }, pressed && { backgroundColor: c.celeste + '99' }]}
        >
          <Icono nombre="salir" color={c.titulo} tam={19} grosor={1.9} />
          <T v="fuerte" style={{ fontSize: 15 }}>Cerrar sesión</T>
        </Pressable>
        <View style={estilos.marca}>
          <Image source={require('../../assets/simbolo.png')} style={{ width: 18, height: 18, resizeMode: 'contain' }} accessible={false} />
          <T v="suave" style={{ fontSize: 12, fontFamily: FUENTE.textoNegrita }}>Familycare</T>
        </View>
      </View>
    </Vidrio>
  );
}

const estilos = StyleSheet.create({
  cajon: { width: 312, height: '100%', paddingHorizontal: 16, borderTopRightRadius: 28, borderBottomRightRadius: 28, borderRightWidth: 1 },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4 },
  medalla: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.55)' },
  cerrar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', marginRight: -6 },
  rotulo: { marginTop: 20, marginBottom: 8, marginHorizontal: 6, fontSize: 13, fontFamily: FUENTE.textoNegrita },
  grupo: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: 60, paddingVertical: 8, paddingHorizontal: 14 },
  salir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, minHeight: 50, borderRadius: 16, borderWidth: 1, marginTop: 8 },
  marca: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12 },
});
