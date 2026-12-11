// 02 · Inicio de sesión. Mientras no esté el servidor, cualquier correo válido entra al grupo de ejemplo.

import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, T } from '../componentes/base';
import { Campo } from '../componentes/Campo';
import { Icono } from '../componentes/Icono';
import { almacen } from '../estado/almacen';
import { useTema } from '../tema/tema';

const esCorreo = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

export default function Ingreso() {
  const { c } = useTema();
  const arriba = useSafeAreaInsets().top;
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [intento, setIntento] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const errores = {
    correo: !correo.trim() ? 'Este campo es obligatorio.' : esCorreo(correo) ? '' : 'Ingrese un correo válido, por ejemplo nombre@correo.com.',
    clave: clave ? '' : 'Este campo es obligatorio.',
  };

  const entrar = async () => {
    setError('');
    if (errores.correo || errores.clave) return setIntento(true);
    setEnviando(true);
    try {
      await almacen.ingresar(correo.trim(), clave);
      router.replace('/inicio');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  const proximamente = (que: string) => almacen.avisar(que + ' llega con el servidor de la próxima etapa.');

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.fondo }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <LinearGradient colors={c.heroe} start={{ x: 0.2, y: 0 }} end={{ x: 0.9, y: 1.2 }} style={[estilos.heroe, { paddingTop: arriba + 24 }]}>
          <Image source={require('../../assets/simbolo.png')} style={estilos.marcaAgua} tintColor="#FFFFFF" accessibilityElementsHidden importantForAccessibility="no" />
          <Image source={require('../../assets/simbolo.png')} style={estilos.simbolo} accessibilityLabel="Familycare" />
          <Image source={require('../../assets/nombre-oscuro.png')} style={estilos.nombre} accessibilityElementsHidden importantForAccessibility="no" />
        </LinearGradient>

        <View style={[estilos.panel, { backgroundColor: c.fondo }]}>
          <T v="titulo" accessibilityRole="header" style={{ fontSize: 27, lineHeight: 32, marginBottom: 4 }}>Le damos la bienvenida</T>
          <Campo rotulo="Correo electrónico" icono="correo" valor={correo} onCambio={setCorreo} placeholder="nombre@correo.com"
            keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" error={errores.correo} mostrarError={intento} />
          <Campo rotulo="Contraseña" icono="candado" valor={clave} onCambio={setClave} placeholder="Su contraseña" clave
            autoComplete="password" textContentType="password" error={errores.clave} mostrarError={intento} onSubmitEditing={entrar} />
          <Boton texto="¿Olvidó su contraseña?" variante="texto" onPress={() => proximamente('Recuperar la contraseña')} style={{ alignSelf: 'flex-end', marginTop: -8, paddingHorizontal: 4 }} />
          {error ? <T v="fuerte" accessibilityRole="alert" color={c.titulo} style={[estilos.error, { backgroundColor: c.alertaBg }]}>{error}</T> : null}
          <Boton texto={enviando ? 'Ingresando…' : 'Iniciar sesión'} onPress={entrar} disabled={enviando} alto={54} />
          <View style={estilos.separador} accessibilityElementsHidden importantForAccessibility="no">
            <View style={[estilos.linea, { backgroundColor: c.borde }]} />
            <T v="suave">¿Es su primera vez?</T>
            <View style={[estilos.linea, { backgroundColor: c.borde }]} />
          </View>
          <Boton texto="Crear cuenta" variante="contorno" onPress={() => proximamente('Crear una cuenta')} />
          <Boton texto="Ver la app de ejemplo" variante="texto" onPress={() => { almacen.verEjemplo(); router.replace('/inicio'); }} style={{ alignSelf: 'center' }} />
          <View style={estilos.privacidad}>
            <Icono nombre="candado" color={c.textoSuave} tam={14} grosor={2} />
            <T v="suave">Sus datos solo los ve su grupo familiar.</T>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  heroe: { height: 256, paddingHorizontal: 26, overflow: 'hidden' },
  marcaAgua: { position: 'absolute', right: -90, top: -14, width: 290, height: 268, opacity: 0.07, resizeMode: 'contain' },
  simbolo: { width: 64, height: 59, resizeMode: 'contain' },
  nombre: { width: 170, height: 45, marginTop: 10, resizeMode: 'contain' },
  panel: { flex: 1, marginTop: -28, paddingHorizontal: 26, paddingTop: 26, paddingBottom: 18, gap: 12, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  error: { padding: 12, borderRadius: 12, fontSize: 14 },
  separador: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  linea: { flex: 1, height: 1 },
  privacidad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 'auto', paddingTop: 12 },
});
