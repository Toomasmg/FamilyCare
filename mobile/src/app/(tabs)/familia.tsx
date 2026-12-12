// 18 · Familia: quién está a cargo esta semana, los avisos entre la familia y los integrantes.

import { LinearGradient } from 'expo-linear-gradient';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Boton, T, Tarjeta } from '../../componentes/base';
import { Encabezado } from '../../componentes/Encabezado';
import { useHojas } from '../../componentes/Hoja';
import { HojaAviso, HojaCuidador, HojaInvitar, HojaLlamar, HojaVerAviso } from '../../componentes/hojas';
import { Icono } from '../../componentes/Icono';
import { MESES, fecha, lunesDe, mas } from '../../dominio/fechas';
import { useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { FUENTE, useTema } from '../../tema/tema';

export default function Familia() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const { hoy } = useReloj();

  const lunes = lunesDe(hoy);
  const domingo = mas(lunes, 6);
  const semana = 'Del lunes ' + fecha(lunes).getDate() + ' al domingo ' + fecha(domingo).getDate() + ' de ' + MESES[fecha(domingo).getMonth()];
  const telCuidador = e.integrantes.find((i) => i.nombre === e.cuidador)?.telefono;
  const sms = (tel: string) => Linking.openURL('sms:' + tel.replace(/\s/g, ''));

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Encabezado titulo="Familia" subtitulo="Equipo de cuidado" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 28, gap: 14 }}>
        <LinearGradient colors={c.heroe} start={{ x: 0.2, y: 0 }} end={{ x: 0.9, y: 1.2 }} style={estilos.aCargo}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T v="rotulo" color="#CFE0F0">A cargo del cuidado</T>
            <Pressable accessibilityRole="button" accessibilityLabel="Cambiar quién está a cargo" onPress={() => hojas.abrir(<HojaCuidador />)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6, marginVertical: -8 }}>
              <T v="fuerte" color="#FFFFFF" style={{ fontSize: 14, textDecorationLine: 'underline' }}>Cambiar</T>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 }}>
            <View style={estilos.inicialGrande}><T style={{ fontFamily: FUENTE.textoNegrita, fontSize: 22, color: '#FFFFFF' }}>{e.cuidador.charAt(0)}</T></View>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: FUENTE.titulo, fontSize: 22, lineHeight: 26, color: '#FFFFFF' }}>{e.cuidador}</T>
              <T v="suave" color="#CFE0F0" style={{ marginTop: 2 }}>{semana}</T>
            </View>
          </View>
          {e.cuidador !== e.usuario && telCuidador ? (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={'Llamar a ' + e.cuidador} onPress={() => hojas.abrir(<HojaLlamar numero={telCuidador} nombre={e.cuidador} />)} style={[estilos.mensajeHeroe, { backgroundColor: '#FFFFFF', borderWidth: 0 }]}>
                <Icono nombre="telefono" color="#20364E" tam={18} />
                <T v="fuerte" color="#20364E" style={{ fontSize: 14 }}>Llamar</T>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={'Enviar un mensaje a ' + e.cuidador} onPress={() => sms(telCuidador)} style={estilos.mensajeHeroe}>
                <Icono nombre="mensaje" color="#FFFFFF" tam={18} />
                <T v="fuerte" color="#FFFFFF" style={{ fontSize: 14 }}>Mensaje</T>
              </Pressable>
            </View>
          ) : null}
        </LinearGradient>

        <View style={estilos.cabecera}>
          <T v="seccion" accessibilityRole="header">Avisos</T>
          <Boton texto="Nuevo aviso" variante="texto" onPress={() => hojas.abrir(<HojaAviso />)} style={{ paddingHorizontal: 4, marginVertical: -10 }} />
        </View>
        {!e.avisos.length ? (
          <View style={[estilos.vacio, { borderColor: c.borde }]}><T v="cuerpo" color={c.textoSuave} style={{ textAlign: 'center', fontSize: 14 }}>Todavía no hay avisos.</T></View>
        ) : null}
        {e.avisos.map((a) => (
          <Pressable key={a.id} accessibilityRole="button" accessibilityLabel={(a.urgente ? 'Prioritario: ' : '') + a.titulo + '. ' + a.detalle.replace(/\.$/, '') + '. Editar o eliminar'} onPress={() => hojas.abrir(<HojaVerAviso aviso={a} />)}>
            <Tarjeta style={{ flexDirection: 'row', gap: 12, borderRadius: 18, paddingVertical: 12 }}>
              <View style={[estilos.marco, { backgroundColor: a.urgente ? c.alertaBg : c.celeste }]}>
                <Icono nombre={a.urgente ? 'triangulo' : 'campana'} color={c.titulo} tam={20} />
              </View>
              <View style={{ flex: 1 }}>
                {a.urgente ? <View style={[estilos.prioritario, { backgroundColor: c.alertaBg }]}><T v="chico" color={c.titulo} style={{ fontSize: 11 }}>Prioritario</T></View> : null}
                <T v="fuerte" color={c.titulo}>{a.titulo}</T>
                <T v="suave" style={{ marginTop: 2 }}>{a.detalle}</T>
                <T v="chico" color={c.azulTexto} style={{ textAlign: 'right', marginTop: 6 }}>Editar o eliminar ›</T>
              </View>
            </Tarjeta>
          </Pressable>
        ))}

        <T v="seccion" accessibilityRole="header" style={{ marginTop: 2, marginHorizontal: 4 }}>Integrantes</T>
        <Tarjeta style={{ paddingVertical: 2, borderRadius: 20 }}>
          {e.integrantes.map((m) => {
            const rol = (m.nombre === e.cuidador ? 'A cargo del cuidado' : 'Familiar') + (m.nombre === e.usuario ? ' · Su cuenta' : '') + (m.nombre === e.creador ? ' · Creó el grupo' : '');
            return (
              <View key={m.nombre} style={[estilos.integrante, { borderBottomColor: c.bordeSuave }]}>
                <View style={[estilos.inicial, { backgroundColor: c.celeste }]}><T v="fuerte" color={c.titulo}>{m.nombre.charAt(0)}</T></View>
                <View style={{ flex: 1 }}>
                  <T v="fuerte" color={c.titulo}>{m.nombre}</T>
                  <T v="suave">{rol}</T>
                </View>
                {m.telefono && m.nombre !== e.usuario ? (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Pressable accessibilityRole="button" accessibilityLabel={'Llamar a ' + m.nombre} onPress={() => hojas.abrir(<HojaLlamar numero={m.telefono!} nombre={m.nombre} />)} style={[estilos.cuadro, { borderColor: c.contorno }]}>
                      <Icono nombre="telefono" color={c.azulTexto} tam={19} />
                    </Pressable>
                    <Pressable accessibilityRole="button" accessibilityLabel={'Enviar un mensaje a ' + m.nombre} onPress={() => sms(m.telefono!)} style={[estilos.cuadro, { borderColor: c.contorno }]}>
                      <Icono nombre="mensaje" color={c.azulTexto} tam={19} />
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
          <Pressable accessibilityRole="button" onPress={() => hojas.abrir(<HojaInvitar />)} style={estilos.invitar}>
            <View style={[estilos.inicial, { borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.azul }]}><Icono nombre="mas" color={c.azulTexto} tam={18} /></View>
            <T v="fuerte" color={c.azulTexto}>Invitar a un familiar</T>
          </Pressable>
        </Tarjeta>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  aCargo: { borderRadius: 24, paddingVertical: 16, paddingHorizontal: 18 },
  inicialGrande: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  mensajeHeroe: { flex: 1, minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 13, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', backgroundColor: 'rgba(255,255,255,0.12)' },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 4, marginTop: 2 },
  vacio: { padding: 18, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 16 },
  marco: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  prioritario: { alignSelf: 'flex-start', marginBottom: 4, paddingHorizontal: 9, paddingVertical: 1, borderRadius: 999 },
  integrante: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderBottomWidth: 1 },
  inicial: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cuadro: { width: 44, height: 44, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  invitar: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54 },
});
