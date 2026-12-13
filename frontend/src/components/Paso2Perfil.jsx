import React, { useState } from 'react';

export default function Paso2Perfil({ datos, actualizarDatos, alAnterior, alSiguiente }) {
  const [errorForm, setErrorForm] = useState('');

  const calcularEdad = (fechaStr) => {
    if (!fechaStr) return -1;
    const [anio, mes, dia] = fechaStr.split('-').map(Number);
    const hoy = new Date();
    let edad = hoy.getFullYear() - anio;
    const m = hoy.getMonth() + 1 - mes;
    if (m < 0 || (m === 0 && hoy.getDate() < dia)) {
      edad--;
    }
    return edad;
  };

  const manejarContinuar = (e) => {
    e.preventDefault();
    setErrorForm('');

    if (!(datos.nombreCompleto || '').trim()) {
      setErrorForm('El nombre completo es obligatorio.');
      return;
    }

    if (!/^\d{10}$/.test(datos.telefono || '')) {
      setErrorForm('El número telefónico debe tener exactamente 10 dígitos numéricos.');
      return;
    }

    if (!datos.fechaNacimiento) {
      setErrorForm('Selecciona tu fecha de nacimiento.');
      return;
    }

    if (calcularEdad(datos.fechaNacimiento) < 18) {
      setErrorForm('Debes ser mayor de 18 años para registrarte.');
      return;
    }

    alSiguiente();
  };

  return (
    <form onSubmit={manejarContinuar} className="paso-formulario" noValidate>
      <h2>Paso 2: Información de Perfil</h2>
      <p className="subtitulo">Completa tus datos personales. Tu avance se guarda automáticamente.</p>

      <div className="campo">
        <label htmlFor="nombreCompleto">Nombre completo *</label>
        <input
          id="nombreCompleto"
          type="text"
          placeholder="Nombre(s) y Apellidos"
          value={datos.nombreCompleto}
          onChange={(e) => actualizarDatos({ nombreCompleto: e.target.value })}
          required
        />
      </div>

      <div className="campo">
        <label htmlFor="telefono">Teléfono (10 dígitos) *</label>
        <input
          id="telefono"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="4272891105"
          value={datos.telefono}
          onChange={(e) => {
            const soloDigitos = e.target.value.replace(/\D/g, '').slice(0, 10);
            actualizarDatos({ telefono: soloDigitos });
          }}
          required
        />
      </div>

      <div className="campo">
        <label htmlFor="fechaNacimiento">Fecha de nacimiento (mayor de 18 años) *</label>
        <input
          id="fechaNacimiento"
          type="date"
          value={datos.fechaNacimiento}
          onChange={(e) => actualizarDatos({ fechaNacimiento: e.target.value })}
          required
        />
      </div>

      {errorForm && <div className="alerta-error">{errorForm}</div>}

      <div className="acciones-fila">
        <button type="button" className="btn-secundario" onClick={alAnterior}>
          &lt; Anterior
        </button>
        <button type="submit" className="btn-primario">
          Siguiente &gt;
        </button>
      </div>
    </form>
  );
}