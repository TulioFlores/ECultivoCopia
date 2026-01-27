-- 1. Tabla de USUARIOS
-- Aquí se registrarán Farid, Guille y tú
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    fecha_registro TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabla de DISPOSITIVOS
-- Aquí van los ESP32 (identificados por su MAC Address)
CREATE TABLE dispositivos (
    mac_address TEXT PRIMARY KEY,  -- Ej: "A1:B2:C3:D4:E5"
    alias TEXT,                    -- Ej: "Cultivo Tomates"
    estado_activo BOOLEAN DEFAULT TRUE,
    usuario_id INT REFERENCES usuarios(id),
    fecha_vinculacion TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CATÁLOGO DE SENSORES
-- Define qué es lo que miden (Temp, Humedad, pH)
CREATE TABLE catalogo_sensores (
    id SERIAL PRIMARY KEY,
    codigo TEXT UNIQUE NOT NULL,   -- Ej: "temp_aire", "hum_suelo"
    nombre TEXT NOT NULL,          -- Ej: "Temperatura Ambiental"
    unidad_medida TEXT             -- Ej: "°C", "%"
);

-- 4. TABLA DE LECTURAS (La Hipertabla) 🚀
-- Esta es la tabla que recibirá millones de datos
CREATE TABLE lecturas (
    tiempo TIMESTAMPTZ NOT NULL,
    valor DOUBLE PRECISION NOT NULL,
    dispositivo_id TEXT REFERENCES dispositivos(mac_address),
    sensor_id INT REFERENCES catalogo_sensores(id)
);

-- ¡IMPORTANTE! Convertirla en Hipertabla de TimescaleDB
-- Esto optimiza las búsquedas por tiempo automáticamente
SELECT create_hypertable('lecturas', 'tiempo');

-- 5. Tabla de ALERTAS
-- Cuando algo sale mal (Ej: Temp > 40°C)
CREATE TABLE alertas (
    id SERIAL PRIMARY KEY,
    fecha_hora TIMESTAMPTZ DEFAULT NOW(),
    mensaje TEXT NOT NULL,         -- Ej: "Peligro: Planta secándose"
    severidad TEXT NOT NULL,       -- Ej: "ALTA", "MEDIA", "BAJA"
    dispositivo_id TEXT REFERENCES dispositivos(mac_address)
);