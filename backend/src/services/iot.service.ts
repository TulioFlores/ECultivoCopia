import db from '../config/db.js';
import type { SensorData } from '../types/index.js';
import { getIO } from '../socket.js';
import axios from 'axios';
import mqttClient from '../config/mqtt.js';
import { DispositivoModel } from '../models/Dispositivo.model.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://ml_service:8000';


export const procesarMediciones = async (data: SensorData) => {
    const { mac_address, ...sensores } = data;

    if (!mac_address) {
        throw new Error("Falta mac_address");
    }

    // 1. Buscar el dispositivo en la BD para obtener su ID y MAC oficial (formateada)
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
        dispositivo_id,
        hum_tierra ?? null,
        temp_tierra ?? null,
        luz ?? null,
        lluvia ?? null,
        temp_aire ?? null,
        hum_aire ?? null,
        gas ?? null,
        ph ?? null,
        nitrogeno ?? null,
        fosforo ?? null,
        potasio ?? null,
        conductividad ?? null,
        salinidad ?? null
    ]);
    
    // 3. Actualizar última conexión del dispositivo
    await DispositivoModel.actualizarConexion(dispositivo_id);

    // 3. Emisión en tiempo real de datos crudos
    const io = getIO();
    try {
        const realTimeData = {
            tiempo: new Date().toISOString(),
            ultima_conexion: new Date().toISOString(), // Enviamos el timestamp actual como online
            ...sensores,
            mac_address: mac_oficial
        };
        io.to(mac_oficial).emit('new-measurement', realTimeData);
    } catch (socketErr) {
        console.warn('⚠️ No se pudo emitir por socket:', socketErr);
    }

    // 4. Inferencia con ML y Acciones Automáticas
    try {
        const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict/estres`, {
            dispositivo_id,
            ...sensores
        });

        const { prediccion, accion_sugerida } = mlResponse.data;

        // Mapeo de predicciones a títulos amigables
        const titulos: Record<string, string> = {
            'estres_hidrico': 'Alerta: Estrés Hídrico',
            'exceso_humedad': 'Aviso: Exceso de Humedad',
            'poca_luz': 'Aviso: Iluminación Insuficiente',
            'sin_modelo': 'ML: Modelo no entrenado'
        };

        // Procesar predicción y acciones
        if (prediccion !== 'sin_modelo') {
            // A. Notificación vía Socket.io (Solo para estados críticos/inusuales)
            if (prediccion !== 'normal') {
                io.to(mac_oficial).emit('notification', {
                    title: titulos[prediccion] || 'Notificación de Cultivo',
                    message: prediccion === 'poca_luz' ? 'La luz es inferior a 100 lux. Encendiendo luces LED...' : (accion_sugerida || `El sistema reporta estado: ${prediccion}`),
                    type: prediccion === 'estres_hidrico' ? 'error' : 'warning',
                    timestamp: new Date().toISOString()
                });
            }

            // B. Acciones Automáticas (MQTT)
            if (accion_sugerida === 'ENCENDER_LED') {
                const topic = `cultivo/led/${mac_oficial}`;
                mqttClient.publish(topic, 'ON', (err) => {
                    if (err) console.error('❌ Error enviando MQTT:', err);
                    else console.log(`💡 Automático: LED ON en ${mac_oficial}`);
                });
            } else if (accion_sugerida === 'APAGAR_LED') {
                const topic = `cultivo/led/${mac_oficial}`;
                mqttClient.publish(topic, 'OFF', (err) => {
                    if (err) console.error('❌ Error enviando MQTT:', err);
                    else console.log(`🌑 Automático: LED OFF en ${mac_oficial}`);
                });
            }

            if (prediccion !== 'normal') {
                console.log(`📢 Procesado ML completo para ${mac_oficial}: ${prediccion}`);
            }
        }






    } catch (mlErr) {
        console.error('❌ Error al conectar con ML Service:', (mlErr as Error).message);
    }

    return { success: true, dispositivo_id };
};

