// simular-esp32.ts
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import fs from 'node:fs';

dotenv.config();
if (process.env.NODE_ENV !== 'production' && !fs.existsSync('/.dockerenv')) {
    dotenv.config({ path: '.env.local', override: true });
}

// ⚠️ IMPORTANTE: Pon la MAC que tienes guardada en tu Base de Datos
const mac_address = "24:0A:C4:00:01:10";

const signPayload = (payload: Record<string, unknown>) => {
    const secret = process.env.MEASUREMENT_HMAC_SECRET;
    if (!secret) return payload;

    const timestamp = Date.now();
    const unsignedPayload = {
        ...payload,
        timestamp_ms: timestamp
    };
    const unsignedJson = JSON.stringify(unsignedPayload);
    const signature = crypto
        .createHmac('sha256', secret)
        .update(`${timestamp}.${unsignedJson}`)
        .digest('hex');

    return {
        ...unsignedPayload,
        signature
    };
};

async function simularEnvio() {
    console.log('⏳ Simulando ser el ESP32...');

    // Generamos datos aleatorios realistas
    const payload = signPayload({
        mac_address: mac_address,
        temp_aire: (Math.random() * 10 + 20).toFixed(1), // Temperaturas entre 20.0 y 30.0
        hum_aire: (Math.random() * 20 + 40).toFixed(1),  // Humedad entre 40.0 y 60.0
        hum_tierra: (Math.random() * 30 + 30).toFixed(1),
        luz: Math.floor(Math.random() * 800 + 200)       // Luz entre 200 y 1000
    });

    console.log('📦 Payload a enviar:', payload);

    try {
        const response = await fetch('http://localhost:3000/api/mediciones', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            console.log('✅ ¡Éxito! El servidor respondió:', data);
        } else {
            console.error('❌ Error del servidor (Status ' + response.status + '):', data);
        }
    } catch (error) {
        console.error('💥 Error crítico de red (¿Está el servidor encendido en el puerto 3000?):', error);
    }
}

simularEnvio();
