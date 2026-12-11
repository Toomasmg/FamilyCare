// 05 · Nueva contraseña (desde el enlace del correo) o Cambiar contraseña (desde Mi cuenta, con la actual).

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Boton, T } from '../componentes/base';
import { Campo } from '../componentes/Campo';
import { Caja, PantallaCuenta } from '../componentes/PantallaCuenta';
import { almacen, useCuidado } from '../estado/almacen';
import { useTema } from '../tema/tema';

export default function Clave() {
  const { c } = useTema();
  const { sesion } = useCuidado();
  const conActual = useLocalSearchParams<{ desde?: string }>().desde === 'cuenta' && !!sesion;
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');
  const [intento, setIntento] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const errores = {
    actual: conActual && !actual ? 'Este campo es obligatorio.' : '',
    nueva: nueva.length >= 8 ? (conActual && nueva === actual ? 'La contraseña nueva tiene que ser distinta de la actual.' : '') : 'Use al menos 8 caracteres.',
    repetir: !repetir ? 'Este campo es obligatorio.' : repetir === nueva ? '' : 'Las contraseñas no coinciden.',
  };

  const guardar = async () => {
    setError('');
    if (Object.values(errores).some(Boolean)) return setIntento(true);
    setEnviando(true);
    try {
      await almacen.cambiarClave(conActual ? actual : null, nueva);
      if (conActual) {
        almacen.avisar('Contraseña cambiada');
        router.back();
      } else {
        almacen.avisar('Contraseña guardada. Ya puede iniciar sesión.');
        router.dismissTo('/ingreso');
      }
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <PantallaCuenta titulo={conActual ? 'Cambiar contraseña' : 'Nueva contraseña'} detalle="Use al menos 8 caracteres y no la comparta.">
      {conActual ? (
        <Campo rotulo="Contraseña actual" icono="candado" valor={actual} onCambio={setActual} clave autoComplete="current-password" textContentType="password"
          error={errores.actual} mostrarError={intento} />
      ) : null}
      <Campo rotulo="Contraseña nueva" icono="candado" valor={nueva} onCambio={setNueva} placeholder="Al menos 8 caracteres" clave autoComplete="new-password"
        textContentType="newPassword" error={errores.nueva} mostrarError={intento} />
      <Campo rotulo="Repita la contraseña" icono="candado" valor={repetir} onCambio={setRepetir} clave autoComplete="new-password" textContentType="newPassword"
        error={errores.repetir} mostrarError={intento} onSubmitEditing={guardar} />
      {error ? <Caja texto={error} /> : null}
      <Boton texto={enviando ? 'Guardando…' : 'Guardar contraseña'} onPress={guardar} disabled={enviando} alto={54} />
      {!conActual ? <T v="suave" color={c.textoSuave} style={{ textAlign: 'center' }}>Después vuelve al inicio de sesión.</T> : null}
    </PantallaCuenta>
  );
}
