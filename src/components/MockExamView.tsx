import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  EXAM_LISTENING_T1,
  EXAM_LISTENING_T2,
  EXAM_LISTENING_T3,
  EXAM_META_T1,
  EXAM_META_T2,
  EXAM_META_T3,
  EXAM_PARAGRAPHS_T1,
  EXAM_PARAGRAPHS_T2,
  EXAM_PARAGRAPHS_T3,
  EXAM_READING_TITLE_T1,
  EXAM_READING_TITLE_T2,
  EXAM_READING_TITLE_T3,
  EXAM_WRITING_PROMPTS_T1,
  EXAM_WRITING_PROMPTS_T2,
  EXAM_WRITING_PROMPTS_T3,
  gradeMockExamT1,
  gradeMockExamT2,
  gradeMockExamT3,
  loadMockExamAnswers,
  saveMockExamAnswers,
} from '../data/mockExamData';
import { stampKey } from '../data/topics';
import { speakLines, speakText, stopTts, subscribeTts } from '../lib/tts';
import type {
  GradeEntry,
  ListeningLine,
  MockExamAnswers,
  MockExamGradeResult,
  TopicId,
  TtsStatus,
} from '../types';

function FoodMarketIllustration() {
  const pennantColors = ['#d9432b', '#2f8a4e', '#f2a541', '#4b2147'];
  return (
    <svg
      viewBox="0 0 640 240"
      role="img"
      aria-label="איור: שוק המאכלים בכיתה – תלמידים עומדים ליד שולחן עם מאכלים מסורתיים מהבית, מחייכים ומשתפים זה את זה"
      className="w-full max-w-[640px] mx-auto rounded-2xl border-2 border-[#ecdcc8] bg-[#fffaf2]"
    >
      <rect x="0" y="0" width="640" height="240" fill="#fffaf2" />
      <rect x="0" y="180" width="640" height="60" fill="#f5e6d3" />
      {/* Classroom banner */}
      <line x1="20" y1="30" x2="620" y2="30" stroke="#4b2147" strokeWidth="2.5" />
      {[60, 120, 180, 240, 300, 360, 420, 480, 540, 580].map((x, idx) => (
        <polygon
          key={x}
          points={`${x - 14},30 ${x + 14},30 ${x},58`}
          fill={pennantColors[idx % pennantColors.length]}
        />
      ))}
      <rect x="200" y="10" width="240" height="32" rx="10" fill="#4b2147" />
      <text
        x="320"
        y="31"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="15"
        fontWeight="700"
        fontFamily="Rubik, Arial, sans-serif"
      >
        שוק המאכלים בכיתה ז׳
      </text>

      {/* Students behind table */}
      {[
        { cx: 150, shirt: '#6d28d9', label: 'לינא' },
        { cx: 320, shirt: '#0891b2', label: 'סמיר' },
        { cx: 490, shirt: '#10b981', label: 'נור' },
      ].map((st) => (
        <g key={st.label}>
          <circle cx={st.cx} cy="92" r="22" fill="#f4c7a1" stroke="#4b2147" strokeWidth="2" />
          <circle cx={st.cx - 7} cy="89" r="2.5" fill="#2a1526" />
          <circle cx={st.cx + 7} cy="89" r="2.5" fill="#2a1526" />
          <path
            d={`M${st.cx - 8},98 Q${st.cx},106 ${st.cx + 8},98`}
            fill="none"
            stroke="#2a1526"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x={st.cx - 28}
            y="115"
            width="56"
            height="48"
            rx="16"
            fill={st.shirt}
          />
        </g>
      ))}

      {/* Long classroom table */}
      <rect x="70" y="148" width="500" height="54" rx="12" fill="#e6c49f" stroke="#4b2147" strokeWidth="2.5" />
      <rect x="82" y="158" width="476" height="34" rx="8" fill="#ffffff" />

      {/* Traditional dishes on trays */}
      <g>
        <ellipse cx="160" cy="170" rx="44" ry="14" fill="#f2a541" stroke="#4b2147" strokeWidth="2" />
        <path d="M132,166 Q160,136 188,166 Z" fill="#c96b2c" />
        <text x="160" y="220" textAnchor="middle" fill="#4b2147" fontSize="13" fontWeight="700">
          מקלובה
        </text>
      </g>
      <g>
        <ellipse cx="320" cy="170" rx="44" ry="14" fill="#e6f5ea" stroke="#2f8a4e" strokeWidth="2" />
        {[304, 316, 328, 336, 312, 324].map((x, idx) => (
          <circle key={idx} cx={x} cy={idx < 4 ? 168 : 160} r="6.5" fill="#8c5319" />
        ))}
        <text x="320" y="220" textAnchor="middle" fill="#4b2147" fontSize="13" fontWeight="700">
          פלאפל ופיתות
        </text>
      </g>
      <g>
        <ellipse cx="480" cy="170" rx="44" ry="14" fill="#f3e8f2" stroke="#6d28d9" strokeWidth="2" />
        <rect x="454" y="158" width="52" height="14" rx="6" fill="#2f8a4e" />
        <text x="480" y="220" textAnchor="middle" fill="#4b2147" fontSize="13" fontWeight="700">
          עלי גפן ולבנה
        </text>
      </g>
    </svg>
  );
}

function CourtyardCooperationIllustration() {
  return (
    <svg
      viewBox="0 0 640 250"
      role="img"
      aria-label="איור: שכנים וילדים מנקים יחד את חצר הבניין, שותלים פרחים ועוזרים לדיירת מבוגרת"
      className="w-full max-w-[640px] mx-auto rounded-2xl border-2 border-[#ecdcc8] bg-[#f4f9fc]"
    >
      <rect x="0" y="0" width="640" height="250" fill="#ecfeff" />
      <rect x="0" y="168" width="640" height="82" fill="#d1fae5" />
      {/* Sun */}
      <circle cx="575" cy="46" r="24" fill="#fcd34d" />

      {/* Apartment building */}
      <rect x="36" y="34" width="170" height="146" rx="10" fill="#ffffff" stroke="#5b21b6" strokeWidth="2.5" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={54 + col * 48}
            y={50 + row * 34}
            width="28"
            height="22"
            rx="4"
            fill="#bae6fd"
            stroke="#0891b2"
            strokeWidth="1.5"
          />
        ))
      )}
      <rect x="102" y="148" width="36" height="32" rx="4" fill="#6d28d9" />

      {/* Sign */}
      <rect x="236" y="20" width="248" height="34" rx="12" fill="#5b21b6" />
      <text
        x="360"
        y="42"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="15"
        fontWeight="700"
        fontFamily="Rubik, Arial, sans-serif"
      >
        שכנים מנקים ושותלים יחד בחצר
      </text>

      {/* Neighbors collaborating */}
      {[
        { cx: 290, shirt: '#6d28d9', label: 'עזרה עם שקיות' },
        { cx: 410, shirt: '#0891b2', label: 'ניקיון החצר' },
        { cx: 520, shirt: '#10b981', label: 'שתילת פרחים' },
      ].map((n) => (
        <g key={n.label}>
          <circle cx={n.cx} cy="116" r="19" fill="#f4c7a1" stroke="#23143d" strokeWidth="2" />
          <circle cx={n.cx - 6} cy="113" r="2.2" fill="#23143d" />
          <circle cx={n.cx + 6} cy="113" r="2.2" fill="#23143d" />
          <path
            d={`M${n.cx - 6},122 Q${n.cx},128 ${n.cx + 6},122`}
            fill="none"
            stroke="#23143d"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x={n.cx - 22} y="137" width="44" height="44" rx="14" fill={n.shirt} />
          <text
            x={n.cx}
            y="228"
            textAnchor="middle"
            fill="#23143d"
            fontSize="13"
            fontWeight="700"
          >
            {n.label}
          </text>
        </g>
      ))}

      {/* Flower pots & recycle bin */}
      <rect x="352" y="168" width="26" height="32" rx="5" fill="#0d9488" />
      <rect x="468" y="176" width="26" height="22" rx="4" fill="#d97706" />
      <circle cx="481" cy="166" r="9" fill="#ec4899" />
      <circle cx="566" cy="172" r="10" fill="#22c55e" />
      <circle cx="578" cy="164" r="9" fill="#f59e0b" />
    </svg>
  );
}

function QuietCornerIllustration() {
  return (
    <svg
      viewBox="0 0 640 250"
      role="img"
      aria-label="איור: פינה שקטה ליד הספרייה עם ספסלים, עציצים עם צמחים, מדף ספרים ולוח תורנות"
      className="w-full max-w-[640px] mx-auto rounded-2xl border-2 border-[#ecdcc8] bg-[#eff6ff]"
    >
      {/* Sky & ground */}
      <rect x="0" y="0" width="640" height="190" fill="#e8f3ff" />
      <rect x="0" y="190" width="640" height="60" fill="#d8cca8" />

      {/* Library building */}
      <rect x="360" y="28" width="250" height="162" rx="4" fill="#f5e6cc" stroke="#b09a78" strokeWidth="2" />
      <text
        x="485"
        y="62"
        textAnchor="middle"
        fill="#3b2618"
        fontSize="20"
        fontWeight="800"
        fontFamily="Rubik, Arial, sans-serif"
      >
        ספרייה
      </text>

      {/* Bookshelf inside library window */}
      <rect x="380" y="88" width="66" height="102" fill="#8b5a2b" rx="2" />
      {[96, 122, 148, 172].map((y, row) => (
        <g key={y}>
          <rect x="385" y={y} width="10" height="18" fill={row % 2 === 0 ? '#ef4444' : '#3b82f6'} />
          <rect x="397" y={y} width="10" height="18" fill={row % 2 === 0 ? '#10b981' : '#f59e0b'} />
          <rect x="409" y={y} width="10" height="18" fill={row % 2 === 0 ? '#8b5cf6' : '#06b6d4'} />
          <rect x="421" y={y} width="10" height="18" fill={row % 2 === 0 ? '#f97316' : '#ec4899'} />
          <rect x="433" y={y} width="9" height="18" fill="#14b8a6" />
        </g>
      ))}

      {/* Library Door */}
      <rect x="458" y="88" width="58" height="102" fill="#7c5333" rx="2" />
      <circle cx="468" cy="142" r="3.5" fill="#f5d08a" />

      {/* Roster board (לוח תורנות) */}
      <rect x="530" y="88" width="68" height="58" rx="4" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
      <text
        x="564"
        y="105"
        textAnchor="middle"
        fill="#1e3a8a"
        fontSize="12"
        fontWeight="800"
        fontFamily="Rubik, Arial, sans-serif"
      >
        תורנות
      </text>
      <line x1="538" y1="115" x2="590" y2="115" stroke="#cbd5e1" strokeWidth="2" />
      <line x1="538" y1="125" x2="590" y2="125" stroke="#cbd5e1" strokeWidth="2" />
      <line x1="538" y1="135" x2="590" y2="135" stroke="#cbd5e1" strokeWidth="2" />

      {/* Benches */}
      <rect x="78" y="160" width="108" height="11" rx="3" fill="#6b4423" />
      <rect x="90" y="171" width="8" height="24" fill="#4b2f17" />
      <rect x="166" y="171" width="8" height="24" fill="#4b2f17" />

      <rect x="218" y="160" width="110" height="11" rx="3" fill="#6b4423" />
      <rect x="232" y="171" width="8" height="24" fill="#4b2f17" />
      <rect x="306" y="171" width="8" height="24" fill="#4b2f17" />

      {/* Sitting reading students */}
      {[
        { cx: 112, shirt: '#f43f5e', book: '#facc15' },
        { cx: 158, shirt: '#60a5fa', book: '#fb923c' },
        { cx: 260, shirt: '#a78bfa', book: '#38bdf8' },
      ].map((st) => (
        <g key={st.cx}>
          <circle cx={st.cx} cy="112" r="14" fill="#f3c6a5" />
          <path d={`M${st.cx - 14},109 Q${st.cx},92 ${st.cx + 14},109`} fill="#3b2618" />
          <rect x={st.cx - 16} y="128" width="32" height="34" rx="10" fill={st.shirt} />
          <rect x={st.cx - 11} y="138" width="22" height="14" rx="2" fill={st.book} stroke="#334155" strokeWidth="1" />
        </g>
      ))}

      {/* Standing student watering/checking */}
      <circle cx="316" cy="134" r="13" fill="#f3c6a5" />
      <path d="M303,131 Q316,116 329,131" fill="#1e293b" />
      <rect x="301" y="149" width="30" height="38" rx="9" fill="#10b981" />
      <rect x="306" y="187" width="8" height="22" fill="#334155" />
      <rect x="318" y="187" width="8" height="22" fill="#334155" />

      {/* Potted plants */}
      {[42, 198, 350].map((px) => (
        <g key={px}>
          <polygon points={`${px - 14},170 ${px + 14},170 ${px + 10},196 ${px - 10},196`} fill="#a8552a" />
          <circle cx={px} cy="154" r="14" fill="#22c55e" />
          <circle cx={px - 11} cy="160" r="10" fill="#16a34a" />
          <circle cx={px + 11} cy="160" r="10" fill="#16a34a" />
        </g>
      ))}
    </svg>
  );
}

function ExamMcq({
  num,
  pts,
  prompt,
  options,
  value,
  onChange,
  grade,
  hideNumber,
}: {
  num: number;
  pts: number;
  prompt: string;
  options: string[];
  value?: number;
  onChange: (idx: number) => void;
  grade: ReactNode;
  hideNumber?: boolean;
}) {
  return (
    <div className="bg-white border border-[#ecdcc8] rounded-xl p-4">
      <div className="font-bold mb-2.5">
        {!hideNumber && <span>{num}. </span>}
        <span>{prompt}</span>{' '}
        {!hideNumber && (
          <span className="text-[14px] font-normal text-[#6e5866]">({pts} נקודות)</span>
        )}
      </div>
      <div className="space-y-2">
        {options.map((opt, idx) => {
          const checked = value === idx;
          return (
            <label
              key={opt}
              className={`flex items-center gap-2.5 min-h-[44px] rounded-xl border-2 px-3 py-2 cursor-pointer transition-colors ${
                checked
                  ? 'bg-[#fff7e8] border-[#f2a541] font-bold'
                  : 'bg-[#fffaf2] border-[#ecdcc8] hover:border-[#f2a541]'
              }`}
            >
              <input
                type="radio"
                name={`q-${num}`}
                checked={checked}
                onChange={() => onChange(idx)}
                className="w-5 h-5 accent-[#4b2147] shrink-0"
              />
              <span>{opt}</span>
            </label>
          );
        })}
      </div>
      {grade}
    </div>
  );
}

function ExamSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (val: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-[42px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1 font-bold text-[#4b2147]"
    >
      <option value="">בחרו מילה…</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

interface MockExamViewProps {
  topicId: TopicId;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function MockExamView({
  topicId,
  onStamp,
  onAddPoints,
  onOpenWorksheet,
}: MockExamViewProps) {
  const isTopic2 = topicId === 'topic-2-neighborly-relations';
  const isTopic3 = topicId === 'topic-3-small-initiative';
  const meta = isTopic3 ? EXAM_META_T3 : isTopic2 ? EXAM_META_T2 : EXAM_META_T1;
  const listeningClips = isTopic3
    ? EXAM_LISTENING_T3
    : isTopic2
      ? EXAM_LISTENING_T2
      : EXAM_LISTENING_T1;
  const readingTitle = isTopic3
    ? EXAM_READING_TITLE_T3
    : isTopic2
      ? EXAM_READING_TITLE_T2
      : EXAM_READING_TITLE_T1;
  const paragraphs = isTopic3
    ? EXAM_PARAGRAPHS_T3
    : isTopic2
      ? EXAM_PARAGRAPHS_T2
      : EXAM_PARAGRAPHS_T1;
  const writingPrompts = isTopic3
    ? EXAM_WRITING_PROMPTS_T3
    : isTopic2
      ? EXAM_WRITING_PROMPTS_T2
      : EXAM_WRITING_PROMPTS_T1;

  const [answers, setAnswers] = useState<MockExamAnswers>(() => loadMockExamAnswers(topicId));
  const [activeTab, setActiveTab] = useState<'all' | 'partA' | 'partB' | 'partC'>('all');
  const [grade, setGrade] = useState<MockExamGradeResult | null>(null);
  const [scoredExamAttempt, setScoredExamAttempt] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(meta.durationMinutes * 60);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [showTranscripts, setShowTranscripts] = useState<Record<string, boolean>>({});
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');
  const [ttsError, setTtsError] = useState<string | null>(null);

  useEffect(() => {
    setAnswers(loadMockExamAnswers(topicId));
    setGrade(null);
    setScoredExamAttempt(false);
    setActiveTab('all');
    setTimerRunning(false);
    setSecondsLeft(meta.durationMinutes * 60);
    setPlayCounts({});
    setShowTranscripts({});
    setActiveAudioId(null);
    setTtsError(null);
    stopTts();
  }, [topicId, meta.durationMinutes]);

  useEffect(() => {
    const unsub = subscribeTts((status, err) => {
      setTtsStatus(status);
      setTtsError(err);
      if (status === 'idle') setActiveAudioId(null);
    });
    return () => {
      unsub();
      stopTts();
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const updateAnswer = <K extends keyof MockExamAnswers>(field: K, value: MockExamAnswers[K]) => {
    setAnswers((prev) => {
      const next = { ...prev, [field]: value };
      saveMockExamAnswers(topicId, next);
      return next;
    });
  };

  const toggleQ12 = (idx: number) => {
    const set = new Set(answers.q12 || []);
    if (set.has(idx)) set.delete(idx);
    else set.add(idx);
    updateAnswer('q12', Array.from(set));
  };

  const toggleQ30Check = (idx: number) => {
    const checks = [...(answers.q30_checks || [])];
    checks[idx] = !checks[idx];
    updateAnswer('q30_checks', checks);
  };

  const playClip = (clipId: string, lines: ListeningLine[]) => {
    setTtsError(null);
    setActiveAudioId(clipId);
    setPlayCounts((prev) => ({ ...prev, [clipId]: (prev[clipId] || 0) + 1 }));
    void speakLines(lines.map((l) => ({ text: l.t, speaker: l.w, voice: l.v })));
  };

  const handleGrade = () => {
    const res = isTopic3
      ? gradeMockExamT3(answers)
      : isTopic2
        ? gradeMockExamT2(answers)
        : gradeMockExamT1(answers);
    setGrade(res);
    if (res.total >= 60) {
      onStamp(stampKey(topicId, 'exam'));
    }
    if (!scoredExamAttempt) {
      const correctCount = Object.entries(res.details).filter(
        ([k, d]) => k !== 'q30' && d.earned > 0
      ).length;
      if (correctCount > 0) {
        onAddPoints(correctCount);
      }
      setScoredExamAttempt(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    stopTts();
    const empty: MockExamAnswers = { q30_checks: [false, false, false, false, false] };
    setAnswers(empty);
    saveMockExamAnswers(topicId, empty);
    setGrade(null);
    setScoredExamAttempt(false);
    setTimerRunning(false);
    setSecondsLeft(meta.durationMinutes * 60);
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const wordCount = useMemo(
    () => (answers.q30_text || '').trim().split(/\s+/).filter(Boolean).length,
    [answers.q30_text]
  );

  const renderGradeBox = (key: string) => {
    const entry: GradeEntry | undefined = grade?.details[key];
    if (!entry) return null;
    const full = entry.earned === entry.max;
    const partial = entry.earned > 0 && entry.earned < entry.max;
    return (
      <div
        className={`mt-2.5 rounded-xl px-3.5 py-2 text-[14px] border ${
          full
            ? 'bg-[#e6f5ea] border-[#2f8a4e] text-[#173322]'
            : partial
              ? 'bg-[#fff7e8] border-[#f2a541] text-[#2a1526]'
              : 'bg-[#fde8e4] border-[#d9432b] text-[#3a1d18]'
        }`}
      >
        <b>
          {full ? '✔ נכון' : partial ? '◐ חלקי' : '✕ לא מדויק'} ({entry.earned}/{entry.max} נק׳)
        </b>
        {!full && <div className="mt-0.5">תשובה נכונה: {entry.correctText}</div>}
      </div>
    );
  };

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto space-y-6">
        <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-5 sm:p-7 shadow-[0_8px_0_#ecdcc8]">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <div className="text-[14px] text-[#6e5866] font-medium mb-1">{meta.ministry}</div>
              <h2 className="text-[clamp(26px,3.6vw,38px)] font-extrabold mb-1">📝 {meta.title}</h2>
              <p className="text-[#4b2147] font-bold m-0">
                {meta.topic} · 30 שאלות · 100 נקודות
              </p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className={`min-h-[44px] px-4 py-2 rounded-[14px] border-2 font-bold cursor-pointer tabular-nums ${
                  timerRunning
                    ? 'bg-[#fde8e4] border-[#d9432b] text-[#3a1d18]'
                    : 'bg-[#fffaf2] border-[#ecdcc8] text-[#2a1526]'
                }`}
              >
                ⏱️ {timerRunning ? `עצור טיימר (${formatClock(secondsLeft)})` : `הפעל טיימר (${formatClock(secondsLeft)})`}
              </button>
              <a
                href={meta.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold no-underline inline-flex items-center hover:border-[#4b2147]"
              >
                📄 פתיחת ה־PDF המקורי
              </a>
              <button
                type="button"
                onClick={() => onOpenWorksheet('exam')}
                className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
              >
                🖨️ גרסה להדפסה
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div className="overflow-hidden rounded-xl border border-[#ecdcc8]">
              <table className="w-full border-collapse text-[15px]">
                <thead>
                  <tr className="bg-[#4b2147] text-white">
                    <th className="py-2 px-3 text-right font-medium">חלק</th>
                    <th className="py-2 px-3 text-right font-medium">תחום</th>
                    <th className="py-2 px-3 text-center font-medium">ניקוד</th>
                  </tr>
                </thead>
                <tbody>
                  {meta.parts.map((p) => (
                    <tr key={p.part} className="border-t border-[#ecdcc8]">
                      <td className="py-2 px-3 font-bold">{p.part}</td>
                      <td className="py-2 px-3">{p.domain}</td>
                      <td className="py-2 px-3 text-center tabular-nums font-semibold">
                        {p.points}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-[#4b2147] bg-[#fffaf2] font-extrabold">
                    <td colSpan={2} className="py-2 px-3">
                      סך הכול
                    </td>
                    <td className="py-2 px-3 text-center tabular-nums">100</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4 text-[15px]">
              <b className="block mb-1.5 text-[#4b2147]">הוראות המבחן:</b>
              <ul className="m-0 pr-5 list-disc space-y-1">
                {meta.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          {grade && (
            <div className="mt-5 rounded-2xl bg-[#fff7e8] border-2 border-[#f2a541] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-2xl font-extrabold text-[#2a1526] tabular-nums">
                  {grade.total >= 60 ? '🏆' : '💪'} הציון שלך במבחן הדמה: {grade.total} / 100
                </div>
                <div className="text-[15px] text-[#6e5866] mt-1 tabular-nums">
                  חלק א׳ (הבנת הנשמע): {grade.partA}/20 · חלק ב׳ (הבנת הנקרא ולשון): {grade.partB}
                  /60 · חלק ג׳ (הבעה בכתב): {grade.partC}/20
                </div>
                {grade.total >= 60 && (
                  <div className="text-[14px] text-[#2f8a4e] font-bold mt-1">
                    ✔ כל הכבוד! נוספה חותמת &quot;מבחן דמה&quot; לדרכון שלך.
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold cursor-pointer"
              >
                🔄 איפוס וניסיון חדש
              </button>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="מעבר בין חלקי המבחן">
            {(
              [
                { id: 'all', label: 'כל המבחן (א + ב + ג)' },
                { id: 'partA', label: 'חלק א׳ · הבנת הנשמע (20 נק׳)' },
                { id: 'partB', label: 'חלק ב׳ · הבנת הנקרא ולשון (60 נק׳)' },
                { id: 'partC', label: 'חלק ג׳ · הבעה בכתב (20 נק׳)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-4 py-1.5 rounded-full border-2 text-[15px] font-medium cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#4b2147] border-[#4b2147] text-white font-bold'
                    : 'bg-white border-[#ecdcc8] text-[#2a1526] hover:border-[#f2a541]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {ttsError && (
          <div
            role="alert"
            className="rounded-xl bg-[#fde8e4] border-2 border-[#d9432b] text-[#3a1d18] px-4 py-2.5 text-[15px]"
          >
            ⚠️ {ttsError}
          </div>
        )}

        {/* PART A */}
        {(activeTab === 'all' || activeTab === 'partA') && (
          <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-5 sm:p-7 space-y-6">
            <div>
              <h3 className="text-2xl font-extrabold text-[#4b2147] mb-1">
                חלק א׳ – הבנת הנשמע (20 נקודות)
              </h3>
              <p className="text-[#6e5866] m-0">
                לפניכם שני קטעים להאזנה. האזינו היטב לכל קטע וענו על השאלות שאחריו. כל קטע יושמע פעמיים.
              </p>
            </div>

            {/* Listening Clip 1 */}
            <div className="border-2 border-[#ecdcc8] rounded-2xl p-4 sm:p-5 bg-[#fffaf2] space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h4 className="text-xl font-bold m-0">{listeningClips[0].title}</h4>
                  <p className="text-[14px] text-[#6e5866] m-0">{listeningClips[0].instructions}</p>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <button
                    type="button"
                    disabled={ttsStatus === 'loading' && activeAudioId === 'exam_l1'}
                    onClick={() => playClip('exam_l1', listeningClips[0].lines)}
                    className="min-h-[44px] px-4 py-2 rounded-[14px] bg-[#4b2147] text-white font-bold cursor-pointer flex items-center gap-2"
                  >
                    {ttsStatus === 'loading' && activeAudioId === 'exam_l1'
                      ? '⏳ טוען שמע...'
                      : ttsStatus === 'playing' && activeAudioId === 'exam_l1'
                        ? '🔊 משמיע קטע 1...'
                        : `▶ השמעת קטע 1 (${playCounts.exam_l1 || 0}/2)`}
                  </button>
                  {listeningClips[0].driveUrl && (
                    <a
                      href={listeningClips[0].driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] text-[14px] font-medium no-underline inline-flex items-center hover:border-[#4b2147]"
                    >
                      🔗 הקלטה מקורית
                    </a>
                  )}
                  {ttsStatus === 'playing' && activeAudioId === 'exam_l1' && (
                    <button
                      type="button"
                      onClick={() => stopTts()}
                      className="min-h-[44px] px-3 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold cursor-pointer"
                    >
                      ⏹ עצירה
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setShowTranscripts((prev) => ({ ...prev, exam_l1: !prev.exam_l1 }))
                    }
                    className="min-h-[44px] px-3 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] text-[14px] font-medium cursor-pointer"
                  >
                    📄 {showTranscripts.exam_l1 ? 'הסתרת תמליל' : 'תמליל למורה'}
                  </button>
                </div>
              </div>

              {showTranscripts.exam_l1 && (
                <div className="bg-white border border-dashed border-[#4b2147] rounded-xl p-3.5 text-[16px] leading-relaxed">
                  {listeningClips[0].lines[0].t}
                </div>
              )}

              {isTopic3 ? (
                <div className="space-y-4">
                  <ExamMcq
                    num={1}
                    pts={2}
                    prompt="מה ראתה רים בהפסקה הגדולה?"
                    options={[
                      'שהחצר הייתה ריקה מתלמידים.',
                      'שהפחים מלאים, והרבה בקבוקים זרוקים על האדמה.',
                      'שהספרייה הייתה סגורה.',
                      'שאין ספסלים בחצר.',
                    ]}
                    value={answers.q1}
                    onChange={(v) => updateAnswer('q1', v)}
                    grade={renderGradeBox('q1')}
                  />
                  <ExamMcq
                    num={2}
                    pts={2}
                    prompt="מה הציע יוסף?"
                    options={[
                      'לנקות את החצר לבד.',
                      'לבקש מהמנקה לעבוד יותר שעות.',
                      'לשים בחצר פח מיוחד למחזור בקבוקים.',
                      'לסגור את החצר בהפסקות.',
                    ]}
                    value={answers.q2}
                    onChange={(v) => updateAnswer('q2', v)}
                    grade={renderGradeBox('q2')}
                  />
                  <ExamMcq
                    num={3}
                    pts={2}
                    prompt="מה ביקשה המנהלת מהתלמידים?"
                    options={[
                      'שהתלמידים יקנו פח חדש.',
                      'שהתלמידים יהיו אחראים על הפח.',
                      'שהתלמידים יכתבו מכתב להורים.',
                      'שהמורים ישמרו על הסדר.',
                    ]}
                    value={answers.q3}
                    onChange={(v) => updateAnswer('q3', v)}
                    grade={renderGradeBox('q3')}
                  />
                  <ExamMcq
                    num={4}
                    pts={2}
                    prompt="מה אפשר ללמוד מן הסיפור?"
                    options={[
                      'רק המנהלת יכולה לשנות דברים בבית הספר.',
                      'יוזמה קטנה של תלמידים יכולה לעשות שינוי גדול.',
                      'קשה מאוד לשמור על חצר נקייה.',
                      'עדיף לא לבקש אישור מהמנהלת.',
                    ]}
                    value={answers.q4}
                    onChange={(v) => updateAnswer('q4', v)}
                    grade={renderGradeBox('q4')}
                  />
                </div>
              ) : isTopic2 ? (
                <div className="space-y-4">
                  <ExamMcq
                    num={1}
                    pts={2}
                    prompt="מה עשו השכנים כאשר הבחינו במצרכים ליד דלתה של מרים?"
                    options={[
                      'השאירו אותם שם עד הבוקר.',
                      'חילקו אותם ביניהם.',
                      'אספו אותם והחזירו אותם לשקיות.',
                      'התקשרו לחנות וביקשו משלוח חדש.',
                    ]}
                    value={answers.q1}
                    onChange={(v) => updateAnswer('q1', v)}
                    grade={renderGradeBox('q1')}
                  />
                  <ExamMcq
                    num={2}
                    pts={2}
                    prompt="מדוע מרים לא יכלה להרים את כל המצרכים בעצמה?"
                    options={[
                      'היא מיהרה לעבודה.',
                      'היא הייתה מבוגרת והקניות היו כבדות.',
                      'היא לא ידעה למי שייכות השקיות.',
                      'היא רצתה להשאיר חלק מהקניות לשכנים.',
                    ]}
                    value={answers.q2}
                    onChange={(v) => updateAnswer('q2', v)}
                    grade={renderGradeBox('q2')}
                  />
                  <ExamMcq
                    num={3}
                    pts={2}
                    prompt="מי ניקה את הרצפה?"
                    options={['מרים.', 'בעל המכולת.', 'הילדים בלבד.', 'אחד השכנים.']}
                    value={answers.q3}
                    onChange={(v) => updateAnswer('q3', v)}
                    grade={renderGradeBox('q3')}
                  />
                  <ExamMcq
                    num={4}
                    pts={2}
                    prompt="מה אפשר ללמוד מן האירוע?"
                    options={[
                      'שכנים טובים עוזרים זה לזה גם בלי שמתכננים זאת מראש.',
                      'עדיף שלא לקנות מצרכים רבים.',
                      'ילדים אינם יכולים לעזור למבוגרים.',
                      'כל בעיה בבניין צריכה לעבור לוועד הבית.',
                    ]}
                    value={answers.q4}
                    onChange={(v) => updateAnswer('q4', v)}
                    grade={renderGradeBox('q4')}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <ExamMcq
                    num={1}
                    pts={2}
                    prompt="איזה מאכל הכינה סבתא?"
                    options={['פלאפל.', 'מקלובה.', 'מרק עדשים.', 'עוגת שוקולד.']}
                    value={answers.q1}
                    onChange={(v) => updateAnswer('q1', v)}
                    grade={renderGradeBox('q1')}
                  />
                  <ExamMcq
                    num={2}
                    pts={2}
                    prompt="איך עזרה לינא לסבתא?"
                    options={[
                      'היא קנתה את המרכיבים בשוק.',
                      'היא שטפה את האורז וחתכה את החצילים.',
                      'היא ערכה את השולחן.',
                      'היא שטפה את הכלים אחרי הארוחה.',
                    ]}
                    value={answers.q2}
                    onChange={(v) => updateAnswer('q2', v)}
                    grade={renderGradeBox('q2')}
                  />
                  <ExamMcq
                    num={3}
                    pts={2}
                    prompt="מדוע סבתא לא כתבה את המתכון?"
                    options={[
                      'כי היא שכחה אותו.',
                      'כי היא למדה אותו מאמא שלה.',
                      'כי המתכון סודי.',
                      'כי אין לה מחברת.',
                    ]}
                    value={answers.q3}
                    onChange={(v) => updateAnswer('q3', v)}
                    grade={renderGradeBox('q3')}
                  />
                  <ExamMcq
                    num={4}
                    pts={2}
                    prompt="מה אפשר ללמוד מן הסיפור?"
                    options={[
                      'מתכונים מסורתיים עוברים מדור לדור, ולינא רוצה לשמור על המסורת.',
                      'רק סבתות יודעות לבשל.',
                      'עדיף לקנות אוכל מוכן.',
                      'ילדים אינם יכולים לעזור במטבח.',
                    ]}
                    value={answers.q4}
                    onChange={(v) => updateAnswer('q4', v)}
                    grade={renderGradeBox('q4')}
                  />
                </div>
              )}
            </div>

            {/* Listening Clip 2 */}
            <div className="border-2 border-[#ecdcc8] rounded-2xl p-4 sm:p-5 bg-[#fffaf2] space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h4 className="text-xl font-bold m-0">{listeningClips[1].title}</h4>
                  <p className="text-[14px] text-[#6e5866] m-0">{listeningClips[1].instructions}</p>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <button
                    type="button"
                    disabled={ttsStatus === 'loading' && activeAudioId === 'exam_l2'}
                    onClick={() => playClip('exam_l2', listeningClips[1].lines)}
                    className="min-h-[44px] px-4 py-2 rounded-[14px] bg-[#4b2147] text-white font-bold cursor-pointer flex items-center gap-2"
                  >
                    {ttsStatus === 'loading' && activeAudioId === 'exam_l2'
                      ? '⏳ טוען שמע...'
                      : ttsStatus === 'playing' && activeAudioId === 'exam_l2'
                        ? '🔊 משמיע קטע 2...'
                        : `▶ השמעת קטע 2 (${playCounts.exam_l2 || 0}/2)`}
                  </button>
                  {listeningClips[1].driveUrl && (
                    <a
                      href={listeningClips[1].driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] text-[14px] font-medium no-underline inline-flex items-center hover:border-[#4b2147]"
                    >
                      🔗 הקלטה מקורית
                    </a>
                  )}
                  {ttsStatus === 'playing' && activeAudioId === 'exam_l2' && (
                    <button
                      type="button"
                      onClick={() => stopTts()}
                      className="min-h-[44px] px-3 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold cursor-pointer"
                    >
                      ⏹ עצירה
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setShowTranscripts((prev) => ({ ...prev, exam_l2: !prev.exam_l2 }))
                    }
                    className="min-h-[44px] px-3 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] text-[14px] font-medium cursor-pointer"
                  >
                    📄 {showTranscripts.exam_l2 ? 'הסתרת תמליל' : 'תמליל למורה'}
                  </button>
                </div>
              </div>

              {showTranscripts.exam_l2 && (
                <div className="bg-white border border-dashed border-[#4b2147] rounded-xl p-3.5 text-[16px] leading-relaxed">
                  {listeningClips[1].lines[0].t}
                </div>
              )}

              {isTopic3 ? (
                <>
                  <div className="bg-white border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      5. השלימו את המשפטים בעזרת המילים שבמחסן.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (4 נקודות – נקודה לכל השלמה)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-[#fffaf2] px-3 py-2 text-[15px]">
                      <b>מחסן מילים:</b> אחראי · תקציב · צורך · סקר
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. כל יוזמה מתחילה ב</span>
                        <ExamSelect
                          value={answers.q5_1 || ''}
                          onChange={(v) => updateAnswer('q5_1', v)}
                          options={['אחראי', 'תקציב', 'צורך', 'סקר']}
                        />
                        <span>.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. כדאי לערוך</span>
                        <ExamSelect
                          value={answers.q5_2 || ''}
                          onChange={(v) => updateAnswer('q5_2', v)}
                          options={['אחראי', 'תקציב', 'צורך', 'סקר']}
                        />
                        <span>קצר בכיתה.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. בהצעה צריך להסביר מי יהיה</span>
                        <ExamSelect
                          value={answers.q5_3 || ''}
                          onChange={(v) => updateAnswer('q5_3', v)}
                          options={['אחראי', 'תקציב', 'צורך', 'סקר']}
                        />
                        <span>על הביצוע.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>4. ההצעה הטובה ביותר תקבל</span>
                        <ExamSelect
                          value={answers.q5_4 || ''}
                          onChange={(v) => updateAnswer('q5_4', v)}
                          options={['אחראי', 'תקציב', 'צורך', 'סקר']}
                        />
                        <span>קטן.</span>
                      </div>
                    </div>
                    {renderGradeBox('q5')}
                  </div>
                  <ExamMcq
                    num={6}
                    pts={4}
                    prompt="איזו טענה נכונה על פי הקטע?"
                    options={[
                      'מועצת התלמידים מבקשת רק מהמורים להציע רעיונות.',
                      'צריך לשלוח את ההצעות עד יום חמישי.',
                      'כל ההצעות יקבלו תקציב מבית הספר.',
                      'אין צורך לשאול את התלמידים האחרים.',
                    ]}
                    value={answers.q6}
                    onChange={(v) => updateAnswer('q6', v)}
                    grade={renderGradeBox('q6')}
                  />
                  <ExamMcq
                    num={7}
                    pts={4}
                    prompt="מהי ההמלצה המרכזית בקטע?"
                    options={[
                      'לחכות שהמנהלת תשנה את בית הספר.',
                      'לתכנן יוזמה בעזרת סקר והצעה ברורה, גם אם הרעיון קטן.',
                      'להציע רק רעיונות גדולים ויקרים.',
                      'לעבוד לבד, בלי לשתף אחרים.',
                    ]}
                    value={answers.q7}
                    onChange={(v) => updateAnswer('q7', v)}
                    grade={renderGradeBox('q7')}
                  />
                </>
              ) : isTopic2 ? (
                <>
                  <div className="bg-white border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      5. השלימו את המשפטים בעזרת המילים שבמחסן.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (4 נקודות – נקודה לכל השלמה)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-[#fffaf2] px-3 py-2 text-[15px]">
                      <b>מחסן מילים:</b> שיחה · קהילה · התחשבות · ניקיון
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. שכנות טובה מתחילה ב</span>
                        <ExamSelect
                          value={answers.q5_1 || ''}
                          onChange={(v) => updateAnswer('q5_1', v)}
                          options={['שיחה', 'קהילה', 'התחשבות', 'ניקיון']}
                        />
                        <span>באחרים.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. חשוב לשמור על ה</span>
                        <ExamSelect
                          value={answers.q5_2 || ''}
                          onChange={(v) => updateAnswer('q5_2', v)}
                          options={['שיחה', 'קהילה', 'התחשבות', 'ניקיון']}
                        />
                        <span>במרחבים המשותפים.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. כשיש בעיה, כדאי לקיים</span>
                        <ExamSelect
                          value={answers.q5_3 || ''}
                          onChange={(v) => updateAnswer('q5_3', v)}
                          options={['שיחה', 'קהילה', 'התחשבות', 'ניקיון']}
                        />
                        <span>רגועה.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>4. מעשים קטנים יכולים ליצור תחושה של</span>
                        <ExamSelect
                          value={answers.q5_4 || ''}
                          onChange={(v) => updateAnswer('q5_4', v)}
                          options={['שיחה', 'קהילה', 'התחשבות', 'ניקיון']}
                        />
                        <span>בבניין.</span>
                      </div>
                    </div>
                    {renderGradeBox('q5')}
                  </div>
                  <ExamMcq
                    num={6}
                    pts={4}
                    prompt="איזו טענה נכונה על פי הקטע?"
                    options={[
                      'יחסי שכנות טובים נוצרים רק באירועים מיוחדים.',
                      'רק ועד הבית אחראי לאווירה בבניין.',
                      'כל דייר יכול לתרום ליחסים טובים באמצעות מעשים יומיומיים.',
                      'הדרך הטובה לפתור בעיה היא להתעלם ממנה.',
                    ]}
                    value={answers.q6}
                    onChange={(v) => updateAnswer('q6', v)}
                    grade={renderGradeBox('q6')}
                  />
                  <ExamMcq
                    num={7}
                    pts={4}
                    prompt="מהי ההמלצה המרכזית בקטע?"
                    options={[
                      'לעבור דירה כאשר מתעוררת מחלוקת.',
                      'לדבר בכבוד ולחפש פתרון שמתאים לכולם.',
                      'להימנע מכל קשר עם השכנים.',
                      'לבקש מאדם אחר לפתור כל בעיה.',
                    ]}
                    value={answers.q7}
                    onChange={(v) => updateAnswer('q7', v)}
                    grade={renderGradeBox('q7')}
                  />
                </>
              ) : (
                <>
                  <div className="bg-white border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      5. השלימו את המשפטים בעזרת המילים שבמחסן.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (4 נקודות – נקודה לכל השלמה)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-[#fffaf2] px-3 py-2 text-[15px]">
                      <b>מחסן מילים:</b> בכבוד · מנהג · מרכיבים · מקור
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. על הכרטיס כותבים את שם המאכל ואת ה</span>
                        <ExamSelect
                          value={answers.q5_1 || ''}
                          onChange={(v) => updateAnswer('q5_1', v)}
                          options={['בכבוד', 'מנהג', 'מרכיבים', 'מקור']}
                        />
                        <span>שלו.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. על הכרטיס כותבים גם מה ה</span>
                        <ExamSelect
                          value={answers.q5_2 || ''}
                          onChange={(v) => updateAnswer('q5_2', v)}
                          options={['בכבוד', 'מנהג', 'מרכיבים', 'מקור']}
                        />
                        <span>של המאכל.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. בזמן ההצגה כדאי לספר על ה</span>
                        <ExamSelect
                          value={answers.q5_3 || ''}
                          onChange={(v) => updateAnswer('q5_3', v)}
                          options={['בכבוד', 'מנהג', 'מרכיבים', 'מקור']}
                        />
                        <span>במשפחה.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>4. חשוב להקשיב לחברים</span>
                        <ExamSelect
                          value={answers.q5_4 || ''}
                          onChange={(v) => updateAnswer('q5_4', v)}
                          options={['בכבוד', 'מנהג', 'מרכיבים', 'מקור']}
                        />
                        <span>.</span>
                      </div>
                    </div>
                    {renderGradeBox('q5')}
                  </div>
                  <ExamMcq
                    num={6}
                    pts={4}
                    prompt="איזו טענה נכונה על פי הקטע?"
                    options={[
                      'שוק המאכלים יתקיים ביום שישי.',
                      'כל תלמיד יביא מאכל מסורתי מהבית.',
                      'אסור לספר על המנהג של המשפחה.',
                      'הפגישה תהיה בחצר בשעה שמונה.',
                    ]}
                    value={answers.q6}
                    onChange={(v) => updateAnswer('q6', v)}
                    grade={renderGradeBox('q6')}
                  />
                  <ExamMcq
                    num={7}
                    pts={4}
                    prompt="מהי ההמלצה המרכזית בקטע?"
                    options={[
                      'להביא רק מאכלים מתוקים.',
                      'להציג את המאכל, לספר עליו ולהקשיב לחברים בכבוד.',
                      'לא לטעום מאכלים חדשים.',
                      'לקנות אוכל בשוק של העיר.',
                    ]}
                    value={answers.q7}
                    onChange={(v) => updateAnswer('q7', v)}
                    grade={renderGradeBox('q7')}
                  />
                </>
              )}
            </div>
          </div>
        )}

        {/* PART B */}
        {(activeTab === 'all' || activeTab === 'partB') && (
          <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-5 sm:p-7 space-y-6">
            <div>
              <h3 className="text-2xl font-extrabold text-[#4b2147] mb-1">
                חלק ב׳ – הבנת הנקרא וכשירויות לשון תקשורתיות (60 נקודות)
              </h3>
              <p className="text-[#6e5866] m-0">
                קראו את הטקסט וענו על כל השאלות שאחריו (שאלות 8–29).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-6 items-start">
              <article className="lg:sticky lg:top-[76px] bg-[#fffaf2] border-2 border-[#ecdcc8] rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#ecdcc8] pb-2.5">
                  <h4 className="text-2xl font-extrabold text-[#4b2147] m-0">{readingTitle}</h4>
                  <button
                    type="button"
                    onClick={() => void speakText(paragraphs.map((p) => p.text).join(' '), 'airy')}
                    className="min-h-[40px] px-3 py-1 rounded-full bg-[#f2a541] text-[#2a1526] text-[14px] font-bold cursor-pointer"
                  >
                    🔊 האזנה לטקסט
                  </button>
                </div>
                {paragraphs.map((p) => (
                  <div key={p.num} className="text-[16px] leading-[1.75]">
                    <div className="font-bold text-[#4b2147] text-[14px]">פסקה {p.num}</div>
                    <p className="m-0">{p.text}</p>
                  </div>
                ))}
              </article>

              {isTopic3 ? (
                <div className="space-y-4">
                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      8. בפסקה 1 מוזכרים דברים שיוזמה דורשת. כתבו שניים מהם.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={answers.q8_1 || ''}
                        onChange={(e) => updateAnswer('q8_1', e.target.value)}
                        placeholder="דבר ראשון (למשל: מחשבה)"
                        className="min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                      />
                      <input
                        value={answers.q8_2 || ''}
                        onChange={(e) => updateAnswer('q8_2', e.target.value)}
                        placeholder="דבר שני (למשל: אחריות)"
                        className="min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                      />
                    </div>
                    {renderGradeBox('q8')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      9. השלימו על פי פסקה 1.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[16px]">
                      <span>יוזמה לא חייבת להיות גדולה ו</span>
                      <input
                        value={answers.q9_1 || ''}
                        onChange={(e) => updateAnswer('q9_1', e.target.value)}
                        placeholder="מילה חסרה"
                        className="min-h-[40px] w-36 rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1"
                      />
                      <span>, אבל היא דורשת מחשבה,</span>
                      <input
                        value={answers.q9_2 || ''}
                        onChange={(e) => updateAnswer('q9_2', e.target.value)}
                        placeholder="מילה חסרה"
                        className="min-h-[40px] w-36 rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1"
                      />
                      <span>ועבודה משותפת.</span>
                    </div>
                    {renderGradeBox('q9')}
                  </div>

                  <ExamMcq
                    num={10}
                    pts={3}
                    prompt='מה משמעות הביטוי "לשנות את האווירה" בפסקה 1?'
                    options={[
                      'להחליף את המורים בבית הספר.',
                      'לגרום לאנשים להרגיש אחרת וטוב יותר במקום.',
                      'לצבוע מחדש את הקירות.',
                      'לבנות בית ספר חדש.',
                    ]}
                    value={answers.q10}
                    onChange={(v) => updateAnswer('q10', v)}
                    grade={renderGradeBox('q10')}
                  />

                  <ExamMcq
                    num={11}
                    pts={2}
                    prompt="על פי פסקאות 2 ו־3, מה הייתה התוצאה של הסקר שערכו רים ויוסף?"
                    options={[
                      'התלמידים ביקשו מגרש כדורגל חדש.',
                      'רוב התלמידים רצו פינה שקטה, ולכן רים ויוסף כתבו הצעה.',
                      'המנהל ביטל את ההפסקות.',
                      'התלמידים החליטו לא לשנות דבר.',
                    ]}
                    value={answers.q11}
                    onChange={(v) => updateAnswer('q11', v)}
                    grade={renderGradeBox('q11')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      12. על פי פסקה 3, מה רצו רים ויוסף לשים בפינה? סמנו את כל התשובות הנכונות.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <div className="space-y-2">
                      {['ספסלים', 'מחשבים', 'עציצים עם צמחים', 'מדף קטן של ספרים'].map(
                        (opt, idx) => (
                          <label
                            key={opt}
                            className="flex items-center gap-2.5 min-h-[40px] cursor-pointer text-[16px]"
                          >
                            <input
                              type="checkbox"
                              checked={(answers.q12 || []).includes(idx)}
                              onChange={() => toggleQ12(idx)}
                              className="w-5 h-5 accent-[#4b2147]"
                            />
                            <span>{opt}</span>
                          </label>
                        )
                      )}
                    </div>
                    {renderGradeBox('q12')}
                  </div>

                  <ExamMcq
                    num={13}
                    pts={2}
                    prompt="על פי פסקה 3, מדוע הכינו רים ויוסף תורנות?"
                    options={[
                      'כי המנהל שאל מי ישמור על הפינה.',
                      'כי המורים רצו לנקות לבד.',
                      'כי התלמידים לא אהבו את הפינה.',
                      'כי הספרייה הייתה סגורה.',
                    ]}
                    value={answers.q13}
                    onChange={(v) => updateAnswer('q13', v)}
                    grade={renderGradeBox('q13')}
                  />

                  <ExamMcq
                    num={14}
                    pts={3}
                    prompt="מה אפשר ללמוד מפסקה 5?"
                    options={[
                      'יוזמה מצליחה רק כשהמנהל עושה את כל העבודה.',
                      'כדי שיוזמה תצליח, צריך להקשיב, לתכנן ולקחת אחריות.',
                      'פינה שקטה מתאימה רק למורים.',
                      'אין טעם להתחיל יוזמה קטנה.',
                    ]}
                    value={answers.q14}
                    onChange={(v) => updateAnswer('q14', v)}
                    grade={renderGradeBox('q14')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      15. השלימו את התרשים על פי פסקה 4. היעזרו במחסן התשובות.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-2 text-[14px]">
                      <b>תשובות:</b> לוח תורנות ליד הדלת · משחקי כדור במקום הריק · הקשבה והצעת פתרון
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-[15px] bg-white rounded-xl overflow-hidden border border-[#ecdcc8]">
                        <thead>
                          <tr className="bg-[#4b2147] text-white">
                            <th className="p-2.5 text-right">מצב</th>
                            <th className="p-2.5 text-right">דרך תגובה או תוצאה</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">
                              (1){' '}
                              <ExamSelect
                                value={answers.q15_1 || ''}
                                onChange={(v) => updateAnswer('q15_1', v)}
                                options={[
                                  'לוח תורנות ליד הדלת',
                                  'משחקי כדור במקום הריק',
                                  'הקשבה והצעת פתרון',
                                ]}
                              />
                            </td>
                            <td className="p-2.5">התחיל ויכוח</td>
                          </tr>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">התורנים שכחו להשקות את הצמחים</td>
                            <td className="p-2.5">
                              (2){' '}
                              <ExamSelect
                                value={answers.q15_2 || ''}
                                onChange={(v) => updateAnswer('q15_2', v)}
                                options={[
                                  'לוח תורנות ליד הדלת',
                                  'משחקי כדור במקום הריק',
                                  'הקשבה והצעת פתרון',
                                ]}
                              />
                            </td>
                          </tr>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">
                              (3){' '}
                              <ExamSelect
                                value={answers.q15_3 || ''}
                                onChange={(v) => updateAnswer('q15_3', v)}
                                options={[
                                  'לוח תורנות ליד הדלת',
                                  'משחקי כדור במקום הריק',
                                  'הקשבה והצעת פתרון',
                                ]}
                              />
                            </td>
                            <td className="p-2.5">כל קבוצה קיבלה מקום מתאים</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    {renderGradeBox('q15')}
                  </div>

                  <ExamMcq
                    num={16}
                    pts={3}
                    prompt='נור אומרת: "אם אני רואה בעיה בבית הספר, אני מחכה שמישהו אחר יפתור אותה". מה אפשר ללמוד על הגישה שלה?'
                    options={[
                      'היא לוקחת אחריות ומתחילה יוזמה.',
                      'היא אינה לוקחת אחריות ומחכה לאחרים.',
                      'היא עורכת סקר בכיתה.',
                      'היא מחפשת פתרון שמתאים לכולם.',
                    ]}
                    value={answers.q16}
                    onChange={(v) => updateAnswer('q16', v)}
                    grade={renderGradeBox('q16')}
                  />

                  <ExamMcq
                    num={17}
                    pts={3}
                    prompt="איזו כותרת מתאימה ביותר לפסקה 3?"
                    options={[
                      'מרעיון להצעה ולתורנות',
                      'החצר הרועשת',
                      'ויכוח בהפסקה',
                      'ספרים חדשים בספרייה',
                    ]}
                    value={answers.q17}
                    onChange={(v) => updateAnswer('q17', v)}
                    grade={renderGradeBox('q17')}
                  />

                  <ExamMcq
                    num={18}
                    pts={3}
                    prompt='איזה משפט יכול להחליף את המשפט מפסקה 4: "הם הקשיבו לחברים והציעו פתרון"?'
                    options={[
                      'הם שמעו מה החברים רוצים והציעו דרך לפתור את הבעיה.',
                      'הם לא שמו לב למה שהחברים אמרו.',
                      'הם ביקשו מהמנהל להחליט במקומם.',
                      'הם הפסיקו את היוזמה.',
                    ]}
                    value={answers.q18}
                    onChange={(v) => updateAnswer('q18', v)}
                    grade={renderGradeBox('q18')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4 space-y-3">
                    <div className="font-bold">
                      19. סמנו נכון או לא נכון על פי הטקסט.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (4 נקודות – 2 נקודות לכל סעיף)
                      </span>
                    </div>
                    {[
                      {
                        field: 'q19_1' as const,
                        text: '1. רים ויוסף ערכו סקר לפני שכתבו את ההצעה.',
                      },
                      {
                        field: 'q19_2' as const,
                        text: '2. המנהל לא אישר את ההצעה של רים ויוסף.',
                      },
                    ].map((row) => (
                      <div
                        key={row.field}
                        className="flex flex-wrap justify-between items-center gap-2 bg-white border border-[#ecdcc8] rounded-xl px-3 py-2"
                      >
                        <span>{row.text}</span>
                        <div className="flex gap-2">
                          {(['נכון', 'לא נכון'] as const).map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => updateAnswer(row.field, choice)}
                              className={`min-h-[38px] px-3.5 rounded-xl border-2 text-[14px] font-bold cursor-pointer ${
                                answers[row.field] === choice
                                  ? 'bg-[#4b2147] border-[#4b2147] text-white'
                                  : 'bg-[#fffaf2] border-[#ecdcc8] text-[#2a1526]'
                              }`}
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    {renderGradeBox('q19')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4 space-y-3">
                    <div className="font-bold">
                      20. התבוננו בתמונה שלפניכם וענו על השאלה.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <QuietCornerIllustration />
                    <ExamMcq
                      num={20}
                      pts={3}
                      prompt="מה הקשר בין התמונה לבין הטקסט?"
                      options={[
                        'בשונה מן הטקסט, התמונה מראה תלמידים שמשחקים כדור.',
                        'בדומה לטקסט, התמונה מראה פינה שקטה עם ספסלים, צמחים וספרים, שהתלמידים יצרו.',
                        'התמונה מראה שהחצר רועשת מאוד.',
                        'אין קשר בין התמונה לבין הטקסט.',
                      ]}
                      value={answers.q20}
                      onChange={(v) => updateAnswer('q20', v)}
                      grade={renderGradeBox('q20')}
                      hideNumber
                    />
                  </div>

                  <ExamMcq
                    num={21}
                    pts={3}
                    prompt='בפסקה 3 כתוב: "הם הביאו את ההצעה למורה ולמנהל, וביקשו אישור". משמעות המילה אישור במשפט היא:'
                    options={['רשות או הסכמה לעשות משהו', 'עונש', 'מתנה', 'ויכוח']}
                    value={answers.q21}
                    onChange={(v) => updateAnswer('q21', v)}
                    grade={renderGradeBox('q21')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      22. בפסקה 3 כתוב: &quot;הם הביאו את ההצעה למורה ולמנהל&quot;. למי הכוונה
                      במילה הם?{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <input
                      value={answers.q22 || ''}
                      onChange={(e) => updateAnswer('q22', e.target.value)}
                      placeholder="כתבו את התשובה..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q22')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      23. בפסקה 1 כתוב: &quot;אבל היא דורשת מחשבה, אחריות ועבודה משותפת&quot;. למה
                      הכוונה במילה היא?{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <input
                      value={answers.q23 || ''}
                      onChange={(e) => updateAnswer('q23', e.target.value)}
                      placeholder="כתבו את התשובה..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q23')}
                  </div>

                  <ExamMcq
                    num={24}
                    pts={2}
                    prompt='סמנו את חלק הדיבר של המילה המודגשת במשפט "הם כתבו הצעה ברורה" (המילה: ברורה):'
                    options={['שם עצם.', 'שם מספר.', 'שם תואר.', 'שם פועל.']}
                    value={answers.q24}
                    onChange={(v) => updateAnswer('q24', v)}
                    grade={renderGradeBox('q24')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      25. השלימו את המשפטים באמצעות מילות הקישור שבמחסן.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-1.5 text-[15px]">
                      <b>מחסן מילים:</b> כי · גם · אבל
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. רים רצתה לשבת בשקט,</span>
                        <ExamSelect
                          value={answers.q25_1 || ''}
                          onChange={(v) => updateAnswer('q25_1', v)}
                          options={['כי', 'גם', 'אבל']}
                        />
                        <span>החצר הייתה רועשת.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. הצמחים לא קיבלו מים,</span>
                        <ExamSelect
                          value={answers.q25_2 || ''}
                          onChange={(v) => updateAnswer('q25_2', v)}
                          options={['כי', 'גם', 'אבל']}
                        />
                        <span>התורנים שכחו.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. רים הביאה עציצים, ויוסף</span>
                        <ExamSelect
                          value={answers.q25_3 || ''}
                          onChange={(v) => updateAnswer('q25_3', v)}
                          options={['כי', 'גם', 'אבל']}
                        />
                        <span>הביא ספרים.</span>
                      </div>
                    </div>
                    {renderGradeBox('q25')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      26. בחרו ממחסן המילים את המילה המתאימה מן השורש ש־מ־ר לכל משפט.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-1.5 text-[15px]">
                      <b>מחסן מילים:</b> לשמור · שומרים · שמירה
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. ה</span>
                        <ExamSelect
                          value={answers.q26_1 || ''}
                          onChange={(v) => updateAnswer('q26_1', v)}
                          options={['לשמור', 'שומרים', 'שמירה']}
                        />
                        <span>על הפינה היא חלק מהתורנות.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. בכל שבוע התלמידים</span>
                        <ExamSelect
                          value={answers.q26_2 || ''}
                          onChange={(v) => updateAnswer('q26_2', v)}
                          options={['לשמור', 'שומרים', 'שמירה']}
                        />
                        <span>על הסדר בפינה.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. חשוב</span>
                        <ExamSelect
                          value={answers.q26_3 || ''}
                          onChange={(v) => updateAnswer('q26_3', v)}
                          options={['לשמור', 'שומרים', 'שמירה']}
                        />
                        <span>על הצמחים ולהשקות אותם.</span>
                      </div>
                    </div>
                    {renderGradeBox('q26')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      27. השלימו את החסר בטבלה.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל השלמה)
                      </span>
                    </div>
                    <table className="w-full border-collapse bg-white rounded-xl overflow-hidden border border-[#ecdcc8] text-[16px]">
                      <thead>
                        <tr className="bg-[#4b2147] text-white">
                          <th className="p-2.5 text-right">יחיד</th>
                          <th className="p-2.5 text-right">רבים</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5 font-bold">יוזמה</td>
                          <td className="p-2.5">
                            <input
                              value={answers.q27_1 || ''}
                              onChange={(e) => updateAnswer('q27_1', e.target.value)}
                              placeholder="צורת הרבים"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                        </tr>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5">
                            <input
                              value={answers.q27_2 || ''}
                              onChange={(e) => updateAnswer('q27_2', e.target.value)}
                              placeholder="צורת היחיד"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                          <td className="p-2.5 font-bold">ספסלים</td>
                        </tr>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5 font-bold">צמח</td>
                          <td className="p-2.5">
                            <input
                              value={answers.q27_3 || ''}
                              onChange={(e) => updateAnswer('q27_3', e.target.value)}
                              placeholder="צורת הרבים"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    {renderGradeBox('q27')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      28. כתבו את צורת היחיד של הצירוף &quot;הצעות ברורות&quot;.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <input
                      value={answers.q28 || ''}
                      onChange={(e) => updateAnswer('q28', e.target.value)}
                      placeholder="כתבו את הצירוף ביחיד..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q28')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      29. בחרו את המילים המתאימות להשלמת הקטע.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (2 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[16px] leading-loose">
                      <span>הפינה השקטה</span>
                      <ExamSelect
                        value={answers.q29_1 || ''}
                        onChange={(v) => updateAnswer('q29_1', v)}
                        options={['יפה', 'יפים']}
                      />
                      <span>מאוד. התלמידים</span>
                      <ExamSelect
                        value={answers.q29_2 || ''}
                        onChange={(v) => updateAnswer('q29_2', v)}
                        options={['אוהבת', 'אוהבים']}
                      />
                      <span>לשבת בה ולקרוא ספרים.</span>
                    </div>
                    {renderGradeBox('q29')}
                  </div>
                </div>
              ) : isTopic2 ? (
                <div className="space-y-4">
                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      8. בפסקה 1 מוזכרים שני מעשים קטנים שיכולים לפתוח דלת לקשר נעים. כתבו אותם.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={answers.q8_1 || ''}
                        onChange={(e) => updateAnswer('q8_1', e.target.value)}
                        placeholder='מעשה ראשון (למשל: ברכת "בוקר טוב")'
                        className="min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                      />
                      <input
                        value={answers.q8_2 || ''}
                        onChange={(e) => updateAnswer('q8_2', e.target.value)}
                        placeholder="מעשה שני (למשל: חיוך)"
                        className="min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                      />
                    </div>
                    {renderGradeBox('q8')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      9. השלימו על פי פסקה 1.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[16px]">
                      <span>שכנות טובה אינה מחייבת</span>
                      <input
                        value={answers.q9_1 || ''}
                        onChange={(e) => updateAnswer('q9_1', e.target.value)}
                        placeholder="מילה מפסקה 1"
                        className="w-36 min-h-[40px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1"
                      />
                      <span>קרובה, אבל היא דורשת כבוד,</span>
                      <input
                        value={answers.q9_2 || ''}
                        onChange={(e) => updateAnswer('q9_2', e.target.value)}
                        placeholder="מילה מפסקה 1"
                        className="w-36 min-h-[40px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1"
                      />
                      <span>ותקשורת.</span>
                    </div>
                    {renderGradeBox('q9')}
                  </div>

                  <ExamMcq
                    num={10}
                    pts={3}
                    prompt='מה משמעות המשפט "לפתוח דלת לקשר נעים" בפסקה 1?'
                    options={[
                      'לפתוח את דלת הבניין בכל פעם ששכן מגיע.',
                      'להתחיל ליצור קשר חיובי ונעים עם אנשים בסביבה.',
                      'להזמין כל שכן לבקר בדירה.',
                      'להשאיר את דלת הבית פתוחה כדי להכיר אנשים.',
                    ]}
                    value={answers.q10}
                    onChange={(v) => updateAnswer('q10', v)}
                    grade={renderGradeBox('q10')}
                  />
                  <ExamMcq
                    num={11}
                    pts={2}
                    prompt="על פי פסקאות 2 ו־3, מהי אחת התוצאות האפשריות של היכרות ושיתוף פעולה בין שכנים?"
                    options={[
                      'הדיירים תלויים תמיד באדם אחד שיפתור את בעיותיהם.',
                      'הדיירים מפסיקים להשתמש בשטחים המשותפים.',
                      'אנשים מרגישים בטוחים יותר ויכולים לעזור זה לזה.',
                      'כל השכנים הופכים בהכרח לחברים קרובים.',
                    ]}
                    value={answers.q11}
                    onChange={(v) => updateAnswer('q11', v)}
                    grade={renderGradeBox('q11')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      12. על פי פסקה 2, למה יכולה לתרום היכרות בין שכנים? סמנו את <u>כל</u> התשובות
                      הנכונות.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        'תחושת ביטחון',
                        'קבלת חבילה עבור דייר שאינו בבית',
                        'ביטול כל המחלוקות בין הדיירים',
                        'קבלת עזרה במקרה חירום',
                      ].map((label, idx) => {
                        const checked = (answers.q12 || []).includes(idx);
                        return (
                          <label
                            key={label}
                            className={`flex items-center gap-2.5 min-h-[44px] rounded-xl border-2 px-3 py-2 cursor-pointer ${
                              checked
                                ? 'bg-[#fff7e8] border-[#f2a541] font-bold'
                                : 'bg-white border-[#ecdcc8]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleQ12(idx)}
                              className="w-5 h-5 accent-[#4b2147]"
                            />
                            <span>{label}</span>
                          </label>
                        );
                      })}
                    </div>
                    {renderGradeBox('q12')}
                  </div>

                  <ExamMcq
                    num={13}
                    pts={2}
                    prompt="על פי פסקה 3, כיצד הפך מעשה קטן לשיתוף פעולה קבוע?"
                    options={[
                      'בני הנוער הפסיקו לעזור לאחר המקרה הראשון.',
                      'הדייר המבוגר הקים לבדו ועד חדש.',
                      'הדיירים הצטרפו לעזרה והקימו קבוצת הודעות משותפת.',
                      'כל הדיירים עברו להתגורר בבניין אחר.',
                    ]}
                    value={answers.q13}
                    onChange={(v) => updateAnswer('q13', v)}
                    grade={renderGradeBox('q13')}
                  />
                  <ExamMcq
                    num={14}
                    pts={3}
                    prompt="מה אפשר ללמוד מפסקה 5?"
                    options={[
                      'שכנות טובה אפשרית רק כשכל הדיירים חברים קרובים.',
                      'אדם אחד אינו מסוגל להשפיע על האווירה בבניין.',
                      'יש להימנע מכל מחלוקת כדי לשמור על יחסים טובים.',
                      'מעשים קטנים והתנהגות מכבדת יכולים לבנות קהילה נעימה.',
                    ]}
                    value={answers.q14}
                    onChange={(v) => updateAnswer('q14', v)}
                    grade={renderGradeBox('q14')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      15. השלימו את התרשים על פי פסקה 4. היעזרו במחסן התשובות.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-2 text-[14px]">
                      <b>מחסן תשובות:</b> מוזיקה חזקה · שיחה רגועה · עלולה להחמיר את הבעיה
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse bg-white rounded-lg overflow-hidden text-[15px]">
                        <thead>
                          <tr className="bg-[#4b2147] text-white">
                            <th className="py-2 px-3 text-right">מצב</th>
                            <th className="py-2 px-3 text-right">דרך תגובה או תוצאה</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">
                              <ExamSelect
                                value={answers.q15_1 || ''}
                                onChange={(v) => updateAnswer('q15_1', v)}
                                options={['מוזיקה חזקה', 'שיחה רגועה', 'עלולה להחמיר את הבעיה']}
                              />
                            </td>
                            <td className="p-2.5">עלול ליצור מחלוקת בין דיירים</td>
                          </tr>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">שליחת הודעה בלי לבדוק מה קרה</td>
                            <td className="p-2.5">
                              <ExamSelect
                                value={answers.q15_2 || ''}
                                onChange={(v) => updateAnswer('q15_2', v)}
                                options={['מוזיקה חזקה', 'שיחה רגועה', 'עלולה להחמיר את הבעיה']}
                              />
                            </td>
                          </tr>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">
                              <ExamSelect
                                value={answers.q15_3 || ''}
                                onChange={(v) => updateAnswer('q15_3', v)}
                                options={['מוזיקה חזקה', 'שיחה רגועה', 'עלולה להחמיר את הבעיה']}
                              />
                            </td>
                            <td className="p-2.5">מאפשרת לכל צד להסביר את עצמו</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    {renderGradeBox('q15')}
                  </div>

                  <ExamMcq
                    num={16}
                    pts={3}
                    prompt='נור אומרת: "אם שכן מרעיש, אני שולחת מיד הודעה כועסת בקבוצה של הבניין". מה אפשר ללמוד על הגישה שלה?'
                    options={[
                      'היא מעדיפה לבדוק תחילה מה קרה ולשוחח בשקט.',
                      'היא פועלת במהירות בלי לברר את המצב ובלי לנסות שיחה רגועה.',
                      'היא נמנעת לחלוטין מקשר עם השכנים.',
                      'היא מחפשת פתרון שמתאים לכל הצדדים.',
                    ]}
                    value={answers.q16}
                    onChange={(v) => updateAnswer('q16', v)}
                    grade={renderGradeBox('q16')}
                  />
                  <ExamMcq
                    num={17}
                    pts={3}
                    prompt="איזו כותרת מתאימה ביותר לפסקה 3?"
                    options={[
                      'ממעשה קטן לשיתוף פעולה',
                      'סכנות בחדר המדרגות',
                      'שכנים שאינם מכירים זה את זה',
                      'למה אנשים עוברים דירה?',
                    ]}
                    value={answers.q17}
                    onChange={(v) => updateAnswer('q17', v)}
                    grade={renderGradeBox('q17')}
                  />
                  <ExamMcq
                    num={18}
                    pts={3}
                    prompt='איזה משפט יכול להחליף את המשפט מפסקה 4: "שיחה רגועה מאפשרת לכל צד להסביר את עצמו"?'
                    options={[
                      'כדאי לאפשר לכל אדם להציג את עמדתו בדרך מכבדת.',
                      'עדיף שאחד הצדדים יחליט בשביל כולם.',
                      'אין טעם לדבר כאשר נוצרת מחלוקת.',
                      'חשוב לשלוח הודעה כועסת לפני שמבררים מה קרה.',
                    ]}
                    value={answers.q18}
                    onChange={(v) => updateAnswer('q18', v)}
                    grade={renderGradeBox('q18')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      19. סמנו נכון או לא נכון על פי הטקסט.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (4 נקודות – 2 נקודות לכל סעיף)
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2 bg-white border border-[#ecdcc8] rounded-xl p-3">
                        <span>
                          1. בבניינים שבהם השכנים מכירים זה את זה, אנשים עשויים להרגיש בטוחים יותר.
                        </span>
                        <div className="flex gap-2">
                          {['נכון', 'לא נכון'].map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => updateAnswer('q19_1', choice)}
                              className={`min-h-[40px] px-3.5 py-1 rounded-full border-2 font-bold cursor-pointer ${
                                answers.q19_1 === choice
                                  ? 'bg-[#4b2147] border-[#4b2147] text-white'
                                  : 'bg-white border-[#ecdcc8] text-[#2a1526]'
                              }`}
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-between items-center gap-2 bg-white border border-[#ecdcc8] rounded-xl p-3">
                        <span>2. כדי לקיים שכנות טובה, כל הדיירים חייבים להיות חברים קרובים.</span>
                        <div className="flex gap-2">
                          {['נכון', 'לא נכון'].map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => updateAnswer('q19_2', choice)}
                              className={`min-h-[40px] px-3.5 py-1 rounded-full border-2 font-bold cursor-pointer ${
                                answers.q19_2 === choice
                                  ? 'bg-[#4b2147] border-[#4b2147] text-white'
                                  : 'bg-white border-[#ecdcc8] text-[#2a1526]'
                              }`}
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    {renderGradeBox('q19')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4 space-y-3">
                    <div className="font-bold">
                      20. התבוננו בתמונה שלפניכם וענו על השאלה.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <CourtyardCooperationIllustration />
                    <ExamMcq
                      num={20}
                      pts={3}
                      hideNumber
                      prompt="מה הקשר בין התמונה לבין הטקסט?"
                      options={[
                        'בשונה מן הטקסט, התמונה מראה שרק ילדים אחראים לבניין.',
                        'בדומה לטקסט, התמונה מראה ששיתוף פעולה בין שכנים משפר את הסביבה המשותפת.',
                        'התמונה מראה ששכנים אינם צריכים לדבר זה עם זה.',
                        'אין קשר בין התמונה לבין הטקסט.',
                      ]}
                      value={answers.q20}
                      onChange={(v) => updateAnswer('q20', v)}
                      grade={renderGradeBox('q20')}
                    />
                  </div>

                  <ExamMcq
                    num={21}
                    pts={3}
                    prompt='בפסקה 5 כתוב: "ומחווה קטנה עשויה להפוך מקום מגורים לקהילה נעימה ובטוחה". משמעות המילה מחווה במשפט היא:'
                    options={[
                      'מעשה שמביע רצון טוב',
                      'ויכוח ממושך',
                      'חוק של הבניין',
                      'מקום ציבורי',
                    ]}
                    value={answers.q21}
                    onChange={(v) => updateAnswer('q21', v)}
                    grade={renderGradeBox('q21')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      22. בפסקה 3 כתוב: &quot;בקבוצה <u>הם</u> פרסמו בקשות לעזרה&quot;. למי הכוונה
                      במילה הם?{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <input
                      value={answers.q22 || ''}
                      onChange={(e) => updateAnswer('q22', e.target.value)}
                      placeholder="כתבו את התשובה כאן..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q22')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      23. בפסקה 1 כתוב: &quot;אבל <u>היא</u> דורשת כבוד, התחשבות ותקשורת&quot;. למה
                      הכוונה במילה היא?{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <input
                      value={answers.q23 || ''}
                      onChange={(e) => updateAnswer('q23', e.target.value)}
                      placeholder="כתבו את התשובה כאן..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q23')}
                  </div>

                  <ExamMcq
                    num={24}
                    pts={2}
                    prompt='סמנו את חלק הדיבר של המילה "שיחה" במשפט: "הדיירים קיימו שיחה רגועה"'
                    options={['שם עצם.', 'שם מספר.', 'שם תואר.', 'שם פועל.']}
                    value={answers.q24}
                    onChange={(v) => updateAnswer('q24', v)}
                    grade={renderGradeBox('q24')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      25. השלימו את המשפטים באמצעות מילות הקישור שבמחסן.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-2 text-[14px]">
                      <b>מחסן מילים:</b> אבל · גם · כי
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. השכנים ארגנו פעילות ניקיון, וילדי הבניין הצטרפו</span>
                        <ExamSelect
                          value={answers.q25_1 || ''}
                          onChange={(v) => updateAnswer('q25_1', v)}
                          options={['אבל', 'גם', 'כי']}
                        />
                        <span>.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. כדאי לדבר בשקט,</span>
                        <ExamSelect
                          value={answers.q25_2 || ''}
                          onChange={(v) => updateAnswer('q25_2', v)}
                          options={['אבל', 'גם', 'כי']}
                        />
                        <span>שיחה רגועה יכולה למנוע ויכוח.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. לפעמים יש מחלוקות בין שכנים,</span>
                        <ExamSelect
                          value={answers.q25_3 || ''}
                          onChange={(v) => updateAnswer('q25_3', v)}
                          options={['אבל', 'גם', 'כי']}
                        />
                        <span>אפשר לפתור אותן בכבוד.</span>
                      </div>
                    </div>
                    {renderGradeBox('q25')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      26. בחרו ממחסן המילים את המילה המתאימה מן השורש ע־ז־ר לכל משפט.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-2 text-[14px]">
                      <b>מחסן מילים:</b> עזרה · לעזור · עוזרת
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. ה</span>
                        <ExamSelect
                          value={answers.q26_1 || ''}
                          onChange={(v) => updateAnswer('q26_1', v)}
                          options={['עזרה', 'לעזור', 'עוזרת']}
                        />
                        <span>של השכנים לדייר המבוגר ריגשה אותו.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. כדאי</span>
                        <ExamSelect
                          value={answers.q26_2 || ''}
                          onChange={(v) => updateAnswer('q26_2', v)}
                          options={['עזרה', 'לעזור', 'עוזרת']}
                        />
                        <span>לשכן כאשר הוא נושא שקיות כבדות.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. התלמידה תמיד</span>
                        <ExamSelect
                          value={answers.q26_3 || ''}
                          onChange={(v) => updateAnswer('q26_3', v)}
                          options={['עזרה', 'לעזור', 'עוזרת']}
                        />
                        <span>לשכנה שלה לסדר את החצר.</span>
                      </div>
                    </div>
                    {renderGradeBox('q26')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      27. השלימו את החסר בטבלה.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל השלמה)
                      </span>
                    </div>
                    <table className="w-full border-collapse bg-white rounded-lg overflow-hidden text-[15px]">
                      <thead>
                        <tr className="bg-[#4b2147] text-white">
                          <th className="py-2 px-3 text-right">יחיד</th>
                          <th className="py-2 px-3 text-right">רבים</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5 font-bold">שכן</td>
                          <td className="p-2.5">
                            <input
                              value={answers.q27_1 || ''}
                              onChange={(e) => updateAnswer('q27_1', e.target.value)}
                              placeholder="צורת הרבים"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                        </tr>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5">
                            <input
                              value={answers.q27_2 || ''}
                              onChange={(e) => updateAnswer('q27_2', e.target.value)}
                              placeholder="צורת היחיד"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                          <td className="p-2.5 font-bold">דיירים</td>
                        </tr>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5 font-bold">חצר</td>
                          <td className="p-2.5">
                            <input
                              value={answers.q27_3 || ''}
                              onChange={(e) => updateAnswer('q27_3', e.target.value)}
                              placeholder="צורת הרבים"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    {renderGradeBox('q27')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      28. כתבו את צורת היחיד של הצירוף &quot;שכנים טובים&quot;.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <input
                      value={answers.q28 || ''}
                      onChange={(e) => updateAnswer('q28', e.target.value)}
                      placeholder="כתבו את הצירוף ביחיד..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q28')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      29. בחרו את המילים המתאימות להשלמת הקטע.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (2 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[16px] leading-loose">
                      <span>קבוצת השכנים</span>
                      <ExamSelect
                        value={answers.q29_1 || ''}
                        onChange={(v) => updateAnswer('q29_1', v)}
                        options={['עוזר', 'עוזרת']}
                      />
                      <span>לשמור על הסביבה המשותפת. היא</span>
                      <ExamSelect
                        value={answers.q29_2 || ''}
                        onChange={(v) => updateAnswer('q29_2', v)}
                        options={['יכולה', 'יכול']}
                      />
                      <span>גם להעביר הודעות חשובות לכל הדיירים.</span>
                    </div>
                    {renderGradeBox('q29')}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      8. בפסקה 1 מוזכרים זמנים שבהם אוכלים מאכלים מיוחדים. כתבו שניים מהם.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={answers.q8_1 || ''}
                        onChange={(e) => updateAnswer('q8_1', e.target.value)}
                        placeholder="זמן ראשון (למשל: חגים)"
                        className="min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                      />
                      <input
                        value={answers.q8_2 || ''}
                        onChange={(e) => updateAnswer('q8_2', e.target.value)}
                        placeholder="זמן שני (למשל: שבתות)"
                        className="min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                      />
                    </div>
                    {renderGradeBox('q8')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      9. השלימו על פי פסקה 1.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[16px]">
                      <span>המאכל המסורתי מזכיר לנו את ה</span>
                      <input
                        value={answers.q9_1 || ''}
                        onChange={(e) => updateAnswer('q9_1', e.target.value)}
                        placeholder="מילה מפסקה 1"
                        className="w-36 min-h-[40px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1"
                      />
                      <span>, את הבית ואת ה</span>
                      <input
                        value={answers.q9_2 || ''}
                        onChange={(e) => updateAnswer('q9_2', e.target.value)}
                        placeholder="מילה מפסקה 1"
                        className="w-36 min-h-[40px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1"
                      />
                      <span>שממנו באנו.</span>
                    </div>
                    {renderGradeBox('q9')}
                  </div>

                  <ExamMcq
                    num={10}
                    pts={3}
                    prompt='מה משמעות הביטוי "עובר מדור לדור" בפסקה 1?'
                    options={[
                      'עובר מבית לבית בשכונה.',
                      'ההורים והסבים מלמדים אותו את הילדים, וכך הוא נשמר שנים רבות.',
                      'מוכרים אותו בחנות.',
                      'מכינים אותו רק פעם אחת.',
                    ]}
                    value={answers.q10}
                    onChange={(v) => updateAnswer('q10', v)}
                    grade={renderGradeBox('q10')}
                  />
                  <ExamMcq
                    num={11}
                    pts={2}
                    prompt="על פי פסקאות 2 ו־3, איך לומדים ילדים על מאכלים מסורתיים?"
                    options={[
                      'רק מתוך ספרי בישול.',
                      'הם עומדים ליד ההורים במטבח, וגם שומעים סיפורים מחברים בכיתה.',
                      'רק מתוכניות טלוויזיה.',
                      'הם אינם לומדים על מאכלים.',
                    ]}
                    value={answers.q11}
                    onChange={(v) => updateAnswer('q11', v)}
                    grade={renderGradeBox('q11')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      12. על פי פסקה 2, מה עושים הילדים כשהם עומדים ליד ההורים במטבח? סמנו את{' '}
                      <u>כל</u> התשובות הנכונות.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {['מסתכלים', 'כותבים את המתכון על דף', 'טועמים', 'עוזרים'].map(
                        (label, idx) => {
                          const checked = (answers.q12 || []).includes(idx);
                          return (
                            <label
                              key={label}
                              className={`flex items-center gap-2.5 min-h-[44px] rounded-xl border-2 px-3 py-2 cursor-pointer ${
                                checked
                                  ? 'bg-[#fff7e8] border-[#f2a541] font-bold'
                                  : 'bg-white border-[#ecdcc8]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleQ12(idx)}
                                className="w-5 h-5 accent-[#4b2147]"
                              />
                              <span>{label}</span>
                            </label>
                          );
                        }
                      )}
                    </div>
                    {renderGradeBox('q12')}
                  </div>

                  <ExamMcq
                    num={13}
                    pts={2}
                    prompt="על פי פסקה 3, מה סיפר סמיר על הפלאפל?"
                    options={[
                      'שסבתא שלו מכינה אותו בחגים.',
                      'שאבא שלו מכין אותו בכל שבת בבוקר.',
                      'שהוא קנה אותו בשוק.',
                      'שהוא לא אוהב פלאפל.',
                    ]}
                    value={answers.q13}
                    onChange={(v) => updateAnswer('q13', v)}
                    grade={renderGradeBox('q13')}
                  />
                  <ExamMcq
                    num={14}
                    pts={3}
                    prompt="מה אפשר ללמוד מפסקה 5?"
                    options={[
                      'כל תלמיד צריך לאכול רק את המאכל שלו.',
                      'כשמשתפים במאכלים ומקשיבים לסיפורים, מכירים זה את זה טוב יותר.',
                      'קשה מאוד לכתוב חוברת מתכונים.',
                      'מאכלים מסורתיים אינם חשובים היום.',
                    ]}
                    value={answers.q14}
                    onChange={(v) => updateAnswer('q14', v)}
                    grade={renderGradeBox('q14')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      15. השלימו את התרשים על פי פסקה 4. היעזרו במחסן התשובות.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-2 text-[14px]">
                      <b>מחסן תשובות:</b> התלמיד התנצל · שיחה בכבוד ובהקשבה · הערה לא מכבדת על הריח
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse bg-white rounded-lg overflow-hidden text-[15px]">
                        <thead>
                          <tr className="bg-[#4b2147] text-white">
                            <th className="py-2 px-3 text-right">מצב</th>
                            <th className="py-2 px-3 text-right">דרך תגובה או תוצאה</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">
                              <ExamSelect
                                value={answers.q15_1 || ''}
                                onChange={(v) => updateAnswer('q15_1', v)}
                                options={[
                                  'הערה לא מכבדת על הריח',
                                  'התלמיד התנצל',
                                  'שיחה בכבוד ובהקשבה',
                                ]}
                              />
                            </td>
                            <td className="p-2.5">לינא נפגעה, והייתה שתיקה בכיתה</td>
                          </tr>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">המורה הסבירה שחשוב לדבר בכבוד</td>
                            <td className="p-2.5">
                              <ExamSelect
                                value={answers.q15_2 || ''}
                                onChange={(v) => updateAnswer('q15_2', v)}
                                options={[
                                  'הערה לא מכבדת על הריח',
                                  'התלמיד התנצל',
                                  'שיחה בכבוד ובהקשבה',
                                ]}
                              />
                            </td>
                          </tr>
                          <tr className="border-t border-[#ecdcc8]">
                            <td className="p-2.5">
                              <ExamSelect
                                value={answers.q15_3 || ''}
                                onChange={(v) => updateAnswer('q15_3', v)}
                                options={[
                                  'הערה לא מכבדת על הריח',
                                  'התלמיד התנצל',
                                  'שיחה בכבוד ובהקשבה',
                                ]}
                              />
                            </td>
                            <td className="p-2.5">האווירה בכיתה הייתה נעימה יותר</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    {renderGradeBox('q15')}
                  </div>

                  <ExamMcq
                    num={16}
                    pts={3}
                    prompt='רמי אומר: "אם אני לא מכיר מאכל, אני לא טועם אותו, ואני אומר לכולם שהוא לא טעים". מה אפשר ללמוד על הגישה שלו?'
                    options={[
                      'הוא סקרן ופתוח למאכלים חדשים.',
                      'הוא אינו פתוח לדברים חדשים ואינו מתחשב ברגשות של אחרים.',
                      'הוא מקשיב לחברים בכבוד.',
                      'הוא אוהב לבשל מאכלים מסורתיים.',
                    ]}
                    value={answers.q16}
                    onChange={(v) => updateAnswer('q16', v)}
                    grade={renderGradeBox('q16')}
                  />
                  <ExamMcq
                    num={17}
                    pts={3}
                    prompt="איזו כותרת מתאימה ביותר לפסקה 3?"
                    options={[
                      'שוק המאכלים בכיתה',
                      'איך מכינים מקלובה?',
                      'ויכוח על ריח',
                      'המטבח של סבתא',
                    ]}
                    value={answers.q17}
                    onChange={(v) => updateAnswer('q17', v)}
                    grade={renderGradeBox('q17')}
                  />
                  <ExamMcq
                    num={18}
                    pts={3}
                    prompt='איזה משפט יכול להחליף את המשפט מפסקה 4: "לכל אחד יש טעם אחר, אבל חשוב לדבר בכבוד"?'
                    options={[
                      'מותר לא לאהוב מאכל, אבל צריך להביע את הדעה בצורה מנומסת.',
                      'כולם חייבים לאהוב את כל המאכלים.',
                      'אין טעם לדבר על אוכל בכיתה.',
                      'צריך לומר בקול מה לא טעים.',
                    ]}
                    value={answers.q18}
                    onChange={(v) => updateAnswer('q18', v)}
                    grade={renderGradeBox('q18')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      19. סמנו נכון או לא נכון על פי הטקסט.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (4 נקודות – 2 נקודות לכל סעיף)
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2 bg-white border border-[#ecdcc8] rounded-xl p-3">
                        <span>1. בכל המשפחות המתכון כתוב על דף.</span>
                        <div className="flex gap-2">
                          {['נכון', 'לא נכון'].map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => updateAnswer('q19_1', choice)}
                              className={`min-h-[40px] px-3.5 py-1 rounded-full border-2 font-bold cursor-pointer ${
                                answers.q19_1 === choice
                                  ? 'bg-[#4b2147] border-[#4b2147] text-white'
                                  : 'bg-white border-[#ecdcc8] text-[#2a1526]'
                              }`}
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-between items-center gap-2 bg-white border border-[#ecdcc8] rounded-xl p-3">
                        <span>2. בסוף הפעילות התלמידים הכינו חוברת מתכונים של הכיתה.</span>
                        <div className="flex gap-2">
                          {['נכון', 'לא נכון'].map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => updateAnswer('q19_2', choice)}
                              className={`min-h-[40px] px-3.5 py-1 rounded-full border-2 font-bold cursor-pointer ${
                                answers.q19_2 === choice
                                  ? 'bg-[#4b2147] border-[#4b2147] text-white'
                                  : 'bg-white border-[#ecdcc8] text-[#2a1526]'
                              }`}
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    {renderGradeBox('q19')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4 space-y-3">
                    <div className="font-bold">
                      20. התבוננו בתמונה שלפניכם וענו על השאלה.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <FoodMarketIllustration />
                    <ExamMcq
                      num={20}
                      pts={3}
                      hideNumber
                      prompt="מה הקשר בין התמונה לבין הטקסט?"
                      options={[
                        'בשונה מן הטקסט, התמונה מראה מסעדה ברחוב.',
                        'בדומה לטקסט, התמונה מראה תלמידים שמציגים מאכלים מהבית ומשתפים זה את זה.',
                        'התמונה מראה שהתלמידים לא אוהבים אוכל.',
                        'אין קשר בין התמונה לבין הטקסט.',
                      ]}
                      value={answers.q20}
                      onChange={(v) => updateAnswer('q20', v)}
                      grade={renderGradeBox('q20')}
                    />
                  </div>

                  <ExamMcq
                    num={21}
                    pts={3}
                    prompt='בפסקה 5 כתוב: "סיפור קצר על החוויה המשפחתית שקשורה אליו". משמעות המילה חוויה במשפט היא:'
                    options={[
                      'אירוע משמעותי שעברנו ואנחנו זוכרים',
                      'רשימת מרכיבים',
                      'כלי מטבח',
                      'חנות של אוכל',
                    ]}
                    value={answers.q21}
                    onChange={(v) => updateAnswer('q21', v)}
                    grade={renderGradeBox('q21')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      22. בפסקה 3 כתוב: &quot;וסיפרה שבמשפחה <u>שלה</u> הופכים את הסיר הגדול על
                      מגש&quot;. למי הכוונה במילה שלה?{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <input
                      value={answers.q22 || ''}
                      onChange={(e) => updateAnswer('q22', e.target.value)}
                      placeholder="כתבו את התשובה כאן..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q22')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      23. בפסקה 1 כתוב: &quot;<u>הוא</u> מזכיר לנו את המשפחה, את הבית ואת המקום
                      שממנו באנו&quot;. למה הכוונה במילה הוא?{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(3 נקודות)</span>
                    </div>
                    <input
                      value={answers.q23 || ''}
                      onChange={(e) => updateAnswer('q23', e.target.value)}
                      placeholder="כתבו את התשובה כאן..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q23')}
                  </div>

                  <ExamMcq
                    num={24}
                    pts={2}
                    prompt='סמנו את חלק הדיבר של המילה המודגשת במשפט: "הם לומדים לא רק לבשל"'
                    options={['שם עצם.', 'שם מספר.', 'שם תואר.', 'שם פועל.']}
                    value={answers.q24}
                    onChange={(v) => updateAnswer('q24', v)}
                    grade={renderGradeBox('q24')}
                  />

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      25. השלימו את המשפטים באמצעות מילות הקישור שבמחסן.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-2 text-[14px]">
                      <b>מחסן מילים:</b> אבל · גם · כי
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. סמיר הביא פלאפל, ולינא</span>
                        <ExamSelect
                          value={answers.q25_1 || ''}
                          onChange={(v) => updateAnswer('q25_1', v)}
                          options={['אבל', 'גם', 'כי']}
                        />
                        <span>הביאה מאכל מהבית.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. התלמיד לא אהב את הריח,</span>
                        <ExamSelect
                          value={answers.q25_2 || ''}
                          onChange={(v) => updateAnswer('q25_2', v)}
                          options={['אבל', 'גם', 'כי']}
                        />
                        <span>הוא התנצל ושאל שאלות.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. המתכון אינו כתוב,</span>
                        <ExamSelect
                          value={answers.q25_3 || ''}
                          onChange={(v) => updateAnswer('q25_3', v)}
                          options={['אבל', 'גם', 'כי']}
                        />
                        <span>סבתא למדה אותו מאמא שלה.</span>
                      </div>
                    </div>
                    {renderGradeBox('q25')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      26. בחרו ממחסן המילים את המילה המתאימה מן השורש ב־ש־ל לכל משפט.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="mb-3 rounded-lg border border-dashed border-[#4b2147] bg-white px-3 py-2 text-[14px]">
                      <b>מחסן מילים:</b> לבשל · בישול · מבשלת
                    </div>
                    <div className="space-y-2.5 text-[16px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>1. ה</span>
                        <ExamSelect
                          value={answers.q26_1 || ''}
                          onChange={(v) => updateAnswer('q26_1', v)}
                          options={['לבשל', 'בישול', 'מבשלת']}
                        />
                        <span>עם סבתא הוא חוויה מיוחדת.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>2. אמא</span>
                        <ExamSelect
                          value={answers.q26_2 || ''}
                          onChange={(v) => updateAnswer('q26_2', v)}
                          options={['לבשל', 'בישול', 'מבשלת']}
                        />
                        <span>מקלובה בכל יום שישי.</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span>3. לינא רוצה ללמוד</span>
                        <ExamSelect
                          value={answers.q26_3 || ''}
                          onChange={(v) => updateAnswer('q26_3', v)}
                          options={['לבשל', 'בישול', 'מבשלת']}
                        />
                        <span>כמו סבתא.</span>
                      </div>
                    </div>
                    {renderGradeBox('q26')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      27. השלימו את החסר בטבלה.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (3 נקודות – נקודה לכל השלמה)
                      </span>
                    </div>
                    <table className="w-full border-collapse bg-white rounded-lg overflow-hidden text-[15px]">
                      <thead>
                        <tr className="bg-[#4b2147] text-white">
                          <th className="py-2 px-3 text-right">יחיד</th>
                          <th className="py-2 px-3 text-right">רבים</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5 font-bold">מאכל</td>
                          <td className="p-2.5">
                            <input
                              value={answers.q27_1 || ''}
                              onChange={(e) => updateAnswer('q27_1', e.target.value)}
                              placeholder="צורת הרבים"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                        </tr>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5">
                            <input
                              value={answers.q27_2 || ''}
                              onChange={(e) => updateAnswer('q27_2', e.target.value)}
                              placeholder="צורת היחיד"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                          <td className="p-2.5 font-bold">מתכונים</td>
                        </tr>
                        <tr className="border-t border-[#ecdcc8]">
                          <td className="p-2.5 font-bold">משפחה</td>
                          <td className="p-2.5">
                            <input
                              value={answers.q27_3 || ''}
                              onChange={(e) => updateAnswer('q27_3', e.target.value)}
                              placeholder="צורת הרבים"
                              className="w-full min-h-[40px] rounded-xl border-2 border-[#ecdcc8] px-3 py-1"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    {renderGradeBox('q27')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      28. כתבו את צורת היחיד של הצירוף &quot;מאכלים מסורתיים&quot;.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">(2 נקודות)</span>
                    </div>
                    <input
                      value={answers.q28 || ''}
                      onChange={(e) => updateAnswer('q28', e.target.value)}
                      placeholder="כתבו את הצירוף ביחיד..."
                      className="w-full min-h-[44px] rounded-xl border-2 border-[#ecdcc8] bg-white px-3 py-1.5"
                    />
                    {renderGradeBox('q28')}
                  </div>

                  <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
                    <div className="font-bold mb-2">
                      29. בחרו את המילים המתאימות להשלמת הקטע.{' '}
                      <span className="text-[14px] font-normal text-[#6e5866]">
                        (2 נקודות – נקודה לכל סעיף)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[16px] leading-loose">
                      <span>המקלובה של סבתא</span>
                      <ExamSelect
                        value={answers.q29_1 || ''}
                        onChange={(v) => updateAnswer('q29_1', v)}
                        options={['טעים', 'טעימה']}
                      />
                      <span>מאוד. כל בני המשפחה</span>
                      <ExamSelect
                        value={answers.q29_2 || ''}
                        onChange={(v) => updateAnswer('q29_2', v)}
                        options={['אוהב', 'אוהבים']}
                      />
                      <span>אותה.</span>
                    </div>
                    {renderGradeBox('q29')}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PART C */}
        {(activeTab === 'all' || activeTab === 'partC') && (
          <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-5 sm:p-7 space-y-4">
            <div>
              <h3 className="text-2xl font-extrabold text-[#4b2147] mb-1">
                חלק ג׳ – הבעה בכתב (20 נקודות)
              </h3>
              <div className="font-bold text-lg">
                30. כתיבת מכתב אישי לחבר/ה{' '}
                <span className="text-[14px] font-normal text-[#6e5866]">(20 נקודות)</span>
              </div>
              <p className="text-[#2a1526] mt-1 mb-2">
                {isTopic3
                  ? 'כתבו מכתב לחבר או לחברה בהיקף של 6–8 שורות. במכתב ספרו על יוזמה קטנה שהייתם רוצים להתחיל בבית הספר שלכם, והסבירו למה היא חשובה.'
                  : isTopic2
                    ? 'כתבו מכתב לחבר או לחברה שלכם בהיקף של 6–8 שורות. במכתב ספרו על יחסי השכנות בבניין או ברחוב שלכם, והסבירו מה חשוב לעשות כדי לשמור על שכנות טובה.'
                    : 'כתבו מכתב לחבר או לחברה בהיקף של 6–8 שורות. במכתב ספרו על מאכל מסורתי שאוכלים במשפחה שלכם, והסבירו מה המשמעות שלו בשבילכם.'}
              </p>
            </div>

            <div className="bg-[#fffaf2] border border-[#ecdcc8] rounded-xl p-4">
              <b className="block mb-2 text-[#4b2147]">
                תוכלו להיעזר בשאלות המנחות (סמנו V ליד מה שכללתם במכתב):
              </b>
              <div className="space-y-1.5">
                {writingPrompts.map((prompt, idx) => (
                  <label
                    key={prompt}
                    className="flex items-center gap-2.5 min-h-[38px] cursor-pointer text-[15px]"
                  >
                    <input
                      type="checkbox"
                      checked={!!answers.q30_checks?.[idx]}
                      onChange={() => toggleQ30Check(idx)}
                      className="w-5 h-5 accent-[#4b2147]"
                    />
                    <span>{prompt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <textarea
                rows={8}
                value={answers.q30_text || ''}
                onChange={(e) => updateAnswer('q30_text', e.target.value)}
                placeholder={
                  isTopic3
                    ? 'שלום ... , רציתי לספר לך על יוזמה קטנה שהייתי רוצה להתחיל בבית הספר שלנו...'
                    : isTopic2
                      ? 'שלום ... , רציתי לספר לך על יחסי השכנות בבניין שלנו...'
                      : 'שלום ... , רציתי לספר לך על מאכל מסורתי מיוחד במשפחה שלנו...'
                }
                aria-label="כתיבת מכתב אישי לחבר או לחברה"
                className="w-full rounded-xl border-2 border-[#ecdcc8] bg-white p-4 text-[16px] leading-relaxed"
              />
              <div className="flex justify-between text-[13px] text-[#6e5866] mt-1.5 tabular-nums">
                <span>מספר מילים: {wordCount} (מומלץ כ־40–70 מילים / 6–8 שורות)</span>
                <span>המכתב נשמר אוטומטית בדפדפן</span>
              </div>
              {renderGradeBox('q30')}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleGrade}
            className="min-h-[52px] px-8 py-3 rounded-[16px] bg-[#4b2147] text-white text-lg font-extrabold cursor-pointer hover:opacity-95 shadow-md"
          >
            ✔ בדיקת המבחן וחישוב ציון
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[52px] px-6 py-3 rounded-[16px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold cursor-pointer"
          >
            🔄 איפוס תשובות
          </button>
        </div>
      </div>
    </section>
  );
}
