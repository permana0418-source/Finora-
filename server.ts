import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getValidGeminiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface AiChatBody {
  message?: unknown;
  language?: unknown;
  currency?: unknown;
  consentGiven?: unknown;
  financialContext?: unknown;
  history?: unknown;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getValidGeminiKey()),
    });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const apiKey = getValidGeminiKey();
    if (!apiKey) {
      res.status(503).json({
        configured: false,
        error: 'Gemini AI is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body || {}) as AiChatBody;
    if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) {
      res.status(400).json({ error: 'Please provide a valid question under 2000 characters.' });
      return;
    }

    const language = body.language === 'id' ? 'id' : 'en';
    const currency = typeof body.currency === 'string' && body.currency.length <= 6 ? body.currency : 'USD';
    const consentGiven = body.consentGiven === true;

    const historyItems: ChatTurn[] = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .filter(
            (item): item is ChatTurn =>
              Boolean(item) &&
              typeof item === 'object' &&
              ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
              typeof (item as ChatTurn).content === 'string' &&
              (item as ChatTurn).content.length <= 3000
          )
      : [];

    const contextBlock =
      consentGiven && body.financialContext && typeof body.financialContext === 'object'
        ? `\n\nUSER RECORDED FINANCIAL SUMMARY (Currency: ${currency}):\n${JSON.stringify(body.financialContext).slice(0, 12000)}`
        : '\n\nUSER DATA ACCESS: Disabled by user. Answer with general, actionable personal finance principles without inventing user numbers.';

    const systemInstruction = [
      'You are FINORA AI, a helpful, clear, responsible personal finance assistant inside the FINORA personal finance tracking application.',
      `Always reply in ${language === 'id' ? 'Indonesian (Bahasa Indonesia)' : 'English'}.`,
      'Core rules:',
      '1. Never invent, fabricate, or assume financial figures, balances, or transactions that are not explicitly present in the provided user summary.',
      '2. If user data access is disabled or if no transactions exist yet, state that clearly and give helpful general guidance or explain how to record their entries in FINORA.',
      '3. Never promise guaranteed investment returns, financial profits, or give regulated investment/tax/legal advice.',
      '4. FINORA is a manual personal finance tracker with no top-ups, no bank links, and zero fees. Never tell the user to deposit money into FINORA.',
      '5. Keep answers structured, concise, warm, and practical with concrete next steps based on the user’s recorded numbers when shared.',
      contextBlock,
    ].join('\n');

    const conversationPrompt =
      historyItems.length > 0
        ? [
            'Previous conversation:',
            ...historyItems.map((h) => `${h.role === 'user' ? 'User' : 'FINORA AI'}: ${h.content}`),
            `User: ${body.message.trim()}`,
          ].join('\n\n')
        : body.message.trim();

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: conversationPrompt,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'FINORA AI returned an empty response. Please try again.' });
        return;
      }

      res.json({ configured: true, reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini AI service.';
      const status =
        msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')
          ? 403
          : msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
      res.status(status).json({
        configured: true,
        error: msg,
      });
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
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FINORA server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FINORA server:', err);
  process.exit(1);
});
