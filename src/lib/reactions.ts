export interface ReactionEvent {
  id: number;
  he: string;
  ar: string;
  emoji: string;
  pts: number;
  streak: number;
  variant: 'fox' | 'rocket';
  accent: string;
}

type ReactionListener = (event: ReactionEvent) => void;

const CHEERS: Array<{ he: string; ar: string; emoji: string; accent: string }> = [
  { he: 'אלוף/ה! בול למטרה!', ar: 'أحسنت! بالضبط!', emoji: '🎯', accent: '#6d28d9' },
  { he: 'וואו! איזה ראש חד!', ar: 'رائع! ذكاء مذهل!', emoji: '⚡', accent: '#0891b2' },
  { he: 'בול בפוני! ממשיכים!', ar: 'ممتاز! واصل التقدّم!', emoji: '🌟', accent: '#059669' },
  { he: 'מטורף! עוד מילה בזיכרון!', ar: 'مدهش! كلمة في الذاكرة!', emoji: '🧠', accent: '#db2777' },
  { he: 'שחקן/ית על! לא עוצרים!', ar: 'بطل حقيقي! استمر!', emoji: '👑', accent: '#d97706' },
  { he: 'בום! תשובה מושלמת!', ar: 'إجابة مثالية!', emoji: '💥', accent: '#7c3aed' },
  { he: 'איזה כיף! צברת נקודות!', ar: 'يا سلام! كسبت نقاطًا!', emoji: '🎉', accent: '#0284c7' },
  { he: 'כוכב/ת אמיתי/ת!', ar: 'نجم حقيقي!', emoji: '⭐', accent: '#16a34a' },
  { he: 'על הגל! קדימה לחדר הבא!', ar: 'على المسار الصحيح!', emoji: '🚀', accent: '#ea580c' },
  { he: 'פיצוץ של הצלחה!', ar: 'نجاح رائع جدًا!', emoji: '🔥', accent: '#9333ea' },
];

const listeners = new Set<ReactionListener>();
let nextId = 1;
let cheerIdx = 0;
let streak = 0;
let lastTriggerAt = 0;

export function subscribeReactions(listener: ReactionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetReactionStreak(): void {
  streak = 0;
}

export function triggerReaction(options?: { pts?: number; big?: boolean }): ReactionEvent | null {
  const now = Date.now();
  // Prevent double-firing if multiple hooks fire on the same correct answer
  if (now - lastTriggerAt < 380) {
    return null;
  }
  // Reset streak gently if the student paused for over 45 seconds
  if (lastTriggerAt > 0 && now - lastTriggerAt > 45000) {
    streak = 0;
  }
  lastTriggerAt = now;
  streak += 1;

  const pts = Math.max(1, Math.round(options?.pts ?? 1));
  const cheer = CHEERS[cheerIdx % CHEERS.length];
  cheerIdx += 1;

  const isRocket = Boolean(options?.big) || streak >= 3 || pts >= 4;
  const event: ReactionEvent = {
    id: nextId++,
    he:
      streak >= 5
        ? `סופר רצף ×${streak}! אי אפשר לעצור אותך!`
        : streak >= 3
          ? `רצף אש ×${streak}! ${cheer.he}`
          : cheer.he,
    ar: streak >= 3 ? `سلسلة رائعة ×${streak}! ${cheer.ar}` : cheer.ar,
    emoji: streak >= 3 ? '🚀' : cheer.emoji,
    pts,
    streak,
    variant: isRocket ? 'rocket' : 'fox',
    accent: cheer.accent,
  };

  listeners.forEach((fn) => fn(event));
  return event;
}
