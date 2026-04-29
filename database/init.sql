-- 0. Extensión UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USUARIOS
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    apellido_paterno TEXT NOT NULL,
    apellido_materno TEXT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    fecha_registro TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ESPECIES
CREATE TABLE especies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_cientifico TEXT UNIQUE NOT NULL,
    fecha_registro TIMESTAMPTZ DEFAULT NOW()
);

-- 3. NOMBRES COMUNES (N:M con especies)
CREATE TABLE nombres_comunes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_comun TEXT NOT NULL,
    region TEXT
);

CREATE TABLE especie_nombres (
    especie_id UUID NOT NULL REFERENCES especies(id) ON DELETE CASCADE,
    nombre_comun_id UUID NOT NULL REFERENCES nombres_comunes(id) ON DELETE CASCADE,
    PRIMARY KEY (especie_id, nombre_comun_id)
);

-- 4. CATÁLOGO DE SENSORES
CREATE TABLE catalogo_sensores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    unidad_medida TEXT NOT NULL,
    magnitud TEXT NOT NULL
);

-- 5. PARÁMETROS ÓPTIMOS POR ESPECIE Y SENSOR (1 valor óptimo aislado)
CREATE TABLE especie_parametros (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    especie_id UUID NOT NULL REFERENCES especies(id) ON DELETE CASCADE,
    sensor_id UUID NOT NULL REFERENCES catalogo_sensores(id) ON DELETE CASCADE,
    valor_optimo DOUBLE PRECISION NOT NULL,
    UNIQUE (especie_id, sensor_id)
);

-- 6. DISPOSITIVOS
CREATE TABLE dispositivos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mac_address TEXT UNIQUE NOT NULL,
    alias TEXT,
    estado_activo BOOLEAN DEFAULT TRUE,
    usuario_id UUID REFERENCES usuarios(id),
    especie_id UUID REFERENCES especies(id),
    fecha_vinculacion TIMESTAMPTZ DEFAULT NOW(),
    image_url TEXT
);

-- 7. PERFILES DE MEDICIÓN (Wide Format + Hipertabla)
-- Cada fila es un vector de features listo para ML
CREATE TABLE perfiles_medicion (
    tiempo TIMESTAMPTZ NOT NULL,
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    hum_tierra DOUBLE PRECISION,
    temp_tierra DOUBLE PRECISION,
    luz DOUBLE PRECISION,
    lluvia DOUBLE PRECISION,
    temp_aire DOUBLE PRECISION,
    hum_aire DOUBLE PRECISION,
    gas DOUBLE PRECISION,
    ph DOUBLE PRECISION,
    nitrogeno DOUBLE PRECISION,
    fosforo DOUBLE PRECISION,
    potasio DOUBLE PRECISION
);

SELECT create_hypertable('perfiles_medicion', 'tiempo');

CREATE INDEX ON perfiles_medicion (dispositivo_id, tiempo DESC);

-- 8. ETIQUETAS DE ENTRENAMIENTO (Labels para ML supervisado)
-- Vinculadas al momento exacto de la lectura para construir (X, y)
CREATE TABLE etiquetas_entrenamiento (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tiempo TIMESTAMPTZ NOT NULL,
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    label TEXT NOT NULL,
    origen_alerta_id UUID
);

CREATE INDEX ON etiquetas_entrenamiento (dispositivo_id, tiempo DESC);

-- 9. ALERTAS
CREATE TABLE alertas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_hora TIMESTAMPTZ DEFAULT NOW(),
    tiempo_lectura_ref TIMESTAMPTZ NOT NULL,
    mensaje TEXT NOT NULL,
    severidad TEXT NOT NULL CHECK (severidad IN ('baja', 'media', 'alta', 'critica')),
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    sensor_codigo TEXT REFERENCES catalogo_sensores(codigo),
    valor_lectura DOUBLE PRECISION
);

-- ==========================================
-- DATOS DE PRUEBA
-- ==========================================

INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, password_hash)
VALUES ('Guillermo', 'García', 'López', 'guillermo@smartecultivo.com', '$2b$10$simulatedhashedpassword1234567890');

INSERT INTO catalogo_sensores (codigo, nombre, unidad_medida, magnitud) VALUES
    ('HUM_TIERRA',  'Humedad de la Tierra',           '%',     'humedad'),
    ('TEMP_TIERRA', 'Temperatura de la Tierra',        '°C',    'temperatura'),
    ('LUZ',         'Intensidad Lumínica',             'lux',   'luz'),
    ('LLUVIA',      'Detección de Lluvia',             '%',     'lluvia'),
    ('TEMP_AIRE',   'Temperatura del Aire',            '°C',    'temperatura'),
    ('HUM_AIRE',    'Humedad del Aire',                '%',     'humedad'),
    ('GAS',         'Sensor de Gas (Calidad del Aire)','ppm',   'gas'),
    ('PH',          'Acidez del Suelo',                'pH',    'quimica'),
    ('NITROGENO',   'Nitrógeno (N)',                   'mg/kg', 'nutrientes'),
    ('FOSFORO',     'Fósforo (P)',                     'mg/kg', 'nutrientes'),
    ('POTASIO',     'Potasio (K)',                     'mg/kg', 'nutrientes');

INSERT INTO especies (nombre_cientifico) VALUES
    ('Solanum lycopersicum'),
    ('Capsicum annuum'),
    ('Lactuca sativa');

INSERT INTO nombres_comunes (nombre_comun, region) VALUES
    ('Jitomate',  'MX'),
    ('Tomate',    'ES'),
    ('Chile',     'MX'),
    ('Pimiento',  'ES'),
    ('Lechuga',   NULL);

INSERT INTO especie_nombres (especie_id, nombre_comun_id) VALUES
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Solanum lycopersicum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Jitomate')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Solanum lycopersicum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tomate')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Capsicum annuum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Chile')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Capsicum annuum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pimiento')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Lactuca sativa'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Lechuga'));

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Solanum lycopersicum'),
    id,
    CASE codigo
        WHEN 'TEMP_AIRE'   THEN 23.0
        WHEN 'TEMP_TIERRA' THEN 21.0
        WHEN 'HUM_TIERRA'  THEN 65.0
        WHEN 'HUM_AIRE'    THEN 65.0
        WHEN 'LUZ'         THEN 35000.0
        WHEN 'LLUVIA'      THEN 5.0
        WHEN 'GAS'         THEN 450.0
    END
FROM catalogo_sensores;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Capsicum annuum'),
    id,
    CASE codigo
        WHEN 'TEMP_AIRE'   THEN 26.0
        WHEN 'TEMP_TIERRA' THEN 24.0
        WHEN 'HUM_TIERRA'  THEN 60.0
        WHEN 'HUM_AIRE'    THEN 60.0
        WHEN 'LUZ'         THEN 40000.0
        WHEN 'LLUVIA'      THEN 4.0
        WHEN 'GAS'         THEN 450.0
    END
FROM catalogo_sensores;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Lactuca sativa'),
    id,
    CASE codigo
        WHEN 'TEMP_AIRE'   THEN 18.0
        WHEN 'TEMP_TIERRA' THEN 17.0
        WHEN 'HUM_TIERRA'  THEN 70.0
        WHEN 'HUM_AIRE'    THEN 70.0
        WHEN 'LUZ'         THEN 20000.0
        WHEN 'LLUVIA'      THEN 6.0
        WHEN 'GAS'         THEN 450.0
    END
FROM catalogo_sensores;

INSERT INTO dispositivos (mac_address, alias, usuario_id)
VALUES
    ('24:0A:C4:00:01:10', 'Invernadero Principal',
     (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com')),
    ('24:0A:C4:00:01:11', 'Huerto Exterior',
     (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com'));

-- ==========================================
-- INYECCIÓN MASIVA: 30 días, intervalo 15 min, dispositivo 1
-- Vector completo por fila (Wide Format)
-- ==========================================

INSERT INTO perfiles_medicion (
    tiempo, dispositivo_id,
    hum_tierra, temp_tierra, luz, lluvia, temp_aire, hum_aire, gas,
    ph, nitrogeno, fosforo, potasio
)
SELECT
    t,
    (SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'),
    round((random()*(85-40)+40)::numeric,2),
    round((random()*(28-18)+18)::numeric,2),
    round((random()*(60000-0)+0)::numeric,2),
    round((random()*(100-0)+0)::numeric,2),
    round((random()*(35-15)+15)::numeric,2),
    round((random()*(90-30)+30)::numeric,2),
    round((random()*(1000-300)+300)::numeric,2),
    round((random()*(8-5.5)+5.5)::numeric,2), -- PH
    round((random()*(50-10)+10)::numeric,2),  -- N
    round((random()*(30-5)+5)::numeric,2),    -- P
    round((random()*(40-10)+10)::numeric,2)   -- K
FROM generate_series(NOW()-INTERVAL'30 days', NOW(), INTERVAL'15 minutes') t;