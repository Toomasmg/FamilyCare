// Entrada de la marca. La pantalla nativa de inicio ya muestra el símbolo centrado (sin pantalla en blanco);
// acá el símbolo sube a su lugar, late una vez, y debajo aparecen el nombre y el lema con un desplazamiento
// corto y suave. Dura ~1,5 s. Todo corre en el hilo de la interfaz (Reanimated): no se entrecorta.

import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';

const SIMBOLO = require('../../assets/intro/simbolo-recorte.png');
const NOMBRE = require('../../assets/intro/nombre.png');
const LEMA = require('../../assets/intro/lema.png');

// Composición de la marca: lienzo de 800 × 713; el símbolo ocupa x 169–629, y 27–447 (centro y = 237).
const LIENZO = { ancho: 800, alto: 713 };
const SIMBOLO_CAJA = { x: 169, y: 27, ancho: 461, alto: 421 };
const CENTRO_Y_SIMBOLO = 237;

const SALIDA = Easing.bezier(0.22, 1, 0.36, 1);

export function IntroMarca({ ancho = 300, alTerminar, alMostrar }: { ancho?: number; alTerminar?: () => void; alMostrar?: () => void }) {
  const k = ancho / LIENZO.ancho;
  const alto = LIENZO.alto * k;
  // El símbolo parte del centro de la pantalla (donde lo deja la pantalla nativa) y sube a su lugar en la marca.
  const desde = (LIENZO.alto / 2 - CENTRO_Y_SIMBOLO) * k;

  const sube = useSharedValue(0);
  const latido = useSharedValue(1);
  const nombre = useSharedValue(0);
  const lema = useSharedValue(0);

  useEffect(() => {
    sube.value = withDelay(60, withTiming(1, { duration: 560, easing: SALIDA }));
    latido.value = withDelay(480, withSequence(withTiming(1.05, { duration: 170, easing: Easing.out(Easing.quad) }), withTiming(1, { duration: 260, easing: Easing.inOut(Easing.quad) })));
    nombre.value = withDelay(220, withTiming(1, { duration: 520, easing: SALIDA }));
    lema.value = withDelay(480, withTiming(1, { duration: 480, easing: SALIDA }));
    const t = setTimeout(() => alTerminar?.(), 1450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const estiloSimbolo = useAnimatedStyle(() => ({ transform: [{ translateY: desde * (1 - sube.value) }, { scale: latido.value }] }));
  const estiloNombre = useAnimatedStyle(() => ({ opacity: nombre.value, transform: [{ translateY: 14 * (1 - nombre.value) }] }));
  const estiloLema = useAnimatedStyle(() => ({ opacity: lema.value, transform: [{ translateY: 10 * (1 - lema.value) }] }));

  return (
    <View onLayout={alMostrar} style={{ width: ancho, height: alto }} accessible accessibilityRole="image" accessibilityLabel="Familycare, cuidado y bienestar">
      <Reanimated.View
        style={[estilos.capa, { left: SIMBOLO_CAJA.x * k, top: SIMBOLO_CAJA.y * k, width: SIMBOLO_CAJA.ancho * k, height: SIMBOLO_CAJA.alto * k }, estiloSimbolo]}
      >
        <Image source={SIMBOLO} style={{ width: '100%', height: '100%' }} />
      </Reanimated.View>
      <Reanimated.View style={[estilos.capa, { left: 0, top: 0, width: ancho, height: alto }, estiloNombre]}>
        <Image source={NOMBRE} style={{ width: '100%', height: '100%' }} />
      </Reanimated.View>
      <Reanimated.View style={[estilos.capa, { left: 0, top: 0, width: ancho, height: alto }, estiloLema]}>
        <Image source={LEMA} style={{ width: '100%', height: '100%' }} />
      </Reanimated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  capa: { position: 'absolute' },
});
