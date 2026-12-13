import React, { useState } from 'react';
import BarraProgreso from './components/BarraProgreso.jsx';
import Paso1Credenciales from './components/Paso1Credenciales.jsx';
import Paso2Perfil from './components/Paso2Perfil.jsx';
import Paso3Resumen from './components/Paso3Resumen.jsx';
import { usarMemoriaLocal } from './hooks/usarMemoriaLocal.js';

const ESTADO_INICIAL = {
  paso: 1,
  correo: '',
  contrasena: '',
  confirmarContrasena: '',
  nombreCompleto: '',
  telefono: '',
  fechaNacimiento: '',
  aceptoTerminos: false
};

export default function App() {
  const [datos, setDatos, limpiarMemoria] = usarMemoriaLocal(
    'registro_progresivo_estado_v1',
    ESTADO_INICIAL
  );
  const [registroExitoso, setRegistroExitoso] = useState(null);

  const actualizarDatos = (nuevosCampos) => {
    setDatos((prev) => ({ ...prev, ...nuevosCampos }));
  };

  const irAPaso = (nuevoPaso) => {
    setDatos((prev) => ({ ...prev, paso: nuevoPaso }));
  };

  const manejarCompletar = (idUsuario) => {
    limpiarMemoria();
    setRegistroExitoso({
      idUsuario,
      correo: datos.correo,
      nombreCompleto: datos.nombreCompleto
    });
  };

  const manejarReiniciar = () => {
    limpiarMemoria();
    setDatos(ESTADO_INICIAL);
    setRegistroExitoso(null);
  };

  return (
    <main className="contenedor-principal">
      <section className="tarjeta-asistente">
        <header className="encabezado-app">
          <h1>Registro de Usuarios</h1>
          <p>Sistema de Registro Progresivo</p>
        </header>

        {!registroExitoso ? (
          <>
            <BarraProgreso pasoActual={datos.paso} />

            {datos.paso === 1 && (
              <Paso1Credenciales
                datos={datos}
                actualizarDatos={actualizarDatos}
                alSiguiente={() => irAPaso(2)}
              />
            )}

            {datos.paso === 2 && (
              <Paso2Perfil
                datos={datos}
                actualizarDatos={actualizarDatos}
                alAnterior={() => irAPaso(1)}
                alSiguiente={() => irAPaso(3)}
              />
            )}

            {datos.paso === 3 && (
              <Paso3Resumen
                datos={datos}
                actualizarDatos={actualizarDatos}
                alAnterior={() => irAPaso(2)}
                alCompletar={manejarCompletar}
              />
            )}
          </>
        ) : (
          <div className="pantalla-exito">
            <div className="icono-exito">✓</div>
            <h2>¡Registro Completado!</h2>
            <p>
              La cuenta de <strong>{registroExitoso.nombreCompleto}</strong> ({registroExitoso.correo}) fue creada correctamente.
            </p>
            <div className="folio-badge">Folio de Usuario: #{registroExitoso.idUsuario}</div>
            <button type="button" className="btn-primario" onClick={manejarReiniciar}>
              Registrar otro usuario
            </button>
          </div>
        )}
      </section>
    </main>
  );
}