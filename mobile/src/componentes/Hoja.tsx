// Hoja inferior (bottom sheet): la usan Agregar, los formularios, las confirmaciones y los detalles.
// Un solo proveedor arriba de todo; cualquier pantalla hace `hojas.abrir(<HojaX />)`.

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../tema/tema';
import { Boton, T } from './base';

type ValorHojas = { abrir: (contenido: ReactNode) => void; cerrar: () => void };

const ContextoHojas = createContext<ValorHojas | null>(null);

export function ProveedorHojas({ children }: { children: ReactNode }) {
  const [contenido, setContenido] = useState<ReactNode>(null);
  const cerrar = useCallback(() => setContenido(null), []);
  const valor = useMemo(() => ({ abrir: setContenido, cerrar }), [cerrar]);
  const { c } = useTema();
  return (
    <ContextoHojas.Provider value={valor}>
      {children}
      <Modal visible={!!contenido} transparent animationType="slide" onRequestClose={cerrar} statusBarTranslucent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[estilos.velo, { backgroundColor: c.velo }]}>
          <Pressable style={{ flex: 1 }} onPress={cerrar} accessibilityRole="button" accessibilityLabel="Cerrar panel" />
          {contenido}
        </KeyboardAvoidingView>
      </Modal>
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
    <View accessibilityViewIsModal style={[estilos.hoja, { backgroundColor: c.fondo, paddingBottom: Math.max(abajo, 12) }]}>
      <View style={[estilos.manija, { backgroundColor: c.plata }]} />
      <T v="titulo" accessibilityRole="header" style={{ fontSize: 21, marginHorizontal: 22, marginTop: 8, marginBottom: 10 }}>{titulo}</T>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, gap: 9, paddingBottom: 6 }} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>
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
  );
}

const estilos = StyleSheet.create({
  velo: { flex: 1, justifyContent: 'flex-end' },
  hoja: { maxHeight: '88%', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10 },
  manija: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3 },
});
