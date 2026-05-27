import db from '../config/db.js';
import type { SensorData } from '../types/index.js';
import { getIO } from '../socket.js';
import axios from 'axios';
import mqttClient from '../config/mqtt.js';
import { DispositivoModel } from '../models/Dispositivo.model.js';
import { AlertaModel } from '../models/Alerta.model.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://ml_service:8000';


// Búfer en memoria para suavizar los datos (Opción A)
const dataBuffer: Record<string, SensorData[]> = {};

export const procesarMediciones = async (data: SensorData) => {
    const { mac_address, ...sensores } = data;

    if (!mac_address) {
        throw new Error("Falta mac_address");
    }

    // 1. Buscar el dispositivo ACTIVO en la BD para obtener su ID real
    const deviceRes = await db.query(
        'SELECT id, mac_address, alias FROM dispositivos WHERE mac_address = $1 AND estado_activo = TRUE',
        [mac_address]
    );

    if (deviceRes.rows.length === 0) {
        throw new Error(`MAC no registrada: ${mac_address}`);
    }

    const { id: dispositivo_id, mac_address: mac_oficial, alias } = deviceRes.rows[0];

    // 2. Insertar en la hipertabla 'perfiles_medicion'
    const {
        temp_aire, hum_aire, hum_tierra, temp_tierra, luz, lluvia, gas, ph, nitrogeno, fosforo, potasio, conductividad, salinidad
    } = sensores;

    const measurementValues = [
        dispositivo_id, hum_tierra ?? null, temp_tierra ?? null, luz ?? null, lluvia ?? null,
        temp_aire ?? null, hum_aire ?? null, gas ?? null, ph ?? null, nitrogeno ?? null,
        fosforo ?? null, potasio ?? null, conductividad ?? null, salinidad ?? null
    ];

    const client = await db.connect();
    try {
        await client.query('BEGIN');
        await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`medicion:${dispositivo_id}`]);

        const duplicateRes = await client.query(
            `
            SELECT id
            FROM perfiles_medicion
            WHERE dispositivo_id = $1
              AND tiempo >= NOW() - INTERVAL '3 seconds'
              AND hum_tierra IS NOT DISTINCT FROM $2
              AND temp_tierra IS NOT DISTINCT FROM $3
              AND luz IS NOT DISTINCT FROM $4
              AND lluvia IS NOT DISTINCT FROM $5
              AND temp_aire IS NOT DISTINCT FROM $6
              AND hum_aire IS NOT DISTINCT FROM $7
              AND gas IS NOT DISTINCT FROM $8
              AND ph IS NOT DISTINCT FROM $9
              AND nitrogeno IS NOT DISTINCT FROM $10
              AND fosforo IS NOT DISTINCT FROM $11
              AND potasio IS NOT DISTINCT FROM $12
              AND conductividad IS NOT DISTINCT FROM $13
              AND salinidad IS NOT DISTINCT FROM $14
            LIMIT 1
            `,
            measurementValues
        );

        if (duplicateRes.rows.length > 0) {
            await client.query('ROLLBACK');
            console.warn(`Medicion duplicada ignorada para ${mac_oficial}`);
            return { success: true, dispositivo_id, duplicate: true };
        }

        await client.query(
            `
            INSERT INTO perfiles_medicion (
                tiempo, dispositivo_id, hum_tierra, temp_tierra, luz, lluvia, temp_aire, hum_aire, gas, ph, nitrogeno, fosforo, potasio, conductividad, salinidad
            ) VALUES (NOW(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            `,
            measurementValues
        );

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }

    await DispositivoModel.actualizarConexion(dispositivo_id);

    // 3. Emisión en tiempo real de datos crudos (Para las gráficas del frontend, no los retrasamos)
    const io = getIO();
    try {
        const realTimeData = {
            tiempo: new Date().toISOString(),
            ultima_conexion: new Date().toISOString(),
            ...sensores,
            mac_address: mac_oficial,
            dispositivo_id
        };
        io.to(dispositivo_id).emit('new-measurement', realTimeData);
    } catch (socketErr) {
        console.warn('⚠️ No se pudo emitir por socket:', socketErr);
    }

    // --- OPCIÓN A: SUAVIZADO DE DATOS (Promedio Móvil) ---
    if (!dataBuffer[dispositivo_id]) dataBuffer[dispositivo_id] = [];
    dataBuffer[dispositivo_id].push(sensores as SensorData);

    // Solo evaluar con IA cada 10 lecturas (aprox 20 segundos) para evitar espasmos
    if (dataBuffer[dispositivo_id].length >= 1) {
        const lecturas = dataBuffer[dispositivo_id];

        // Calcular promedio de cada sensor
        const promedios: any = {};
        const keys = ['temp_aire', 'hum_aire', 'hum_tierra', 'luz', 'gas', 'ph', 'conductividad'];
        for (const key of keys) {
            const sum = lecturas.reduce((acc, curr) => acc + (curr[key as keyof SensorData] as number || 0), 0);
            promedios[key] = sum / lecturas.length;
        }

        // Limpiar el búfer
        dataBuffer[dispositivo_id] = [];

        // 4. Inferencia con ML usando los PROMEDIOS suavizados
        try {
            const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict/estres`, {
                dispositivo_id,
                ...promedios
            });

            const { prediccion, accion_sugerida, horas_para_estres, cluster_message } = mlResponse.data;

            const titulos: Record<string, string> = {
                'estres_hidrico': 'IA Diagnóstico: Estrés Hídrico',
                'exceso_humedad': 'IA Diagnóstico: Exceso de Humedad',
                'poca_luz': 'IA Diagnóstico: Iluminación Insuficiente',
                'alerta_ph': 'IA Diagnóstico: Nivel de pH Anormal',
                'alerta_gas': 'IA Diagnóstico: Peligro de Gases',
                'sin_modelo': 'ML: Modelo no entrenado',
                'normal': 'IA Diagnóstico: Planta Saludable'
            };

            // --- NOTIFICACIÓN 1: MODELO CLASIFICADOR (Estado Actual) ---
            const aliasPlanta = alias || 'Planta';
            const msg1 = prediccion === 'normal' ? 'Todos los parámetros están en rango óptimo.' : `Estado detectado: ${prediccion}. Accion sugerida: ${accion_sugerida}`;
            const titulo1 = `${aliasPlanta} | ${titulos[prediccion] || 'IA Diagnóstico'}`;

            // Mapeo preciso de severidad para DB y UI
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
                mensaje: msg1,
                severidad: sev1,
                dispositivo_id,
                titulo: titulo1
            });

            io.to(dispositivo_id).emit('notification', {
                id: alertaClasificador.id,
                title: titulo1,
                message: msg1,
                type: socketType1,
                timestamp: new Date().toISOString()
            });

            // --- NOTIFICACIÓN 2: MODELO FORECASTER (Predicción Futura) ---
            if (horas_para_estres !== undefined && horas_para_estres !== null) {
                const titulo2 = `${aliasPlanta} | IA Predictiva`;
                const msg2 = horas_para_estres > 0 
                    ? `Estimación: La planta entrará en estrés hídrico en aproximadamente ${horas_para_estres.toFixed(1)} horas.` 
                    : 'Atención: La planta ya se encuentra en condiciones críticas.';
                
                const alertaForecaster = await AlertaModel.crear({
                    mensaje: msg2,
                    severidad: 'baja',
                    dispositivo_id,
                    titulo: titulo2
                });

                io.to(dispositivo_id).emit('notification', {
                    id: alertaForecaster.id,
                    title: titulo2,
                    message: msg2,
                    type: 'info',
                    timestamp: new Date().toISOString()
                });
            }

            // --- NOTIFICACIÓN 3: MODELO CLUSTERING (Patrones Ocultos) ---
            if (cluster_message) {
                const titulo3 = `${aliasPlanta} | IA Analítica`;
                const alertaCluster = await AlertaModel.crear({
                    mensaje: cluster_message,
                    severidad: 'baja',
                    dispositivo_id,
                    titulo: titulo3
                });

                io.to(dispositivo_id).emit('notification', {
                    id: alertaCluster.id,
                    title: titulo3,
                    message: cluster_message,
                    type: 'info',
                    timestamp: new Date().toISOString()
                });
            }

            // B. Acciones Automáticas (MQTT) - Solo reaccionan a las alertas graves como Riego
            if (accion_sugerida === 'ACTIVAR_RIEGO') {
                const topic = `cultivo/bomba/${mac_oficial}`;
                mqttClient.publish(topic, '{"bomba": "ON"}', (err) => {
                    if (err) console.error('❌ Error enviando MQTT:', err);
                    else console.log(`💡 Automático: BOMBA ON en ${mac_oficial} (Decisión Suavizada)`);
                });
            } else if (accion_sugerida === 'DETENER_RIEGO') {
                const topic = `cultivo/bomba/${mac_oficial}`;
                mqttClient.publish(topic, '{"bomba": "OFF"}', (err) => {
                    if (err) console.error('❌ Error enviando MQTT:', err);
                    else console.log(`🌑 Automático: BOMBA OFF en ${mac_oficial}`);
                });
            }

            // --- EVENTO 4: ACTUALIZACIÓN DE ESTADO PARA CARDS ---
            io.to(dispositivo_id).emit('status-update', {
                dispositivo_id,
                mac_address: mac_oficial,
                prediccion,
                horas_para_estres,
                cluster_message
            });

            console.log(`📢 Multimodelo ML procesado para ${mac_oficial}: ${prediccion} | Futuro: ${horas_para_estres}h | Cluster: ${cluster_message}`);

        } catch (mlErr) {
            console.error('❌ Error al conectar con ML Service:', (mlErr as Error).message);
        }
    }

    return { success: true, dispositivo_id };
};

