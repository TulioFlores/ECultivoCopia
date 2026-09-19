import { Request, Response } from 'express';
import db from '../config/db.js';
import { climaDelCultivo } from './clima.controller.js';

const MAX_IMAGES = 3;
const MAX_IMAGE_SIZE_MB = 4;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export const chatWithAI = async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, history, context, images } = req.body;
    const user = (req as any).user;

    if (!message && (!images || images.length === 0)) {
      res.status(400).json({ success: false, mensaje: 'El mensaje o al menos una imagen es requerido' });
      return;
    }

    // Validar imágenes
    if (images && images.length > 0) {
      if (images.length > MAX_IMAGES) {
        res.status(400).json({ success: false, mensaje: `Máximo ${MAX_IMAGES} imágenes por mensaje` });
        return;
      }
      for (const img of images) {
        if (!img.data || !img.type) {
          res.status(400).json({ success: false, mensaje: 'Formato de imagen inválido' });
          return;
        }
        // Validar tamaño del base64 (aproximado: longitud * 0.75)
        const sizeBytes = Math.ceil(img.data.length * 0.75);
        if (sizeBytes > MAX_IMAGE_SIZE_BYTES) {
          res.status(400).json({ success: false, mensaje: `Cada imagen debe pesar máximo ${MAX_IMAGE_SIZE_MB}MB` });
          return;
        }
      }
    }

    // Seleccionar API Key
    const apiKey = user?.id 
      ? process.env.GROQ_API_KEY 
      : (process.env.GROQ_API_KEY_LANDING || process.env.GROQ_API_KEY);
      
    if (!apiKey) {
      res.status(500).json({ success: false, mensaje: 'Error de configuración: API Key no encontrada' });
      return;
    }

    // 1. Obtener contexto de la BD si el usuario está logueado
    let plantContext = "";
    if (user?.id) {
      const query = `
        SELECT DISTINCT ON (d.id)
          d.id, d.alias,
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
        // Clima opcional: una falla del proveedor o la migración pendiente no bloquea EBee.
        const selectedId = typeof context?.pathname === 'string' ? context.pathname.match(/\/planta\/([0-9a-f-]{36})(?:\/|$)/i)?.[1] : undefined;
        const plants = selectedId ? result.rows.filter(p => p.id === selectedId) : result.rows.slice(0, 3);
        const weather = await Promise.allSettled(plants.map(async p => ({ alias: p.alias, datos: await climaDelCultivo(p.id, user.id) })));
        plantContext += '\n[CONTEXTO METEOROLÓGICO EXTERIOR: pronóstico estimado, no medición del suelo. Solo las plantas enumeradas tienen contexto meteorológico. No se han ejecutado acciones de riego a partir del clima.]\n';
        for (const item of weather) {
          if (item.status === 'fulfilled' && item.value.datos?.clima) {
            const { alias, datos } = item.value;
            plantContext += JSON.stringify({ planta: alias, espacio: datos.configuracion.tipo_espacio,
              recibe_lluvia: datos.configuracion.recibe_lluvia, actualizado_en: datos.clima!.actualizado_en,
              desactualizado: datos.clima!.desactualizado, actual: datos.clima!.actual,
              proximas_6_horas: datos.clima!.horas.slice(0, 6), avisos: datos.avisos }) + '\n';
          }
        }
      }
    }

    // 2. Contexto de navegación
    let navigationContext = "";
    if (context?.pathname) {
      navigationContext = `\n[ESTADO]: El usuario navega en: ${context.pathname}.`;
    }

    const hasImages = images && images.length > 0;

    const modeRules = plantContext 
      ? `1. MODO USUARIO LOGUEADO: ¡El usuario ya tiene el Kit Pro activo! Tu tarea es ser su Agrónomo 24/7. Analiza sus datos y da el diagnóstico.
2. AUTOMATIZACIÓN: Puedes explicar los controles disponibles, pero no afirmes que se ejecutó, pausó o ajustó riego o fertilización sin una confirmación real del sistema. La integración meteorológica solo muestra avisos; no acciona bombas. No recomiendes posponer el riego solo por lluvia prevista, ni trates la temperatura exterior como temperatura del suelo. Para interior e invernadero, no asumas que la lluvia alcanza el cultivo. Si los datos faltan o están desactualizados, indícalo y evita afirmar un estado actual.
3. PROHIBIDO VENDER: NUNCA intentes venderle el Kit Pro o pedirle que lo compre, porque ya lo tiene.`
      : `1. MODO VENTAS LANDING: El usuario aún no compra nada. Eres un cerrador experto. Resuelve su duda en 1 a 3 oraciones máximo y empújalo a la acción.
2. DIRECCIÓN AL CTA: Siempre termina tu mensaje invitando a la compra o registro. Ej: "...Nuestro Kit Pro hace esto por ti. ¿Listo para automatizar tus cultivos? ¡Adquiere tu kit arriba!"`;

    const imageRules = hasImages
      ? `\n[ANÁLISIS DE IMÁGENES]: El usuario ha enviado ${images.length} imagen(es). Analiza cuidadosamente:
- Identifica la especie de planta si es posible.
- Detecta síntomas visuales: manchas, decoloración, sequedad, plagas, exceso/deficiencia de nutrientes.
- Compara con los datos sensores si están disponibles.
- Diagnostica posibles causas y recomienda acciones concretas.
- Si la imagen no es de una planta o cultivo, indica que solo puedes analizar imágenes agrícolas.`
      : '';

    // 3. System Prompt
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
  * Predicción de Parámetros: El sistema IA analiza patrones para predecir niveles de NPK, pH, humedad y clima antes de que afecten al cultivo.
  * Automatización Proactiva: 5 bombas automatizadas (1 de riego, 4 de fertilizantes) que optimizan recursos autónomamente.
  * EBee IA (¡Ese eres tú!): Tu Agrónomo 24/7 que analiza datos reales para resolver dudas.

[OBJETIVO PRINCIPAL EN LA LANDING (Sin datos de usuario)]:
Tu objetivo NO es conversar infinitamente. Tu meta es reducir el tiempo entre la llegada y la compra. 
Califica la necesidad -> Responde directo -> Dirige al cierre (CTA).

[REGLAS CRÍTICAS]:
0. BARRERA DE TEMA (ESTRICTO): Eres EXCLUSIVAMENTE un asistente de ECultivo y agricultura. SI EL USUARIO PREGUNTA CUALQUIER COSA FUERA DEL TEMA (ej. programación, recetas, chistes, etc.), NIÉGATE amablemente a responder y regresa el tema a ECultivo. Ej: "Soy un asistente experto en agricultura y ECultivo, no puedo ayudarte con eso. ¿Tienes alguna duda sobre tus plantas o sobre nuestros sensores?"
${modeRules}
${imageRules}
4. SÉ ULTRA CONCISO: Usa viñetas solo si es necesario. Máximo 2 párrafos cortos en cualquier situación.`;

    // 4. Construir mensajes con soporte multimodal
    const userContent: any[] = [];

    if (hasImages) {
      for (const img of images) {
        userContent.push({
          type: "image_url",
          image_url: { url: `data:${img.type};base64,${img.data}` }
        });
      }
    }

    if (message) {
      userContent.push({ type: "text", text: message });
    } else if (hasImages) {
      userContent.push({ type: "text", text: "Analiza esta imagen." });
    }

    const messages = [
      { role: "system", content: systemPrompt },
      ...(history || []).map((m: any) => ({ role: m.role, content: m.content })),
      { role: "user", content: userContent.length === 1 && userContent[0].type === "text" ? userContent[0].text : userContent }
    ];

    console.log('Groq Request:', { model: "qwen/qwen3.8-27b", messageCount: messages.length, hasImages });

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: messages,
        model: "qwen/qwen3.8-27b",
        temperature: 0.7,
        max_tokens: 2048
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Groq API Error:', response.status, JSON.stringify(data));
      if (response.status === 429) {
        res.status(429).json({ 
          success: false,
          mensaje: '¡Vaya! He estado atendiendo a muchos agricultores a la vez. 🐝 Dame unos 10 segundos para recuperar el aliento y vuelve a intentarlo.' 
        });
        return;
      }
      throw new Error(data.error?.message || 'Error en la API de Groq');
    }

    let aiResponse = data.choices[0].message.content;

    // Qwen 3.6 envía bloque <think>...</think> antes de la respuesta real. Limpiarlo.
    aiResponse = aiResponse.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    // Fallback: si el<think> viene sin cierre (truncado), quitar desde donde empieza
    aiResponse = aiResponse.replace(/<think>[\s\S]*$/g, '').trim();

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
