-- 0. Habilitar extensión para generar UUIDs (si la versión de PG es vieja, aunque en la 14 ya es nativo)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabla de USUARIOS
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- ID generado automáticamente
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    fecha_registro TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabla de DISPOSITIVOS
-- OJO: Ahora el ID principal es un UUID, pero la MAC Address sigue siendo única
CREATE TABLE dispositivos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mac_address TEXT UNIQUE NOT NULL,  -- La MAC sigue siendo la "cédula" del hardware
    alias TEXT,
    estado_activo BOOLEAN DEFAULT TRUE,
    usuario_id UUID REFERENCES usuarios(id), -- Referencia con UUID
    fecha_vinculacion TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CATÁLOGO DE SENSORES
CREATE TABLE catalogo_sensores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    unidad_medida TEXT
);

-- 4. TABLA DE LECTURAS (Hipertabla) 🚀
-- Ahora las referencias (Foreign Keys) apuntan a los UUIDs
CREATE TABLE lecturas (
    tiempo TIMESTAMPTZ NOT NULL,
    valor DOUBLE PRECISION NOT NULL,
    dispositivo_id UUID REFERENCES dispositivos(id), -- Apunta al UUID del dispositivo
    sensor_id UUID REFERENCES catalogo_sensores(id)  -- Apunta al UUID del sensor
);

-- Convertir en Hipertabla (Optimizada por tiempo)
SELECT create_hypertable('lecturas', 'tiempo');

-- 5. Tabla de ALERTAS
CREATE TABLE alertas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_hora TIMESTAMPTZ DEFAULT NOW(),
    mensaje TEXT NOT NULL,
    severidad TEXT NOT NULL,
    dispositivo_id UUID REFERENCES dispositivos(id) -- Apunta al UUID
);