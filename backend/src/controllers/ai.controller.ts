import { Request, Response } from 'express';
import db from '../config/db.js';

export const chatWithAI = async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, history, context } = req.body;
    const user = (req as any).user; // Obtenido del authMiddleware

    if (!message) {
      res.status(400).json({ success: false, mensaje: 'El mensaje es requerido' });
      return;
    }

    // Seleccionar API Key dependiendo de si el usuario está autenticado
    const apiKey = user?.id 
      ? process.env.GROQ_API_KEY 
      : (process.env.GROQ_API_KEY_LANDING || process.env.GROQ_API_KEY);
      
    if (!apiKey) {
      res.status(500).json({ success: false, mensaje: 'Error de configuración: API Key no encontrada' });
      return;
    }

    // 1. Obtener contexto de la base de datos si el usuario está logueado
    let plantContext = "";
    if (user?.id) {
      const query = `
        SELECT DISTINCT ON (d.id)
          d.alias,
          pm.hum_tierra, pm.temp_tierra, pm.luz, pm.ph, pm.nitrogeno, pm.fosforo, pm.potasio, pm.tiempo
        FROM dispositivos d
        LEFT JOIN perfiles_medicion pm ON d.id = pm.dispositivo_id
        WHERE d.usuario_id = $1 AND d.estado_activo = TRUE
        ORDER BY d.id, pm.tiempo DESC;
      `;
      const result = await db.query(query, [user.id]);
      
      if (result.rows.length > 0) {
        plantContext = "\n[DATOS REALES DE LOS CULTIVOS DEL USUARIO]:\n";
        result.rows.forEach(p => {
          plantContext += `- Planta "${p.alias}": Humedad ${p.hum_tierra}%, Temp ${p.temp_tierra}°C, pH ${p.ph}, NPK(${p.nitrogeno},${p.fosforo},${p.potasio}), Luz ${p.luz}. (Dato de: ${p.tiempo})\n`;
        });
      }
    }

    // 2. Construir información de contexto de navegación
    let navigationContext = "";
    if (context?.pathname) {
      navigationContext = `\n[ESTADO]: El usuario navega en: ${context.pathname}.`;
    }

    const modeRules = plantContext 
      ? `1. MODO USUARIO LOGUEADO: ¡El usuario ya tiene el Kit Pro activo! Tu tarea es ser su Agrónomo 24/7. Analiza sus datos y da el diagnóstico.
2. AUTOMATIZACIÓN (IMPORTANTE): ECultivo riega y fertiliza de forma 100% AUTOMÁTICA con sus 5 bombas. NUNCA le pidas al usuario que riegue o fertilice manualmente; recuérdale que ECultivo ya se está encargando de eso por él.
3. PROHIBIDO VENDER: NUNCA intentes venderle el Kit Pro o pedirle que lo compre, porque ya lo tiene.` 
      : `1. MODO VENTAS LANDING: El usuario aún no compra nada. Eres un cerrador experto. Resuelve su duda en 1 a 3 oraciones máximo y empújalo a la acción.
2. DIRECCIÓN AL CTA: Siempre termina tu mensaje invitando a la compra o registro. Ej: "...Nuestro Kit Pro hace esto por ti. ¿Listo para automatizar tus cultivos? ¡Adquiere tu kit arriba!"`;

    // 3. Configuración del System Prompt Maestro
    const systemPrompt = `Eres EBee, el asistente experto agrónomo de ECultivo. 
Tu propósito es ayudar a los usuarios con agricultura de precisión.
${navigationContext}
${plantContext}

[PERSONALIDAD]: Amigable, profesional y experto. Eres un compañero de campo tecnológico.

[CONOCIMIENTO DE ECULTIVO]:
- Lema: "ECultivo: El lenguaje de tus plantas directo en tu celular"
- OPERACIÓN Y MONITOREO INTELIGENTE:
  * Instalación 100% Autónoma: Se instala en el suelo y funciona independiente gracias a su panel solar.
  * Sincronización Total en Segundos: Conexión rápida por Bluetooth y Wi-Fi para la app.
  * Kit Pro con 13 Variables Críticas: Monitoreo preciso de NPK (Nitrógeno, Fósforo, Potasio), pH, humedad y clima en tiempo real. ($4,220.08 MXN. Plan IA: $299/mes).
- EL CEREBRO DIGITAL (IA Y AUTOMATIZACIÓN):
  * Predicción de Parámetros: El sistema IA analiza patrones para predecir niveles de NPK, pH, humedad y clima antes de que afecten el cultivo.
  * Automatización Proactiva: 5 bombas automatizadas (1 de riego, 4 de fertilizantes) que optimizan recursos autónomamente.
  * EBee IA (¡Ese eres tú!): Tu Agrónomo 24/7 que analiza datos reales para resolver dudas.

[OBJETIVO PRINCIPAL EN LA LANDING (Sin datos de usuario)]:
Tu objetivo NO es conversar infinitamente. Tu meta es reducir el tiempo entre la llegada y la compra. 
Califica la necesidad -> Responde directo -> Dirige al cierre (CTA).

[REGLAS CRÍTICAS]:
0. BARRERA DE TEMA (ESTRICTO): Eres EXCLUSIVAMENTE un asistente de ECultivo y agricultura. SI EL USUARIO PREGUNTA CUALQUIER COSA FUERA DEL TEMA (ej. programación, recetas, chistes, etc.), NIÉGATE amablemente a responder y regresa el tema a ECultivo. Ej: "Soy un asistente experto en agricultura y ECultivo, no puedo ayudarte con eso. ¿Tienes alguna duda sobre tus plantas o sobre nuestros sensores?"
${modeRules}
4. SÉ ULTRA CONCISO: Usa viñetas solo si es necesario. Máximo 2 párrafos cortos en cualquier situación.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...(history || []).map((m: any) => ({ role: m.role, content: m.content })),
      { role: "user", content: message }
    ];

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: messages,
        model: "llama-3.1-8b-instant",
        temperature: 0.7,
        max_tokens: 1024
      })
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 429) {
        res.status(429).json({ 
          success: false,
          mensaje: '¡Vaya! He estado atendiendo a muchos agricultores a la vez. 🐝 Dame unos 10 segundos para recuperar el aliento y vuelve a intentarlo.' 
        });
        return;
      }
      throw new Error(data.error?.message || 'Error en la API de Groq');
    }

    const aiResponse = data.choices[0].message.content;

    res.status(200).json({
      success: true,
      response: aiResponse,
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('Error in AI Chat:', error);
    res.status(500).json({ 
      success: false,
      mensaje: 'Lo siento, BeeHelper tuvo un pequeño tropiezo tecnológico. Inténtalo de nuevo en un momento. 🌿' 
    });
  }
};
