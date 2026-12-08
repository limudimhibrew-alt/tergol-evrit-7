import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { shuffle, type TaggedQuizQuestion } from '../data/topics';
import { speakLine } from '../lib/tts';
import {
  playCorrect,
  playTap,
  playUnlock,
  playVictory,
  playWrong,
} from '../lib/sfx';
import { VISUAL_ASSETS } from '../lib/visualAssets';
import type { TaggedWord } from '../types';

const NIKUD_RE = /[\u0591-\u05C7]/g;
const DECOY_LETTERS = ['א', 'ב', 'ד', 'ה', 'ו', 'י', 'כ', 'ל', 'מ', 'נ', 'ע', 'פ', 'ר', 'ש', 'ת'];

function stripNikud(s: string): string {
  return s.replace(NIKUD_RE, '').trim();
}

function maskWordInSentence(sentence: string, word: string): string {
  const clean = stripNikud(word);
  if (!clean) return sentence;
  if (sentence.includes(clean)) {
    return sentence.replace(clean, '_____');
  }
  const firstToken = clean.split(/\s+/)[0];
  if (firstToken && firstToken.length >= 3 && sentence.includes(firstToken)) {
    return sentence.replace(firstToken, '_____');
  }
  return sentence;
}

export interface SharedGameProps {
  words: TaggedWord[];
  quizPool?: TaggedQuizQuestion[];
  mode: 'unit' | 'all-units';
  onComplete: (result: { score: number; stars: number; masteredWords: string[] }) => void;
  onAddPoints: (pts: number) => void;
  onNextRoom?: () => void;
  nextRoomLabel?: string;
}

function GameSummaryCard({
  icon,
  title,
  subtitleAr,
  score,
  maxLabel,
  stars,
  masteredCount,
  onReplay,
  onNextRoom,
  nextRoomLabel,
}: {
  icon: string;
  title: string;
  subtitleAr: string;
  score: number;
  maxLabel: string;
  stars: number;
  masteredCount: number;
  onReplay: () => void;
  onNextRoom?: () => void;
  nextRoomLabel?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white border border-[var(--line)] rounded-3xl p-6 sm:p-8 text-center max-w-[680px] mx-auto shadow-sm space-y-5"
    >
      <div className="relative w-28 h-28 mx-auto rounded-3xl overflow-hidden border-3 border-[#fcd34d] bg-[#fffbeb] shadow-md">
        <img
          src={stars >= 2 ? VISUAL_ASSETS.mascotRocket : VISUAL_ASSETS.mascotCheer}
          alt="דמות חוגגת סיום משחק"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <span className="absolute bottom-1 right-1 text-[22px] bg-white/90 rounded-full w-8 h-8 grid place-items-center shadow-xs">
          {icon}
        </span>
      </div>
      <div className="space-y-1">
        <h3 className="text-[24px] sm:text-[28px] font-extrabold text-[var(--ink)] m-0">{title}</h3>
        <p className="ar text-[15px] text-[var(--soft)] m-0">{subtitleAr}</p>
      </div>

      <div className="flex justify-center gap-2 text-[32px]" aria-label={`${stars} מתוך 3 כוכבים`}>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={n <= stars ? 'text-[#f59e0b]' : 'text-[#e5e7eb]'}
          >
            ★
          </span>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3 bg-[#f8fafc] border border-[var(--line)] rounded-2xl p-4">
        <div>
          <div className="text-[12px] text-[var(--soft)]">תשובות נכונות</div>
          <div className="text-[22px] font-extrabold text-[#6d28d9] tabular-nums">+{score}</div>
        </div>
        <div>
          <div className="text-[12px] text-[var(--soft)]">הישג בתחנה</div>
          <div className="text-[20px] font-extrabold text-[#0891b2] tabular-nums">{maxLabel}</div>
        </div>
        <div>
          <div className="text-[12px] text-[var(--soft)]">מילים שחיזקתם</div>
          <div className="text-[22px] font-extrabold text-[#059669] tabular-nums">
            {masteredCount}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onReplay}
          className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[var(--bg)] border border-[var(--line)] text-[var(--ink)] font-bold text-[15px] cursor-pointer hover:border-[#6d28d9]"
        >
          🔄 שחקו שוב
        </button>
        {onNextRoom && (
          <button
            type="button"
            onClick={onNextRoom}
            className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white font-bold text-[15px] cursor-pointer shadow-xs hover:opacity-95"
          >
            {nextRoomLabel || 'לחדר הבא ←'}
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ============================================================================
 * GAME 1: WORD FORGE (פיצוח המילה — בניית מילים מאותיות מבולבלות)
 * ========================================================================== */
interface LetterTile {
  id: number;
  ch: string;
  used: boolean;
}

export function WordForgeGame({
  words,
  mode,
  onComplete,
  onAddPoints,
  onNextRoom,
  nextRoomLabel,
}: SharedGameProps) {
  const [roundSeed, setRoundSeed] = useState(0);

  const deck = useMemo(() => {
    const eligible = words.filter((w) => {
      const lettersOnly = stripNikud(w.he).replace(/\s+/g, '');
      return lettersOnly.length >= 3 && lettersOnly.length <= 9 && !/[-״׳"()!?.,]/.test(lettersOnly);
    });
    if (mode === 'all-units') {
      const t1 = shuffle(eligible.filter((w) => w.topicNum === 1)).slice(0, 2);
      const t2 = shuffle(eligible.filter((w) => w.topicNum === 2)).slice(0, 2);
      const t3 = shuffle(eligible.filter((w) => w.topicNum === 3)).slice(0, 2);
      return shuffle([...t1, ...t2, ...t3]);
    }
    return shuffle(eligible).slice(0, 6);
  }, [words, mode, roundSeed]);

  const [idx, setIdx] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [placed, setPlaced] = useState<Array<{ tileId: number; ch: string } | null>>([]);
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [score, setScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mastered, setMastered] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const current = deck[idx];

  const targetLetters = useMemo(() => {
    if (!current) return [];
    return Array.from(stripNikud(current.he).replace(/\s+/g, ''));
  }, [current]);

  const spaceAfterIndices = useMemo(() => {
    if (!current) return new Set<number>();
    const raw = stripNikud(current.he);
    const set = new Set<number>();
    let letterPos = 0;
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === ' ') {
        if (letterPos > 0) set.add(letterPos - 1);
      } else {
        letterPos++;
      }
    }
    return set;
  }, [current]);

  const initRound = useCallback((word: TaggedWord | undefined) => {
    if (!word) return;
    const letters = Array.from(stripNikud(word.he).replace(/\s+/g, ''));
    const decoys = shuffle(DECOY_LETTERS.filter((l) => !letters.includes(l))).slice(0, 3);
    const pool = shuffle([...letters, ...decoys]).map((ch, i) => ({
      id: i,
      ch,
      used: false,
    }));
    setTiles(pool);
    setPlaced(Array(letters.length).fill(null));
    setStatus('playing');
    setHintsUsed(0);
  }, []);

  useEffect(() => {
    initRound(current);
  }, [current, initRound]);

  const handleRestart = () => {
    setRoundSeed((s) => s + 1);
    setIdx(0);
    setScore(0);
    setSolvedCount(0);
    setStreak(0);
    setMastered([]);
    setFinished(false);
  };

  const checkSolved = (nextPlaced: Array<{ tileId: number; ch: string } | null>) => {
    if (!current || nextPlaced.some((s) => s === null)) return;
    const formed = nextPlaced.map((s) => s!.ch).join('');
    const target = targetLetters.join('');
    if (formed === target) {
      const nextStreak = streak + 1;
      const earned = hintsUsed >= targetLetters.length ? 0 : 1;
      playCorrect(nextStreak);
      speakLine({ text: current.nq, voice: 'airy' }).catch(() => {});
      setStatus('correct');
      setStreak(nextStreak);
      setScore((s) => s + earned);
      setSolvedCount((c) => c + 1);
      setMastered((m) => (m.includes(current.he) ? m : [...m, current.he]));
      if (earned > 0) {
        onAddPoints(earned);
      }
    } else {
      playWrong();
      setStatus('wrong');
      setStreak(0);
      window.setTimeout(() => {
        setStatus('playing');
      }, 650);
    }
  };

  const handleTileClick = (tileId: number) => {
    if (status === 'correct') return;
    const tile = tiles.find((t) => t.id === tileId);
    if (!tile || tile.used) return;
    const emptyIdx = placed.findIndex((p) => p === null);
    if (emptyIdx === -1) return;
    playTap();
    const nextTiles = tiles.map((t) => (t.id === tileId ? { ...t, used: true } : t));
    const nextPlaced = placed.map((p, i) => (i === emptyIdx ? { tileId, ch: tile.ch } : p));
    setTiles(nextTiles);
    setPlaced(nextPlaced);
    checkSolved(nextPlaced);
  };

  const handleSlotClick = (slotIdx: number) => {
    if (status === 'correct') return;
    const entry = placed[slotIdx];
    if (!entry) return;
    playTap();
    setTiles((prev) => prev.map((t) => (t.id === entry.tileId ? { ...t, used: false } : t)));
    setPlaced((prev) => prev.map((p, i) => (i === slotIdx ? null : p)));
    setStatus('playing');
  };

  const handleHint = () => {
    if (status === 'correct' || !current) return;
    const wrongOrEmptyIdx = placed.findIndex((p, i) => !p || p.ch !== targetLetters[i]);
    if (wrongOrEmptyIdx === -1) return;
    const neededChar = targetLetters[wrongOrEmptyIdx];
    let updatedTiles = tiles.slice();
    let updatedPlaced = placed.slice();

    // Free whatever was in wrongOrEmptyIdx
    const existing = updatedPlaced[wrongOrEmptyIdx];
    if (existing) {
      updatedTiles = updatedTiles.map((t) =>
        t.id === existing.tileId ? { ...t, used: false } : t
      );
      updatedPlaced[wrongOrEmptyIdx] = null;
    }

    // Find an unused tile with neededChar, or free one from a wrong slot
    let candidate = updatedTiles.find((t) => !t.used && t.ch === neededChar);
    if (!candidate) {
      const wrongHolderIdx = updatedPlaced.findIndex(
        (p, i) => p && p.ch === neededChar && targetLetters[i] !== neededChar
      );
      if (wrongHolderIdx !== -1 && updatedPlaced[wrongHolderIdx]) {
        const freedId = updatedPlaced[wrongHolderIdx]!.tileId;
        updatedPlaced[wrongHolderIdx] = null;
        updatedTiles = updatedTiles.map((t) => (t.id === freedId ? { ...t, used: false } : t));
        candidate = updatedTiles.find((t) => t.id === freedId);
      }
    }
    if (!candidate) return;

    playTap();
    const cid = candidate.id;
    updatedTiles = updatedTiles.map((t) => (t.id === cid ? { ...t, used: true } : t));
    updatedPlaced[wrongOrEmptyIdx] = { tileId: cid, ch: candidate.ch };
    setHintsUsed((h) => h + 1);
    setTiles(updatedTiles);
    setPlaced(updatedPlaced);
    checkSolved(updatedPlaced);
  };

  const handleSkipOrNext = () => {
    if (idx + 1 >= deck.length) {
      const stars = solvedCount >= 6 ? 3 : solvedCount >= 4 ? 2 : 1;
      playVictory();
      setFinished(true);
      onComplete({ score, stars, masteredWords: mastered });
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (finished) {
    const stars = solvedCount >= 6 ? 3 : solvedCount >= 4 ? 2 : 1;
    return (
      <GameSummaryCard
        icon="🔤"
        title="פיצחתם את חדר האותיות!"
        subtitleAr="أحسنتُم! كشفتُم الكلمات من الحروف المبعثرة"
        score={score}
        maxLabel={`${solvedCount}/${deck.length} מילים`}
        stars={stars}
        masteredCount={mastered.length}
        onReplay={handleRestart}
        onNextRoom={onNextRoom}
        nextRoomLabel={nextRoomLabel}
      />
    );
  }

  if (!current) return null;

  return (
    <div className="bg-white border border-[var(--line)] rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
        <div className="flex items-center gap-2 text-[14px] text-[var(--soft)]">
          <span className="font-extrabold text-[var(--ink)]">🔤 פיצוח המילה</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            מילה {idx + 1} מתוך {deck.length}
          </span>
          {mode === 'all-units' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-bold" style={{ color: current.topicColor }}>
                {current.topicEmoji} {current.topicShort}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-4 text-[14px] font-bold tabular-nums">
          <span className="text-[#6d28d9]">⭐ {score} נק׳</span>
          {streak >= 2 && <span className="text-[#ea580c]">🔥 רצף ×{streak}</span>}
        </div>
      </div>

      {/* Clue Card */}
      <div className="rounded-2xl bg-[#f8fafc] border border-[var(--line)] p-5 text-center space-y-2.5">
        <div className="text-[46px] leading-none">{current.e}</div>
        <div className="ar text-[24px] font-bold text-[var(--ink)]">{current.ar}</div>
        <div className="text-[14px] text-[var(--soft)]">
          {current.pos} · {maskWordInSentence(current.s, current.he)}
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => speakLine({ text: current.nq, voice: 'airy' }).catch(() => {})}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0891b2] text-white font-bold text-[14px] cursor-pointer hover:opacity-95"
          >
            🔊 שמעו את המילה
          </button>
          <button
            type="button"
            onClick={handleHint}
            disabled={status === 'correct'}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-[#92400e] font-bold text-[14px] cursor-pointer hover:bg-[#fef3c7] disabled:opacity-50"
          >
            💡 גלה אות ({hintsUsed})
          </button>
        </div>
      </div>

      {/* Target Letter Slots (RTL natural reading order) */}
      <div className="flex flex-wrap justify-center items-center gap-2 py-2" dir="rtl">
        {placed.map((entry, slotIdx) => {
          const isSpaceAfter = spaceAfterIndices.has(slotIdx);
          return (
            <div key={slotIdx} className={`flex items-center ${isSpaceAfter ? 'ml-4' : ''}`}>
              <motion.button
                type="button"
                onClick={() => handleSlotClick(slotIdx)}
                animate={
                  status === 'wrong'
                    ? { x: [0, -6, 6, -4, 4, 0] }
                    : status === 'correct'
                      ? { scale: [1, 1.08, 1] }
                      : { x: 0, scale: 1 }
                }
                transition={{ duration: 0.28 }}
                aria-label={`אות ${slotIdx + 1}`}
                className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-2 text-[24px] sm:text-[28px] font-extrabold grid place-items-center transition-colors cursor-pointer ${
                  status === 'correct'
                    ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]'
                    : status === 'wrong'
                      ? 'bg-[#fef2f2] border-[#ef4444] text-[#991b1b]'
                      : entry
                        ? 'bg-[#f5f3ff] border-[#7c3aed] text-[#4c1d95]'
                        : 'bg-white border-dashed border-[#cbd5e1] text-[#94a3b8]'
                }`}
              >
                {entry ? entry.ch : ''}
              </motion.button>
            </div>
          );
        })}
      </div>

      {/* Scrambled Letter Tiles */}
      <div className="flex flex-wrap justify-center gap-2.5 pt-1" dir="rtl">
        {tiles.map((tile) => (
          <motion.button
            key={tile.id}
            type="button"
            disabled={tile.used || status === 'correct'}
            onClick={() => handleTileClick(tile.id)}
            whileHover={!tile.used ? { y: -3, scale: 1.05 } : undefined}
            whileTap={!tile.used ? { scale: 0.94 } : undefined}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border text-[22px] font-extrabold grid place-items-center transition-all ${
              tile.used
                ? 'bg-[#f1f5f9] border-[#e2e8f0] text-[#cbd5e1] cursor-default scale-95'
                : 'bg-white border-[#cbd5e1] text-[var(--ink)] shadow-xs hover:border-[#6d28d9] hover:text-[#6d28d9] cursor-pointer'
            }`}
          >
            {tile.ch}
          </motion.button>
        ))}
      </div>

      {/* Feedback & Next */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--line)]">
        {status === 'correct' ? (
          <div className="text-[#065f46] font-bold text-[16px]">
            ✔ מעולה! <span className="text-[20px]">{current.nq}</span> ({current.syllables} ·{' '}
            <span className="ar">{current.phoneticAr}</span>)
          </div>
        ) : status === 'wrong' ? (
          <div className="text-[#991b1b] font-bold text-[15px]">
            ✖ כמעט! לחצו על אות כדי להחליף או השתמשו ברמז.
          </div>
        ) : (
          <div className="text-[13px] text-[var(--soft)]">
            לחצו על האותיות בסדר הנכון. לחיצה על משבצת מלאה מחזירה את האות.
          </div>
        )}

        <button
          type="button"
          onClick={handleSkipOrNext}
          className={`min-h-[44px] px-5 py-2 rounded-2xl font-bold text-[15px] cursor-pointer transition-colors ${
            status === 'correct'
              ? 'bg-gradient-to-l from-[#10b981] to-[#0891b2] text-white shadow-xs'
              : 'bg-[var(--bg)] border border-[var(--line)] text-[var(--soft)] hover:text-[var(--ink)]'
          }`}
        >
          {status === 'correct'
            ? idx + 1 >= deck.length
              ? 'לסיכום החדר 🏆'
              : 'למילה הבאה ←'
            : 'דלג למילה הבאה'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * GAME 2: UNIT / POS CONVEYOR SORT (חדר הבקרה — מיון מהיר)
 * ========================================================================== */
function getPosBucket(pos: string): 'noun' | 'verb' | 'other' {
  if (pos === 'שם עצם') return 'noun';
  if (pos === 'פועל' || pos === 'שם פועל') return 'verb';
  return 'other';
}

export function UnitSortGame({
  words,
  mode,
  onComplete,
  onAddPoints,
  onNextRoom,
  nextRoomLabel,
}: SharedGameProps) {
  const [seed, setSeed] = useState(0);
  const deck = useMemo(() => {
    if (mode === 'all-units') {
      const t1 = shuffle(words.filter((w) => w.topicNum === 1)).slice(0, 4);
      const t2 = shuffle(words.filter((w) => w.topicNum === 2)).slice(0, 3);
      const t3 = shuffle(words.filter((w) => w.topicNum === 3)).slice(0, 3);
      return shuffle([...t1, ...t2, ...t3]);
    }
    const nouns = shuffle(words.filter((w) => getPosBucket(w.pos) === 'noun')).slice(0, 4);
    const verbs = shuffle(words.filter((w) => getPosBucket(w.pos) === 'verb')).slice(0, 3);
    const others = shuffle(words.filter((w) => getPosBucket(w.pos) === 'other')).slice(0, 3);
    const combined = shuffle([...nouns, ...verbs, ...others]);
    if (combined.length < 10) {
      const rest = shuffle(words.filter((w) => !combined.includes(w))).slice(0, 10 - combined.length);
      return shuffle([...combined, ...rest]);
    }
    return combined;
  }, [words, mode, seed]);

  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [mastered, setMastered] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const current = deck[idx];

  const buckets = useMemo(() => {
    if (mode === 'all-units') {
      return [
        { id: '1', icon: '🍲', title: 'יחידה 1 · מאכלים מסורתיים', ar: 'المأكولات التقليديّة', color: '#6d28d9' },
        { id: '2', icon: '🤝', title: 'יחידה 2 · יחסי שכנות', ar: 'علاقات الجيرة', color: '#0891b2' },
        { id: '3', icon: '💡', title: 'יחידה 3 · יוזמה קטנה', ar: 'مبادرة صغيرة', color: '#059669' },
      ];
    }
    return [
      { id: 'noun', icon: '📦', title: 'שם עצם', ar: 'اسم (أشخاص، أشياء، أماكن)', color: '#6d28d9' },
      { id: 'verb', icon: '⚡', title: 'פועל / שם פועל', ar: 'فعل / مصدر', color: '#0891b2' },
      { id: 'other', icon: '🎨', title: 'שם תואר / ביטוי', ar: 'صفة / تعبير / ظرف', color: '#ea580c' },
    ];
  }, [mode]);

  const finishRun = useCallback(
    (finalScore: number, finalCorrect: number, finalMastered: string[]) => {
      const stars = finalCorrect >= 9 ? 3 : finalCorrect >= 6 ? 2 : 1;
      playVictory();
      setFinished(true);
      onComplete({ score: finalScore, stars, masteredWords: finalMastered });
    },
    [onComplete]
  );

  const handlePick = (bucketId: string) => {
    if (!current || feedback) return;
    const expected = mode === 'all-units' ? String(current.topicNum) : getPosBucket(current.pos);
    const isRight = bucketId === expected;

    if (isRight) {
      const nextCombo = combo + 1;
      const pts = 1;
      playCorrect(nextCombo);
      speakLine({ text: current.nq, voice: 'airy' }).catch(() => {});
      const nextScore = score + pts;
      const nextCorrect = correctCount + 1;
      const nextMastered = mastered.includes(current.he) ? mastered : [...mastered, current.he];
      setCombo(nextCombo);
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setMastered(nextMastered);
      onAddPoints(pts);
      setFeedback({
        ok: true,
        msg: `✔ בול! ${current.nq} = ${current.ar} (+1 נק׳${nextCombo >= 3 ? ` · רצף ×${nextCombo}` : ''})`,
      });
      window.setTimeout(() => {
        setFeedback(null);
        if (idx + 1 >= deck.length) {
          finishRun(nextScore, nextCorrect, nextMastered);
        } else {
          setIdx((i) => i + 1);
        }
      }, 950);
    } else {
      playWrong();
      const nextHearts = hearts - 1;
      const expectedBucket = buckets.find((b) => b.id === expected);
      setCombo(0);
      setHearts(nextHearts);
      setFeedback({
        ok: false,
        msg: `✖ שייך אל: ${expectedBucket?.icon} ${expectedBucket?.title} (${current.nq} · ${current.ar})`,
      });
      window.setTimeout(() => {
        setFeedback(null);
        if (nextHearts <= 0 || idx + 1 >= deck.length) {
          finishRun(score, correctCount, mastered);
        } else {
          setIdx((i) => i + 1);
        }
      }, 1350);
    }
  };

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setIdx(0);
    setHearts(3);
    setScore(0);
    setCorrectCount(0);
    setCombo(0);
    setFeedback(null);
    setMastered([]);
    setFinished(false);
  };

  if (finished) {
    const stars = correctCount >= 9 ? 3 : correctCount >= 6 ? 2 : 1;
    return (
      <GameSummaryCard
        icon="🛰️"
        title={hearts > 0 ? 'חדר הבקרה פועל חלק!' : 'סיימתם את סבב המיון!'}
        subtitleAr="ممتاز! فرزتم الكلمات بسرعة ودقّة"
        score={score}
        maxLabel={`${correctCount}/${deck.length} נכונות`}
        stars={stars}
        masteredCount={mastered.length}
        onReplay={handleRestart}
        onNextRoom={onNextRoom}
        nextRoomLabel={nextRoomLabel}
      />
    );
  }

  if (!current) return null;

  return (
    <div className="bg-[#0f172a] text-white rounded-3xl p-5 sm:p-7 shadow-md space-y-5 border border-[#1e293b]">
      {/* Control Room HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2 text-[14px] text-slate-300">
          <span className="font-extrabold text-white">
            🛰️ {mode === 'all-units' ? 'חדר הבקרה · מיון 3 היחידות' : 'חדר הבקרה · מיון חלקי דיבר'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            כרטיס {idx + 1}/{deck.length}
          </span>
        </div>
        <div className="flex items-center gap-4 text-[14px] font-bold tabular-nums">
          <span aria-label={`${hearts} לבבות`}>
            {[1, 2, 3].map((h) => (
              <span key={h} className={h <= hearts ? 'opacity-100' : 'opacity-25'}>
                ❤️
              </span>
            ))}
          </span>
          <span className="text-[#fbbf24]">⭐ {score} נק׳</span>
          {combo >= 2 && <span className="text-[#38bdf8]">🔥 ×{combo >= 5 ? 3 : combo >= 3 ? 2 : 1}</span>}
        </div>
      </div>

      {/* Scanner Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${current.he}-${idx}`}
          initial={{ opacity: 0, y: -14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl bg-[#1e293b] border border-slate-700 p-6 text-center space-y-3 max-w-[540px] mx-auto"
        >
          <div className="text-[48px] leading-none">{current.e}</div>
          <div className="text-[32px] sm:text-[36px] font-extrabold tracking-wide text-white">
            {current.nq}
          </div>
          <div className="ar text-[20px] text-cyan-300 font-semibold">{current.ar}</div>
          <div className="text-[13px] text-slate-300">
            {current.syllables} · <span className="ar">{current.phoneticAr}</span>
          </div>
          <button
            type="button"
            onClick={() => speakLine({ text: current.nq, voice: 'airy' }).catch(() => {})}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-bold text-[13px] cursor-pointer hover:bg-cyan-500/30"
          >
            🔊 השמעת המילה
          </button>
        </motion.div>
      </AnimatePresence>

      {/* Vault Sorting Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {buckets.map((b) => (
          <motion.button
            key={b.id}
            type="button"
            disabled={!!feedback}
            onClick={() => handlePick(b.id)}
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            className="min-h-[96px] rounded-2xl bg-white text-[var(--ink)] p-4 text-center flex flex-col items-center justify-center gap-1 border-2 border-transparent hover:border-[#38bdf8] cursor-pointer disabled:opacity-75 shadow-sm"
          >
            <span className="text-[30px] leading-none">{b.icon}</span>
            <b className="text-[16px]" style={{ color: b.color }}>
              {b.title}
            </b>
            <span className="ar text-[13px] text-[var(--soft)]">{b.ar}</span>
          </motion.button>
        ))}
      </div>

      {/* Feedback Banner */}
      <div className="min-h-[44px] flex items-center justify-center">
        {feedback ? (
          <div
            className={`rounded-xl px-4 py-2 text-[15px] font-bold text-center ${
              feedback.ok
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                : 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
            }`}
          >
            {feedback.msg}
          </div>
        ) : (
          <span className="text-[13px] text-slate-400">
            {mode === 'all-units'
              ? 'לאיזו יחידת לימוד שייכת המילה? מיינו במהירות לצבירת רצף!'
              : 'לאיזה חלק דיבר שייכת המילה? זכרו: שם עצם, פועל או תואר/ביטוי!'}
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * GAME 3: ESCAPE LOCKS (חדר בריחה · גשר 6 המנעולים)
 * ========================================================================== */
type LockTask =
  | {
      kind: 'match3';
      title: string;
      codeDigit: string;
      pairs: TaggedWord[];
    }
  | {
      kind: 'audio' | 'context' | 'ar2he';
      title: string;
      codeDigit: string;
      target: TaggedWord;
      options: TaggedWord[];
    };

export function EscapeLocksGame({
  words,
  mode,
  onComplete,
  onAddPoints,
  onNextRoom,
  nextRoomLabel,
}: SharedGameProps) {
  const [seed, setSeed] = useState(0);

  const locks: LockTask[] = useMemo(() => {
    const pool = shuffle(words);
    const pickDistinct = (count: number, offset: number) =>
      pool.slice(offset, offset + count).length === count
        ? pool.slice(offset, offset + count)
        : shuffle(words).slice(0, count);

    const makeMcq = (
      kind: 'audio' | 'context' | 'ar2he',
      title: string,
      codeDigit: string,
      offset: number
    ): LockTask => {
      const target = pool[offset % pool.length];
      const distractors = shuffle(words.filter((w) => w.he !== target.he)).slice(0, 3);
      return {
        kind,
        title,
        codeDigit,
        target,
        options: shuffle([target, ...distractors]),
      };
    };

    return [
      {
        kind: 'match3',
        title: 'מנעול 1 · חיבור 3 זוגות',
        codeDigit: '7',
        pairs: pickDistinct(3, 0),
      },
      makeMcq('audio', 'מנעול 2 · זיהוי משמיעה', '4', 4),
      makeMcq('context', 'מנעול 3 · פיצוח במשפט', '9', 8),
      makeMcq('ar2he', 'מנעול 4 · מערבית לעברית', '2', 12),
      makeMcq('context', 'מנעול 5 · הקשר מהטקסט', '6', 16),
      {
        kind: 'match3',
        title: 'מנעול 6 · כספת הגמר (3 זוגות)',
        codeDigit: '1',
        pairs: pickDistinct(3, 20),
      },
    ];
  }, [words, seed]);

  const [lockIdx, setLockIdx] = useState(0);
  const [unlocked, setUnlocked] = useState<boolean[]>([false, false, false, false, false, false]);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [mastered, setMastered] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  // Match-3 sub-state
  const [selectedHe, setSelectedHe] = useState<string | null>(null);
  const [matchedHe, setMatchedHe] = useState<string[]>([]);

  const currentLock = locks[lockIdx];

  const shuffledArPairs = useMemo(() => {
    if (!currentLock || currentLock.kind !== 'match3') return [];
    return shuffle(currentLock.pairs);
  }, [currentLock]);

  useEffect(() => {
    setSelectedHe(null);
    setMatchedHe([]);
    setStatusMsg(null);
    if (currentLock && currentLock.kind === 'audio') {
      speakLine({ text: currentLock.target.nq, voice: 'airy' }).catch(() => {});
    }
  }, [lockIdx, currentLock]);

  const unlockCurrent = (newWords: string[]) => {
    playUnlock();
    const pts = 1;
    const nextScore = score + pts;
    const nextMastered = [...mastered];
    newWords.forEach((w) => {
      if (!nextMastered.includes(w)) nextMastered.push(w);
    });
    setScore(nextScore);
    setMastered(nextMastered);
    onAddPoints(pts);
    setUnlocked((prev) => prev.map((v, i) => (i === lockIdx ? true : v)));
    setStatusMsg(`🔓 נפתח! ספרת הקוד: ${currentLock.codeDigit} (+1 נק׳)`);

    window.setTimeout(() => {
      if (lockIdx + 1 >= locks.length) {
        playVictory();
        setScore(nextScore);
        setFinished(true);
        const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
        onComplete({ score: nextScore, stars, masteredWords: nextMastered });
      } else {
        setLockIdx((i) => i + 1);
      }
    }, 900);
  };

  const handleMatchAr = (arWord: TaggedWord) => {
    if (!selectedHe || currentLock.kind !== 'match3') return;
    if (selectedHe === arWord.he) {
      playCorrect(matchedHe.length + 1);
      speakLine({ text: arWord.nq, voice: 'airy' }).catch(() => {});
      const nextMatched = [...matchedHe, arWord.he];
      setMatchedHe(nextMatched);
      setSelectedHe(null);
      setStatusMsg(`✔ זוג מדויק: ${arWord.nq} = ${arWord.ar}`);
      if (nextMatched.length === currentLock.pairs.length) {
        unlockCurrent(currentLock.pairs.map((p) => p.he));
      }
    } else {
      playWrong();
      setMistakes((m) => m + 1);
      setStatusMsg('✖ הזוג לא מתאים, נסו שוב!');
      setSelectedHe(null);
    }
  };

  const handleMcqPick = (opt: TaggedWord) => {
    if (currentLock.kind === 'match3' || unlocked[lockIdx]) return;
    if (opt.he === currentLock.target.he) {
      speakLine({ text: currentLock.target.nq, voice: 'airy' }).catch(() => {});
      unlockCurrent([currentLock.target.he]);
    } else {
      playWrong();
      setMistakes((m) => m + 1);
      setStatusMsg('✖ לא המפתח הנכון — נסו שוב!');
    }
  };

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setLockIdx(0);
    setUnlocked([false, false, false, false, false, false]);
    setScore(0);
    setMistakes(0);
    setMastered([]);
    setStatusMsg(null);
    setFinished(false);
  };

  if (finished) {
    const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
    return (
      <GameSummaryCard
        icon="🗝️"
        title="הכספת נפתחה! ברחתם מהחדר!"
        subtitleAr="فتحتُم الخزنة بنجاح وحصلتُم على المفتاح الذهبيّ!"
        score={score}
        maxLabel="6/6 מנעולים"
        stars={stars}
        masteredCount={mastered.length}
        onReplay={handleRestart}
        onNextRoom={onNextRoom}
        nextRoomLabel={nextRoomLabel}
      />
    );
  }

  return (
    <div className="bg-white border border-[var(--line)] rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
      {/* Vault Lock Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
        <div className="text-[14px] text-[var(--soft)] flex items-center gap-2">
          <span className="font-extrabold text-[var(--ink)]">
            🔐 חדר בריחה · גשר המנעולים
          </span>
          <span aria-hidden="true">·</span>
          <span>{mode === 'all-units' ? '3 יחידות משולבות' : 'היחידה הפעילה'}</span>
        </div>
        <div className="font-extrabold text-[15px] text-[#6d28d9] tabular-nums">
          ⭐ {score} נק׳
        </div>
      </div>

      {/* 6 Padlocks Visual Code Bar */}
      <div className="grid grid-cols-6 gap-2 bg-[#1e1b4b] rounded-2xl p-3 text-center">
        {locks.map((lk, i) => {
          const isOpen = unlocked[i];
          const isActive = i === lockIdx;
          return (
            <div
              key={i}
              className={`rounded-xl py-2 px-1 transition-all border ${
                isOpen
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : isActive
                    ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                    : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              <div className="text-[18px] leading-none">{isOpen ? '🔓' : isActive ? '🔑' : '🔒'}</div>
              <div className="text-[18px] font-extrabold font-mono tabular-nums mt-1">
                {isOpen ? lk.codeDigit : '•'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Current Lock Puzzle */}
      <div className="rounded-2xl bg-[#f8fafc] border border-[var(--line)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[18px] font-extrabold text-[var(--ink)] m-0">{currentLock.title}</h4>
          <span className="text-[13px] font-bold text-[#6d28d9] tabular-nums">
            שלב {lockIdx + 1} מתוך 6
          </span>
        </div>

        {currentLock.kind === 'match3' ? (
          <div className="space-y-3">
            <p className="text-[14px] text-[var(--soft)] m-0">
              בחרו מילה בעברית מימין ואז את התרגום המתאים לה בערבית משמאל:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                {currentLock.pairs.map((w) => {
                  const done = matchedHe.includes(w.he);
                  const active = selectedHe === w.he;
                  return (
                    <button
                      key={w.he}
                      type="button"
                      disabled={done}
                      onClick={() => {
                        playTap();
                        setSelectedHe(w.he);
                        speakLine({ text: w.nq, voice: 'airy' }).catch(() => {});
                      }}
                      className={`w-full min-h-[54px] px-3 py-2 rounded-2xl border-2 font-bold text-[17px] text-right flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        done
                          ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46] opacity-75 cursor-default'
                          : active
                            ? 'bg-[#f5f3ff] border-[#6d28d9] text-[#4c1d95]'
                            : 'bg-white border-[var(--line)] text-[var(--ink)] hover:border-[#0891b2]'
                      }`}
                    >
                      <span>
                        {w.e} {w.nq}
                      </span>
                      {done && <span className="text-[14px]">✔</span>}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                {shuffledArPairs.map((w) => {
                  const done = matchedHe.includes(w.he);
                  return (
                    <button
                      key={w.ar}
                      type="button"
                      disabled={done || !selectedHe}
                      onClick={() => handleMatchAr(w)}
                      className={`w-full min-h-[54px] px-3 py-2 rounded-2xl border-2 ar text-[18px] font-bold text-center transition-colors ${
                        done
                          ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46] opacity-75 cursor-default'
                          : selectedHe
                            ? 'bg-white border-[#0891b2] text-[var(--ink)] hover:bg-[#ecfeff] cursor-pointer'
                            : 'bg-white border-[var(--line)] text-[var(--soft)] cursor-not-allowed'
                      }`}
                    >
                      {w.ar}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {currentLock.kind === 'audio' && (
              <div className="text-center space-y-2 py-2">
                <button
                  type="button"
                  onClick={() => speakLine({ text: currentLock.target.nq, voice: 'airy' }).catch(() => {})}
                  className="min-h-[52px] px-6 py-2.5 rounded-2xl bg-[#0891b2] text-white font-extrabold text-[17px] cursor-pointer shadow-xs hover:opacity-95"
                >
                  🔊 האזינו למילת המפתח
                </button>
                <p className="text-[13px] text-[var(--soft)] m-0">
                  איזו מילה שמעתם? בחרו את התרגום המתאים בערבית:
                </p>
              </div>
            )}

            {currentLock.kind === 'context' && (
              <div className="rounded-2xl bg-white border border-[var(--line)] p-4 text-center space-y-1.5">
                <div className="text-[12px] font-bold text-[#6d28d9]">
                  {currentLock.target.topicEmoji} השלימו את המשפט כדי לפתוח את המנעול:
                </div>
                <div className="text-[19px] font-bold text-[var(--ink)] leading-relaxed">
                  {maskWordInSentence(currentLock.target.s, currentLock.target.he)}
                </div>
                <div className="ar text-[14px] text-[var(--soft)]">
                  רמז בערבית: {currentLock.target.ar}
                </div>
              </div>
            )}

            {currentLock.kind === 'ar2he' && (
              <div className="rounded-2xl bg-white border border-[var(--line)] p-4 text-center space-y-1.5">
                <div className="text-[40px] leading-none">{currentLock.target.e}</div>
                <div className="ar text-[24px] font-bold text-[var(--ink)]">
                  {currentLock.target.ar}
                </div>
                <div className="text-[13px] text-[var(--soft)]">
                  מצאו את המילה המדויקת בעברית:
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentLock.options.map((opt) => (
                <button
                  key={opt.he}
                  type="button"
                  onClick={() => handleMcqPick(opt)}
                  className="min-h-[54px] px-4 py-3 rounded-2xl bg-white border-2 border-[var(--line)] text-[var(--ink)] font-bold text-[17px] cursor-pointer hover:border-[#6d28d9] hover:bg-[#f5f3ff] transition-colors flex items-center justify-between gap-2"
                >
                  {currentLock.kind === 'audio' ? (
                    <>
                      <span>{opt.e}</span>
                      <span className="ar text-[19px] flex-1 text-center">{opt.ar}</span>
                    </>
                  ) : (
                    <>
                      <span>{opt.e}</span>
                      <span className="flex-1 text-center text-[19px]">{opt.nq}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {statusMsg && (
          <div className="text-center font-bold text-[15px] text-[#0f172a] pt-1">{statusMsg}</div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * GAME 4: MILLIONAIRE LADDER (סולם המפמ״ר — 8 מדרגות עם 3 גלגלי הצלה)
 * ========================================================================== */
const LADDER_PRIZES = [10, 20, 35, 50, 75, 100, 150, 250];

interface LadderQuestion {
  prompt: string;
  badge: string;
  options: string[];
  correctIdx: number;
  hintSentence: string;
  speakText: string;
  phoneticHint: string;
  wordHe?: string;
}

export function MillionaireLadderGame({
  words,
  quizPool = [],
  mode,
  onComplete,
  onAddPoints,
  onNextRoom,
  nextRoomLabel,
}: SharedGameProps) {
  const [seed, setSeed] = useState(0);

  const questions: LadderQuestion[] = useMemo(() => {
    const pickedWords = shuffle(words).slice(0, 5);
    const wordQs: LadderQuestion[] = pickedWords.map((w, i) => {
      const distractors = shuffle(words.filter((d) => d.he !== w.he)).slice(0, 3);
      const opts = shuffle([w, ...distractors]);
      if (i % 2 === 0) {
        return {
          prompt: `מה הפירוש של המילה "${w.nq}" (${w.e})?`,
          badge: `${w.topicEmoji} ${w.topicShort} · אוצר מילים`,
          options: opts.map((o) => o.ar),
          correctIdx: opts.findIndex((o) => o.he === w.he),
          hintSentence: `דוגמה מהטקסט: ${w.s}`,
          speakText: w.nq,
          phoneticHint: `${w.syllables} · ${w.phoneticAr}`,
          wordHe: w.he,
        };
      }
      return {
        prompt: `איזו מילה בעברית מתאימה לפירוש "${w.ar}" (${w.e})?`,
        badge: `${w.topicEmoji} ${w.topicShort} · עברית`,
        options: opts.map((o) => o.nq),
        correctIdx: opts.findIndex((o) => o.he === w.he),
        hintSentence: `משפט לדוגמה: ${maskWordInSentence(w.s, w.he)}`,
        speakText: w.nq,
        phoneticHint: `${w.syllables} · ${w.phoneticAr}`,
        wordHe: w.he,
      };
    });

    const grammarQs: LadderQuestion[] = shuffle(quizPool)
      .slice(0, 3)
      .map((q) => ({
        prompt: q.q,
        badge: `${q.topicEmoji} ${q.topicShort} · לשון והקשר`,
        options: q.o.slice(0, 4),
        correctIdx: q.a,
        hintSentence: q.h || 'קראו היטב את המשפט ושימו לב לזכר/נקבה ויחיד/רבים.',
        speakText: q.o[q.a] || q.q,
        phoneticHint: q.sk || 'כשירויות לשון למפמ״ר',
      }));

    const combined = [...wordQs, ...grammarQs];
    // Guarantee exactly 8 steps
    while (combined.length < 8 && words.length >= 4) {
      const w = words[(combined.length * 7) % words.length];
      const distractors = shuffle(words.filter((d) => d.he !== w.he)).slice(0, 3);
      const opts = shuffle([w, ...distractors]);
      combined.push({
        prompt: `מה הפירוש של "${w.nq}"?`,
        badge: `${w.topicEmoji} ${w.topicShort}`,
        options: opts.map((o) => o.ar),
        correctIdx: opts.findIndex((o) => o.he === w.he),
        hintSentence: w.s,
        speakText: w.nq,
        phoneticHint: `${w.syllables} · ${w.phoneticAr}`,
        wordHe: w.he,
      });
    }
    return combined.slice(0, 8);
  }, [words, quizPool, seed]);

  const [step, setStep] = useState(0);
  const [used5050, setUsed5050] = useState(false);
  const [usedAudio, setUsedAudio] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [hiddenOpts, setHiddenOpts] = useState<number[]>([]);
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [earnedPts, setEarnedPts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [mastered, setMastered] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const q = questions[step];

  const handle5050 = () => {
    if (used5050 || picked !== null || !q) return;
    playTap();
    const wrongs = q.options.map((_, i) => i).filter((i) => i !== q.correctIdx);
    setHiddenOpts(shuffle(wrongs).slice(0, 2));
    setUsed5050(true);
  };

  const handleAudioLifeline = () => {
    if (usedAudio || picked !== null || !q) return;
    playTap();
    speakLine({ text: q.speakText, voice: 'airy' }).catch(() => {});
    setActiveHint(`🎧 הגייה: ${q.phoneticHint}`);
    setUsedAudio(true);
  };

  const handleHintLifeline = () => {
    if (usedHint || picked !== null || !q) return;
    playTap();
    setActiveHint(`📖 ${q.hintSentence}`);
    setUsedHint(true);
  };

  const handleAnswer = (optIdx: number) => {
    if (picked !== null || !q) return;
    setPicked(optIdx);
    const isRight = optIdx === q.correctIdx;

    if (isRight) {
      const stepReward = 1;
      const nextEarned = earnedPts + stepReward;
      const nextCorrect = correctCount + 1;
      const nextMastered =
        q.wordHe && !mastered.includes(q.wordHe) ? [...mastered, q.wordHe] : mastered;
      playCorrect(step + 1);
      setEarnedPts(nextEarned);
      setCorrectCount(nextCorrect);
      setMastered(nextMastered);
      onAddPoints(stepReward);

      window.setTimeout(() => {
        if (step + 1 >= questions.length) {
          playVictory();
          setFinished(true);
          onComplete({ score: nextEarned, stars: 3, masteredWords: nextMastered });
        } else {
          setStep((s) => s + 1);
          setPicked(null);
          setHiddenOpts([]);
          setActiveHint(null);
        }
      }, 950);
    } else {
      playWrong();
      window.setTimeout(() => {
        const stars = correctCount >= 6 ? 2 : 1;
        setFinished(true);
        onComplete({ score: earnedPts, stars, masteredWords: mastered });
      }, 1350);
    }
  };

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setStep(0);
    setUsed5050(false);
    setUsedAudio(false);
    setUsedHint(false);
    setHiddenOpts([]);
    setActiveHint(null);
    setPicked(null);
    setEarnedPts(0);
    setCorrectCount(0);
    setMastered([]);
    setFinished(false);
  };

  if (finished) {
    const reachedTop = correctCount === questions.length;
    const stars = reachedTop ? 3 : correctCount >= 5 ? 2 : 1;
    return (
      <GameSummaryCard
        icon={reachedTop ? '👑' : '🪜'}
        title={reachedTop ? 'הגעתם לפסגת סולם המפמ״ר!' : `טיפסתם ${correctCount} מדרגות בסולם!`}
        subtitleAr={
          reachedTop
            ? 'أبطال! وصلتُم إلى قمّة سلّم الامتحان!'
            : 'عمل رائع! حاولوا مرّة أخرى للوصول إلى القمّة'
        }
        score={earnedPts}
        maxLabel={`מדרגה ${correctCount}/${questions.length}`}
        stars={stars}
        masteredCount={mastered.length}
        onReplay={handleRestart}
        onNextRoom={onNextRoom}
        nextRoomLabel={nextRoomLabel}
      />
    );
  }

  if (!q) return null;

  return (
    <div className="bg-[#1e1b4b] text-white rounded-3xl p-5 sm:p-6 shadow-md border border-indigo-900">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_210px] gap-5 items-start">
        {/* Main Game Show Stage */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="text-[14px] text-indigo-200 flex items-center gap-2">
              <span className="font-extrabold text-white">👑 סולם המפמ״ר</span>
              <span aria-hidden="true">·</span>
              <span>{mode === 'all-units' ? '3 יחידות' : 'יחידה פעילה'}</span>
            </div>
            <div className="text-[15px] font-extrabold text-amber-300 tabular-nums">
              ⭐ {earnedPts} נק׳
            </div>
          </div>

          {/* 3 Lifelines */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={used5050 || picked !== null}
              onClick={handle5050}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold border transition-colors cursor-pointer ${
                used5050
                  ? 'bg-white/5 border-white/10 text-slate-500 line-through cursor-not-allowed'
                  : 'bg-amber-400/15 border-amber-300/50 text-amber-200 hover:bg-amber-400/25'
              }`}
            >
              ✂️ 50:50
            </button>
            <button
              type="button"
              disabled={usedAudio || picked !== null}
              onClick={handleAudioLifeline}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold border transition-colors cursor-pointer ${
                usedAudio
                  ? 'bg-white/5 border-white/10 text-slate-500 line-through cursor-not-allowed'
                  : 'bg-cyan-400/15 border-cyan-300/50 text-cyan-200 hover:bg-cyan-400/25'
              }`}
            >
              🎧 שמע והגייה
            </button>
            <button
              type="button"
              disabled={usedHint || picked !== null}
              onClick={handleHintLifeline}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold border transition-colors cursor-pointer ${
                usedHint
                  ? 'bg-white/5 border-white/10 text-slate-500 line-through cursor-not-allowed'
                  : 'bg-emerald-400/15 border-emerald-300/50 text-emerald-200 hover:bg-emerald-400/25'
              }`}
            >
              📖 רמז משפט
            </button>
          </div>

          {/* Question Box */}
          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 space-y-2">
            <div className="text-[13px] text-amber-300 font-bold">{q.badge}</div>
            <h4 className="text-[20px] sm:text-[22px] font-extrabold text-white m-0 leading-snug">
              {q.prompt}
            </h4>
            {activeHint && (
              <div className="mt-2 rounded-xl bg-amber-400/15 border border-amber-300/30 px-3.5 py-2 text-[14px] text-amber-100">
                {activeHint}
              </div>
            )}
          </div>

          {/* 4 Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              const isHidden = hiddenOpts.includes(i);
              const isPicked = picked === i;
              const isRight = i === q.correctIdx;
              const reveal = picked !== null;
              const letters = ['א', 'ב', 'ג', 'ד'];
              return (
                <button
                  key={i}
                  type="button"
                  disabled={isHidden || reveal}
                  onClick={() => handleAnswer(i)}
                  className={`min-h-[58px] px-4 py-3 rounded-2xl border-2 text-right font-bold text-[17px] flex items-center gap-3 transition-all ${
                    isHidden
                      ? 'opacity-20 bg-white/5 border-white/10 cursor-not-allowed'
                      : reveal && isRight
                        ? 'bg-emerald-500 border-emerald-300 text-white'
                        : reveal && isPicked && !isRight
                          ? 'bg-rose-500 border-rose-300 text-white'
                          : 'bg-white/10 border-indigo-400/40 text-white hover:bg-indigo-600/60 hover:border-amber-300 cursor-pointer'
                  }`}
                >
                  <span className="w-8 h-8 rounded-lg bg-black/25 grid place-items-center text-[14px] font-extrabold text-amber-300 shrink-0">
                    {letters[i]}
                  </span>
                  <span className="flex-1">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Prize Ladder Sidebar */}
        <div className="rounded-2xl bg-black/25 border border-white/10 p-3 space-y-1">
          <div className="text-[12px] text-indigo-300 font-bold text-center pb-1">
            מדרגות הפרס
          </div>
          {[...LADDER_PRIZES].reverse().map((prize, revIdx) => {
            const realIdx = LADDER_PRIZES.length - 1 - revIdx;
            const passed = realIdx < step;
            const active = realIdx === step;
            return (
              <div
                key={realIdx}
                className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-[13px] font-bold tabular-nums ${
                  active
                    ? 'bg-amber-400 text-[#1e1b4b]'
                    : passed
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-indigo-200/75'
                }`}
              >
                <span>
                  {passed ? '✔ ' : active ? '◀ ' : ''}שלב {realIdx + 1}
                </span>
                <span>+{Math.round(prize / 5)} נק׳</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * GAME 5: GRAND BOSS BLITZ (קרב הבוס · מרתון 120 המילים מ־3 היחידות)
 * ========================================================================== */
interface BlitzItem {
  kind: 'he2ar' | 'ar2he' | 'audio' | 'context';
  target: TaggedWord;
  options: TaggedWord[];
}

export function BossBlitzGame({
  words,
  onComplete,
  onAddPoints,
  onNextRoom,
  nextRoomLabel,
}: SharedGameProps) {
  const [seed, setSeed] = useState(0);

  const deck: BlitzItem[] = useMemo(() => {
    const t1 = shuffle(words.filter((w) => w.topicNum === 1)).slice(0, 4);
    const t2 = shuffle(words.filter((w) => w.topicNum === 2)).slice(0, 4);
    const t3 = shuffle(words.filter((w) => w.topicNum === 3)).slice(0, 4);
    const selected = shuffle([...t1, ...t2, ...t3]);
    const kinds: BlitzItem['kind'][] = ['he2ar', 'ar2he', 'audio', 'context'];
    return selected.map((target, i) => {
      const distractors = shuffle(words.filter((w) => w.he !== target.he)).slice(0, 3);
      return {
        kind: kinds[i % kinds.length],
        target,
        options: shuffle([target, ...distractors]),
      };
    });
  }, [words, seed]);

  const [idx, setIdx] = useState(0);
  const [bossHp, setBossHp] = useState(12);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [mastered, setMastered] = useState<string[]>([]);
  const [pickedHe, setPickedHe] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const current = deck[idx];

  useEffect(() => {
    if (current && current.kind === 'audio' && !finished) {
      speakLine({ text: current.target.nq, voice: 'airy' }).catch(() => {});
    }
  }, [idx, current, finished]);

  const handlePick = (opt: TaggedWord) => {
    if (pickedHe || !current) return;
    setPickedHe(opt.he);
    const isRight = opt.he === current.target.he;

    if (isRight) {
      const nextCombo = combo + 1;
      const pts = 1;
      const nextScore = score + pts;
      const nextHits = hits + 1;
      const nextHp = Math.max(0, bossHp - 1);
      const nextMastered = mastered.includes(current.target.he)
        ? mastered
        : [...mastered, current.target.he];
      playCorrect(nextCombo);
      speakLine({ text: current.target.nq, voice: 'airy' }).catch(() => {});
      setCombo(nextCombo);
      setScore(nextScore);
      setHits(nextHits);
      setBossHp(nextHp);
      setMastered(nextMastered);
      onAddPoints(pts);

      window.setTimeout(() => {
        setPickedHe(null);
        if (idx + 1 >= deck.length) {
          const stars = nextHits >= 11 ? 3 : nextHits >= 8 ? 2 : 1;
          playVictory();
          setFinished(true);
          onComplete({ score: nextScore, stars, masteredWords: nextMastered });
        } else {
          setIdx((i) => i + 1);
        }
      }, 750);
    } else {
      playWrong();
      const nextHearts = hearts - 1;
      setCombo(0);
      setHearts(nextHearts);
      window.setTimeout(() => {
        setPickedHe(null);
        if (nextHearts <= 0 || idx + 1 >= deck.length) {
          const stars = hits >= 10 ? 3 : hits >= 7 ? 2 : 1;
          setFinished(true);
          onComplete({ score, stars, masteredWords: mastered });
        } else {
          setIdx((i) => i + 1);
        }
      }, 1100);
    }
  };

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setIdx(0);
    setBossHp(12);
    setHearts(3);
    setCombo(0);
    setScore(0);
    setHits(0);
    setMastered([]);
    setPickedHe(null);
    setFinished(false);
  };

  if (finished) {
    const victory = bossHp <= 2 && hearts > 0;
    const stars = hits >= 11 ? 3 : hits >= 8 ? 2 : 1;
    return (
      <GameSummaryCard
        icon={victory ? '🏆' : '⚔️'}
        title={victory ? 'ניצחתם את בוס 120 המילים!' : 'קרב מרשים במרתון 3 היחידות!'}
        subtitleAr={
          victory
            ? 'أنتُم أبطال الوحدات الثلاث ومستعدّون تمامًا للامتحان!'
            : 'أحسنتُم! جرّبوا مرّة أخرى لهزيمة التحدّي النهائيّ'
        }
        score={score}
        maxLabel={`${hits}/${deck.length} פגיעות`}
        stars={stars}
        masteredCount={mastered.length}
        onReplay={handleRestart}
        onNextRoom={onNextRoom}
        nextRoomLabel={nextRoomLabel}
      />
    );
  }

  if (!current) return null;

  return (
    <div className="bg-gradient-to-b from-[#1e1b4b] to-[#0f172a] text-white rounded-3xl p-5 sm:p-7 shadow-md space-y-5 border border-indigo-800">
      {/* Boss Shield Bar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
          <div className="font-extrabold flex items-center gap-2">
            <span>🐉 בוס המפמ״ר · מרתון 3 היחידות</span>
            <span className="text-amber-300 tabular-nums">({bossHp}/12 מגנים)</span>
          </div>
          <div className="flex items-center gap-3 font-bold tabular-nums">
            <span>
              {[1, 2, 3].map((h) => (
                <span key={h} className={h <= hearts ? 'opacity-100' : 'opacity-25'}>
                  ❤️
                </span>
              ))}
            </span>
            <span className="text-amber-300">⭐ {score}</span>
            {combo >= 2 && <span className="text-cyan-300">🔥 ×{combo}</span>}
          </div>
        </div>
        <div className="grid grid-cols-12 gap-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className={`h-2.5 rounded-full transition-colors ${
                i < bossHp ? 'bg-gradient-to-l from-amber-400 to-rose-500' : 'bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Challenge Prompt */}
      <div className="rounded-2xl bg-white/10 border border-white/15 p-5 text-center space-y-2">
        <div className="text-[12px] font-bold text-cyan-300">
          {current.target.topicEmoji} {current.target.topicShort} · שאלה {idx + 1} מתוך 12
        </div>

        {current.kind === 'he2ar' && (
          <>
            <div className="text-[40px] leading-none">{current.target.e}</div>
            <div className="text-[32px] font-extrabold">{current.target.nq}</div>
            <div className="text-[13px] text-slate-300">בחרו את הפירוש הנכון בערבית</div>
          </>
        )}

        {current.kind === 'ar2he' && (
          <>
            <div className="text-[40px] leading-none">{current.target.e}</div>
            <div className="ar text-[28px] font-bold text-amber-200">{current.target.ar}</div>
            <div className="text-[13px] text-slate-300">בחרו את המילה הנכונה בעברית</div>
          </>
        )}

        {current.kind === 'audio' && (
          <div className="py-2 space-y-2">
            <button
              type="button"
              onClick={() => speakLine({ text: current.target.nq, voice: 'airy' }).catch(() => {})}
              className="min-h-[52px] px-6 py-2.5 rounded-2xl bg-cyan-500 text-slate-950 font-extrabold text-[17px] cursor-pointer hover:bg-cyan-400"
            >
              🔊 שמעו ובחרו את התרגום
            </button>
            <div className="text-[13px] text-slate-300">הקשיבו למילה ובחרו את הפירוש בערבית</div>
          </div>
        )}

        {current.kind === 'context' && (
          <>
            <div className="text-[20px] font-bold leading-relaxed">
              {maskWordInSentence(current.target.s, current.target.he)}
            </div>
            <div className="ar text-[15px] text-cyan-200">רמז: {current.target.ar}</div>
          </>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {current.options.map((opt) => {
          const isPicked = pickedHe === opt.he;
          const isRight = opt.he === current.target.he;
          const reveal = pickedHe !== null;
          const showAr = current.kind === 'he2ar' || current.kind === 'audio';
          return (
            <button
              key={opt.he}
              type="button"
              disabled={reveal}
              onClick={() => handlePick(opt)}
              className={`min-h-[58px] px-4 py-3 rounded-2xl border-2 font-bold text-[18px] transition-all flex items-center justify-between gap-2 ${
                reveal && isRight
                  ? 'bg-emerald-500 border-emerald-300 text-white'
                  : reveal && isPicked && !isRight
                    ? 'bg-rose-500 border-rose-300 text-white'
                    : 'bg-white text-[var(--ink)] border-transparent hover:border-amber-400 cursor-pointer'
              }`}
            >
              <span>{opt.e}</span>
              <span className={`flex-1 text-center ${showAr ? 'ar text-[20px]' : 'text-[20px]'}`}>
                {showAr ? opt.ar : opt.nq}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
