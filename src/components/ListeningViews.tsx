import { useEffect, useMemo, useState } from 'react';
import {
  getMafmarListening,
  getTopicConfig,
  gradeMafmarListening,
  lookupPron,
  stampKey,
} from '../data/topics';
import { speakLines, speakText, stopTts, subscribeTts } from '../lib/tts';
import type {
  GradeEntry,
  MafmarAnswers,
  MafmarGradeResult,
  MafmarMcq,
  TopicId,
  TtsStatus,
  ViewId,
} from '../types';
import { QuizEngine } from './QuizEngine';

interface ListenHubViewProps {
  topicId: TopicId;
  stamps: Record<string, boolean>;
  onSelectPassage: (id: ViewId) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function ListenHubView({
  topicId,
  stamps,
  onSelectPassage,
  onOpenWorksheet,
}: ListenHubViewProps) {
  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const mafmarList = useMemo(() => getMafmarListening(topicId), [topicId]);

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto space-y-8">
        <div>
          <h2 className="text-[clamp(26px,3.6vw,38px)] font-extrabold mb-1 text-[#23143d]">
            🎧 קטעי האזנה ({cfg.topicLabel})
          </h2>
          <p className="text-[#5f537a] m-0">
            {cfg.listeningSubtitle} מאזינים פעמיים ועונים על שאלות איתור מידע והבנה.{' '}
            <span className="ar">محطّات استماع – نستمع مرّتين ونجيب</span>
          </p>
        </div>

        <div className="bg-gradient-to-l from-[#f5f3ff] via-white to-[#ecfeff] border-2 border-[#ddd6fe] rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-block text-[12px] font-bold px-3 py-0.5 rounded-full bg-[#6d28d9] text-white mb-1.5">
                📝 בתבנית מבחני הדמה (מפמ״ר כיתה ז׳)
              </span>
              <h3 className="text-[22px] font-extrabold m-0 text-[#23143d]">
                קטעי האזנה עם 5 שאלות ברמת התלמידים · 20 נקודות לקטע
              </h3>
              <p className="text-[14px] text-[#5f537a] m-0 mt-0.5">
                כל קטע כולל: 2 שאלות רב־ברירה, השלמה ממחסן מילים, נכון/לא נכון ושאלת מסר + בדיקה וציון מיידי.
              </p>
            </div>
            <span className="ar text-[14px] font-bold text-[#0e7490]">
              نماذج استماع بصيغة الامتحان التجريبي · ٥ أسئلة
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mafmarList.map((item, idx) => {
              const done = !!stamps[stampKey(topicId, item.id)];
              return (
                <div
                  key={item.id}
                  className={`hover-lift bg-white rounded-2xl p-4 sm:p-5 border-2 flex flex-col gap-3 shadow-2xs transition-colors ${
                    done ? 'border-[#10b981]' : 'border-[#e4dcf5] hover:border-[#06b6d4]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPassage(item.id)}
                    className="text-right flex-1 flex flex-col gap-1.5 cursor-pointer bg-transparent border-0 p-0 text-[#23143d]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#f5f3ff] text-[#5b21b6]">
                        {item.genre}
                      </span>
                      {done && (
                        <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#059669]">
                          ✔ הושלם בציון עובר
                        </span>
                      )}
                    </div>
                    <div className="text-[21px] font-extrabold leading-snug mt-1">
                      📝 קטע דמה {idx + 1}: {item.title}
                    </div>
                    <div className="ar text-[#5f537a] text-[15px]">{item.arTitle}</div>
                    <div className="text-[13px] font-bold text-[#0891b2] mt-auto pt-1.5">
                      5 שאלות במבנה המבחן · 20 נק׳ · רב־ברירה + מחסן מילים + נכון/לא נכון
                    </div>
                  </button>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectPassage(item.id)}
                      className="min-h-[42px] rounded-xl bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white text-[14px] font-bold cursor-pointer hover:opacity-95"
                    >
                      ▶ התחלת האזנה (5 שאלות)
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenWorksheet(`M:${item.id}`)}
                      className="min-h-[42px] rounded-xl bg-[#f8f7ff] border border-[#e4dcf5] text-[#23143d] text-[13px] font-bold cursor-pointer hover:border-[#6d28d9]"
                    >
                      🖨️ דף בתבנית מבחן
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-[20px] font-extrabold m-0 text-[#23143d]">
            🎧 קטעי האזנה לתרגול שוטף (4 קטעים · 6 שאלות לקטע)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cfg.listeningPassages.map((passage, idx) => {
              const done = !!stamps[stampKey(topicId, passage.id)];
              return (
                <div
                  key={passage.id}
                  className={`hover-lift bg-white rounded-[18px] p-4 border-2 flex flex-col gap-2 ${
                    done ? 'border-[#10b981]' : 'border-[#e4dcf5]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPassage(passage.id)}
                    className="text-right flex-1 flex flex-col gap-1.5 cursor-pointer bg-transparent border-0 p-0 text-[#23143d]"
                  >
                    <div className="text-[13px] font-semibold text-[#5b21b6]">
                      {passage.tg}
                      {done ? ' · הושלם ✔' : ''}
                    </div>
                    <div className="text-[20px] font-bold leading-snug">
                      🎧 {idx + 1}. {passage.t}
                    </div>
                    <div className="ar text-[#5f537a] text-[15px]">{passage.ar}</div>
                    <div className="text-[#5f537a] text-[14px] mt-auto pt-1 tabular-nums">
                      {passage.qs.length} שאלות · איתור מידע והבנה
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenWorksheet(`L:${passage.id}`)}
                    className="min-h-[42px] w-full rounded-[14px] bg-[#f8f7ff] border border-dashed border-[#ddd6fe] text-[#23143d] text-[14px] font-medium cursor-pointer hover:border-[#06b6d4]"
                  >
                    🖨️ דף עבודה לתלמיד
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

interface MafmarMcqBlockProps {
  num: number;
  mcq: MafmarMcq;
  value?: number;
  onChange: (val: number) => void;
  grade: GradeEntry | null;
}

function MafmarMcqBlock({ num, mcq, value, onChange, grade }: MafmarMcqBlockProps) {
  return (
    <div className="bg-[#f8f7ff] border border-[#e4dcf5] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-extrabold text-[17px] text-[#23143d]">
          {num}. {mcq.prompt}{' '}
          <span className="text-[13px] font-semibold text-[#5f537a]">({mcq.points} נקודות)</span>
        </div>
        <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#e4dcf5] text-[#5b21b6]">
          {mcq.skill.split(' · ')[0]}
        </span>
      </div>
      {mcq.hintAr && <div className="ar text-[13px] text-[#5f537a] -mt-1">{mcq.hintAr}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {mcq.options.map((opt, idx) => {
          const checked = value === idx;
          return (
            <label
              key={opt}
              className={`flex items-center gap-2.5 min-h-[46px] rounded-xl border-2 px-3.5 py-2 cursor-pointer transition-colors text-[15px] ${
                checked
                  ? 'bg-[#ede9fe] border-[#6d28d9] font-bold text-[#23143d]'
                  : 'bg-white border-[#e4dcf5] text-[#23143d] hover:border-[#06b6d4]'
              }`}
            >
              <input
                type="radio"
                name={`ml-q-${num}`}
                checked={checked}
                onChange={() => onChange(idx)}
                className="w-4 h-4 accent-[#6d28d9] shrink-0"
              />
              <span>{opt}</span>
            </label>
          );
        })}
      </div>
      {grade && (
        <div
          className={`rounded-xl px-3.5 py-2 text-[14px] border ${
            grade.earned === grade.max
              ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]'
              : 'bg-[#fef2f2] border-[#ef4444] text-[#7f1d1d]'
          }`}
        >
          <b>
            {grade.earned === grade.max ? '✔ נכון' : '✕ לא מדויק'} ({grade.earned}/{grade.max} נק׳)
          </b>
          {grade.earned < grade.max && <div className="mt-0.5">תשובה נכונה: {grade.correctText}</div>}
        </div>
      )}
    </div>
  );
}

const EMPTY_MAFMAR_ANSWERS: MafmarAnswers = {
  q3: ['', '', '', ''],
  q4: ['', ''],
};

interface PassageViewProps {
  topicId: TopicId;
  passageId: string;
  onBack: () => void;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function MafmarListenView({
  topicId,
  passageId,
  onBack,
  onStamp,
  onAddPoints,
  onOpenWorksheet,
}: PassageViewProps) {
  const list = useMemo(() => getMafmarListening(topicId), [topicId]);
  const passage = useMemo(() => list.find((p) => p.id === passageId) || list[0], [list, passageId]);

  const [plays, setPlays] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [answers, setAnswers] = useState<MafmarAnswers>(EMPTY_MAFMAR_ANSWERS);
  const [result, setResult] = useState<MafmarGradeResult | null>(null);
  const [scoredAttempt, setScoredAttempt] = useState(false);
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [activePre, setActivePre] = useState<[string, string] | null>(null);

  useEffect(() => {
    setPlays(0);
    setShowTranscript(false);
    setAnswers({ q3: ['', '', '', ''], q4: ['', ''] });
    setResult(null);
    setScoredAttempt(false);
    setActivePre(null);
    setTtsStatus('idle');
    setTtsError(null);
    stopTts();
    const unsub = subscribeTts((status, err) => {
      setTtsStatus(status);
      setTtsError(err);
    });
    return () => {
      unsub();
      stopTts();
    };
  }, [passageId, topicId]);

  const handlePlay = () => {
    setTtsError(null);
    setPlays((p) => p + 1);
    void speakLines(passage.lines.map((l) => ({ text: l.t, speaker: l.w, voice: l.v })));
  };

  const handleGrade = () => {
    const res = gradeMafmarListening(passage, answers);
    setResult(res);
    setShowTranscript(true);
    if (res.total >= 12) onStamp(stampKey(topicId, passage.id));
    if (!scoredAttempt) {
      const correctCount =
        (res.details.q1.earned > 0 ? 1 : 0) +
        (res.details.q2.earned > 0 ? 1 : 0) +
        Math.round((res.details.q3.earned / Math.max(1, res.details.q3.max)) * passage.q3.items.length) +
        Math.round((res.details.q4.earned / Math.max(1, res.details.q4.max)) * passage.q4.statements.length) +
        (res.details.q5.earned > 0 ? 1 : 0);
      if (correctCount > 0) {
        onAddPoints(correctCount);
      }
      setScoredAttempt(true);
    }
  };

  const handleReset = () => {
    stopTts();
    setAnswers({ q3: ['', '', '', ''], q4: ['', ''] });
    setResult(null);
    setScoredAttempt(false);
    setShowTranscript(false);
  };

  const statusText =
    ttsStatus === 'loading'
      ? 'טוען שמע בעברית…'
      : ttsStatus === 'playing'
        ? `משמיעים קטע דמה… (השמעה ${plays}/2)`
        : ttsStatus === 'error'
          ? 'שגיאה בהשמעה – ניתן לפתוח את התמליל למטה'
          : plays === 0
            ? 'השמעה 1 מתוך 2 – לחצו להאזנה'
            : plays === 1
              ? 'האזנה שנייה מומלצת ▶ (1/2)'
              : `הושמע ${plays} פעמים · ענו על 5 השאלות ✍️`;

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1140px] mx-auto space-y-5">
        <div className="flex flex-wrap justify-between items-start gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                stopTts();
                onBack();
              }}
              className="text-[#5f537a] hover:text-[#23143d] bg-transparent border-0 p-0 mb-1.5 cursor-pointer font-medium"
            >
              → חזרה לקטעי ההאזנה
            </button>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[12px] font-bold px-3 py-0.5 rounded-full bg-[#ede9fe] text-[#5b21b6]">
                {passage.genre}
              </span>
              <span className="text-[12px] font-bold px-3 py-0.5 rounded-full bg-[#ecfeff] text-[#0e7490]">
                5 שאלות · {passage.points} נקודות
              </span>
            </div>
            <h2 className="text-[clamp(24px,3.2vw,34px)] font-extrabold m-0 text-[#23143d]">
              📝 {passage.title}
            </h2>
            <p className="text-[#5f537a] m-0 mt-0.5 text-[15px]">
              {passage.instructions} <span className="ar">{passage.arTitle}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenWorksheet(`M:${passage.id}`)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#ddd6fe] text-[#5b21b6] font-bold cursor-pointer hover:bg-[#f5f3ff]"
            >
              🖨️ דף עבודה בתבנית מבחן
            </button>
            <button
              type="button"
              onClick={() => onOpenWorksheet(`MT:${passage.id}`)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#e4dcf5] text-[#23143d] font-bold cursor-pointer hover:border-[#06b6d4]"
            >
              📄 תמליל ומפתח למורה
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-l from-[#5b21b6] to-[#0e7490] text-white rounded-2xl p-4 flex flex-wrap items-center gap-3.5 shadow-xs">
          <button
            type="button"
            onClick={handlePlay}
            disabled={ttsStatus === 'loading'}
            aria-label="השמעת קטע ההאזנה"
            className="w-16 h-16 rounded-full bg-white text-[#5b21b6] text-[26px] flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition-transform disabled:opacity-70"
          >
            {ttsStatus === 'loading' ? '⏳' : ttsStatus === 'playing' ? '🔊' : '▶'}
          </button>
          <div className="flex-1">
            <b className="block text-[18px]">{statusText}</b>
            <div className="text-[14px] opacity-90">
              כמו במבחן המפמ״ר: מאזינים פעמיים ועונים על שאלות 1–5 ·{' '}
              <span className="ar">نستمع مرّتين ونجيب عن الأسئلة</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => stopTts()}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/95 text-[#23143d] font-bold cursor-pointer"
          >
            ⏹ עצירה
          </button>
        </div>

        {ttsError && (
          <div
            role="alert"
            className="rounded-xl bg-[#fef2f2] border border-[#ef4444] text-[#7f1d1d] px-4 py-2.5 text-[15px]"
          >
            ⚠️ {ttsError}
          </div>
        )}

        <div className="bg-white border border-[#e4dcf5] rounded-2xl p-4">
          <b className="block mb-2 text-[15px] text-[#23143d]">
            מילות מפתח לפני ההאזנה (לחצו כדי לשמוע ולראות את ההגייה) ·{' '}
            <span className="ar text-[#5f537a]">كلمات مفتاحيّة قبل الاستماع</span>
          </b>
          <div className="flex flex-wrap gap-2">
            {passage.pre.map(([he, ar]) => {
              const selected = activePre?.[0] === he;
              return (
                <button
                  key={he}
                  type="button"
                  onClick={() => {
                    setActivePre([he, ar]);
                    void speakText(he);
                  }}
                  className={`min-h-[40px] border rounded-xl px-3 py-1.5 text-[15px] flex items-center gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#f5f3ff] border-[#6d28d9]'
                      : 'bg-[#f8f7ff] border-[#e4dcf5] hover:border-[#06b6d4]'
                  }`}
                >
                  <span aria-hidden="true">🔊</span>
                  <b>{he}</b>
                  <span className="ar text-[#5f537a] text-[14px]">{ar}</span>
                </button>
              );
            })}
          </div>
          {activePre && (
            <div
              aria-live="polite"
              className="mt-2.5 rounded-xl bg-[#ecfeff] border border-[#a5f3fc] px-4 py-2 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex flex-wrap items-center gap-2 text-[15px]">
                <b>🗣️ הגייה בעברית:</b>
                <span className="font-bold text-[#0e7490]">{lookupPron(activePre[0]).pron}</span>
                <span className="ar text-[#5f537a]">({activePre[1]})</span>
              </div>
              <button
                type="button"
                onClick={() => void speakText(activePre[0])}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-[#0891b2] text-white text-sm font-bold cursor-pointer"
              >
                🔊 השמעה חוזרת
              </button>
            </div>
          )}
        </div>

        {result && (
          <div className="pop-in rounded-2xl bg-[#f5f3ff] border-2 border-[#6d28d9] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[22px] font-extrabold text-[#23143d] tabular-nums">
                {result.total >= 12 ? '🏆' : '💪'} הציון שלך בקטע ההאזנה: {result.total} /{' '}
                {result.max} נקודות
              </div>
              <div className="text-[14px] text-[#5f537a] mt-0.5">
                {result.total >= 12
                  ? '✔ כל הכבוד! נוספה חותמת לדרכון + נקודות תרגול.'
                  : 'כדאי להאזין שוב לקטע ולתקן את השאלות המסומנות.'}
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#ddd6fe] text-[#5b21b6] font-bold cursor-pointer"
            >
              🔄 ניסיון חדש
            </button>
          </div>
        )}

        <div className="bg-white border border-[#e4dcf5] rounded-3xl p-4 sm:p-6 space-y-5 shadow-2xs">
          <MafmarMcqBlock
            num={1}
            mcq={passage.q1}
            value={answers.q1}
            onChange={(val) => setAnswers((prev) => ({ ...prev, q1: val }))}
            grade={result?.details.q1 || null}
          />
          <MafmarMcqBlock
            num={2}
            mcq={passage.q2}
            value={answers.q2}
            onChange={(val) => setAnswers((prev) => ({ ...prev, q2: val }))}
            grade={result?.details.q2 || null}
          />

          <div className="bg-[#f8f7ff] border border-[#e4dcf5] rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-extrabold text-[17px] text-[#23143d]">
                3. {passage.q3.prompt}{' '}
                <span className="text-[13px] font-semibold text-[#5f537a]">
                  ({passage.q3.points} נקודות)
                </span>
              </div>
              <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#e4dcf5] text-[#5b21b6]">
                {passage.q3.skill ? passage.q3.skill.split(' · ')[0] : 'מחסן מילים'}
              </span>
            </div>
            {passage.q3.hintAr && (
              <div className="ar text-[13px] text-[#5f537a] -mt-1">{passage.q3.hintAr}</div>
            )}
            <div className="rounded-xl border-2 border-dashed border-[#6d28d9] bg-white px-3.5 py-2 flex flex-wrap items-center gap-2 text-[15px]">
              <b className="text-[#5b21b6]">מחסן מילים:</b>
              {passage.q3.bank.map((word) => (
                <span
                  key={word}
                  className="px-2.5 py-0.5 rounded-lg bg-[#f5f3ff] text-[#23143d] font-bold"
                >
                  {word}
                </span>
              ))}
            </div>
            <div className="space-y-2.5">
              {passage.q3.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#e4dcf5] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-[16px]"
                >
                  <span className="font-bold text-[#5b21b6]">{idx + 1}.</span>
                  <span>{item.before}</span>
                  <select
                    value={answers.q3[idx] || ''}
                    onChange={(e) => {
                      const next = [...answers.q3];
                      next[idx] = e.target.value;
                      setAnswers((prev) => ({ ...prev, q3: next }));
                    }}
                    className="min-h-[40px] rounded-xl border-2 border-[#ddd6fe] bg-[#f8f7ff] px-3 py-1 font-bold text-[#23143d]"
                  >
                    <option value="">בחרו מילה…</option>
                    {passage.q3.bank.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <span>{item.after}</span>
                </div>
              ))}
            </div>
            {result && (
              <div
                className={`rounded-xl px-3.5 py-2 text-[14px] border ${
                  result.details.q3.earned === result.details.q3.max
                    ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]'
                    : result.details.q3.earned > 0
                      ? 'bg-[#fffbeb] border-[#f59e0b] text-[#78350f]'
                      : 'bg-[#fef2f2] border-[#ef4444] text-[#7f1d1d]'
                }`}
              >
                <b>
                  {result.details.q3.earned === result.details.q3.max
                    ? '✔ נכון'
                    : result.details.q3.earned > 0
                      ? '◐ חלקי'
                      : '✕ לא מדויק'}{' '}
                  ({result.details.q3.earned}/{result.details.q3.max} נק׳)
                </b>
                {result.details.q3.earned < result.details.q3.max && (
                  <div className="mt-0.5">תשובה נכונה: {result.details.q3.correctText}</div>
                )}
              </div>
            )}
          </div>

          <div className="bg-[#f8f7ff] border border-[#e4dcf5] rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-extrabold text-[17px] text-[#23143d]">
                4. {passage.q4.prompt}{' '}
                <span className="text-[13px] font-semibold text-[#5f537a]">
                  ({passage.q4.points} נקודות)
                </span>
              </div>
              <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#e4dcf5] text-[#5b21b6]">
                {passage.q4.skill ? passage.q4.skill.split(' · ')[0] : 'נכון / לא נכון'}
              </span>
            </div>
            {passage.q4.hintAr && (
              <div className="ar text-[13px] text-[#5f537a] -mt-1">{passage.q4.hintAr}</div>
            )}
            <div className="space-y-2.5">
              {passage.q4.statements.map((stmt, idx) => (
                <div
                  key={stmt.text}
                  className="bg-white border border-[#e4dcf5] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <span className="text-[15px] font-medium text-[#23143d]">
                    {idx + 1}. {stmt.text}
                  </span>
                  <div className="flex gap-2 shrink-0">
                    {(['נכון', 'לא נכון'] as const).map((choice) => {
                      const active = answers.q4[idx] === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => {
                            const next = [...answers.q4];
                            next[idx] = choice;
                            setAnswers((prev) => ({ ...prev, q4: next }));
                          }}
                          className={`min-h-[38px] px-4 py-1 rounded-xl border-2 text-[14px] font-bold cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#6d28d9] border-[#6d28d9] text-white'
                              : 'bg-[#f8f7ff] border-[#e4dcf5] text-[#23143d] hover:border-[#06b6d4]'
                          }`}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {result && (
              <div
                className={`rounded-xl px-3.5 py-2 text-[14px] border ${
                  result.details.q4.earned === result.details.q4.max
                    ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]'
                    : result.details.q4.earned > 0
                      ? 'bg-[#fffbeb] border-[#f59e0b] text-[#78350f]'
                      : 'bg-[#fef2f2] border-[#ef4444] text-[#7f1d1d]'
                }`}
              >
                <b>
                  {result.details.q4.earned === result.details.q4.max
                    ? '✔ נכון'
                    : result.details.q4.earned > 0
                      ? '◐ חלקי'
                      : '✕ לא מדויק'}{' '}
                  ({result.details.q4.earned}/{result.details.q4.max} נק׳)
                </b>
                {result.details.q4.earned < result.details.q4.max && (
                  <div className="mt-0.5">תשובה נכונה: {result.details.q4.correctText}</div>
                )}
              </div>
            )}
          </div>

          <MafmarMcqBlock
            num={5}
            mcq={passage.q5}
            value={answers.q5}
            onChange={(val) => setAnswers((prev) => ({ ...prev, q5: val }))}
            grade={result?.details.q5 || null}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleGrade}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white font-extrabold text-[16px] cursor-pointer shadow-xs hover:opacity-95"
            >
              ✅ בדיקת התשובות וקבלת ציון (עד 20 נק׳)
            </button>
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#ddd6fe] text-[#23143d] font-bold cursor-pointer hover:border-[#6d28d9]"
            >
              📄 {showTranscript ? 'הסתרת התמליל' : 'הצגת התמליל (למורה / לאחר מענה)'}
            </button>
          </div>
        </div>

        {showTranscript && (
          <div className="bg-[#f8f7ff] border-2 border-dashed border-[#6d28d9] rounded-2xl p-5 text-[18px] leading-[1.9] text-[#23143d]">
            <div className="text-[13px] font-bold text-[#5b21b6] mb-1.5">תמליל הקטע המלא להאזנה:</div>
            {passage.lines.map((line, i) => (
              <div key={i}>
                {line.w && <b className="text-[#0e7490]">{line.w}: </b>}
                <span>{line.t}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ListenPassageView({
  topicId,
  passageId,
  onBack,
  onStamp,
  onAddPoints,
  onOpenWorksheet,
}: PassageViewProps) {
  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const passage = useMemo(
    () => cfg.listeningPassages.find((p) => p.id === passageId) || cfg.listeningPassages[0],
    [cfg.listeningPassages, passageId]
  );

  const [plays, setPlays] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [round, setRound] = useState(0);
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [activePre, setActivePre] = useState<[string, string] | null>(null);

  useEffect(() => {
    setPlays(0);
    setShowTranscript(false);
    setActivePre(null);
    setTtsStatus('idle');
    setTtsError(null);
    stopTts();
    const unsub = subscribeTts((status, err) => {
      setTtsStatus(status);
      setTtsError(err);
    });
    return () => {
      unsub();
      stopTts();
    };
  }, [passageId, topicId]);

  const quizQuestions = useMemo(
    () =>
      passage.qs.map((q) => {
        const optionSay: string[] = [];
        const optionPron: string[] = [];
        q.o.forEach((opt, i) => {
          if (/[\u0590-\u05FF]/.test(opt) && opt.trim().split(/\s+/).length <= 3) {
            const info = lookupPron(opt);
            optionSay[i] = info.say;
            if (info.pron !== opt.trim()) optionPron[i] = info.pron;
          }
        });
        return {
          ...q,
          a: q.a ?? 0,
          optionSay: optionSay.length ? optionSay : undefined,
          optionPron: optionPron.length ? optionPron : undefined,
        };
      }),
    [passage, round]
  );

  const handlePlay = () => {
    setTtsError(null);
    setPlays((p) => p + 1);
    void speakLines(passage.lines.map((l) => ({ text: l.t, speaker: l.w, voice: l.v })));
  };

  const statusText =
    ttsStatus === 'loading'
      ? 'טוען שמע בעברית…'
      : ttsStatus === 'playing'
        ? `משמיעים… (השמעה ${plays})`
        : ttsStatus === 'error'
          ? 'שגיאה בהשמעה – ניתן לפתוח את התמליל למטה'
          : plays === 0
            ? 'לחצו כדי להאזין'
            : plays === 1
              ? 'עכשיו – האזנה שנייה ▶'
              : 'אפשר לענות על השאלות ✍️';

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto">
        <button
          type="button"
          onClick={() => {
            stopTts();
            onBack();
          }}
          className="text-[#6e5866] hover:text-[#2a1526] bg-transparent border-0 p-0 mb-2 cursor-pointer font-medium min-h-[36px]"
        >
          → חזרה לקטעי ההאזנה
        </button>

        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <h2 className="text-[clamp(24px,3.4vw,36px)] font-extrabold m-0">🎧 {passage.t}</h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenWorksheet(`L:${passage.id}`)}
              className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
            >
              🖨️ דף עבודה לתלמיד
            </button>
            <button
              type="button"
              onClick={() => onOpenWorksheet(`T:${passage.id}`)}
              className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold cursor-pointer"
            >
              🖨️ תמליל ומפתח למורה
            </button>
          </div>
        </div>

        <div className="bg-[#4b2147] text-white rounded-[18px] p-4 flex flex-wrap items-center gap-3.5 mb-4">
          <button
            type="button"
            onClick={handlePlay}
            disabled={ttsStatus === 'loading'}
            aria-label="השמעת קטע ההאזנה"
            className="w-16 h-16 rounded-full bg-[#f2a541] text-[#2a1526] text-[26px] flex items-center justify-center shrink-0 cursor-pointer hover:brightness-95 disabled:opacity-70"
          >
            {ttsStatus === 'loading' ? '⏳' : ttsStatus === 'playing' ? '🔊' : '▶'}
          </button>
          <div className="flex-1">
            <b className="block text-[18px]">{statusText}</b>
            <div className="text-[14px] opacity-85">
              ממליצים להאזין פעמיים · <span className="ar">نستمع مرّتين</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => stopTts()}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white text-[#2a1526] font-bold cursor-pointer"
          >
            ⏹ עצירה
          </button>
        </div>

        {ttsError && (
          <div
            role="alert"
            className="mb-4 rounded-xl bg-[#fde8e4] border-2 border-[#d9432b] text-[#3a1d18] px-4 py-2.5 text-[15px]"
          >
            ⚠️ {ttsError}
          </div>
        )}

        <div className="mb-4">
          <b className="block mb-2">
            מילים לפני ההאזנה (לחצו כדי לשמוע ולראות את ההגייה) ·{' '}
            <span className="ar">كلمات قبل الاستماع</span>
          </b>
          <div className="flex flex-wrap gap-2">
            {passage.pre.map(([he, ar]) => {
              const selected = activePre?.[0] === he;
              return (
                <button
                  key={he}
                  type="button"
                  onClick={() => {
                    setActivePre([he, ar]);
                    void speakText(he);
                  }}
                  className={`min-h-[42px] border-2 rounded-xl px-3 py-1.5 text-[16px] flex items-center gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#fff7e8] border-[#f2a541]'
                      : 'bg-white border-[#ecdcc8] hover:border-[#f2a541]'
                  }`}
                >
                  <span aria-hidden="true">🔊</span>
                  <b>{he}</b>
                  <span className="ar text-[#6e5866] text-[14px]">{ar}</span>
                </button>
              );
            })}
          </div>
          {activePre && (
            <div
              aria-live="polite"
              className="mt-2.5 rounded-xl bg-[#fff7e8] border-2 border-[#f2a541] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex flex-wrap items-center gap-2 text-[16px]">
                <b>🗣️ הגייה בעברית:</b>
                <span className="font-bold text-[#4b2147]">{lookupPron(activePre[0]).pron}</span>
                <span className="ar text-[#6e5866]">({activePre[1]})</span>
              </div>
              <button
                type="button"
                onClick={() => void speakText(activePre[0])}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-[#f2a541] text-[#2a1526] text-sm font-bold cursor-pointer hover:brightness-95"
              >
                🔊 השמעה חוזרת
              </button>
            </div>
          )}
        </div>

        <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-4 sm:p-8 shadow-[0_8px_0_#ecdcc8]">
          <QuizEngine
            questions={quizQuestions}
            stampKey={stampKey(topicId, passage.id)}
            onStamp={onStamp}
            onAddPoints={onAddPoints}
            onRestart={() => setRound((r) => r + 1)}
            onComplete={() => setShowTranscript(true)}
          />
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold cursor-pointer hover:border-[#4b2147]"
          >
            📄 {showTranscript ? 'הסתרת התמליל' : 'הצגת התמליל (אחרי השאלות)'}
          </button>
          {showTranscript && (
            <div className="mt-3 bg-[#fffaf2] border-2 border-dashed border-[#ecdcc8] rounded-[14px] p-4 text-[18px] leading-[1.9]">
              {passage.lines.map((line, i) => (
                <div key={i}>
                  {line.w && <b>{line.w}: </b>}
                  <span>{line.t}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
