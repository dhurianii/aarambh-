import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '1mb' }));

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

interface ReflectPayload {
  language?: 'en' | 'hi';
  summary?: {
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

app.post('/api/reflect', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'API_KEY_MISSING',
      message:
        'Weekly reflections need a configured GEMINI_API_KEY in Settings > Secrets. Your local journal and garden continue to work fully offline.',
    });
  }

  const body = (req.body || {}) as ReflectPayload;
  const language = body.language === 'hi' ? 'hi' : 'en';
  const summary = body.summary;

  if (!summary) {
    return res.status(400).json({
      error: 'INVALID_PAYLOAD',
      message: 'Missing weekly summary data.',
    });
  }

  const languageGuidance =
    language === 'hi'
      ? 'Write in warm, natural Hinglish (Roman script mixing gentle Hindi and English, e.g. "Is hafte aapne..." / "Ek chhota sa suggestion"). Keep it heartfelt and modern, never awkward.'
      : 'Write in warm, calm, grounded English.';

  const notesText =
    summary.notes && summary.notes.length > 0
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

  try {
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
    const distPath = path.resolve(__dirname, 'dist');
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
