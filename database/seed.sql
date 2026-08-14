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

-- Asegurar que existan las especies usadas por los parámetros óptimos
INSERT INTO especies (nombre_cientifico) VALUES
    ('Solanum lycopersicum'),
    ('Capsicum annuum'),
    ('Lactuca sativa')
ON CONFLICT (nombre_cientifico) DO NOTHING;

INSERT INTO nombres_comunes (nombre_comun) VALUES
    ('Tomate'), ('Chile'), ('Lechuga')
ON CONFLICT (nombre_comun) DO NOTHING;

INSERT INTO especie_nombres (especie_id, nombre_comun_id)
SELECT e.id, nc.id
FROM especies e
JOIN nombres_comunes nc
  ON nc.nombre_comun = CASE e.nombre_cientifico
       WHEN 'Solanum lycopersicum' THEN 'Tomate'
       WHEN 'Capsicum annuum' THEN 'Chile'
       WHEN 'Lactuca sativa' THEN 'Lechuga'
     END
ON CONFLICT DO NOTHING;
         
INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Solanum lycopersicum'),
    id,
    CASE codigo
        WHEN 'TEMP_AIRE'    THEN 23.0
        WHEN 'TEMP_TIERRA'  THEN 21.0
        WHEN 'HUM_TIERRA'   THEN 65.0
        WHEN 'HUM_AIRE'     THEN 65.0
        WHEN 'LUZ'          THEN 35000.0
        WHEN 'LLUVIA'       THEN 5.0
        WHEN 'GAS'          THEN 450.0
        WHEN 'PH'           THEN 6.5
        WHEN 'NITROGENO'    THEN 30.0
        WHEN 'FOSFORO'      THEN 25.0
        WHEN 'POTASIO'      THEN 30.0
        WHEN 'CONDUCTIVIDAD' THEN 1800.0
        WHEN 'SALINIDAD'    THEN 1.2
    END
FROM catalogo_sensores
WHERE codigo IN ('TEMP_AIRE', 'TEMP_TIERRA', 'HUM_TIERRA', 'HUM_AIRE', 'LUZ', 'LLUVIA', 'GAS',
                 'PH', 'NITROGENO', 'FOSFORO', 'POTASIO', 'CONDUCTIVIDAD', 'SALINIDAD');

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Capsicum annuum'),
    id,
    CASE codigo
        WHEN 'TEMP_AIRE'    THEN 26.0
        WHEN 'TEMP_TIERRA'  THEN 24.0
        WHEN 'HUM_TIERRA'   THEN 60.0
        WHEN 'HUM_AIRE'     THEN 60.0
        WHEN 'LUZ'          THEN 40000.0
        WHEN 'LLUVIA'       THEN 4.0
        WHEN 'GAS'          THEN 450.0
        WHEN 'PH'           THEN 6.2
        WHEN 'NITROGENO'    THEN 25.0
        WHEN 'FOSFORO'      THEN 20.0
        WHEN 'POTASIO'      THEN 25.0
        WHEN 'CONDUCTIVIDAD' THEN 1500.0
        WHEN 'SALINIDAD'    THEN 1.0
    END
FROM catalogo_sensores
WHERE codigo IN ('TEMP_AIRE', 'TEMP_TIERRA', 'HUM_TIERRA', 'HUM_AIRE', 'LUZ', 'LLUVIA', 'GAS',
                 'PH', 'NITROGENO', 'FOSFORO', 'POTASIO', 'CONDUCTIVIDAD', 'SALINIDAD');

INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = 'Lactuca sativa'),
    id,
    CASE codigo
        WHEN 'TEMP_AIRE'    THEN 18.0
        WHEN 'TEMP_TIERRA'  THEN 17.0
        WHEN 'HUM_TIERRA'   THEN 70.0
        WHEN 'HUM_AIRE'     THEN 70.0
        WHEN 'LUZ'          THEN 20000.0
        WHEN 'LLUVIA'       THEN 6.0
        WHEN 'GAS'          THEN 450.0
        WHEN 'PH'           THEN 6.8
        WHEN 'NITROGENO'    THEN 20.0
        WHEN 'FOSFORO'      THEN 15.0
        WHEN 'POTASIO'      THEN 20.0
        WHEN 'CONDUCTIVIDAD' THEN 1200.0
        WHEN 'SALINIDAD'    THEN 0.8
    END
FROM catalogo_sensores
WHERE codigo IN ('TEMP_AIRE', 'TEMP_TIERRA', 'HUM_TIERRA', 'HUM_AIRE', 'LUZ', 'LLUVIA', 'GAS',
                 'PH', 'NITROGENO', 'FOSFORO', 'POTASIO', 'CONDUCTIVIDAD', 'SALINIDAD');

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
