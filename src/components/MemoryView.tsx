import { useEffect, useRef, useState } from 'react';
import { filterWords, shuffle, stampKey } from '../data/topics';
import { speakText } from '../lib/tts';
import type { SetFilterKey, TopicId, WordItem } from '../types';
import { PronunciationPanel } from './PronunciationPanel';
import { SetFilter } from './SetFilter';

interface MemoryCard {
  pairId: number;
  kind: 'he' | 'ar';
  emoji: string;
  label: string;
  word: WordItem;
}

function createDeck(activeSet: SetFilterKey, topicId: TopicId): MemoryCard[] {
  return shuffle(
    shuffle(filterWords(activeSet, topicId))
      .slice(0, 6)
      .flatMap((word, pairId): MemoryCard[] => [
        { pairId, kind: 'he', emoji: word.e, label: word.nq, word },
        { pairId, kind: 'ar', emoji: word.e, label: word.ar, word },
      ])
  );
}

interface MemoryViewProps {
  topicId: TopicId;
  activeSet: SetFilterKey;
  onChangeSet: (val: SetFilterKey) => void;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function MemoryView({
  topicId,
  activeSet,
  onChangeSet,
  onStamp,
  onAddPoints,
  onOpenWorksheet,
}: MemoryViewProps) {
  const [cards, setCards] = useState<MemoryCard[]>(() => createDeck(activeSet, topicId));
  const [opened, setOpened] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [lastWord, setLastWord] = useState<WordItem | null>(null);
  const timerRef = useRef<number | null>(null);

  const resetGame = (setKey: SetFilterKey = activeSet) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCards(createDeck(setKey, topicId));
    setOpened([]);
    setMatched(new Set());
    setMoves(0);
    setLastWord(null);
  };

  useEffect(() => {
    resetGame(activeSet);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [activeSet, topicId]);

  const handleFlip = (index: number) => {
    if (opened.length === 2 || opened.includes(index) || matched.has(cards[index].pairId)) return;
    const card = cards[index];
    if (card.kind === 'he') {
      setLastWord(card.word);
      void speakText(card.word.nq);
    }

    const nextOpened = [...opened, index];
    setOpened(nextOpened);

    if (nextOpened.length === 2) {
      setMoves((m) => m + 1);
      const first = cards[nextOpened[0]];
      const second = cards[nextOpened[1]];
      if (first.pairId === second.pairId) {
        const nextMatched = new Set(matched);
        nextMatched.add(first.pairId);
        setMatched(nextMatched);
        setOpened([]);
        setLastWord(first.word);
        void speakText(first.word.nq);
        onAddPoints(1);
        if (nextMatched.size === 6) {
          onStamp(stampKey(topicId, 'memory'));
        }
      } else {
        timerRef.current = window.setTimeout(() => {
          setOpened([]);
        }, 900);
      }
    }
  };

  const won = matched.size === 6;

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div>
            <h2 className="text-[clamp(26px,3.6vw,38px)] font-extrabold mb-1">🧠 משחק זיכרון</h2>
            <p className="text-[#6e5866] m-0">
              מתאימים כל מילה בעברית לתרגום שלה בערבית ושומעים את ההגייה.{' '}
              <span className="ar">طابقوا كلّ كلمة عبريّة مع ترجمتها بالعربيّة</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenWorksheet('memory')}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
          >
            🖨️ דף עבודה
          </button>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <SetFilter value={activeSet} onChange={onChangeSet} topicId={topicId} />
          <div className="flex items-center gap-3">
            <span className="text-[15px] font-bold text-[#5f537a] tabular-nums">
              זוגות: {matched.size}/6 · מהלכים: {moves}
            </span>
            <button
              type="button"
              onClick={() => resetGame()}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white border border-[#e4dcf5] font-bold cursor-pointer hover:border-[#6d28d9]"
            >
              🔄 ערבוב חדש
            </button>
          </div>
        </div>

        <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-4 sm:p-7 shadow-[0_8px_0_#ecdcc8]">
          <PronunciationPanel word={lastWord} />

          {won && (
            <div className="pop-in mb-5 rounded-2xl bg-[#ecfdf5] border-2 border-[#10b981] p-4 text-center">
              <div className="text-4xl mb-1">🎉</div>
              <div className="text-xl font-extrabold text-[#065f46]">
                כל הכבוד! מצאתם את כל 6 הזוגות ב־{moves} מהלכים!
              </div>
              <button
                type="button"
                onClick={() => resetGame()}
                className="mt-3 min-h-[42px] px-5 py-1.5 rounded-xl bg-[#6d28d9] text-white font-bold cursor-pointer"
              >
                🔄 משחק חדש
              </button>
            </div>
          )}

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {cards.map((card, i) => {
              const isMatched = matched.has(card.pairId);
              const isRevealed = isMatched || opened.includes(i);
              return (
                <button
                  key={`${card.pairId}-${card.kind}-${i}`}
                  type="button"
                  onClick={() => handleFlip(i)}
                  className={`hover-lift min-h-[112px] sm:min-h-[126px] rounded-2xl border-2 p-3 flex flex-col items-center justify-center text-center gap-1 transition-all cursor-pointer ${
                    isMatched
                      ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]'
                      : isRevealed
                        ? card.kind === 'he'
                          ? 'bg-[#f5f3ff] border-[#6d28d9] text-[#23143d]'
                          : 'bg-[#ecfeff] border-[#06b6d4] text-[#0e7490]'
                        : 'bg-gradient-to-br from-[#5b21b6] to-[#0891b2] border-[#4c1d95] text-white'
                  }`}
                >
                  {isRevealed ? (
                    <>
                      <span className="text-3xl leading-none">{card.emoji}</span>
                      <span
                        className={`font-extrabold leading-snug ${
                          card.kind === 'ar' ? 'ar text-[18px]' : 'text-[20px]'
                        }`}
                      >
                        {card.label}
                      </span>
                    </>
                  ) : (
                    <span className="text-3xl opacity-90" aria-hidden="true">
                      ❓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
