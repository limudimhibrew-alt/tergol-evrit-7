import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { STAMP_KEYS, TOPICS_CATALOG, stampKey } from '../data/topics';
import { isSfxMuted, playStep, playTap, playUnlock, toggleSfxMute } from '../lib/sfx';
import { VISUAL_ASSETS } from '../lib/visualAssets';
import type { ChallengeRoomRecord, TopicId, ViewId } from '../types';

export const AVATAR_CHOICES = [
  { id: '🧑‍🎓', label: 'חוקר/ת' },
  { id: '🦊', label: 'שועל חכם' },
  { id: '🦉', label: 'ינשוף' },
  { id: '🚀', label: 'חללית' },
  { id: '🤖', label: 'רובוט' },
  { id: '🦁', label: 'אריה' },
] as const;

export interface MapRoomDef {
  id: ViewId;
  title: string;
  ar: string;
  icon: string;
  pts: number;
  wing: string;
  desc: string;
  color: string;
  /** Percentage coordinates on the 1000x520 top-down floorplan */
  x: number;
  y: number;
  stampCheckKey?: string;
}

export function getMapRooms(topicId: TopicId): MapRoomDef[] {
  const raceTitle =
    topicId === 'topic-3-small-initiative'
      ? 'מרוץ היוזמה'
      : topicId === 'topic-2-neighborly-relations'
        ? 'מרוץ השכונה'
        : 'מרוץ השוק';

  const listenTitle =
    topicId === 'topic-3-small-initiative'
      ? 'אולפן יוזמות'
      : topicId === 'topic-2-neighborly-relations'
        ? 'אולפן שכנות'
        : 'אולפן האזנה';

  return [
    // Row 1 (Top wing — right to left: Rooms 1-4)
    {
      id: 'vocab',
      title: 'חדר המילים',
      ar: 'غرفة المفردات',
      icon: '🎴',
      pts: 20,
      wing: 'אגף ההיכרות',
      desc: '40 מילות המיקוד בכרטיסי קסם, סיור מילים ושער מעבר לחדר 2',
      color: '#7c3aed',
      x: 86,
      y: 22,
      stampCheckKey: 'vocab',
    },
    {
      id: 'flash',
      title: 'חדר כרטיסיות',
      ar: 'بطاقات المراجعة',
      icon: '🃏',
      pts: 20,
      wing: 'אגף ההיכרות',
      desc: 'היפוך כרטיסיות חכמות עם שמע והגייה',
      color: '#06b6d4',
      x: 62,
      y: 22,
      stampCheckKey: 'flash',
    },
    {
      id: 'hear',
      title: 'חדר השמע',
      ar: 'اسمع واختر',
      icon: '👂',
      pts: 20,
      wing: 'אגף ההיכרות',
      desc: 'שומעים מילה בעברית ובוחרים את האיור הנכון',
      color: '#8b5cf6',
      x: 38,
      y: 22,
      stampCheckKey: 'hear',
    },
    {
      id: 'memory',
      title: 'חדר הזיכרון',
      ar: 'لعبة الذاكرة',
      icon: '🧠',
      pts: 20,
      wing: 'מתחם המשחקים',
      desc: 'התאמת זוגות עברית–ערבית לפיצוח הלוח',
      color: '#0d9488',
      x: 14,
      y: 22,
      stampCheckKey: 'memory',
    },

    // Row 2 (Middle wing — left to right serpentine corridor: Rooms 5-8)
    {
      id: 'race',
      title: raceTitle,
      ar: 'سباق السرعة',
      icon: '⏱️',
      pts: 25,
      wing: 'מתחם המשחקים',
      desc: '60 שניות נגד השעון — צברו כמה שיותר מילים!',
      color: '#0891b2',
      x: 14,
      y: 54,
      stampCheckKey: 'race',
    },
    {
      id: 'crossword',
      title: 'תשבץ המילים',
      ar: 'الكلمات المتقاطعة',
      icon: '🧩',
      pts: 30,
      wing: 'מתחם המשחקים',
      desc: 'תשבץ עברי אמיתי (מאוזן ומאונך) עם 3 לוחות לכל יחידה!',
      color: '#0f766e',
      x: 38,
      y: 54,
      stampCheckKey: 'crossword',
    },
    {
      id: 'arcade',
      title: 'ארקייד 4 משחקים',
      ar: 'صالة الألعاب الجديدة',
      icon: '🕹️',
      pts: 40,
      wing: 'מתחם המשחקים',
      desc: 'פיצוח המילה · חדר המיון · 6 מנעולי בריחה · סולם המפמ״ר',
      color: '#ea580c',
      x: 62,
      y: 54,
      stampCheckKey: 'arcade',
    },
    {
      id: 'fill',
      title: 'חדר ההשלמות',
      ar: 'أكمل النصّ',
      icon: '✍️',
      pts: 20,
      wing: 'אגף המפמ״ר',
      desc: 'השלמת מילים מתוך סיפור היחידה',
      color: '#6d28d9',
      x: 86,
      y: 54,
      stampCheckKey: 'fill',
    },

    // Row 3 (Bottom Grand Wing — right to left toward Grand Challenge Boss: Rooms 9-12)
    {
      id: 'lab',
      title: 'מעבדת הלשון',
      ar: 'مختبر اللغة',
      icon: '🧪',
      pts: 25,
      wing: 'אגף המפמ״ר',
      desc: 'שורשים, יחיד–רבים, מילות קישור והתאמה',
      color: '#059669',
      x: 86,
      y: 84,
      stampCheckKey: 'lab',
    },
    {
      id: 'listen',
      title: listenTitle,
      ar: 'أستوديو الاستماع',
      icon: '🎧',
      pts: 30,
      wing: 'אגף המפמ״ר',
      desc: '4 קטעי האזנה + 2 מבחני האזנה דמה מפמ״ר',
      color: '#0284c7',
      x: 62,
      y: 84,
      stampCheckKey: 'l1',
    },
    {
      id: 'exam',
      title: 'חדר מבחן הדמה',
      ar: 'قاعة الامتحان التجريبي',
      icon: '📝',
      pts: 50,
      wing: 'קו הסיום',
      desc: 'מבחן מפמ״ר מלא בן 30 שאלות עם ציון מיידי',
      color: '#5b21b6',
      x: 38,
      y: 84,
      stampCheckKey: 'exam',
    },
    {
      id: 'challenge',
      title: 'אתגר 3 היחידות',
      ar: 'قاعة تحدّي الوحدات الثلاث',
      icon: '🏆',
      pts: 100,
      wing: 'שיא האתגר · 120 מילים',
      desc: 'מבוך 5 חדרי בריחה המשלב את כל 3 היחידות ביחד!',
      color: '#d97706',
      x: 14,
      y: 84,
      stampCheckKey: 'challenge',
    },
  ];
}

interface AdventureMapProps {
  topicId: TopicId;
  stamps: Record<string, boolean>;
  challengeRooms?: Record<string, ChallengeRoomRecord>;
  points: number;
  masteredWordsCount: number;
  avatar: string;
  onSelectAvatar: (avatar: string) => void;
  onSelectTopic: (topicId: TopicId) => void;
  onNavigate: (view: ViewId) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function AdventureMap({
  topicId,
  stamps,
  challengeRooms = {},
  points,
  masteredWordsCount,
  avatar,
  onSelectAvatar,
  onSelectTopic,
  onNavigate,
  onOpenWorksheet,
}: AdventureMapProps) {
  const rooms = useMemo(() => getMapRooms(topicId), [topicId]);
  const [muted, setMuted] = useState(isSfxMuted);

  const isRoomCompleted = (room: MapRoomDef): boolean => {
    if (room.id === 'challenge') {
      const done = Object.values(challengeRooms).filter((r) => r.completed).length;
      return done >= 5;
    }
    if (!room.stampCheckKey) return false;
    return !!stamps[stampKey(topicId, room.stampCheckKey)];
  };

  // Start avatar on the first uncompleted station
  const recommendedIdx = useMemo(() => {
    const idx = rooms.findIndex((r) => r.stampCheckKey && !isRoomCompleted(r));
    return idx === -1 ? rooms.length - 1 : idx;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, stamps, challengeRooms]);

  const [avatarIdx, setAvatarIdx] = useState<number>(recommendedIdx);

  useEffect(() => {
    setAvatarIdx(recommendedIdx);
  }, [topicId, recommendedIdx]);

  const selectedRoom = rooms[avatarIdx] || rooms[0];
  const challengeClearedCount = Object.values(challengeRooms).filter((r) => r.completed).length;
  const topicCompletedCount = STAMP_KEYS.filter((k) => !!stamps[stampKey(topicId, k)]).length;

  const moveAvatarTo = (nextIdx: number, enterImmediately = false) => {
    const bounded = Math.max(0, Math.min(rooms.length - 1, nextIdx));
    setAvatarIdx(bounded);
    playStep();
    if (enterImmediately) {
      window.setTimeout(() => {
        onNavigate(rooms[bounded].id);
      }, 260);
    }
  };

  // Keyboard navigation (Arrow keys / WASD + Enter to enter room)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setAvatarIdx((prev) => {
          const next = (prev + 1) % rooms.length;
          playStep();
          return next;
        });
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setAvatarIdx((prev) => {
          const next = (prev - 1 + rooms.length) % rooms.length;
          playStep();
          return next;
        });
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setAvatarIdx((prev) => {
          const next = Math.min(rooms.length - 1, prev + 4);
          playStep();
          return next;
        });
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setAvatarIdx((prev) => {
          const next = Math.max(0, prev - 4);
          playStep();
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rooms.length]);

  const activeTopic = TOPICS_CATALOG.find((t) => t.id === topicId) || TOPICS_CATALOG[0];

  return (
    <div className="bg-[#0b1224] text-white rounded-3xl border border-slate-800 shadow-lg overflow-hidden">
      {/* Top Control Deck ("מלמעלה אפשר לעבור בין היחידות והחדרים") */}
      <div className="bg-[#111c36] border-b border-white/10 px-4 sm:px-6 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-13 h-13 rounded-2xl overflow-hidden border-2 border-amber-300 bg-[#fffbeb] shadow-md shrink-0">
              <img
                src={VISUAL_ASSETS.mascotCheer}
                alt="השועל המלווה של מסע החדרים"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-[20px] sm:text-[23px] font-extrabold text-white m-0">
                🗺️ מסע החדרים · מבט מלמעלה
              </h3>
              <p className="text-[13px] text-slate-300 m-0 mt-0.5">
                עוברים מחדר לחדר על המפה או מדלגים ישירות מלמעלה · כל תחנה שמסיימים צוברת נקודות!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Avatar Picker */}
            <div
              className="flex items-center gap-1 bg-slate-900/80 border border-white/10 rounded-xl p-1"
              aria-label="בחירת דמות שחקן"
            >
              {AVATAR_CHOICES.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  title={av.label}
                  onClick={() => {
                    playTap();
                    onSelectAvatar(av.id);
                  }}
                  className={`w-8 h-8 rounded-lg text-[18px] grid place-items-center cursor-pointer transition-transform ${
                    avatar === av.id
                      ? 'bg-amber-400 scale-105 shadow-xs'
                      : 'hover:bg-white/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  {av.id}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMuted(toggleSfxMute())}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-slate-900/80 border border-white/10 text-[13px] text-slate-200 font-bold cursor-pointer hover:border-cyan-400 whitespace-nowrap"
            >
              {muted ? '🔇 צלילים כבויים' : '🔊 צלילי משחק'}
            </button>
          </div>
        </div>

        {/* Overhead Quick Unit + Grand Challenge Warp Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {TOPICS_CATALOG.map((t, i) => {
              const active = t.id === topicId;
              const emojis = ['🍲', '🤝', '💡'];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playStep();
                    onSelectTopic(t.id);
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'bg-white text-[#0f172a] border-white shadow-xs'
                      : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/15'
                  }`}
                >
                  {emojis[i]} {t.numberLabel}: {t.shortTitle}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                playStep();
                onNavigate('challenge');
              }}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-[13px] font-extrabold bg-gradient-to-l from-amber-500 to-orange-500 text-slate-950 border border-amber-300 cursor-pointer hover:opacity-95 whitespace-nowrap shadow-xs"
            >
              🏆 אתגר 3 היחידות ({challengeClearedCount}/5)
            </button>
          </div>

          <div className="flex items-center gap-3 text-[13px] text-slate-300 font-bold tabular-nums">
            <span className="text-amber-300">⭐ {points} נק׳</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-300">
              ✓ {topicCompletedCount}/{STAMP_KEYS.length} תחנות
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-cyan-300">📖 {masteredWordsCount}/120 מילים</span>
          </div>
        </div>

        {/* Overhead Direct Room Warp Pills (Single-row scrollable) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-[12px] text-slate-400 shrink-0 ml-1">מעבר מהיר לחדר:</span>
          {rooms.map((r, idx) => {
            const done = isRoomCompleted(r);
            const current = idx === avatarIdx;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => moveAvatarTo(idx, true)}
                className={`shrink-0 whitespace-nowrap min-h-[34px] px-2.5 py-1 rounded-lg text-[12px] font-bold cursor-pointer border transition-colors ${
                  current
                    ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                    : done
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/30'
                      : 'bg-white/5 text-slate-200 border-white/10 hover:border-cyan-400/60'
                }`}
              >
                {r.icon} {r.title} {done ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Bird's-Eye Campus Board */}
      <div className="relative p-3 sm:p-5 bg-[#0b1224]">
        <div
          className="relative w-full aspect-[16/10] sm:aspect-[16/8.6] min-h-[420px] rounded-2xl border border-slate-700/80 overflow-hidden select-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(56,189,248,0.12), transparent 45%), radial-gradient(circle at 80% 80%, rgba(139,92,246,0.14), transparent 45%), linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 100% 100%, 36px 36px, 36px 36px',
            backgroundColor: '#0f172a',
          }}
        >
          {/* SVG Top-Down Corridors & Wing Labels */}
          <svg
            viewBox="0 0 1000 540"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {/* Outer architectural wing frames */}
            <rect
              x="28"
              y="26"
              width="944"
              height="148"
              rx="22"
              fill="rgba(30,41,59,0.35)"
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="2"
              strokeDasharray="8 6"
            />
            <rect
              x="28"
              y="196"
              width="944"
              height="150"
              rx="22"
              fill="rgba(30,41,59,0.35)"
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="2"
              strokeDasharray="8 6"
            />
            <rect
              x="28"
              y="368"
              width="944"
              height="146"
              rx="22"
              fill="rgba(245,158,11,0.07)"
              stroke="rgba(251,191,36,0.28)"
              strokeWidth="2"
              strokeDasharray="8 6"
            />

            {/* Connecting Hallway Path (Serpentine S-route connecting all 11 rooms) */}
            <polyline
              points={rooms.map((r) => `${r.x * 10},${r.y * 5.4}`).join(' ')}
              fill="none"
              stroke="#1e293b"
              strokeWidth="26"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={rooms.map((r) => `${r.x * 10},${r.y * 5.4}`).join(' ')}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
              strokeDasharray="10 10"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />

            {/* Glowing completed segment trail */}
            {avatarIdx > 0 && (
              <polyline
                points={rooms
                  .slice(0, avatarIdx + 1)
                  .map((r) => `${r.x * 10},${r.y * 5.4}`)
                  .join(' ')}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.85"
              />
            )}
          </svg>

          {/* Subtle Top-Right Floor Wing Watermark Labels (readable small metadata) */}
          <div className="absolute top-2 right-5 text-[11px] font-bold text-slate-400 pointer-events-none">
            אגף א׳ · היכרות ושמע ({activeTopic.shortTitle})
          </div>
          <div className="absolute top-[37.5%] right-5 text-[11px] font-bold text-slate-400 pointer-events-none">
            אגף ב׳ · משחקים ולשון
          </div>
          <div className="absolute top-[69%] right-5 text-[11px] font-bold text-amber-300/90 pointer-events-none">
            אגף ג׳ · אולפן, מבחן הדמה והיכל 3 היחידות
          </div>

          {/* Interactive Top-Down Rooms */}
          {rooms.map((room, idx) => {
            const done = isRoomCompleted(room);
            const isSelected = idx === avatarIdx;
            const isBoss = room.id === 'challenge';
            return (
              <motion.button
                key={room.id}
                type="button"
                onClick={() => moveAvatarTo(idx, false)}
                onDoubleClick={() => moveAvatarTo(idx, true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                style={{
                  left: `${room.x}%`,
                  top: `${room.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute w-[116px] sm:w-[144px] rounded-2xl px-2.5 py-2 text-center cursor-pointer transition-all border-2 flex flex-col items-center gap-0.5 shadow-md ${
                  isSelected
                    ? 'bg-[#1e293b] border-amber-400 shadow-amber-500/20 z-20 ring-2 ring-amber-400/40'
                    : isBoss
                      ? 'bg-gradient-to-b from-amber-500/25 to-orange-950/80 border-amber-400/70 hover:border-amber-300 z-10'
                      : done
                        ? 'bg-emerald-950/85 border-emerald-400/80 hover:border-emerald-300 z-10'
                        : 'bg-[#162038]/95 border-slate-600/80 hover:border-cyan-400 z-10'
                }`}
              >
                <div className="flex items-center justify-between w-full text-[11px] font-bold tabular-nums">
                  <span
                    className={
                      done
                        ? 'text-emerald-300'
                        : isBoss
                          ? 'text-amber-300'
                          : 'text-cyan-300'
                    }
                  >
                    +{room.pts}
                  </span>
                  <span className="text-slate-300">
                    {done ? '✓' : `#${idx + 1}`}
                  </span>
                </div>
                <span className="text-[24px] sm:text-[28px] leading-none my-0.5">{room.icon}</span>
                <span className="text-[12px] sm:text-[13px] font-extrabold text-white leading-tight line-clamp-1">
                  {room.title}
                </span>
              </motion.button>
            );
          })}

          {/* Animated Walking Student Avatar (Glides between rooms!) */}
          <motion.div
            animate={{
              left: `${selectedRoom.x}%`,
              top: `${selectedRoom.y - 10}%`,
            }}
            transition={{ type: 'spring', stiffness: 210, damping: 22 }}
            style={{ transform: 'translate(-50%, -50%)' }}
            className="absolute z-30 pointer-events-none flex flex-col items-center"
            aria-hidden="true"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-11 h-11 rounded-full bg-amber-400 border-2 border-white shadow-lg grid place-items-center text-[24px]"
            >
              {avatar}
            </motion.div>
            <div className="w-6 h-1.5 rounded-full bg-black/50 mt-0.5" />
          </motion.div>
        </div>

        {/* Selected Room Launch Dock */}
        <div className="mt-3 rounded-2xl bg-[#111c36] border border-white/10 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-right w-full md:w-auto">
            <div
              className="w-14 h-14 rounded-2xl grid place-items-center text-[30px] shrink-0 border border-white/15"
              style={{ backgroundColor: `${selectedRoom.color}33` }}
            >
              {selectedRoom.icon}
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-300">
                <span>{selectedRoom.wing}</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300 font-bold">פרס: +{selectedRoom.pts} נק׳</span>
                <span aria-hidden="true">·</span>
                <span className={isRoomCompleted(selectedRoom) ? 'text-emerald-300 font-bold' : 'text-cyan-300'}>
                  {isRoomCompleted(selectedRoom) ? 'הושלם ✓' : 'פתוח למשחק'}
                </span>
              </div>
              <h4 className="text-[19px] font-extrabold text-white m-0">
                {selectedRoom.title}{' '}
                <span className="ar text-[14px] font-normal text-slate-300 mr-1">
                  ({selectedRoom.ar})
                </span>
              </h4>
              <p className="text-[13px] text-slate-300 m-0">{selectedRoom.desc}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={() => moveAvatarTo((avatarIdx - 1 + rooms.length) % rooms.length, false)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 text-white text-[14px] font-bold cursor-pointer hover:bg-white/20"
              aria-label="חדר קודם"
            >
              חדר קודם →
            </button>
            <button
              type="button"
              onClick={() => moveAvatarTo((avatarIdx + 1) % rooms.length, false)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 text-white text-[14px] font-bold cursor-pointer hover:bg-white/20"
              aria-label="חדר הבא"
            >
              ← חדר הבא
            </button>
            {selectedRoom.id !== 'arcade' && selectedRoom.id !== 'challenge' && (
              <button
                type="button"
                onClick={() => onOpenWorksheet(selectedRoom.id)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-600 text-slate-200 text-[13px] font-bold cursor-pointer hover:border-cyan-400"
              >
                🖨️ דף עבודה
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playTap();
                onNavigate(selectedRoom.id);
              }}
              className="min-h-[44px] px-6 py-2 rounded-xl bg-gradient-to-l from-amber-400 to-cyan-400 text-slate-950 font-extrabold text-[15px] cursor-pointer shadow-sm hover:opacity-95"
            >
              כניסה לחדר ←
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * COMPACT OVERHEAD ROOM-HOPPER BAR (Inside any station/game view)
 * Lets the student jump directly room-to-room or unit-to-unit from the top!
 * ========================================================================== */
interface OverheadRoomBarProps {
  currentView: ViewId;
  topicId: TopicId;
  avatar: string;
  stamps: Record<string, boolean>;
  onStamp?: (key: string) => void;
  onNavigate: (view: ViewId) => void;
  onSelectTopic: (topicId: TopicId) => void;
}

export function OverheadRoomBar({
  currentView,
  topicId,
  avatar,
  stamps,
  onStamp,
  onNavigate,
  onSelectTopic,
}: OverheadRoomBarProps) {
  const rooms = useMemo(() => getMapRooms(topicId), [topicId]);
  const normalizedView: ViewId = /^l[1-4]$|^ml[12]$/.test(currentView) ? 'listen' : currentView;
  const currentIdx = rooms.findIndex((r) => r.id === normalizedView);
  const currentRoom = currentIdx >= 0 ? rooms[currentIdx] : null;
  const nextRoom = currentIdx >= 0 ? rooms[(currentIdx + 1) % rooms.length] : rooms[0];

  const handleFinishAndNext = () => {
    if (currentRoom?.id === 'vocab' && onStamp) {
      playUnlock();
      onStamp(stampKey(topicId, 'vocab'));
    } else {
      playStep();
    }
    if (nextRoom) onNavigate(nextRoom.id);
  };

  return (
    <div className="bg-[#0f172a] text-white border-b border-slate-800">
      <div className="max-w-[1140px] mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => {
            playStep();
            onNavigate('home');
          }}
          className="shrink-0 whitespace-nowrap min-h-[34px] px-3 py-1 rounded-lg bg-white/10 text-amber-300 text-[12px] font-extrabold cursor-pointer hover:bg-white/20"
        >
          🗺️ מפת החדרים
        </button>

        <div className="flex items-center gap-1 shrink-0 border-r border-white/15 pr-2">
          {TOPICS_CATALOG.map((t, i) => {
            const icons = ['🍲', '🤝', '💡'];
            const active = t.id === topicId && normalizedView !== 'challenge';
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playTap();
                  onSelectTopic(t.id);
                }}
                title={`${t.numberLabel}: ${t.title}`}
                className={`shrink-0 whitespace-nowrap min-h-[32px] px-2 py-1 rounded-lg text-[12px] font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-white text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/15'
                }`}
              >
                {icons[i]} {i + 1}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 flex-1 overflow-x-auto pr-1">
          {rooms.map((room) => {
            const active = room.id === normalizedView;
            const done = room.stampCheckKey
              ? !!stamps[stampKey(topicId, room.stampCheckKey)]
              : false;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  playStep();
                  onNavigate(room.id);
                }}
                className={`shrink-0 whitespace-nowrap min-h-[32px] px-2.5 py-1 rounded-lg text-[12px] font-bold cursor-pointer transition-colors flex items-center gap-1 ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : room.id === 'challenge'
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40 hover:bg-amber-500/30'
                      : done
                        ? 'bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                        : 'bg-white/5 text-slate-300 hover:bg-white/15'
                }`}
              >
                {active && <span>{avatar}</span>}
                <span>{room.icon}</span>
                <span>{room.title}</span>
                {done && !active && <span className="text-emerald-300">✓</span>}
              </button>
            );
          })}
        </div>

        {nextRoom && (
          <button
            type="button"
            onClick={handleFinishAndNext}
            className="shrink-0 whitespace-nowrap min-h-[34px] px-3.5 py-1 rounded-lg bg-gradient-to-l from-emerald-400 to-cyan-400 text-slate-950 text-[12px] font-extrabold cursor-pointer hover:brightness-105 shadow-2xs"
          >
            ✔ סיימתי · המשך ל{nextRoom.icon} ←
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * UNIVERSAL ROOM EXIT DOOR ("✔ סיימתי · המשך לחדר הבא")
 * Displayed cleanly at the bottom of every student room!
 * ========================================================================== */
interface RoomExitDoorProps {
  currentView: ViewId;
  topicId: TopicId;
  avatar: string;
  stamps: Record<string, boolean>;
  onStamp: (key: string) => void;
  onNavigate: (view: ViewId) => void;
}

export function RoomExitDoor({
  currentView,
  topicId,
  avatar,
  stamps,
  onStamp,
  onNavigate,
}: RoomExitDoorProps) {
  const rooms = useMemo(() => getMapRooms(topicId), [topicId]);
  const normalizedView: ViewId = /^l[1-4]$|^ml[12]$/.test(currentView) ? 'listen' : currentView;
  const currentIdx = rooms.findIndex((r) => r.id === normalizedView);
  if (currentIdx === -1) return null;

  const currentRoom = rooms[currentIdx];
  const nextRoom = rooms[(currentIdx + 1) % rooms.length];
  const isDone = currentRoom.stampCheckKey
    ? !!stamps[stampKey(topicId, currentRoom.stampCheckKey)]
    : false;

  const handleFinishContinue = () => {
    playUnlock();
    if (currentRoom.stampCheckKey && currentRoom.id !== 'challenge') {
      onStamp(stampKey(topicId, currentRoom.stampCheckKey));
    }
    window.setTimeout(() => {
      playStep();
      onNavigate(nextRoom.id);
    }, 260);
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 pb-8 pt-2">
      <div className="rounded-3xl bg-[#0f172a] text-white border border-slate-700 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3.5 text-center sm:text-right">
          <div className="relative w-20 h-14 rounded-2xl overflow-hidden border-2 border-cyan-300/70 bg-slate-800 shrink-0 shadow-sm">
            <img
              src={VISUAL_ASSETS.bannerPortal}
              alt="שער מעבר קסום לחדר הבא"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-400 border border-white grid place-items-center text-[14px]">
              {avatar}
            </span>
          </div>
          <div>
            <div className="text-[12px] font-bold text-slate-300 flex flex-wrap justify-center sm:justify-start items-center gap-2">
              <span>
                חדר {currentIdx + 1} מתוך {rooms.length} · {currentRoom.title}
              </span>
              <span aria-hidden="true">·</span>
              <span className={isDone ? 'text-emerald-300' : 'text-amber-300'}>
                {isDone ? 'הושלם ✓' : 'נקודות נצברות לפי תשובות נכונות בלבד ⭐'}
              </span>
            </div>
            <div className="text-[16px] font-extrabold text-white mt-0.5">
              סיימתם את החדר הזה? עברו ישר לחדר {((currentIdx + 1) % rooms.length) + 1}: {nextRoom.icon}{' '}
              {nextRoom.title}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              playStep();
              onNavigate('home');
            }}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-white/10 text-slate-200 font-bold text-[14px] cursor-pointer hover:bg-white/20 whitespace-nowrap"
          >
            🗺️ למפת החדרים
          </button>
          <button
            type="button"
            onClick={handleFinishContinue}
            className="min-h-[46px] px-6 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 via-teal-300 to-cyan-300 text-slate-950 font-extrabold text-[15px] cursor-pointer shadow-sm hover:brightness-105 whitespace-nowrap inline-flex items-center gap-2"
          >
            <span>✅</span>
            <span>
              סיימתי · המשך ל{nextRoom.icon} {nextRoom.title} ←
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
