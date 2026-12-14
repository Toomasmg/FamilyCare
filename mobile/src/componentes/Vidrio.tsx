// Vidrio esmerilado (paneles semitransparentes del diseño). En Android el desenfoque real necesita que el
// contenido de atrás esté dentro de un BlurTargetView y que cada BlurView apunte a él: el proveedor de paneles
// (Hoja.tsx) envuelve toda la app en uno y comparte la referencia por contexto. Sin referencia, queda solo la
// transparencia del color de fondo.

import { BlurView } from 'expo-blur';
import { createContext, useContext, type ReactNode, type RefObject } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTema } from '../tema/tema';

// El tipo de elemento de React Native 0.88 no coincide con el de expo-blur: se deja abierto.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ContextoObjetivo = createContext<RefObject<any> | null>(null);
export const ProveedorObjetivo = ContextoObjetivo.Provider;

export function Vidrio({ intensidad = 40, style, children }: { intensidad?: number; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const { oscuro } = useTema();
  const objetivo = useContext(ContextoObjetivo);
  return (
    <BlurView
      blurTarget={objetivo ?? undefined}
      blurMethod="dimezisBlurView"
      intensity={intensidad}
      tint={oscuro ? 'dark' : 'light'}
      style={[{ overflow: 'hidden' }, style]}
    >
      {children}
    </BlurView>
  );
}
