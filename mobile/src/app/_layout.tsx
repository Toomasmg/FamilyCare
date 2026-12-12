import { BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold } from '@expo-google-fonts/figtree';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALTO_BARRA } from '../componentes/BarraInferior';
import { ProveedorHojas } from '../componentes/Hoja';
import { Toast } from '../componentes/Toast';
import { almacen, useCuidado } from '../estado/almacen';
import { prepararNotificaciones, reprogramar } from '../estado/notificaciones';
import { ProveedorTema, useTema } from '../tema/tema';

SplashScreen.preventAutoHideAsync();

function Contenido() {
  const { c, oscuro } = useTema();
  const abajo = useSafeAreaInsets().bottom;
  // El aviso va sobre la barra inferior solo en las secciones que la tienen.
  const conBarra = useSegments()[0] === '(tabs)';
  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <StatusBar style={oscuro ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo }, animation: 'fade' }} />
      <Toast abajo={Math.max(abajo, 12) + (conBarra ? ALTO_BARRA + 6 : 8)} />
    </View>
  );
}

export default function Raiz() {
  const [fuentes] = useFonts({
    BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold,
    Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold,
  });
  const { listo, estado } = useCuidado();

  useEffect(() => {
    almacen.iniciar();
  }, []);

  // Recordatorios del teléfono: se arman al abrir y se rehacen con cada cambio (marcar, agregar, salir).
  useEffect(() => {
    if (!fuentes || !listo) return;
    let quitar = () => {};
    prepararNotificaciones().then((q) => (quitar = q));
    return () => quitar();
  }, [fuentes, listo]);

  useEffect(() => {
    if (listo) reprogramar(estado);
  }, [listo, estado]);

  // La pantalla nativa (el símbolo) se oculta cuando la intro ya está dibujada (ver index.tsx); este plazo es solo
  // una red de seguridad por si esa pantalla no llegara a mostrarse.
  useEffect(() => {
    const t = setTimeout(() => SplashScreen.hideAsync(), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <ProveedorTema>
      <ProveedorHojas>
        <Contenido />
      </ProveedorHojas>
    </ProveedorTema>
  );
}
