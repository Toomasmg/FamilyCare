// Entrada de la marca: las cintas del símbolo se dibujan, el símbolo late, el nombre aparece letra por letra y
// una luz lo recorre. Es el mismo montaje que el prototipo (800 × 713, cinco capas). Dura ~3,7 s.
// Los trazos son máscaras sobre las capas: la capa se descubre a medida que avanza el trazo.
// Todo corre en el hilo de la interfaz (Reanimated): no se entrecorta aunque el JavaScript esté ocupado.

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Reanimated, {
  Easing, interpolate, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, Image, LinearGradient, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

const IZQ = require('../../assets/intro/izquierda.png');
const DER = require('../../assets/intro/derecha.png');
const CENTRO = require('../../assets/intro/centro.png');
const NOMBRE = require('../../assets/intro/nombre.png');
const LEMA = require('../../assets/intro/lema.png');

// Los tipos de Reanimated no conocen las props animadas de react-native-svg (matrix, strokeDashoffset): se tipan abiertos.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const APath: any = Reanimated.createAnimatedComponent(Path);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const AG: any = Reanimated.createAnimatedComponent(G);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ARect: any = Reanimated.createAnimatedComponent(Rect);

// [x, y, ancho, alto] de cada letra en la capa del nombre.
const LETRAS: [number, number, number, number][] = [
  [28, 492, 67, 160], [95, 492, 89, 160], [184, 492, 135, 160], [319, 492, 38, 160], [357, 492, 31, 160],
  [388, 492, 84, 160], [472, 492, 78, 160], [550, 492, 89, 160], [639, 492, 53, 160], [692, 492, 84, 160],
];

const TRAZO = Easing.bezier(0.55, 0.05, 0.25, 1);
const SUAVE = Easing.bezier(0.2, 0.8, 0.2, 1);
const LATIDO = Easing.bezier(0.3, 0, 0.3, 1);
const SALTO = Easing.bezier(0.2, 0.9, 0.25, 1.25);

// Toda la intro corre al 65 % de la duración del prototipo: mismo movimiento, llega antes a Inicio.
const K = 0.65;
const tiempo = (a: number, ms: number, espera: number, e: ReturnType<typeof Easing.bezier>) =>
  withDelay(espera * K, withTiming(a, { duration: ms * K, easing: e }));

// Matriz de un grupo: escala (sx, sy) alrededor de (cx, cy) y luego desplazamiento (tx, ty).
const matriz = (sx: number, sy: number, cx: number, cy: number, tx: number, ty: number) => {
  'worklet';
  return [sx, 0, 0, sy, cx * (1 - sx) + tx, cy * (1 - sy) + ty];
};

function Letra({ i, p, x, y, w, h }: { i: number; p: ReturnType<typeof useSharedValue<number>>; x: number; y: number; w: number; h: number }) {
  const props = useAnimatedProps(() => ({ opacity: interpolate(p.value, [0, 0.6, 1], [0, 1, 1]), matrix: matriz(1, 1, 0, 0, 0, interpolate(p.value, [0, 1], [62, 0])) }));
  return (
    <AG animatedProps={props}>
      <G clipPath={'url(#cl' + i + ')'}><Image href={NOMBRE} x={0} y={0} width={800} height={713} /></G>
    </AG>
  );
}

export function IntroMarca({ ancho = 300, quieto = false, alTerminar }: { ancho?: number; quieto?: boolean; alTerminar?: () => void }) {
  const alto = (ancho * 713) / 800;
  const izq = useSharedValue(quieto ? 0 : 575);
  const der = useSharedValue(quieto ? 0 : 586);
  const asta = useSharedValue(quieto ? 0 : 542);
  const brazo = useSharedValue(quieto ? 0 : 280);
  const abre = useSharedValue(quieto ? 1 : 0);
  const latido = useSharedValue(1);
  const eco = useSharedValue(0);
  const luz = useSharedValue(0);
  const lema = useSharedValue(quieto ? 1 : 0);
  const halo = useSharedValue(quieto ? 1 : 0);
  const l0 = useSharedValue(quieto ? 1 : 0); const l1 = useSharedValue(quieto ? 1 : 0); const l2 = useSharedValue(quieto ? 1 : 0);
  const l3 = useSharedValue(quieto ? 1 : 0); const l4 = useSharedValue(quieto ? 1 : 0); const l5 = useSharedValue(quieto ? 1 : 0);
  const l6 = useSharedValue(quieto ? 1 : 0); const l7 = useSharedValue(quieto ? 1 : 0); const l8 = useSharedValue(quieto ? 1 : 0);
  const l9 = useSharedValue(quieto ? 1 : 0);
  const letras = [l0, l1, l2, l3, l4, l5, l6, l7, l8, l9];

  useEffect(() => {
    if (quieto) {
      const t = setTimeout(() => alTerminar?.(), 1200);
      return () => clearTimeout(t);
    }
    izq.value = tiempo(0, 1150, 150, TRAZO);
    der.value = tiempo(0, 1150, 300, TRAZO);
    asta.value = tiempo(0, 950, 800, Easing.bezier(0.5, 0.05, 0.2, 1));
    brazo.value = tiempo(0, 600, 1350, Easing.bezier(0.3, 0.1, 0.2, 1));
    abre.value = tiempo(1, 1105, 745, Easing.bezier(0.65, 0, 0.2, 1));
    halo.value = tiempo(1, 2600, 300, Easing.bezier(0.2, 0.7, 0.2, 1));
    latido.value = withDelay(1850 * K, withSequence(
      withTiming(1.085, { duration: 198 * K, easing: LATIDO }),
      withTiming(0.975, { duration: 180 * K, easing: LATIDO }),
      withTiming(1.035, { duration: 180 * K, easing: LATIDO }),
      withTiming(1, { duration: 342 * K, easing: LATIDO }),
    ));
    eco.value = tiempo(1, 1100, 2020, Easing.bezier(0.15, 0.6, 0.3, 1));
    luz.value = tiempo(1, 950, 2550, Easing.bezier(0.45, 0, 0.25, 1));
    letras.forEach((l, i) => { l.value = tiempo(1, 620, 2050 + i * 55, SALTO); });
    lema.value = tiempo(1, 800, 2750, SUAVE);
    const t = setTimeout(() => alTerminar?.(), 3750 * K);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pIzq = useAnimatedProps(() => ({ strokeDashoffset: izq.value }));
  const pDer = useAnimatedProps(() => ({ strokeDashoffset: der.value }));
  const pAsta = useAnimatedProps(() => ({ strokeDashoffset: asta.value }));
  const pBrazo = useAnimatedProps(() => ({ strokeDashoffset: brazo.value }));
  const gSimbolo = useAnimatedProps(() => ({ matrix: matriz(latido.value, latido.value, 400, 237, 0, 0) }));
  const gEco = useAnimatedProps(() => {
    const e = interpolate(eco.value, [0, 1], [1, 1.6]);
    return { opacity: interpolate(eco.value, [0, 0.12, 1], [0, 0.28, 0]), matrix: matriz(e, e, 400, 237, 0, 0) };
  });
  const gIzq = useAnimatedProps(() => ({ matrix: matriz(1, 1, 0, 0, interpolate(abre.value, [0, 1], [-42, 0]), interpolate(abre.value, [0, 1], [10, 0])) }));
  const gDer = useAnimatedProps(() => ({ matrix: matriz(1, 1, 0, 0, interpolate(abre.value, [0, 1], [42, 0]), interpolate(abre.value, [0, 1], [10, 0])) }));
  const pLuz = useAnimatedProps(() => ({ x: -60 + interpolate(luz.value, [0, 1], [0, 900]), opacity: interpolate(luz.value, [0, 0.01, 0.99, 1], [0, 1, 1, 0]) }));
  const gLema = useAnimatedProps(() => ({ opacity: lema.value, matrix: matriz(interpolate(lema.value, [0, 1], [1.16, 1]), 1, 400, 0, 0, 0) }));
  const estiloHalo = useAnimatedStyle(() => ({
    opacity: interpolate(halo.value, [0, 0.7, 1], [0, 1, 0.85]),
    transform: [{ scale: interpolate(halo.value, [0, 0.7, 1], [0.45, 1.08, 1]) }],
  }));

  return (
    <View style={{ width: ancho, height: alto }} accessible accessibilityRole="image" accessibilityLabel="Familycare, cuidado y bienestar">
      <Reanimated.View pointerEvents="none" style={[estilos.halo, estiloHalo]}>
        <Svg width={560} height={560} viewBox="0 0 560 560">
          <Defs>
            <RadialGradient id="haloAzul" cx="42%" cy="50%" rx="58%" ry="58%"><Stop offset="0" stopColor="#5C90B8" stopOpacity={0.22} /><Stop offset="1" stopColor="#5C90B8" stopOpacity={0} /></RadialGradient>
            <RadialGradient id="haloCoral" cx="62%" cy="46%" rx="56%" ry="56%"><Stop offset="0" stopColor="#E29F82" stopOpacity={0.22} /><Stop offset="1" stopColor="#E29F82" stopOpacity={0} /></RadialGradient>
          </Defs>
          <Rect width={560} height={560} fill="url(#haloAzul)" />
          <Rect width={560} height={560} fill="url(#haloCoral)" />
        </Svg>
      </Reanimated.View>
      <Svg width={ancho} height={alto} viewBox="0 0 800 713" style={{ overflow: 'visible' }}>
        <Defs>
          <Mask id="mIzq" maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={713}>
            <APath animatedProps={pIzq} d="M300 390C245 335 188 265 182 182C176 98 222 52 280 54C335 56 370 80 410 112" fill="none" stroke="#fff" strokeWidth={130} strokeDasharray="575 875" />
          </Mask>
          <Mask id="mDer" maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={713}>
            <APath animatedProps={pDer} d="M360 462C490 390 578 305 606 215C632 140 610 72 520 28" fill="none" stroke="#fff" strokeWidth={140} strokeDasharray="586 886" />
          </Mask>
          <Mask id="mCentro" maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={713}>
            <APath animatedProps={pAsta} d="M352 465C350 390 348 300 350 235C352 150 400 135 452 110C490 92 508 68 535 5" fill="none" stroke="#fff" strokeWidth={150} strokeDasharray="542 842" />
            <APath animatedProps={pBrazo} d="M335 350C360 270 420 265 458 238C485 218 498 195 515 150" fill="none" stroke="#fff" strokeWidth={120} strokeDasharray="280 580" />
          </Mask>
          <Mask id="mForma" maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={713}>
            <Image href={IZQ} x={0} y={0} width={800} height={713} />
            <Image href={DER} x={0} y={0} width={800} height={713} />
            <Image href={CENTRO} x={0} y={0} width={800} height={713} />
          </Mask>
          {LETRAS.map(([x, y, w, h], i) => (
            <ClipPath key={i} id={'cl' + i}><Rect x={x} y={y} width={w} height={h} /></ClipPath>
          ))}
          <LinearGradient id="gLuz" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#fff" stopOpacity={0} /><Stop offset="0.5" stopColor="#fff" stopOpacity={0.75} /><Stop offset="1" stopColor="#fff" stopOpacity={0} />
          </LinearGradient>
        </Defs>

        <AG animatedProps={gSimbolo}>
          <AG animatedProps={gEco}>
            <Image href={IZQ} x={0} y={0} width={800} height={713} />
            <Image href={DER} x={0} y={0} width={800} height={713} />
            <Image href={CENTRO} x={0} y={0} width={800} height={713} />
          </AG>
          <AG animatedProps={gIzq}>
            <G mask="url(#mIzq)"><Image href={IZQ} x={0} y={0} width={800} height={713} /></G>
          </AG>
          <AG animatedProps={gDer}>
            <G mask="url(#mDer)"><Image href={DER} x={0} y={0} width={800} height={713} /></G>
          </AG>
          <G mask="url(#mCentro)"><Image href={CENTRO} x={0} y={0} width={800} height={713} /></G>
          <G mask="url(#mForma)">
            <G rotation={20} originX={400} originY={237}>
              <ARect animatedProps={pLuz} y={-120} width={190} height={720} fill="url(#gLuz)" />
            </G>
          </G>
        </AG>

        {LETRAS.map(([x, y, w, h], i) => <Letra key={i} i={i} p={letras[i]} x={x} y={y} w={w} h={h} />)}
        <AG animatedProps={gLema}>
          <Image href={LEMA} x={0} y={0} width={800} height={713} />
        </AG>
      </Svg>
    </View>
  );
}

const estilos = StyleSheet.create({
  halo: { position: 'absolute', left: '50%', top: '50%', width: 560, height: 560, marginLeft: -280, marginTop: -360 },
});
