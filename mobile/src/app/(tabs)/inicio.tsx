// 07 · Inicio: cómo viene el día de la persona cuidada, de un vistazo.
// Arriba el anillo (cuántas tomas van), después lo urgente (aviso prioritario, próxima toma),
// y abajo lo demás: reposición, quién está a cargo, próximo turno y la lista del día.

import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Boton, FichaFecha, T, Tarjeta } from '../../componentes/base';
import { useHojas } from '../../componentes/Hoja';
import { HojaLlamar, HojaMedicamento, HojaMenu, useAccionesToma } from '../../componentes/hojas';
import { Icono, type NombreIcono } from '../../componentes/Icono';
import * as C from '../../dominio/comandos';
import { avisoUrgente, diaMes, lapso, porTerminarse, proximoTurno, quedan, resumenDe } from '../../dominio/consultas';
import { MINUTOS_ANTICIPO, MINUTOS_TOLERANCIA } from '../../dominio/estados';
import { fecha, largo, masMin } from '../../dominio/fechas';
import { almacen, useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { SOBRE_HEROE } from '../../tema/colores';
import { FUENTE, useTema } from '../../tema/tema';
import { tono } from '../../tema/tonos';

const ICONO_ESTADO: Record<string, NombreIcono> = { tomada: 'check', pendiente: 'reloj', atrasada: 'triangulo', omitida: 'cruz', programado: 'reloj' };

export default function Inicio() {
  const e = useEstado();
  const { c, oscuro } = useTema();
  const hojas = useHojas();
  const acciones = useAccionesToma();
  const { hoy, ahora } = useReloj();
  const arriba = useSafeAreaInsets().top;
  const [verDadas, setVerDadas] = useState(true);

  const r = resumenDe(e, hoy, ahora);
  const total = r.tomas.length;
  const prox = r.proxima;
  const atrasada = prox?.estado.clave === 'atrasada';
  const urgente = avisoUrgente(e);
  const turno = proximoTurno(e, hoy);
  const reponer = e.meds.filter(porTerminarse);
  const resto = r.tomas.filter((t) => t !== prox && (verDadas || t.estado.clave !== 'tomada'));

  const animo = !total ? 'Sin medicación cargada'
    : !prox && r.omitidas ? r.omitidas + ' sin administrar'
    : !prox ? 'Medicación completa'
    : atrasada ? 'Hay un atraso'
    : total - r.administradas === 1 ? 'Falta 1 medicamento' : 'Faltan ' + (total - r.administradas) + ' medicamentos';
  const anillo = r.administradas === total && total ? SOBRE_HEROE.anilloOk : atrasada || (!prox && r.omitidas) ? SOBRE_HEROE.anilloAlerta : SOBRE_HEROE.anilloAviso;
  const franja = !total ? { fg: c.azulTexto, bg: c.celeste } : atrasada || (!prox && r.omitidas) ? tono(c, 'alerta') : prox ? tono(c, 'aviso') : tono(c, 'ok');
  const fechaHoy = largo(hoy) + ' de ' + fecha(hoy).getFullYear();
  const heroe: [string, string, string] = oscuro ? ['#1B3350', '#23466A', '#3A6C96'] : ['#20364E', '#20364E', '#5C90B8'];

  return (
    <ScrollView style={{ backgroundColor: c.fondo }} contentContainerStyle={{ paddingBottom: 24, gap: 10 }}>
      <LinearGradient colors={heroe} locations={[0, 0.6, 1]} start={{ x: 0.2, y: 0 }} end={{ x: 0.85, y: 1.1 }} style={[estilos.heroe, { paddingTop: arriba + 12 }]}>
        <Image source={require('../../../assets/simbolo.png')} tintColor="#FFFFFF" style={estilos.marcaAgua} accessibilityElementsHidden importantForAccessibility="no" />
        <View style={estilos.filaHeroe}>
          <Pressable accessibilityRole="button" accessibilityLabel="Abrir el menú de su cuenta" onPress={() => hojas.abrir(<HojaMenu />)} style={estilos.toque}>
            <Icono nombre="menu" color="#FFFFFF" grosor={2.2} />
          </Pressable>
          <T v="titulo" accessibilityRole="header" color="#FFFFFF" style={{ flex: 1 }}>Hola, {e.usuario}</T>
          <Pressable accessibilityRole="button" accessibilityLabel={urgente ? 'Avisos de la familia, 1 sin leer' : 'Avisos de la familia'} onPress={() => router.navigate('/familia')} style={estilos.toque}>
            <Icono nombre="campana" color="#FFFFFF" tam={24} />
            {urgente ? <View style={estilos.insignia}><T v="chico" color={SOBRE_HEROE.insigniaTexto} style={{ fontSize: 11 }}>1</T></View> : null}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Emergencia: llamar al 107" onPress={() => hojas.abrir(<HojaLlamar numero="107" nombre="Emergencias médicas (107)" />)} style={[estilos.sos, { backgroundColor: c.sos }]}>
            <T v="chico" color={c.sosTexto} style={{ fontSize: 13 }}>SOS</T>
          </Pressable>
        </View>
        <T v="cuerpo" color={SOBRE_HEROE.suave} style={{ marginTop: 8, fontSize: 14 }}>{fechaHoy} · {ahora}</T>
        <View style={estilos.animo} accessible accessibilityLabel={r.administradas + ' de ' + total + ' administrados. ' + animo}>
          <Anillo hechas={r.administradas} total={total} color={anillo} />
          <T v="fuerte" color="#FFFFFF" style={{ fontSize: 18, lineHeight: 23, flex: 1 }}>{animo}</T>
        </View>
      </LinearGradient>

      <View style={estilos.sobre}>
        {urgente ? (
          <Tarjeta sombra style={estilos.alerta}>
            <View style={[estilos.punto, { backgroundColor: c.alerta }]} />
            <View style={{ flex: 1 }} accessibilityRole="alert">
              <T v="fuerte" style={{ fontSize: 14 }}>{urgente.titulo}</T>
              <T v="suave">{urgente.detalle}</T>
            </View>
            <Boton texto="Entendido" variante="contorno" alto={44} style={{ borderColor: c.borde, borderWidth: 1, paddingHorizontal: 12 }} onPress={() => almacen.ejecutar(C.leerAviso(urgente))} />
          </Tarjeta>
        ) : null}

        <Tarjeta sombra style={{ padding: 0, overflow: 'hidden' }}>
          <View style={[estilos.franja, { backgroundColor: franja.bg }]} accessibilityLiveRegion="polite">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[estilos.puntito, { backgroundColor: franja.fg }]} />
              <T v="rotulo" color={franja.fg}>{!prox ? 'Plan del día' : atrasada ? 'Medicamento atrasado' : 'Próximo medicamento'}</T>
            </View>
            <View style={[estilos.pastilla, { backgroundColor: c.superficie }]}>
              <Icono nombre="reloj" color={franja.fg} tam={14} grosor={2.5} />
              <T v="rotulo" color={franja.fg}>{!total ? 'Sin cargar' : !prox ? (r.omitidas ? 'Revisar' : 'Completo') : lapso(r.falta)}</T>
            </View>
          </View>
          <View style={{ padding: 16, paddingTop: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <T v="fuerte" color={c.titulo} style={{ fontSize: 19, lineHeight: 24 }}>
                  {prox ? prox.med.nombre : r.omitidas ? 'Plan del día cerrado' : total ? 'Todo administrado' : 'Sin medicamentos'}
                </T>
                <T v="cuerpo" style={{ marginTop: 2 }}>
                  {prox ? prox.med.dosis + (prox.med.cuando ? ' · ' + prox.med.cuando : '')
                    : r.omitidas ? r.omitidas + ' sin administrar. Revise el motivo.'
                    : total ? 'No queda medicación para hoy.' : 'Todavía no hay plan para ' + e.persona + '.'}
                </T>
              </View>
              {prox ? (
                <View style={[estilos.horario, { backgroundColor: c.celeste }]}>
                  <T v="chico" color={c.textoSuave} style={{ fontSize: 11 }}>Horario</T>
                  <T style={{ fontFamily: FUENTE.titulo, fontSize: 28, lineHeight: 32, color: c.titulo }}>{prox.med.hora}</T>
                </View>
              ) : null}
            </View>
            {prox ? (
              <Boton
                texto="Marcar como administrado"
                icono="check"
                variante={r.falta > MINUTOS_ANTICIPO ? 'contorno' : 'primario'}
                onPress={() => acciones.dar(prox.med)}
                style={{ marginTop: 10 }}
                alto={48}
              />
            ) : null}
            {atrasada && prox ? (
              <>
                <View style={[estilos.avisado, { backgroundColor: c.alertaBg }]} accessibilityRole="text">
                  <Icono nombre="campana" color={c.titulo} tam={17} />
                  <T v="rotulo" color={c.titulo}>Se avisó a la familia a las {masMin(prox.med.hora, MINUTOS_TOLERANCIA)}</T>
                </View>
                <Boton texto="No se administró" variante="contorno" alto={48} style={{ marginTop: 6, borderColor: c.borde }} onPress={() => acciones.omitir(prox.med)} />
              </>
            ) : null}
            {!total ? <Boton texto="Agregar el primer medicamento" onPress={() => hojas.abrir(<HojaMedicamento />)} style={{ marginTop: 12 }} /> : null}
          </View>
        </Tarjeta>
      </View>

      {reponer.map((m) => (
        <View key={m.id} style={[estilos.reponer, { borderColor: c.aviso, backgroundColor: c.avisoBg }]}>
          <View style={{ flex: 1 }}>
            <T v="fuerte" color={c.titulo} style={{ fontSize: 14 }}>{m.nombre} por terminarse</T>
            <T v="suave" color={c.titulo}>{quedan(m)}</T>
          </View>
          <Boton texto="Reponer" variante="contorno" alto={44} accessibilityLabel={'Reponer ' + m.nombre} style={{ borderColor: c.aviso, paddingHorizontal: 12 }} onPress={() => hojas.abrir(<HojaMedicamento med={m} />)} />
        </View>
      ))}

      {e.cuidador !== e.usuario ? <ACargo /> : null}

      {turno ? (
        <Pressable accessibilityRole="button" accessibilityLabel={'Próximo turno: ' + turno.titulo + ', ' + largo(turno.fecha)} onPress={() => router.navigate('/agenda')} style={({ pressed }) => [estilos.margen, pressed && { opacity: 0.85 }]}>
          <Tarjeta sombra style={estilos.fila}>
            <FichaFecha {...diaMes(turno.fecha)} />
            <View style={{ flex: 1 }}>
              <T v="chico" color={c.textoSuave}>Próximo turno</T>
              <T v="fuerte" color={c.titulo}>{turno.titulo}</T>
            </View>
            <Icono nombre="avanzar" color={c.textoSuave} tam={20} grosor={2.2} />
          </Tarjeta>
        </Pressable>
      ) : null}

      {total ? (
        <Tarjeta sombra style={[estilos.margen, { paddingVertical: 8 }]}>
          <View style={estilos.cabecera}>
            <T v="seccion" accessibilityRole="header" style={{ fontSize: 18 }}>Medicamentos de hoy</T>
            <Boton texto="Ver semana" variante="texto" onPress={() => router.navigate('/medicacion')} style={{ paddingHorizontal: 6 }} />
          </View>
          {r.administradas ? (
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: verDadas }} onPress={() => setVerDadas(!verDadas)} style={estilos.dadas}>
              <View style={[estilos.nodo, { backgroundColor: c.okBg }]}><Icono nombre="check" color={c.ok} tam={18} grosor={2.2} /></View>
              <T v="fuerte" style={{ flex: 1 }}>{r.administradas} {r.administradas === 1 ? 'administrado' : 'administrados'}</T>
              <T v="fuerte" color={c.azulTexto} style={{ fontSize: 13 }}>{verDadas ? 'Ocultar' : 'Ver'}</T>
            </Pressable>
          ) : null}
          {resto.map((t, i) => {
            const k = t.estado.clave;
            const nodo = k === 'tomada' ? { bg: c.ok, fg: c.superficie }
              : k === 'atrasada' ? { bg: c.alerta, fg: c.superficie }
              : k === 'omitida' ? { bg: c.alertaBg, fg: c.alerta }
              : { bg: c.avisoBg, fg: c.aviso };
            const texto = k === 'pendiente' || k === 'atrasada' ? (k === 'atrasada' ? 'Atrasado' : 'Pendiente') + (t.med.cuando ? ' · ' + t.med.cuando : '') : t.estado.texto({ e, fecha: hoy, hoy, med: t.med });
            return (
              <Pressable key={t.med.id} accessibilityRole="button" accessibilityLabel={t.med.nombre + ' ' + t.med.dosis + ', ' + t.med.hora + '. ' + texto} onPress={() => acciones.detalle(t.med, hoy)} style={estilos.toma}>
                <View style={estilos.riel}>
                  <View style={[estilos.rielLinea, { backgroundColor: c.borde, top: i === 0 ? '50%' : 0, bottom: i === resto.length - 1 ? '50%' : 0 }]} />
                  <View style={[estilos.nodo, { backgroundColor: nodo.bg }]}>
                    <Icono nombre={ICONO_ESTADO[k]} color={nodo.fg} tam={19} grosor={2} />
                  </View>
                </View>
                <View style={{ flex: 1, paddingVertical: 10 }}>
                  <T v="fuerte" style={{ fontSize: 16 }}>{t.med.nombre} <T v="cuerpo">{t.med.dosis}</T></T>
                  <T v="suave">{texto}</T>
                </View>
                <T style={{ fontFamily: FUENTE.titulo, fontSize: 16, color: c.titulo, alignSelf: 'center' }}>{t.med.hora}</T>
              </Pressable>
            );
          })}
        </Tarjeta>
      ) : null}
    </ScrollView>
  );
}

function Anillo({ hechas, total, color }: { hechas: number; total: number; color: string }) {
  const largoArco = 2 * Math.PI * 39;
  return (
    <View style={{ width: 66, height: 66 }}>
      <Svg width={66} height={66} viewBox="0 0 92 92" style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={46} cy={46} r={39} stroke={SOBRE_HEROE.anilloFondo} strokeWidth={10} fill="none" />
        <Circle cx={46} cy={46} r={39} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={largoArco} strokeDashoffset={largoArco * (1 - hechas / Math.max(1, total))} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <T style={{ fontFamily: FUENTE.titulo, fontSize: 22, color: '#FFFFFF' }}>{total ? hechas + '/' + total : '0'}</T>
      </View>
    </View>
  );
}

function ACargo() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const tel = e.integrantes.find((i) => i.nombre === e.cuidador)?.telefono;
  return (
    <Tarjeta sombra style={[estilos.margen, { gap: 10 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={[estilos.inicial, { backgroundColor: c.celeste }]}><T v="fuerte" color={c.azulTexto} style={{ fontSize: 16 }}>{e.cuidador.charAt(0)}</T></View>
        <T v="fuerte" style={{ flex: 1 }}>{e.cuidador} está a cargo</T>
      </View>
      {tel ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Boton texto="Llamar" icono="telefono" variante="contorno" alto={46} style={{ flex: 1 }} accessibilityLabel={'Llamar a ' + e.cuidador} onPress={() => hojas.abrir(<HojaLlamar numero={tel} nombre={e.cuidador} />)} />
          <Boton texto="Mensaje" icono="mensaje" variante="contorno" alto={46} style={{ flex: 1 }} accessibilityLabel={'Enviar un mensaje a ' + e.cuidador} onPress={() => Linking.openURL('sms:' + tel.replace(/\s/g, ''))} />
        </View>
      ) : null}
    </Tarjeta>
  );
}

const estilos = StyleSheet.create({
  heroe: { paddingHorizontal: 18, paddingBottom: 52, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: 'hidden' },
  marcaAgua: { position: 'absolute', right: -82, top: 34, width: 250, height: 231, opacity: 0.07, resizeMode: 'contain' },
  filaHeroe: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toque: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  insignia: { position: 'absolute', top: 3, right: 2, minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: SOBRE_HEROE.insignia, alignItems: 'center', justifyContent: 'center' },
  sos: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  animo: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10 },
  sobre: { marginTop: -40, marginHorizontal: 16, gap: 10 },
  alerta: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 12 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  franja: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 10, paddingLeft: 16, paddingRight: 12 },
  puntito: { width: 9, height: 9, borderRadius: 5 },
  pastilla: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  horario: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, alignItems: 'center' },
  avisado: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, padding: 10, borderRadius: 12 },
  reponer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderRadius: 18 },
  margen: { marginHorizontal: 16 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, paddingVertical: 10 },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dadas: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  toma: { flexDirection: 'row', alignItems: 'stretch', gap: 12, minHeight: 62 },
  riel: { width: 34, alignItems: 'center', justifyContent: 'center' },
  rielLinea: { position: 'absolute', width: 3, left: 15.5 },
  nodo: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  inicial: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
