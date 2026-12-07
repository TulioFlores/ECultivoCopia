import db from '../config/db.js';
import type { SensorData } from '../types/index.js';
import { getIO } from '../socket.js';
import axios from 'axios';
import { controlBombas } from './controlBombas.instance.js';
import { DispositivoModel } from '../models/Dispositivo.model.js';
import { AlertaModel } from '../models/Alerta.model.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://ml_service:8000';

// ---------- BUFFER POR DISPOSITIVO ----------
// Se promedia antes de llamar al ML para suavizar espasmos.

const BATCH_THRESHOLD = 10;   // flush inmediato al alcanzar estas lecturas
const DEBOUNCE_MS = 30_000;   // flush forzado después de 30 s sin flush

const dataBuffer:    Record<string, SensorData[]> = {};
const deviceMeta:    Record<string, { mac: string; alias: string }> = {};
const debounceTimers: Record<string, ReturnType<typeof setTimeout> | null> = {};

// Estado efímero y deliberadamente conservador del modo demostración.
// Los umbrales son provisionales: se calibrarán con tierra seca/húmeda.
const DEMO_LOW = Number(process.env.DEMO_HUMEDAD_BAJA ?? 45);
const DEMO_OK = Number(process.env.DEMO_HUMEDAD_SUFFICIENTE ?? 55);
const DEMO_LOW_READINGS = 3;
const DEMO_OK_READINGS = 2;
const DEMO_WATER_PULSE_MS = 3_000;
const DEMO_NUTRIENT_PULSE_MS = 1_000;
const DEMO_MAX_NUTRIENT_PULSES = 3;
const demoState = new Map<string, { low: number; ok: number; next: number; pulses: number; running: Promise<void> | null }>();

const SENSOR_KEYS = [
    'temp_aire', 'hum_aire', 'hum_tierra', 'temp_tierra', 'luz', 'lluvia',
    'gas', 'ph', 'conductividad', 'nitrogeno', 'fosforo', 'potasio', 'salinidad',
];

function calcularPromedio(lecturas: SensorData[], key: string): number | null {
    const vals = lecturas
        .map(l => l[key] as number | undefined)
        .filter((v): v is number => v != null && !isNaN(v));
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

function calcularPromedios(lecturas: SensorData[]): Record<string, number> {
    const out: Record<string, number> = {};
    for (const key of SENSOR_KEYS) {
        const v = calcularPromedio(lecturas, key);
        if (v !== null) out[key] = v;
    }
    return out;
}

async function procesarDemostracion(dispositivoId: string, mac: string, humedad: unknown) {
    const value = Number(humedad);
    if (!Number.isFinite(value)) return;
    const state = demoState.get(dispositivoId) ?? { low: 0, ok: 0, next: 0, pulses: 0, running: null };
    if (value >= DEMO_OK) state.ok += 1; else state.ok = 0;
    if (value <= DEMO_LOW) state.low += 1; else if (value > DEMO_LOW) state.low = 0;

    // La humedad suficiente cancela la secuencia y apaga todo lo que pudiera quedar activo.
    if (state.ok >= DEMO_OK_READINGS) {
        state.low = 0; state.next = 0; state.pulses = 0;
        if (!state.running) {
            state.running = Promise.all(['B_NORMAL', 'B1', 'B2', 'B3'].map(bomba =>
                controlBombas.ejecutar({ mac, bomba, accion: 'OFF', origen: 'ia' }).catch(() => {}))).then(() => {}).finally(() => { state.running = null; });
        }
        demoState.set(dispositivoId, state);
        return;
    }
    if (state.low < DEMO_LOW_READINGS || state.running || state.pulses >= DEMO_MAX_NUTRIENT_PULSES || state.next > Date.now()) {
        demoState.set(dispositivoId, state); return;
    }

    const bomba = state.next === 0 ? 'B_NORMAL' : ['B1', 'B2', 'B3'][state.next - 1];
    if (!bomba) return;
    state.next += 1;
    if (bomba !== 'B_NORMAL') state.pulses += 1;
    state.running = controlBombas.ejecutar({ mac, bomba, accion: 'DOSIS', duracion: bomba === 'B_NORMAL' ? DEMO_WATER_PULSE_MS : DEMO_NUTRIENT_PULSE_MS, origen: 'ia' })
        .catch(error => console.error(`[DEMO] Pulso ${bomba} no aplicado:`, error instanceof Error ? error.message : error))
        .finally(() => { state.running = null; state.next = Math.min(state.next, 4); state.next = state.next === 4 ? 0 : state.next; });
    demoState.set(dispositivoId, state);
}

// ---------- PROCESAMIENTO IA ----------
// Separado para que solo se ejecute cuando hay un batch listo.

async function procesarConIA(
    dispositivo_id: string,
    promedios: Record<string, number>,
    mac_oficial: string,
    alias: string,
) {
    const io = getIO();

    try {
        const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict/estres`, {
            dispositivo_id,
            ...promedios,
        });

        const { prediccion, accion_sugerida, horas_para_estres, cluster_message, confianza, cluster_id } = mlResponse.data;

        // Persistir la predicción para historial, re-entrenamiento y gráficas
        try {
            await db.query(
                `INSERT INTO predicciones_historial
                    (dispositivo_id, prediccion, confianza, accion_sugerida, horas_para_estres, cluster_id)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [dispositivo_id, prediccion, confianza ?? null, accion_sugerida ?? null,
                 horas_para_estres ?? null, cluster_id ?? null],
            );
        } catch (dbErr) {
            console.error('Error persistiendo predicción en historial:', (dbErr as Error).message);
        }

        const titulos: Record<string, string> = {
            estres_hidrico: 'IA Diagnóstico: Estrés Hídrico',
            exceso_humedad: 'IA Diagnóstico: Exceso de Humedad',
            poca_luz:       'IA Diagnóstico: Iluminación Insuficiente',
            alerta_ph:      'IA Diagnóstico: Nivel de pH Anormal',
            alerta_gas:     'IA Diagnóstico: Peligro de Gases',
            sin_modelo:     'ML: Modelo no entrenado',
            normal:         'IA Diagnóstico: Planta Saludable',
        };

        const aliasPlanta = alias || 'Planta';
        const msg1 = prediccion === 'normal'
            ? 'Todos los parámetros están en rango óptimo.'
            : `Estado detectado: ${prediccion}. Accion sugerida: ${accion_sugerida}`;
        const titulo1 = `${aliasPlanta} | ${titulos[prediccion] || 'IA Diagnóstico'}`;

        let sev1: 'critica' | 'media' | 'baja' = 'baja';
        let socketType1: 'error' | 'warning' | 'info' | 'success' = 'success';
        if (prediccion === 'normal') {
            sev1 = 'baja'; socketType1 = 'success';
        } else if (['estres_hidrico', 'alerta_ph', 'alerta_gas'].includes(prediccion)) {
            sev1 = 'critica'; socketType1 = 'error';
        } else {
            sev1 = 'media'; socketType1 = 'warning';
        }

        const alertaClasificador = await AlertaModel.crear({
            mensaje: msg1, severidad: sev1, dispositivo_id, titulo: titulo1,
        });
        io.to(dispositivo_id).emit('notification', {
            id: alertaClasificador.id, title: titulo1, message: msg1,
            type: socketType1, timestamp: new Date().toISOString(),
        });

        // Forecaster
        if (horas_para_estres !== undefined && horas_para_estres !== null) {
            const titulo2 = `${aliasPlanta} | IA Predictiva`;
            const msg2 = horas_para_estres > 0
                ? `Estimación: La planta entrará en estrés hídrico en aproximadamente ${horas_para_estres.toFixed(1)} horas.`
                : 'Atención: La planta ya se encuentra en condiciones críticas.';
            const alertaForecaster = await AlertaModel.crear({
                mensaje: msg2, severidad: 'baja', dispositivo_id, titulo: titulo2,
            });
            io.to(dispositivo_id).emit('notification', {
                id: alertaForecaster.id, title: titulo2, message: msg2,
                type: 'info', timestamp: new Date().toISOString(),
            });
        }

        // Clustering
        if (cluster_message) {
            const titulo3 = `${aliasPlanta} | IA Analítica`;
            const alertaCluster = await AlertaModel.crear({
                mensaje: cluster_message, severidad: 'baja', dispositivo_id, titulo: titulo3,
            });
            io.to(dispositivo_id).emit('notification', {
                id: alertaCluster.id, title: titulo3, message: cluster_message,
                type: 'info', timestamp: new Date().toISOString(),
            });
        }

        // El riego ML debe poder probarse aunque el clasificador tenga baja
        // confianza. La activación sigue pasando por ControlBombas, que valida
        // que la automatización de riego esté habilitada para la planta.
        if (['ACTIVAR_RIEGO', 'DETENER_RIEGO'].includes(accion_sugerida)) {
            try {
                console.log(`Orden ML de riego: ${mac_oficial} → ${accion_sugerida} (confianza ${confianza})`);
                await controlBombas.ejecutar({ mac: mac_oficial, bomba: 'B_NORMAL', accion: accion_sugerida === 'ACTIVAR_RIEGO' ? 'ON' : 'OFF', origen: 'ia' });
            } catch (error) { console.log(`Orden ML no aplicada para ${mac_oficial}:`, error instanceof Error ? error.message : error); }
        }

        io.to(dispositivo_id).emit('status-update', {
            dispositivo_id, mac_address: mac_oficial,
            prediccion, confianza, horas_para_estres, cluster_id, cluster_message,
        });

        console.log(`Multimodelo ML para ${mac_oficial}: ${prediccion} | Futuro: ${horas_para_estres}h`);
    } catch (mlErr) {
        console.error('Error al conectar con ML Service:', (mlErr as Error).message);
    }
}

// ---------- FLUSH DEL BUFFER ----------

async function flushBuffer(dispositivo_id: string) {
    const lecturas = dataBuffer[dispositivo_id];
    if (!lecturas || lecturas.length === 0) return;

    // Vaciar buffer y cancelar timer pendiente ANTES de procesar
    dataBuffer[dispositivo_id] = [];
    if (debounceTimers[dispositivo_id]) {
        clearTimeout(debounceTimers[dispositivo_id]!);
        debounceTimers[dispositivo_id] = null;
    }

    const meta = deviceMeta[dispositivo_id];
    const promedios = calcularPromedios(lecturas);

    console.log(`[BUFFER] Flush ${dispositivo_id}: ${lecturas.length} lecturas → promedios`);
    await procesarConIA(dispositivo_id, promedios, meta.mac, meta.alias);
}

// ---------- ENDPOINT PÚBLICO ----------

export const procesarMediciones = async (data: SensorData) => {
    const { mac_address, ...sensores } = data;

    if (!mac_address) {
        throw new Error('Falta mac_address');
    }

    // 1. Buscar el dispositivo ACTIVO en la BD para obtener su ID real
    const deviceRes = await db.query(
        'SELECT id, mac_address, alias FROM dispositivos WHERE mac_address = $1 AND estado_activo = TRUE',
        [mac_address],
    );

    if (deviceRes.rows.length === 0) {
        throw new Error(`MAC no registrada: ${mac_address}`);
    }

    const { id: dispositivo_id, mac_address: mac_oficial, alias } = deviceRes.rows[0];

    // 2. Insertar en la hipertabla 'perfiles_medicion'
    const {
        temp_aire, hum_aire, hum_tierra, temp_tierra, luz, lluvia,
        gas, ph, nitrogeno, fosforo, potasio, conductividad, salinidad,
    } = sensores;

    const measurementValues = [
        dispositivo_id, hum_tierra ?? null, temp_tierra ?? null, luz ?? null, lluvia ?? null,
        temp_aire ?? null, hum_aire ?? null, gas ?? null, ph ?? null, nitrogeno ?? null,
        fosforo ?? null, potasio ?? null, conductividad ?? null, salinidad ?? null,
    ];

    const client = await db.connect();
    try {
        await client.query('BEGIN');
        await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`medicion:${dispositivo_id}`]);

        const duplicateRes = await client.query(
            `SELECT 1
             FROM perfiles_medicion
             WHERE dispositivo_id = $1
               AND tiempo >= NOW() - INTERVAL '3 seconds'
               AND hum_tierra   IS NOT DISTINCT FROM $2
               AND temp_tierra  IS NOT DISTINCT FROM $3
               AND luz          IS NOT DISTINCT FROM $4
               AND lluvia       IS NOT DISTINCT FROM $5
               AND temp_aire    IS NOT DISTINCT FROM $6
               AND hum_aire     IS NOT DISTINCT FROM $7
               AND gas          IS NOT DISTINCT FROM $8
               AND ph           IS NOT DISTINCT FROM $9
               AND nitrogeno    IS NOT DISTINCT FROM $10
               AND fosforo      IS NOT DISTINCT FROM $11
               AND potasio      IS NOT DISTINCT FROM $12
               AND conductividad IS NOT DISTINCT FROM $13
               AND salinidad    IS NOT DISTINCT FROM $14
             LIMIT 1`,
            measurementValues,
        );

        if (duplicateRes.rows.length > 0) {
            await client.query('ROLLBACK');
            console.warn(`Medición duplicada ignorada para ${mac_oficial}`);
            return { success: true, dispositivo_id, duplicate: true };
        }

        await client.query(
            `INSERT INTO perfiles_medicion (
                tiempo, dispositivo_id, hum_tierra, temp_tierra, luz, lluvia,
                temp_aire, hum_aire, gas, ph, nitrogeno, fosforo, potasio,
                conductividad, salinidad
            ) VALUES (NOW(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
            measurementValues,
        );

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }

    await DispositivoModel.actualizarConexion(dispositivo_id);

    // Demo is handled once, after MQTT signature validation, using RAM only.

    // 3. Emisión en tiempo real de datos crudos (Para las gráficas del frontend)
    const io = getIO();
    try {
        io.to(dispositivo_id).emit('new-measurement', {
            tiempo: new Date().toISOString(),
            ultima_conexion: new Date().toISOString(),
            ...sensores,
            mac_address: mac_oficial,
            dispositivo_id,
        });
    } catch (socketErr) {
        console.warn('No se pudo emitir por socket:', socketErr);
    }

    // 4. Acumular en el búfer y decidir cuándo procesar con IA
    if (!dataBuffer[dispositivo_id]) dataBuffer[dispositivo_id] = [];
    dataBuffer[dispositivo_id].push(sensores as SensorData);
    deviceMeta[dispositivo_id] = { mac: mac_oficial, alias };

    if (dataBuffer[dispositivo_id].length >= BATCH_THRESHOLD) {
        // Batch listo: flush inmediato (sin await para no bloquear la respuesta)
        flushBuffer(dispositivo_id).catch((e) =>
            console.error('Error en flush del buffer:', e),
        );
    } else if (!debounceTimers[dispositivo_id]) {
        // Primera lectura del batch: programar flush forzado
        debounceTimers[dispositivo_id] = setTimeout(() => {
            flushBuffer(dispositivo_id).catch((e) =>
                console.error('Error en flush (debounce):', e),
            );
        }, DEBOUNCE_MS);
    }

    return { success: true, dispositivo_id };
};
