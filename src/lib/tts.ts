import type { TtsLineRequest, TtsStatus } from '../types';
import { API_BASE, isApiReady, wakeApi } from './api';
import { ttsKey } from './ttsKey';
import {
  DEFAULT_VOICE_ID,
  getVoicePersona,
  type VoicePersonaId,
} from './voices';

type TtsListener = (status: TtsStatus, error: string | null) => void;
type VoiceListener = (voiceId: VoicePersonaId) => void;

const VOICE_STORAGE_KEY = 'ivrit7-voice-id';

function loadSavedVoiceId(): VoicePersonaId {
  try {
    if (typeof window === 'undefined') return DEFAULT_VOICE_ID;
    const raw = window.localStorage.getItem(VOICE_STORAGE_KEY);
    if (raw === 'noa' || raw === 'maya' || raw === 'yoav' || raw === 'omer') {
      return raw;
    }
  } catch {
    // ignore
  }
  return DEFAULT_VOICE_ID;
}

const audioCache = new Map<string, string>();
const DEVICE_CACHE = 'ivrit7-tts-v1';

/** Key for the device's own cache, so a clip made once never uses the quota again */
function deviceCacheUrl(key: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < key.length; i++) {
    const c = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822507);
  }
  return `https://tts-cache.local/${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}${key.length}`;
}

async function readDeviceCache(key: string): Promise<Blob | null> {
  try {
    if (typeof caches === 'undefined') return null;
    const cache = await caches.open(DEVICE_CACHE);
    const hit = await cache.match(deviceCacheUrl(key));
    return hit ? await hit.blob() : null;
  } catch {
    return null;
  }
}

async function writeDeviceCache(key: string, blob: Blob): Promise<void> {
  try {
    if (typeof caches === 'undefined') return;
    const cache = await caches.open(DEVICE_CACHE);
    await cache.put(deviceCacheUrl(key), new Response(blob, { headers: { 'Content-Type': blob.type || 'audio/wav' } }));
  } catch {
    // storage full or blocked: the clip still plays
  }
}

// Audio files made once ahead of time (.github/workflows/tts-audio.yml); no quota needed
const STATIC_AUDIO = [
  'https://cdn.jsdelivr.net/gh/limudimhibrew-alt/tergol-evrit-7@tts-audio/tts/',
  'https://raw.githubusercontent.com/limudimhibrew-alt/tergol-evrit-7/tts-audio/tts/',
];
let manifestPromise: Promise<Set<string>> | null = null;

function loadManifest(): Promise<Set<string>> {
  if (!manifestPromise) {
    manifestPromise = (async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(`${STATIC_AUDIO[1]}manifest.json?d=${new Date().toISOString().slice(0, 13)}`, {
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (!res.ok) return new Set<string>();
        const data = (await res.json()) as { ids?: string[] };
        return new Set(data.ids || []);
      } catch {
        return new Set<string>();
      }
    })();
  }
  return manifestPromise;
}
if (typeof window !== 'undefined') void loadManifest();

async function staticAudioId(lines: TtsLineRequest[]): Promise<string | null> {
  try {
    const norm = lines
      .map((l) => ({ t: String(l.text ?? '').trim(), v: l.voice === 'rounded' ? 'rounded' : 'airy' }))
      .filter((l) => l.t);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ttsKey(norm)));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
  } catch {
    return null;
  }
}

async function fetchStaticAudio(lines: TtsLineRequest[]): Promise<Blob | null> {
  const id = await staticAudioId(lines);
  if (!id || !(await loadManifest()).has(id)) return null;
  for (const base of STATIC_AUDIO) {
    try {
      const res = await fetch(`${base}${id}.mp3`);
      if (res.ok) return new Blob([await res.arrayBuffer()], { type: 'audio/mpeg' });
    } catch {
      // try the next copy
    }
  }
  return null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const MAX_WAIT_SECONDS = 45;
let activeAudio: HTMLAudioElement | null = null;
let playbackToken = 0;
let playbackRate = 1;
let rateLimitUntil = 0;
let activeVoiceProfile: VoicePersonaId = loadSavedVoiceId();
const listeners = new Set<TtsListener>();
const voiceListeners = new Set<VoiceListener>();
let cachedHebrewVoice: SpeechSynthesisVoice | null = null;

function findHebrewVoice(): SpeechSynthesisVoice | null {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    cachedHebrewVoice =
      window.speechSynthesis.getVoices().find((v) => /^(he|iw)/i.test(v.lang)) || null;
    return cachedHebrewVoice;
  } catch {
    return null;
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  findHebrewVoice();
  try {
    window.speechSynthesis.addEventListener('voiceschanged', findHebrewVoice);
  } catch {
    // ignore
  }
}

function notify(status: TtsStatus, error: string | null = null): void {
  listeners.forEach((fn) => fn(status, error));
}

export function subscribeTts(listener: TtsListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getActiveVoiceProfile(): VoicePersonaId {
  return activeVoiceProfile;
}

export function setActiveVoiceProfile(voiceId: VoicePersonaId): void {
  activeVoiceProfile = voiceId;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(VOICE_STORAGE_KEY, voiceId);
    }
  } catch {
    // ignore
  }
  voiceListeners.forEach((fn) => fn(voiceId));
}

export function subscribeVoiceProfile(listener: VoiceListener): () => void {
  voiceListeners.add(listener);
  return () => {
    voiceListeners.delete(listener);
  };
}

export function setTtsRate(rate: number): void {
  playbackRate = rate;
  if (activeAudio) {
    activeAudio.playbackRate = rate;
  }
}

export function stopTts(): void {
  playbackToken += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio.onended = null;
      activeAudio.onerror = null;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
  notify('idle', null);
}

function speakWithBrowserFallback(
  lines: TtsLineRequest[],
  token: number,
  profileId: VoicePersonaId
): Promise<boolean> {
  return new Promise((resolve) => {
    const voice = cachedHebrewVoice || findHebrewVoice();
    if (!voice || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(false);
      return;
    }
    const persona = getVoicePersona(profileId);
    try {
      window.speechSynthesis.cancel();
      let idx = 0;
      const playNext = () => {
        if (token !== playbackToken) {
          resolve(false);
          return;
        }
        if (idx >= lines.length) {
          notify('idle', null);
          resolve(true);
          return;
        }
        const item = lines[idx++];
        const utter = new SpeechSynthesisUtterance(item.text);
        utter.lang = 'he-IL';
        utter.voice = voice;
        utter.rate = 0.94 * playbackRate;
        utter.pitch = persona.gender === 'female' ? 1.16 : 0.92;
        utter.onend = playNext;
        utter.onerror = () => resolve(false);
        window.speechSynthesis.speak(utter);
      };
      notify('playing', null);
      playNext();
    } catch {
      resolve(false);
    }
  });
}

export async function speakLines(
  lines: TtsLineRequest[],
  onDone?: () => void,
  overrideVoiceProfile?: VoicePersonaId
): Promise<void> {
  if (!lines.length) return;
  stopTts();
  const token = ++playbackToken;
  const profileId = overrideVoiceProfile || activeVoiceProfile;
  const cacheKey = `v3:${profileId}:${JSON.stringify(lines)}`;

  try {
    let audioUrl = audioCache.get(cacheKey);
    if (!audioUrl) {
      const stored = await readDeviceCache(cacheKey);
      if (token !== playbackToken) return;
      if (stored) {
        audioUrl = URL.createObjectURL(stored);
        audioCache.set(cacheKey, audioUrl);
      }
    }
    if (!audioUrl) {
      const ready = await fetchStaticAudio(lines);
      if (token !== playbackToken) return;
      if (ready) {
        audioUrl = URL.createObjectURL(ready);
        audioCache.set(cacheKey, audioUrl);
        void writeDeviceCache(cacheKey, ready);
      }
    }
    if (!audioUrl) {
      // Short words and sentences: the device's own Hebrew voice is instant, free and unlimited.
      // The voice service's small free quota is kept for the long listening passages.
      const totalChars = lines.reduce((n, l) => n + String(l.text ?? '').length, 0);
      if (lines.length === 1 && totalChars <= 220) {
        if (await speakWithBrowserFallback(lines, token, profileId)) {
          onDone?.();
          return;
        }
        if (token !== playbackToken) return;
      }
      if (Date.now() < rateLimitUntil) {
        if (await speakWithBrowserFallback(lines, token, profileId)) {
          onDone?.();
          return;
        }
      }

      if (!isApiReady()) {
        // Server is still waking up: use the device's Hebrew voice, or wait if there is none
        const waking = wakeApi();
        if (await speakWithBrowserFallback(lines, token, profileId)) {
          onDone?.();
          return;
        }
        if (token !== playbackToken) return;
        notify('loading', null);
        await waking;
        if (token !== playbackToken) return;
      }

      notify('loading', null);
      let res: Response | null = null;
      // When the voice service is busy, wait and try again by itself
      for (let attempt = 0; attempt < 3; attempt++) {
        const waitMs = rateLimitUntil - Date.now();
        if (waitMs > 0) {
          if (waitMs > MAX_WAIT_SECONDS * 1000) break;
          notify(
            'loading',
            `השמע בדרך… ממתינים כ־${Math.ceil(waitMs / 1000)} שניות.` +
              (findHebrewVoice() ? '' : ' (במחשב הזה אין קול עברי מובנה. בדפדפן Edge או בטלפון השמע מיידי.)')
          );
          await sleep(waitMs);
          if (token !== playbackToken) return;
          notify('loading', null);
        }
        res = await fetch(`${API_BASE}/api/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lines, voiceProfile: profileId }),
        });
        if (token !== playbackToken) return;
        if (res.status !== 429) break;
        let retryAfter = 25;
        try {
          const data = (await res.clone().json()) as { retryAfter?: number };
          if (typeof data?.retryAfter === 'number') retryAfter = data.retryAfter;
        } catch {
          // ignore
        }
        rateLimitUntil = Date.now() + retryAfter * 1000;
      }
      if (!res) throw new Error('שירות ההקראה עמוס כרגע. נסו שוב בעוד דקה או קראו את התמליל.');

      if (!res.ok) {
        let message = 'שגיאה בטעינת השמע';
        let retryAfter = 0;
        try {
          const data = (await res.json()) as { error?: string; retryAfter?: number };
          if (data?.error) message = data.error;
          if (typeof data?.retryAfter === 'number') retryAfter = data.retryAfter;
        } catch {
          // ignore
        }
        if (res.status === 429) {
          rateLimitUntil = Date.now() + (retryAfter || 25) * 1000;
          message = 'שירות ההקראה עמוס כרגע. נסו שוב בעוד דקה או קראו את התמליל.';
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      if (token !== playbackToken) return;
      audioUrl = URL.createObjectURL(blob);
      audioCache.set(cacheKey, audioUrl);
      void writeDeviceCache(cacheKey, blob);
    }

    const audio = new Audio(audioUrl);
    audio.playbackRate = playbackRate;
    activeAudio = audio;
    audio.onended = () => {
      if (token === playbackToken) {
        activeAudio = null;
        notify('idle', null);
        onDone?.();
      }
    };
    audio.onerror = () => {
      if (token === playbackToken) {
        activeAudio = null;
        notify('error', 'לא ניתן להפעיל את קובץ השמע בדפדפן.');
      }
    };
    notify('playing', null);
    await audio.play();
  } catch (err) {
    if (token !== playbackToken) return;
    if (await speakWithBrowserFallback(lines, token, profileId)) {
      onDone?.();
      return;
    }
    notify(
      'error',
      err instanceof Error && err.message
        ? err.message
        : 'השמע לא זמין כרגע. אפשר לקרוא את התמליל או לנסות שוב.'
    );
  }
}

export function speakText(text: string, voice: 'airy' | 'rounded' = 'airy'): Promise<void> {
  return speakLines([{ text, voice }]);
}

export function speakLine(line: TtsLineRequest): Promise<void> {
  return speakLines([line]);
}

export function previewVoiceProfile(voiceId: VoicePersonaId): Promise<void> {
  const persona = getVoicePersona(voiceId);
  return speakLines([{ text: persona.sampleText, voice: 'airy' }], undefined, voiceId);
}
