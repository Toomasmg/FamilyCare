import { BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold } from '@expo-google-fonts/figtree';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALTO_BARRA } from '../componentes/BarraInferior';
import { ProveedorHojas } from '../componentes/Hoja';
import { Toast } from '../componentes/Toast';
import { almacen, useCuidado } from '../estado/almacen';
import { ProveedorTema, useTema } from '../tema/tema';

SplashScreen.preventAutoHideAsync();

function Contenido() {
  const { c, oscuro } = useTema();
  const abajo = useSafeAreaInsets().bottom;
  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <StatusBar style={oscuro ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo }, animation: 'fade' }} />
      <Toast abajo={Math.max(abajo, 12) + ALTO_BARRA + 6} />
    </View>
  );
}

export default function Raiz() {
  const [fuentes] = useFonts({
    BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold,
    Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold,
  });
  const { listo } = useCuidado();

  useEffect(() => {
    almacen.iniciar();
  }, []);

  useEffect(() => {
    if (fuentes && listo) SplashScreen.hideAsync();
  }, [fuentes, listo]);

  if (!fuentes || !listo) return null;
  return (
    <ProveedorTema>
      <ProveedorHojas>
        <Contenido />
      </ProveedorHojas>
    </ProveedorTema>
  );
}
