import db from '../config/db.js';
import type { SensorData } from '../types/index.js';
import { getIO } from '../socket.js';

export const procesarMediciones = async (data: SensorData) => {
    const { mac_address, ...sensores } = data;

    if (!mac_address) {
        throw new Error("Falta mac_address");
    }

    // 1. Buscar el UUID del dispositivo por su MAC
    const deviceRes = await db.query(
        'SELECT id FROM dispositivos WHERE mac_address = $1',
        [mac_address]
    );

    if (deviceRes.rows.length === 0) {
        throw new Error(`MAC no registrada: ${mac_address}`);
    }

    const dispositivo_id = deviceRes.rows[0].id;

    // 2. Insertar en la hipertabla 'perfiles_medicion'
    const {
        temp_aire, hum_aire, hum_tierra, temp_tierra, luz, lluvia, gas, ph, nitrogeno, fosforo, potasio
    } = sensores;

    const insertQuery = `
        INSERT INTO perfiles_medicion (
            tiempo, dispositivo_id, hum_tierra, temp_tierra, luz, lluvia, temp_aire, hum_aire, gas, ph, nitrogeno, fosforo, potasio
        ) VALUES (NOW(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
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
        potasio ?? null
    ]);

    // 3. Emisión en tiempo real vía Socket.io
    try {
        const io = getIO();
        const realTimeData = {
            tiempo: new Date().toISOString(),
            ...sensores,
            mac_address
        };
        io.to(mac_address).emit('new-measurement', realTimeData);
    } catch (socketErr) {
        console.warn('⚠️ No se pudo emitir por socket:', socketErr);
    }

    return { success: true, dispositivo_id };
};
