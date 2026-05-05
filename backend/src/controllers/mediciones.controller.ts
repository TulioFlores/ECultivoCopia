import { Request, Response } from 'express';
import db from '../config/db.js';
import type { SensorData } from '../types/index.js';
import { getIO } from '../socket.js';

export const registrarMediciones = async (req: Request, res: Response) => {
    const { mac_address, ...sensores } = req.body as SensorData;

    if (!mac_address) {
        return res.status(400).json({ error: "Falta mac_address" });
    }

    try {
        // 1. Buscar el UUID del dispositivo por su MAC
        const deviceRes = await db.query(
            'SELECT id FROM dispositivos WHERE mac_address = $1',
            [mac_address]
        );

        if (deviceRes.rows.length === 0) {
            console.error(`❌ MAC no registrada: ${mac_address}`);
            return res.status(404).json({ error: "Dispositivo no encontrado" });
        }

        const dispositivo_id = deviceRes.rows[0].id;

        // 2. Insertar en la hipertabla 'perfiles_medicion' (formato wide)
        const {
            temp_aire, hum_aire, hum_tierra, temp_tierra, luz, lluvia, gas, ph, nitrogeno, fosforo, potasio
        } = sensores;

        const insertQuery = `
            INSERT INTO perfiles_medicion (
                tiempo, dispositivo_id, hum_tierra, temp_tierra, luz, lluvia, temp_aire, hum_aire, gas, ph, nitrogeno, fosforo, potasio
            ) VALUES (NOW(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `;

        try {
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
            console.log(`📍 DB -> Perfil de medición guardado para MAC: ${mac_address}`);
        } catch (innerErr: any) {
            console.error(`⚠️ No se pudo guardar el perfil de medición:`, innerErr.message);
            return res.status(500).json({ error: "Error en el servidor al guardar los datos" });
        }

        console.log(`✅ Mediciones procesadas con éxito para: ${mac_address}`);

        // --- EMISIÓN EN TIEMPO REAL VÍA SOCKET.IO ---
        try {
            const io = getIO();
            const realTimeData = {
                tiempo: new Date().toISOString(),
                ...sensores,
                mac_address
            };
            io.to(mac_address).emit('new-measurement', realTimeData);
            console.log(`📡 Datos emitidos a la sala Socket: ${mac_address}`);
        } catch (socketErr) {
            console.warn('⚠️ No se pudo emitir por socket:', socketErr);
        }

        return res.status(201).json({ message: "Lecturas registradas correctamente" });

    } catch (err: any) {
        console.error("❌ Error interno en mediciones.controller:", err.message);
        return res.status(500).json({ error: "Error en el servidor al procesar datos" });
    }
};

