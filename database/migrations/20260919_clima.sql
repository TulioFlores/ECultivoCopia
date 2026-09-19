-- Ejecutar el script completo en DBeaver, sobre la base de datos de ECultivo.
-- Migración aditiva: no elimina tablas, plantas ni mediciones. Reejecutable.
BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE TABLE IF NOT EXISTS ubicaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id),
    nombre VARCHAR(120) NOT NULL CHECK (length(trim(nombre)) > 0),
    latitud DOUBLE PRECISION NOT NULL CHECK (latitud BETWEEN -90 AND 90),
    longitud DOUBLE PRECISION NOT NULL CHECK (longitud BETWEEN -180 AND 180),
    zona_horaria VARCHAR(80) NOT NULL DEFAULT 'auto',
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id, usuario_id)
);
CREATE INDEX IF NOT EXISTS idx_ubicaciones_usuario ON ubicaciones(usuario_id);
ALTER TABLE dispositivos ADD COLUMN IF NOT EXISTS ubicacion_id UUID;
ALTER TABLE dispositivos ADD COLUMN IF NOT EXISTS tipo_espacio VARCHAR(16);
ALTER TABLE dispositivos ADD COLUMN IF NOT EXISTS recibe_lluvia BOOLEAN;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'dispositivos'::regclass AND conname = 'dispositivos_ubicacion_usuario_fk') THEN
        ALTER TABLE dispositivos ADD CONSTRAINT dispositivos_ubicacion_usuario_fk
            FOREIGN KEY (ubicacion_id, usuario_id) REFERENCES ubicaciones(id, usuario_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'dispositivos'::regclass AND conname = 'dispositivos_tipo_espacio_check') THEN
        ALTER TABLE dispositivos ADD CONSTRAINT dispositivos_tipo_espacio_check
            CHECK (tipo_espacio IS NULL OR tipo_espacio IN ('exterior', 'interior', 'invernadero'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'dispositivos'::regclass AND conname = 'dispositivos_lluvia_check') THEN
        ALTER TABLE dispositivos ADD CONSTRAINT dispositivos_lluvia_check
            CHECK (recibe_lluvia IS DISTINCT FROM TRUE OR tipo_espacio IS NOT DISTINCT FROM 'exterior');
    END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_dispositivos_ubicacion ON dispositivos(ubicacion_id);
COMMIT;

-- Verificación: las plantas anteriores conservan sus datos y ubicación NULL.
SELECT count(*) AS total_plantas, count(ubicacion_id) AS plantas_con_ubicacion FROM dispositivos;
