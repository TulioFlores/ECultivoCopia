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


-- ==========================================
-- 🌱 DATOS DE PRUEBA: SMART ECULTIVO
-- ==========================================

-- 1. Insertar un Usuario de prueba
-- (Nota: El password_hash normalmente se genera con bcrypt en Node.js, aquí ponemos uno simulado)
INSERT INTO usuarios (nombre, email, password_hash) 
VALUES (
    'Guillermo Agricultor', 
    'guillermo@smartecultivo.com', 
    '$2b$10$simulatedhashedpassword1234567890' 
);

-- 2. Insertar el Catálogo de Sensores
-- Usamos códigos cortos en mayúsculas que serán los que el ESP32 envíe por MQTT
INSERT INTO catalogo_sensores (codigo, nombre, unidad_medida) 
VALUES 
    ('HUM_TIERRA', 'Humedad de la Tierra', '%'),
    ('TEMP_TIERRA', 'Temperatura de la Tierra', '°C'),
    ('LUZ', 'Intensidad Lumínica', 'lux'),
    ('LLUVIA', 'Detección de Lluvia', '%'),       -- Puede ser % de humedad en la placa o boolean (1/0)
    ('TEMP_AIRE', 'Temperatura del Aire', '°C'), -- El clásico DHT11 o DHT22
    ('HUM_AIRE', 'Humedad del Aire', '%'),       -- El clásico DHT11 o DHT22
    ('GAS', 'Sensor de Gas (Calidad del Aire)', 'ppm'); -- El clásico MQ-135

-- 3. Insertar dos Dispositivos y vincularlos al usuario creado
-- Usamos una subconsulta para buscar el UUID del usuario por su email
INSERT INTO dispositivos (mac_address, alias, usuario_id) 
VALUES 
    (
        '24:0A:C4:00:01:10', -- MAC ficticia típica de un ESP32
        'Invernadero Principal', 
        (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com')
    ),
    (
        '24:0A:C4:00:01:11', 
        'Huerto Exterior', 
        (SELECT id FROM usuarios WHERE email = 'guillermo@smartecultivo.com')
    );

-- ==========================================
-- 🧪 (Opcional) Insertar una lectura de prueba 
-- ==========================================
-- Si quieres probar que la hipertabla funciona, ejecuta esto también:
INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
VALUES (
    NOW(), 
    24.5, -- 24.5 °C
    (SELECT id FROM dispositivos WHERE mac_address = '24:0A:C4:00:01:10'),
    (SELECT id FROM catalogo_sensores WHERE codigo = 'TEMP_AIRE')
);