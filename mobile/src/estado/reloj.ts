import { useEffect, useState } from 'react';
import { almacen } from './almacen';

/** Día y hora actuales; se actualiza solo cada 30 segundos para que los estados cambien a la hora justa. */
export function useReloj() {
  const leer = () => ({ hoy: almacen.reloj.hoy(), ahora: almacen.reloj.ahora() });
  const [t, setT] = useState(leer);
  useEffect(() => {
    const id = setInterval(() => setT(leer), 30000);
    return () => clearInterval(id);
  }, []);
  return t;
}
