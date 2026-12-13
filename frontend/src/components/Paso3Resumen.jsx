import React, { useState } from 'react';

export default function Paso3Resumen({ datos, actualizarDatos, alAnterior, alCompletar }) {
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState('');

  const manejarFinalizar = async (e) => {
    e.preventDefault();
    setErrorEnvio('');

    if (!datos.aceptoTerminos) {
      setErrorEnvio('Debes aceptar los Términos y Condiciones para finalizar el registro.');
      return;
    }

    if (!datos.contrasena || datos.contrasena.length < 8) {
      setErrorEnvio('Por seguridad, vuelve al Paso 1 y confirma tu contraseña antes de enviar.');
      return;
    }

    setEnviando(true);
    try {
      const resp = await fetch('/api/registrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correo: datos.correo.trim().toLowerCase(),
          contrasena: datos.contrasena,
          nombreCompleto: datos.nombreCompleto.trim(),
          telefono: datos.telefono.trim(),
          fechaNacimiento: datos.fechaNacimiento,
          aceptoTerminos: Boolean(datos.aceptoTerminos)
        })
      });

      const json = await resp.json();
      if (resp.status === 201) {
        alCompletar(json.id_usuario);
      } else {
        setErrorEnvio(json.error || 'No se pudo completar el registro.');
      }
    } catch {
      setErrorEnvio('Error de red al conectar con el servidor.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={manejarFinalizar} className="paso-formulario">
      <h2>Paso 3: Resumen y Confirmación</h2>
      <p className="subtitulo">Verifica que tus datos sean correctos antes de crear tu cuenta.</p>

      <div className="tarjeta-resumen">
        <div className="fila-resumen">
          <span>Correo electrónico:</span>
          <strong>{datos.correo}</strong>
        </div>
        <div className="fila-resumen">
          <span>Nombre completo:</span>
          <strong>{datos.nombreCompleto}</strong>
        </div>
        <div className="fila-resumen">
          <span>Teléfono:</span>
          <strong>{datos.telefono}</strong>
        </div>
        <div className="fila-resumen">
          <span>Fecha de nacimiento:</span>
          <strong>{datos.fechaNacimiento}</strong>
        </div>
      </div>

      <label className="casilla-terminos">
        <input
          type="checkbox"
          checked={Boolean(datos.aceptoTerminos)}
          onChange={(e) => actualizarDatos({ aceptoTerminos: e.target.checked })}
        />
        <span>Acepto los Términos y Condiciones y el Aviso de Privacidad.</span>
      </label>

      {errorEnvio && <div className="alerta-error">{errorEnvio}</div>}

      <div className="acciones-fila">
        <button type="button" className="btn-secundario" onClick={alAnterior} disabled={enviando}>
          &lt; Anterior
        </button>
        <button type="submit" className="btn-primario" disabled={enviando}>
          {enviando ? 'Registrando...' : 'Finalizar Registro'}
        </button>
      </div>
    </form>
  );
}