import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

/**
 * Creates a configured GoogleGenAI instance using the server-side environment key.
 * @returns Configured GoogleGenAI client or null when GEMINI_API_KEY is absent.
 */
function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Normalizes Gemini API errors into user-friendly HTTP responses without masking failures.
 */
function handleGeminiError(err: unknown, res: Response) {
  const message = err instanceof Error ? err.message : String(err);
  const statusMatch = message.match(/\b(400|403|404|429|500|503)\b/);
  const status = statusMatch ? Number(statusMatch[1]) : 500;

  let code = 'GEMINI_API_ERROR';
  let hint =
    'Ocurrió un error al comunicarse con el servicio de generación. Intenta nuevamente en unos segundos.';

  if (/RESOURCE_EXHAUSTED|429|quota|billing|paid/i.test(message)) {
    code = 'PAID_TIER_REQUIRED';
    hint =
      'Este modelo requiere una clave API con facturación habilitada en Settings > Secrets.';
  } else if (/PERMISSION_DENIED|API_KEY_INVALID|403|400/i.test(message)) {
    code = 'API_KEY_INVALID';
    hint =
      'Verifica que tu clave GEMINI_API_KEY esté configurada correctamente en Settings > Secrets.';
  } else if (/NOT_FOUND|404/i.test(message)) {
    code = 'MODEL_NOT_FOUND';
    hint = 'El modelo solicitado no está disponible en este momento.';
  }

  return res.status(status >= 400 && status < 600 ? status : 500).json({
    error: message,
    code,
    hint,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasKey: Boolean(createGeminiClient()) });
  });

  /**
   * POST /api/gemini/reflection
   * Generates a personalized emotive message, reflection, and daily health challenge
   * using gemini-4-hydrogen.
   */
  app.post('/api/gemini/reflection', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      return res.status(400).json({
        code: 'MISSING_API_KEY',
        error: 'GEMINI_API_KEY no configurada.',
        hint: 'Configura GEMINI_API_KEY en Settings > Secrets para generar mensajes con IA.',
      });
    }

    try {
      const {
        mode = 'daily',
        recipientName = 'alguien especial',
        recipientProfile = 'Mujer adulta',
        relationship = 'Familiar querido',
        day = 1,
        milestonesSummary = '',
      } = req.body ?? {};

      if (mode === 'farewell') {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Escribe un cierre emotivo y profundamente motivador para el 31 de diciembre en español.
El usuario registró estos logros e hitos durante el año:
${milestonesSummary || 'Constancia en hábitos saludables, gratitud diaria y cuidado de sus vínculos cercanos.'}

Devuelve un JSON con:
- title: título poético corto de despedida de año (máx 8 palabras)
- reflection: carta emotiva de 2 párrafos reconociendo su esfuerzo, resiliencia y bienestar
- nextYearIntention: frase inspiradora corta para comenzar el nuevo año con salud y esperanza`,
          config: {
            systemInstruction:
              'Eres un mentor cálido, humano y motivador especializado en bienestar emocional y cierre de año.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                reflection: { type: Type.STRING },
                nextYearIntention: { type: Type.STRING },
              },
              required: ['title', 'reflection', 'nextYearIntention'],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim());
        return res.json(parsed);
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Crea una sorpresa para el día ${day} de diciembre de un calendario de Adviento acogedor y saludable.
Destinatario: ${recipientName} (${relationship}, perfil: ${recipientProfile}).
Devuelve JSON en español con:
- reflection: reflexión emotiva y motivadora de 2-3 frases sobre gratitud, esperanza y presencia.
- personalMessage: dedicatoria cálida y personalizada dirigida a ${recipientName} (máximo 45 palabras).
- challengeTitle: nombre corto de un desafío diario de salud física o bienestar mental (máximo 6 palabras).
- challengeDescription: instrucción clara y motivadora de 1-2 frases para cumplir hoy.`,
        config: {
          systemInstruction:
            'Redacta textos cálidos, poéticos, realistas y orientados a la salud integral en español neutro.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reflection: { type: Type.STRING },
              personalMessage: { type: Type.STRING },
              challengeTitle: { type: Type.STRING },
              challengeDescription: { type: Type.STRING },
            },
            required: [
              'reflection',
              'personalMessage',
              'challengeTitle',
              'challengeDescription',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  /**
   * POST /api/gemini/image
   * Generates bespoke Advent gift artwork for women and men of diverse ages
   * using gemini-nano-banana-3.
   */
  app.post('/api/gemini/image', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      return res.status(400).json({
        code: 'MISSING_API_KEY',
        error: 'GEMINI_API_KEY no configurada.',
        hint: 'Configura una clave API de pago en Settings > Secrets para usar Nano Banana 3.',
      });
    }

    try {
      const {
        recipientName = 'Ser querido',
        gender = 'Mujer',
        ageGroup = 'Adulta (30-55 años)',
        style = 'Ilustración acuarela cálida y editorial',
        theme = 'Luz de invierno y hogar acogedor',
        aspectRatio = '3:4',
      } = req.body ?? {};

      const prompt = `${style}. A heartfelt, cozy holiday Advent gift portrait and greeting artwork designed for a ${gender} (${ageGroup}) named ${recipientName}. Scene theme: ${theme}. Warm amber candlelight, pine sprigs, gentle snowfall, refined editorial stationery aesthetic, joyful serene expression, no text or watermarks.`;

      const response = await ai.models.generateContent({
        model: 'gemini-nano-banana-3',
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: {
            aspectRatio,
            imageSize: '1K',
          },
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const mimeType = part.inlineData.mimeType ?? 'image/png';
          return res.json({
            imageDataUrl: `data:${mimeType};base64,${part.inlineData.data}`,
          });
        }
      }

      return res.status(502).json({
        code: 'EMPTY_IMAGE_OUTPUT',
        error: 'No se recibió imagen de Nano Banana 3.',
        hint: 'Intenta ajustar la descripción y volver a generar.',
      });
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  /**
   * POST /api/gemini/music
   * Generates custom festive background music using lyria-3-clip-preview or lyria-3-pro-preview.
   */
  app.post('/api/gemini/music', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      return res.status(400).json({
        code: 'MISSING_API_KEY',
        error: 'GEMINI_API_KEY no configurada.',
        hint: 'Configura una clave API de pago en Settings > Secrets para generar música con Lyria.',
      });
    }

    try {
      const {
        mood = 'Villancico acústico cálido con piano, celesta, arpa y campanas suaves de invierno',
        model = 'lyria-3-clip-preview',
      } = req.body ?? {};

      const selectedModel =
        model === 'lyria-3-pro-preview'
          ? 'lyria-3-pro-preview'
          : 'lyria-3-clip-preview';

      const response = await ai.models.generateContentStream({
        model: selectedModel,
        contents: `Generate a cozy, uplifting festive holiday instrumental & warm seasonal track: ${mood}`,
      });

      const audioChunks: Buffer[] = [];
      let lyrics = '';
      let mimeType = 'audio/mpeg';

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (audioChunks.length === 0 && part.inlineData.mimeType) {
              mimeType = part.inlineData.mimeType;
            }
            audioChunks.push(Buffer.from(part.inlineData.data, 'base64'));
          }
          if (part.text) {
            lyrics += part.text;
          }
        }
      }

      if (audioChunks.length === 0) {
        return res.status(502).json({
          code: 'EMPTY_AUDIO_OUTPUT',
          error: 'Lyria no devolvió audio para este prompt.',
          hint: 'Intenta otra descripción musical navideña.',
        });
      }

      const audioBase64 = Buffer.concat(audioChunks).toString('base64');
      return res.json({
        audioDataUrl: `data:${mimeType};base64,${audioBase64}`,
        lyrics: lyrics.trim(),
        model: selectedModel,
      });
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  /**
   * POST /api/gemini/video
   * Generates a festive Advent greeting video (16:9 or 9:16) using gemini-omni-1.2-flash
   * via the Interactions API (ai.interactions.create).
   */
  app.post('/api/gemini/video', async (req: Request, res: Response) => {
    const ai = createGeminiClient();
    if (!ai) {
      return res.status(400).json({
        code: 'MISSING_API_KEY',
        error: 'GEMINI_API_KEY no configurada.',
        hint: 'Configura una clave API de pago en Settings > Secrets para generar video con Gemini Omni Flash.',
      });
    }

    try {
      const {
        prompt = 'A warm velvet Advent gift box opening gently beside a glowing fireplace while golden snowflakes swirl softly in slow motion, cozy cinematic lighting.',
        aspectRatio = '16:9',
        duration = '5s',
      } = req.body ?? {};

      const validAspect = aspectRatio === '9:16' ? '9:16' : '16:9';

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: prompt,
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: validAspect,
            duration,
            resolution: '720p',
          },
        },
        { timeout: 300_000 }
      );

      const videoPart = interaction.output_video;
      if (videoPart?.data) {
        const mimeType = videoPart.mime_type || 'video/mp4';
        return res.json({
          videoDataUrl: `data:${mimeType};base64,${videoPart.data}`,
          aspectRatio: validAspect,
        });
      }

      if (videoPart?.uri) {
        return res.json({
          videoUri: videoPart.uri,
          aspectRatio: validAspect,
        });
      }

      return res.status(502).json({
        code: 'EMPTY_VIDEO_OUTPUT',
        error: 'No se recibió video de Gemini Omni Flash.',
        hint: 'Intenta describir una escena festiva más sencilla.',
      });
    } catch (err) {
      return handleGeminiError(err, res);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lumiere Adviento server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
