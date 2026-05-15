-- 0. Limpieza total (Asegura que el script corra desde cero siempre)
DROP TABLE IF EXISTS alertas CASCADE;
DROP TABLE IF EXISTS etiquetas_entrenamiento CASCADE;
DROP TABLE IF EXISTS perfiles_medicion CASCADE;
DROP TABLE IF EXISTS dispositivos CASCADE;
DROP TABLE IF EXISTS especie_parametros CASCADE;
DROP TABLE IF EXISTS catalogo_sensores CASCADE;
DROP TABLE IF EXISTS especie_nombres CASCADE;
DROP TABLE IF EXISTS nombres_comunes CASCADE;
DROP TABLE IF EXISTS especies CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- 1. Extensión UUID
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
    mac_address TEXT NOT NULL,
    alias TEXT,
    estado_activo BOOLEAN DEFAULT TRUE,
    usuario_id UUID REFERENCES usuarios(id),
    especie_id UUID REFERENCES especies(id),
    fecha_vinculacion TIMESTAMPTZ DEFAULT NOW(),
    image_url TEXT
);

-- Índice único parcial: Solo permite UNA mac_address activa a la vez.
-- Esto permite que un dispositivo se pueda "eliminar" (estado_activo=false) y volver a registrar 
-- como una nueva planta manteniendo historiales separados.
CREATE UNIQUE INDEX idx_dispositivo_mac_activo ON dispositivos (mac_address) WHERE (estado_activo = TRUE);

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
    potasio DOUBLE PRECISION,
    conductividad DOUBLE PRECISION,
    salinidad DOUBLE PRECISION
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
    titulo TEXT,
    mensaje TEXT NOT NULL,
    severidad TEXT NOT NULL CHECK (severidad IN ('baja', 'media', 'alta', 'critica')),
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    sensor_codigo TEXT REFERENCES catalogo_sensores(codigo),
    valor_lectura DOUBLE PRECISION
);

-- 10. ACTUADORES
CREATE TABLE actuadores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL, -- 'bomba', 'led', etc.
    estado TEXT NOT NULL DEFAULT 'OFF',
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    ultima_actualizacion TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(nombre, dispositivo_id)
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

-- 1. INSERTAR ESPECIES (Cultivos comunes e importantes en México)
INSERT INTO especies (nombre_cientifico) VALUES
    ('Zea mays'),
    ('Phaseolus vulgaris'),
    ('Cucurbita pepo'),
    ('Persea americana'),
    ('Physalis philadelphica'),
    ('Opuntia ficus-indica'),
    ('Citrus × aurantiifolia'),
    ('Coriandrum sativum'),
    ('Allium cepa'),
    ('Cucumis sativus'),
    ('Citrullus lanatus'),
    ('Agave tequilana'),
    ('Carica papaya');

-- 2. INSERTAR NOMBRES COMUNES (Enfoque México 'MX')
INSERT INTO nombres_comunes (nombre_comun, region) VALUES
    ('Maíz', 'MX'),
    ('Elote', 'MX'),
    ('Frijol', 'MX'),
    ('Calabacita', 'MX'),
    ('Aguacate', 'MX'),
    ('Tomate verde', 'MX'),
    ('Tomatillo', 'MX'),
    ('Nopal', 'MX'),
    ('Limón', 'MX'),
    ('Cilantro', 'MX'),
    ('Cebolla', 'MX'),
    ('Pepino', 'MX'),
    ('Sandía', 'MX'),
    ('Agave azul', 'MX'),
    ('Papaya', 'MX');

-- 3. VINCULAR ESPECIES CON NOMBRES COMUNES
INSERT INTO especie_nombres (especie_id, nombre_comun_id) VALUES
    -- Zea mays (Tiene dos nombres comunes muy usados)
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Zea mays'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Maíz')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Zea mays'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Elote')),

    -- Phaseolus vulgaris
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Phaseolus vulgaris'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Frijol')),

    -- Cucurbita pepo
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cucurbita pepo'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Calabacita')),

    -- Persea americana
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Persea americana'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Aguacate')),

    -- Physalis philadelphica (Tiene variaciones regionales dentro de MX)
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Physalis philadelphica'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tomate verde')),
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Physalis philadelphica'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Tomatillo')),

    -- Opuntia ficus-indica
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Opuntia ficus-indica'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Nopal')),

    -- Citrus × aurantiifolia
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × aurantiifolia'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Limón')),

    -- Coriandrum sativum
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Coriandrum sativum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cilantro')),

    -- Allium cepa
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Allium cepa'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cebolla')),

    -- Cucumis sativus
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Cucumis sativus'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Pepino')),

    -- Citrullus lanatus
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Citrullus lanatus'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Sandía')),

    -- Agave tequilana
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Agave tequilana'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Agave azul')),

    -- Carica papaya
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Carica papaya'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Papaya'));

-- 1. INSERTAR ESPECIES 
INSERT INTO especies (nombre_cientifico) VALUES
    ('Mangifera indica'),
    ('Fragaria × ananassa'),
    ('Sorghum bicolor'),
    ('Saccharum officinarum'),
    ('Coffea arabica'),
    ('Theobroma cacao'),
    ('Solanum tuberosum'),
    ('Daucus carota'),
    ('Brassica oleracea var. botrytis'),
    ('Brassica oleracea var. italica'),
    ('Spinacia oleracea'),
    ('Raphanus sativus'),
    ('Amaranthus hypochondriacus'),
    ('Vanilla planifolia'),
    ('Gossypium hirsutum'),
    ('Medicago sativa'),
    ('Avena sativa');

-- 2. INSERTAR NOMBRES COMUNES (Enfoque México 'MX')
INSERT INTO nombres_comunes (nombre_comun, region) VALUES
    ('Mango', 'MX'),
    ('Fresa', 'MX'),
    ('Sorgo', 'MX'),
    ('Caña de azúcar', 'MX'),
    ('Café', 'MX'),
    ('Cacao', 'MX'),
    ('Papa', 'MX'),
    ('Zanahoria', 'MX'),
    ('Coliflor', 'MX'),
    ('Brócoli', 'MX'),
    ('Espinaca', 'MX'),
    ('Rábano', 'MX'),
    ('Amaranto', 'MX'),
    ('Vainilla', 'MX'),
    ('Algodón', 'MX'),
    ('Alfalfa', 'MX'),
    ('Avena', 'MX');

-- 3. VINCULAR ESPECIES CON NOMBRES COMUNES
INSERT INTO especie_nombres (especie_id, nombre_comun_id) VALUES
    -- Mangifera indica
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Mangifera indica'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Mango')),

    -- Fragaria × ananassa
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Fragaria × ananassa'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Fresa')),

    -- Sorghum bicolor
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Sorghum bicolor'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Sorgo')),

    -- Saccharum officinarum
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Saccharum officinarum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Caña de azúcar')),

    -- Coffea arabica
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Coffea arabica'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Café')),

    -- Theobroma cacao
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Theobroma cacao'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Cacao')),

    -- Solanum tuberosum
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Solanum tuberosum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Papa')),

    -- Daucus carota
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Daucus carota'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Zanahoria')),

    -- Brassica oleracea var. botrytis
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Brassica oleracea var. botrytis'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Coliflor')),

    -- Brassica oleracea var. italica
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Brassica oleracea var. italica'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Brócoli')),

    -- Spinacia oleracea
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Spinacia oleracea'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Espinaca')),

    -- Raphanus sativus
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Raphanus sativus'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Rábano')),

    -- Amaranthus hypochondriacus
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Amaranthus hypochondriacus'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Amaranto')),

    -- Vanilla planifolia
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Vanilla planifolia'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Vainilla')),

    -- Gossypium hirsutum
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Gossypium hirsutum'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Algodón')),

    -- Medicago sativa
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Medicago sativa'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Alfalfa')),

    -- Avena sativa
    ((SELECT id FROM especies WHERE nombre_cientifico = 'Avena sativa'),
     (SELECT id FROM nombres_comunes WHERE nombre_comun = 'Avena'));
         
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
FROM catalogo_sensores
WHERE codigo IN ('TEMP_AIRE', 'TEMP_TIERRA', 'HUM_TIERRA', 'HUM_AIRE', 'LUZ', 'LLUVIA', 'GAS');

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
FROM catalogo_sensores
WHERE codigo IN ('TEMP_AIRE', 'TEMP_TIERRA', 'HUM_TIERRA', 'HUM_AIRE', 'LUZ', 'LLUVIA', 'GAS');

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
FROM catalogo_sensores
WHERE codigo IN ('TEMP_AIRE', 'TEMP_TIERRA', 'HUM_TIERRA', 'HUM_AIRE', 'LUZ', 'LLUVIA', 'GAS');

INSERT INTO dispositivos (mac_address, alias, usuario_id, especie_id)
VALUES
    ('24:0A:C4:00:01:10', 'Invernadero Principal',
     (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com'),
     (SELECT id FROM especies WHERE nombre_cientifico = 'Solanum lycopersicum')),
    ('24:0A:C4:00:01:11', 'Huerto Exterior',
     (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com'),
     (SELECT id FROM especies WHERE nombre_cientifico = 'Capsicum annuum'));

-- ==========================================
-- INYECCIÓN MASIVA: 30 días, intervalo 15 min
-- ==========================================

-- Dispositivo 1 (Tomate)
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
    round((random()*(8-5.5)+5.5)::numeric,2),
    round((random()*(50-10)+10)::numeric,2),
    round((random()*(30-5)+5)::numeric,2),
    round((random()*(40-10)+10)::numeric,2)
FROM generate_series(NOW()-INTERVAL'30 days', NOW(), INTERVAL'15 minutes') t;

-- Dispositivo 2 (Pimiento)
INSERT INTO perfiles_medicion (
    tiempo, dispositivo_id,
    hum_tierra, temp_tierra, luz, lluvia, temp_aire, hum_aire, gas,
    ph, nitrogeno, fosforo, potasio
)
SELECT
    t,
    (SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:11'),
    round((random()*(75-30)+30)::numeric,2),
    round((random()*(25-15)+15)::numeric,2),
    round((random()*(50000-0)+0)::numeric,2),
    round((random()*(100-0)+0)::numeric,2),
    round((random()*(30-10)+10)::numeric,2),
    round((random()*(80-40)+40)::numeric,2),
    round((random()*(800-200)+200)::numeric,2),
    round((random()*(7-5)+5)::numeric,2),
    round((random()*(40-5)+5)::numeric,2),
    round((random()*(25-2)+2)::numeric,2),
    round((random()*(35-5)+5)::numeric,2)
FROM generate_series(NOW()-INTERVAL'30 days', NOW(), INTERVAL'15 minutes') t;

-- ==========================================
-- ETIQUETAS DE ENTRENAMIENTO (ML)
-- ==========================================
INSERT INTO etiquetas_entrenamiento (tiempo, dispositivo_id, label)
SELECT 
    tiempo, 
    dispositivo_id, 
    CASE WHEN hum_tierra < 45 THEN 'Estrés Hídrico' ELSE 'Normal' END
FROM perfiles_medicion 
WHERE tiempo > NOW() - INTERVAL '1 day'
LIMIT 50;

-- ==========================================
-- ALERTAS DE EJEMPLO
-- ==========================================
INSERT INTO alertas (fecha_hora, tiempo_lectura_ref, mensaje, severidad, dispositivo_id, sensor_codigo, valor_lectura)
VALUES 
    (NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours', 'Humedad de tierra críticamente baja en Invernadero', 'alta', 
     (SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), 'HUM_TIERRA', 38.5),
    (NOW() - INTERVAL '5 hours', NOW() - INTERVAL '5 hours', 'Temperatura ambiente elevada detectada', 'media', 
     (SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:11'), 'TEMP_AIRE', 32.1),
    (NOW() - INTERVAL '10 hours', NOW() - INTERVAL '10 hours', 'Fuga de gas detectada (Nivel bajo)', 'critica', 
     (SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'), 'GAS', 850.0);