// 25 · Mi cuenta: nombre y correo, cambiar la contraseña y eliminar la cuenta.

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Boton, FilaAccion, T, Tarjeta } from '../../componentes/base';
import { Campo } from '../../componentes/Campo';
import { useHojas } from '../../componentes/Hoja';
import { HojaEliminarCuenta } from '../../componentes/hojas';
import { Seccion, Vista } from '../../componentes/Vista';
import * as C from '../../dominio/comandos';
import { almacen, useCuidado, useEstado } from '../../estado/almacen';
import { FUENTE, useTema } from '../../tema/tema';

export default function Cuenta() {
  const e = useEstado();
  const { sesion } = useCuidado();
  const { c } = useTema();
  const hojas = useHojas();
  const [nombre, setNombre] = useState(e.usuario);
  const [intento, setIntento] = useState(false);
  const otros = e.integrantes.filter((i) => i.nombre !== e.usuario).map((i) => i.nombre.toLowerCase());
  const error = !nombre.trim() ? 'Este campo es obligatorio.' : otros.includes(nombre.trim().toLowerCase()) ? 'Ya hay alguien con ese nombre en el grupo. Agregue su apellido.' : '';
  const cambio = nombre.trim() !== e.usuario;

  const guardar = () => {
    if (error) return setIntento(true);
    if (cambio) almacen.ejecutar(C.cambiarNombre(nombre.trim()));
  };

  return (
    <Vista titulo="Mi cuenta">
      <Tarjeta style={estilos.persona}>
        <View style={[estilos.inicial, { backgroundColor: c.azul }]}>
          <T style={{ fontFamily: FUENTE.titulo, fontSize: 24, color: c.sobreAzul }}>{e.usuario.charAt(0)}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="subtitulo">{e.usuario}</T>
          <T v="suave">Integrante de la familia de {e.persona}{e.creador === e.usuario ? ' · creó el grupo' : ''}</T>
        </View>
      </Tarjeta>

      <Seccion>Mis datos</Seccion>
      <Campo rotulo="Nombre" icono="persona" valor={nombre} onCambio={setNombre} ayuda="Así la ve su familia en la app." error={error} mostrarError={intento} />
      <Campo rotulo="Correo electrónico" icono="correo" valor={sesion?.correo ?? ''} onCambio={() => {}} editable={false} ayuda="Para cambiarlo, escriba a soporte desde Ayuda." />
      <Boton texto="Guardar cambios" onPress={guardar} disabled={!cambio} style={!cambio && { opacity: 0.5 }} />

      <Seccion>Seguridad</Seccion>
      <FilaAccion icono="candado" titulo="Cambiar contraseña" sub="Le pedimos la actual" onPress={() => router.push({ pathname: '/clave', params: { desde: 'cuenta' } })} />
      <FilaAccion icono="salir" titulo="Cerrar sesión" sub="Sus datos quedan guardados en el grupo" onPress={() => almacen.salir().then(() => router.replace('/ingreso'))} />
      <FilaAccion icono="borrar" peligro titulo="Eliminar mi cuenta" sub="No borra el grupo ni lo que registró la familia" onPress={() => hojas.abrir(<HojaEliminarCuenta />)} />
    </Vista>
  );
}

const estilos = StyleSheet.create({
  persona: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  inicial: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
