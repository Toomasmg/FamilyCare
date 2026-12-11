// 26 · Ayuda: preguntas frecuentes, soporte y términos. Se abre también sin sesión (desde Crear cuenta).

import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Boton, T, Tarjeta } from '../componentes/base';
import { Seccion, Vista } from '../componentes/Vista';
import { useTema } from '../tema/tema';

const PREGUNTAS: [string, string][] = [
  ['¿Cómo invito a un familiar?', 'En Familia, toque «Invitar a un familiar» y comparta el código del grupo.'],
  ['¿Quién puede quitar integrantes?', 'Quien creó el grupo y las personas a las que les dio permiso. Solo quien lo creó puede dar o quitar ese permiso, desde Familia.'],
  ['¿Qué pasa si no se marca un medicamento?', 'A los 30 minutos del horario se avisa a toda la familia.'],
  ['¿Cómo corrijo un registro?', 'En Medicación, toque el medicamento y elija «Corregir el registro».'],
  ['¿Quién ve la información médica?', 'Solo los integrantes del grupo familiar.'],
  ['¿La aplicación reemplaza al médico?', 'No. Familycare ayuda a organizar el cuidado. Ante una urgencia, llame al 107.'],
];

const TERMINOS = [
  'Familycare organiza la medicación, los turnos y los avisos de un grupo familiar. No da indicaciones médicas ni reemplaza la consulta.',
  'Los datos de salud que carga la familia (medicación, ficha médica y signos vitales) los ven solo los integrantes del grupo. No se venden ni se comparten con terceros.',
  'Cada integrante puede pedir una copia de sus datos o eliminar su cuenta desde Mi cuenta. El grupo y lo registrado siguen disponibles para el resto de la familia.',
  'Para tratar datos de salud pedimos su autorización expresa al crear la cuenta (Ley 25.326 de Protección de Datos Personales).',
];

export default function Ayuda() {
  const { c } = useTema();
  const terminos = useLocalSearchParams<{ seccion?: string }>().seccion === 'terminos';
  const [abierta, setAbierta] = useState<number | null>(null);
  const [verTerminos, setVerTerminos] = useState(terminos);

  return (
    <Vista titulo={terminos ? 'Términos y privacidad' : 'Ayuda'} volverA="/ingreso">
      {!terminos ? (
        <>
          <Seccion>Preguntas frecuentes</Seccion>
          <Tarjeta style={{ paddingVertical: 2 }}>
            {PREGUNTAS.map(([p, r], i) => {
              const sel = abierta === i;
              return (
                <View key={p} style={i > 0 && { borderTopWidth: 1, borderTopColor: c.bordeSuave }}>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: sel }} onPress={() => setAbierta(sel ? null : i)} style={estilos.pregunta}>
                    <T v="fuerte" color={c.titulo} style={{ flex: 1, fontSize: 14 }}>{p}</T>
                    <T v="titulo" color={c.azulTexto} style={{ fontSize: 20 }} accessibilityElementsHidden importantForAccessibility="no">{sel ? '−' : '+'}</T>
                  </Pressable>
                  {sel ? <T v="cuerpo" color={c.textoSuave} style={{ fontSize: 14, lineHeight: 21, marginBottom: 14 }}>{r}</T> : null}
                </View>
              );
            })}
          </Tarjeta>
          <Boton texto="Escribir a soporte" icono="correo" onPress={() => Linking.openURL('mailto:soporte@familycare.app?subject=Ayuda%20con%20Familycare')} />
          <Boton texto={verTerminos ? 'Ocultar términos y privacidad' : 'Términos y privacidad'} variante="contorno" onPress={() => setVerTerminos(!verTerminos)} />
        </>
      ) : null}
      {verTerminos ? (
        <Tarjeta style={{ gap: 10 }}>
          {TERMINOS.map((t) => <T key={t} v="cuerpo" style={{ fontSize: 14, lineHeight: 21 }}>{t}</T>)}
        </Tarjeta>
      ) : null}
    </Vista>
  );
}

const estilos = StyleSheet.create({
  pregunta: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingVertical: 8 },
});
