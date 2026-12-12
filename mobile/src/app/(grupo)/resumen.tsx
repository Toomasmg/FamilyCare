// 23 · Resumen médico: lo que el médico necesita, listo para copiar o mandar antes de una consulta.

import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { Boton, T, Tarjeta } from '../../componentes/base';
import { Vista } from '../../componentes/Vista';
import { condicionesDe, diaMes, historialDe, personaEdad, resumenMedico, textoSigno } from '../../dominio/consultas';
import { useEstado } from '../../estado/almacen';
import { useReloj } from '../../estado/reloj';
import { useTema } from '../../tema/tema';

export default function Resumen() {
  const e = useEstado();
  const { c } = useTema();
  const { hoy, ahora } = useReloj();
  const [copiado, setCopiado] = useState<'' | 'ok' | 'fallo'>('');
  const f = e.ficha;
  const h = historialDe(e, hoy, ahora);
  const texto = resumenMedico(e, hoy, ahora);
  const meds = e.meds.filter((m) => !m.solo).sort((a, b) => a.hora.localeCompare(b.hora));
  const bloques: { titulo: string; filas: [string, string][] }[] = [
    { titulo: 'Medicación', filas: meds.length ? meds.map((m) => [m.nombre + ' ' + m.dosis, m.hora + (m.cuando ? ' · ' + m.cuando : '')]) : [['Sin medicamentos cargados', '']] },
    { titulo: 'Cumplimiento', filas: h.cumplimiento === null ? [['Sin datos todavía', '']] : [[h.periodo, h.cumplimiento + ' % (' + h.administradas + ' de ' + h.total + ')'], ['Días completos', h.diasCompletos + ' de ' + h.diasConMeds]] },
    { titulo: 'Últimas mediciones', filas: e.signos.length ? e.signos.slice(0, 3).map((s) => { const dm = diaMes(s.fecha); return [dm.dia + ' ' + dm.mes + ', ' + s.hora, textoSigno(s)]; }) : [['Sin mediciones', '']] },
  ];

  const copiar = async () => {
    try {
      await Clipboard.setStringAsync(texto);
      setCopiado('ok');
    } catch {
      setCopiado('fallo');
    }
  };

  return (
    <Vista titulo="Resumen médico">
      <Tarjeta style={{ gap: 2 }}>
        <T v="subtitulo" style={{ fontSize: 18 }}>{personaEdad(e)}</T>
        <T v="suave">{[f.sangre && 'Grupo ' + f.sangre, f.obra && 'Obra social ' + f.obra].filter(Boolean).join(' · ') || 'Ficha sin completar'}</T>
        <T v="fuerte" color={c.titulo} style={[estilos.alergia, { backgroundColor: f.alergias ? c.alertaBg : c.bordeSuave }]}>Alergia: {f.alergias || 'ninguna cargada'}</T>
        {condicionesDe(e).length ? <T v="cuerpo" style={{ marginTop: 6, fontSize: 14 }}>{condicionesDe(e).join(' · ')}</T> : null}
      </Tarjeta>
      {bloques.map((b) => (
        <Tarjeta key={b.titulo} style={{ paddingVertical: 12 }}>
          <T v="seccion" style={{ fontSize: 15, marginBottom: 4 }}>{b.titulo}</T>
          {b.filas.map(([a, x], i) => (
            <View key={i} style={[estilos.fila, { borderTopColor: c.bordeSuave }]}>
              <T v="fuerte" color={c.titulo} style={{ fontSize: 13 }}>{a}</T>
              {x ? <T v="suave" style={{ textAlign: 'right', marginLeft: 'auto' }}>{x}</T> : null}
            </View>
          ))}
        </Tarjeta>
      ))}
      {copiado === 'fallo' ? <T v="fuerte" accessibilityRole="alert" color={c.titulo} style={[estilos.alergia, { backgroundColor: c.alertaBg }]}>No se pudo copiar. Use «Enviar al médico».</T> : null}
      <Boton texto={copiado === 'ok' ? 'Resumen copiado' : 'Copiar resumen'} icono={copiado === 'ok' ? 'check' : 'copiar'} onPress={copiar} />
      <Boton texto="Enviar al médico" icono="compartir" variante="contorno" onPress={() => Share.share({ message: texto, title: 'Resumen de ' + e.persona })} />
    </Vista>
  );
}

const estilos = StyleSheet.create({
  alergia: { alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: 'hidden', fontSize: 14 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12, rowGap: 2, paddingVertical: 6, borderTopWidth: 1 },
});
