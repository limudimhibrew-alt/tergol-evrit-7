import { useEffect, useMemo, useRef, useState } from 'react';
import { filterWords, getTopicConfig, shuffle, stampKey } from '../data/topics';
import { playWrong } from '../lib/sfx';
import { speakText, stopTts } from '../lib/tts';
import type { SetFilterKey, TopicId, WordItem } from '../types';
import { PronunciationPanel } from './PronunciationPanel';
import { SetFilter } from './SetFilter';

interface SpeedRaceViewProps {
  topicId: TopicId;
  activeSet: SetFilterKey;
  onChangeSet: (val: SetFilterKey) => void;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function SpeedRaceView({
  topicId,
  activeSet,
  onChangeSet,
  onStamp,
  onAddPoints,
  onOpenWorksheet,
}: SpeedRaceViewProps) {
  const [phase, setPhase] = useState<'intro' | 'running' | 'done'>('intro');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [correctCount, setCorrectCount] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [target, setTarget] = useState<WordItem | null>(null);
  const [choices, setChoices] = useState<WordItem[]>([]);
  const [pickedHe, setPickedHe] = useState<string | null>(null);
  const [lastWord, setLastWord] = useState<WordItem | null>(null);
  const [locked, setLocked] = useState(false);

  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const nextTimerRef = useRef<number | null>(null);

  const nextQuestion = (setKey: SetFilterKey) => {
    const pool = filterWords(setKey, topicId);
    const word = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffle(cfg.words.filter((w) => w !== word)).slice(0, 3);
    setTarget(word);
    setChoices(shuffle([word, ...distractors]));
    setPickedHe(null);
    setLocked(false);
  };

  useEffect(() => {
    setPhase('intro');
    setSecondsLeft(60);
    setCorrectCount(0);
    setAttempts(0);
    setLastWord(null);
    setLocked(false);
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
  }, [activeSet, topicId]);

  useEffect(() => {
    if (phase !== 'running') return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      window.clearInterval(interval);
      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }
    };
  }, [phase]);

  useEffect(() => {
    if (phase === 'done' && correctCount >= 8) {
      onStamp(stampKey(topicId, 'race'));
    }
  }, [phase]);

  const startRace = () => {
    stopTts();
    setCorrectCount(0);
    setAttempts(0);
    setLastWord(null);
    setSecondsLeft(60);
    nextQuestion(activeSet);
    setPhase('running');
  };

  const handlePick = (choice: WordItem) => {
    if (locked || !target || phase !== 'running') return;
    setLocked(true);
    setPickedHe(choice.he);
    setLastWord(choice);
    void speakText(choice.nq);
    setAttempts((a) => a + 1);
    if (choice.he === target.he) {
      setCorrectCount((c) => c + 1);
      onAddPoints(1);
    } else {
      playWrong();
    }
    nextTimerRef.current = window.setTimeout(() => {
      nextQuestion(activeSet);
    }, 500);
  };

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div>
            <h2 className="text-[clamp(26px,3.6vw,38px)] font-extrabold mb-1">
              ⏱️ {cfg.raceTitle}
            </h2>
            <p className="text-[#6e5866] m-0">
              {cfg.raceSubtitle} <span className="ar">{cfg.raceAr}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenWorksheet('race')}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
          >
            🖨️ דף עבודה
          </button>
        </div>

        <div className="mb-4">
          <SetFilter value={activeSet} onChange={onChangeSet} topicId={topicId} />
        </div>

        <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-4 sm:p-8 shadow-[0_8px_0_#ecdcc8]">
          {phase === 'intro' && (
            <div className="text-center py-6">
              <div className="text-6xl mb-2">⏱️</div>
              <h3 className="text-2xl font-extrabold mb-4">מוכנים? 60 שניות!</h3>
              <button
                type="button"
                onClick={startRace}
                className="min-h-[48px] px-7 py-2.5 rounded-[14px] bg-[#f2a541] text-[#2a1526] font-extrabold text-lg cursor-pointer hover:brightness-95"
              >
                יאללה, מתחילים!
              </button>
            </div>
          )}

          {phase === 'running' && target && (
            <div className="max-w-[760px] mx-auto">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[28px] font-extrabold text-[#d9432b] tabular-nums">
                  {secondsLeft}
                </span>
                <b className="text-lg tabular-nums">✔ {correctCount}</b>
              </div>
              <div className="text-center text-[64px] leading-tight">{target.e}</div>
              <div className="ar text-center text-[clamp(22px,3vw,28px)] font-bold mb-4">
                {target.ar}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {choices.map((choice) => {
                  const isPicked = pickedHe === choice.he;
                  const isRight = choice.he === target.he;
                  let style = 'bg-[#fffaf2] text-[#2a1526] border-[#ecdcc8] hover:border-[#f2a541]';
                  if (isPicked) {
                    style = isRight
                      ? 'bg-[#e6f5ea] text-[#173322] border-[#2f8a4e]'
                      : 'bg-[#fde8e4] text-[#3a1d18] border-[#d9432b]';
                  }
                  return (
                    <button
                      key={choice.he}
                      type="button"
                      disabled={locked}
                      onClick={() => handlePick(choice)}
                      className={`hover-lift min-h-[64px] rounded-[14px] border-[3px] px-4 py-3 text-[20px] font-bold text-right flex items-center justify-between transition-colors cursor-pointer ${style}`}
                    >
                      <span>{choice.nq}</span>
                      {isPicked && <span>{isRight ? '✔' : '✕'}</span>}
                    </button>
                  );
                })}
              </div>
              <PronunciationPanel word={lastWord} />
            </div>
          )}

          {phase === 'done' && (
            <div className="pop-in text-center py-6">
              <div className="text-6xl mb-2">{correctCount >= 8 ? '🏆' : '💪'}</div>
              <h3 className="text-2xl font-extrabold mb-2 tabular-nums">
                {correctCount} תשובות נכונות מתוך {attempts}
              </h3>
              <p className="text-[#6e5866] mb-5">
                {correctCount >= 8 ? 'אלופי השוק! חותמת בדרכון.' : 'צריך 8 לחותמת – עוד סיבוב?'}
              </p>
              <button
                type="button"
                onClick={startRace}
                className="min-h-[44px] px-6 py-2 rounded-[14px] bg-[#4b2147] text-white font-bold cursor-pointer"
              >
                🔄 שוב
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
