import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { FUENTE, useTema } from '../tema/tema';
import { Icono, type NombreIcono } from './Icono';
import { T } from './base';

type Atajo = { texto: string; valor: string };

type Props = Omit<TextInputProps, 'onChange'> & {
  rotulo: string;
  valor: string;
  onCambio: (v: string) => void;
  error?: string;
  /** Mostrar el error (después del primer intento de guardar o de tocar el campo). */
  mostrarError?: boolean;
  ayuda?: string;
  icono?: NombreIcono;
  atajos?: Atajo[];
  clave?: boolean;
};

export function Campo({ rotulo, valor, onCambio, error, mostrarError, ayuda, icono, atajos, clave, ...props }: Props) {
  const { c } = useTema();
  const [tocado, setTocado] = useState(false);
  const [ver, setVer] = useState(false);
  const mal = !!error && (mostrarError || tocado);
  // Un id sin espacios: «aria-labelledby» separa por espacios y con «Contraseña nueva» buscaría dos ids.
  const idRotulo = 'rotulo-' + rotulo.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-');
  return (
    <View>
      <T v="fuerte" style={{ fontSize: 14 }} nativeID={idRotulo}>{rotulo}</T>
      <View style={{ justifyContent: 'center', marginTop: 6 }}>
        {icono ? <View style={estilos.icono} pointerEvents="none"><Icono nombre={icono} color={c.plata} tam={18} grosor={1.6} /></View> : null}
        <TextInput
          accessibilityLabel={rotulo}
          accessibilityLabelledBy={idRotulo}
          value={valor}
          onChangeText={onCambio}
          onBlur={() => setTocado(true)}
          placeholderTextColor={c.textoSuave}
          secureTextEntry={clave && !ver}
          maxFontSizeMultiplier={1.5}
          {...props}
          style={[estilos.input, props.multiline && estilos.multilinea, { color: c.texto, backgroundColor: c.superficie, borderColor: mal ? c.alerta : c.campo, paddingLeft: icono ? 44 : 14 }, props.style]}
        />
      </View>
      {atajos?.length ? (
        <View style={estilos.atajos}>
          {atajos.map((a) => {
            const sel = valor === a.valor;
            return (
              <Pressable
                key={a.texto}
                accessibilityRole="button"
                aria-selected={sel}
                onPress={() => onCambio(sel && !props.keyboardType ? '' : a.valor)}
                style={[estilos.atajo, { borderColor: sel ? c.azul : c.borde, backgroundColor: sel ? c.celeste : c.superficie }]}
              >
                <Text maxFontSizeMultiplier={1.3} style={{ fontFamily: FUENTE.textoNegrita, fontSize: 12, color: c.titulo, textAlign: 'center' }}>{a.texto.replace(/ (\d{1,2}:\d{2})$/, '\n$1')}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        {mal ? <T v="chico" accessibilityRole="alert" color={c.peligro} style={{ marginTop: 5, flex: 1, fontSize: 13 }}>{error}</T>
          : ayuda ? <T v="suave" style={{ marginTop: 5, flex: 1, fontSize: 12 }}>{ayuda}</T> : <View style={{ flex: 1 }} />}
        {clave ? (
          <Pressable accessibilityRole="button" onPress={() => setVer(!ver)} style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 4 }}>
            <T v="fuerte" color={c.azulTexto} style={{ fontSize: 13 }}>{ver ? 'Ocultar' : 'Mostrar'}</T>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  input: { height: 50, borderWidth: 1.5, borderRadius: 12, paddingRight: 14, fontFamily: FUENTE.texto, fontSize: 16 },
  multilinea: { height: undefined, minHeight: 96, paddingTop: 13, paddingBottom: 13, textAlignVertical: 'top' },
  icono: { position: 'absolute', left: 16, zIndex: 1 },
  atajos: { flexDirection: 'row', gap: 6, marginTop: 6 },
  atajo: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
});
