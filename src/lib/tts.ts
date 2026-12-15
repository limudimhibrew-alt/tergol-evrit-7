import type { TtsLineRequest, TtsStatus } from '../types';
import { API_BASE, isApiReady, wakeApi } from './api';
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
      const now = Date.now();
      if (now < rateLimitUntil) {
        if (await speakWithBrowserFallback(lines, token, profileId)) {
          onDone?.();
          return;
        }
        const secs = Math.max(1, Math.ceil((rateLimitUntil - now) / 1000));
        notify(
          'error',
          `ממתינים לפני בקשת שמע נוספת (${secs} שניות). למכסה מורחבת אפשר להגדיר מפתח בתשלום בהגדרות Secrets.`
        );
        return;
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
      const res = await fetch(`${API_BASE}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines, voiceProfile: profileId }),
      });

      if (token !== playbackToken) return;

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
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      if (token !== playbackToken) return;
      audioUrl = URL.createObjectURL(blob);
      audioCache.set(cacheKey, audioUrl);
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
