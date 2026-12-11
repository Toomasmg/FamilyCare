// 24 · Notificaciones: atrasos, avisos, reposiciones y turnos cercanos, y lo que registró la familia hoy.

import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { T } from '../../componentes/base';
import { Icono, type NombreIcono } from '../../componentes/Icono';
import { Seccion, Vacio, Vista } from '../../componentes/Vista';
import { notificacionesDe, type Notificacion } from '../../dominio/consultas';
import { useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { useTema } from '../../tema/tema';
import { tono } from '../../tema/tonos';

const ICONO: Record<Notificacion['tono'], NombreIcono> = { alerta: 'triangulo', aviso: 'receta', ok: 'check', info: 'aviso' };

export default function Notificaciones() {
  const e = useEstado();
  const { c } = useTema();
  const { hoy, ahora } = useReloj();
  const grupos = notificacionesDe(e, hoy, ahora);

  return (
    <Vista titulo="Notificaciones">
      {!grupos.length ? (
        <Vacio icono="campana" titulo="No hay notificaciones" texto="Aquí aparecen los atrasos, los turnos cercanos, las reposiciones y lo que registre la familia." />
      ) : grupos.map((g) => (
        <View key={g.nombre} style={{ gap: 8 }}>
          <Seccion>{g.nombre}</Seccion>
          {g.items.map((n) => {
            const k = tono(c, n.tono === 'info' ? 'programado' : n.tono);
            return (
              <Pressable key={n.id} accessibilityRole="button" accessibilityLabel={n.titulo + '. ' + n.detalle} onPress={() => router.navigate(n.ruta as never)}
                style={({ pressed }) => [estilos.fila, { backgroundColor: c.superficie, borderColor: n.tono === 'alerta' ? c.alerta : c.borde }, pressed && { backgroundColor: c.celeste }]}>
                <View style={[estilos.icono, { backgroundColor: k.bg }]}>
                  <Icono nombre={ICONO[n.tono]} color={n.tono === 'ok' ? c.ok : c.titulo} tam={20} grosor={2} acento={c.azulClaro} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="fuerte" color={c.titulo}>{n.titulo}</T>
                  <T v="suave">{n.detalle}</T>
                </View>
                <Icono nombre="avanzar" color={c.textoSuave} tam={18} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </Vista>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, borderWidth: 1 },
  icono: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
