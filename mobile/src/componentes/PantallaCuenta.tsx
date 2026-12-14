import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SOBRE_HEROE } from '../tema/colores';
import { useTema } from '../tema/tema';
import { T } from './base';
import { Icono } from './Icono';

type Props = {
  titulo: string;
  detalle: string;
  /** Pasos de «Crear cuenta»: [rótulo, hecho o actual][] */
  pasos?: [string, boolean][];
  onVolver?: () => void;
  children: ReactNode;
};

/** Crear cuenta, Recuperar y Nueva contraseña: el mismo encabezado azul del inicio de sesión. */
export function PantallaCuenta({ titulo, detalle, pasos, onVolver, children }: Props) {
  const { c } = useTema();
  const { top, bottom } = useSafeAreaInsets();
  const volver = onVolver ?? (() => (router.canGoBack() ? router.back() : router.replace('/ingreso')));
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.fondo }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <LinearGradient colors={c.heroe} start={{ x: 0.2, y: 0 }} end={{ x: 0.9, y: 1.2 }} style={[estilos.heroe, { paddingTop: top + 8 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={volver} style={estilos.volver}>
            <Icono nombre="volver" color={SOBRE_HEROE.texto} grosor={2.4} />
            <T v="fuerte" color={SOBRE_HEROE.texto}>Volver</T>
          </Pressable>
          <T v="titulo" accessibilityRole="header" color={SOBRE_HEROE.texto} style={{ fontSize: 26, lineHeight: 31, marginTop: 10 }}>{titulo}</T>
          <T v="cuerpo" color={SOBRE_HEROE.suave} style={{ marginTop: 4 }}>{detalle}</T>
          {pasos ? (
            <View style={estilos.pasos}>
              {pasos.map(([rotulo, activo]) => (
                <View key={rotulo} style={{ flex: 1 }} accessibilityLabel={rotulo + (activo ? ', en curso o hecho' : ', pendiente')}>
                  <View style={[estilos.barra, { backgroundColor: activo ? '#CBE0F5' : 'rgba(255,255,255,.25)' }]} />
                  <T v="chico" color={activo ? SOBRE_HEROE.texto : SOBRE_HEROE.suave}>{rotulo}</T>
                </View>
              ))}
            </View>
          ) : null}
        </LinearGradient>
        <View style={[estilos.panel, { backgroundColor: c.fondo, paddingBottom: Math.max(bottom, 16) + 8 }]}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Aviso en caja (error o confirmación) dentro de los formularios de cuenta. */
export function Caja({ texto, tono = 'alerta' }: { texto: string; tono?: 'alerta' | 'ok' }) {
  const { c } = useTema();
  return (
    <T v="fuerte" accessibilityRole="alert" color={c.titulo} style={[estilos.caja, { backgroundColor: tono === 'ok' ? c.okBg : c.alertaBg }]}>{texto}</T>
  );
}

const estilos = StyleSheet.create({
  heroe: { paddingHorizontal: 24, paddingBottom: 52 },
  volver: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, alignSelf: 'flex-start', marginLeft: -8, paddingRight: 8 },
  pasos: { flexDirection: 'row', gap: 10, marginTop: 18 },
  barra: { height: 6, borderRadius: 3, marginBottom: 6 },
  panel: { flex: 1, marginTop: -28, paddingHorizontal: 24, paddingTop: 24, gap: 12, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  caja: { padding: 12, borderRadius: 12, fontSize: 14 },
});
