import { useState, useEffect } from 'react';

export function usarMemoriaLocal(clave, valorInicial) {
  const [estado, setEstado] = useState(() => {
    try {
      const guardado = localStorage.getItem(clave);
      return guardado ? JSON.parse(guardado) : valorInicial;
    } catch {
      return valorInicial;
    }
  });

  useEffect(() => {
    try {
      // Excluir contraseñas por seguridad (Regla RN-03 / RNF-01)
      const { contrasena, confirmarContrasena, ...datosSeguros } = estado;
      localStorage.setItem(clave, JSON.stringify(datosSeguros));
    } catch (err) {
      console.error('Error al guardar estado local:', err);
    }
  }, [clave, estado]);

  const limpiarMemoria = () => {
    try {
      localStorage.removeItem(clave);
    } catch (err) {
      console.error('Error al limpiar memoria local:', err);
    }
  };

  return [estado, setEstado, limpiarMemoria];
}