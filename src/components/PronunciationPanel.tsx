import { useState } from 'react';
import { speakText } from '../lib/tts';
import type { TopicId, WordItem } from '../types';

const HARD_WORDS_STORAGE_KEY = 'ivrit7-hard-words-v1';

function loadHardWords(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(HARD_WORDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function useHardWords(topicId: TopicId) {
  const [map, setMap] = useState<Record<string, boolean>>(loadHardWords);

  const isHard = (he: string) => !!map[`${topicId}:${he}`];

  const toggleHard = (he: string, forceValue?: boolean) => {
    setMap((prev) => {
      const key = `${topicId}:${he}`;
      const nextVal = forceValue === undefined ? !prev[key] : forceValue;
      const next = { ...prev };
      if (nextVal) next[key] = true;
      else delete next[key];
      try {
        localStorage.setItem(HARD_WORDS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const countForTopic = (words: WordItem[]) =>
    words.filter((w) => !!map[`${topicId}:${w.he}`]).length;

  return { isHard, toggleHard, countForTopic };
}

interface PronunciationPanelProps {
  word: WordItem | null;
  onReplay?: () => void;
}

export function PronunciationPanel({ word, onReplay }: PronunciationPanelProps) {
  if (!word) return null;
  const syllables = word.syllables
    .split('-')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div
      aria-live="polite"
      className="rounded-2xl bg-gradient-to-l from-[#f5f3ff] via-white to-[#ecfeff] border border-[#ddd6fe] px-4 py-3 flex flex-wrap items-center justify-between gap-3 mb-4 shadow-2xs"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-3xl">{word.e}</span>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-bold text-[#5b21b6]">🗣️ הגייה בעברית:</span>
            <span className="text-[20px] font-extrabold text-[#23143d]">{word.nq}</span>
            <span className="ar text-[15px] text-[#0891b2] font-semibold">· {word.phoneticAr}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] text-[#5f537a]">חלוקה להברות:</span>
            {syllables.map((syl, i) => (
              <span
                key={`${syl}-${i}`}
                className="px-2 py-0.5 rounded-lg bg-[#ede9fe] text-[#5b21b6] text-[14px] font-bold"
              >
                {syl}
              </span>
            ))}
          </div>
          <div className="text-[13px] text-[#5f537a]">
            <b>במשפט:</b> &quot;{word.s}&quot;
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (onReplay) onReplay();
            else void speakText(word.nq);
          }}
          className="min-h-[40px] px-3.5 py-1 rounded-full bg-[#6d28d9] text-white font-bold text-[13px] cursor-pointer hover:opacity-95"
        >
          🔊 השמע מילה
        </button>
        <button
          type="button"
          onClick={() => void speakText(word.s)}
          className="min-h-[40px] px-3.5 py-1 rounded-full bg-[#ecfeff] border border-[#a5f3fc] text-[#0e7490] font-bold text-[13px] cursor-pointer hover:bg-[#cffafe]"
        >
          💬 שמע במשפט
        </button>
      </div>
    </div>
  );
}
