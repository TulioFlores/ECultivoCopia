-- 0. Limpieza total (Asegura que el script corra desde cero siempre)
DROP MATERIALIZED VIEW IF EXISTS resumen_dispositivo;
DROP MATERIALIZED VIEW IF EXISTS alertas_por_severidad;
DROP FUNCTION IF EXISTS refresh_dashboard_views();

-- pg_cron es opcional: algunas imágenes de PostgreSQL no lo incluyen.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
        CREATE EXTENSION IF NOT EXISTS pg_cron;
    END IF;
END
$$;

DO $$
BEGIN
    IF to_regclass('cron.job') IS NOT NULL THEN
        IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'refresh_dashboard_views') THEN
            PERFORM cron.unschedule('refresh_dashboard_views');
        END IF;
    END IF;
END
$$;
DROP TABLE IF EXISTS actuadores CASCADE;
DROP TABLE IF EXISTS alertas CASCADE;
DROP TABLE IF EXISTS etiquetas_entrenamiento CASCADE;
DROP TABLE IF EXISTS predicciones_historial CASCADE;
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
    mfa_enabled BOOLEAN DEFAULT FALSE,
    mfa_secret TEXT,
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
    nombre_comun TEXT NOT NULL UNIQUE,
    region TEXT
);

-- 4. ESPECIE_NOMBRES (Relación N:M)
CREATE TABLE especie_nombres (
    especie_id UUID NOT NULL REFERENCES especies(id) ON DELETE CASCADE,
    nombre_comun_id UUID NOT NULL REFERENCES nombres_comunes(id) ON DELETE CASCADE,
    PRIMARY KEY (especie_id, nombre_comun_id)
);

-- 5. CATÁLOGO DE SENSORES
CREATE TABLE catalogo_sensores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    unidad_medida TEXT NOT NULL,
    magnitud TEXT NOT NULL
);

-- 6. PARÁMETROS ÓPTIMOS POR ESPECIE Y SENSOR (1 valor óptimo aislado)
CREATE TABLE especie_parametros (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    especie_id UUID NOT NULL REFERENCES especies(id) ON DELETE CASCADE,
    sensor_id UUID NOT NULL REFERENCES catalogo_sensores(id) ON DELETE CASCADE,
    valor_optimo DOUBLE PRECISION NOT NULL,
    UNIQUE (especie_id, sensor_id)
);

-- 7. DISPOSITIVOS
CREATE TABLE dispositivos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mac_address TEXT NOT NULL,
    alias TEXT,
    estado_activo BOOLEAN DEFAULT TRUE,
    usuario_id UUID REFERENCES usuarios(id),
    especie_id UUID REFERENCES especies(id),
    fecha_vinculacion TIMESTAMPTZ DEFAULT NOW(),
    image_url TEXT,
    ultima_conexion TIMESTAMPTZ
);

-- Índice único parcial: Solo permite UNA mac_address activa a la vez.
-- Esto permite que un dispositivo se pueda "eliminar" (estado_activo=false) y volver a registrar 
-- como una nueva planta manteniendo historiales separados.
CREATE UNIQUE INDEX idx_dispositivo_mac_activo ON dispositivos (mac_address) WHERE (estado_activo = TRUE);
CREATE INDEX idx_dispositivos_usuario_id_id ON dispositivos (usuario_id, id);

-- 8. PERFILES DE MEDICIÓN (Wide Format + Hipertabla)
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

-- 8b. Compresión automática: datos > 24h se comprimen (mantiene las últimas 24h sin comprimir)
ALTER TABLE perfiles_medicion SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'dispositivo_id',
    timescaledb.compress_orderby = 'tiempo DESC'
);

SELECT add_compression_policy('perfiles_medicion', INTERVAL '1 day');

-- 8c. Eliminación automática: chunks > 180 días se borran mensualmente
SELECT add_retention_policy('perfiles_medicion', INTERVAL '180 days');

-- 9. HISTORIAL DE PREDICCIONES (Salida del inference worker por MQTT)
-- Cada fila es una predicción del modelo, lista para re-entrenar con datos reales etiquetados.
CREATE TABLE predicciones_historial (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tiempo TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    prediccion TEXT NOT NULL,
    confianza DOUBLE PRECISION,
    accion_sugerida TEXT,
    horas_para_estres DOUBLE PRECISION,
    cluster_id INTEGER
);

CREATE INDEX ON predicciones_historial (dispositivo_id, tiempo DESC);

-- 10. ETIQUETAS DE ENTRENAMIENTO (Labels para ML supervisado)
-- Vinculadas al momento exacto de la lectura para construir (X, y)
CREATE TABLE etiquetas_entrenamiento (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tiempo TIMESTAMPTZ NOT NULL,
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    label TEXT NOT NULL,
    origen_alerta_id UUID
);

CREATE INDEX ON etiquetas_entrenamiento (dispositivo_id, tiempo DESC);

-- 11. ALERTAS
CREATE TABLE alertas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_hora TIMESTAMPTZ DEFAULT NOW(),
    tiempo_lectura_ref TIMESTAMPTZ NOT NULL,
    mensaje TEXT NOT NULL,
    severidad TEXT NOT NULL CHECK (severidad IN ('baja', 'media', 'alta', 'critica')),
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    sensor_codigo TEXT REFERENCES catalogo_sensores(codigo),
    valor_lectura DOUBLE PRECISION,
    leido BOOLEAN DEFAULT FALSE,
    titulo TEXT
);

CREATE INDEX idx_alertas_dispositivo_fecha ON alertas (dispositivo_id, fecha_hora DESC);
CREATE INDEX idx_alertas_dispositivo_leido ON alertas (dispositivo_id, leido);

-- 12. ACTUADORES
CREATE TABLE actuadores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL, -- 'bomba', 'led', etc.
    estado TEXT NOT NULL DEFAULT 'OFF',
    dispositivo_id UUID NOT NULL REFERENCES dispositivos(id),
    ultima_actualizacion TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(nombre, dispositivo_id)
);

-- Nota: Los datos de prueba (INSERTS) han sido movidos a seed.sql para mayor limpieza.

-- 13. RESTRICCIONES DE RANGO PARA SENSORES (aplicables a DBs existentes)
-- PostgreSQL aplica CHECK constraints solo a INSERT/UPDATE futuros, no afecta datos existentes.
ALTER TABLE perfiles_medicion
    ADD CONSTRAINT chk_hum_tierra  CHECK (hum_tierra BETWEEN 0 AND 100),
    ADD CONSTRAINT chk_luz        CHECK (luz BETWEEN 0 AND 150000),
    ADD CONSTRAINT chk_temp_aire  CHECK (temp_aire BETWEEN -10 AND 60),
    ADD CONSTRAINT chk_hum_aire   CHECK (hum_aire BETWEEN 0 AND 100),
    ADD CONSTRAINT chk_gas        CHECK (gas BETWEEN 0 AND 5000),
    ADD CONSTRAINT chk_ph         CHECK (ph BETWEEN 0 AND 14);

-- 14. MATERIALIZED VIEWS (Dashboard)

-- 14a. pg_cron para refresh automático (la extensión se inicializa al principio)

-- 14b. resumen_dispositivo: promedio de cada sensor por dispositivo en las últimas 24h,
--      última predicción, y estado del actuador.
CREATE MATERIALIZED VIEW resumen_dispositivo AS
SELECT
    d.id AS dispositivo_id,
    d.alias,
    d.mac_address,
    d.image_url,
    d.ultima_conexion,
    e.nombre_cientifico,
    (SELECT nc.nombre_comun
     FROM nombres_comunes nc
     JOIN especie_nombres en ON nc.id = en.nombre_comun_id
     WHERE en.especie_id = e.id
     LIMIT 1) AS nombre_comun,

    -- Promedios de sensores (últimas 24h)
    ROUND(AVG(pm.hum_tierra)::numeric, 2)::double precision   AS avg_hum_tierra,
    ROUND(AVG(pm.temp_tierra)::numeric, 2)::double precision  AS avg_temp_tierra,
    ROUND(AVG(pm.luz)::numeric, 2)::double precision          AS avg_luz,
    ROUND(AVG(pm.lluvia)::numeric, 2)::double precision       AS avg_lluvia,
    ROUND(AVG(pm.temp_aire)::numeric, 2)::double precision    AS avg_temp_aire,
    ROUND(AVG(pm.hum_aire)::numeric, 2)::double precision     AS avg_hum_aire,
    ROUND(AVG(pm.gas)::numeric, 2)::double precision          AS avg_gas,
    ROUND(AVG(pm.ph)::numeric, 2)::double precision           AS avg_ph,
    ROUND(AVG(pm.nitrogeno)::numeric, 2)::double precision    AS avg_nitrogeno,
    ROUND(AVG(pm.fosforo)::numeric, 2)::double precision      AS avg_fosforo,
    ROUND(AVG(pm.potasio)::numeric, 2)::double precision      AS avg_potasio,
    ROUND(AVG(pm.conductividad)::numeric, 2)::double precision AS avg_conductividad,
    ROUND(AVG(pm.salinidad)::numeric, 2)::double precision    AS avg_salinidad,
    COUNT(pm.*) AS lecturas_24h,

    -- Última predicción del modelo
    ph.prediccion AS ultima_prediccion,
    ph.confianza,
    ph.horas_para_estres,
    ph.cluster_id,

    -- Estado del actuador (más reciente por dispositivo)
    a.estado AS actuador_estado,
    a.tipo AS actuador_tipo,
    a.ultima_actualizacion AS actuador_actualizado

FROM dispositivos d
LEFT JOIN especies e ON d.especie_id = e.id
LEFT JOIN perfiles_medicion pm ON pm.dispositivo_id = d.id
    AND pm.tiempo > NOW() - INTERVAL '24 hours'
LEFT JOIN LATERAL (
    SELECT prediccion, confianza, horas_para_estres, cluster_id
    FROM predicciones_historial
    WHERE dispositivo_id = d.id
    ORDER BY tiempo DESC
    LIMIT 1
) ph ON TRUE
LEFT JOIN LATERAL (
    SELECT estado, tipo, ultima_actualizacion
    FROM actuadores
    WHERE dispositivo_id = d.id
    ORDER BY ultima_actualizacion DESC
    LIMIT 1
) a ON TRUE
WHERE d.estado_activo = TRUE
GROUP BY d.id, d.alias, d.mac_address, d.image_url, d.ultima_conexion,
         e.nombre_cientifico, e.id,
         ph.prediccion, ph.confianza, ph.horas_para_estres, ph.cluster_id,
         a.estado, a.tipo, a.ultima_actualizacion;

CREATE UNIQUE INDEX idx_resumen_dispositivo_id ON resumen_dispositivo (dispositivo_id);

-- 14c. alertas_por_severidad: conteo de alertas por severidad y dispositivo (últimos 30 días)
CREATE MATERIALIZED VIEW alertas_por_severidad AS
SELECT
    d.id AS dispositivo_id,
    d.alias,
    a.severidad,
    COUNT(*) AS total,
    COUNT(*) FILTER (WHERE NOT a.leido) AS sin_leer,
    MAX(a.fecha_hora) AS ultima_alerta
FROM dispositivos d
LEFT JOIN alertas a ON a.dispositivo_id = d.id
    AND a.fecha_hora > NOW() - INTERVAL '30 days'
WHERE d.estado_activo = TRUE
GROUP BY d.id, d.alias, a.severidad;

CREATE UNIQUE INDEX idx_alertas_severidad_idx ON alertas_por_severidad (dispositivo_id, severidad);

-- 14d. Función de refresh y job de pg_cron (cada 15 minutos)
CREATE OR REPLACE FUNCTION refresh_dashboard_views()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY resumen_dispositivo;
    REFRESH MATERIALIZED VIEW CONCURRENTLY alertas_por_severidad;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
    IF to_regclass('cron.job') IS NOT NULL THEN
        PERFORM cron.schedule(
            'refresh_dashboard_views',
            '*/15 * * * *',
            'SELECT refresh_dashboard_views()'
        );
    END IF;
END
$$;
