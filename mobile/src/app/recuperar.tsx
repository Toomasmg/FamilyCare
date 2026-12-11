// 04 · Recuperar contraseña: pide el correo y explica los tres pasos del enlace.

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Boton, T } from '../componentes/base';
import { Campo } from '../componentes/Campo';
import { Caja, PantallaCuenta } from '../componentes/PantallaCuenta';
import { almacen } from '../estado/almacen';
import { useTema } from '../tema/tema';

const esCorreo = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

const PASOS: [string, string][] = [
  ['Abra el correo', 'Puede tardar unos minutos en llegar.'],
  ['Toque el enlace', 'Si no lo ve, revise el correo no deseado.'],
  ['Cree su contraseña nueva', 'Con 8 caracteres como mínimo.'],
];

export default function Recuperar() {
  const { c } = useTema();
  const inicial = useLocalSearchParams<{ correo?: string }>().correo ?? '';
  const [correo, setCorreo] = useState(inicial);
  const [intento, setIntento] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const mal = !correo.trim() ? 'Este campo es obligatorio.' : esCorreo(correo) ? '' : 'Ingrese un correo válido, por ejemplo nombre@correo.com.';

  const enviar = async () => {
    setError('');
    if (mal) return setIntento(true);
    setEnviando(true);
    try {
      await almacen.recuperar(correo.trim());
      setEnviado(true);
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <PantallaCuenta titulo="Recuperar contraseña" detalle="Le enviaremos un enlace">
      <T v="cuerpo" color={c.textoSuave}>Ingrese el correo de su cuenta para crear una contraseña nueva.</T>
      <Campo rotulo="Correo electrónico" icono="correo" valor={correo} onCambio={(v) => { setCorreo(v); setEnviado(false); }} placeholder="nombre@correo.com"
        keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" error={mal} mostrarError={intento} onSubmitEditing={enviar} />
      {error ? <Caja texto={error} /> : null}
      {enviado ? (
        <>
          <Caja tono="ok" texto="Listo. Revise su correo: el enlace vence en 30 minutos." />
          <Boton texto="Abrir el enlace (ejemplo)" variante="contorno" onPress={() => router.push('/clave')} />
        </>
      ) : null}
      <Boton texto={enviando ? 'Enviando…' : enviado ? 'Reenviar el enlace' : 'Enviar enlace'} onPress={enviar} disabled={enviando} alto={54} variante={enviado ? 'contorno' : 'primario'} />
      <View style={{ gap: 12, marginTop: 6 }}>
        {PASOS.map(([t, sub], i) => (
          <View key={t} style={estilos.paso}>
            <View style={[estilos.numero, { backgroundColor: c.celeste }]}><T v="fuerte" color={c.azulTexto}>{i + 1}</T></View>
            <View style={{ flex: 1 }}>
              <T v="fuerte" color={c.titulo}>{t}</T>
              <T v="suave">{sub}</T>
            </View>
          </View>
        ))}
      </View>
      <Boton texto="Volver a iniciar sesión" variante="texto" onPress={() => router.dismissTo('/ingreso')} style={{ marginTop: 'auto' }} />
    </PantallaCuenta>
  );
}

const estilos = StyleSheet.create({
  paso: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  numero: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
