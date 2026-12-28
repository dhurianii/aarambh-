import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Trust proxy so req.ip reflects the client behind a reverse proxy
app.set('trust proxy', 1);

app.use(express.json({ limit: '1mb' }));

// Guard malformed JSON bodies with 400
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err && typeof err === 'object' && 'type' in err && err.type === 'entity.parse.failed') {
    res.status(400).json({
      error: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    });
    return;
  }
  next(err);
});

// Simple in-memory per-IP rate limiting (10 requests per 60 seconds)
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 10;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [ip, bucket] of rateBuckets.entries()) {
    if (now >= bucket.resetAt) {
      rateBuckets.delete(ip);
    }
  }
}, RATE_LIMIT_WINDOW_MS);
cleanupTimer.unref?.();

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateBuckets.get(ip);
  if (!existing || now >= existing.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface ValidatedReflectPayload {
  language: 'en' | 'hi';
  summary: {
    dateRange: string;
    totalVotes: number;
    fullCount: number;
    miniCount: number;
    comebackCount: number;
    avgMood: number | null;
    avgEnergy: number | null;
    avgSleep: number | null;
    identities: string[];
    notes: { date: string; text: string }[];
    activeDays: number;
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isNonNegativeInt(v: unknown, max: number): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;
}

function isNullableScore(v: unknown): v is number | null {
  if (v === null) return true;
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 5;
}

function validateReflectBody(body: unknown): { ok: true; data: ValidatedReflectPayload } | { ok: false; message: string } {
  if (!isPlainObject(body)) {
    return { ok: false, message: 'Request body must be a JSON object.' };
  }

  if (body.language !== undefined && body.language !== 'en' && body.language !== 'hi') {
    return { ok: false, message: 'Invalid language. Expected "en" or "hi".' };
  }
  const language: 'en' | 'hi' = body.language === 'hi' ? 'hi' : 'en';

  const summary = body.summary;
  if (!isPlainObject(summary)) {
    return { ok: false, message: 'Missing or invalid weekly summary object.' };
  }

  if (typeof summary.dateRange !== 'string' || summary.dateRange.trim().length === 0 || summary.dateRange.length > 100) {
    return { ok: false, message: 'Invalid dateRange.' };
  }
  if (!isNonNegativeInt(summary.totalVotes, 1000)) {
    return { ok: false, message: 'Invalid totalVotes.' };
  }
  if (!isNonNegativeInt(summary.fullCount, 1000)) {
    return { ok: false, message: 'Invalid fullCount.' };
  }
  if (!isNonNegativeInt(summary.miniCount, 1000)) {
    return { ok: false, message: 'Invalid miniCount.' };
  }
  if (!isNonNegativeInt(summary.comebackCount, 100)) {
    return { ok: false, message: 'Invalid comebackCount.' };
  }
  if (!isNonNegativeInt(summary.activeDays, 7)) {
    return { ok: false, message: 'Invalid activeDays.' };
  }
  if (!isNullableScore(summary.avgMood) || !isNullableScore(summary.avgEnergy) || !isNullableScore(summary.avgSleep)) {
    return { ok: false, message: 'Check-in averages must be null or a number between 0 and 5.' };
  }
  if (!Array.isArray(summary.identities) || summary.identities.length > 10) {
    return { ok: false, message: 'Identities must be an array of up to 10 strings.' };
  }
  const identities: string[] = [];
  for (const item of summary.identities) {
    if (typeof item !== 'string' || item.length > 200) {
      return { ok: false, message: 'Each identity must be a string up to 200 characters.' };
    }
    identities.push(item.trim());
  }

  if (!Array.isArray(summary.notes) || summary.notes.length > 30) {
    return { ok: false, message: 'Notes must be an array of up to 30 entries.' };
  }
  const notes: { date: string; text: string }[] = [];
  for (const item of summary.notes) {
    if (
      !isPlainObject(item) ||
      typeof item.date !== 'string' ||
      item.date.length === 0 ||
      item.date.length > 40 ||
      typeof item.text !== 'string' ||
      item.text.length > 1000
    ) {
      return { ok: false, message: 'Each note must have valid date and text strings.' };
    }
    notes.push({ date: item.date.trim(), text: item.text.trim() });
  }

  return {
    ok: true,
    data: {
      language,
      summary: {
        dateRange: summary.dateRange.trim(),
        totalVotes: summary.totalVotes,
        fullCount: summary.fullCount,
        miniCount: summary.miniCount,
        comebackCount: summary.comebackCount,
        activeDays: summary.activeDays,
        avgMood: summary.avgMood,
        avgEnergy: summary.avgEnergy,
        avgSleep: summary.avgSleep,
        identities,
        notes,
      },
    },
  };
}

app.post('/api/reflect', async (req, res) => {
  try {
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : '') ||
      req.ip ||
      'unknown';

    const limit = checkRateLimit(clientIp);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Too many reflection requests. Please wait a minute and try again.',
      });
    }

    const validation = validateReflectBody(req.body);
    if (!validation.ok) {
      return res.status(400).json({
        error: 'INVALID_PAYLOAD',
        message: validation.message,
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'API_KEY_MISSING',
        message:
          'Weekly reflections need a configured GEMINI_API_KEY in Settings > Secrets. Your local journal and garden continue to work fully offline.',
      });
    }

    const { language, summary } = validation.data;

    const languageGuidance =
      language === 'hi'
        ? 'Write in warm, natural Hinglish (Roman script mixing gentle Hindi and English, e.g. "Is hafte aapne..." / "Ek chhota sa suggestion"). Keep it heartfelt and modern, never awkward.'
        : 'Write in warm, calm, grounded English.';

    const notesText =
      summary.notes.length > 0
        ? summary.notes
            .slice(0, 12)
            .map((n) => `- ${n.date}: ${n.text.slice(0, 220)}`)
            .join('\n')
        : 'No written notes this week.';

    const prompt = [
      `Reflect on this person's last 7 days (${summary.dateRange}).`,
      `Identities they are nurturing: ${summary.identities.join(', ') || 'Still choosing'}`,
      `Active days: ${summary.activeDays} of 7`,
      `Total votes (completed actions): ${summary.totalVotes} (${summary.fullCount} full, ${summary.miniCount} mini)`,
      `Comebacks celebrated: ${summary.comebackCount}`,
      `Average mood: ${summary.avgMood !== null ? summary.avgMood.toFixed(1) + '/5' : 'not logged'}`,
      `Average energy: ${summary.avgEnergy !== null ? summary.avgEnergy.toFixed(1) + '/5' : 'not logged'}`,
      `Average sleep: ${summary.avgSleep !== null ? summary.avgSleep.toFixed(1) + '/5' : 'not logged'}`,
      `Notes:\n${notesText}`,
      '',
      'Return exactly one JSON object with keys: pattern, win, suggestion.',
      'Strict rule: all three fields combined MUST be under 80 words total.',
      languageGuidance,
    ].join('\n');

    const systemInstruction =
      'You are Aarambh, a warm, calm, non-judgmental personal growth companion. Never guilt, lecture, or scold. Celebrate mini actions and comebacks as genuine victories. Avoid clichés and emojis. Keep the combined response across pattern, win, and suggestion strictly under 80 words total.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            pattern: {
              type: 'string',
              description: 'One gentle pattern noticed from mood, energy, notes, or completions.',
            },
            win: {
              type: 'string',
              description: 'One warm, specific win worth noticing from the week.',
            },
            suggestion: {
              type: 'string',
              description: 'One tiny, kind suggestion for the coming week.',
            },
          },
          required: ['pattern', 'win', 'suggestion'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return res.status(502).json({
        error: 'EMPTY_RESPONSE',
        message: 'Could not generate a reflection right now. Please try again in a moment.',
      });
    }

    const parsed = JSON.parse(rawText) as {
      pattern?: string;
      win?: string;
      suggestion?: string;
    };

    return res.json({
      pattern: String(parsed.pattern || '').trim(),
      win: String(parsed.win || '').trim(),
      suggestion: String(parsed.suggestion || '').trim(),
      generatedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error calling Gemini API.';
    const status = message.includes('429')
      ? 429
      : message.includes('403') || message.includes('API_KEY')
        ? 403
        : 500;
    return res.status(status).json({
      error: status === 429 ? 'RATE_LIMITED' : status === 403 ? 'API_KEY_INVALID' : 'UPSTREAM_ERROR',
      message:
        status === 429
          ? 'The reflection service is momentarily busy. Please pause and try again shortly.'
          : status === 403
            ? 'Please check your GEMINI_API_KEY in Settings > Secrets.'
            : 'Unable to reach the reflection service right now. Try again shortly.',
    });
  }
});

async function start() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Support running from either dist/server.js or repo root (tsx server.ts)
    const distPath = fs.existsSync(path.resolve(__dirname, 'index.html'))
      ? __dirname
      : path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.use((_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aarambh server listening on http://localhost:${PORT}`);
  });
}

start();
