import { Redirect, Stack } from 'expo-router';
import { useCuidado } from '../../estado/almacen';
import { useTema } from '../../tema/tema';

/** Pantallas internas (Ficha, Historial, Emergencia…): solo con un grupo cargado, como las secciones. */
export default function Grupo() {
  const { sesion, estado } = useCuidado();
  const { c } = useTema();
  if (!sesion || !estado) return <Redirect href="/ingreso" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo }, animation: 'slide_from_right' }} />;
}
