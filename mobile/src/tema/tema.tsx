import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { CLARO, OSCURO, type Paleta } from './colores';

// Tipografía del diseño: Bricolage Grotesque para títulos y cifras, Figtree para el texto.
export const FUENTE = {
  titulo: 'BricolageGrotesque_800ExtraBold',
  tituloSemi: 'BricolageGrotesque_700Bold',
  texto: 'Figtree_400Regular',
  textoMedio: 'Figtree_600SemiBold',
  textoFuerte: 'Figtree_700Bold',
  textoNegrita: 'Figtree_800ExtraBold',
} as const;

// Medidas comunes: los toques nunca bajan de 44 px (guía de accesibilidad para adultos mayores).
export const MEDIDA = {
  toque: 44,
  boton: 52,
  radio: 22,
  radioChico: 14,
  margen: 16,
} as const;

type ValorTema = {
  c: Paleta;
  oscuro: boolean;
  alternar: () => void;
};

const ContextoTema = createContext<ValorTema | null>(null);

export function ProveedorTema({ children }: { children: ReactNode }) {
  const sistema = useColorScheme();
  // null = sigue al sistema; true/false = elegido a mano desde el menú.
  const [elegido, setElegido] = useState<boolean | null>(null);
  const oscuro = elegido ?? sistema === 'dark';
  const valor = useMemo<ValorTema>(
    () => ({ c: oscuro ? OSCURO : CLARO, oscuro, alternar: () => setElegido(!oscuro) }),
    [oscuro],
  );
  return <ContextoTema.Provider value={valor}>{children}</ContextoTema.Provider>;
}

export function useTema(): ValorTema {
  const v = useContext(ContextoTema);
  if (!v) throw new Error('useTema fuera de ProveedorTema');
  return v;
}
