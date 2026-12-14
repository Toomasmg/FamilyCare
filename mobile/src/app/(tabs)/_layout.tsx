import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { BarraInferior } from '../../componentes/BarraInferior';
import { useCuidado } from '../../estado/almacen';

export default function Secciones() {
  const { sesion, estado } = useCuidado();
  if (!sesion || !estado) return <Redirect href="/ingreso" />;
  return (
    <Tabs tabBar={(props) => <BarraInferior {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="inicio" />
      <Tabs.Screen name="medicacion" />
      <Tabs.Screen name="agenda" />
      <Tabs.Screen name="familia" />
    </Tabs>
  );
}
