import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  getAllTaggedWords,
  getAllUnitsGrammarAndFillPool,
  TOPICS_CATALOG,
} from '../data/topics';
import { playStep, playTap } from '../lib/sfx';
import { speakLine } from '../lib/tts';
import { VISUAL_ASSETS } from '../lib/visualAssets';
import type { ChallengeRoomRecord, ViewId } from '../types';
import {
  BossBlitzGame,
  EscapeLocksGame,
  MillionaireLadderGame,
  UnitSortGame,
  WordForgeGame,
} from './NewGamesEngine';

type ChallengeRoomId = 'ch-forge' | 'ch-sort' | 'ch-escape' | 'ch-ladder' | 'ch-boss';

const CHALLENGE_ROOMS: Array<{
  id: ChallengeRoomId;
  num: number;
  icon: string;
  title: string;
  ar: string;
  reward: number;
  desc: string;
}> = [
  {
    id: 'ch-forge',
    num: 1,
    icon: '🔤',
    title: 'חדר 1 · פיצוח המילה',
    ar: 'بناء الكلمات · الوحدات الثلاث',
    reward: 40,
    desc: '6 מילים מעורבבות משלוש היחידות — בנו כל מילה מאותיות מבולבלות',
  },
  {
    id: 'ch-sort',
    num: 2,
    icon: '🛰️',
    title: 'חדר 2 · מיון 3 היחידות',
    ar: 'فرز كلمات الوحدات الثلاث',
    reward: 45,
    desc: 'שייכו כל מילה ליחידה הנכונה: מאכלים, שכנות או יוזמה קטנה!',
  },
  {
    id: 'ch-escape',
    num: 3,
    icon: '🔐',
    title: 'חדר 3 · גשר 6 המנעולים',
    ar: 'غرفة الهروب الكبرى',
    reward: 50,
    desc: 'פתחו 6 מנעולי שמע, זוגות והקשר מכל 120 המילים',
  },
  {
    id: 'ch-ladder',
    num: 4,
    icon: '👑',
    title: 'חדר 4 · סולם המפמ״ר',
    ar: 'سلّم التحدّي · 8 مراحل',
    reward: 65,
    desc: '8 שאלות עולות באוצר מילים ולשון מכל 3 היחידות עם 3 גלגלי הצלה',
  },
  {
    id: 'ch-boss',
    num: 5,
    icon: '🐉',
    title: 'חדר 5 · קרב הבוס',
    ar: 'معركة البطل · 120 كلمة',
    reward: 100,
    desc: 'מרתון 12 המגנים — 4 מילים מכל יחידה להוכחת מוכנות מלאה למבחן!',
  },
];

interface ChallengeArenaViewProps {
  avatar: string;
  studentName: string;
  totalPoints: number;
  challengeRooms: Record<string, ChallengeRoomRecord>;
  masteredWords: string[];
  onRoomComplete: (
    roomId: string,
    result: { score: number; stars: number; masteredWords: string[] }
  ) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
  onNavigate: (view: ViewId) => void;
}

export function ChallengeArenaView({
  avatar,
  studentName,
  totalPoints,
  challengeRooms,
  masteredWords,
  onRoomComplete,
  onAddPoints,
  onOpenWorksheet,
  onNavigate,
}: ChallengeArenaViewProps) {
  const allWords = useMemo(() => getAllTaggedWords(), []);
  const allQuizPool = useMemo(() => getAllUnitsGrammarAndFillPool(), []);

  // Pick first unfinished room by default
  const initialRoom: ChallengeRoomId = useMemo(() => {
    const firstOpen = CHALLENGE_ROOMS.find((r) => !challengeRooms[r.id]?.completed);
    return firstOpen ? firstOpen.id : 'ch-boss';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeRoom, setActiveRoom] = useState<ChallengeRoomId>(initialRoom);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultUnitFilter, setVaultUnitFilter] = useState<0 | 1 | 2 | 3>(0);

  const clearedCount = CHALLENGE_ROOMS.filter((r) => challengeRooms[r.id]?.completed).length;
  const totalStars = CHALLENGE_ROOMS.reduce((acc, r) => acc + (challengeRooms[r.id]?.stars || 0), 0);
  const allCleared = clearedCount === CHALLENGE_ROOMS.length;

  const activeIdx = CHALLENGE_ROOMS.findIndex((r) => r.id === activeRoom);
  const nextRoom = activeIdx < CHALLENGE_ROOMS.length - 1 ? CHALLENGE_ROOMS[activeIdx + 1] : null;

  const masteredSet = useMemo(() => new Set(masteredWords), [masteredWords]);

  const unitCounts = useMemo(() => {
    return [1, 2, 3].map((num) => {
      const unitWords = allWords.filter((w) => w.topicNum === num);
      const done = unitWords.filter((w) => masteredSet.has(w.he)).length;
      return { num, total: unitWords.length, done };
    });
  }, [allWords, masteredSet]);

  const filteredVaultWords = useMemo(() => {
    if (vaultUnitFilter === 0) return allWords;
    return allWords.filter((w) => w.topicNum === vaultUnitFilter);
  }, [allWords, vaultUnitFilter]);

  const handleEnterRoom = (id: ChallengeRoomId) => {
    playStep();
    setActiveRoom(id);
  };

  return (
    <section className="py-6 px-4">
      <div className="max-w-[1100px] mx-auto space-y-6">
        {/* Top-Down 5-Room Challenge Corridor Hero */}
        <div className="bg-gradient-to-b from-[#0b1224] to-[#131d3b] text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-lg space-y-5">
          <div className="relative rounded-2xl overflow-hidden border border-white/15 h-40 sm:h-48">
            <img
              src={VISUAL_ASSETS.bannerCastle}
              alt="מפת אי האתגר המשולב של 3 היחידות"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1224] via-[#0b1224]/55 to-transparent" />
            <div className="absolute inset-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[13px] font-bold text-amber-300 flex flex-wrap items-center gap-2">
                  <span>🍲 מאכלים מסורתיים</span>
                  <span aria-hidden="true">·</span>
                  <span>🤝 יחסי שכנות</span>
                  <span aria-hidden="true">·</span>
                  <span>💡 יוזמה קטנה</span>
                </div>
                <h2 className="text-[22px] sm:text-[30px] font-extrabold text-white m-0 drop-shadow-xs">
                  🏆 דף האתגר המשולב · 3 היחידות ביחד
                </h2>
                <p className="text-[13px] sm:text-[14px] text-slate-200 m-0">
                  עברו מחדר לחדר באי הבריחה של 120 מילות המפמ״ר — או קפצו מלמעלה לכל חדר שתבחרו!
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 bg-[#0b1224]/85 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-2.5 text-center">
                <div>
                  <div className="text-[11px] text-slate-300">חדרים שהושלמו</div>
                  <div className="text-[19px] font-extrabold text-emerald-300 tabular-nums">
                    {clearedCount}/5
                  </div>
                </div>
                <div className="w-px h-8 bg-white/15" />
                <div>
                  <div className="text-[11px] text-slate-300">כוכבי אתגר</div>
                  <div className="text-[19px] font-extrabold text-amber-300 tabular-nums">
                    ★ {totalStars}/15
                  </div>
                </div>
                <div className="w-px h-8 bg-white/15" />
                <div>
                  <div className="text-[11px] text-slate-300">מילים בזיכרון</div>
                  <div className="text-[19px] font-extrabold text-cyan-300 tabular-nums">
                    {masteredSet.size}/120
                  </div>
                </div>
                <div className="w-px h-8 bg-white/15" />
                <div>
                  <div className="text-[11px] text-slate-300">סך הניקוד</div>
                  <div className="text-[19px] font-extrabold text-white tabular-nums">
                    ⭐ {totalPoints}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bird's-Eye 5-Room Walking Corridor */}
          <div className="relative pt-8 pb-2">
            {/* Corridor Track Line */}
            <div
              className="hidden md:block absolute top-[68px] right-[8%] left-[8%] h-3 rounded-full bg-slate-800 border border-slate-700 overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="h-full bg-gradient-to-l from-cyan-400 via-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${Math.max(12, (activeIdx / (CHALLENGE_ROOMS.length - 1)) * 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 relative z-10">
              {CHALLENGE_ROOMS.map((room, idx) => {
                const rec = challengeRooms[room.id];
                const isCurrent = room.id === activeRoom;
                const done = !!rec?.completed;
                const isBoss = room.id === 'ch-boss';
                return (
                  <div key={room.id} className="relative flex flex-col items-center">
                    {/* Floating Avatar Above Current Room */}
                    {isCurrent && (
                      <motion.div
                        layoutId="challenge-avatar"
                        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        className="absolute -top-9 z-20 w-10 h-10 rounded-full bg-amber-400 border-2 border-white shadow-lg grid place-items-center text-[22px]"
                        aria-hidden="true"
                      >
                        {avatar}
                      </motion.div>
                    )}

                    <motion.button
                      type="button"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleEnterRoom(room.id)}
                      className={`w-full rounded-2xl p-3 text-center cursor-pointer border-2 transition-all flex flex-col items-center gap-1 ${
                        isCurrent
                          ? 'bg-[#1e293b] border-amber-400 shadow-lg ring-2 ring-amber-400/30'
                          : isBoss
                            ? 'bg-gradient-to-b from-amber-500/20 to-rose-950/60 border-amber-400/60 hover:border-amber-300'
                            : done
                              ? 'bg-emerald-950/75 border-emerald-400/70 hover:border-emerald-300'
                              : 'bg-white/5 border-white/15 hover:border-cyan-400/70'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full text-[11px] font-bold tabular-nums">
                        <span className={done ? 'text-emerald-300' : 'text-amber-300'}>
                          +{room.reward} נק׳
                        </span>
                        <span className="text-slate-300">
                          {done ? '★'.repeat(rec.stars || 1) : `#${idx + 1}`}
                        </span>
                      </div>
                      <span className="text-[28px] leading-none my-0.5">{room.icon}</span>
                      <b className="text-[13px] text-white leading-tight">{room.title}</b>
                      <span className="ar text-[11px] text-slate-300 line-clamp-1">{room.ar}</span>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grand Champion Banner when all 5 rooms are cleared */}
          {allCleared && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-gradient-to-l from-amber-400/20 via-emerald-400/15 to-cyan-400/20 border border-amber-300/60 p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-[36px]">🏅</span>
                <div>
                  <b className="text-[18px] text-amber-200 block">
                    כל הכבוד{studentName ? `, ${studentName}` : ''}! השלמתם את כל 5 חדרי אתגר 3 היחידות!
                  </b>
                  <span className="text-[13px] text-slate-200">
                    צברתם {totalStars} כוכבי אתגר ואתם מוכנים למבחן המפמ״ר!
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorksheet('all-vocab')}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-[13px] cursor-pointer hover:bg-amber-300"
              >
                🖨️ הדפסת כל 120 המילים לחזרה
              </button>
            </motion.div>
          )}
        </div>

        {/* Active Room Description Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="text-[14px] text-[var(--soft)]">
            <b className="text-[var(--ink)]">{CHALLENGE_ROOMS[activeIdx].title}:</b>{' '}
            {CHALLENGE_ROOMS[activeIdx].desc}
          </div>
          <div className="flex items-center gap-2">
            {activeIdx > 0 && (
              <button
                type="button"
                onClick={() => handleEnterRoom(CHALLENGE_ROOMS[activeIdx - 1].id)}
                className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-[var(--line)] text-[13px] font-bold text-[var(--ink)] cursor-pointer hover:border-[#6d28d9]"
              >
                חדר קודם →
              </button>
            )}
            {nextRoom && (
              <button
                type="button"
                onClick={() => handleEnterRoom(nextRoom.id)}
                className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-[var(--line)] text-[13px] font-bold text-[#6d28d9] cursor-pointer hover:border-[#6d28d9]"
              >
                ← דלג ל{nextRoom.title}
              </button>
            )}
          </div>
        </div>

        {/* Active Challenge Game Room */}
        <div>
          {activeRoom === 'ch-forge' && (
            <WordForgeGame
              key="ch-forge"
              words={allWords}
              mode="all-units"
              onComplete={(r) => onRoomComplete('ch-forge', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => handleEnterRoom('ch-sort')}
              nextRoomLabel="לחדר 2 · מיון 3 היחידות ←"
            />
          )}
          {activeRoom === 'ch-sort' && (
            <UnitSortGame
              key="ch-sort"
              words={allWords}
              mode="all-units"
              onComplete={(r) => onRoomComplete('ch-sort', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => handleEnterRoom('ch-escape')}
              nextRoomLabel="לחדר 3 · גשר 6 המנעולים ←"
            />
          )}
          {activeRoom === 'ch-escape' && (
            <EscapeLocksGame
              key="ch-escape"
              words={allWords}
              mode="all-units"
              onComplete={(r) => onRoomComplete('ch-escape', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => handleEnterRoom('ch-ladder')}
              nextRoomLabel="לחדר 4 · סולם המפמ״ר ←"
            />
          )}
          {activeRoom === 'ch-ladder' && (
            <MillionaireLadderGame
              key="ch-ladder"
              words={allWords}
              quizPool={allQuizPool}
              mode="all-units"
              onComplete={(r) => onRoomComplete('ch-ladder', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => handleEnterRoom('ch-boss')}
              nextRoomLabel="לחדר 5 · קרב הבוס 🐉 ←"
            />
          )}
          {activeRoom === 'ch-boss' && (
            <BossBlitzGame
              key="ch-boss"
              words={allWords}
              mode="all-units"
              onComplete={(r) => onRoomComplete('ch-boss', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => onNavigate('exam')}
              nextRoomLabel="מוכנים למבחן הדמה המלא 📝 ←"
            />
          )}
        </div>

        {/* 120-Word Exam Memory Bank Progress Tracker */}
        <div className="bg-white border border-[var(--line)] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[19px] font-extrabold text-[var(--ink)] m-0">
                📚 מד זיכרון ל־120 מילות המפמ״ר (3 יחידות)
              </h3>
              <p className="text-[13px] text-[var(--soft)] m-0 mt-0.5">
                כל מילה שפותרים במשחקים נצבעת בירוק — לחצו על כל מילה כדי לשמוע אותה ולחזור עליה לפני המבחן.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenWorksheet('all-vocab')}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--line)] text-[var(--ink)] text-[13px] font-bold cursor-pointer hover:border-[#6d28d9]"
              >
                🖨️ מאגר 120 המילים להדפסה
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setVaultOpen((v) => !v);
                }}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#6d28d9] text-white text-[13px] font-bold cursor-pointer hover:opacity-95"
              >
                {vaultOpen ? 'הסתר לוח מילים ▴' : 'פתח לוח 120 המילים ▾'}
              </button>
            </div>
          </div>

          {/* 3-Unit Mastery Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {unitCounts.map((u, i) => {
              const t = TOPICS_CATALOG[i];
              const pct = Math.round((u.done / u.total) * 100);
              const icons = ['🍲', '🤝', '💡'];
              return (
                <div
                  key={u.num}
                  className="rounded-2xl bg-[var(--bg)] border border-[var(--line)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-[13px] font-bold">
                    <span>
                      {icons[i]} {t.shortTitle}
                    </span>
                    <span className="tabular-nums text-[#6d28d9]">
                      {u.done}/{u.total}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white border border-[var(--line)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: t.accentColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {vaultOpen && (
            <div className="space-y-3 pt-2 border-t border-[var(--line)]">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { v: 0 as const, label: 'כל 120 המילים' },
                  { v: 1 as const, label: '🍲 יחידה 1 (40)' },
                  { v: 2 as const, label: '🤝 יחידה 2 (40)' },
                  { v: 3 as const, label: '💡 יחידה 3 (40)' },
                ].map((tab) => (
                  <button
                    key={tab.v}
                    type="button"
                    onClick={() => setVaultUnitFilter(tab.v)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl text-[13px] font-bold cursor-pointer border transition-colors ${
                      vaultUnitFilter === tab.v
                        ? 'bg-[#0f172a] text-white border-[#0f172a]'
                        : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#6d28d9]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[360px] overflow-y-auto p-1">
                {filteredVaultWords.map((w) => {
                  const known = masteredSet.has(w.he);
                  return (
                    <button
                      key={`${w.topicNum}-${w.he}`}
                      type="button"
                      onClick={() => speakLine({ text: w.nq, voice: 'airy' }).catch(() => {})}
                      className={`rounded-xl px-3 py-2 text-right border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        known
                          ? 'bg-[#ecfdf5] border-[#6ee7b7] text-[#065f46]'
                          : 'bg-white border-[var(--line)] text-[var(--ink)] hover:border-[#0891b2]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[15px] truncate">
                          {w.e} {w.nq}
                        </div>
                        <div className="ar text-[13px] text-[var(--soft)] truncate">{w.ar}</div>
                      </div>
                      <span className="text-[13px] shrink-0">{known ? '✓' : '🔊'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
