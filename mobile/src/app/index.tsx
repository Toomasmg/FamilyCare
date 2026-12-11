// 01 · Pantalla de carga: el símbolo aparece con un latido, después el nombre y el lema.
// Un toque la saltea. Si «reducir movimiento» está activo, solo hay un fundido.

import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, StyleSheet } from 'react-native';
import { useCuidado } from '../estado/almacen';
import { useTema } from '../tema/tema';

const DURACION = 3000;

export default function Carga() {
  const { sesion } = useCuidado();
  const { c, oscuro } = useTema();
  const [simbolo] = useState(() => new Animated.Value(0));
  const [texto] = useState(() => new Animated.Value(0));
  const [salida] = useState(() => new Animated.Value(1));
  const fuera = useRef(false);

  const seguir = () => {
    if (fuera.current) return;
    fuera.current = true;
    router.replace(sesion ? '/inicio' : '/ingreso');
  };

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    AccessibilityInfo.isReduceMotionEnabled().then((quieto) => {
      const suave = Easing.bezier(0.2, 0.8, 0.2, 1);
      Animated.sequence([
        Animated.timing(simbolo, { toValue: 1, duration: quieto ? 400 : 1100, easing: suave, useNativeDriver: true }),
        Animated.timing(texto, { toValue: 1, duration: quieto ? 300 : 700, easing: suave, useNativeDriver: true }),
        Animated.delay(quieto ? 500 : 700),
        Animated.timing(salida, { toValue: 0, duration: 380, useNativeDriver: true }),
      ]).start();
      t = setTimeout(seguir, quieto ? 1600 : DURACION);
    });
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const escala = simbolo.interpolate({ inputRange: [0, 0.6, 0.8, 1], outputRange: [0.6, 1.08, 0.97, 1] });
  return (
    <Pressable onPress={seguir} accessibilityRole="button" accessibilityLabel="Familycare, cuidado y bienestar. Toque para continuar" style={[estilos.fondo, { backgroundColor: c.fondo }]}>
      <Animated.View style={{ opacity: salida, alignItems: 'center' }}>
        <Animated.Image source={require('../../assets/simbolo.png')} style={[estilos.simbolo, { opacity: simbolo, transform: [{ scale: escala }] }]} />
        <Animated.View style={{ opacity: texto, transform: [{ translateY: texto.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
          <Image source={oscuro ? require('../../assets/nombre-oscuro.png') : require('../../assets/nombre.png')} style={estilos.nombre} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  simbolo: { width: 150, height: 139, resizeMode: 'contain' },
  nombre: { width: 260, height: 68, marginTop: 22, resizeMode: 'contain' },
});
