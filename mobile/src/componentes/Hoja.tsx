// Paneles de la aplicación: la hoja inferior (Agregar, formularios, confirmaciones, detalles) y el cajón lateral
// del menú. Un solo proveedor arriba de todo; cualquier pantalla hace `hojas.abrir(<HojaX />)` o
// `hojas.abrir(<HojaMenu />, 'izquierda')`.
// No usan Modal: un Modal es otra ventana y no deja desenfocar lo que tiene detrás. En cambio, toda la app va
// dentro de un BlurTargetView y los paneles son hermanos que lo cubren (ver Vidrio.tsx).

import { BlurTargetView } from 'expo-blur';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Reanimated, { FadeIn, FadeOut, SlideInDown, SlideInLeft, SlideOutDown, SlideOutLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../tema/tema';
import { Boton, T } from './base';
import { ProveedorObjetivo, Vidrio } from './Vidrio';

type Lado = 'abajo' | 'izquierda';
type ValorHojas = { abrir: (contenido: ReactNode, lado?: Lado) => void; cerrar: () => void };

const ContextoHojas = createContext<ValorHojas | null>(null);

export function ProveedorHojas({ children }: { children: ReactNode }) {
  const [abierto, setAbierto] = useState<{ contenido: ReactNode; lado: Lado } | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const objetivo = useRef<any>(null);
  const cerrar = useCallback(() => setAbierto(null), []);
  const abrir = useCallback((contenido: ReactNode, lado: Lado = 'abajo') => setAbierto({ contenido, lado }), []);
  const valor = useMemo(() => ({ abrir, cerrar }), [abrir, cerrar]);
  const { c } = useTema();

  // El botón «atrás» de Android cierra el panel en vez de salir de la pantalla.
  useEffect(() => {
    if (!abierto) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { cerrar(); return true; });
    return () => sub.remove();
  }, [abierto, cerrar]);

  const lateral = abierto?.lado === 'izquierda';
  return (
    <ContextoHojas.Provider value={valor}>
      <ProveedorObjetivo value={objetivo}>
        <View style={{ flex: 1 }}>
          <BlurTargetView ref={objetivo} style={{ flex: 1 }}>{children}</BlurTargetView>
          {abierto ? (
            <Reanimated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: c.velo }]}>
              <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, flexDirection: lateral ? 'row' : 'column', justifyContent: lateral ? 'flex-start' : 'flex-end' }}>
                {lateral ? null : <Pressable style={{ flex: 1 }} onPress={cerrar} accessibilityRole="button" accessibilityLabel="Cerrar panel" />}
                <Reanimated.View
                  entering={lateral ? SlideInLeft.duration(320) : SlideInDown.duration(320)}
                  exiting={lateral ? SlideOutLeft.duration(220) : SlideOutDown.duration(220)}
                  style={lateral ? { height: '100%' } : { maxHeight: '88%' }}
                >
                  {abierto.contenido}
                </Reanimated.View>
                {lateral ? <Pressable style={{ flex: 1 }} onPress={cerrar} accessibilityRole="button" accessibilityLabel="Cerrar menú" /> : null}
              </KeyboardAvoidingView>
            </Reanimated.View>
          ) : null}
        </View>
      </ProveedorObjetivo>
    </ContextoHojas.Provider>
  );
}

export function useHojas(): ValorHojas {
  const v = useContext(ContextoHojas);
  if (!v) throw new Error('useHojas fuera de ProveedorHojas');
  return v;
}

type Accion = { texto: string; onPress: () => void; variante?: 'primario' | 'peligro' };

type HojaProps = {
  titulo: string;
  texto?: string;
  children?: ReactNode;
  principal?: Accion;
  /** Por defecto «Cancelar», que cierra la hoja. */
  secundaria?: Partial<Accion>;
};

export function Hoja({ titulo, texto, children, principal, secundaria }: HojaProps) {
  const { c } = useTema();
  const { cerrar } = useHojas();
  const abajo = useSafeAreaInsets().bottom;
  return (
    <Vidrio intensidad={45} style={[estilos.hoja, { backgroundColor: c.fondo + 'F0', paddingBottom: Math.max(abajo, 12), borderColor: c.borde }]}>
      <View accessibilityViewIsModal style={{ flexShrink: 1 }}>
        <View style={[estilos.manija, { backgroundColor: c.plata }]} />
        <T v="titulo" accessibilityRole="header" style={{ fontSize: 20, marginHorizontal: 22, marginTop: 8, marginBottom: 10 }}>{titulo}</T>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 22, gap: 9, paddingBottom: 6 }} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, flexShrink: 1 }}>
          {texto ? <T v="cuerpo" color={c.textoSuave} style={{ lineHeight: 22 }}>{texto}</T> : null}
          {children}
        </ScrollView>
        <View style={{ paddingHorizontal: 22, paddingTop: 6, gap: 2 }}>
          {principal ? (
            principal.variante === 'peligro'
              ? <Boton texto={principal.texto} onPress={principal.onPress} variante="peligro" />
              : <Boton texto={principal.texto} onPress={principal.onPress} alto={50} />
          ) : null}
          <Boton texto={secundaria?.texto ?? 'Cancelar'} variante="texto" onPress={secundaria?.onPress ?? cerrar} />
        </View>
      </View>
    </Vidrio>
  );
}

const estilos = StyleSheet.create({
  hoja: { flexShrink: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, borderWidth: 1, borderBottomWidth: 0 },
  manija: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3 },
});
