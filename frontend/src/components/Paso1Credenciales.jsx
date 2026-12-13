import React, { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Paso1Credenciales({ datos, actualizarDatos, alSiguiente }) {
  const [estadoCorreo, setEstadoCorreo] = useState({
    verificando: false,
    disponible: null,
    mensaje: ''
  });
  const [errorForm, setErrorForm] = useState('');

  const verificarCorreoEnServidor = async () => {
    const correoLimpio = (datos.correo || '').trim().toLowerCase();
    if (!correoLimpio) {
      setEstadoCorreo({ verificando: false, disponible: null, mensaje: '' });
      return;
    }

    if (!EMAIL_REGEX.test(correoLimpio)) {
      setEstadoCorreo({
        verificando: false,
        disponible: false,
        mensaje: 'Ingresa un formato de correo electrónico válido.'
      });
      return;
    }

    setEstadoCorreo({ verificando: true, disponible: null, mensaje: 'Verificando disponibilidad...' });
    try {
      const resp = await fetch('/api/verificar-correo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: correoLimpio })
      });
      const json = await resp.json();

      if (resp.status === 200 && json.disponible) {
        setEstadoCorreo({
          verificando: false,
          disponible: true,
          mensaje: 'Correo disponible.'
        });
      } else {
        setEstadoCorreo({
          verificando: false,
          disponible: false,
          mensaje: json.mensaje || json.error || 'Este correo ya está registrado.'
        });
      }
    } catch {
      setEstadoCorreo({
        verificando: false,
        disponible: false,
        mensaje: 'No se pudo verificar el correo con el servidor.'
      });
    }
  };

  const manejarContinuar = async (e) => {
    e.preventDefault();
    setErrorForm('');

    const correoLimpio = (datos.correo || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(correoLimpio)) {
      setErrorForm('Por favor, ingresa un correo electrónico con formato válido.');
      return;
    }

    if (estadoCorreo.disponible === false) {
      setErrorForm('El correo ingresado ya se encuentra registrado.');
      return;
    }

    if ((datos.contrasena || '').length < 8) {
      setErrorForm('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (datos.contrasena !== datos.confirmarContrasena) {
      setErrorForm('Las contraseñas no coinciden.');
      return;
    }

    if (estadoCorreo.disponible === null) {
      await verificarCorreoEnServidor();
    }

    alSiguiente();
  };

  return (
    <form onSubmit={manejarContinuar} className="paso-formulario" noValidate>
      <h2>Paso 1: Credenciales de Acceso</h2>
      <p className="subtitulo">Crea tu cuenta con un correo único y una contraseña segura.</p>

      <div className="campo">
        <label htmlFor="correo">Correo electrónico *</label>
        <input
          id="correo"
          type="email"
          placeholder="usuario@dominio.com"
          value={datos.correo}
          onChange={(e) => {
            actualizarDatos({ correo: e.target.value });
            setEstadoCorreo({ verificando: false, disponible: null, mensaje: '' });
          }}
          onBlur={verificarCorreoEnServidor}
          required
        />
        {estadoCorreo.mensaje && (
          <small className={estadoCorreo.disponible ? 'texto-exito' : 'texto-error'}>
            {estadoCorreo.mensaje}
          </small>
        )}
      </div>

      <div className="campo">
        <label htmlFor="contrasena">Contraseña (mínimo 8 caracteres) *</label>
        <input
          id="contrasena"
          type="password"
          placeholder="••••••••"
          value={datos.contrasena}
          onChange={(e) => actualizarDatos({ contrasena: e.target.value })}
          required
        />
      </div>

      <div className="campo">
        <label htmlFor="confirmarContrasena">Confirmar contraseña *</label>
        <input
          id="confirmarContrasena"
          type="password"
          placeholder="••••••••"
          value={datos.confirmarContrasena}
          onChange={(e) => actualizarDatos({ confirmarContrasena: e.target.value })}
          required
        />
      </div>

      {errorForm && <div className="alerta-error">{errorForm}</div>}

      <div className="acciones-fila derecha">
        <button
          type="submit"
          className="btn-primario"
          disabled={estadoCorreo.verificando || estadoCorreo.disponible === false}
        >
          Siguiente &gt;
        </button>
      </div>
    </form>
  );
}