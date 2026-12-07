import mqtt from 'mqtt';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import fs from 'node:fs';

dotenv.config();
if (process.env.NODE_ENV !== 'production' && !fs.existsSync('/.dockerenv')) {
  dotenv.config({ path: '.env.local', override: true });
}

type Escenario = {
  nombre: string;
  temp_aire: () => number;
  hum_aire: () => number;
  hum_tierra: () => number;
  ph: () => number;
  luz: () => number;
  gas: () => number;
};

const DEFAULT_MAC = 'DE:AD:BE:EF:00:01';
const DEFAULT_INTERVAL_MS = 15_000;
const MIN_INTERVAL_MS = 5_000;
const MAX_INTERVAL_MS = 24 * 60 * 60 * 1000;
const SENSOR_TOPIC = 'cultivo/sensores';

const args = process.argv.slice(2);

const getArg = (name: string, fallback?: string) => {
  const prefix = `--${name}=`;
  const value = args.find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : fallback;
};

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomFloat = (min: number, max: number, decimals = 1) =>
  Number((Math.random() * (max - min) + min).toFixed(decimals));

const parseInterval = (value?: string) => {
  if (!value) return DEFAULT_INTERVAL_MS;

  const match = value.trim().match(/^(\d+(?:\.\d+)?)(ms|s|m)?$/i);
  if (!match) return DEFAULT_INTERVAL_MS;

  const amount = Number(match[1]);
  const unit = (match[2] || 'ms').toLowerCase();

  if (unit === 'm') return Math.round(amount * 60 * 1000);
  if (unit === 's') return Math.round(amount * 1000);
  return Math.round(amount);
};

const clampInterval = (value: number) =>
  Math.min(Math.max(value, MIN_INTERVAL_MS), MAX_INTERVAL_MS);

const signPayload = (payload: Record<string, unknown>) => {
  const secret = process.env.MEASUREMENT_HMAC_SECRET;
  if (!secret) return payload;

  const timestamp = Date.now();
  const unsignedPayload = {
    ...payload,
    timestamp_ms: timestamp,
  };
  const unsignedJson = JSON.stringify(unsignedPayload);
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${unsignedJson}`)
    .digest('hex');

  return {
    ...unsignedPayload,
    signature,
  };
};

const escenarios: Escenario[] = [
  {
    nombre: 'normal',
    temp_aire: () => randomInt(20, 25),
    hum_aire: () => randomInt(50, 65),
    hum_tierra: () => randomInt(60, 75),
    ph: () => randomFloat(6.0, 7.0),
    luz: () => randomInt(10_000, 25_000),
    gas: () => randomInt(300, 700),
  },
  {
    nombre: 'estres_hidrico',
    temp_aire: () => randomInt(32, 38),
    hum_aire: () => randomInt(40, 50),
    hum_tierra: () => randomInt(10, 25),
    ph: () => randomFloat(6.0, 7.0),
    luz: () => randomInt(20_000, 35_000),
    gas: () => randomInt(300, 700),
  },
  {
    nombre: 'exceso_humedad',
    temp_aire: () => randomInt(18, 22),
    hum_aire: () => randomInt(70, 85),
    hum_tierra: () => randomInt(90, 98),
    ph: () => randomFloat(6.0, 7.0),
    luz: () => randomInt(5_000, 15_000),
    gas: () => randomInt(300, 700),
  },
  {
    nombre: 'alerta_gas',
    temp_aire: () => randomInt(20, 25),
    hum_aire: () => randomInt(50, 65),
    hum_tierra: () => randomInt(60, 75),
    ph: () => randomFloat(6.0, 7.0),
    luz: () => randomInt(10_000, 25_000),
    gas: () => randomInt(3_200, 4_800),
  },
  {
    nombre: 'alerta_ph',
    temp_aire: () => randomInt(20, 25),
    hum_aire: () => randomInt(50, 65),
    hum_tierra: () => randomInt(60, 75),
    ph: () => randomFloat(1.5, 3.0),
    luz: () => randomInt(10_000, 25_000),
    gas: () => randomInt(300, 700),
  },
  {
    nombre: 'poca_luz',
    temp_aire: () => randomInt(15, 20),
    hum_aire: () => randomInt(50, 65),
    hum_tierra: () => randomInt(60, 75),
    ph: () => randomFloat(6.0, 7.0),
    luz: () => randomInt(100, 600),
    gas: () => randomInt(300, 700),
  },
];

const macAddress = getArg('mac', process.env.SIM_ESP32_MAC || DEFAULT_MAC)!;
const mqttHost = getArg('host', process.env.MQTT_HOST || 'localhost')!;
const mqttPort = Number(getArg('port', process.env.MQTT_PORT || '1883'));
let intervaloMs = clampInterval(parseInterval(getArg('interval', process.env.SIM_ESP32_INTERVAL)));
let escenarioIndex = 0;
const escenarioFijo = getArg('escenario', process.env.SIM_ESP32_ESCENARIO);
const escenarioFijoIndex = escenarioFijo ? escenarios.findIndex((e) => e.nombre === escenarioFijo) : -1;
if (escenarioFijo && escenarioFijoIndex < 0) {
  console.warn(`Escenario "${escenarioFijo}" no existe. Disponibles: ${escenarios.map((e) => e.nombre).join(', ')}`);
}
let timer: NodeJS.Timeout | null = null;

const client = mqtt.connect(`mqtt://${mqttHost}:${mqttPort}`, {
  clientId: `SIM_ESP32_ECultivo_${macAddress.replaceAll(':', '')}_${Date.now()}`,
});

const buildPayload = () => {
  const escenario = escenarioFijoIndex >= 0 ? escenarios[escenarioFijoIndex]! : escenarios[escenarioIndex]!;
  if (escenarioFijoIndex < 0) escenarioIndex = (escenarioIndex + 1) % escenarios.length;

  return {
    mac_address: macAddress,
    temp_aire: escenario.temp_aire(),
    hum_aire: escenario.hum_aire(),
    hum_tierra: escenario.hum_tierra(),
    temp_tierra: randomInt(15, 30),
    luz: escenario.luz(),
    lluvia: randomInt(0, 100),
    gas: escenario.gas(),
    ph: escenario.ph(),
    nitrogeno: randomInt(10, 60),
    fosforo: randomInt(5, 40),
    potasio: randomInt(50, 200),
    conductividad: randomInt(100, 2000),
    salinidad: randomFloat(0, 4.5),
    escenario: escenario.nombre,
  };
};

const publishStatus = (estado: string, detalle?: string) => {
  const topic = `cultivo/config/ack/${macAddress}`;
  const payload = {
    estado,
    intervalo_ms: intervaloMs,
    detalle,
    simulador: true,
  };

  client.publish(topic, JSON.stringify(payload));
};

const publishMeasurement = () => {
  const payload = buildPayload();
  const signedPayload = signPayload(payload);
  client.publish(SENSOR_TOPIC, JSON.stringify(signedPayload), (err) => {
    if (err) {
      console.error('Error publicando medicion:', err.message);
      return;
    }

    console.log(`[${new Date().toLocaleTimeString()}] ${payload.escenario} -> ${SENSOR_TOPIC}`, payload);
  });
};

const scheduleMeasurements = () => {
  if (timer) clearInterval(timer);
  timer = setInterval(publishMeasurement, intervaloMs);
};

const applyConfig = (message: string) => {
  try {
    const payload = JSON.parse(message);
    const nextInterval = Number(payload.intervalo_ms ?? Number(payload.intervalo_segundos) * 1000);

    if (!Number.isFinite(nextInterval)) {
      publishStatus('error', 'falta_intervalo');
      return;
    }

    if (nextInterval < MIN_INTERVAL_MS || nextInterval > MAX_INTERVAL_MS) {
      publishStatus('error', 'intervalo_fuera_de_rango');
      return;
    }

    intervaloMs = Math.round(nextInterval);
    scheduleMeasurements();
    publishStatus('ok');
    console.log(`Intervalo actualizado por MQTT: ${intervaloMs} ms`);
  } catch {
    publishStatus('error', 'json_invalido');
  }
};

client.on('connect', () => {
  const bombaTopic = `cultivo/bomba/${macAddress}`;
  const actuadoresTopic = `cultivo/actuadores/${macAddress}`;
  const configTopic = `cultivo/config/${macAddress}`;

  client.subscribe([bombaTopic, actuadoresTopic, configTopic, 'cultivo/config/todos'], (err) => {
    if (err) {
      console.error('Error suscribiendo topicos:', err.message);
      return;
    }

    console.log('Simulador ESP32 conectado');
    console.log(`MAC demo: ${macAddress}`);
    console.log(`Broker: mqtt://${mqttHost}:${mqttPort}`);
    console.log(`Publica en: ${SENSOR_TOPIC}`);
    console.log(`Escucha config en: ${configTopic}`);
    console.log(`Escucha actuadores en: ${actuadoresTopic}`);
    console.log(`Intervalo inicial: ${intervaloMs} ms`);
    publishStatus('conectado');
    publishMeasurement();
    scheduleMeasurements();
  });
});

client.on('message', (topic, buffer) => {
  const message = buffer.toString();

  if (topic === `cultivo/config/${macAddress}` || topic === 'cultivo/config/todos') {
    applyConfig(message);
    return;
  }

  if (topic === `cultivo/bomba/${macAddress}`) {
    console.log(`Comando de bomba recibido: ${message}`);
    return;
  }

  if (topic === `cultivo/actuadores/${macAddress}`) {
    try {
      const payload = JSON.parse(message);
      if (payload.accion === 'DOSIFICAR_RIEGO') {
        console.log(
          `Dosificacion recibida: ${payload.mililitros} ml durante ${payload.duracion_ms} ms`
        );
        return;
      }
      if (payload.accion === 'DOSIFICAR_FERTILIZANTE') {
        console.log(
          `Fertilizacion recibida: canal ${payload.canal}, ${payload.dosis_ml} ml durante ${payload.duracion_ms} ms`
        );
        return;
      }
    } catch {
      // Los comandos manuales llegan como texto plano.
    }

    console.log(`Comando de actuador recibido: ${message}`);
  }
});

client.on('error', (err) => {
  console.error('Error MQTT:', err.message);
});

const shutdown = () => {
  if (timer) clearInterval(timer);
  client.end(false, () => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
