// 08 · Recordatorio (pantalla bloqueada): así se ve la notificación de una toma, de un atraso o de un turno.
// Se abre al tocar la notificación; las mismas acciones están en los botones de la notificación.

import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { T } from '../../componentes/base';
import { useAccionesToma } from '../../componentes/hojas';
import { Icono } from '../../componentes/Icono';
import { estadoDe } from '../../dominio/estados';
import { DIAS, MESES, fecha, masMin } from '../../dominio/fechas';
import { almacen, useEstado } from '../../estado/almacen';
import { posponer } from '../../estado/notificaciones';
import { useReloj } from '../../estado/reloj';
import { FUENTE } from '../../tema/tema';

export default function Recordatorio() {
  const e = useEstado();
  const acciones = useAccionesToma();
  const { hoy, ahora } = useReloj();
  const { top, bottom } = useSafeAreaInsets();
  const p = useLocalSearchParams<{ tipo?: string; id?: string; fecha?: string }>();
  const f = p.fecha ?? hoy;
  const med = e.meds.find((m) => m.id === p.id);
  const turno = e.eventos.find((x) => x.id === p.id);
  const esToma = (p.tipo === 'toma' || p.tipo === 'alerta') && !!med;
  const estado = med ? estadoDe(e, f, med, hoy, ahora) : null;
  const resuelta = estado?.clave === 'tomada' || estado?.clave === 'omitida';
  const d = fecha(hoy);

  const rotulo = !esToma ? 'Turno médico' : p.tipo === 'alerta' ? 'Atrasado · nadie lo marcó' : 'Es hora del medicamento';
  const titulo = esToma ? med!.nombre + ' ' + med!.dosis : turno?.titulo ?? 'Familycare';
  const datos = esToma ? [med!.hora, med!.cuando, 'Para ' + e.persona].filter(Boolean) : turno ? turno.detalle.split(' · ') : [];
  const salir = () => router.replace('/inicio');

  const marcar = () => {
    if (!med) return;
    acciones.dar(med);
    salir();
  };

  return (
    <LinearGradient colors={['#0E1824', '#20364E', '#2F5F8F']} style={[estilos.fondo, { paddingTop: top + 30, paddingBottom: bottom + 20 }]}>
      <T style={estilos.dia}>{DIAS[d.getDay()]} {d.getDate()} de {MESES[d.getMonth()]}</T>
      <T style={estilos.hora}>{ahora}</T>

      <View style={estilos.tarjeta}>
        <View style={estilos.app}>
          <Image source={require('../../../assets/simbolo.png')} style={{ width: 22, height: 20, resizeMode: 'contain' }} />
          <T v="chico" color="#D8E8F8" style={{ flex: 1 }}>Familycare</T>
          <T v="chico" color="#D8E8F8">ahora</T>
        </View>
        <T v="fuerte" color={p.tipo === 'alerta' ? '#F3C3AE' : '#CBE0F5'} style={{ marginTop: 14, fontSize: 13 }}>{rotulo}</T>
        <T style={estilos.titulo}>{titulo}</T>
        <View style={estilos.chips}>
          {datos.map((x) => <T key={x} v="chico" color="#FFFFFF" style={estilos.chip}>{x}</T>)}
        </View>

        {esToma && !resuelta ? (
          <>
            <Pressable accessibilityRole="button" onPress={marcar} style={({ pressed }) => [estilos.principal, pressed && { opacity: 0.85 }]}>
              <Icono nombre="check" color="#20364E" tam={19} grosor={2.6} />
              <T v="fuerte" color="#20364E">Marcar como administrado</T>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Pressable accessibilityRole="button" onPress={() => { posponer(med!, f, e.persona); almacen.avisar('Le recordamos a las ' + masMin(ahora, 10)); salir(); }} style={estilos.secundario}>
                <Icono nombre="reloj" color="#FFFFFF" tam={17} grosor={2.2} />
                <T v="fuerte" color="#FFFFFF" style={{ fontSize: 13 }}>Posponer 10 min</T>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => { acciones.omitir(med!); }} style={estilos.secundario}>
                <T v="fuerte" color="#FFFFFF" style={{ fontSize: 13 }}>No se administró</T>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            {resuelta ? <T v="cuerpo" color="#D8E8F8" style={{ marginTop: 12 }}>{estado!.texto({ e, fecha: f, hoy, med: med! })}</T> : null}
            <Pressable accessibilityRole="button" onPress={() => (turno ? router.replace('/agenda') : salir())} style={estilos.principal}>
              <T v="fuerte" color="#20364E">{turno ? 'Ver en la agenda' : 'Abrir Familycare'}</T>
            </Pressable>
          </>
        )}
      </View>
      <Pressable accessibilityRole="button" onPress={salir} style={{ marginTop: 'auto', alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <T v="fuerte" color="#D8E8F8">Abrir Familycare</T>
      </Pressable>
    </LinearGradient>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, paddingHorizontal: 16 },
  dia: { color: '#D8E8F8', textAlign: 'center', fontFamily: FUENTE.textoNegrita, fontSize: 16 },
  hora: { color: '#FFFFFF', textAlign: 'center', fontFamily: FUENTE.titulo, fontSize: 76, lineHeight: 84, marginBottom: 26 },
  tarjeta: { borderRadius: 26, padding: 16, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  app: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titulo: { color: '#FFFFFF', fontFamily: FUENTE.titulo, fontSize: 26, lineHeight: 31, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden', fontSize: 13 },
  principal: { minHeight: 52, marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 15, backgroundColor: '#FFFFFF' },
  secundario: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', backgroundColor: 'rgba(255,255,255,0.08)' },
});
