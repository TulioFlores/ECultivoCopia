import db from '../config/db.js';
import type { SensorData } from '../types/index.js';
import { getIO } from '../socket.js';
import axios from 'axios';
import mqttClient from '../config/mqtt.js';
import { DispositivoModel } from '../models/Dispositivo.model.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://ml_service:8000';


// Búfer en memoria para suavizar los datos (Opción A)
const dataBuffer: Record<string, SensorData[]> = {};

export const procesarMediciones = async (data: SensorData) => {
    const { mac_address, ...sensores } = data;

    if (!mac_address) {
        throw new Error("Falta mac_address");
    }

    // 1. Buscar el dispositivo en la BD para obtener su ID y MAC oficial
    const deviceRes = await db.query(
        'SELECT id, mac_address FROM dispositivos WHERE mac_address = $1',
        [mac_address]
    );

    if (deviceRes.rows.length === 0) {
        throw new Error(`MAC no registrada: ${mac_address}`);
    }

    const { id: dispositivo_id, mac_address: mac_oficial } = deviceRes.rows[0];

    // 2. Insertar en la hipertabla 'perfiles_medicion'
    const {
        temp_aire, hum_aire, hum_tierra, temp_tierra, luz, lluvia, gas, ph, nitrogeno, fosforo, potasio, conductividad, salinidad
    } = sensores;

    const insertQuery = `
        INSERT INTO perfiles_medicion (
            tiempo, dispositivo_id, hum_tierra, temp_tierra, luz, lluvia, temp_aire, hum_aire, gas, ph, nitrogeno, fosforo, potasio, conductividad, salinidad
        ) VALUES (NOW(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `;

    await db.query(insertQuery, [
        dispositivo_id, hum_tierra ?? null, temp_tierra ?? null, luz ?? null, lluvia ?? null,
        temp_aire ?? null, hum_aire ?? null, gas ?? null, ph ?? null, nitrogeno ?? null,
        fosforo ?? null, potasio ?? null, conductividad ?? null, salinidad ?? null
    ]);
    
    await DispositivoModel.actualizarConexion(dispositivo_id);

    // 3. Emisión en tiempo real de datos crudos (Para las gráficas del frontend, no los retrasamos)
    const io = getIO();
    try {
        const realTimeData = {
            tiempo: new Date().toISOString(),
            ultima_conexion: new Date().toISOString(),
            ...sensores,
            mac_address: mac_oficial
        };
        io.to(mac_oficial).emit('new-measurement', realTimeData);
    } catch (socketErr) {
        console.warn('⚠️ No se pudo emitir por socket:', socketErr);
    }

    // --- OPCIÓN A: SUAVIZADO DE DATOS (Promedio Móvil) ---
    if (!dataBuffer[mac_oficial]) dataBuffer[mac_oficial] = [];
    dataBuffer[mac_oficial].push(sensores as SensorData);

    // Solo evaluar con IA cada 10 lecturas (aprox 20 segundos) para evitar espasmos
    if (dataBuffer[mac_oficial].length >= 10) {
        const lecturas = dataBuffer[mac_oficial];
        
        // Calcular promedio de cada sensor
        const promedios: any = {};
        const keys = ['temp_aire', 'hum_aire', 'hum_tierra', 'luz', 'gas', 'ph', 'conductividad'];
        for (const key of keys) {
            const sum = lecturas.reduce((acc, curr) => acc + (curr[key as keyof SensorData] as number || 0), 0);
            promedios[key] = sum / lecturas.length;
        }

        // Limpiar el búfer
        dataBuffer[mac_oficial] = [];

        // 4. Inferencia con ML usando los PROMEDIOS suavizados
        try {
            const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict/estres`, {
                dispositivo_id,
                ...promedios
            });

            const { prediccion, accion_sugerida } = mlResponse.data;

            // Mapeo de predicciones para todas las alertas
            const titulos: Record<string, string> = {
                'estres_hidrico': 'Alerta: Estrés Hídrico',
                'exceso_humedad': 'Aviso: Exceso de Humedad',
                'poca_luz': 'Aviso: Iluminación Insuficiente',
                'alerta_ph': 'Alerta: Nivel de pH Anormal',
                'alerta_gas': 'Peligro: Gases Detectados',
                'sin_modelo': 'ML: Modelo no entrenado'
            };

            if (prediccion !== 'sin_modelo' && prediccion !== 'normal') {
                // Notificación vía Socket.io
                let mensajeUi = accion_sugerida || `El sistema reporta: ${prediccion}`;
                if (prediccion === 'poca_luz') mensajeUi = 'Se recomienda reubicar la planta o encender iluminación artificial.';
                if (prediccion === 'alerta_ph') mensajeUi = 'El pH está fuera del rango ideal. Revisa los nutrientes.';
                if (prediccion === 'alerta_gas') mensajeUi = 'Niveles de gas tóxico altos. Ventila el área.';

                io.to(mac_oficial).emit('notification', {
                    title: titulos[prediccion] || 'Notificación de Cultivo',
                    message: mensajeUi,
                    type: prediccion.includes('alerta') || prediccion.includes('estres') ? 'error' : 'warning',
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

            console.log(`📢 Procesado ML suavizado para ${mac_oficial}: ${prediccion} (Humedad prom: ${promedios.hum_tierra.toFixed(1)})`);

        } catch (mlErr) {
            console.error('❌ Error al conectar con ML Service:', (mlErr as Error).message);
        }
    }

    return { success: true, dispositivo_id };
};

