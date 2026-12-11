// 21 · Historial: cumplimiento del mes, calendario día por día y la medicación que no se administró.

import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Boton, FichaFecha, T, Tarjeta } from '../../componentes/base';
import { useHojas } from '../../componentes/Hoja';
import { HojaMedicamento } from '../../componentes/hojas';
import { Icono } from '../../componentes/Icono';
import { Seccion, Vacio, Vista } from '../../componentes/Vista';
import { diaMes, historialDe } from '../../dominio/consultas';
import { DIAS_CORTOS } from '../../dominio/fechas';
import { useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { FUENTE, useTema } from '../../tema/tema';

const MESES_ATRAS = 2;

function Anillo({ valor }: { valor: number }) {
  const { c } = useTema();
  const r = 37, largo = 2 * Math.PI * r;
  return (
    <View style={{ width: 86, height: 86, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={86} height={86} style={StyleSheet.absoluteFill}>
        <Circle cx={43} cy={43} r={r} stroke={c.alertaBg} strokeWidth={9} fill="none" />
        <Circle cx={43} cy={43} r={r} stroke={c.ok} strokeWidth={9} fill="none" strokeLinecap="round"
          strokeDasharray={`${(largo * valor) / 100} ${largo}`} transform="rotate(-90 43 43)" />
      </Svg>
      <T numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.1} style={{ fontFamily: FUENTE.titulo, fontSize: 20, color: c.titulo, maxWidth: 58, textAlign: 'center' }}>{valor} %</T>
    </View>
  );
}

export default function Historial() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const { hoy, ahora } = useReloj();
  const [mes, setMes] = useState(0);
  const h = historialDe(e, hoy, ahora, mes);
  const conHistorial = h.cumplimiento !== null;
  const marcaColor = { ok: c.ok, alerta: c.alerta, nada: 'transparent' } as const;

  if (!e.meds.length && !Object.keys(e.tomas).length) {
    return (
      <Vista titulo="Historial">
        <Vacio icono="calendario" titulo="Todavía no hay historial" texto="Se arma solo, a medida que la familia marque los medicamentos como administrados.">
          <Boton texto="Agregar el primer medicamento" onPress={() => hojas.abrir(<HojaMedicamento />)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        </Vacio>
      </Vista>
    );
  }

  return (
    <Vista titulo="Historial">
      <Tarjeta style={estilos.resumen}>
        {conHistorial ? <Anillo valor={h.cumplimiento!} /> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <T v="chico" color={c.textoSuave}>{h.periodo}</T>
          {conHistorial ? (
            <>
              <T v="fuerte" color={c.titulo}>{h.administradas} de {h.total} medicamentos administrados</T>
              <T v="suave">{h.diasCompletos} de {h.diasConMeds} días completos</T>
            </>
          ) : <T v="fuerte" color={c.titulo}>Sin medicamentos en este período</T>}
        </View>
      </Tarjeta>

      <Tarjeta>
        <View style={estilos.mesNav}>
          <Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" disabled={mes <= -MESES_ATRAS} onPress={() => setMes(mes - 1)} style={[estilos.flecha, mes <= -MESES_ATRAS && { opacity: 0.3 }]}>
            <Icono nombre="volver" color={c.titulo} grosor={2.4} />
          </Pressable>
          <T v="seccion" accessibilityRole="header">{h.mesTitulo.charAt(0).toUpperCase() + h.mesTitulo.slice(1)}</T>
          <Pressable accessibilityRole="button" accessibilityLabel="Mes siguiente" disabled={mes >= 0} onPress={() => setMes(mes + 1)} style={[estilos.flecha, mes >= 0 && { opacity: 0.3 }]}>
            <Icono nombre="avanzar" color={c.titulo} grosor={2.4} />
          </Pressable>
        </View>
        <View style={estilos.grilla}>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => <T key={d} v="chico" color={c.textoSuave} style={estilos.celdaTitulo}>{DIAS_CORTOS[d]}</T>)}
          {Array.from({ length: h.hueco }, (_, i) => <View key={'h' + i} style={estilos.celda} />)}
          {h.dias.map((d) => (
            <View key={d.fecha} style={estilos.celda} accessible
              accessibilityLabel={d.num + ': ' + (d.marca === 'ok' ? 'todo administrado' : d.marca === 'alerta' ? 'faltó medicación' : d.hoy ? 'hoy, en curso' : 'sin datos')}>
              <View style={[estilos.num, d.hoy && { borderWidth: 2, borderColor: c.azul }]}>
                <T v="fuerte" color={d.marca === 'nada' && !d.hoy ? c.textoSuave : c.titulo} style={{ fontSize: 14 }}>{d.num}</T>
              </View>
              <View style={[estilos.punto, { backgroundColor: marcaColor[d.marca] }]} />
            </View>
          ))}
        </View>
        <View style={estilos.leyenda}>
          <View style={[estilos.punto, { backgroundColor: c.ok }]} /><T v="suave">Todo administrado</T>
          <View style={[estilos.punto, { backgroundColor: c.alerta, marginLeft: 10 }]} /><T v="suave">Faltó medicación</T>
        </View>
      </Tarjeta>

      <Seccion>Medicación no administrada</Seccion>
      {!h.faltantes.length ? (
        <View style={[estilos.sinFaltantes, { borderColor: c.borde }]}><T v="suave" style={{ fontSize: 14, textAlign: 'center' }}>No hubo faltantes en el período.</T></View>
      ) : h.faltantes.map((f) => {
        const dm = diaMes(f.fecha);
        return (
          <Pressable key={f.fecha + f.med.id} accessibilityRole="button" accessibilityLabel={f.med.nombre + ', ' + dm.dia + ' ' + dm.mes + '. ' + f.detalle + '. Ver en Medicación'}
            onPress={() => router.navigate({ pathname: '/medicacion', params: { dia: f.fecha } })}
            style={({ pressed }) => [estilos.faltante, { backgroundColor: c.superficie, borderColor: c.borde }, pressed && { backgroundColor: c.celeste }]}>
            <FichaFecha dia={dm.dia} mes={dm.mes} fondo={c.alertaBg} />
            <View style={{ flex: 1 }}>
              <T v="fuerte" color={c.titulo}>{f.med.nombre} {f.med.dosis}</T>
              <T v="suave">{f.detalle}</T>
            </View>
            <Icono nombre="avanzar" color={c.textoSuave} tam={18} />
          </Pressable>
        );
      })}
    </Vista>
  );
}

const estilos = StyleSheet.create({
  resumen: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  mesNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  flecha: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  grilla: { flexDirection: 'row', flexWrap: 'wrap' },
  celdaTitulo: { width: `${100 / 7}%`, textAlign: 'center', marginBottom: 4 },
  celda: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  num: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  punto: { width: 7, height: 7, borderRadius: 4, marginTop: 2 },
  leyenda: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10, flexWrap: 'wrap' },
  sinFaltantes: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 16, padding: 16 },
  faltante: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 22, borderWidth: 1 },
});
