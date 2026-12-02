import { GoogleGenAI } from '@google/genai';

export interface Env {
  ASSETS: Fetcher;
  GEMINI_API_KEY?: string;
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

const MAX_BODY_BYTES = 256 * 1024;

function getValidGeminiKey(env: Env): string | null {
  const key = env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function handleHealth(env: Env): Response {
  return Response.json({
    ok: true,
    runtime: 'cloudflare-workers',
    aiConfigured: Boolean(getValidGeminiKey(env)),
  });
}

async function handleAiChat(request: Request, env: Env): Promise<Response> {
  const apiKey = getValidGeminiKey(env);
  if (!apiKey) {
    return Response.json(
      {
        configured: false,
        error:
          'Gemini AI is not configured yet. Please add GEMINI_API_KEY in Cloudflare Workers Secrets.',
      },
      { status: 503 }
    );
  }

  const contentLength = Number(request.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: 'Request payload is too large.' }, { status: 413 });
  }

  let body: AiChatBody;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return Response.json({ error: 'Request payload is too large.' }, { status: 413 });
    }
    body = (raw ? JSON.parse(raw) : {}) as AiChatBody;
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 2000) {
    return Response.json(
      { error: 'Please provide a valid question under 2000 characters.' },
      { status: 400 }
    );
  }

  const language = body.language === 'id' ? 'id' : 'en';
  const currency =
    typeof body.currency === 'string' && body.currency.length <= 6 ? body.currency : 'IDR';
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
      return Response.json(
        { error: 'FINORA AI returned an empty response. Please try again.' },
        { status: 502 }
      );
    }

    return Response.json({ configured: true, reply });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unable to reach Gemini AI service.';
    const status =
      msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')
        ? 403
        : msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 500;
    return Response.json(
      {
        configured: true,
        error: msg,
      },
      { status }
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      if (request.method !== 'GET') {
        return Response.json({ error: 'Method Not Allowed' }, { status: 405 });
      }
      return handleHealth(env);
    }

    if (url.pathname === '/api/ai/chat') {
      if (request.method !== 'POST') {
        return Response.json({ error: 'Method Not Allowed' }, { status: 405 });
      }
      return handleAiChat(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return Response.json({ error: 'API endpoint not found.' }, { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
