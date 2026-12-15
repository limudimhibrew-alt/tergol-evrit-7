import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Dedicated module-scope TTS client using v1beta (required for speechConfig/speechMetadata in @google/genai >= 3.0)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface TtsLine {
  text: string;
  speaker?: string;
  voice?: string;
}

const MAX_CACHE_ENTRIES = 120;
const audioCache = new Map<string, Buffer>();

function cacheGet(key: string): Buffer | undefined {
  const existing = audioCache.get(key);
  if (!existing) return undefined;
  audioCache.delete(key);
  audioCache.set(key, existing);
  return existing;
}

function cacheSet(key: string, value: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, value);
}

type VoiceProfileId = 'noa' | 'maya' | 'yoav' | 'omer';

interface VoiceProfileConfig {
  primaryVoice: string;
  partnerVoice: string;
  primaryStyle: string;
  partnerStyle: string;
}

const VOICE_PROFILES: Record<VoiceProfileId, VoiceProfileConfig> = {
  noa: {
    primaryVoice: 'Zephyr',
    partnerVoice: 'Fenrir',
    primaryStyle:
      'Warm, youthful, cheerful and friendly young Israeli female narrator with a genuine smile, enthusiastic and encouraging for 7th grade students, crisp natural Israeli Hebrew pronunciation at an upbeat easy-to-follow pace',
    partnerStyle:
      'Warm, friendly young Israeli male peer speaking clearly and naturally in Israeli Hebrew for 7th grade students',
  },
  maya: {
    primaryVoice: 'Kore',
    partnerVoice: 'Puck',
    primaryStyle:
      'Gentle, warm, calm and friendly young Israeli female teacher with a soft welcoming smile, super clear and patient Israeli Hebrew pronunciation for 7th grade learners',
    partnerStyle:
      'Friendly, cheerful young Israeli male student speaking naturally in Israeli Hebrew',
  },
  yoav: {
    primaryVoice: 'Puck',
    partnerVoice: 'Zephyr',
    primaryStyle:
      'Youthful, energetic, upbeat and friendly Israeli teenage boy and young mentor with a bright joyful tone, motivating and lively for 7th grade students, crisp natural Israeli Hebrew pronunciation',
    partnerStyle:
      'Warm, cheerful young Israeli female friend speaking clearly in Israeli Hebrew',
  },
  omer: {
    primaryVoice: 'Fenrir',
    partnerVoice: 'Zephyr',
    primaryStyle:
      'Warm, kind, friendly and reassuring young Israeli male narrator speaking clearly and warmly with a gentle smile at a comfortable pace for 7th grade students in natural Israeli Hebrew',
    partnerStyle:
      'Warm, bright young Israeli female narrator speaking clearly in Israeli Hebrew',
  },
};

function resolveVoiceProfile(raw?: unknown): VoiceProfileId {
  if (raw === 'noa' || raw === 'maya' || raw === 'yoav' || raw === 'omer') {
    return raw;
  }
  return 'noa';
}

function extractRetryAfterSeconds(err: unknown): number {
  const message = err instanceof Error ? err.message : String(err ?? '');
  const match = message.match(/retry\s*(?:after|in)?\s*(\d+)/i);
  if (match) {
    const parsed = Number(match[1]);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 120) {
      return parsed;
    }
  }
  return 25;
}

function isRateLimitError(err: unknown): boolean {
  const status = (err as { status?: number; code?: number })?.status ?? (err as { code?: number })?.code;
  if (status === 429) return true;
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(msg);
}

async function synthesizeHebrewSpeech(lines: TtsLine[], profileId: VoiceProfileId): Promise<Buffer> {
  const cleanLines = lines
    .map((line) => ({
      text: String(line.text ?? '').trim(),
      speaker: line.speaker ? String(line.speaker).trim() : '',
      voice: line.voice === 'rounded' ? 'rounded' : 'airy',
    }))
    .filter((line) => line.text.length > 0);

  if (cleanLines.length === 0) {
    throw new Error('לא נשלח טקסט להשמעה.');
  }

  const profile = VOICE_PROFILES[profileId];
  const distinctVoices = Array.from(new Set(cleanLines.map((l) => l.voice)));
  const useMultiSpeaker = distinctVoices.length === 2 && cleanLines.length > 1;

  if (useMultiSpeaker) {
    const speakerMap: Record<string, string> = {
      airy: 'SpeakerA',
      rounded: 'SpeakerB',
    };

    const parts = cleanLines.map((line) => {
      const sp = speakerMap[line.voice] ?? 'SpeakerA';
      return {
        text: `${sp}: ${line.text}`,
        speechMetadata: {
          speaker: sp,
          style: line.voice === 'rounded' ? profile.partnerStyle : profile.primaryStyle,
        },
      };
    });

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [{ role: 'user', parts }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              {
                speaker: 'SpeakerA',
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: profile.primaryVoice },
                },
              },
              {
                speaker: 'SpeakerB',
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: profile.partnerVoice },
                },
              },
            ],
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('לא התקבל קובץ שמע משירות ההקראה.');
    }
    return Buffer.from(base64Audio, 'base64');
  }

  // Single speaker — ALWAYS uses the student's chosen voice profile across the entire system
  const combinedText = cleanLines.map((l) => l.text).join('\n');

  const response = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: combinedText,
            speechMetadata: {
              style: profile.primaryStyle,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: profile.primaryVoice },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('לא התקבל קובץ שמע משירות ההקראה.');
  }
  return Buffer.from(base64Audio, 'base64');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // The GitHub Pages copy of the site uses this server for speech
  app.use('/api', (req, res, next) => {
    if (req.headers.origin === 'https://limudimhibrew-alt.github.io') {
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Max-Age', '86400');
    }
    res.setHeader('Vary', 'Origin');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ttsConfigured: Boolean(process.env.GEMINI_API_KEY), voiceProfiles: Object.keys(VOICE_PROFILES) });
  });

  app.get('/api/download-project', (_req, res) => {
    const zipPath = path.resolve(__dirname, 'export', 'tergol-evrit-grade7.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({ error: 'קובץ ההורדה לא נמצא.' });
      return;
    }
    res.download(zipPath, 'tergol-evrit-grade7.zip');
  });

  app.post('/api/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'שירות ההקראה של Gemini אינו מוגדר כרגע (חסר מפתח API).',
        });
        return;
      }

      const rawLines = Array.isArray(req.body?.lines) ? (req.body.lines as TtsLine[]) : [];
      if (rawLines.length === 0 || rawLines.length > 40) {
        res.status(400).json({ error: 'בקשת שמע לא תקינה.' });
        return;
      }

      const totalLength = rawLines.reduce((acc, l) => acc + String(l?.text ?? '').length, 0);
      if (totalLength === 0 || totalLength > 4500) {
        res.status(400).json({ error: 'אורך הטקסט להשמעה חורג מהמותר.' });
        return;
      }

      const profileId = resolveVoiceProfile(req.body?.voiceProfile);

      const cacheKey =
        `v3:${profileId}:` +
        JSON.stringify(
          rawLines.map((l) => ({
            t: String(l?.text ?? '').trim(),
            v: l?.voice === 'rounded' ? 'rounded' : 'airy',
          }))
        );

      const cached = cacheGet(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.send(cached);
        return;
      }

      const wavBuffer = await synthesizeHebrewSpeech(rawLines, profileId);
      cacheSet(cacheKey, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(wavBuffer);
    } catch (err) {
      if (isRateLimitError(err)) {
        const retryAfter = extractRetryAfterSeconds(err);
        res.status(429).json({
          error: 'מכסת ההקראה הזמנית נוצלה. אפשר לנסות שוב בעוד כמה שניות או לקרוא את התמליל.',
          retryAfter,
        });
        return;
      }
      const message = err instanceof Error ? err.message : 'שגיאה ביצירת השמע.';
      console.error('TTS error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          const rel = path.relative(distDir, filePath).split(path.sep).join('/');
          if (/^assets\/index-[\w-]+\.(js|css)$/.test(rel)) {
            // Built files get a new name whenever their content changes
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(webp|png|jpe?g|pdf)$/.test(rel)) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          } else {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
