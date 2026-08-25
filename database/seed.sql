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
    ('POTASIO',     'Potasio (K)',                     'mg/kg', 'nutrientes'),
    ('CONDUCTIVIDAD','Conductividad Eléctrica (EC)',   'µS/cm', 'quimica'),
    ('SALINIDAD',   'Salinidad',                       'dS/m',  'quimica');

-- ==========================================
-- PARAMETROS OPTIMOS POR ESPECIE (13 sensores x 64 especies = 832)
-- Fuente: FAO EcoCrop (temp, pH, luz, lluvia, salinidad) + referencias agronomicas.
-- Generado por database/generar_parametros.py -- respaldo: database/parametros_optimos.csv
-- Requiere database/especies.sql ejecutado antes (FK a especies).
-- ==========================================
INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus undatus'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 45),
        ('TEMP_TIERRA', 21),
        ('LUZ', 65000),
        ('LLUVIA', 17.2),
        ('TEMP_AIRE', 23),
        ('HUM_AIRE', 50),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 15),
        ('FOSFORO', 20),
        ('POTASIO', 120),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus costaricensis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 45),
        ('TEMP_TIERRA', 26),
        ('LUZ', 60000),
        ('LLUVIA', 3),
        ('TEMP_AIRE', 28),
        ('HUM_AIRE', 50),
        ('GAS', 450),
        ('PH', 7),
        ('NITROGENO', 15),
        ('FOSFORO', 20),
        ('POTASIO', 120),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Selenicereus megalanthus'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 45),
        ('TEMP_TIERRA', 26),
        ('LUZ', 60000),
        ('LLUVIA', 3),
        ('TEMP_AIRE', 28),
        ('HUM_AIRE', 50),
        ('GAS', 450),
        ('PH', 7),
        ('NITROGENO', 15),
        ('FOSFORO', 20),
        ('POTASIO', 120),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Opuntia ficus-indica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 40),
        ('TEMP_TIERRA', 20),
        ('LUZ', 50000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 22),
        ('HUM_AIRE', 50),
        ('GAS', 450),
        ('PH', 7.2),
        ('NITROGENO', 15),
        ('FOSFORO', 20),
        ('POTASIO', 120),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Myrtillocactus geometrizans'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 45),
        ('TEMP_TIERRA', 26),
        ('LUZ', 60000),
        ('LLUVIA', 3),
        ('TEMP_AIRE', 28),
        ('HUM_AIRE', 50),
        ('GAS', 450),
        ('PH', 7),
        ('NITROGENO', 15),
        ('FOSFORO', 20),
        ('POTASIO', 120),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Stenocereus thurberi'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 45),
        ('TEMP_TIERRA', 26),
        ('LUZ', 60000),
        ('LLUVIA', 3),
        ('TEMP_AIRE', 28),
        ('HUM_AIRE', 50),
        ('GAS', 450),
        ('PH', 7),
        ('NITROGENO', 15),
        ('FOSFORO', 20),
        ('POTASIO', 120),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Malus domestica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 18.5),
        ('LUZ', 50000),
        ('LLUVIA', 14),
        ('TEMP_AIRE', 20.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Pyrus communis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 25.5),
        ('LUZ', 65000),
        ('LLUVIA', 5.5),
        ('TEMP_AIRE', 27.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Prunus persica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 24.5),
        ('LUZ', 65000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 26.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 5.9),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Prunus persica var. nucipersica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 24.5),
        ('LUZ', 65000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 26.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 5.9),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Prunus armeniaca'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 22.5),
        ('LUZ', 65000),
        ('LLUVIA', 9),
        ('TEMP_AIRE', 24.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.8),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Prunus domestica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 23.5),
        ('LUZ', 65000),
        ('LLUVIA', 10),
        ('TEMP_AIRE', 25.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 5.8),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Prunus salicina'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 24),
        ('LUZ', 65000),
        ('LLUVIA', 6.2),
        ('TEMP_AIRE', 26),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Prunus avium'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 21),
        ('LUZ', 65000),
        ('LLUVIA', 5),
        ('TEMP_AIRE', 23),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Cydonia oblonga'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 18),
        ('LUZ', 50000),
        ('LLUVIA', 6),
        ('TEMP_AIRE', 20),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.2),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Prunus dulcis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 21.5),
        ('LUZ', 65000),
        ('LLUVIA', 5.5),
        ('TEMP_AIRE', 23.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.8),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Juglans regia'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 20.5),
        ('LUZ', 65000),
        ('LLUVIA', 10.5),
        ('TEMP_AIRE', 22.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Carya illinoinensis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 23),
        ('LUZ', 65000),
        ('LLUVIA', 7),
        ('TEMP_AIRE', 25),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.2),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Ficus carica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 19),
        ('LUZ', 50000),
        ('LLUVIA', 9),
        ('TEMP_AIRE', 21),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Punica granatum'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 25.5),
        ('LUZ', 65000),
        ('LLUVIA', 8.5),
        ('TEMP_AIRE', 27.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 7),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Eriobotrya japonica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 22),
        ('LUZ', 25000),
        ('LLUVIA', 9),
        ('TEMP_AIRE', 24),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Crataegus mexicana'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 22),
        ('LUZ', 50000),
        ('LLUVIA', 5),
        ('TEMP_AIRE', 24),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Morus alba'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 22),
        ('LUZ', 65000),
        ('LLUVIA', 14),
        ('TEMP_AIRE', 24),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Diospyros kaki'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 23.5),
        ('LUZ', 65000),
        ('LLUVIA', 11.5),
        ('TEMP_AIRE', 25.5),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × limon'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 19.5),
        ('LUZ', 65000),
        ('LLUVIA', 14.5),
        ('TEMP_AIRE', 21.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.8),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × sinensis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 23),
        ('LUZ', 65000),
        ('LLUVIA', 14),
        ('TEMP_AIRE', 25),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 5.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Citrus reticulata'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 26.5),
        ('LUZ', 65000),
        ('LLUVIA', 13),
        ('TEMP_AIRE', 28.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.4),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × paradisi'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 23),
        ('LUZ', 65000),
        ('LLUVIA', 17),
        ('TEMP_AIRE', 25),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.9),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Citrus × aurantium'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 25.5),
        ('LUZ', 65000),
        ('LLUVIA', 11),
        ('TEMP_AIRE', 27.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Ananas comosus'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 23.5),
        ('LUZ', 25000),
        ('LLUVIA', 14.5),
        ('TEMP_AIRE', 25.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.2),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Musa × paradisiaca'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 28),
        ('LUZ', 50000),
        ('LLUVIA', 17),
        ('TEMP_AIRE', 30),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Carica papaya'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 23.5),
        ('LUZ', 50000),
        ('LLUVIA', 18),
        ('TEMP_AIRE', 25.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.2),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Mangifera indica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25),
        ('LUZ', 65000),
        ('LLUVIA', 8.5),
        ('TEMP_AIRE', 27),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Persea americana'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25),
        ('LUZ', 65000),
        ('LLUVIA', 10.5),
        ('TEMP_AIRE', 27),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Psidium guajava'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 24.5),
        ('LUZ', 50000),
        ('LLUVIA', 18),
        ('TEMP_AIRE', 26.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Pouteria sapota'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25),
        ('LUZ', 25000),
        ('LLUVIA', 20),
        ('TEMP_AIRE', 27),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.2),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Diospyros nigra'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 21.5),
        ('LUZ', 50000),
        ('LLUVIA', 12),
        ('TEMP_AIRE', 23.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Casimiroa edulis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 20),
        ('LUZ', 50000),
        ('LLUVIA', 20),
        ('TEMP_AIRE', 22),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 7.2),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Manilkara zapota'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25),
        ('LUZ', 65000),
        ('LLUVIA', 10.5),
        ('TEMP_AIRE', 27),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Annona muricata'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 23),
        ('LUZ', 50000),
        ('LLUVIA', 15),
        ('TEMP_AIRE', 25),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Annona cherimola'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 19),
        ('LUZ', 50000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 21),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.8),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Annona squamosa'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 24.5),
        ('LUZ', 50000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 26.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 7.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Tamarindus indica'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25.5),
        ('LUZ', 50000),
        ('LLUVIA', 17),
        ('TEMP_AIRE', 27.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Passiflora edulis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 23),
        ('LUZ', 50000),
        ('LLUVIA', 12.5),
        ('TEMP_AIRE', 25),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 7),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Litchi chinensis'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25.5),
        ('LUZ', 50000),
        ('LLUVIA', 11.5),
        ('TEMP_AIRE', 27.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Cocos nucifera'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 26),
        ('LUZ', 65000),
        ('LLUVIA', 16),
        ('TEMP_AIRE', 28),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Averrhoa carambola'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25),
        ('LUZ', 12000),
        ('LLUVIA', 14),
        ('TEMP_AIRE', 27),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Malpighia emarginata'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25),
        ('LUZ', 65000),
        ('LLUVIA', 14.5),
        ('TEMP_AIRE', 27),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Actinidia deliciosa'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 23.5),
        ('LUZ', 65000),
        ('LLUVIA', 9),
        ('TEMP_AIRE', 25.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Spondias purpurea'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 23),
        ('LUZ', 65000),
        ('LLUVIA', 7.5),
        ('TEMP_AIRE', 25),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Byrsonima crassifolia'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 26),
        ('LUZ', 60000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 28),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Phoenix dactylifera'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 33.5),
        ('LUZ', 65000),
        ('LLUVIA', 1),
        ('TEMP_AIRE', 35.5),
        ('HUM_AIRE', 75),
        ('GAS', 450),
        ('PH', 7.2),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Fragaria × ananassa'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 65),
        ('TEMP_TIERRA', 15.5),
        ('LUZ', 50000),
        ('LLUVIA', 5.5),
        ('TEMP_AIRE', 17.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.4),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Rubus idaeus'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 18),
        ('LUZ', 50000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 20),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Rubus fruticosus'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 18),
        ('LUZ', 35000),
        ('LLUVIA', 6),
        ('TEMP_AIRE', 20),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Vaccinium corymbosum'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 22),
        ('LUZ', 65000),
        ('LLUVIA', 8),
        ('TEMP_AIRE', 24),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 4.5),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Sambucus nigra'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 15),
        ('LUZ', 50000),
        ('LLUVIA', 20),
        ('TEMP_AIRE', 17),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.8),
        ('NITROGENO', 20),
        ('FOSFORO', 25),
        ('POTASIO', 150),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Solanum lycopersicum'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 21.5),
        ('LUZ', 50000),
        ('LLUVIA', 7.5),
        ('TEMP_AIRE', 23.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.2),
        ('NITROGENO', 35),
        ('FOSFORO', 45),
        ('POTASIO', 220),
        ('CONDUCTIVIDAD', 2.5),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Capsicum annuum'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 21.5),
        ('LUZ', 65000),
        ('LLUVIA', 7.2),
        ('TEMP_AIRE', 23.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.2),
        ('NITROGENO', 35),
        ('FOSFORO', 40),
        ('POTASIO', 200),
        ('CONDUCTIVIDAD', 2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Lactuca sativa'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 14.5),
        ('LUZ', 50000),
        ('LLUVIA', 10.5),
        ('TEMP_AIRE', 16.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 35),
        ('FOSFORO', 40),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 1.4),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Citrullus lanatus'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 25.5),
        ('LUZ', 65000),
        ('LLUVIA', 4),
        ('TEMP_AIRE', 27.5),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 35),
        ('FOSFORO', 40),
        ('POTASIO', 220),
        ('CONDUCTIVIDAD', 2.2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Cucumis melo'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 22),
        ('LUZ', 65000),
        ('LLUVIA', 9.5),
        ('TEMP_AIRE', 24),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.8),
        ('NITROGENO', 35),
        ('FOSFORO', 40),
        ('POTASIO', 220),
        ('CONDUCTIVIDAD', 2.2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Cucumis sativus'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 60),
        ('TEMP_TIERRA', 23),
        ('LUZ', 65000),
        ('LLUVIA', 9),
        ('TEMP_AIRE', 25),
        ('HUM_AIRE', 65),
        ('GAS', 450),
        ('PH', 6.8),
        ('NITROGENO', 35),
        ('FOSFORO', 40),
        ('POTASIO', 220),
        ('CONDUCTIVIDAD', 2.2),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Vitis vinifera'),
    cs.id,
    v.valor_optimo
FROM (VALUES
        ('HUM_TIERRA', 55),
        ('TEMP_TIERRA', 22),
        ('LUZ', 60000),
        ('LLUVIA', 5.8),
        ('TEMP_AIRE', 24),
        ('HUM_AIRE', 60),
        ('GAS', 450),
        ('PH', 6.5),
        ('NITROGENO', 25),
        ('FOSFORO', 30),
        ('POTASIO', 180),
        ('CONDUCTIVIDAD', 1.8),
        ('SALINIDAD', 2)
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;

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
    ph, nitrogeno, fosforo, potasio, conductividad, salinidad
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
    round((random()*(40-10)+10)::numeric,2),
    round((random()*(2000-100)+100)::numeric,2),
    round((random()*(4.5-0.2)+0.2)::numeric,2)
FROM generate_series(NOW()-INTERVAL'30 days', NOW(), INTERVAL'15 minutes') t;

-- Dispositivo 2 (Pimiento)
INSERT INTO perfiles_medicion (
    tiempo, dispositivo_id,
    hum_tierra, temp_tierra, luz, lluvia, temp_aire, hum_aire, gas,
    ph, nitrogeno, fosforo, potasio, conductividad, salinidad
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
    round((random()*(35-5)+5)::numeric,2),
    round((random()*(1800-100)+100)::numeric,2),
    round((random()*(3.5-0.1)+0.1)::numeric,2)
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
