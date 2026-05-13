import { Request, Response } from 'express';
import { procesarMediciones } from '../services/iot.service.js';
import type { SensorData } from '../types/index.js';

export const registrarMediciones = async (req: Request, res: Response) => {
    try {
        const resultado = await procesarMediciones(req.body as SensorData);
        return res.status(201).json({ success: true, mensaje: "Lecturas registradas correctamente", ...resultado });
    } catch (err: any) {
        console.error("❌ Error en registrarMediciones:", err.message);
        if (err.message.includes("Falta mac_address")) {
            return res.status(400).json({ success: false, mensaje: err.message });
        }
        if (err.message.includes("MAC no registrada")) {
            return res.status(404).json({ success: false, mensaje: err.message });
        }
        return res.status(500).json({ success: false, mensaje: "Error en el servidor al procesar datos" });
    }
};


