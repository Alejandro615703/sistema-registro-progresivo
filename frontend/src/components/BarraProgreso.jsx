import React from 'react';

export default function BarraProgreso({ pasoActual }) {
  const porcentajes = { 1: 33, 2: 66, 3: 100 };
  const etiquetas = {
    1: 'Paso 1 de 3 — Credenciales',
    2: 'Paso 2 de 3 — Perfil Personal',
    3: 'Paso 3 de 3 — Resumen y Confirmación'
  };

  const porcentaje = porcentajes[pasoActual] || 33;

  return (
    <div className="progreso-contenedor" aria-label="Progreso de registro">
      <div className="progreso-encabezado">
        <span className="progreso-etiqueta">{etiquetas[pasoActual]}</span>
        <span className="progreso-porcentaje">{porcentaje}%</span>
      </div>
      <div className="progreso-barra-fondo">
        <div
          className="progreso-barra-relleno"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
      <div className="progreso-pasos">
        <span className={pasoActual >= 1 ? 'activo' : ''}>1. Credenciales</span>
        <span className={pasoActual >= 2 ? 'activo' : ''}>2. Perfil</span>
        <span className={pasoActual >= 3 ? 'activo' : ''}>3. Resumen</span>
      </div>
    </div>
  );
}