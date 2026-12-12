// 20 · Emergencia: llamar al 107 o al 911 con un toque, avisar a la familia y lo que hay que decirle al médico.

import { StyleSheet, View } from 'react-native';
import { Boton, T, Tarjeta } from '../../componentes/base';
import { useHojas } from '../../componentes/Hoja';
import { HojaAviso, HojaLlamar, HojaNumeros } from '../../componentes/hojas';
import { Seccion, Vista } from '../../componentes/Vista';
import { condicionesDe, personaEdad } from '../../dominio/consultas';
import { useEstado } from '../../estado/almacen';
import { FUENTE, useTema } from '../../tema/tema';

export default function Emergencia() {
  const e = useEstado();
  const { c } = useTema();
  const hojas = useHojas();
  const u = e.urgencias;
  const f = e.ficha;
  const llamar = (numero: string, nombre: string) => hojas.abrir(<HojaLlamar numero={numero} nombre={nombre + ' (' + numero + ')'} />);
  const familia = e.integrantes.filter((i) => i.telefono && i.nombre !== e.usuario);
  const meds = e.meds.filter((m) => !m.solo).sort((a, b) => a.hora.localeCompare(b.hora));

  return (
    <Vista titulo="Emergencia" accionAbajo={<Boton texto="Editar números" variante="texto" tamTexto={14} onPress={() => hojas.abrir(<HojaNumeros />)} style={{ paddingHorizontal: 6 }} />}>
      <View style={[estilos.principal, { backgroundColor: c.sos }]}>
        <T v="fuerte" color={c.sosTexto}>{u.num1Nombre}</T>
        <T style={{ fontFamily: FUENTE.titulo, fontSize: u.num1.length > 8 ? 26 : u.num1.length > 4 ? 34 : 52, color: c.sosTexto, lineHeight: 60 }}>{u.num1}</T>
        <Boton texto={'Llamar al ' + u.num1} icono="telefono" onPress={() => llamar(u.num1, u.num1Nombre)} alto={54} colorTexto={c.sos} style={{ alignSelf: 'stretch', backgroundColor: c.sosTexto, borderColor: c.sosTexto }} />
      </View>

      <Tarjeta style={estilos.fila}>
        <View style={{ flex: 1 }}>
          <T v="suave">{u.num2Nombre}</T>
          <T style={{ fontFamily: FUENTE.titulo, fontSize: 26, color: c.titulo }}>{u.num2}</T>
        </View>
        <Boton texto="Llamar" icono="telefono" variante="contorno" alto={46} accessibilityLabel={'Llamar al ' + u.num2} onPress={() => llamar(u.num2, u.num2Nombre)} style={{ paddingHorizontal: 14 }} />
      </Tarjeta>

      {familia.length ? <Seccion>Familia</Seccion> : null}
      {familia.map((m) => (
        <Tarjeta key={m.nombre} style={estilos.fila}>
          <View style={{ flex: 1 }}>
            <T v="fuerte" color={c.titulo}>{m.nombre}</T>
            <T v="suave">{m.nombre === e.cuidador ? 'A cargo esta semana' : 'Integrante'} · {m.telefono}</T>
          </View>
          <Boton texto="Llamar" icono="telefono" variante="contorno" alto={46} accessibilityLabel={'Llamar a ' + m.nombre} onPress={() => hojas.abrir(<HojaLlamar numero={m.telefono!} nombre={m.nombre} />)} style={{ paddingHorizontal: 14 }} />
        </Tarjeta>
      ))}
      <Boton texto="Avisar a toda la familia" icono="aviso" variante="contorno" onPress={() => hojas.abrir(<HojaAviso prioritario />)} />

      <Seccion>Para informar al médico</Seccion>
      <Tarjeta style={{ gap: 6 }}>
        <T v="subtitulo" style={{ fontSize: 17 }}>{personaEdad(e)}</T>
        {f.sangre ? <T v="fuerte" color={c.titulo}>Grupo {f.sangre}</T> : null}
        <T v="fuerte" color={c.titulo} style={[estilos.alergia, { backgroundColor: f.alergias ? c.alertaBg : c.bordeSuave }]}>Alergia: {f.alergias || 'ninguna cargada'}</T>
        {condicionesDe(e).length ? <T v="cuerpo">{condicionesDe(e).join(' · ')}</T> : null}
        <T v="suave" style={{ marginTop: 2 }}>{meds.length ? 'Toma: ' + meds.map((m) => m.nombre + ' ' + m.dosis).join(', ') + '.' : 'Sin medicamentos cargados.'}</T>
      </Tarjeta>
    </Vista>
  );
}

const estilos = StyleSheet.create({
  principal: { borderRadius: 24, padding: 18, alignItems: 'center', gap: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  alergia: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: 'hidden' },
});
