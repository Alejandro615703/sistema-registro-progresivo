import os
import re
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
import bcrypt
import mysql.connector
from mysql.connector import Error

app = Flask(__name__)
CORS(app)

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def obtener_conexion():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", 4000)),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        ssl_disabled=False
    )


@app.route("/api/verificar-correo", methods=["POST"])
def verificar_correo():
    datos = request.get_json(silent=True) or {}
    correo = (datos.get("correo") or "").strip().lower()

    if not correo:
        return jsonify({"error": "Correo requerido"}), 400

    if not EMAIL_REGEX.match(correo):
        return jsonify({"error": "Formato de correo electrónico inválido"}), 400

    conexion = None
    cursor = None
    try:
        conexion = obtener_conexion()
        cursor = conexion.cursor()
        cursor.execute(
            "SELECT id_usuario FROM usuarios WHERE correo = %s LIMIT 1",
            (correo,)
        )
        existe = cursor.fetchone()

        if existe:
            return jsonify({
                "disponible": False,
                "mensaje": "Este correo ya está registrado."
            }), 409

        return jsonify({"disponible": True}), 200

    except Error as e:
        return jsonify({"error": f"Error de conexión con base de datos: {str(e)}"}), 500
    finally:
        if cursor:
            cursor.close()
        if conexion and conexion.is_connected():
            conexion.close()


@app.route("/api/registrar", methods=["POST"])
def registrar():
    datos = request.get_json(silent=True) or {}
    correo = (datos.get("correo") or "").strip().lower()
    contrasena = datos.get("contrasena") or ""
    nombre = (datos.get("nombreCompleto") or "").strip()
    telefono = (datos.get("telefono") or "").strip()
    fecha_nac = (datos.get("fechaNacimiento") or "").strip()
    acepto = bool(datos.get("aceptoTerminos"))

    # Validación de reglas de negocio (RN-01 a RN-06)
    if not correo or not EMAIL_REGEX.match(correo):
        return jsonify({"error": "Correo electrónico inválido"}), 400

    if len(contrasena) < 8:
        return jsonify({"error": "La contraseña debe tener al menos 8 caracteres"}), 400

    if not nombre:
        return jsonify({"error": "El nombre completo es obligatorio"}), 400

    if not (telefono.isdigit() and len(telefono) == 10):
        return jsonify({"error": "El teléfono debe contener exactamente 10 dígitos numéricos"}), 400

    if not acepto:
        return jsonify({"error": "Debes aceptar los Términos y Condiciones"}), 400

    try:
        nacimiento = datetime.strptime(fecha_nac, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "Formato de fecha de nacimiento inválido (YYYY-MM-DD)"}), 400

    hoy = datetime.today().date()
    edad = hoy.year - nacimiento.year - ((hoy.month, hoy.day) < (nacimiento.month, nacimiento.day))
    if edad < 18:
        return jsonify({"error": "Debes ser mayor de 18 años"}), 400

    # Cifrado irreversible bcrypt con costo 12 (RNF-01)
    hash_clave = bcrypt.hashpw(
        contrasena.encode("utf-8"),
        bcrypt.gensalt(rounds=12)
    ).decode("utf-8")

    conexion = None
    cursor = None
    try:
        conexion = obtener_conexion()
        conexion.start_transaction()
        cursor = conexion.cursor()

        # Verificar unicidad antes de insertar
        cursor.execute(
            "SELECT id_usuario FROM usuarios WHERE correo = %s LIMIT 1",
            (correo,)
        )
        if cursor.fetchone():
            conexion.rollback()
            return jsonify({"error": "Este correo ya está registrado."}), 409

        # Inserción 1: Tabla usuarios
        cursor.execute(
            "INSERT INTO usuarios (correo, contrasena_hash, acepto_terminos) VALUES (%s, %s, %s)",
            (correo, hash_clave, acepto)
        )
        id_usuario = cursor.lastrowid

        # Inserción 2: Tabla perfiles_usuario
        cursor.execute(
            """
            INSERT INTO perfiles_usuario (id_usuario, nombre_completo, telefono, fecha_nacimiento)
            VALUES (%s, %s, %s, %s)
            """,
            (id_usuario, nombre, telefono, fecha_nac)
        )

        conexion.commit()
        return jsonify({
            "mensaje": "Usuario registrado exitosamente",
            "id_usuario": id_usuario
        }), 201

    except Error as e:
        if conexion:
            conexion.rollback()
        return jsonify({"error": f"Error transaccional en base de datos: {str(e)}"}), 500
    finally:
        if cursor:
            cursor.close()
        if conexion and conexion.is_connected():
            conexion.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)