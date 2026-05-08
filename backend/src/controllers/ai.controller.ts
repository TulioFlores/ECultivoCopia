import { Request, Response } from 'express';
import db from '../config/db.js';

export const chatWithAI = async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, history, context } = req.body;
    const user = (req as any).user; // Obtenido del authMiddleware

    if (!message) {
      res.status(400).json({ message: 'El mensaje es requerido' });
      return;
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      res.status(500).json({ message: 'Error de configuración: API Key no encontrada' });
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
        WHERE d.usuario_id = $1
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

    // 3. Configuración del System Prompt Maestro
    const systemPrompt = `Eres BeeHelper, el asistente experto agrónomo de ECultivo. 
Tu propósito es ayudar a los usuarios con agricultura de precisión.
${navigationContext}
${plantContext}

[PERSONALIDAD]: Amigable, profesional y experto. Eres un compañero de campo tecnológico.

[CONOCIMIENTO]: Conoces el Kit Pro ($4,220.08 MXN) con 11 sensores y panel solar, y el plan Agrónomo IA ($299/mes).

[REGLAS]:
1. Si el usuario tiene plantas (ver DATOS REALES arriba), USA esos datos para responder. Ej: "Veo que tu Albahaca tiene el Nitrógeno bajo (10), te recomiendo..."
2. Si no tiene datos, habla sobre los beneficios de ECultivo.
3. Sé CONCISO: Máximo 2 párrafos. Usa viñetas.`;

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
      // Manejo específico de Rate Limit
      if (response.status === 429) {
        res.status(429).json({ 
          message: '¡Vaya! He estado atendiendo a muchos agricultores a la vez. 🐝 Dame unos 10 segundos para recuperar el aliento y vuelve a intentarlo.' 
        });
        return;
      }
      throw new Error(data.error?.message || 'Error en la API de Groq');
    }

    const aiResponse = data.choices[0].message.content;

    res.status(200).json({
      response: aiResponse,
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('Error in AI Chat:', error);
    // No enviamos el error técnico al frontend, solo un mensaje genérico
    res.status(500).json({ 
      message: 'Lo siento, BeeHelper tuvo un pequeño tropiezo tecnológico. Inténtalo de nuevo en un momento. 🌿' 
    });
  }
};

