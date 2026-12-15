import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
// import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

/*
 * ============================================================================
 * FUNCIONES DE IA COMENTADAS (Nano Banana 3, Gemini, Lyria, Omni Flash)
 * Las tarjetas e ilustraciones ya vienen pre-generadas localmente en
 * src/assets/images/ y listas para personalizar y exportar.
 * ============================================================================
 *
 * function createGeminiClient(): GoogleGenAI | null {
 *   const apiKey = process.env.GEMINI_API_KEY;
 *   if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
 *     return null;
 *   }
 *   return new GoogleGenAI({
 *     apiKey,
 *     httpOptions: {
 *       headers: {
 *         'User-Agent': 'aistudio-build',
 *       },
 *     },
 *   });
 * }
 *
 * function handleGeminiError(err: unknown, res: Response) {
 *   const message = err instanceof Error ? err.message : String(err);
 *   const statusMatch = message.match(/\b(400|403|404|429|500|503)\b/);
 *   const status = statusMatch ? Number(statusMatch[1]) : 500;
 *   return res.status(status >= 400 && status < 600 ? status : 500).json({
 *     error: message,
 *     code: 'GEMINI_API_ERROR',
 *   });
 * }
 */

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, mode: 'pregenerated-assets' });
  });

  /*
   * Rutas de IA comentadas a petición del usuario:
   *
   * app.post('/api/gemini/reflection', async (req: Request, res: Response) => { ... });
   * app.post('/api/gemini/image', async (req: Request, res: Response) => { ... }); // gemini-nano-banana-3
   * app.post('/api/gemini/music', async (req: Request, res: Response) => { ... }); // lyria-3-clip-preview
   * app.post('/api/gemini/video', async (req: Request, res: Response) => { ... }); // gemini-omni-1.2-flash
   */

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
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

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Lumiere Adviento server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
