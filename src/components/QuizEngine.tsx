import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { shuffle } from '../data/topics';
import { playWrong } from '../lib/sfx';
import { speakText, stopTts } from '../lib/tts';
import { VISUAL_ASSETS } from '../lib/visualAssets';
import type { QuizQuestion } from '../types';

interface QuizEngineProps {
  questions: QuizQuestion[];
  stampKey?: string;
  autoPlayFirst?: boolean;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onRestart: () => void;
  onComplete?: () => void;
}

export function QuizEngine({
  questions,
  stampKey,
  autoPlayFirst = false,
  onStamp,
  onAddPoints,
  onRestart,
  onComplete,
}: QuizEngineProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setIdx(0);
    setScore(0);
    setChosen(null);
    setLocked(false);
    setFinished(false);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [questions]);

  const current = questions[idx];

  const options = useMemo(
    () =>
      current
        ? shuffle(
            current.o.map((text, i) => ({
              text,
              isCorrect: i === current.a,
              say: current.optionSay?.[i],
              pron: current.optionPron?.[i],
            }))
          )
        : [],
    [current]
  );

  useEffect(() => {
    if (!finished && current?.say && (idx > 0 || autoPlayFirst)) {
      void speakText(current.say);
    }
  }, [idx, finished, current, autoPlayFirst]);

  useEffect(() => {
    if (finished) {
      if (Math.round((score / Math.max(questions.length, 1)) * 100) >= 60 && stampKey) {
        onStamp(stampKey);
      }
      onComplete?.();
    }
  }, [finished]);

  const handleSelect = (optIdx: number) => {
    if (locked || !current) return;
    setLocked(true);
    setChosen(optIdx);
    const opt = options[optIdx];
    const isCorrect = !!opt?.isCorrect;
    const toSpeak = opt?.say || (opt?.pron ? opt.text : undefined);
    if (toSpeak) void speakText(toSpeak);
    if (isCorrect) {
      setScore((prev) => prev + 1);
      onAddPoints(1);
    } else {
      playWrong();
    }
    timerRef.current = window.setTimeout(
      () => {
        setChosen(null);
        setLocked(false);
        if (idx + 1 >= questions.length) setFinished(true);
        else setIdx((prev) => prev + 1);
      },
      isCorrect ? 1500 : 2500
    );
  };

  if (finished || !current) {
    const total = Math.max(questions.length, 1);
    const pct = Math.round((score / total) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className="text-center py-6 px-4"
      >
        <motion.div
          initial={{ scale: 0.6, rotate: -10 }}
          animate={{ scale: [0.65, 1.1, 1], rotate: [0, -6, 6, 0] }}
          transition={{ duration: 0.6 }}
          className="w-28 h-28 mx-auto mb-3 rounded-3xl overflow-hidden border-3 border-[#fde68a] bg-[#fffbeb] shadow-md"
        >
          <img
            src={pct >= 70 ? VISUAL_ASSETS.mascotRocket : VISUAL_ASSETS.mascotCheer}
            alt="דמות מעודדת בסיום התרגול"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </motion.div>
        <h3 className="text-2xl font-extrabold mb-2 tabular-nums">
          {score} מתוך {total} נכון ({pct}%)
        </h3>
        <p className="text-[#6e5866] mb-5">
          {pct >= 60 ? (
            'קיבלתם חותמת בדרכון!'
          ) : (
            <>
              עוד ניסיון אחד – ואתם שם! <span className="ar">حاولوا مرّة أخرى</span>
            </>
          )}
        </p>
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            stopTts();
            onRestart();
          }}
          className="min-h-[44px] px-6 py-2 rounded-[14px] bg-[#6d28d9] text-white font-bold cursor-pointer hover:opacity-95"
        >
          🔄 שוב
        </motion.button>
      </motion.div>
    );
  }

  const progressPct = (idx / Math.max(questions.length, 1)) * 100;
  const chosenOpt = chosen === null ? null : options[chosen];
  const correctOpt = options.find((o) => o.isCorrect);
  const pronText = chosenOpt?.pron || current.pron || correctOpt?.pron;

  return (
    <div className="max-w-[760px] mx-auto">
      <div className="h-3 bg-[#ecdcc8] rounded-full overflow-hidden mb-4" aria-hidden="true">
        <div
          className="h-full bg-[#f2a541] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {current.sk && (
        <div className="text-[13px] text-[#4b2147] font-medium mb-1">{current.sk}</div>
      )}

      <div className="flex items-center gap-3 flex-wrap text-[clamp(20px,3vw,26px)] font-bold mb-1.5">
        {current.say && (
          <button
            type="button"
            onClick={() => void speakText(current.say!)}
            aria-label="השמעה בעברית"
            className="w-11 h-11 rounded-full bg-[#f2a541] text-[#2a1526] flex items-center justify-center text-lg shrink-0 cursor-pointer hover:brightness-95"
          >
            🔊
          </button>
        )}
        <span className="tabular-nums">{idx + 1}.</span>
        <span>{current.q}</span>
      </div>

      {current.h && <div className="ar text-[16px] text-[#6e5866] mb-4">{current.h}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        {options.map((opt, optIdx) => {
          const isChosen = chosen === optIdx;
          const showCorrect = locked && opt.isCorrect;
          const showWrong = locked && isChosen && !opt.isCorrect;
          let style = 'bg-[#fffaf2] text-[#2a1526] border-[#ecdcc8] hover:border-[#f2a541]';
          if (showCorrect) style = 'bg-[#e6f5ea] text-[#173322] border-[#2f8a4e] font-bold';
          else if (showWrong) style = 'bg-[#fde8e4] text-[#3a1d18] border-[#d9432b]';

          return (
            <motion.button
              key={`${idx}-${optIdx}-${opt.text}`}
              type="button"
              disabled={locked}
              onClick={() => handleSelect(optIdx)}
              whileHover={locked ? undefined : { y: -2, scale: 1.01 }}
              whileTap={locked ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className={`min-h-[64px] rounded-[14px] border-[3px] px-4 py-3 text-[19px] text-right flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${style}`}
            >
              <span className="flex items-center gap-2.5">{opt.text}</span>
              {showCorrect && <span aria-hidden="true">✔</span>}
              {showWrong && <span aria-hidden="true">✕</span>}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 min-h-[32px] text-[17px] space-y-2" aria-live="polite">
        {locked && chosen !== null && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-2"
          >
            <div>
              {options[chosen]?.isCorrect ? (
                <span className="text-[#2f8a4e] font-bold">
                  ✅ נכון! <span className="ar font-normal">أحسنت!</span>
                </span>
              ) : (
                <span className="text-[#d9432b] font-bold">
                  ❌ לא נכון. התשובה הנכונה מסומנת בירוק.{' '}
                  <span className="ar font-normal">الإجابة الصحيحة باللون الأخضر</span>
                </span>
              )}
            </div>
            {pronText && (
              <div className="rounded-xl bg-[#fff7e8] border-2 border-[#f2a541] px-3.5 py-2 text-[16px] text-[#2a1526] flex flex-wrap items-center gap-2">
                <b>🗣️ הגייה בעברית:</b>
                <span className="font-bold">{pronText}</span>
                {chosenOpt && !chosenOpt.isCorrect && correctOpt?.pron && (
                  <span className="text-[#2f8a4e] font-semibold">
                    · המילה הנכונה: {correctOpt.pron}
                  </span>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
