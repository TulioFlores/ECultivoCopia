-- 0. Habilitar extensión para generar UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabla de USUARIOS
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    fecha_registro TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de ESPECIES
CREATE TABLE especies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    nombre_cientifico TEXT NOT NULL,
    nombre_comun TEXT,

    -- 🌡️ Temperatura del aire (°C)
    temp_aire_opt_min DOUBLE PRECISION,
    temp_aire_opt_max DOUBLE PRECISION,

    -- 💧 Humedad del suelo (% volumétrica estimada)
    hum_suelo_opt_min DOUBLE PRECISION,
    hum_suelo_opt_max DOUBLE PRECISION,

    -- ☀️ Luz (lux)
    luz_opt_min DOUBLE PRECISION,
    luz_opt_max DOUBLE PRECISION,

    -- 🌧️ Lluvia diaria equivalente (mm/día)
    lluvia_opt_min DOUBLE PRECISION,
    lluvia_opt_max DOUBLE PRECISION,

    -- 🧪 pH del suelo
    ph_opt_min DOUBLE PRECISION,
    ph_opt_max DOUBLE PRECISION,

    -- 🧬 Nutrientes NPK (Nuevos)
    nitrogeno_opt_min DOUBLE PRECISION,
    fosforo_opt_min DOUBLE PRECISION,
    potasio_opt_min DOUBLE PRECISION,

    fecha_registro TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabla de DISPOSITIVOS
CREATE TABLE dispositivos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mac_address TEXT UNIQUE NOT NULL,
    alias TEXT,
    estado_active BOOLEAN DEFAULT TRUE,
    usuario_id UUID REFERENCES usuarios(id),
    especie_id UUID REFERENCES especies(id),
    fecha_vinculacion TIMESTAMPTZ DEFAULT NOW(),
    image_url TEXT 
);

-- 3. CATÁLOGO DE SENSORES
CREATE TABLE catalogo_sensores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    unidad_medida TEXT
);

-- 4. TABLA DE LECTURAS (Hipertabla) 🚀
CREATE TABLE lecturas (
    tiempo TIMESTAMPTZ NOT NULL,
    valor DOUBLE PRECISION NOT NULL,
    dispositivo_id UUID REFERENCES dispositivos(id),
    sensor_id UUID REFERENCES catalogo_sensores(id)
);

-- Convertir en Hipertabla
SELECT create_hypertable('lecturas', 'tiempo');

-- 5. Tabla de ALERTAS
CREATE TABLE alertas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_hora TIMESTAMPTZ DEFAULT NOW(),
    mensaje TEXT NOT NULL,
    severidad TEXT NOT NULL,
    dispositivo_id UUID REFERENCES dispositivos(id)
);

-- ==========================================
-- 🌱 DATOS DE PRUEBA: SMART ECULTIVO
-- ==========================================

-- 1. Insertar un Usuario de prueba
INSERT INTO usuarios (nombre, email, password_hash) 
VALUES (
    'Guillermo Agricultor', 
    'guillermo@smartecultivo.com', 
    '$2b$10$simulatedhashedpassword1234567890' 
);

-- 2. Insertar el Catálogo de Sensores (Original + Nuevos)
INSERT INTO catalogo_sensores (codigo, nombre, unidad_medida) 
VALUES 
    ('HUM_TIERRA', 'Humedad de la Tierra', '%'),
    ('TEMP_TIERRA', 'Temperatura de la Tierra', '°C'),
    ('LUZ', 'Intensidad Lumínica', 'lux'),
    ('LLUVIA', 'Detección de Lluvia', '%'),
    ('TEMP_AIRE', 'Temperatura del Aire', '°C'),
    ('HUM_AIRE', 'Humedad del Aire', '%'),
    ('GAS', 'Sensor de Gas (Calidad del Aire)', 'ppm'),
    ('PH', 'Acidez del Suelo', 'pH'),
    ('NITROGENO', 'Nitrógeno (N)', 'mg/kg'),
    ('FOSFORO', 'Fósforo (P)', 'mg/kg'),
    ('POTASIO', 'Potasio (K)', 'mg/kg');

-- 3. Insertar Dispositivos
INSERT INTO dispositivos (mac_address, alias, usuario_id) 
VALUES 
    (
        '24:0A:C4:00:01:10', 
        'Invernadero Principal', 
        (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com')
    ),
    (
        '24:0A:C4:00:01:11', 
        'Huerto Exterior', 
        (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com')
    );

-- 🧪 Lectura de prueba manual
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
VALUES (
    NOW(), 
    24.5, 
    (SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'),
    (SELECT id FROM catalogo_sensores WHERE codigo = 'TEMP_AIRE')
);

-- ==========================================
-- 📈 INYECCIÓN MASIVA DE DATOS PARA GRÁFICAS
-- ==========================================

-- 1. HUMEDAD DE LA TIERRA
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (85 - 40) + 40)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'HUM_TIERRA')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 2. TEMPERATURA DE LA TIERRA
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (28 - 18) + 18)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'TEMP_TIERRA')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 3. INTENSIDAD LUMÍNICA
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (60000 - 0) + 0)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'LUZ')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 4. DETECCIÓN DE LLUVIA
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (100 - 0) + 0)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'LLUVIA')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 5. TEMPERATURA DEL AIRE
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (35 - 15) + 15)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'TEMP_AIRE')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 6. HUMEDAD DEL AIRE
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (90 - 30) + 30)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'HUM_AIRE')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 7. SENSOR DE GAS
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (1000 - 300) + 300)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'GAS')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 8. PH (Nuevo)
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (7.5 - 5.5) + 5.5)::numeric, 2), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'PH')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 9. NITROGENO (Nuevo)
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (100 - 20) + 20)::numeric, 0), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'NITROGENO')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 10. FOSFORO (Nuevo)
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (50 - 10) + 10)::numeric, 0), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'FOSFORO')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;

-- 11. POTASIO (Nuevo)
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
SELECT tiempo_generado, round((random() * (300 - 100) + 100)::numeric, 0), 
(SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), (SELECT id FROM catalogo_sensores WHERE codigo = 'POTASIO')
FROM generate_series(NOW() - INTERVAL '30 days', NOW(), INTERVAL '15 minutes') AS tiempo_generado;
