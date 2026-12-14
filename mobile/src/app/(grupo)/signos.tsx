// 22 · Signos vitales: los últimos valores de presión, glucemia y temperatura y las mediciones anteriores.

import { Pressable, StyleSheet, View } from 'react-native';
import { Boton, FichaFecha, T } from '../../componentes/base';
import { useHojas } from '../../componentes/Hoja';
import { HojaSigno, HojaVerSigno } from '../../componentes/hojas';
import { Seccion, Vacio, Vista } from '../../componentes/Vista';
import { diaMes, textoSigno, ultimosSignos } from '../../dominio/consultas';
import { diasEntre } from '../../dominio/fechas';
import { useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { FUENTE, useTema } from '../../tema/tema';

export default function Signos() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const { hoy } = useReloj();
  const cuando = (fh: string | null) => {
    if (!fh) return 'Sin medir';
    const [f, h] = fh.split(' ');
    const n = diasEntre(f, hoy);
    return (n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : 'Hace ' + n + ' días') + ', ' + h;
  };

  return (
    <Vista titulo="Signos vitales">
      <View style={estilos.tiles}>
        {ultimosSignos(e).map((u) => (
          <View key={u.clave} style={[estilos.tile, { backgroundColor: c.superficie, borderColor: c.borde }]} accessible accessibilityLabel={u.rotulo + ': ' + u.valor + ' ' + u.unidad + '. ' + cuando(u.cuando)}>
            <T v="chico" color={c.textoSuave} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{u.rotulo}</T>
            <T style={{ fontFamily: FUENTE.titulo, fontSize: 22, color: c.titulo, marginTop: 2 }} adjustsFontSizeToFit numberOfLines={1}>{u.valor}</T>
            <T v="chico" color={c.textoSuave}>{u.unidad}</T>
            <T v="suave" style={{ fontSize: 12, marginTop: 4 }}>{cuando(u.cuando)}</T>
          </View>
        ))}
      </View>
      <Boton texto="Registrar medición" icono="mas" onPress={() => hojas.abrir(<HojaSigno />)} />

      {!e.signos.length ? (
        <Vacio icono="signos" titulo="Todavía no hay mediciones" texto="Registre la presión, la glucemia o la temperatura para que la familia pueda consultarlas." />
      ) : (
        <>
          <Seccion>Mediciones anteriores</Seccion>
          {e.signos.map((s) => {
            const dm = diaMes(s.fecha);
            return (
              <Pressable key={s.id} accessibilityRole="button" accessibilityLabel={dm.dia + ' ' + dm.mes + ', ' + s.hora + '. ' + textoSigno(s) + '. Registró ' + s.quien}
                onPress={() => hojas.abrir(<HojaVerSigno s={s} />)}
                style={({ pressed }) => [estilos.fila, { backgroundColor: c.superficie, borderColor: c.borde }, pressed && { backgroundColor: c.celeste }]}>
                <FichaFecha dia={dm.dia} mes={dm.mes} />
                <View style={{ flex: 1 }}>
                  <T v="fuerte" color={c.titulo}>{textoSigno(s)}</T>
                  <T v="suave">{s.hora} · {s.quien}</T>
                </View>
              </Pressable>
            );
          })}
        </>
      )}
    </Vista>
  );
}

const estilos = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, borderWidth: 1, borderRadius: 18, padding: 10 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, borderWidth: 1 },
});
