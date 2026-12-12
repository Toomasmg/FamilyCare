// 01 · Pantalla de carga: el símbolo se dibuja, late, aparece el nombre letra por letra y una luz lo recorre.
// Un toque la saltea. Como en el prototipo, la entrada de la marca se muestra completa aunque «reducir
// movimiento» esté activo: es breve (≈ 3,7 s), no parpadea y no tiene desplazamientos bruscos.

import { router, SplashScreen } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { IntroMarca } from '../componentes/IntroMarca';
import { useCuidado } from '../estado/almacen';

const FONDO = '#F5F4F0';

export default function Carga() {
  const { sesion, listo } = useCuidado();
  const [terminada, setTerminada] = useState(false);
  const [salida] = useState(() => new Animated.Value(1));
  const fuera = useRef(false);

  const seguir = () => {
    if (fuera.current) return;
    fuera.current = true;
    Animated.timing(salida, { toValue: 0, duration: 240, useNativeDriver: true }).start(() => setTerminada(true));
  };

  // Se pasa a la pantalla siguiente cuando terminó la intro y ya están los datos guardados.
  useEffect(() => {
    if (terminada && listo) router.replace(sesion ? '/inicio' : '/ingreso');
  }, [terminada, listo, sesion]);

  return (
    <Pressable onPress={seguir} accessibilityRole="button" accessibilityLabel="Familycare, cuidado y bienestar. Toque para continuar" style={estilos.fondo}>
      <Animated.View style={{ opacity: salida, alignItems: 'center', justifyContent: 'center' }}>
        <IntroMarca ancho={300} alTerminar={seguir} alMostrar={() => SplashScreen.hideAsync()} />
      </Animated.View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: FONDO },
});
