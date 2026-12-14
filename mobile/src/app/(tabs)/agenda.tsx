// 16 · Agenda: el próximo turno destacado arriba y debajo los demás turnos y visitas,
// primero los que vienen y después los anteriores.

import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Boton, T, Tarjeta } from '../../componentes/base';
import { Encabezado } from '../../componentes/Encabezado';
import { useHojas } from '../../componentes/Hoja';
import { HojaEvento, HojaVerEvento } from '../../componentes/hojas';
import { Icono } from '../../componentes/Icono';
import { cuantoFalta, diaMes, eventosOrdenados } from '../../dominio/consultas';
import { largo } from '../../dominio/fechas';
import type { Evento } from '../../dominio/tipos';
import { useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { SOBRE_HEROE } from '../../tema/colores';
import { FUENTE, useTema } from '../../tema/tema';

type Filtro = 'todo' | Evento['tipo'];
const FILTROS: [Filtro, string][] = [['todo', 'Todo'], ['Turno', 'Turnos'], ['Visita', 'Visitas']];

export default function Agenda() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const { hoy } = useReloj();
  const [filtro, setFiltro] = useState<Filtro>('todo');

  const eventos = eventosOrdenados(e, hoy, filtro);
  const destacado = eventos.find((x) => x.tipo === 'Turno' && x.fecha >= hoy) ?? null;
  const lista = eventos.filter((x) => x !== destacado);
  const partes = destacado ? destacado.detalle.split(' · ') : [];
  const vacio = {
    todo: ['Sin turnos ni visitas', 'Agende el próximo turno médico o registre cómo encontró a ' + e.persona + '.'],
    Turno: ['Sin turnos agendados', 'Los turnos médicos que agende aparecen acá, ordenados por fecha.'],
    Visita: ['Sin visitas registradas', 'Después de cada visita, registre cómo encontró a ' + e.persona + '.'],
  }[filtro];

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Encabezado titulo="Agenda" subtitulo="Turnos y visitas" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 28, gap: 14 }}>
        <View style={[estilos.filtros, { backgroundColor: c.celeste }]} accessibilityRole="tablist">
          {FILTROS.map(([id, nombre]) => {
            const sel = filtro === id;
            return (
              <Pressable key={id} accessibilityRole="tab" aria-selected={sel} onPress={() => setFiltro(id)} style={[estilos.filtro, sel && { backgroundColor: c.superficie }]}>
                <T v="fuerte" color={sel ? c.titulo : c.texto} style={{ fontSize: 14 }}>{nombre}</T>
              </Pressable>
            );
          })}
        </View>

        {destacado ? (
          <Pressable accessibilityRole="button" accessibilityLabel={'Próximo turno: ' + destacado.titulo + ', ' + largo(destacado.fecha) + ', ' + destacado.detalle + '. Editar o eliminar'} onPress={() => hojas.abrir(<HojaVerEvento ev={destacado} />)}>
            <LinearGradient colors={c.heroe} start={{ x: 0.2, y: 0 }} end={{ x: 0.9, y: 1.2 }} style={estilos.destacado}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <T v="rotulo" color="#CFE0F0">Próximo turno</T>
                <View style={[estilos.cuando, { backgroundColor: SOBRE_HEROE.insignia }]}>
                  <T v="chico" color={SOBRE_HEROE.insigniaTexto}>{cuantoFalta(hoy, destacado.fecha)}</T>
                </View>
              </View>
              <T style={{ fontFamily: FUENTE.titulo, fontSize: 20, lineHeight: 25, color: '#FFFFFF', marginTop: 10 }}>{destacado.titulo}</T>
              <T v="cuerpo" color="#CFE0F0" style={{ fontSize: 14, marginTop: 3 }}>{largo(destacado.fecha)}</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <View style={estilos.dato}><Icono nombre="reloj" color="#FFFFFF" tam={16} grosor={2} /><T v="fuerte" color="#FFFFFF" style={{ fontSize: 14 }}>{partes[0]}</T></View>
                {partes.length > 1 ? (
                  <View style={estilos.dato}>
                    <Icono nombre={/^Acompa/.test(partes[1]) ? 'persona' : 'lugar'} color="#FFFFFF" tam={16} grosor={2} />
                    <T v="cuerpo" color="#FFFFFF" style={{ fontSize: 14, flexShrink: 1 }}>{partes.slice(1).join(' · ')}</T>
                  </View>
                ) : null}
              </View>
              <T v="chico" color="#CFE0F0" style={{ textAlign: 'right', marginTop: 10 }}>Editar o eliminar ›</T>
            </LinearGradient>
          </Pressable>
        ) : null}

        <View>
          {lista.map((x, i) => {
            const anterior = x.fecha < hoy;
            const grupo = i === 0 || anterior !== lista[i - 1].fecha < hoy ? (anterior ? 'Anteriores' : destacado ? 'Más adelante' : 'Próximos') : '';
            const { dia, mes } = diaMes(x.fecha);
            return (
              <View key={x.id}>
                {grupo ? <T v="rotulo" accessibilityRole="header" color={c.textoSuave} style={{ marginLeft: 58, marginBottom: 8, marginTop: 2 }}>{grupo}</T> : null}
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ width: 44, paddingTop: 10, alignItems: 'flex-end' }}>
                    <T style={{ fontFamily: FUENTE.titulo, fontSize: 18, lineHeight: 22, color: c.titulo }}>{dia}</T>
                    <T v="chico" color={c.textoSuave}>{mes}</T>
                  </View>
                  <View style={{ width: 26, alignItems: 'center' }}>
                    <View style={[estilos.rielLinea, { backgroundColor: c.borde }]} />
                    <View style={[estilos.nodo, anterior ? { backgroundColor: c.plata } : { backgroundColor: c.superficie, borderWidth: 3, borderColor: c.azulClaro }]} />
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={(x.tipo === 'Turno' ? 'Turno médico: ' : 'Visita: ') + x.titulo + ', ' + largo(x.fecha) + '. ' + x.detalle.replace(/\.$/, '') + '. Editar o eliminar'} onPress={() => hojas.abrir(<HojaVerEvento ev={x} />)} style={{ flex: 1 }}>
                    <Tarjeta style={{ marginBottom: 10, borderRadius: 16, paddingVertical: 10 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Icono nombre={x.tipo === 'Turno' ? 'turno' : 'visita'} color={c.azulTexto} tam={15} grosor={2} />
                        <T v="chico" color={c.azulTexto}>{x.tipo === 'Turno' ? 'Turno médico' : 'Visita'}</T>
                      </View>
                      <T v="fuerte" color={c.titulo} style={{ fontSize: 16, marginTop: 3 }}>{x.titulo}</T>
                      <T v="suave" style={{ marginTop: 2 }}>{x.detalle}</T>
                      <T v="chico" color={c.textoSuave} style={{ textAlign: 'right', marginTop: 6 }}>Editar o eliminar ›</T>
                    </Tarjeta>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        {!eventos.length ? (
          <Tarjeta style={{ alignItems: 'center', paddingVertical: 26, paddingHorizontal: 20 }}>
            <View style={[estilos.vacioIcono, { backgroundColor: c.celeste }]}><Icono nombre="navAgenda" color={c.titulo} tam={30} /></View>
            <T v="subtitulo" style={{ marginTop: 14, marginBottom: 4 }}>{vacio[0]}</T>
            <T v="cuerpo" color={c.textoSuave} style={{ textAlign: 'center', fontSize: 14 }}>{vacio[1]}</T>
          </Tarjeta>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Boton texto="Nuevo turno" icono="mas" variante="contorno" alto={48} unaLinea tamTexto={14} style={{ flex: 1 }} onPress={() => hojas.abrir(<HojaEvento tipo="Turno" />)} />
          <Boton texto="Nueva visita" icono="mas" variante="contorno" alto={48} unaLinea tamTexto={14} style={{ flex: 1 }} onPress={() => hojas.abrir(<HojaEvento tipo="Visita" />)} />
        </View>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 16 },
  filtro: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  destacado: { padding: 16, paddingHorizontal: 18, borderRadius: 24 },
  cuando: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  dato: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', maxWidth: '100%' },
  rielLinea: { position: 'absolute', top: 0, bottom: 0, width: 2 },
  nodo: { marginTop: 14, width: 14, height: 14, borderRadius: 7 },
  vacioIcono: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
