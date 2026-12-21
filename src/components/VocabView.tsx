import { Fragment, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getTopicConfig, stampKey } from '../data/topics';
import { playCorrect, playStep, playTap, playUnlock } from '../lib/sfx';
import { speakText } from '../lib/tts';
import { VISUAL_ASSETS } from '../lib/visualAssets';
import type { GroupKey, SetFilterKey, TopicId, ViewId, WordItem } from '../types';
import { PronunciationPanel, useHardWords } from './PronunciationPanel';
import { SetFilter } from './SetFilter';

const GROUP_KEYS: GroupKey[] = ['A', 'B', 'C', 'D'];
const GROUP_ACCENTS: Record<GroupKey, { bg: string; border: string; text: string }> = {
  A: { bg: '#f5f3ff', border: '#c4b5fd', text: '#5b21b6' },
  B: { bg: '#ecfeff', border: '#67e8f9', text: '#0e7490' },
  C: { bg: '#ecfdf5', border: '#6ee7b7', text: '#065f46' },
  D: { bg: '#fffbeb', border: '#fcd34d', text: '#92400e' },
};

type MaskMode = 'none' | 'hide-ar' | 'hide-he';
type StudyMode = 'cards' | 'spotlight' | 'table';

interface VocabViewProps {
  topicId: TopicId;
  avatar?: string;
  masteredWords?: string[];
  roomDone?: boolean;
  onStamp?: (key: string) => void;
  onAddPoints?: (pts: number) => void;
  onMasterWords?: (words: string[]) => void;
  onNavigate?: (view: ViewId) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function VocabView({
  topicId,
  avatar = '🧑‍🎓',
  masteredWords = [],
  roomDone = false,
  onStamp,
  onAddPoints,
  onMasterWords,
  onNavigate,
  onOpenWorksheet,
}: VocabViewProps) {
  const [studyMode, setStudyMode] = useState<StudyMode>('cards');
  const [activeSet, setActiveSet] = useState<SetFilterKey>('all');
  const [posFilter, setPosFilter] = useState<string>('all');
  const [onlyHard, setOnlyHard] = useState(false);
  const [maskMode, setMaskMode] = useState<MaskMode>('none');
  const [peekedCells, setPeekedCells] = useState<Record<string, boolean>>({});
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [copyNote, setCopyNote] = useState<string | null>(null);
  const [activeWord, setActiveWord] = useState<WordItem | null>(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [listenedCount, setListenedCount] = useState(0);
  const [doorEntering, setDoorEntering] = useState(false);

  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const { isHard, toggleHard, countForTopic } = useHardWords(topicId);
  const hardCount = countForTopic(cfg.words);
  const masteredSet = useMemo(() => new Set(masteredWords), [masteredWords]);

  useEffect(() => {
    setActiveWord(null);
    setSearch('');
    setActiveSet('all');
    setPosFilter('all');
    setOnlyHard(false);
    setMaskMode('none');
    setPeekedCells({});
    setExpandedCards({});
    setSpotlightIdx(0);
    setDoorEntering(false);
  }, [topicId]);

  const groups = useMemo(() => {
    const query = search.trim();
    const targetGroups: GroupKey[] = activeSet === 'all' ? GROUP_KEYS : [activeSet];
    let counter = 0;
    return targetGroups
      .map((gk) => ({
        key: gk,
        items: cfg.words
          .filter((w) => {
            if (w.g !== gk) return false;
            if (onlyHard && !isHard(w.he)) return false;
            if (posFilter === 'ביטוי') {
              if (
                !w.pos.includes('ביטוי') &&
                !w.pos.includes('שם פועל') &&
                !w.pos.includes('תואר פועל') &&
                !w.pos.includes('צירוף')
              ) {
                return false;
              }
            } else if (posFilter !== 'all' && w.pos !== posFilter) {
              return false;
            }
            if (query && !w.he.includes(query) && !w.nq.includes(query) && !w.ar.includes(query)) {
              return false;
            }
            return true;
          })
          .map((w) => ({ ...w, idx: ++counter })),
      }))
      .filter((g) => g.items.length > 0);
  }, [cfg.words, activeSet, posFilter, onlyHard, search, isHard]);

  const flatFiltered = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    if (spotlightIdx >= flatFiltered.length) {
      setSpotlightIdx(0);
    }
  }, [flatFiltered.length, spotlightIdx]);

  const learnedInTopicCount = useMemo(
    () => cfg.words.filter((w) => masteredSet.has(w.he)).length,
    [cfg.words, masteredSet]
  );

  const handleWordClick = (word: WordItem) => {
    setActiveWord(word);
    setListenedCount((c) => c + 1);
    void speakText(word.nq);
  };

  const handleSentenceClick = (word: WordItem) => {
    setActiveWord(word);
    setListenedCount((c) => c + 1);
    void speakText(word.s);
  };

  const handleMarkLearned = (word: WordItem) => {
    if (!masteredSet.has(word.he)) {
      playCorrect(2);
      onMasterWords?.([word.he]);
    } else {
      playTap();
    }
  };

  const togglePeek = (he: string) => {
    playTap();
    setPeekedCells((prev) => ({ ...prev, [he]: !prev[he] }));
  };

  const toggleCardExpand = (he: string) => {
    playTap();
    setExpandedCards((prev) => ({ ...prev, [he]: !prev[he] }));
  };

  const handlePassToRoom2 = () => {
    playUnlock();
    setDoorEntering(true);
    onStamp?.(stampKey(topicId, 'vocab'));
    window.setTimeout(() => {
      playStep();
      onNavigate?.('flash');
    }, 420);
  };

  const handleCopyTsv = async () => {
    const tsv = [
      'מילה\tערבית\tחלק דיבר\tהמילה בטקסט\tפסקה\tשאלות במבחן',
      ...cfg.words.map((w) =>
        [w.nq, w.ar, w.pos, w.s, w.p === 'ה' ? 'האזנה' : w.p, w.q].join('\t')
      ),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(tsv);
      setCopyNote('✔ הועתק – הדביקו ב־Word או ב־Excel');
    } catch {
      setCopyNote('ההעתקה נחסמה בדפדפן');
    }
    window.setTimeout(() => setCopyNote(null), 3500);
  };

  const spotlightWord = flatFiltered[spotlightIdx] || null;

  return (
    <section className="py-6 px-4">
      <div className="max-w-[1140px] mx-auto space-y-5">
        {/* Room 1 Hero Banner */}
        <div className="bg-white border border-[#e4dcf5] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div className="flex items-center gap-3.5">
              <div className="hidden sm:block w-24 h-16 rounded-2xl overflow-hidden border-2 border-[#ddd6fe] bg-[#f5f3ff] shrink-0 shadow-xs">
                <img
                  src={VISUAL_ASSETS.bannerCrossword}
                  alt="איור חדר אוצר המילים הצבעוני"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="text-[13px] font-bold text-[#6d28d9] flex items-center gap-2">
                  <span>חדר 1 · {cfg.topicLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#059669]">
                    נלמדו {learnedInTopicCount}/{cfg.words.length} מילים
                  </span>
                </div>
                <h2 className="text-[clamp(24px,3.2vw,32px)] font-extrabold m-0 text-[#23143d]">
                  🎴 חדר אוצר המילים האינטראקטיבי
                </h2>
                <p className="text-[#5f537a] m-0 text-[14px]">
                  בחרו תצוגה שנוחה לכם: כרטיסי מילים צבעוניים, סיור מילה־אחרי־מילה או טבלה מהירה — ואז עברו בשער לחדר 2!
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onNavigate && (
                <button
                  type="button"
                  onClick={handlePassToRoom2}
                  className="min-h-[44px] px-5 py-2 rounded-2xl bg-gradient-to-l from-[#059669] to-[#0891b2] text-white font-extrabold text-[14px] cursor-pointer shadow-xs hover:opacity-95 whitespace-nowrap"
                >
                  🚪 סיימתי · עבור לחדר 2 ←
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenWorksheet('all-vocab')}
                className="min-h-[42px] px-4 py-1.5 rounded-xl bg-[#f5f3ff] border border-[#ddd6fe] text-[#5b21b6] font-bold text-[13px] cursor-pointer hover:bg-[#ede9fe] whitespace-nowrap"
              >
                📚 מאגר 120 המילים להדפסה
              </button>
              <button
                type="button"
                onClick={() => onOpenWorksheet('vocab')}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-white border border-[#e4dcf5] text-[#23143d] font-bold text-[13px] cursor-pointer hover:border-[#06b6d4] whitespace-nowrap"
              >
                🖨️ דף עבודה
              </button>
            </div>
          </div>

          {/* Study Mode Segmented Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#f1ecfa]">
            <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#f8f7ff] border border-[#e4dcf5]">
              {(
                [
                  { id: 'cards', label: '🎴 כרטיסי קסם' },
                  { id: 'spotlight', label: '🔦 סיור מילה־אחרי־מילה' },
                  { id: 'table', label: '📋 רשימה מהירה' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    setStudyMode(m.id);
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                    studyMode === m.id
                      ? 'bg-[#6d28d9] text-white shadow-2xs'
                      : 'text-[#5f537a] hover:text-[#23143d]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] font-bold text-[#5f537a] ml-1">בדיקה עצמית:</span>
              {(
                [
                  { id: 'none', label: '👁️ הצג הכול' },
                  { id: 'hide-ar', label: '🙈 הסתר ערבית' },
                  { id: 'hide-he', label: '🔇 הסתר עברית' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    setMaskMode(opt.id);
                    setPeekedCells({});
                  }}
                  aria-pressed={maskMode === opt.id}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-[12px] font-bold cursor-pointer border transition-colors ${
                    maskMode === opt.id
                      ? 'bg-[#0891b2] text-white border-[#0891b2]'
                      : 'bg-white text-[#23143d] border-[#e4dcf5] hover:border-[#06b6d4]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SetFilter value={activeSet} onChange={setActiveSet} topicId={topicId} />
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="חיפוש מילה / بحث"
              aria-label="חיפוש מילה"
              className="min-h-[40px] rounded-xl border border-[#e4dcf5] bg-white px-3 py-1.5 text-[14px] min-w-[180px]"
            />
            {['all', 'שם עצם', 'פועל', 'שם תואר', 'ביטוי'].map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setPosFilter(pos)}
                className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[12px] font-bold cursor-pointer border transition-colors ${
                  posFilter === pos
                    ? 'bg-[#23143d] text-white border-[#23143d]'
                    : 'bg-white text-[#23143d] border-[#e4dcf5] hover:border-[#06b6d4]'
                }`}
              >
                {pos === 'all' ? 'הכול' : pos}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyHard((v) => !v)}
              aria-pressed={onlyHard}
              className={`min-h-[34px] px-3 py-1 rounded-xl text-[12px] font-bold cursor-pointer border transition-colors ${
                onlyHard
                  ? 'bg-[#fef3c7] text-[#92400e] border-[#f59e0b]'
                  : 'bg-white text-[#5f537a] border-[#e4dcf5] hover:border-[#f59e0b]'
              }`}
            >
              ⭐ לחיזוק ({hardCount})
            </button>
          </div>
        </div>

        <PronunciationPanel word={activeWord} />

        {/* ============================================================
         * MODE 1: INTERACTIVE VISUAL WORD CARDS (DEFAULT!)
         * ========================================================== */}
        {studyMode === 'cards' && (
          <div className="space-y-6">
            {groups.length === 0 ? (
              <div className="bg-white border border-[#e4dcf5] rounded-2xl p-8 text-center text-[#5f537a]">
                {onlyHard && hardCount === 0
                  ? 'עדיין לא סימנתם מילים לחיזוק ⭐. לחצו על הכוכב בכל כרטיס כדי לשמור מילים לחזרה!'
                  : 'לא נמצאו מילים בסינון הנוכחי.'}
              </div>
            ) : (
              groups.map((grp) => {
                const palette = GROUP_ACCENTS[grp.key];
                return (
                  <div key={grp.key} className="space-y-3">
                    <div
                      className="rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border"
                      style={{
                        backgroundColor: palette.bg,
                        borderColor: palette.border,
                        color: palette.text,
                      }}
                    >
                      <div className="font-extrabold text-[16px]">
                        {cfg.sets[grp.key]} · <span className="ar font-semibold">{cfg.setsAr[grp.key]}</span>
                      </div>
                      <span className="text-[12px] font-bold tabular-nums">
                        {grp.items.length} מילים
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {grp.items.map((word) => {
                        const hard = isHard(word.he);
                        const learned = masteredSet.has(word.he);
                        const expanded = !!expandedCards[word.he];
                        const peeked = !!peekedCells[word.he];
                        const hideHe = maskMode === 'hide-he' && !peeked;
                        const hideAr = maskMode === 'hide-ar' && !peeked;

                        return (
                          <motion.div
                            key={word.he}
                            layout
                            whileHover={{ y: -2 }}
                            transition={{ duration: 0.16 }}
                            className={`rounded-2xl bg-white border-2 p-4 flex flex-col gap-2.5 shadow-2xs transition-colors ${
                              learned
                                ? 'border-[#10b981] bg-[#f8fffc]'
                                : activeWord?.he === word.he
                                  ? 'border-[#6d28d9]'
                                  : 'border-[#e4dcf5] hover:border-[#06b6d4]'
                            }`}
                          >
                            {/* Card Top Row: Number, POS, Star & Learned */}
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] font-bold text-[#5f537a] tabular-nums">
                                #{word.idx} · {word.pos}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => toggleHard(word.he)}
                                  aria-label={`סימון ${word.he} לחיזוק`}
                                  className="w-8 h-8 rounded-lg bg-[#f8f7ff] border border-[#e4dcf5] grid place-items-center text-[15px] cursor-pointer hover:border-[#f59e0b]"
                                  title={hard ? 'הסר ממילים לחיזוק' : 'שמור לחיזוק'}
                                >
                                  {hard ? '⭐' : '☆'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMarkLearned(word)}
                                  className={`min-h-[32px] px-2.5 py-0.5 rounded-lg text-[12px] font-bold cursor-pointer border transition-colors ${
                                    learned
                                      ? 'bg-[#ecfdf5] border-[#10b981] text-[#065f46]'
                                      : 'bg-white border-[#e4dcf5] text-[#5f537a] hover:border-[#10b981] hover:text-[#065f46]'
                                  }`}
                                >
                                  {learned ? '✓ למדתי' : 'סמן למדתי'}
                                </button>
                              </div>
                            </div>

                            {/* Card Focal Center: Emoji + Nikud Word + Arabic */}
                            <div className="flex items-center gap-3.5 py-1">
                              <button
                                type="button"
                                onClick={() => handleWordClick(word)}
                                className="w-14 h-14 rounded-2xl bg-[#f8f7ff] border border-[#e4dcf5] grid place-items-center text-[32px] shrink-0 cursor-pointer hover:scale-105 transition-transform"
                                title="לחצו לשמיעת המילה"
                              >
                                {word.e}
                              </button>
                              <div className="min-w-0 flex-1 space-y-0.5">
                                {hideHe ? (
                                  <button
                                    type="button"
                                    onClick={() => togglePeek(word.he)}
                                    className="px-3 py-1 rounded-xl bg-[#f5f3ff] border border-dashed border-[#6d28d9] text-[#5b21b6] text-[13px] font-bold cursor-pointer"
                                  >
                                    👁️ גלה מילה בעברית
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleWordClick(word)}
                                    className="bg-transparent border-0 p-0 text-right text-[23px] font-extrabold text-[#23143d] hover:text-[#6d28d9] cursor-pointer block leading-tight"
                                  >
                                    {word.nq}
                                  </button>
                                )}

                                {hideAr ? (
                                  <button
                                    type="button"
                                    onClick={() => togglePeek(word.he)}
                                    className="px-3 py-0.5 rounded-xl bg-[#ecfeff] border border-dashed border-[#0891b2] text-[#0891b2] text-[13px] font-bold cursor-pointer mt-1"
                                  >
                                    👁️ גלה תרגום בערבית
                                  </button>
                                ) : (
                                  <div className="ar text-[19px] font-bold text-[#0e7490] leading-snug">
                                    {word.ar}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Syllables & Pronunciation Cue */}
                            <div className="text-[12px] text-[#5f537a] bg-[#f8fafc] rounded-xl px-3 py-1.5 flex items-center justify-between gap-2">
                              <span className="truncate">
                                🗣️ {word.syllables} · <span className="ar">{word.phoneticAr}</span>
                              </span>
                            </div>

                            {/* Card Actions Row */}
                            <div className="flex items-center justify-between gap-1.5 pt-1">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleWordClick(word)}
                                  className="min-h-[36px] px-3 py-1 rounded-xl bg-[#0891b2] text-white text-[12px] font-bold cursor-pointer hover:opacity-95"
                                >
                                  🔊 מילה
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSentenceClick(word)}
                                  className="min-h-[36px] px-3 py-1 rounded-xl bg-[#ede9fe] text-[#5b21b6] text-[12px] font-bold cursor-pointer hover:bg-[#ddd6fe]"
                                >
                                  💬 משפט
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleCardExpand(word.he)}
                                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-transparent border-0 text-[12px] font-bold text-[#5f537a] hover:text-[#6d28d9] cursor-pointer"
                              >
                                {expanded ? 'סגור משפט ▴' : 'דוגמה במשפט ▾'}
                              </button>
                            </div>

                            {/* Expandable Context Sentence */}
                            <AnimatePresence>
                              {expanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-2 border-t border-[#e4dcf5] space-y-1 text-[13px]">
                                    <p className="m-0 text-[#23143d] leading-relaxed font-medium">
                                      &ldquo;{word.s}&rdquo;
                                    </p>
                                    <div className="text-[11px] text-[#5f537a] tabular-nums">
                                      פסקה {word.p === 'ה' ? 'האזנה' : word.p} · שאלות במבחן: {word.q}
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ============================================================
         * MODE 2: GUIDED SPOTLIGHT TOUR (ONE WORD AT A TIME)
         * ========================================================== */}
        {studyMode === 'spotlight' && (
          <div className="bg-[#0f172a] text-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-800 max-w-[780px] mx-auto space-y-5">
            {spotlightWord ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-300">
                  <span className="font-bold text-cyan-300">
                    🔦 סיור מילים · {cfg.sets[spotlightWord.g]}
                  </span>
                  <span className="tabular-nums font-bold">
                    מילה {spotlightIdx + 1} מתוך {flatFiltered.length}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-amber-400 to-cyan-400 transition-all duration-300"
                    style={{
                      width: `${Math.round(((spotlightIdx + 1) / Math.max(1, flatFiltered.length)) * 100)}%`,
                    }}
                  />
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={spotlightWord.he}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl bg-[#1e293b] border border-slate-700 p-6 sm:p-8 text-center space-y-3"
                  >
                    <div className="text-[56px] leading-none">{spotlightWord.e}</div>
                    <div className="text-[36px] sm:text-[42px] font-extrabold text-white">
                      {spotlightWord.nq}
                    </div>
                    <div className="ar text-[26px] font-bold text-amber-300">
                      {spotlightWord.ar}
                    </div>
                    <div className="text-[14px] text-cyan-200 font-semibold">
                      🗣️ {spotlightWord.syllables} ·{' '}
                      <span className="ar">{spotlightWord.phoneticAr}</span> · {spotlightWord.pos}
                    </div>

                    <div className="rounded-xl bg-black/25 border border-white/10 p-4 text-[16px] text-slate-100 leading-relaxed max-w-[560px] mx-auto">
                      &ldquo;{spotlightWord.s}&rdquo;
                    </div>

                    <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => handleWordClick(spotlightWord)}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-[15px] cursor-pointer hover:bg-cyan-300"
                      >
                        🔊 שמע מילה
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSentenceClick(spotlightWord)}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-white/10 text-white font-bold text-[15px] cursor-pointer hover:bg-white/20"
                      >
                        💬 שמע במשפט
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkLearned(spotlightWord)}
                        className={`min-h-[44px] px-5 py-2 rounded-xl font-extrabold text-[15px] cursor-pointer transition-colors ${
                          masteredSet.has(spotlightWord.he)
                            ? 'bg-emerald-500 text-white'
                            : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        }`}
                      >
                        {masteredSet.has(spotlightWord.he)
                          ? '✓ המילה נשמרה בזיכרון!'
                          : '✓ סמן כנלמד'}
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={spotlightIdx === 0}
                    onClick={() => {
                      playTap();
                      setSpotlightIdx((i) => Math.max(0, i - 1));
                    }}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-white/10 text-white font-bold cursor-pointer disabled:opacity-35 hover:bg-white/20"
                  >
                    מילה קודמת →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      if (spotlightIdx + 1 < flatFiltered.length) {
                        setSpotlightIdx((i) => i + 1);
                      } else {
                        handlePassToRoom2();
                      }
                    }}
                    className="min-h-[44px] px-6 py-2 rounded-xl bg-gradient-to-l from-emerald-400 to-cyan-400 text-slate-950 font-extrabold cursor-pointer hover:opacity-95"
                  >
                    {spotlightIdx + 1 < flatFiltered.length
                      ? '← המילה הבאה'
                      : '🚪 סיימתי · לחדר 2 ←'}
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center text-slate-300 py-8">לא נמצאו מילים בסינון הנוכחי.</div>
            )}
          </div>
        )}

        {/* ============================================================
         * MODE 3: COMPACT REFERENCE TABLE (OPTIONAL)
         * ========================================================== */}
        {studyMode === 'table' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopyTsv}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white border border-[#e4dcf5] text-[#23143d] text-[13px] font-bold cursor-pointer hover:border-[#06b6d4]"
              >
                {copyNote || '📋 העתקה ל־Word / Excel'}
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-[#e4dcf5] overflow-x-auto shadow-2xs">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#5b21b6] text-white text-[14px]">
                    <th className="py-2.5 px-2.5 text-center font-medium">⭐</th>
                    <th className="py-2.5 px-2.5 text-right font-medium">#</th>
                    <th className="py-2.5 px-2.5 text-right font-medium">מילה בעברית</th>
                    <th className="py-2.5 px-2.5 text-center font-medium">שמע</th>
                    <th className="py-2.5 px-2.5 text-right font-medium">ערבית</th>
                    <th className="py-2.5 px-2.5 text-right font-medium">חלק דיבר</th>
                    <th className="py-2.5 px-2.5 text-right font-medium">המילה בטקסט</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((grp) => (
                    <Fragment key={grp.key}>
                      <tr className="bg-[#f5f3ff] font-bold text-[#5b21b6]">
                        <td colSpan={7} className="py-2 px-3">
                          {cfg.sets[grp.key]} · <span className="ar">{cfg.setsAr[grp.key]}</span>
                        </td>
                      </tr>
                      {grp.items.map((word) => {
                        const hard = isHard(word.he);
                        const peeked = !!peekedCells[word.he];
                        const hideHe = maskMode === 'hide-he' && !peeked;
                        const hideAr = maskMode === 'hide-ar' && !peeked;
                        return (
                          <tr
                            key={word.he}
                            className="border-b border-[#e4dcf5] hover:bg-[#f8f7ff]"
                          >
                            <td className="py-2 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => toggleHard(word.he)}
                                className="bg-transparent border-0 text-lg cursor-pointer"
                              >
                                {hard ? '⭐' : '☆'}
                              </button>
                            </td>
                            <td className="py-2 px-2.5 tabular-nums text-[#5f537a]">{word.idx}</td>
                            <td className="py-2 px-2.5 whitespace-nowrap">
                              {hideHe ? (
                                <button
                                  type="button"
                                  onClick={() => togglePeek(word.he)}
                                  className="px-2.5 py-0.5 rounded-lg bg-[#f5f3ff] border border-dashed border-[#6d28d9] text-[#5b21b6] text-[12px] font-bold cursor-pointer"
                                >
                                  👁️ גלה
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleWordClick(word)}
                                  className="bg-transparent border-0 p-0 text-[19px] font-bold text-[#23143d] hover:text-[#5b21b6] cursor-pointer"
                                >
                                  {word.e} {word.nq}
                                </button>
                              )}
                            </td>
                            <td className="py-2 px-2 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleWordClick(word)}
                                className="w-9 h-9 rounded-full bg-[#06b6d4] text-white inline-flex items-center justify-center cursor-pointer"
                              >
                                🔊
                              </button>
                            </td>
                            <td className="py-2 px-2.5 ar text-[18px]">
                              {hideAr ? (
                                <button
                                  type="button"
                                  onClick={() => togglePeek(word.he)}
                                  className="px-2.5 py-0.5 rounded-lg bg-[#ecfeff] border border-dashed border-[#0891b2] text-[#0891b2] text-[12px] font-bold cursor-pointer"
                                >
                                  👁️ גלה
                                </button>
                              ) : (
                                word.ar
                              )}
                            </td>
                            <td className="py-2 px-2.5 text-[13px]">{word.pos}</td>
                            <td className="py-2 px-2.5 text-[13px] text-[#5f537a]">{word.s}</td>
                          </tr>
                        );
                      })}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================
         * SIGNATURE ROOM 1 -> ROOM 2 GLOWING PORTAL DOORWAY
         * ========================================================== */}
        {onNavigate && (
          <motion.div
            animate={doorEntering ? { scale: 0.98, opacity: 0.85 } : { scale: 1, opacity: 1 }}
            className="rounded-3xl bg-gradient-to-l from-[#0f172a] via-[#1e1b4b] to-[#0f172a] text-white p-5 sm:p-6 border-2 border-amber-400/70 shadow-lg flex flex-col md:flex-row items-center justify-between gap-5"
          >
            <div className="flex items-center gap-4 text-center md:text-right flex-col sm:flex-row">
              <div className="relative w-36 h-24 rounded-2xl overflow-hidden border-2 border-amber-300 bg-slate-900 shrink-0 shadow-md">
                <img
                  src={VISUAL_ASSETS.bannerPortal}
                  alt="שער קסום מחדר 1 לחדר 2"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-amber-400 border-2 border-white grid place-items-center text-[17px] shadow-md">
                  {avatar}
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-[12px] font-bold text-amber-300 flex flex-wrap justify-center sm:justify-start items-center gap-2">
                  <span>שער המעבר · חדר 1 ← חדר 2</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-300">
                    {roomDone
                      ? 'חדר 1 הושלם ✓'
                      : `האזנתם ל־${listenedCount} מילים · למדתם ${learnedInTopicCount}`}
                  </span>
                </div>
                <h3 className="text-[20px] sm:text-[23px] font-extrabold text-white m-0">
                  מוכנים לעבור מהמילים למשחקים?
                </h3>
                <p className="text-[13px] text-slate-300 m-0">
                  עברו דרך השער לחדר 2 (🃏 כרטיסיות חכמות) וקבלו חותמת על חדר 1! נקודות נצברות על כל תשובה נכונה במשחקים.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePassToRoom2}
              className="min-h-[54px] px-7 py-3 rounded-2xl bg-gradient-to-l from-amber-400 via-yellow-300 to-cyan-300 text-slate-950 font-extrabold text-[16px] cursor-pointer shadow-md hover:brightness-105 transition-all whitespace-nowrap shrink-0"
            >
              {doorEntering
                ? '✨ פותח את השער לחדר 2...'
                : '🚪 סיימתי · עברו לחדר 2 (כרטיסיות) ←'}
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
