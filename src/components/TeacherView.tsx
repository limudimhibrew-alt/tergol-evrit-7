import { useState } from 'react';
import { EXTERNAL_LINKS, getSelfChecks } from '../data/topics';
import type { TopicId, ViewId } from '../types';

interface TeacherViewProps {
  topicId: TopicId;
  selfChecks: boolean[];
  onToggleCheck: (index: number) => void;
  onOpenWorksheet: (kind: string) => void;
  onNavigate?: (view: ViewId) => void;
}

export function TeacherView({
  topicId,
  selfChecks,
  onToggleCheck,
  onOpenWorksheet,
  onNavigate,
}: TeacherViewProps) {
  const [activeStep, setActiveStep] = useState<'all' | number>('all');
  const isTopic2 = topicId === 'topic-2-neighborly-relations';
  const isTopic3 = topicId === 'topic-3-small-initiative';
  const checklist = getSelfChecks(topicId);

  const stages = [
    {
      step: 1,
      time: '10 דק׳ · פתיחה בכיתה',
      title: 'שלב 1 · הכנה וחשיפה למילים',
      subtitle: 'היכרות שמיעתית וחזותית לפני קריאת הטקסט (CEFR A2)',
      goals: [
        'התלמיד מסוגל להכיר כ־40 מילים מרכזיות בהקשר יומיומי של כיתה ז׳.',
        'התלמיד מסוגל לתרגל הגייה מדויקת בעברית עם הברות ותרגום לערבית.',
      ],
      differentiation:
        'למתקשים בקריאה: מתחילים בהקרנת טבלת המיקוד + השמעה בקול, ועובדים בזוגות עם כרטיסיות גזירה.',
      actions: onNavigate ? [{ label: '📋 הקרנת טבלת המילים', route: 'vocab' as ViewId }] : [],
      worksheets: [
        { label: '🖨️ דף אוצר מילים ליחידה', kind: 'vocab' },
        { label: '📚 מאגר כל המילים (כל 3 היחידות)', kind: 'all-vocab' },
        { label: '🃏 כרטיסיות גזירה', kind: 'flash' },
      ],
    },
    {
      step: 2,
      time: '15–20 דק׳ · עבודה בזוגות',
      title: 'שלב 2 · תרגול חווייתי ודיפרנציאלי',
      subtitle: 'מעבר ממשחקים קלים ("שמע ובחר") למשחקי זיכרון ומרוץ זמן',
      goals: [
        'התלמיד מסוגל לזהות מילה מדוברת מתוך הקשבה ללא תלות בקריאה מהירה.',
        'התלמיד מסוגל לשלוף תרגום ומשמעות תוך שיתוף פעולה בזוגות מעורבים.',
      ],
      differentiation:
        'מסלול קל: "שמע ובחר" ו"זיכרון". מסלול מאתגר: תחרות קבוצות ב־60 שניות במרוץ.',
      actions: onNavigate
        ? [
            { label: '👂 שמע ובחר להקרנה', route: 'hear' as ViewId },
            { label: '⏱️ תחרות כיתתית (מרוץ)', route: 'race' as ViewId },
            { label: '🧩 תשבץ המילים', route: 'crossword' as ViewId },
            { label: '🕹️ ארקייד 4 המשחקים החדשים', route: 'arcade' as ViewId },
          ]
        : [],
      worksheets: [
        { label: '👂 דף האזנה + סדר הקראה', kind: 'hear' },
        { label: '🧠 דף התאמה + מפתח', kind: 'memory' },
        { label: '⏱️ מרוץ על הדף', kind: 'race' },
        { label: '🧩 דף תשבץ להדפסה', kind: 'crossword' },
      ],
    },
    {
      step: 3,
      time: '15 דק׳ · העמקה והאזנה',
      title: 'שלב 3 · טקסט, לשון והבנת הנשמע',
      subtitle: 'השלמת משפטים, כשירויות לשון ותמלילי האזנה לכיתה',
      goals: [
        'התלמיד מסוגל לאתר מידע מפורש בהאזנה (מי, מה, מתי, איפה, מדוע).',
        isTopic3
          ? 'התלמיד מסוגל להבין שלבים ביוזמה (סקר, הצעה, אישור ותורנות) ולתרגל שורש ש־מ־ר ומילות קישור.'
          : isTopic2
            ? 'התלמיד מסוגל להבחין בין תגובה פוגענית לשיחה מכבדת ולתרגל שורש ע־ז־ר ומילות קישור.'
            : 'התלמיד מסוגל להבחין בין תגובה פוגענית להקשבה בכבוד ולתרגל שורש ב־ש־ל ומילות קישור.',
      ],
      differentiation:
        'אפשר להשמיע את הקטעים במליאה או להדפיס למורה את התמליל המלא להקראה בקצב הכיתה.',
      actions: onNavigate
        ? [
            { label: '✍️ משלימים את הטקסט', route: 'fill' as ViewId },
            { label: '🧪 מעבדת הלשון', route: 'lab' as ViewId },
            { label: '🎧 קטעי האזנה + תמליל', route: 'listen' as ViewId },
          ]
        : [],
      worksheets: [
        { label: '✍️ דף השלמת טקסט', kind: 'fill' },
        { label: '🧪 דף מעבדת לשון', kind: 'lab' },
        { label: '📝 דף האזנה דמה 1 (5 שאלות)', kind: 'M:ml1' },
        { label: '📝 דף האזנה דמה 2 (5 שאלות)', kind: 'M:ml2' },
        { label: '📄 תמליל ומפתח · דמה 1', kind: 'MT:ml1' },
        { label: '📄 תמליל ומפתח · דמה 2', kind: 'MT:ml2' },
        { label: '📄 תמליל ומפתח · האזנה 1', kind: 'T:l1' },
        { label: '📄 תמליל ומפתח · האזנה 2', kind: 'T:l2' },
        { label: '📄 תמליל ומפתח · האזנה 3', kind: 'T:l3' },
        { label: '📄 תמליל ומפתח · האזנה 4', kind: 'T:l4' },
      ],
    },
    {
      step: 4,
      time: 'שיעור מסכם · הערכה',
      title: 'שלב 4 · מבחן הדמה, מיפוי והערכה',
      subtitle: 'הרצת מבחן הדמה המלא (30 שאלות), הורדת PDF ומעקב מטרות',
      goals: [
        'התלמיד מסוגל להשיב על מבחן דמה מלא במבנה המפמ״ר (חלק א׳ האזנה, חלק ב׳ הבנת הנקרא ולשון, חלק ג׳ כתיבה).',
        'התלמיד מסוגל לזהות, בעזרת משוב מיידי, את החוזקות שלו ואת הנקודות לחיזוק לקראת המבחן.',
      ],
      differentiation:
        'התלמידים ממלאים רשימת מעקב של 5 מדדים ובודקים מוכנות לפני הכתיבה המסכמת.',
      actions: onNavigate
        ? [
            { label: '📝 מבחן הדמה המלא (30 שאלות)', route: 'exam' as ViewId },
            { label: '🏆 אתגר 3 היחידות המשולב (120 מילים)', route: 'challenge' as ViewId },
          ]
        : [],
      worksheets: [
        { label: '📝 תקציר מבחן להדפסה', kind: 'exam' },
        { label: '🖨️ חוברת כל דפי העבודה', kind: 'all' },
      ],
    },
  ];

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1140px] mx-auto space-y-6">
        <div className="bg-white border border-[#e4dcf5] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <img
              src="/assets/img/portal-teacher.webp"
              alt="מערכת למורה"
              referrerPolicy="no-referrer"
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-contain bg-[#f8f7ff] border border-[#e4dcf5] p-1 shrink-0"
            />
            <div>
              <span className="inline-block text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-[#ede9fe] text-[#5b21b6] mb-1">
                מערכת למורה ·{' '}
                {isTopic3
                  ? 'נושא 3: יוזמה קטנה, שינוי גדול'
                  : isTopic2
                    ? 'נושא 2: יחסי שכנות'
                    : 'נושא 1: מאכלים מסורתיים'}
              </span>
              <h2 className="text-[clamp(22px,3vw,30px)] font-extrabold m-0 text-[#23143d]">
                מפת העבודה למורה · 4 שלבי ההוראה
              </h2>
              <p className="text-[14px] text-[#5f537a] m-0 mt-0.5">
                תכנון מסודר לכיתה ז׳ (A2): מפתיחה והיכרות ועד מבחן דמה, כולל תמלילים ומפתחות תשובות.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenWorksheet('all-vocab')}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#f5f3ff] border-2 border-[#6d28d9] text-[#5b21b6] font-extrabold cursor-pointer hover:bg-[#ede9fe] whitespace-nowrap"
            >
              📚 מאגר כל המילים (3 יחידות)
            </button>
            <button
              type="button"
              onClick={() => onOpenWorksheet('all')}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white font-bold cursor-pointer shadow-xs hover:opacity-95 whitespace-nowrap"
            >
              🖨️ הדפסת חוברת מלאה ({isTopic3 ? 'יוזמה' : isTopic2 ? 'שכנות' : 'מאכלים'})
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#e4dcf5] rounded-3xl p-5 shadow-xs space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <button
              type="button"
              onClick={() => setActiveStep('all')}
              className={`min-h-[44px] px-3 py-2 rounded-2xl border text-[13px] font-bold cursor-pointer transition-colors ${
                activeStep === 'all'
                  ? 'bg-[#23143d] text-white border-[#23143d]'
                  : 'bg-[#f8f7ff] text-[#23143d] border-[#e4dcf5] hover:border-[#06b6d4]'
              }`}
            >
              🗺️ כל 4 השלבים
            </button>
            {stages.map((st) => {
              const selected = activeStep === st.step;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActiveStep(st.step)}
                  className={`min-h-[44px] px-3 py-2 rounded-2xl border text-[13px] font-bold cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                      : 'bg-[#f8f7ff] text-[#23143d] border-[#e4dcf5] hover:border-[#06b6d4]'
                  }`}
                >
                  שלב {st.step} · {st.time.split(' · ')[0]}
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            {stages
              .filter((st) => activeStep === 'all' || activeStep === st.step)
              .map((st) => (
                <div
                  key={st.step}
                  className="rounded-2xl bg-[#f8f7ff] border border-[#e4dcf5] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-gradient-to-l from-[#6d28d9] to-[#0891b2] text-white font-extrabold text-[15px] grid place-items-center shrink-0">
                        {st.step}
                      </span>
                      <div>
                        <h3 className="text-[18px] font-extrabold m-0 text-[#23143d]">{st.title}</h3>
                        <div className="text-[13px] text-[#5f537a]">{st.subtitle}</div>
                      </div>
                    </div>
                    <span className="text-[12px] font-bold px-3 py-1 rounded-full bg-white border border-[#e4dcf5] text-[#5b21b6]">
                      {st.time}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-white rounded-xl border border-[#e4dcf5] p-3.5">
                      <b className="text-[13px] text-[#5b21b6] block mb-1.5">🎯 מטרות השלב:</b>
                      <ul className="m-0 pr-4 space-y-1 list-disc text-[14px] text-[#23143d]">
                        {st.goals.map((g) => (
                          <li key={g}>{g}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-white rounded-xl border border-[#e4dcf5] p-3.5">
                      <b className="text-[13px] text-[#0891b2] block mb-1.5">
                        🧩 התאמה לתלמידים (דיפרנציאציה בכיתה ז׳):
                      </b>
                      <p className="m-0 text-[14px] text-[#23143d] leading-relaxed">
                        {st.differentiation}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {st.actions.map((act) => (
                      <button
                        key={act.route}
                        type="button"
                        onClick={() => onNavigate?.(act.route)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#6d28d9] text-white text-[13px] font-bold cursor-pointer hover:opacity-95"
                      >
                        {act.label}
                      </button>
                    ))}
                    {st.worksheets.map((ws) => (
                      <button
                        key={ws.kind}
                        type="button"
                        onClick={() => onOpenWorksheet(ws.kind)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-[#ddd6fe] text-[#5b21b6] text-[13px] font-bold cursor-pointer hover:bg-[#ede9fe]"
                      >
                        {ws.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-5">
          <div className="bg-white border border-[#e4dcf5] rounded-2xl p-5">
            <h3 className="text-lg font-extrabold mb-2 text-[#23143d]">
              ✅ רשימת מעקב כיתתית · <span className="ar">تقييم ذاتي</span>
            </h3>
            <div className="space-y-1.5">
              {checklist.map((item, idx) => (
                <label
                  key={item}
                  className="flex items-center gap-2.5 min-h-[38px] text-[14px] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={!!selfChecks[idx]}
                    onChange={() => onToggleCheck(idx)}
                    className="w-5 h-5 shrink-0 accent-[#6d28d9] cursor-pointer"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#e4dcf5] rounded-2xl p-5">
            <h3 className="text-lg font-extrabold mb-1">
              🔗 אתרים וקישורים משלימים · <span className="ar">روابط ومصادر مساندة</span>
            </h3>
            <p className="text-[#5f537a] text-[13px] mb-3">
              גישה ישירה לאתר בניין השכנים, לפעילות השיתופית ולקובצי ה־PDF של מבחני הדמה:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {EXTERNAL_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-[#e4dcf5] bg-[#f8f7ff] hover:border-[#06b6d4] no-underline text-[#23143d] transition-colors"
                >
                  <span className="text-xl shrink-0">{link.icon}</span>
                  <div className="min-w-0">
                    <b className="block text-[14px] truncate">{link.title}</b>
                    <span className="text-[11px] text-[#5f537a] block">{link.subtitle} ↗</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
