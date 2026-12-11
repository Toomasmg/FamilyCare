// 14 · Medicación: la semana arriba (un punto por día: verde completo, rojo con faltas) y el día
// elegido como línea de tiempo por franja (mañana, tarde, noche). Solo hoy se puede marcar.

import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Boton, Chip, T, Tarjeta } from '../../componentes/base';
import { Encabezado } from '../../componentes/Encabezado';
import { useHojas } from '../../componentes/Hoja';
import { HojaMedicamento, useAccionesToma } from '../../componentes/hojas';
import { Icono } from '../../componentes/Icono';
import { porFranja, porTerminarse, quedan, semanaDe, tomasDe } from '../../dominio/consultas';
import { sePuedeMarcar } from '../../dominio/estados';
import { DIAS, DIAS_CORTOS, MESES, fecha, mas } from '../../dominio/fechas';
import { useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { FUENTE, useTema } from '../../tema/tema';
import { tono } from '../../tema/tonos';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

export default function Medicacion() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const acciones = useAccionesToma();
  const { hoy, ahora } = useReloj();
  const pedido = useLocalSearchParams<{ dia?: string }>().dia;
  const [dia, setDia] = useState(pedido ?? hoy);
  // Desde el Historial se llega con ?dia=AAAA-MM-DD: si cambia el pedido, se muestra ese día.
  const [visto, setVisto] = useState(pedido);
  if (pedido !== visto) {
    setVisto(pedido);
    if (pedido) setDia(pedido);
  }

  const d = fecha(dia);
  const semana = semanaDe(e, dia, hoy, ahora);
  const tomas = tomasDe(e, dia, hoy, ahora);
  const dadas = tomas.filter((t) => t.estado.clave === 'tomada').length;

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Encabezado titulo="Medicación" subtitulo={'Horarios y dosis de ' + e.persona} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 28, gap: 14 }}>
        <Tarjeta style={{ paddingHorizontal: 10, paddingTop: 8, paddingBottom: 10, borderRadius: 20 }}>
          <View style={estilos.navSemana}>
            <Pressable accessibilityRole="button" accessibilityLabel="Semana anterior" onPress={() => setDia(mas(dia, -7))} style={estilos.flecha}>
              <Icono nombre="volver" color={c.azulTexto} tam={20} grosor={2} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Volver a hoy" onPress={() => setDia(hoy)} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
              <T style={{ fontFamily: FUENTE.titulo, fontSize: 14, color: c.titulo, textAlign: 'center' }} numberOfLines={2}>
                {DIAS[d.getDay()]} {d.getDate()} de {MESES[d.getMonth()]} de {d.getFullYear()}
              </T>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Semana siguiente" onPress={() => setDia(mas(dia, 7))} style={estilos.flecha}>
              <Icono nombre="avanzar" color={c.azulTexto} tam={20} grosor={2} />
            </Pressable>
          </View>
          <View style={estilos.dias}>
            {semana.map((s) => {
              const x = fecha(s.fecha);
              const sel = s.fecha === dia;
              return (
                <Pressable
                  key={s.fecha}
                  accessibilityRole="button"
                  aria-selected={sel}
                  accessibilityLabel={DIAS[x.getDay()] + ' ' + x.getDate() + (s.fecha === hoy ? ', hoy' : '')}
                  onPress={() => setDia(s.fecha)}
                  style={[estilos.dia, { borderColor: s.fecha === hoy && !sel ? c.azul : 'transparent', backgroundColor: sel ? c.azul : 'transparent' }]}
                >
                  <T v="chico" color={sel ? c.sobreAzul : c.texto} style={{ fontSize: 11 }}>{DIAS_CORTOS[x.getDay()]}</T>
                  <T style={{ fontFamily: FUENTE.textoNegrita, fontSize: 17, color: sel ? c.sobreAzul : c.texto }}>{x.getDate()}</T>
                  <View style={[estilos.puntoDia, { backgroundColor: sel ? c.sobreAzul : tono(c, s.tono === 'ok' ? 'ok' : s.tono === 'alerta' ? 'alerta' : 'plata').punto }]} />
                </Pressable>
              );
            })}
          </View>
          {tomas.length ? (
            <View style={[estilos.resumen, { borderTopColor: c.bordeSuave }]} accessible accessibilityLabel={dadas + ' de ' + tomas.length + ' administrados'}>
              <View style={{ flex: 1, flexDirection: 'row', gap: 5 }}>
                {tomas.map((t) => {
                  const k = t.estado.clave;
                  const col = k === 'tomada' ? c.ok : k === 'pendiente' ? c.aviso : k === 'atrasada' || k === 'omitida' ? c.alerta : c.borde;
                  return <View key={t.med.id} style={[estilos.segmento, { backgroundColor: col }]} />;
                })}
              </View>
              <T v="fuerte" style={{ fontSize: 13 }}>{dadas} de {tomas.length} administrados</T>
            </View>
          ) : null}
        </Tarjeta>

        {porFranja(tomas).map((g) => (
          <View key={g.nombre}>
            <T v="rotulo" accessibilityRole="header" color={c.textoSuave} style={{ marginLeft: 64, marginBottom: 5 }}>{g.nombre}</T>
            {g.tomas.map((t) => {
              const k = t.estado.clave;
              const ton = tono(c, t.estado.tono);
              const marcable = sePuedeMarcar(t.estado, dia, hoy);
              const abierta = dia === hoy && k !== 'tomada' && k !== 'omitida';
              const texto = t.estado.texto({ e, fecha: dia, hoy, med: t.med });
              return (
                <View key={t.med.id} style={{ flexDirection: 'row', gap: 10 }}>
                  <T numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[estilos.hora, { color: c.titulo }]}>{t.med.hora}</T>
                  <View style={estilos.riel}>
                    <View style={[estilos.rielLinea, { backgroundColor: c.borde }]} />
                    <View style={[
                      estilos.nodo,
                      { shadowColor: c.fondo },
                      k === 'tomada' ? { backgroundColor: c.ok }
                        : k === 'omitida' ? { backgroundColor: c.alerta }
                        : { backgroundColor: c.superficie, borderWidth: 3, borderColor: k === 'atrasada' ? c.alerta : k === 'pendiente' ? c.aviso : c.plata },
                    ]}>
                      {k === 'tomada' ? <Icono nombre="check" color={c.superficie} tam={14} grosor={3.4} /> : k === 'omitida' ? <Icono nombre="cruz" color={c.superficie} tam={14} grosor={3.4} /> : null}
                    </View>
                  </View>
                  <View style={[estilos.tarjeta, { backgroundColor: c.superficie, borderColor: abierta ? c.contorno : c.borde, borderWidth: abierta ? 1.5 : 1 }]}>
                    <Pressable accessibilityRole="button" accessibilityLabel={t.med.nombre + ' ' + t.med.dosis + ', ' + t.med.hora + '. ' + texto + '. Ver detalle'} onPress={() => acciones.detalle(t.med, dia)} style={{ minHeight: 48 }}>
                      <T v="fuerte" color={c.titulo} style={{ fontSize: 16 }}>{t.med.nombre}</T>
                      <T v="cuerpo" style={{ fontSize: 14 }}>{t.med.dosis}{t.med.cuando ? ' · ' + t.med.cuando : ''}</T>
                      <Chip texto={texto} fondo={ton.bg} color={ton.fg} />
                      {porTerminarse(t.med) ? <T v="chico" color={c.aviso} style={{ marginTop: 5 }}>{quedan(t.med)} · Reponer</T> : null}
                    </Pressable>
                    {marcable ? (
                      <Boton texto="Marcar como administrado" icono="check" alto={46} accessibilityLabel={'Marcar ' + t.med.nombre + ' como administrado'} onPress={() => acciones.dar(t.med)} tamTexto={15} style={{ marginTop: 10, borderRadius: 12, paddingHorizontal: 8 }} />
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        ))}

        {!e.meds.length ? (
          <Boton texto="Agregar el primer medicamento" onPress={() => hojas.abrir(<HojaMedicamento />)} />
        ) : !tomas.length ? (
          <View style={[estilos.vacio, { borderColor: c.borde }]}>
            <T v="cuerpo" color={c.textoSuave} style={{ textAlign: 'center', fontSize: 14 }}>No hay medicamentos para este día.</T>
          </View>
        ) : null}
        <Boton texto="Ver el historial del mes" icono="calendario" variante="contorno" alto={44} onPress={() => router.push('/historial')} />
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  navSemana: { flexDirection: 'row', alignItems: 'center' },
  flecha: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  dias: { flexDirection: 'row', gap: 4 },
  dia: { flex: 1, alignItems: 'center', gap: 2, minHeight: 62, paddingVertical: 6, borderRadius: 14, borderWidth: 1.5 },
  puntoDia: { width: 6, height: 6, borderRadius: 3 },
  resumen: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, paddingTop: 9, paddingHorizontal: 4, borderTopWidth: 1 },
  segmento: { flex: 1, height: 7, borderRadius: 4 },
  hora: { width: 56, paddingTop: 15, textAlign: 'right', fontFamily: FUENTE.titulo, fontSize: 15 },
  riel: { width: 26, alignItems: 'center' },
  rielLinea: { position: 'absolute', top: 0, bottom: 0, width: 2 },
  nodo: { marginTop: 13, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tarjeta: { flex: 1, marginBottom: 8, paddingHorizontal: 14, paddingTop: 7, paddingBottom: 9, borderRadius: 16 },
  vacio: { padding: 20, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 16 },
});
