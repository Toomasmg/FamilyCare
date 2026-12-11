// Aviso de confirmación abajo de la pantalla, con «Deshacer» cuando el cambio se puede revertir.
// Se va solo a los 5 segundos (8 si tiene Deshacer, para dar tiempo a leerlo).

import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { almacen, useCuidado } from '../estado/almacen';
import { FUENTE } from '../tema/tema';

export function Toast({ abajo }: { abajo: number }) {
  const { toast } = useCuidado();

  useEffect(() => {
    if (!toast) return;
    AccessibilityInfo.announceForAccessibility(toast.texto);
    const t = setTimeout(() => almacen.cerrarToast(), toast.deshacer ? 8000 : 5000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  return (
    <View accessibilityLiveRegion="polite" style={[estilos.caja, { bottom: abajo }]}>
      <View style={estilos.tilde}><Text style={estilos.tildeTexto}>✓</Text></View>
      <Text numberOfLines={2} maxFontSizeMultiplier={1.3} style={estilos.texto}>{toast.texto}</Text>
      {toast.deshacer ? (
        <Pressable accessibilityRole="button" onPress={() => almacen.deshacer()} style={estilos.deshacer}>
          <Text maxFontSizeMultiplier={1.3} style={estilos.deshacerTexto}>Deshacer</Text>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar notificación" onPress={() => almacen.cerrarToast()} style={estilos.cerrar}>
        <Text style={{ color: '#FFFFFF', fontSize: 22 }}>×</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingLeft: 14, paddingRight: 4, borderRadius: 16, backgroundColor: '#20364E', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  tilde: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#52B98A', alignItems: 'center', justifyContent: 'center' },
  tildeTexto: { color: '#20364E', fontFamily: FUENTE.textoNegrita },
  texto: { flex: 1, color: '#FFFFFF', fontFamily: FUENTE.textoMedio, fontSize: 13 },
  deshacer: { minHeight: 44, paddingHorizontal: 10, borderRadius: 12, backgroundColor: '#FFFFFF', justifyContent: 'center' },
  deshacerTexto: { color: '#20364E', fontFamily: FUENTE.textoNegrita, fontSize: 13 },
  cerrar: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
});
