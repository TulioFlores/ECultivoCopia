import { Request, Response } from 'express';

/**
 * Controlador para manejar el chat con IA.
 * En una implementación real, aquí se conectaría con la API de Google Gemini, OpenAI, etc.
 */
export const chatWithAI = async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, history, context } = req.body;

    if (!message) {
      res.status(400).json({ message: 'El mensaje es requerido' });
      return;
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      console.error('GROQ_API_KEY no encontrada en process.env');
      res.status(500).json({ message: 'Error de configuración: API Key no encontrada' });
      return;
    }

    // Construir información de contexto
    let contextInfo = "";
    if (context?.pathname) {
      contextInfo = `\n[CONTEXTO ACTUAL]: El usuario está en la página: ${context.pathname}.`;
      if (context.pathname.includes('/planta/')) {
        contextInfo += " Está viendo los detalles de una planta específica.";
      } else if (context.pathname === '/home') {
        contextInfo += " Está en su panel principal de cultivos.";
      }
    }

    // Configuración de mensajes para Groq
    const messages = [
      {
        role: "system",
        content: `Eres BeeHelper, el asistente inteligente de ECultivo. Tu propósito es EXCLUSIVAMENTE ayudar con temas de agricultura urbana, hidroponía, cuidado de plantas y el uso de la plataforma ECultivo. ${contextInfo}
REGLAS:
1. Si te preguntan algo NO relacionado con plantas o ECultivo, responde educadamente que tu especialidad se limita a la agricultura.
2. Mantén un tono profesional, experto y amigable.
3. CONCISIÓN EXTREMA: Sé muy breve y directo. Evita párrafos largos. Usa listas con viñetas si es necesario. No des explicaciones largas a menos que el usuario lo pida. Máximo 2 párrafos cortos por respuesta.
4. Utiliza el contexto proporcionado para dar respuestas más precisas.`

      },
      ...(history || []).map((m: any) => ({
        role: m.role,
        content: m.content
      })),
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
      throw new Error(data.error?.message || 'Error en la API de Groq');
    }

    const aiResponse = data.choices[0].message.content;

    res.status(200).json({
      response: aiResponse,
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('Error in AI Chat:', error);
    res.status(500).json({ message: error.message || 'Error interno al procesar el chat con IA' });
  }
};
