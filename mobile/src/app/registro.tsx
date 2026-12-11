// 03 · Crear cuenta y grupo familiar (Sus datos → Grupo familiar → código para invitar).

import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { Boton, T } from '../componentes/base';
import { Campo } from '../componentes/Campo';
import { Icono, type NombreIcono } from '../componentes/Icono';
import { Caja, PantallaCuenta } from '../componentes/PantallaCuenta';
import { almacen } from '../estado/almacen';
import { FUENTE, useTema } from '../tema/tema';

const esCorreo = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
const OBLIGATORIO = 'Este campo es obligatorio.';

export default function Registro() {
  const { c } = useTema();
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [d, setD] = useState({ nombre: '', correo: '', clave: '', persona: '', codigo: '' });
  const [acepta, setAcepta] = useState(false);
  const [union, setUnion] = useState(false);
  const [intento, setIntento] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [copiado, setCopiado] = useState<'' | 'ok' | 'fallo'>('');
  const cambiar = (k: keyof typeof d) => (v: string) => setD({ ...d, [k]: v });

  const e1 = {
    nombre: d.nombre.trim() ? '' : OBLIGATORIO,
    correo: !d.correo.trim() ? OBLIGATORIO : esCorreo(d.correo) ? '' : 'Ingrese un correo válido, por ejemplo nombre@correo.com.',
    clave: d.clave.length >= 8 ? '' : 'Use al menos 8 caracteres.',
  };
  const e2 = union
    ? { codigo: /^[A-Za-zÁÉÍÓÚÑáéíóúñ]+-\d{4}$/.test(d.codigo.trim()) ? '' : 'Escriba el código completo, por ejemplo MARTA-4821.' }
    : { persona: d.persona.trim() ? '' : OBLIGATORIO };

  const continuar = async () => {
    setError('');
    if (paso === 1) {
      if (e1.nombre || e1.correo || e1.clave || !acepta) return setIntento(true);
      setIntento(false);
      return setPaso(2);
    }
    if (paso === 3) return router.replace('/inicio');
    if (Object.values(e2).some(Boolean)) return setIntento(true);
    setEnviando(true);
    try {
      const alta = { nombre: d.nombre.trim(), correo: d.correo.trim(), clave: d.clave, ...(union ? { codigo: d.codigo.trim().toUpperCase() } : { persona: d.persona.trim() }) };
      const estado = await almacen.registrar(alta);
      if (union) {
        almacen.avisar('Se unió al grupo de ' + estado.persona);
        router.replace('/inicio');
      } else {
        setCodigo(estado.codigo);
        setPaso(3);
      }
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  const copiar = async () => {
    try {
      await Clipboard.setStringAsync(codigo);
      setCopiado('ok');
    } catch {
      setCopiado('fallo');
    }
  };

  const titulo = paso === 1 ? 'Crear cuenta' : paso === 2 ? 'Su grupo familiar' : '¡Grupo creado!';
  const detalle = paso === 1 ? 'Complete sus datos para empezar.' : paso === 2 ? 'Cree uno nuevo o únase al de su familia.' : 'Ahora invite a quienes cuidan con usted.';
  const textoBoton = enviando ? 'Un momento…' : paso === 1 ? 'Continuar' : paso === 3 ? 'Ir al inicio' : union ? 'Unirme al grupo' : 'Crear grupo familiar';

  return (
    <PantallaCuenta
      titulo={titulo}
      detalle={detalle}
      pasos={paso < 3 ? [['1 · Sus datos', true], ['2 · Grupo familiar', paso >= 2]] : undefined}
      onVolver={paso === 2 ? () => { setPaso(1); setIntento(false); setError(''); } : paso === 3 ? () => router.replace('/inicio') : undefined}
    >
      {paso === 1 ? (
        <>
          <Campo rotulo="Nombre" icono="persona" valor={d.nombre} onCambio={cambiar('nombre')} placeholder="Ej.: Lucía" autoComplete="name" textContentType="givenName"
            ayuda="Así la ve su familia en la app." error={e1.nombre} mostrarError={intento} />
          <Campo rotulo="Correo electrónico" icono="correo" valor={d.correo} onCambio={cambiar('correo')} placeholder="nombre@correo.com"
            keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" error={e1.correo} mostrarError={intento} />
          <Campo rotulo="Contraseña" icono="candado" valor={d.clave} onCambio={cambiar('clave')} placeholder="Al menos 8 caracteres" clave
            autoComplete="new-password" textContentType="newPassword" error={e1.clave} mostrarError={intento} />
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: acepta }} onPress={() => setAcepta(!acepta)} style={estilos.acepta}>
            <View style={[estilos.tilde, { borderColor: !acepta && intento ? c.alerta : c.campo, backgroundColor: acepta ? c.azul : c.superficie }]}>
              {acepta ? <Icono nombre="check" color={c.sobreAzul} tam={16} grosor={3} /> : null}
            </View>
            <T v="cuerpo" style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>Acepto los Términos y la Política de privacidad, y autorizo el tratamiento de datos de salud.</T>
          </Pressable>
          <Boton texto="Leer términos y privacidad" variante="texto" onPress={() => router.push('/ayuda?seccion=terminos')} style={{ alignSelf: 'flex-start', paddingHorizontal: 4, marginTop: -6 }} />
          {!acepta && intento ? <Caja texto="Para continuar debe aceptar los términos." /> : null}
        </>
      ) : null}

      {paso === 2 ? (
        <>
          {([[false, 'Crear grupo familiar', 'Si va a organizar la medicación de su familiar', 'familia'], [true, 'Unirme con un código', 'Si ya tiene un código de un familiar', 'invitar']] as [boolean, string, string, NombreIcono][]).map(([u, t, sub, ico]) => {
            const sel = union === u;
            return (
              <Pressable key={t} accessibilityRole="radio" accessibilityState={{ selected: sel }} accessibilityLabel={t + '. ' + sub}
                onPress={() => { setUnion(u); setIntento(false); setError(''); }}
                style={[estilos.opcion, { borderColor: sel ? c.azul : c.borde, backgroundColor: sel ? c.azul : c.superficie }]}>
                <View style={[estilos.opcionIcono, { backgroundColor: sel ? c.sobreAzul : c.celeste }]}>
                  <Icono nombre={ico} color={sel ? c.azul : c.azulTexto} tam={24} acento={c.azulClaro} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="fuerte" color={sel ? c.sobreAzul : c.titulo} style={{ fontSize: 16 }}>{t}</T>
                  <T v="suave" color={sel ? c.sobreAzul : c.textoSuave}>{sub}</T>
                </View>
              </Pressable>
            );
          })}
          {union ? (
            <Campo rotulo="Código del grupo" icono="invitar" valor={d.codigo} onCambio={cambiar('codigo')} placeholder="Ej.: MARTA-4821" autoCapitalize="characters"
              ayuda="Se lo pasa quien creó el grupo, desde Familia." error={e2.codigo} mostrarError={intento} />
          ) : (
            <Campo rotulo="¿A quién cuidan?" icono="persona" valor={d.persona} onCambio={cambiar('persona')} placeholder="Ej.: Marta"
              ayuda="El nombre de su familiar, como lo llaman en casa." error={e2.persona} mostrarError={intento} />
          )}
          {error ? <Caja texto={error} /> : null}
        </>
      ) : null}

      {paso === 3 ? (
        <>
          <View style={[estilos.codigo, { borderColor: c.azul, backgroundColor: c.superficie }]}>
            <T v="chico" color={c.textoSuave}>Código de su grupo familiar</T>
            <T selectable style={{ fontFamily: FUENTE.titulo, fontSize: 32, letterSpacing: 2.4, color: c.titulo, marginVertical: 6 }}>{codigo}</T>
            <Boton texto={copiado === 'ok' ? 'Copiado' : 'Copiar código'} icono={copiado === 'ok' ? 'check' : 'copiar'} variante="contorno" alto={44} onPress={copiar} />
          </View>
          {copiado === 'fallo' ? <Caja texto="No se pudo copiar. Mantenga presionado el código para copiarlo." /> : null}
          <T v="cuerpo" color={c.textoSuave} style={{ lineHeight: 22 }}>Compártalo con su familia. Al crear su cuenta, eligen «Unirme con un código» y acceden a la misma información.</T>
          <T v="suave">Lo encontrará siempre en Familia · Invitar a un familiar.</T>
          <Boton texto="Compartir código" icono="compartir" variante="contorno" onPress={() => Share.share({ message: 'Sumate al grupo de cuidado en Familycare con el código ' + codigo + '.' })} />
        </>
      ) : null}

      <Boton texto={textoBoton} onPress={continuar} disabled={enviando} alto={54} style={{ marginTop: 4 }} />
      <View style={estilos.privacidad}>
        <Icono nombre="candado" color={c.textoSuave} tam={14} grosor={2} />
        <T v="suave">Sus datos solo los ve su grupo familiar.</T>
      </View>
    </PantallaCuenta>
  );
}

const estilos = StyleSheet.create({
  acepta: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 44, paddingTop: 4 },
  tilde: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 78, padding: 12, borderRadius: 18, borderWidth: 2 },
  opcionIcono: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  codigo: { alignItems: 'center', paddingVertical: 18, paddingHorizontal: 16, borderRadius: 20, borderWidth: 2, borderStyle: 'dashed' },
  privacidad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 'auto', paddingTop: 12 },
});
