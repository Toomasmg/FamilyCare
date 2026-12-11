import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../tema/tema';
import { T } from './base';
import { Icono } from './Icono';

type Props = {
  titulo: string;
  children: ReactNode;
  /** Acción a la derecha del título (por ejemplo «Editar números»). */
  accion?: ReactNode;
  /** A dónde vuelve si no hay pantalla anterior (abrió la app desde una notificación). */
  volverA?: string;
};

/** Pantalla interna: Volver, título y cuerpo con scroll. La usan Ficha, Historial, Ayuda y las demás. */
export function Vista({ titulo, children, accion, volverA = '/inicio' }: Props) {
  const { c } = useTema();
  const { top, bottom } = useSafeAreaInsets();
  const volver = () => (router.canGoBack() ? router.back() : router.replace(volverA as never));
  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <View style={[estilos.cabecera, { paddingTop: top + 10 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={volver} style={estilos.volver}>
          <Icono nombre="volver" color={c.titulo} grosor={2.4} />
        </Pressable>
        <T v="titulo" accessibilityRole="header" style={{ flex: 1, fontSize: 22 }} numberOfLines={1}>{titulo}</T>
        {accion}
      </View>
      <ScrollView contentContainerStyle={[estilos.cuerpo, { paddingBottom: Math.max(bottom, 16) + 24 }]} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

/** Título de bloque dentro de una vista. */
export function Seccion({ children, accion }: { children: string; accion?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
      <T v="seccion" accessibilityRole="header">{children}</T>
      {accion}
    </View>
  );
}

/** Estado vacío: ícono, título y explicación, con una acción opcional. */
export function Vacio({ icono, titulo, texto, children }: { icono: Parameters<typeof Icono>[0]['nombre']; titulo: string; texto: string; children?: ReactNode }) {
  const { c } = useTema();
  return (
    <View style={[estilos.vacio, { backgroundColor: c.superficie, borderColor: c.borde }]}>
      <View style={[estilos.vacioIcono, { backgroundColor: c.celeste }]}>
        <Icono nombre={icono} color={c.azulTexto} tam={26} acento={c.azulClaro} />
      </View>
      <T v="subtitulo" style={{ textAlign: 'center', fontSize: 17 }}>{titulo}</T>
      <T v="suave" style={{ textAlign: 'center', fontSize: 14, lineHeight: 20 }}>{texto}</T>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingBottom: 6 },
  volver: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cuerpo: { paddingHorizontal: 16, paddingTop: 8, gap: 12 },
  vacio: { borderWidth: 1, borderRadius: 22, paddingVertical: 26, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  vacioIcono: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
});
