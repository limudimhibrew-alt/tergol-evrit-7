import { useEffect, useMemo, useRef, useState } from 'react';
import { filterWords, getTopicConfig, shuffle, stampKey } from '../data/topics';
import { speakText } from '../lib/tts';
import type { SetFilterKey, TopicId, WordItem } from '../types';
import { PronunciationPanel, useHardWords } from './PronunciationPanel';
import { SetFilter } from './SetFilter';

const HEB_ALPHABET = 'אבגדהוזחטיכלמנסעפצקרשת';

function buildSpellChallenge(word: WordItem) {
  const letters = Array.from(word.he.replace(/[^א-ת]/g, ''));
  const targetIdx = letters.length >= 3 ? Math.floor(letters.length / 2) : 0;
  const answerLetter = letters[targetIdx] || 'א';
  let seen = 0;
  const masked = Array.from(word.he)
    .map((ch) => {
      if (/[א-ת]/.test(ch)) {
        const isTarget = seen === targetIdx;
        seen += 1;
        return isTarget ? ' _ ' : ch;
      }
      return ch;
    })
    .join('');

  const distractors = shuffle(
    Array.from(HEB_ALPHABET).filter((ch) => ch !== answerLetter)
  ).slice(0, 3);

  return {
    masked,
    answerLetter,
    options: shuffle([answerLetter, ...distractors]),
  };
}

interface FlashcardsViewProps {
  topicId: TopicId;
  activeSet: SetFilterKey;
  onChangeSet: (val: SetFilterKey) => void;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function FlashcardsView({
  topicId,
  activeSet,
  onChangeSet,
  onStamp,
  onAddPoints,
  onOpenWorksheet,
}: FlashcardsViewProps) {
  const [mode, setMode] = useState<'cards' | 'spell'>('cards');
  const baseWords = useMemo(() => filterWords(activeSet, topicId), [activeSet, topicId]);
  const [deck, setDeck] = useState<WordItem[]>(baseWords);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showPron, setShowPron] = useState(false);
  const [seenSet, setSeenSet] = useState<Set<string>>(() => new Set());
  const [chosenLetter, setChosenLetter] = useState<string | null>(null);
  const [requeuedCount, setRequeuedCount] = useState(0);

  const { isHard, toggleHard } = useHardWords(topicId);
  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setDeck(baseWords);
    setIdx(0);
    setFlipped(false);
    setShowPron(false);
    setSeenSet(new Set());
    setChosenLetter(null);
    setRequeuedCount(0);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [baseWords]);

  const current = deck[idx];
  const spell = useMemo(() => (current ? buildSpellChallenge(current) : null), [current]);

  const markSeen = (word: WordItem) => {
    setSeenSet((prev) => {
      const next = new Set(prev);
      next.add(word.he);
      if (next.size >= baseWords.length && baseWords.length > 0) {
        onStamp(stampKey(topicId, 'flash'));
      }
      return next;
    });
  };

  const playCurrent = () => {
    if (!current) return;
    setShowPron(true);
    markSeen(current);
    void speakText(current.nq);
  };

  const goTo = (nextIdx: number) => {
    if (!deck.length) return;
    const wrapped = (nextIdx + deck.length) % deck.length;
    setIdx(wrapped);
    setFlipped(false);
    setShowPron(false);
    setChosenLetter(null);
  };

  const requeueCurrent = () => {
    if (!current) return;
    toggleHard(current.he, true);
    setRequeuedCount((c) => c + 1);
    setDeck((prev) => {
      const copy = [...prev];
      const insertAt = Math.min(copy.length, idx + 4);
      copy.splice(insertAt, 0, current);
      return copy;
    });
    goTo(idx + 1);
  };

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1140px] mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div>
            <h2 className="text-[clamp(24px,3.4vw,34px)] font-extrabold mb-1 text-[#23143d]">
              🃏 כרטיסיות חכמות · אימון זיכרון וכתיב
            </h2>
            <p className="text-[#5f537a] m-0 text-[15px]">
              לוחצים על הכרטיס לשמיעה והיפוך, או עוברים לאימון השלמת אות חסרה.{' '}
              <span className="ar">بطاقات ذكيّة مع نطق وتدريب إملاء</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenWorksheet('flash')}
            className="min-h-[42px] px-4 py-1.5 rounded-xl bg-white border border-[#ddd6fe] text-[#5b21b6] font-bold cursor-pointer hover:bg-[#f5f3ff]"
          >
            🖨️ דף עבודה
          </button>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <SetFilter value={activeSet} onChange={onChangeSet} topicId={topicId} />
          <div className="flex items-center gap-1 bg-white border border-[#e4dcf5] rounded-full p-1">
            <button
              type="button"
              onClick={() => setMode('cards')}
              className={`min-h-[36px] px-3.5 py-1 rounded-full text-[13px] font-bold cursor-pointer ${
                mode === 'cards'
                  ? 'bg-[#6d28d9] text-white'
                  : 'bg-transparent text-[#5f537a] hover:text-[#23143d]'
              }`}
            >
              🃏 כרטיסיות היפוך
            </button>
            <button
              type="button"
              onClick={() => setMode('spell')}
              className={`min-h-[36px] px-3.5 py-1 rounded-full text-[13px] font-bold cursor-pointer ${
                mode === 'spell'
                  ? 'bg-[#0891b2] text-white'
                  : 'bg-transparent text-[#5f537a] hover:text-[#23143d]'
              }`}
            >
              🧩 השלם אות חסרה
            </button>
          </div>
        </div>

        {current && mode === 'cards' && (
          <div className="bg-white border border-[#e4dcf5] rounded-3xl p-5 sm:p-8 shadow-xs">
            <div className="flex justify-between items-center max-w-[460px] mx-auto mb-3">
              <span className="text-[13px] font-bold text-[#5f537a]">
                {current.pos} · {cfg.sets[current.g]}
              </span>
              <button
                type="button"
                onClick={() => toggleHard(current.he)}
                className="min-h-[34px] px-3 py-1 rounded-full bg-[#f8f7ff] border border-[#e4dcf5] text-[13px] font-bold cursor-pointer"
              >
                {isHard(current.he) ? '⭐ שמורה לחיזוק' : '☆ סמן לחיזוק'}
              </button>
            </div>

            <div
              role="button"
              tabIndex={0}
              aria-label="הפיכת כרטיס"
              onClick={() => {
                setFlipped((f) => !f);
                playCurrent();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                  playCurrent();
                }
              }}
              className="flip-perspective max-w-[460px] mx-auto h-[290px] cursor-pointer"
            >
              <div className={`flip-inner relative w-full h-full ${flipped ? 'is-flipped' : ''}`}>
                <div className="flip-face absolute inset-0 rounded-[22px] bg-gradient-to-br from-[#5b21b6] to-[#0891b2] text-white flex flex-col items-center justify-center gap-2 text-center p-4 shadow-sm">
                  <div className="text-[60px] leading-none">{current.e}</div>
                  <div className="text-[clamp(34px,7vw,50px)] font-extrabold leading-tight">
                    {current.nq}
                  </div>
                  <div className="flex flex-wrap justify-center gap-1 mt-1">
                    {current.syllables.split('-').map((syl, i) => (
                      <span
                        key={`${syl}-${i}`}
                        className="px-2 py-0.5 rounded-lg bg-white/20 text-white text-[14px] font-bold"
                      >
                        {syl.trim()}
                      </span>
                    ))}
                  </div>
                  <div className="opacity-85 text-[14px] mt-1">לחצו לשמיעה ולהיפוך הכרטיס ↻</div>
                </div>

                <div className="flip-face flip-back absolute inset-0 rounded-[22px] bg-[#ecfeff] border-2 border-[#06b6d4] text-[#23143d] flex flex-col items-center justify-center gap-2 text-center p-4">
                  <div className="text-[58px] leading-none">{current.e}</div>
                  <div className="ar text-[clamp(28px,6vw,42px)] font-extrabold leading-tight text-[#0e7490]">
                    {current.ar}
                  </div>
                  <div className="text-[16px] font-bold text-[#5b21b6]">
                    {current.nq} · {current.syllables}
                  </div>
                  <div className="text-[14px] text-[#5f537a]">&quot;{current.s}&quot;</div>
                </div>
              </div>
            </div>

            {showPron && (
              <div className="max-w-[560px] mx-auto mt-4">
                <PronunciationPanel word={current} onReplay={playCurrent} />
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => goTo(idx - 1)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#e4dcf5] text-[#23143d] font-bold cursor-pointer hover:border-[#6d28d9]"
              >
                → הקודם
              </button>
              <button
                type="button"
                onClick={playCurrent}
                aria-label="השמעה והצגת הגייה בעברית"
                className="min-h-[42px] px-4 py-2 rounded-full bg-[#06b6d4] text-white font-bold flex items-center justify-center gap-1.5 text-[15px] cursor-pointer"
              >
                🔊 הגייה
              </button>
              <button
                type="button"
                onClick={requeueCurrent}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#fef3c7] border border-[#fcd34d] text-[#92400e] font-bold cursor-pointer hover:bg-[#fde68a]"
                title="הכרטיס יחזור בעוד 3 כרטיסים ויישמר במילים לחיזוק"
              >
                🔁 תרגל שוב בהמשך
              </button>
              <button
                type="button"
                onClick={() => {
                  markSeen(current);
                  goTo(idx + 1);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#d1fae5] border border-[#6ee7b7] text-[#065f46] font-bold cursor-pointer hover:bg-[#a7f3d0]"
              >
                ✔ יודע/ת
              </button>
              <button
                type="button"
                onClick={() => goTo(idx + 1)}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#6d28d9] text-white font-bold cursor-pointer hover:opacity-95"
              >
                הבא ←
              </button>
            </div>

            <div className="text-center text-[#5f537a] mt-3 text-[14px] tabular-nums">
              כרטיס {idx + 1} מתוך {deck.length} · ראיתי {seenSet.size}
              {requeuedCount > 0 ? ` · סומנו לחזרה: ${requeuedCount}` : ''}
            </div>
          </div>
        )}

        {current && spell && mode === 'spell' && (
          <div className="bg-white border border-[#e4dcf5] rounded-3xl p-5 sm:p-8 shadow-xs max-w-[640px] mx-auto text-center space-y-5">
            <div className="text-[13px] font-bold text-[#0891b2]">
              🧩 אימון כתיב · בחרו את האות החסרה כדי להשלים את המילה
            </div>
            <div className="text-[54px] leading-none">{current.e}</div>
            <div className="ar text-[26px] font-bold text-[#5b21b6]">{current.ar}</div>
            <div className="text-[36px] sm:text-[44px] font-extrabold tracking-wide text-[#23143d]">
              {chosenLetter === spell.answerLetter ? current.nq : spell.masked}
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => void speakText(current.nq)}
                className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#ecfeff] border border-[#a5f3fc] text-[#0e7490] font-bold text-[14px] cursor-pointer"
              >
                🔊 רמז: שמע את המילה
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3 max-w-[340px] mx-auto">
              {spell.options.map((letter) => {
                const isSelected = chosenLetter === letter;
                const isCorrect = letter === spell.answerLetter;
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => {
                      if (chosenLetter === spell.answerLetter) return;
                      setChosenLetter(letter);
                      if (isCorrect) {
                        markSeen(current);
                        onAddPoints(1);
                        void speakText(current.nq);
                      }
                    }}
                    className={`min-h-[56px] rounded-2xl border-2 text-[26px] font-extrabold cursor-pointer transition-colors ${
                      isSelected
                        ? isCorrect
                          ? 'bg-[#d1fae5] border-[#10b981] text-[#065f46]'
                          : 'bg-[#fee2e2] border-[#ef4444] text-[#991b1b]'
                        : 'bg-[#f8f7ff] border-[#e4dcf5] text-[#23143d] hover:border-[#06b6d4]'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>

            {chosenLetter === spell.answerLetter && (
              <div className="rounded-2xl bg-[#ecfdf5] border border-[#6ee7b7] text-[#065f46] px-4 py-2.5 text-[15px] font-bold">
                ✔ כל הכבוד! {current.nq} ({current.syllables} · {current.phoneticAr})
              </div>
            )}

            <div className="flex justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => goTo(idx - 1)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#e4dcf5] text-[#23143d] font-bold cursor-pointer"
              >
                → הקודם
              </button>
              <button
                type="button"
                onClick={() => goTo(idx + 1)}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#6d28d9] text-white font-bold cursor-pointer"
              >
                המילה הבאה ←
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
