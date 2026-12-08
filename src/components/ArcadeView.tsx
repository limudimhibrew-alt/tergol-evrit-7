import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  getTaggedWordsForTopic,
  getTopicConfig,
  stampKey,
  type TaggedQuizQuestion,
} from '../data/topics';
import { playStep } from '../lib/sfx';
import { VISUAL_ASSETS } from '../lib/visualAssets';
import type { TopicId, ViewId } from '../types';
import {
  EscapeLocksGame,
  MillionaireLadderGame,
  UnitSortGame,
  WordForgeGame,
} from './NewGamesEngine';

type ArcadeGameId = 'forge' | 'sort' | 'escape' | 'ladder';

const ARCADE_ROOMS: Array<{
  id: ArcadeGameId;
  icon: string;
  title: string;
  ar: string;
  desc: string;
  pts: string;
}> = [
  {
    id: 'forge',
    icon: '🔤',
    title: 'פיצוח המילה',
    ar: 'بناء الكلمة من الحروف',
    desc: 'בונים מילים בעברית מתוך אריחי אותיות מבולבלות עם שמע ורמזים',
    pts: 'עד +90 נק׳',
  },
  {
    id: 'sort',
    icon: '🛰️',
    title: 'חדר המיון',
    ar: 'فرز أقسام الكلام',
    desc: 'ממיינים מילים מהר לשם עצם, פועל או תואר/ביטוי עם רצף ×3',
    pts: 'עד +120 נק׳',
  },
  {
    id: 'escape',
    icon: '🔐',
    title: 'חדר בריחה',
    ar: 'غرفة الهروب · 6 أقفال',
    desc: 'פותחים 6 מנעולים שונים (זוגות, שמע, משפטים ותרגום) כדי לפרוץ את הכספת',
    pts: 'עד +90 נק׳',
  },
  {
    id: 'ladder',
    icon: '👑',
    title: 'סולם המפמ״ר',
    ar: 'سلّم الامتحان · 8 مراحل',
    desc: '8 מדרגות עולות עם 3 גלגלי הצלה: 50:50, שמע והגייה ורמז משפט',
    pts: 'עד +130 נק׳',
  },
];

interface ArcadeViewProps {
  topicId: TopicId;
  avatar: string;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onMasterWords: (words: string[]) => void;
  onNavigate: (view: ViewId) => void;
}

export function ArcadeView({
  topicId,
  avatar,
  onStamp,
  onAddPoints,
  onMasterWords,
  onNavigate,
}: ArcadeViewProps) {
  const [activeGame, setActiveGame] = useState<ArcadeGameId>('forge');
  const [cleared, setCleared] = useState<Record<string, number>>({});

  const topicCfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const words = useMemo(() => getTaggedWordsForTopic(topicId), [topicId]);

  const topicQuizPool: TaggedQuizQuestion[] = useMemo(() => {
    const num: 1 | 2 | 3 =
      topicId === 'topic-3-small-initiative'
        ? 3
        : topicId === 'topic-2-neighborly-relations'
          ? 2
          : 1;
    const emoji = num === 1 ? '🍲' : num === 2 ? '🤝' : '💡';
    return [...topicCfg.fillQuestions, ...topicCfg.labQuestions].map((q) => ({
      ...q,
      topicNum: num,
      topicShort: topicCfg.topicTitle,
      topicEmoji: emoji,
    }));
  }, [topicId, topicCfg]);

  const activeIdx = ARCADE_ROOMS.findIndex((r) => r.id === activeGame);
  const nextGame = ARCADE_ROOMS[(activeIdx + 1) % ARCADE_ROOMS.length];

  const handleRoomComplete = (
    gameId: ArcadeGameId,
    result: { score: number; stars: number; masteredWords: string[] }
  ) => {
    onMasterWords(result.masteredWords);
    setCleared((prev) => {
      const next = { ...prev, [gameId]: Math.max(prev[gameId] || 0, result.stars) };
      if (Object.keys(next).length >= 1) {
        onStamp(stampKey(topicId, 'arcade'));
      }
      return next;
    });
  };

  return (
    <section className="py-6 px-4">
      <div className="max-w-[1060px] mx-auto space-y-5">
        {/* Arcade Header & Overhead 4-Room Corridor */}
        <div className="bg-[#0f172a] text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-md space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-white/15 h-36 sm:h-44">
            <img
              src={VISUAL_ASSETS.bannerArcade}
              alt="ארקייד משחקים צבעוני עם שועל וינשוף"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#0f172a]/90 via-[#0f172a]/60 to-transparent" />
            <div className="absolute inset-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[13px] text-cyan-300 font-bold">
                  {topicCfg.topicLabel} · 4 חדרי משחק חדשים
                </div>
                <h2 className="text-[22px] sm:text-[28px] font-extrabold text-white m-0 mt-0.5 drop-shadow-xs">
                  🕹️ ארקייד המשחקים החדשים
                </h2>
                <p className="text-[13px] sm:text-[14px] text-slate-200 m-0 mt-0.5">
                  עוברים בקלות מחדר לחדר מלמעלה · כל משחק מחזק את מילות היחידה וצובר נקודות!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playStep();
                  onNavigate('challenge');
                }}
                className="min-h-[42px] px-4 py-2 rounded-2xl bg-gradient-to-l from-amber-400 to-orange-500 text-slate-950 font-extrabold text-[14px] cursor-pointer hover:opacity-95 whitespace-nowrap shadow-md"
              >
                🏆 לאתגר 3 היחידות המשולב ←
              </button>
            </div>
          </div>

          {/* Mini Overhead Corridor Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
            {ARCADE_ROOMS.map((room, i) => {
              const isCurrent = room.id === activeGame;
              const stars = cleared[room.id] || 0;
              return (
                <motion.button
                  key={room.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    playStep();
                    setActiveGame(room.id);
                  }}
                  className={`rounded-2xl p-3.5 text-right cursor-pointer border-2 transition-colors flex flex-col gap-1 ${
                    isCurrent
                      ? 'bg-[#1e293b] border-amber-400 text-white shadow-sm'
                      : stars > 0
                        ? 'bg-emerald-950/60 border-emerald-400/60 text-white hover:border-emerald-300'
                        : 'bg-white/5 border-white/10 text-slate-200 hover:border-cyan-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[12px] font-bold">
                    <span className="text-amber-300">{isCurrent ? `${avatar} כאן` : `חדר ${i + 1}`}</span>
                    <span className="text-cyan-300 tabular-nums">
                      {stars > 0 ? '★'.repeat(stars) : room.pts}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[24px] leading-none">{room.icon}</span>
                    <b className="text-[15px] leading-tight">{room.title}</b>
                  </div>
                  <span className="ar text-[12px] text-slate-400">{room.ar}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Active Game Stage */}
        <div>
          {activeGame === 'forge' && (
            <WordForgeGame
              key={`forge-${topicId}`}
              words={words}
              mode="unit"
              onComplete={(r) => handleRoomComplete('forge', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => {
                playStep();
                setActiveGame(nextGame.id);
              }}
              nextRoomLabel={`לחדר הבא: ${nextGame.icon} ${nextGame.title} ←`}
            />
          )}
          {activeGame === 'sort' && (
            <UnitSortGame
              key={`sort-${topicId}`}
              words={words}
              mode="unit"
              onComplete={(r) => handleRoomComplete('sort', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => {
                playStep();
                setActiveGame(nextGame.id);
              }}
              nextRoomLabel={`לחדר הבא: ${nextGame.icon} ${nextGame.title} ←`}
            />
          )}
          {activeGame === 'escape' && (
            <EscapeLocksGame
              key={`escape-${topicId}`}
              words={words}
              mode="unit"
              onComplete={(r) => handleRoomComplete('escape', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => {
                playStep();
                setActiveGame(nextGame.id);
              }}
              nextRoomLabel={`לחדר הבא: ${nextGame.icon} ${nextGame.title} ←`}
            />
          )}
          {activeGame === 'ladder' && (
            <MillionaireLadderGame
              key={`ladder-${topicId}`}
              words={words}
              quizPool={topicQuizPool}
              mode="unit"
              onComplete={(r) => handleRoomComplete('ladder', r)}
              onAddPoints={onAddPoints}
              onNextRoom={() => {
                playStep();
                onNavigate('challenge');
              }}
              nextRoomLabel="עברו לאתגר 3 היחידות 🏆 ←"
            />
          )}
        </div>
      </div>
    </section>
  );
}
