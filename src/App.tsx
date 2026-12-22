import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AdventureMap, OverheadRoomBar, RoomExitDoor } from './components/AdventureMap';
import { ArcadeView } from './components/ArcadeView';
import { CelebrationToast } from './components/CelebrationToast';
import { ChallengeArenaView } from './components/ChallengeArenaView';
import { CorrectReactionOverlay } from './components/CorrectReactionOverlay';
import { CrosswordView } from './components/CrosswordView';
import { FillView, LabView } from './components/FillAndLabViews';
import { FlashcardsView } from './components/FlashcardsView';
import { HearChooseView } from './components/HearChooseView';
import { ListenHubView, ListenPassageView, MafmarListenView } from './components/ListeningViews';
import { MemoryView } from './components/MemoryView';
import { MockExamView } from './components/MockExamView';
import { SpeedRaceView } from './components/SpeedRaceView';
import { SplashLoader } from './components/SplashLoader';
import { TeacherView } from './components/TeacherView';
import { TopicSwitcher } from './components/TopicSwitcher';
import { VocabView } from './components/VocabView';
import { VoicePickerCard } from './components/VoicePickerCard';
import { WorksheetModal } from './components/WorksheetModal';
import {
  DESIGN_THEMES,
  EXTERNAL_LINKS,
  LOGO_URL,
  STAMP_KEYS,
  STAMP_NAMES,
  STATIONS,
  TOPICS_CATALOG,
  stampKey,
} from './data/topics';
import { API_BASE, wakeApi } from './lib/api';
import HebrewVoiceHelp from './components/HebrewVoiceHelp';
import { triggerReaction } from './lib/reactions';
import { playCorrect } from './lib/sfx';
import { setTtsRate, stopTts, subscribeTts } from './lib/tts';
import type { ActiveSetsMap } from './lib/worksheets';
import type {
  CelebrationState,
  DesignId,
  ProgressState,
  TopicId,
  ViewId,
} from './types';

const STORAGE_KEY = 'ivrit7-food';
const STUDENT_PORTAL_IMG = '/assets/img/portal-student.webp';
const TEACHER_PORTAL_IMG = '/assets/img/portal-teacher.webp';
const FOOTER_LOGO_IMG = '/assets/img/footer-logo.webp';

const VALID_VIEWS = new Set<ViewId>([
  'home',
  'vocab',
  'flash',
  'hear',
  'memory',
  'race',
  'crossword',
  'arcade',
  'challenge',
  'fill',
  'lab',
  'listen',
  'exam',
  'teacher',
  'l1',
  'l2',
  'l3',
  'l4',
  'ml1',
  'ml2',
]);

const TEEN_MOODS = [
  {
    id: 'proud',
    emoji: '🥰',
    label: 'גאווה ושייכות',
    reply: 'איזה כיף! כשמביאים משהו מהלב – כולם מרגישים שייכים.',
  },
  {
    id: 'helpful',
    emoji: '🤝',
    label: 'בא לי לעזור',
    reply: 'לב ענק! מחווה קטנה של עזרה משנה למישהו את כל היום.',
  },
  {
    id: 'inspired',
    emoji: '🌟',
    label: 'השראה',
    reply: 'סיפורים אמיתיים נותנים לנו השראה לדבר בכבוד בכיתה ובשכונה.',
  },
  {
    id: 'ready',
    emoji: '💪',
    label: 'מוכן/ה!',
    reply: 'קדימה! בוחרים תחנה למטה ואוספים נקודות וחותמות.',
  },
] as const;

function readViewFromHash(): ViewId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#/, '') as ViewId;
  return VALID_VIEWS.has(raw) ? raw : 'home';
}

function loadProgress(): ProgressState {
  const fallback: ProgressState = {
    name: '',
    st: {},
    pts: 0,
    selfChecks: [false, false, false, false, false],
    selfChecksT2: [false, false, false, false, false],
    selfChecksT3: [false, false, false, false, false],
    design: 'market',
    activeTopicId: 'topic-1-traditional-food',
    teenMood: undefined,
    avatar: '🧑‍🎓',
    masteredWords: [],
    challengeRooms: {},
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      st: parsed.st && typeof parsed.st === 'object' ? parsed.st : {},
      pts: typeof parsed.pts === 'number' ? parsed.pts : 0,
      selfChecks: Array.isArray(parsed.selfChecks) ? parsed.selfChecks : fallback.selfChecks,
      selfChecksT2: Array.isArray(parsed.selfChecksT2)
        ? parsed.selfChecksT2
        : fallback.selfChecksT2,
      selfChecksT3: Array.isArray(parsed.selfChecksT3)
        ? parsed.selfChecksT3
        : fallback.selfChecksT3,
      design: parsed.design === 'portal' ? 'portal' : 'market',
      activeTopicId:
        parsed.activeTopicId === 'topic-3-small-initiative'
          ? 'topic-3-small-initiative'
          : parsed.activeTopicId === 'topic-2-neighborly-relations'
            ? 'topic-2-neighborly-relations'
            : 'topic-1-traditional-food',
      teenMood: typeof parsed.teenMood === 'string' ? parsed.teenMood : undefined,
      avatar: typeof parsed.avatar === 'string' && parsed.avatar ? parsed.avatar : '🧑‍🎓',
      masteredWords: Array.isArray(parsed.masteredWords) ? parsed.masteredWords : [],
      challengeRooms:
        parsed.challengeRooms && typeof parsed.challengeRooms === 'object'
          ? parsed.challengeRooms
          : {},
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [nameInput, setNameInput] = useState(() => loadProgress().name);
  const [nameSaved, setNameSaved] = useState(false);

  const [portalMode, setPortalMode] = useState<'gate' | 'student' | 'teacher'>(() => {
    const v = readViewFromHash();
    if (v === 'teacher') return 'teacher';
    if (v !== 'home') return 'student';
    return 'gate';
  });
  const [showSplash, setShowSplash] = useState<boolean>(() => readViewFromHash() === 'home');
  const handleSplashDone = useCallback(() => setShowSplash(false), []);
  const [view, setView] = useState<ViewId>(readViewFromHash);
  const [rate, setRate] = useState(1);
  const [worksheetKind, setWorksheetKind] = useState<string | null>(null);
  const [ttsWarning, setTtsWarning] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [footerLogoErr, setFooterLogoErr] = useState(false);
  const [headerLogoErr, setHeaderLogoErr] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [homeMapMode, setHomeMapMode] = useState<'rooms' | 'stages'>('rooms');
  const [activeStageFilter, setActiveStageFilter] = useState<'all' | number>('all');
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [activeSets, setActiveSets] = useState<ActiveSetsMap>({
    flash: 'all',
    hear: 'all',
    memory: 'all',
    race: 'all',
  });

  const activeTopicId: TopicId = progress.activeTopicId;
  const activeTopic = useMemo(
    () => TOPICS_CATALOG.find((t) => t.id === activeTopicId) || TOPICS_CATALOG[0],
    [activeTopicId]
  );

  // Persist progress state
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  // Listen to hash changes
  useEffect(() => {
    const onHashChange = () => {
      const nextView = readViewFromHash();
      stopTts();
      setView(nextView);
      if (nextView === 'teacher') {
        setPortalMode('teacher');
      } else if (nextView !== 'home') {
        setPortalMode((prev) => (prev === 'gate' ? 'student' : prev));
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Subscribe to TTS errors & check server health
  useEffect(() => {
    const unsub = subscribeTts((status, err) => {
      if ((status === 'error' || status === 'loading') && err) setTtsError(err);
      else if (status === 'playing' || status === 'loading') setTtsError(null);
    });
    void wakeApi();
    fetch(`${API_BASE}/api/health`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ttsConfigured?: boolean } | null) => {
        if (data && data.ttsConfigured === false) {
          const hasBrowserVoice =
            typeof window !== 'undefined' &&
            'speechSynthesis' in window &&
            window.speechSynthesis.getVoices().some((v) => /^(he|iw)/i.test(v.lang));
          if (!hasBrowserVoice) setTtsWarning(true);
        }
      })
      .catch(() => {
        // ignore health check errors
      });
    return unsub;
  }, []);

  const navigate = useCallback((nextView: ViewId) => {
    stopTts();
    setView(nextView);
    if (window.location.hash !== `#${nextView}`) {
      window.location.hash = nextView;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const enterStudentPortal = useCallback(() => {
    stopTts();
    setPortalMode('student');
    setView('home');
    if (window.location.hash !== '#home') window.location.hash = 'home';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const enterTeacherPortal = useCallback(() => {
    stopTts();
    setPortalMode('teacher');
    setView('teacher');
    if (window.location.hash !== '#teacher') window.location.hash = 'teacher';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const goToGate = useCallback(() => {
    stopTts();
    setPortalMode('gate');
    setView('home');
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const isMafmarPassage = /^ml[12]$/.test(view);
  const isListeningPassage = /^l[1-4]$/.test(view) || isMafmarPassage;
  const activeNavId = isListeningPassage ? 'listen' : view;
  const isTeacher = portalMode === 'teacher';

  const handleBack = useCallback(() => {
    if (isListeningPassage) {
      navigate('listen');
    } else if (isTeacher) {
      if (view === 'teacher' || view === 'home') goToGate();
      else navigate('teacher');
    } else {
      if (view === 'home') goToGate();
      else navigate('home');
    }
  }, [isListeningPassage, isTeacher, view, navigate, goToGate]);

  const handleSelectTopic = useCallback((topicId: TopicId) => {
    stopTts();
    setProgress((prev) => ({ ...prev, activeTopicId: topicId }));
    setActiveSets({ flash: 'all', hear: 'all', memory: 'all', race: 'all' });
    setActiveStageFilter('all');
  }, []);

  const handleStamp = useCallback((key: string) => {
    setProgress((prev) => {
      if (prev.st[key]) return prev;
      const baseKey = key.replace(/^t[23]_/, '');
      const stampLabel = STAMP_NAMES[baseKey] || baseKey;
      setCelebration({ id: Date.now(), stampLabel });
      return {
        ...prev,
        st: { ...prev.st, [key]: true },
      };
    });
  }, []);

  const handleAddPoints = useCallback((pts: number) => {
    setProgress((prev) => ({ ...prev, pts: prev.pts + pts }));
    if (pts > 0) {
      const ev = triggerReaction({ pts });
      if (ev) {
        playCorrect(ev.streak);
      }
    }
  }, []);

  const handleSaveName = useCallback(() => {
    setProgress((prev) => ({ ...prev, name: nameInput.trim() }));
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 1800);
  }, [nameInput]);

  const handleToggleSelfCheck = useCallback(
    (idx: number) => {
      setProgress((prev) => {
        if (activeTopicId === 'topic-3-small-initiative') {
          const next = [...(prev.selfChecksT3 || [false, false, false, false, false])];
          next[idx] = !next[idx];
          return { ...prev, selfChecksT3: next };
        }
        if (activeTopicId === 'topic-2-neighborly-relations') {
          const next = [...(prev.selfChecksT2 || [false, false, false, false, false])];
          next[idx] = !next[idx];
          return { ...prev, selfChecksT2: next };
        }
        const next = [...prev.selfChecks];
        next[idx] = !next[idx];
        return { ...prev, selfChecks: next };
      });
    },
    [activeTopicId]
  );

  const handleChangeRate = useCallback((nextRate: number) => {
    setRate(nextRate);
    setTtsRate(nextRate);
  }, []);

  const handleChangeDesign = useCallback((design: DesignId) => {
    setProgress((prev) => ({ ...prev, design }));
  }, []);

  const handleSelectMood = useCallback((moodId: string) => {
    setProgress((prev) => ({ ...prev, teenMood: moodId }));
  }, []);

  const handleSelectAvatar = useCallback((avatar: string) => {
    setProgress((prev) => ({ ...prev, avatar }));
  }, []);

  const handleMasterWords = useCallback((words: string[]) => {
    if (!words.length) return;
    setProgress((prev) => {
      const existing = new Set(prev.masteredWords || []);
      let added = false;
      words.forEach((w) => {
        if (!existing.has(w)) {
          existing.add(w);
          added = true;
        }
      });
      if (!added) return prev;
      return { ...prev, masteredWords: Array.from(existing) };
    });
  }, []);

  const handleChallengeRoomComplete = useCallback(
    (roomId: string, result: { score: number; stars: number; masteredWords: string[] }) => {
      setProgress((prev) => {
        const prevRooms = prev.challengeRooms || {};
        const old = prevRooms[roomId];
        const nextRooms = {
          ...prevRooms,
          [roomId]: {
            score: Math.max(old?.score || 0, result.score),
            stars: Math.max(old?.stars || 0, result.stars),
            completed: true,
          },
        };
        const existingWords = new Set(prev.masteredWords || []);
        result.masteredWords.forEach((w) => existingWords.add(w));

        const clearedAll = ['ch-forge', 'ch-sort', 'ch-escape', 'ch-ladder', 'ch-boss'].every(
          (id) => nextRooms[id]?.completed
        );
        const alreadyHadGrandStamp = !!prev.st['challenge'];
        if (clearedAll && !alreadyHadGrandStamp) {
          setCelebration({ id: Date.now(), stampLabel: 'אלוף 3 היחידות 🏆' });
        }
        return {
          ...prev,
          challengeRooms: nextRooms,
          masteredWords: Array.from(existingWords),
          st: clearedAll ? { ...prev.st, challenge: true } : prev.st,
        };
      });
    },
    []
  );

  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const topicStampsCount = STAMP_KEYS.filter(
    (k) => !!progress.st[stampKey(activeTopicId, k)]
  ).length;
  const totalStampsCount =
    STAMP_KEYS.filter((k) => !!progress.st[stampKey('topic-1-traditional-food', k)]).length +
    STAMP_KEYS.filter((k) => !!progress.st[stampKey('topic-2-neighborly-relations', k)]).length +
    STAMP_KEYS.filter((k) => !!progress.st[stampKey('topic-3-small-initiative', k)]).length;

  const studentStations = useMemo(
    () =>
      STATIONS.filter((st) => st.id !== 'teacher').map((st) => {
        if (activeTopicId === 'topic-3-small-initiative') {
          if (st.id === 'race') {
            return { ...st, n: 'מרוץ היוזמה', ar: 'سباق المبادرة', c: '#7c3aed' };
          }
          if (st.id === 'listen') {
            return { ...st, n: 'האזנה על יוזמות', ar: 'استماع عن المبادرات' };
          }
        }
        if (activeTopicId === 'topic-2-neighborly-relations') {
          if (st.id === 'race') {
            return { ...st, n: 'מרוץ השכונה', ar: 'سباق الحيّ', c: '#0891b2' };
          }
          if (st.id === 'listen') {
            return { ...st, n: 'האזנה על שכנות', ar: 'استماع عن الجيرة' };
          }
        }
        return st;
      }),
    [activeTopicId]
  );

  const roadmapStages = useMemo(() => {
    const byId = new Map(studentStations.map((st) => [st.id, st]));
    const pick = (ids: string[]) =>
      ids.map((id) => byId.get(id as (typeof studentStations)[number]['id'])).filter(Boolean) as typeof studentStations;
    return [
      {
        step: 1,
        icon: '🌱',
        title: 'שלב 1 · מכירים מילים והגייה',
        subtitle: 'מתחילים בקלות עם שמיעה, תמונות וערבית',
        badge: 'מתחילים כאן',
        items: pick(['vocab', 'flash', 'hear']),
      },
      {
        step: 2,
        icon: '🎮',
        title: 'שלב 2 · משחקים, תשבץ ואתגר',
        subtitle: 'משחק זיכרון, מרוץ מהיר, תשבץ מילים וארקייד 4 משחקים חדשים',
        badge: 'לומדים במשחק',
        items: pick(['memory', 'race', 'crossword', 'arcade']),
      },
      {
        step: 3,
        icon: '🎧',
        title: 'שלב 3 · טקסט, לשון והאזנה',
        subtitle: 'משלימים משפטים, מתרגלים דקדוק ומאזינים לקטעים',
        badge: 'הכנה למפמ״ר',
        items: pick(['fill', 'lab', 'listen']),
      },
      {
        step: 4,
        icon: '🏆',
        title: 'שלב 4 · מבחן הדמה ואתגר 3 היחידות',
        subtitle: 'בודקים מוכנות ב־30 שאלות או יוצאים למבוך 120 המילים',
        badge: 'קו הסיום',
        items: pick(['exam', 'challenge']),
      },
    ];
  }, [studentStations]);

  const nextRecommendedStation = useMemo(() => {
    for (const id of [
      'vocab',
      'flash',
      'hear',
      'memory',
      'race',
      'crossword',
      'arcade',
      'fill',
      'lab',
      'listen',
      'exam',
      'challenge',
    ]) {
      const key = stampKey(activeTopicId, id === 'listen' ? 'l1' : id);
      if (!progress.st[key]) {
        return studentStations.find((st) => st.id === id) || studentStations[0];
      }
    }
    return studentStations[studentStations.length - 1];
  }, [activeTopicId, progress.st, studentStations]);

  const activeMood = TEEN_MOODS.find((m) => m.id === progress.teenMood) || null;
  const activeSelfChecks =
    activeTopicId === 'topic-3-small-initiative'
      ? progress.selfChecksT3 || [false, false, false, false, false]
      : activeTopicId === 'topic-2-neighborly-relations'
        ? progress.selfChecksT2 || [false, false, false, false, false]
        : progress.selfChecks;

  const renderFooter = () => (
    <footer className="bg-white border-t border-[var(--line)] text-[var(--ink)] mt-auto py-5 px-4">
      <div className="max-w-[1140px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="space-y-1 text-[13px] text-[var(--soft)] text-center sm:text-right">
          <p className="m-0">
            מבוסס על חומרי אתר <b>אצטב״א</b> (משרד החינוך) · פיתוח: <b>מייס עודה</b>, מדריכה במחוזות
            צפון וחיפה
          </p>
          <p className="ar m-0 text-[12px]">
            مبنيّ على مواد موقع &quot;אצטב״א&quot; (وزارة التربية والتعليم)
          </p>
        </div>
        {footerLogoErr ? (
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <span className="w-8 h-8 rounded-lg bg-[#6d28d9] text-white grid place-items-center">
              ח
            </span>
            <span>חוכמה, תבונה ודעת</span>
          </div>
        ) : (
          <div className="w-44 aspect-video rounded-xl overflow-hidden border border-[var(--line)] shadow-xs bg-[#2a1526] shrink-0">
            <img
              src={FOOTER_LOGO_IMG}
              alt="חוכמה, תבונה ודעת · הלוגו של מייס עודה"
              referrerPolicy="no-referrer"
              onError={() => setFooterLogoErr(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>
    </footer>
  );

  if (portalMode === 'gate') {
    return (
      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {showSplash && <SplashLoader key="splash-loader" onDone={handleSplashDone} />}
        </AnimatePresence>
        <div
          data-design={progress.design}
          className="min-h-screen flex flex-col bg-gradient-to-b from-[#fffaf2] via-[#f9f6ff] to-[#ecfeff] text-[var(--ink)]"
        >
          <HebrewVoiceHelp />
          <main className="flex-1 flex flex-col items-center justify-center px-4 py-5 sm:py-8">
            <div className="max-w-[960px] w-full mx-auto space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="text-center space-y-2"
              >
                {!headerLogoErr && (
                  <img
                    src={LOGO_URL}
                    alt="סמל מאגר תרגולים בעברית – כיתה ז׳"
                    referrerPolicy="no-referrer"
                    onError={() => setHeaderLogoErr(true)}
                    className="float-slow w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full object-contain bg-white border-2 border-[#e9e2f8] shadow-md p-1"
                  />
                )}
                <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#e9e2f8] px-4 py-0.5 text-[13px] font-bold text-[#6d28d9] shadow-2xs">
                  <span>עברית כשפה שנייה · כיתה ז׳ · רמה A2</span>
                </div>
                <h1 className="text-[clamp(26px,3.8vw,38px)] font-extrabold m-0 bg-gradient-to-l from-[#6d28d9] via-[#7c3aed] to-[#0891b2] bg-clip-text text-transparent">
                  ברוכים הבאים למאגר התרגולים
                </h1>
                <p className="text-[15px] sm:text-[16px] text-[#5c5178] max-w-[580px] mx-auto m-0">
                  בחרו את הכניסה המתאימה לכם כדי להתחיל — מערכת לתלמידים או מערכת למורה:
                </p>
              </motion.div>

              <VoicePickerCard />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7">
                <motion.button
                  type="button"
                  onClick={enterStudentPortal}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.08 }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="group text-right bg-white rounded-[28px] border-2 border-[#bae6fd] hover:border-[#06b6d4] p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col items-center text-center gap-4"
                >
                  <div className="w-full max-w-[290px] aspect-[4/3] rounded-2xl bg-gradient-to-b from-[#ecfeff] to-[#f5f3ff] flex items-center justify-center p-3 overflow-hidden">
                    <img
                      src={STUDENT_PORTAL_IMG}
                      alt="מערכת לתלמיד"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block text-[12px] font-bold px-3 py-0.5 rounded-full bg-[#ecfeff] text-[#0891b2] border border-[#a5f3fc]">
                      למידה, משחקים והכנה למבחן
                    </span>
                    <h2 className="text-[26px] sm:text-[28px] font-extrabold text-[#23143d] m-0">
                      מערכת לתלמיד
                    </h2>
                    <p className="text-[15px] text-[#5f537a] m-0">
                      אוצר מילים עם הגייה בעברית, כרטיסיות, משחקים, קטעי האזנה ומבחן דמה מלא.
                    </p>
                    <p className="ar text-[14px] text-[#0891b2] m-0">
                      منظومة الطالب · ألعاب، استماع وامتحانات تجريبية
                    </p>
                  </div>
                  <span className="mt-auto w-full min-h-[48px] rounded-2xl bg-gradient-to-l from-[#06b6d4] to-[#6d28d9] text-white font-extrabold text-[16px] flex items-center justify-center gap-2 shadow-xs group-hover:opacity-95">
                    <span>כניסה למערכת התלמיד</span>
                    <span>←</span>
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={enterTeacherPortal}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.16 }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="group text-right bg-white rounded-[28px] border-2 border-[#ddd6fe] hover:border-[#7c3aed] p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col items-center text-center gap-4"
                >
                  <div className="w-full max-w-[290px] aspect-[4/3] rounded-2xl bg-gradient-to-b from-[#f5f3ff] to-[#ecfeff] flex items-center justify-center p-3 overflow-hidden">
                    <img
                      src={TEACHER_PORTAL_IMG}
                      alt="מערכת למורה"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block text-[12px] font-bold px-3 py-0.5 rounded-full bg-[#f5f3ff] text-[#6d28d9] border border-[#ddd6fe]">
                      ניהול, הדפסות והוראה בכיתה
                    </span>
                    <h2 className="text-[26px] sm:text-[28px] font-extrabold text-[#23143d] m-0">
                      מערכת למורה
                    </h2>
                    <p className="text-[15px] text-[#5f537a] m-0">
                      מטרות A2, מערכי שיעור, דפי עבודה להדפסה, תמלילים, מפתחות תשובות וקישורים.
                    </p>
                    <p className="ar text-[14px] text-[#6d28d9] m-0">
                      منظومة المعلّم/ة · خطط دروس، أوراق عمل ومفاتيح إجابات
                    </p>
                  </div>
                  <span className="mt-auto w-full min-h-[48px] rounded-2xl bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white font-extrabold text-[16px] flex items-center justify-center gap-2 shadow-xs group-hover:opacity-95">
                    <span>כניסה למערכת המורה</span>
                    <span>←</span>
                  </span>
                </motion.button>
              </div>
            </div>
          </main>
          {renderFooter()}
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-design={progress.design}
        className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200"
      >
        <HebrewVoiceHelp />
        <header
          className={`border-b border-[var(--line)] py-3.5 px-4 ${
            isTeacher
              ? 'bg-gradient-to-l from-[#f5f3ff] via-white to-[#ecfeff]'
              : 'bg-gradient-to-l from-[#ecfeff] via-white to-[#f5f3ff]'
          }`}
        >
          <div className="max-w-[1140px] mx-auto flex flex-col gap-3">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={goToGate}
                  title="חזרה לדף השער הראשי"
                  className="bg-transparent border-0 p-0 cursor-pointer shrink-0 rounded-full hover:scale-105 transition-transform"
                >
                  {headerLogoErr ? (
                    <span className="w-12 h-12 rounded-2xl grid place-items-center bg-[#6d28d9] text-white font-extrabold text-[20px]">
                      ע
                    </span>
                  ) : (
                    <img
                      src={LOGO_URL}
                      alt="סמל מאגר תרגולים בעברית – כיתה ז׳"
                      referrerPolicy="no-referrer"
                      onError={() => setHeaderLogoErr(true)}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-contain bg-white border border-[var(--line)] shadow-xs p-0.5"
                    />
                  )}
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-[clamp(20px,3vw,26px)] font-extrabold m-0 text-[var(--ink)]">
                      מאגר תרגולים בעברית – כיתה ז׳
                    </h1>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[12px] font-bold rounded-full px-3 py-0.5 border ${
                        isTeacher
                          ? 'bg-[#f5f3ff] border-[#ddd6fe] text-[#6d28d9]'
                          : 'bg-[#ecfeff] border-[#a5f3fc] text-[#0891b2]'
                      }`}
                    >
                      <img
                        src={isTeacher ? TEACHER_PORTAL_IMG : STUDENT_PORTAL_IMG}
                        alt=""
                        className="w-4 h-4 rounded-full object-cover"
                      />
                      {isTeacher ? 'מערכת למורה' : 'מערכת לתלמיד'}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--soft)] m-0 mt-0.5">
                    {activeTopic.numberLabel}: {activeTopic.title} ·{' '}
                    <span className="ar">{activeTopic.subtitleAr}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBack}
                  className="min-h-[40px] px-3.5 py-1 rounded-full bg-white border border-[var(--line)] shadow-2xs text-[13px] font-bold text-[var(--ink)] cursor-pointer hover:border-[#6d28d9] inline-flex items-center gap-1.5"
                >
                  <span>→</span>
                  <span>חזרה</span>
                </button>
                <button
                  type="button"
                  onClick={goToGate}
                  className="min-h-[40px] px-3.5 py-1 rounded-full bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white shadow-2xs text-[13px] font-bold cursor-pointer hover:opacity-95 inline-flex items-center gap-1.5"
                >
                  <span>🏫</span>
                  <span>לדף השער</span>
                </button>

                <VoicePickerCard compact />

                {!isTeacher && (
                  <button
                    type="button"
                    onClick={() => setPassportOpen((v) => !v)}
                    aria-expanded={passportOpen}
                    title="ניקוד = מספר התשובות הנכונות שצברת"
                    className="min-h-[40px] px-3.5 py-1 rounded-full bg-white border border-[var(--line)] shadow-2xs flex items-center gap-2 text-[13px] font-bold text-[var(--ink)] cursor-pointer hover:border-[#06b6d4]"
                  >
                    <span>⭐ {progress.pts} תשובות נכונות</span>
                    <span className="text-[var(--line)]">|</span>
                    <span>
                      {progress.name ? `${progress.name} · ` : ''}
                      {topicStampsCount}/{STAMP_KEYS.length} חותמות
                    </span>
                    <span className="text-xs text-[var(--soft)]">{passportOpen ? '▴' : '▾'}</span>
                  </button>
                )}

                <div className="flex items-center gap-1 bg-white border border-[var(--line)] rounded-full p-1">
                  <button
                    type="button"
                    onClick={enterStudentPortal}
                    aria-pressed={!isTeacher}
                    className={`min-h-[32px] px-2.5 py-1 rounded-full text-[12px] font-bold cursor-pointer transition-colors ${
                      isTeacher
                        ? 'bg-transparent text-[var(--soft)] hover:text-[var(--ink)]'
                        : 'bg-[#0891b2] text-white'
                    }`}
                  >
                    לתלמיד
                  </button>
                  <button
                    type="button"
                    onClick={enterTeacherPortal}
                    aria-pressed={isTeacher}
                    className={`min-h-[32px] px-2.5 py-1 rounded-full text-[12px] font-bold cursor-pointer transition-colors ${
                      isTeacher
                        ? 'bg-[#6d28d9] text-white'
                        : 'bg-transparent text-[var(--soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    למורה
                  </button>
                </div>

                <div
                  className="hidden sm:flex items-center gap-1 bg-white border border-[var(--line)] rounded-full p-1"
                  role="group"
                  aria-label="בחירת גוון מערכת"
                >
                  {(['market', 'portal'] as const).map((designId) => {
                    const active = progress.design === designId;
                    return (
                      <button
                        key={designId}
                        type="button"
                        onClick={() => handleChangeDesign(designId)}
                        aria-pressed={active}
                        title={DESIGN_THEMES[designId].description}
                        className={`min-h-[32px] px-2.5 py-1 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[var(--eggD)] text-white font-bold'
                            : 'bg-transparent text-[var(--soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {DESIGN_THEMES[designId].label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {ttsWarning && (
              <div className="bg-[#fff8e1] text-[#6b4f00] border border-[#fde68a] rounded-xl py-1.5 px-3 text-[13px]">
                🔈 השמע לא זמין בדפדפן הזה ללא מפתח שרת. אפשר לפתוח ב־Edge או שהמורה תקריא את
                התמליל.
              </div>
            )}

            <AnimatePresence>
              {!isTeacher && passportOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl bg-white border border-[var(--line)] p-4 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="text-[14px] font-bold">
                      🛂 דרכון {activeTopic.numberLabel} ({topicStampsCount}/{STAMP_KEYS.length}) ·
                      סה״כ {totalStampsCount}/{STAMP_KEYS.length * TOPICS_CATALOG.length} בכל{' '}
                      {TOPICS_CATALOG.length} הנושאים
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <input
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveName();
                        }}
                        placeholder="השם שלי / اسمي"
                        aria-label="שם התלמיד"
                        className="min-h-[36px] rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] px-3 py-1 text-[14px]"
                      />
                      <button
                        type="button"
                        onClick={handleSaveName}
                        className="min-h-[36px] px-3.5 py-1 rounded-xl bg-[var(--eggD)] text-white text-[14px] font-bold cursor-pointer hover:opacity-95"
                      >
                        {nameSaved ? '✔ נשמר' : 'שמירה'}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {STAMP_KEYS.map((k) => {
                      const sk = stampKey(activeTopicId, k);
                      const earned = !!progress.st[sk];
                      return (
                        <motion.div
                          key={sk}
                          initial={false}
                          animate={earned ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                          transition={{ duration: 0.28 }}
                          className={`rounded-xl py-2 px-1 flex flex-col items-center justify-center text-[11px] text-center leading-tight ${
                            earned
                              ? 'border-2 border-[#10b981] text-[#065f46] font-bold bg-[#ecfdf5]'
                              : 'border border-dashed border-[var(--line)] text-[var(--soft)] bg-[var(--bg)]'
                          }`}
                        >
                          {earned && <span>✔</span>}
                          <span>{STAMP_NAMES[k]}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <nav
          aria-label="ניווט במערכת"
          className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-[var(--line)]"
        >
          <div className="max-w-[1140px] mx-auto flex items-center gap-1.5 overflow-x-auto py-2 px-4">
            {isTeacher ? (
              <>
                <a
                  href="#teacher"
                  className={`shrink-0 whitespace-nowrap no-underline rounded-full border px-3 py-1 text-[14px] font-medium transition-colors ${
                    activeNavId === 'teacher'
                      ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#06b6d4]'
                  }`}
                >
                  🍎 מרכז המורה
                </a>
                <a
                  href="#vocab"
                  className={`shrink-0 whitespace-nowrap no-underline rounded-full border px-3 py-1 text-[14px] font-medium transition-colors ${
                    activeNavId === 'vocab'
                      ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#06b6d4]'
                  }`}
                >
                  📋 אוצר מילים להקרנה
                </a>
                <a
                  href="#listen"
                  className={`shrink-0 whitespace-nowrap no-underline rounded-full border px-3 py-1 text-[14px] font-medium transition-colors ${
                    activeNavId === 'listen'
                      ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#06b6d4]'
                  }`}
                >
                  🎧 האזנות + תמלילים
                </a>
                <a
                  href="#lab"
                  className={`shrink-0 whitespace-nowrap no-underline rounded-full border px-3 py-1 text-[14px] font-medium transition-colors ${
                    activeNavId === 'lab'
                      ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#06b6d4]'
                  }`}
                >
                  🧪 מעבדת הלשון
                </a>
                <a
                  href="#exam"
                  className={`shrink-0 whitespace-nowrap no-underline rounded-full border px-3 py-1 text-[14px] font-medium transition-colors ${
                    activeNavId === 'exam'
                      ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#06b6d4]'
                  }`}
                >
                  📝 מבחן הדמה (30 שאלות)
                </a>
                <div className="mr-auto shrink-0 flex items-center gap-1.5">
                  <TopicSwitcher
                    compact
                    activeTopicId={activeTopicId}
                    onSelectTopic={handleSelectTopic}
                  />
                </div>
              </>
            ) : (
              <>
                <a
                  href="#home"
                  className={`shrink-0 whitespace-nowrap no-underline rounded-full border px-3 py-1 text-[14px] font-medium transition-colors ${
                    activeNavId === 'home'
                      ? 'bg-[var(--eggD)] text-white border-[var(--eggD)]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--saf)]'
                  }`}
                >
                  🏠 ראשי
                </a>
                {studentStations.map((st) => (
                  <a
                    key={st.id}
                    href={`#${st.id}`}
                    className={`shrink-0 whitespace-nowrap no-underline rounded-full border px-3 py-1 text-[14px] font-medium transition-colors ${
                      activeNavId === st.id
                        ? st.id === 'challenge'
                          ? 'bg-[#d97706] text-white border-[#d97706]'
                          : 'bg-[var(--eggD)] text-white border-[var(--eggD)]'
                        : st.id === 'challenge'
                          ? 'bg-[#fffbeb] text-[#92400e] border-[#fcd34d] font-bold hover:bg-[#fef3c7]'
                          : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--saf)]'
                    }`}
                  >
                    {st.ic} {st.n}
                  </a>
                ))}
                <label className="shrink-0 flex items-center gap-1.5 text-[13px] text-[var(--soft)] mr-auto pr-2 whitespace-nowrap">
                  <span>קצב:</span>
                  <select
                    value={rate}
                    onChange={(e) => handleChangeRate(Number(e.target.value))}
                    aria-label="קצב דיבור"
                    className="min-h-[34px] rounded-lg border border-[var(--line)] bg-white text-[var(--ink)] px-2 py-0.5 text-[13px]"
                  >
                    <option value={0.8}>איטי</option>
                    <option value={1}>רגיל</option>
                  </select>
                </label>
              </>
            )}
          </div>
        </nav>

        {!isTeacher && view !== 'home' && (
          <OverheadRoomBar
            currentView={view}
            topicId={activeTopicId}
            avatar={progress.avatar || '🧑‍🎓'}
            stamps={progress.st}
            onStamp={handleStamp}
            onNavigate={navigate}
            onSelectTopic={handleSelectTopic}
          />
        )}

        {ttsError && !isListeningPassage && view !== 'exam' && (
          <div className="max-w-[1140px] w-full mx-auto px-4 pt-3">
            <div
              role="alert"
              className="rounded-xl bg-[#fef2f2] border border-[#fca5a5] text-[#7f1d1d] px-4 py-2 text-[14px] flex justify-between items-center gap-3"
            >
              <span>⚠️ {ttsError}</span>
              <button
                type="button"
                onClick={() => setTtsError(null)}
                className="bg-transparent border-0 text-[#7f1d1d] font-bold cursor-pointer px-2"
                aria-label="סגירת הודעה"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          {view !== 'home' && view !== 'teacher' && (
            <div className="max-w-[1140px] mx-auto px-4 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[var(--line)] rounded-2xl px-4 py-2.5 shadow-2xs">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="min-h-[38px] px-3.5 py-1 rounded-xl bg-[var(--bg)] border border-[var(--line)] text-[var(--ink)] text-[14px] font-bold cursor-pointer hover:border-[#6d28d9] inline-flex items-center gap-1.5"
                  >
                    <span>→</span>
                    <span>
                      {isListeningPassage
                        ? 'חזרה לרשימת ההאזנות'
                        : isTeacher
                          ? 'חזרה למפת המורה'
                          : 'חזרה למפת העבודה'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={goToGate}
                    className="min-h-[38px] px-3.5 py-1 rounded-xl bg-[#f5f3ff] border border-[#ddd6fe] text-[#5b21b6] text-[14px] font-bold cursor-pointer hover:bg-[#ede9fe] inline-flex items-center gap-1.5"
                  >
                    <span>🏫</span>
                    <span>לדף השער</span>
                  </button>
                </div>
                <span className="text-[13px] text-[var(--soft)] font-medium">
                  {view === 'challenge'
                    ? '🏆 אתגר 3 היחידות המשולב · 120 מילים'
                    : `${activeTopic.numberLabel}: ${activeTopic.title}`}
                </span>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={`${view}-${isTeacher ? 'teacher' : 'student'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {view === 'home' && !isTeacher && (
                <section className="py-6 sm:py-8 px-4">
                  <div className="max-w-[1140px] mx-auto space-y-8">
                    <div className="text-center">
                      <h2 className="text-[clamp(22px,3vw,30px)] font-extrabold m-0 mb-1">
                        בחרו נושא והתחילו לתרגל
                      </h2>
                      <p className="text-[var(--soft)] text-[14px] m-0 mb-2">
                        לוחצים על המעגל ועוברים בקלות בין הנושאים ·{' '}
                        <span className="ar">اضغطوا على الدائرة لاختيار الموضوع</span>
                      </p>
                      <TopicSwitcher
                        activeTopicId={activeTopicId}
                        onSelectTopic={handleSelectTopic}
                      />
                    </div>

                    <motion.div
                      key={activeTopic.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="bg-white border border-[var(--line)] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4"
                    >
                      <div className="flex flex-col md:flex-row items-center gap-5">
                        <div
                          className="w-36 h-36 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-2 shrink-0 bg-[var(--bg)]"
                          style={{ borderColor: activeTopic.ringColor }}
                        >
                          <img
                            src={activeTopic.imageUrl}
                            alt={activeTopic.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 space-y-2.5 text-center md:text-right">
                          <h3
                            className="text-[22px] sm:text-[26px] font-extrabold m-0"
                            style={{ color: activeTopic.accentColor }}
                          >
                            {activeTopic.title}
                          </h3>
                          <p className="text-[16px] text-[var(--ink)] m-0 leading-relaxed">
                            {activeTopic.teenHook}
                          </p>
                          <p className="ar text-[14px] text-[var(--soft)] m-0">
                            {activeTopic.teenHookAr}
                          </p>

                          <div className="pt-1 flex flex-wrap justify-center md:justify-start items-center gap-1.5">
                            <span className="text-[13px] text-[var(--soft)] ml-1">
                              איך מרגישים?
                            </span>
                            {TEEN_MOODS.map((m) => {
                              const selected = progress.teenMood === m.id;
                              return (
                                <motion.button
                                  key={m.id}
                                  type="button"
                                  onClick={() => handleSelectMood(m.id)}
                                  aria-pressed={selected}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.94 }}
                                  className={`min-h-[34px] px-3 py-1 rounded-full border text-[13px] font-medium cursor-pointer inline-flex items-center gap-1 transition-colors ${
                                    selected
                                      ? 'bg-[#f5f3ff] border-[#7c3aed] text-[#23143d] font-bold'
                                      : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink)] hover:border-[#06b6d4]'
                                  }`}
                                >
                                  <span>{m.emoji}</span>
                                  <span>{m.label}</span>
                                </motion.button>
                              );
                            })}
                          </div>

                          <AnimatePresence mode="wait">
                            {activeMood && (
                              <motion.div
                                key={activeMood.id}
                                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.2 }}
                                className="rounded-xl bg-[#ecfeff] text-[#0e7490] px-3.5 py-2 text-[14px]"
                              >
                                {activeMood.emoji} {activeMood.reply}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
                          <a
                            href="#challenge"
                            className="hover-lift min-h-[44px] px-5 py-2 rounded-2xl bg-gradient-to-l from-[#d97706] to-[#ea580c] text-white font-extrabold text-[15px] no-underline inline-flex items-center justify-center gap-2 hover:opacity-95 shadow-xs"
                          >
                            🏆 אתגר 3 היחידות (120 מילים)
                          </a>
                          <a
                            href="#arcade"
                            className="hover-lift min-h-[42px] px-5 py-2 rounded-2xl bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white font-bold text-[14px] no-underline inline-flex items-center justify-center gap-2 hover:opacity-95"
                          >
                            🕹️ ארקייד 4 המשחקים החדשים
                          </a>
                          <a
                            href="#exam"
                            className="hover-lift min-h-[40px] px-5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--line)] text-[var(--ink)] font-bold text-[14px] no-underline inline-flex items-center justify-center gap-2 hover:border-[#06b6d4]"
                          >
                            📝 מבחן הדמה (30 שאלות)
                          </a>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[var(--line)] flex flex-wrap justify-between items-center gap-2">
                        <span className="text-[13px] text-[var(--soft)]">
                          שלושת הנושאים מחזקים כבוד, הקשבה, שיתוף פעולה ויוזמה בכיתה ובשכונה.
                        </span>
                        <button
                          type="button"
                          onClick={() => setStoryOpen((v) => !v)}
                          aria-expanded={storyOpen}
                          className="text-[13px] font-bold text-[#6d28d9] bg-transparent border-0 cursor-pointer hover:underline p-1"
                        >
                          {storyOpen ? 'סגירת הצצות מהסיפור ▴' : '📖 הצצות מהסיפור והערכים ▾'}
                        </button>
                      </div>

                      <AnimatePresence>
                        {storyOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            className="space-y-4 pt-1"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {activeTopic.sceneCards.map((card, idx) => (
                                <motion.div
                                  key={card.title}
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.22, delay: idx * 0.05 }}
                                  className="rounded-2xl bg-[var(--bg)] border border-[var(--line)] p-3.5 flex flex-col gap-1"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="text-2xl">{card.emoji}</span>
                                    <div>
                                      <b className="text-[15px] block leading-snug">{card.title}</b>
                                      <span className="ar text-[12px] text-[var(--soft)] block">
                                        {card.ar}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-[13px] text-[var(--soft)] m-0 mt-1">
                                    {card.desc}
                                  </p>
                                </motion.div>
                              ))}
                            </div>

                            {activeTopic.values && activeTopic.values.length > 0 && (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {activeTopic.values.map((val, idx) => (
                                  <motion.div
                                    key={val.label}
                                    initial={{ opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.2, delay: idx * 0.04 }}
                                    className="rounded-2xl bg-[#ecfeff] border border-[#a5f3fc] py-2.5 px-3 flex items-center justify-center gap-2 text-center"
                                  >
                                    <span className="text-2xl">{val.icon}</span>
                                    <div className="text-right">
                                      <b className="text-[14px] text-[#0e7490] block">
                                        {val.label}
                                      </b>
                                      <span className="ar text-[12px] text-[#0891b2] block">
                                        {val.ar}
                                      </span>
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Mode Toggle: Top-Down Interactive Room Map vs Classic Stages List */}
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-[var(--line)] shadow-2xs">
                          <button
                            type="button"
                            onClick={() => setHomeMapMode('rooms')}
                            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-[14px] font-extrabold cursor-pointer transition-colors ${
                              homeMapMode === 'rooms'
                                ? 'bg-[#0f172a] text-white'
                                : 'bg-transparent text-[var(--soft)] hover:text-[var(--ink)]'
                            }`}
                          >
                            🗺️ מפת החדרים (מבט מלמעלה)
                          </button>
                          <button
                            type="button"
                            onClick={() => setHomeMapMode('stages')}
                            className={`min-h-[40px] px-4 py-1.5 rounded-xl text-[14px] font-extrabold cursor-pointer transition-colors ${
                              homeMapMode === 'stages'
                                ? 'bg-[#6d28d9] text-white'
                                : 'bg-transparent text-[var(--soft)] hover:text-[var(--ink)]'
                            }`}
                          >
                            📋 תצוגת שלבים (1–4)
                          </button>
                        </div>

                        {nextRecommendedStation && (
                          <a
                            href={`#${nextRecommendedStation.id}`}
                            className="min-h-[42px] px-4 py-2 rounded-2xl bg-gradient-to-l from-[#06b6d4] to-[#6d28d9] text-white font-bold text-[14px] no-underline inline-flex items-center gap-2 shadow-xs hover:opacity-95"
                          >
                            <span>
                              🎯 התחנה הבאה: {nextRecommendedStation.ic} {nextRecommendedStation.n}
                            </span>
                            <span>←</span>
                          </a>
                        )}
                      </div>

                      {homeMapMode === 'rooms' ? (
                        <AdventureMap
                          topicId={activeTopicId}
                          stamps={progress.st}
                          challengeRooms={progress.challengeRooms}
                          points={progress.pts}
                          masteredWordsCount={(progress.masteredWords || []).length}
                          avatar={progress.avatar || '🧑‍🎓'}
                          onSelectAvatar={handleSelectAvatar}
                          onSelectTopic={handleSelectTopic}
                          onNavigate={navigate}
                          onOpenWorksheet={setWorksheetKind}
                        />
                      ) : (
                        <div className="bg-white border border-[var(--line)] rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
                          <div className="flex flex-wrap justify-between items-center gap-3">
                            <div>
                              <h3 className="text-[22px] font-extrabold m-0 text-[var(--ink)]">
                                🗺️ מפת העבודה שלי · שלב אחרי שלב
                              </h3>
                              <p className="text-[14px] text-[var(--soft)] m-0 mt-0.5">
                                עוברים שלב־שלב לפי הסדר או לוחצים על שלב כדי להתמקד בו ·{' '}
                                <span className="ar">خريطة العمل خطوة بخطوة</span>
                              </p>
                            </div>
                          </div>

                      <div className="space-y-2">
                        <div className="w-full h-2.5 rounded-full bg-[var(--bg)] border border-[var(--line)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-l from-[#06b6d4] to-[#6d28d9] transition-all duration-300"
                            style={{
                              width: `${Math.max(
                                8,
                                Math.round((topicStampsCount / STAMP_KEYS.length) * 100)
                              )}%`,
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setActiveStageFilter('all')}
                            className={`min-h-[44px] px-3 py-2 rounded-2xl border text-[13px] font-bold cursor-pointer transition-colors ${
                              activeStageFilter === 'all'
                                ? 'bg-[#23143d] text-white border-[#23143d]'
                                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#06b6d4]'
                            }`}
                          >
                            🗺️ כל השלבים (1–4)
                          </button>
                          {roadmapStages.map((stage) => {
                            const selected = activeStageFilter === stage.step;
                            const doneCount = stage.items.filter((st) => {
                              const key = st.id === 'listen' ? 'l1' : st.id;
                              return !!progress.st[stampKey(activeTopicId, key)];
                            }).length;
                            const totalCount = stage.items.length;
                            const allDone = totalCount > 0 && doneCount === totalCount;
                            return (
                              <button
                                key={stage.step}
                                type="button"
                                onClick={() => setActiveStageFilter(stage.step)}
                                className={`min-h-[44px] px-3 py-2 rounded-2xl border text-right cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                                  selected
                                    ? 'bg-[#f5f3ff] border-[#6d28d9] text-[#5b21b6] font-extrabold'
                                    : allDone
                                      ? 'bg-[#ecfdf5] border-[#6ee7b7] text-[#065f46] font-bold'
                                      : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink)] font-bold hover:border-[#06b6d4]'
                                }`}
                              >
                                <span className="text-[13px] truncate">
                                  {stage.icon} שלב {stage.step}
                                </span>
                                <span className="text-[11px] opacity-80 shrink-0 tabular-nums">
                                  {allDone ? '✔' : `${doneCount}/${totalCount}`}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-6 pt-2">
                        {roadmapStages
                          .filter(
                            (st) => activeStageFilter === 'all' || activeStageFilter === st.step
                          )
                          .map((stage, idx) => (
                            <motion.div
                              key={stage.step}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.28, delay: idx * 0.05 }}
                              className="rounded-2xl bg-[var(--bg)] border border-[var(--line)] p-4 sm:p-5 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span className="w-8 h-8 rounded-full bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white font-extrabold text-[15px] grid place-items-center shrink-0">
                                    {stage.step}
                                  </span>
                                  <div>
                                    <h4 className="text-[18px] font-extrabold m-0 text-[var(--ink)]">
                                      {stage.title}
                                    </h4>
                                    <span className="text-[13px] text-[var(--soft)]">
                                      {stage.subtitle}
                                    </span>
                                  </div>
                                </div>
                                <span className="text-[12px] font-bold px-3 py-1 rounded-full bg-white border border-[var(--line)] text-[#5b21b6]">
                                  {stage.badge}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                {stage.items.map((station) => {
                                  const sk = stampKey(
                                    activeTopicId,
                                    station.id === 'listen' ? 'l1' : station.id
                                  );
                                  const done = !!progress.st[sk];
                                  const wsLabel =
                                    station.id === 'listen'
                                      ? 'דפי האזנה'
                                      : station.id === 'exam'
                                        ? 'תקציר מבחן'
                                        : 'דף עבודה';
                                  return (
                                    <motion.div
                                      key={station.id}
                                      whileHover={{ y: -4, scale: 1.015 }}
                                      whileTap={{ scale: 0.985 }}
                                      transition={{ duration: 0.16 }}
                                      style={{ '--stall-color': station.c } as React.CSSProperties}
                                      className={`bg-white rounded-2xl flex flex-col border overflow-hidden transition-shadow hover:shadow-md ${
                                        done ? 'border-[#10b981]' : 'border-[var(--line)]'
                                      }`}
                                    >
                                      <a
                                        href={`#${station.id}`}
                                        className="no-underline text-inherit flex flex-col flex-1"
                                      >
                                        <div className="stall-awning" />
                                        <div className="p-4 flex-1 flex flex-col gap-1">
                                          <div className="flex items-center justify-between">
                                            <span className="text-[30px] leading-none">
                                              {station.ic}
                                            </span>
                                            {done && (
                                              <span className="text-[11px] font-bold text-[#059669] bg-[#ecfdf5] px-2 py-0.5 rounded-full">
                                                הושלם ✓
                                              </span>
                                            )}
                                          </div>
                                          <b className="text-[17px] mt-1.5 leading-snug">
                                            {station.n}
                                          </b>
                                          <span className="ar text-[var(--soft)] text-[14px]">
                                            {station.ar}
                                          </span>
                                          <span className="mt-auto pt-2 text-[12px] text-[var(--soft)]">
                                            {station.lv}
                                          </span>
                                        </div>
                                      </a>
                                      {station.id !== 'arcade' && station.id !== 'challenge' && (
                                        <button
                                          type="button"
                                          onClick={() => setWorksheetKind(station.id)}
                                          className="mx-3 mb-3 py-1.5 px-2.5 rounded-xl bg-[var(--bg)] border border-[var(--line)] text-[var(--soft)] text-[13px] font-medium cursor-pointer hover:text-[var(--ink)] hover:border-[#06b6d4]"
                                        >
                                          🖨️ {wsLabel}
                                        </button>
                                      )}
                                    </motion.div>
                                  );
                                })}
                              </div>
                            </motion.div>
                          ))}
                      </div>
                        </div>
                      )}
                    </div>

                    <div className="bg-white border border-[var(--line)] rounded-2xl p-4 space-y-3">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div className="text-[14px] font-bold text-[var(--soft)]">
                          🔗 קישורים משלימים, מאגר מילים מלא וקובצי PDF להורדה
                        </div>
                        <button
                          type="button"
                          onClick={() => setWorksheetKind('all-vocab')}
                          className="min-h-[38px] px-4 py-1.5 rounded-xl bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white text-[13px] font-bold cursor-pointer shadow-2xs hover:opacity-95"
                        >
                          📚 הדפסת מאגר כל המילים (כל 3 היחידות)
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {EXTERNAL_LINKS.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="no-underline text-inherit rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 flex items-center gap-2.5 hover:border-[#06b6d4] transition-colors"
                          >
                            <span className="text-xl shrink-0">{link.icon}</span>
                            <div className="min-w-0">
                              <b className="block text-[14px] truncate">{link.title}</b>
                              <span className="text-[11px] text-[var(--soft)] block">
                                {link.subtitle} ↗
                              </span>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {(view === 'teacher' || (view === 'home' && isTeacher)) && (
                <TeacherView
                  topicId={activeTopicId}
                  selfChecks={activeSelfChecks}
                  onToggleCheck={handleToggleSelfCheck}
                  onOpenWorksheet={setWorksheetKind}
                  onNavigate={navigate}
                />
              )}

              {view === 'vocab' && (
                <VocabView
                  topicId={activeTopicId}
                  avatar={progress.avatar || '🧑‍🎓'}
                  masteredWords={progress.masteredWords || []}
                  roomDone={!!progress.st[stampKey(activeTopicId, 'vocab')]}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onMasterWords={handleMasterWords}
                  onNavigate={!isTeacher ? navigate : undefined}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'flash' && (
                <FlashcardsView
                  topicId={activeTopicId}
                  activeSet={activeSets.flash}
                  onChangeSet={(val) => setActiveSets((prev) => ({ ...prev, flash: val }))}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'hear' && (
                <HearChooseView
                  topicId={activeTopicId}
                  activeSet={activeSets.hear}
                  onChangeSet={(val) => setActiveSets((prev) => ({ ...prev, hear: val }))}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'memory' && (
                <MemoryView
                  topicId={activeTopicId}
                  activeSet={activeSets.memory}
                  onChangeSet={(val) => setActiveSets((prev) => ({ ...prev, memory: val }))}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'race' && (
                <SpeedRaceView
                  topicId={activeTopicId}
                  activeSet={activeSets.race}
                  onChangeSet={(val) => setActiveSets((prev) => ({ ...prev, race: val }))}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'crossword' && (
                <CrosswordView
                  topicId={activeTopicId}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onMasterWords={handleMasterWords}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'arcade' && (
                <ArcadeView
                  topicId={activeTopicId}
                  avatar={progress.avatar || '🧑‍🎓'}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onMasterWords={handleMasterWords}
                  onNavigate={navigate}
                />
              )}

              {view === 'challenge' && (
                <ChallengeArenaView
                  avatar={progress.avatar || '🧑‍🎓'}
                  studentName={progress.name}
                  totalPoints={progress.pts}
                  challengeRooms={progress.challengeRooms || {}}
                  masteredWords={progress.masteredWords || []}
                  onRoomComplete={handleChallengeRoomComplete}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                  onNavigate={navigate}
                />
              )}

              {view === 'fill' && (
                <FillView
                  topicId={activeTopicId}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'lab' && (
                <LabView
                  topicId={activeTopicId}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'listen' && (
                <ListenHubView
                  topicId={activeTopicId}
                  stamps={progress.st}
                  onSelectPassage={(id) => navigate(id)}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {isListeningPassage && !isMafmarPassage && (
                <ListenPassageView
                  topicId={activeTopicId}
                  passageId={view}
                  onBack={() => navigate('listen')}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {isMafmarPassage && (
                <MafmarListenView
                  topicId={activeTopicId}
                  passageId={view}
                  onBack={() => navigate('listen')}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {view === 'exam' && (
                <MockExamView
                  topicId={activeTopicId}
                  onStamp={handleStamp}
                  onAddPoints={handleAddPoints}
                  onOpenWorksheet={setWorksheetKind}
                />
              )}

              {!isTeacher && view !== 'home' && view !== 'vocab' && view !== 'challenge' && (
                <RoomExitDoor
                  currentView={view}
                  topicId={activeTopicId}
                  avatar={progress.avatar || '🧑‍🎓'}
                  stamps={progress.st}
                  onStamp={handleStamp}
                  onNavigate={navigate}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {renderFooter()}
        <CorrectReactionOverlay />
        <CelebrationToast celebration={celebration} onDismiss={dismissCelebration} />
        <WorksheetModal
          kind={worksheetKind}
          topicId={activeTopicId}
          activeSets={activeSets}
          onClose={() => setWorksheetKind(null)}
        />
      </div>
    </MotionConfig>
  );
}
