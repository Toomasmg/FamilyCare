// 19 · Ficha médica: datos de la persona, alergias, condiciones, medicación actual y contactos.

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Boton, Chip, FilaAccion, T, Tarjeta } from '../../componentes/base';
import { useHojas } from '../../componentes/Hoja';
import { HojaFicha, HojaLlamar } from '../../componentes/hojas';
import { Icono } from '../../componentes/Icono';
import { Seccion, Vista } from '../../componentes/Vista';
import { condicionesDe } from '../../dominio/consultas';
import { useEstado } from '../../estado/almacen';
import { FUENTE, useTema } from '../../tema/tema';

/** «Dra. Paula Ríos · 261 555 0101» → nombre y teléfono por separado. */
const separar = (s: string) => {
  const m = s.match(/^(.*?)[\s·,-]*((?:\+?\d[\d\s-]{5,}\d))\s*$/);
  return m ? { nombre: m[1].trim(), tel: m[2].trim() } : { nombre: s, tel: '' };
};

export default function FichaMedica() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const f = e.ficha;
  const medico = separar(f.medico);
  const vacia = !Object.values(f).some(Boolean);
  // [rótulo visible, rótulo para el lector de pantalla, valor]
  const datos: [string, string, string][] = [['Edad', 'Edad', f.edad ? f.edad + ' años' : '—'], ['Sangre', 'Grupo sanguíneo', f.sangre || '—'], ['Obra social', 'Obra social', f.obra || '—']];
  const contactos = [
    { rotulo: 'Médico de cabecera', valor: medico.nombre || 'Sin cargar', tel: medico.tel },
    { rotulo: 'Contacto de emergencia', valor: f.contacto || 'Sin cargar', tel: f.contactoTel },
  ];
  const meds = e.meds.filter((m) => !m.solo).sort((a, b) => a.hora.localeCompare(b.hora));

  return (
    <Vista titulo="Ficha médica" accion={<Boton texto="SOS" variante="contorno" alto={40} tamTexto={13} accessibilityLabel="Emergencia" colorTexto={c.sosTexto} onPress={() => router.push('/emergencia')} style={{ borderColor: c.sos, backgroundColor: c.sos, paddingHorizontal: 12 }} />}>
      <Tarjeta style={estilos.persona}>
        <View style={[estilos.inicial, { backgroundColor: c.celeste }]}>
          <T style={{ fontFamily: FUENTE.titulo, fontSize: 26, color: c.azulTexto }}>{e.persona.charAt(0)}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="subtitulo">{e.persona}</T>
          <T v="suave">{vacia ? 'Ficha sin completar' : 'Integrantes: ' + e.integrantes.map((i) => i.nombre).join(', ')}</T>
        </View>
        <Boton texto={vacia ? 'Completar' : 'Editar'} icono="editar" variante="contorno" alto={44} onPress={() => hojas.abrir(<HojaFicha />)} style={{ paddingHorizontal: 12 }} />
      </Tarjeta>

      <View style={estilos.datos}>
        {datos.map(([r, largo, v]) => (
          <View key={r} style={[estilos.dato, { backgroundColor: c.superficie, borderColor: c.borde }]} accessible accessibilityLabel={largo + ': ' + v}>
            <T v="chico" color={c.textoSuave}>{r}</T>
            <T v="fuerte" color={c.titulo} style={{ fontSize: 16, marginTop: 2 }}>{v}</T>
          </View>
        ))}
      </View>

      <View style={[estilos.alergia, f.alergias ? { backgroundColor: c.alertaBg, borderColor: c.alerta } : { backgroundColor: c.superficie, borderColor: c.borde }]}>
        <Icono nombre="triangulo" color={c.titulo} tam={24} grosor={2} />
        <View style={{ flex: 1 }}>
          <T v="chico" color={c.titulo}>Alergias</T>
          <T v="fuerte" color={c.titulo} style={{ fontSize: 16 }}>{f.alergias || 'Ninguna cargada'}</T>
        </View>
      </View>

      <Tarjeta>
        <T v="rotulo" color={c.titulo}>Condiciones</T>
        <View style={estilos.chips}>
          {condicionesDe(e).length ? condicionesDe(e).map((k) => <Chip key={k} texto={k} fondo={c.celeste} color={c.titulo} />) : <T v="suave">Sin cargar</T>}
        </View>
      </Tarjeta>

      <FilaAccion icono="ficha" titulo="Resumen para el médico" sub="Para copiar o mandar antes de una consulta" onPress={() => router.push('/resumen')} />
      <FilaAccion icono="signos" titulo="Signos vitales" sub="Presión, glucemia y temperatura" onPress={() => router.push('/signos')} />

      <Seccion accion={<Boton texto="Ver horarios" variante="texto" onPress={() => router.navigate('/medicacion')} style={{ paddingHorizontal: 6 }} />}>Medicación actual</Seccion>
      <Tarjeta style={{ paddingVertical: 4 }}>
        {meds.length ? meds.map((m, i) => (
          <View key={m.id} style={[estilos.med, i > 0 && { borderTopWidth: 1, borderTopColor: c.bordeSuave }]}>
            <T v="fuerte" color={c.titulo} style={{ flex: 1 }}>{m.nombre}</T>
            <T v="suave">{m.dosis} · {m.hora}</T>
          </View>
        )) : <T v="suave" style={{ paddingVertical: 12 }}>Sin medicamentos cargados.</T>}
      </Tarjeta>

      <Seccion>Contactos</Seccion>
      {contactos.map((d) => (
        <Tarjeta key={d.rotulo} style={estilos.contacto}>
          <View style={{ flex: 1 }}>
            <T v="chico" color={c.textoSuave}>{d.rotulo}</T>
            <T v="fuerte" color={c.titulo}>{d.valor}</T>
            {d.tel ? <T v="suave">{d.tel}</T> : null}
          </View>
          {d.tel ? <Boton texto="Llamar" icono="telefono" variante="contorno" alto={44} accessibilityLabel={'Llamar a ' + d.valor} onPress={() => hojas.abrir(<HojaLlamar numero={d.tel} nombre={d.valor} />)} style={{ paddingHorizontal: 12 }} /> : null}
        </Tarjeta>
      ))}
    </Vista>
  );
}

const estilos = StyleSheet.create({
  persona: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  inicial: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  datos: { flexDirection: 'row', gap: 8 },
  dato: { flex: 1, borderWidth: 1, borderRadius: 16, padding: 10 },
  alergia: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  med: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  contacto: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
