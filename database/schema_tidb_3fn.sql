
CREATE DATABASE IF NOT EXISTS registro_progresivo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE registro_progresivo;

-- 1. Tabla principal de credenciales y consentimiento
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  acepto_terminos BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_usuarios_correo (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabla de perfil personal (Relación 1:1 con usuarios)
CREATE TABLE IF NOT EXISTS perfiles_usuario (
  id_perfil INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL UNIQUE,
  nombre_completo VARCHAR(150) NOT NULL,
  telefono CHAR(10) NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  CONSTRAINT fk_perfil_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios(id_usuario)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
