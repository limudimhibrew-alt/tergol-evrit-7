import type {
  DesignId,
  DesignThemeDef,
  ExternalLinkItem,
  MafmarAnswers,
  MafmarGradeResult,
  MafmarListeningPassage,
  QuizQuestion,
  SetFilterKey,
  StationDef,
  TaggedWord,
  TopicCatalogItem,
  TopicConfig,
  TopicId,
  WordItem,
} from "../types";
import {
  EXTRA_PRON_T1,
  FILL_QS_T1,
  LAB_QS_T1,
  LISTEN_T1,
  MAFMAR_LISTEN_T1,
  SELF_CHECKS_T1,
  SETS_AR_T1,
  SETS_T1,
  WORDS_T1,
} from "./topic1Data";
import {
  EXTRA_PRON_T2,
  FILL_QS_T2,
  LAB_QS_T2,
  LISTEN_T2,
  MAFMAR_LISTEN_T2,
  SELF_CHECKS_T2,
  SETS_AR_T2,
  SETS_T2,
  WORDS_T2,
} from "./topic2Data";
import {
  EXTRA_PRON_T3,
  FILL_QS_T3,
  LAB_QS_T3,
  LISTEN_T3,
  MAFMAR_LISTEN_T3,
  SELF_CHECKS_T3,
  SETS_AR_T3,
  SETS_T3,
  WORDS_T3,
} from "./topic3Data";

export const STATIONS: StationDef[] = [
  {
    "id": "vocab",
    "ic": "📋",
    "n": "טבלת מיקוד",
    "ar": "جدول المفردات",
    "c": "#6d28d9",
    "lv": "מתחילים כאן"
  },
  {
    "id": "flash",
    "ic": "🃏",
    "n": "כרטיסיות",
    "ar": "بطاقات",
    "c": "#06b6d4",
    "lv": "לכולם · גם בלי קריאה"
  },
  {
    "id": "hear",
    "ic": "👂",
    "n": "שמע ובחר",
    "ar": "اسمع واختر",
    "c": "#7c3aed",
    "lv": "לכולם · גם בלי קריאה"
  },
  {
    "id": "memory",
    "ic": "🧠",
    "n": "משחק זיכרון",
    "ar": "لعبة الذاكرة",
    "c": "#0d9488",
    "lv": "קל"
  },
  {
    "id": "race",
    "ic": "⏱️",
    "n": "מרוץ השוק",
    "ar": "سباق السوق",
    "c": "#0891b2",
    "lv": "בינוני · נגד השעון"
  },
  {
    "id": "crossword",
    "ic": "🧩",
    "n": "תשבץ המילים",
    "ar": "الكلمات المتقاطعة",
    "c": "#0f766e",
    "lv": "חדש · תשבץ לכל יחידה"
  },
  {
    "id": "arcade",
    "ic": "🕹️",
    "n": "ארקייד המשחקים",
    "ar": "صالة الألعاب الجديدة",
    "c": "#ea580c",
    "lv": "4 משחקים חדשים · אתגר"
  },
  {
    "id": "fill",
    "ic": "✍️",
    "n": "משלימים את הטקסט",
    "ar": "أكمل النصّ",
    "c": "#6d28d9",
    "lv": "בינוני · הבנת הנקרא"
  },
  {
    "id": "lab",
    "ic": "🧪",
    "n": "מעבדת הלשון",
    "ar": "مختبر اللغة",
    "c": "#0d9488",
    "lv": "מאתגר · כשירויות לשון"
  },
  {
    "id": "listen",
    "ic": "🎧",
    "n": "האזנה על המשחקים",
    "ar": "استماع عن الألعاب",
    "c": "#06b6d4",
    "lv": "4 קטעים · A2"
  },
  {
    "id": "exam",
    "ic": "📝",
    "n": "מבחן הדמה",
    "ar": "امتحان تجريبي",
    "c": "#5b21b6",
    "lv": "30 שאלות · 100 נק׳"
  },
  {
    "id": "challenge",
    "ic": "🏆",
    "n": "אתגר 3 היחידות",
    "ar": "تحدّي الوحدات الثلاث",
    "c": "#d97706",
    "lv": "120 מילים · 5 חדרי בריחה"
  },
  {
    "id": "teacher",
    "ic": "🍎",
    "n": "למורה",
    "ar": "للمعلّم/ة",
    "c": "#7c3aed",
    "lv": "מטרות, הפעלה, חוברת דפי עבודה"
  }
];

export const STAMP_KEYS: string[] = [
  "vocab",
  "flash",
  "hear",
  "memory",
  "race",
  "crossword",
  "arcade",
  "fill",
  "lab",
  "l1",
  "l2",
  "l3",
  "l4",
  "ml1",
  "ml2",
  "exam"
];

export const STAMP_NAMES: Record<string, string> = {
  "vocab": "חדר המילים",
  "flash": "כרטיסיות",
  "hear": "שמע",
  "memory": "זיכרון",
  "race": "מרוץ",
  "crossword": "תשבץ",
  "arcade": "ארקייד",
  "fill": "השלמה",
  "lab": "לשון",
  "l1": "האזנה 1",
  "l2": "האזנה 2",
  "l3": "האזנה 3",
  "l4": "האזנה 4",
  "ml1": "דמה האזנה 1",
  "ml2": "דמה האזנה 2",
  "exam": "מבחן דמה",
  "challenge": "אלוף 3 היחידות"
};

export const EXTERNAL_LINKS: ExternalLinkItem[] = [
  {
    "title": "אתר היחידה · בניין השכנים",
    "subtitle": "Google Sites · פעילויות משלימות",
    "icon": "🏢",
    "url": "https://sites.google.com/view/benyan-hash5enem/full-page-embed"
  },
  {
    "title": "פעילות אינטראקטיבית משותפת",
    "subtitle": "קישור ללמידה ותרגול נוסף",
    "icon": "✨",
    "url": "https://gemini.google.com/share/7b59a8b5aee23443fa8f105f6ce104f1?skid=02623239-cda3-4137-9219-51cd9781437f"
  },
  {
    "title": "מבחן דמה PDF · נושא 1",
    "subtitle": "מאכלים מסורתיים (11 עמודים)",
    "icon": "🍲",
    "url": "/assets/aistudio/____-______-________-____-___1__0ebd61f5.pdf"
  },
  {
    "title": "מבחן דמה PDF · נושא 2",
    "subtitle": "יחסי שכנות (11 עמודים)",
    "icon": "🤝",
    "url": "/assets/aistudio/_________________________________1__e8695f0f.pdf"
  },
  {
    "title": "מבחן דמה PDF · נושא 3",
    "subtitle": "יוזמה קטנה, שינוי גדול (11 עמודים)",
    "icon": "💡",
    "url": "/assets/aistudio/____-_____-____-_____-____-____-___1__941c97b6.pdf"
  },
  {
    "title": "תרגול מקוון · יוזמה קטנה, שינוי גדול",
    "subtitle": "תחנות אינטראקטיביות נוספות לנושא 3",
    "icon": "🌱",
    "url": "https://initiative-grade7-hebrew.safnour83.chatgpt.site/"
  }
];

export const DESIGN_THEMES: Record<DesignId, DesignThemeDef> = {
  "market": {
    "id": "market",
    "label": "סגול וטורקיז",
    "description": "עיצוב מותאם לסמלי המערכת בגווני סגול וטורקיז"
  },
  "portal": {
    "id": "portal",
    "label": "טורקיז נקי",
    "description": "פריסה בהירה ונקייה בגווני תכלת וסגול"
  }
};

export const TOPICS_CATALOG: TopicCatalogItem[] = [
  {
    "id": "topic-1-traditional-food",
    "numberLabel": "נושא 1",
    "title": "מאכלים מסורתיים",
    "shortTitle": "מאכלים ומסורת",
    "subtitleAr": "المأكولات التقليديّة والتراث",
    "level": "A2 · כיתה ז׳",
    "imageUrl": "/assets/aistudio/______________________________79289877.png",
    "imageAlt": "מאכלים ומסורת – פלאפל, חומוס, עלי גפן, לבנה ופיתות",
    "accentColor": "#6d28d9",
    "ringColor": "#06b6d4",
    "enabled": true,
    "teenHook": "לכל סיר בבית יש זיכרון: מהריח במטבח של סבתא ועד שוק המאכלים בכיתה ז׳!",
    "teenHookAr": "لكلّ طبق في البيت ذكرى جميلة: من مطبخ الجدّة إلى سوق المأكولات في الصفّ!",
    "emotionPrompt": "איך מרגישים כשחברים טועמים מהמאכל של הבית ומקשיבים לסיפור שלך?",
    "sceneCards": [
      {
        "emoji": "🥘",
        "title": "המטבח של סבתא",
        "ar": "مطبخ الجدّة",
        "desc": "לינא עומדת ליד סבתא, שוטפת אורז, חותכת חצילים ושומרת על המתכון."
      },
      {
        "emoji": "🏪",
        "title": "שוק המאכלים בכיתה",
        "ar": "سوق المأكولات في الصفّ",
        "desc": "כל תלמיד מביא מאכל מהבית, מספר עליו ומקשיב לחברים בכבוד."
      },
      {
        "emoji": "🫶",
        "title": "לדבר בכבוד",
        "ar": "الحديث باحترام",
        "desc": "גם אם הטעם חדש ושונה – מקשיבים יפה ומבינים שלכל מאכל יש סיפור."
      }
    ]
  },
  {
    "id": "topic-2-neighborly-relations",
    "numberLabel": "נושא 2",
    "title": "יחסי שכנות ושיתוף פעולה",
    "shortTitle": "יחסי שכנות ושיתוף פעולה",
    "subtitleAr": "علاقات الجيرة والتعاون",
    "level": "A2 · כיתה ז׳",
    "imageUrl": "/assets/aistudio/________________________6474cb1a.png",
    "imageAlt": "יחסי שכנות ושיתוף פעולה – עזרה הדדית, כבוד, ערבות הדדית וקהילה חזקה",
    "accentColor": "#0891b2",
    "ringColor": "#7c3aed",
    "enabled": true,
    "teenHook": "גם חיוך במעלית, להנמיך מוזיקה או להרים שקית לשכנה יכולים להפוך בניין שלם לבית חם!",
    "teenHookAr": "ابتسامة في المصعد أو مساعدة جارة كبيرة تصنع من المبنى كلّه بيتًا دافئًا!",
    "emotionPrompt": "איך זה מרגיש כשיש על מי לסמוך בדלת ליד וכולם שומרים על אווירה טובה?",
    "values": [
      {
        "label": "עזרה הדדית",
        "ar": "المساعدة المتبادلة",
        "icon": "🤝"
      },
      {
        "label": "כבוד",
        "ar": "الاحترام",
        "icon": "🙏"
      },
      {
        "label": "ערבות הדדית",
        "ar": "التكافل والتضامن",
        "icon": "🫶"
      },
      {
        "label": "קהילה חזקה",
        "ar": "مجتمع قويّ",
        "icon": "🏘️"
      }
    ],
    "sceneCards": [
      {
        "emoji": "🛍️",
        "title": "השקיות של מרים",
        "ar": "أكياس مريم",
        "desc": "השקית נקרעה ליד הדלת – ומיד בני נוער ושכנים אוספים ומעלים לדירה."
      },
      {
        "emoji": "💬",
        "title": "קבוצת הבניין ושיחה רגועה",
        "ar": "مجموعة المبنى وحوار هادئ",
        "desc": "לא כועסים בהודעות – בודקים יחד, מדברים בכבוד ופותרים כל אי־הבנה."
      },
      {
        "emoji": "🌳",
        "title": "מנקים ושותלים בחצר",
        "ar": "تعاون في ساحة المبنى",
        "desc": "מחווה קטנה של בני נוער הופכת מקום מגורים לקהילה בטוחה ונעימה."
      }
    ]
  },
  {
    "id": "topic-3-small-initiative",
    "numberLabel": "נושא 3",
    "title": "יוזמה קטנה, שינוי גדול",
    "shortTitle": "יוזמה קטנה, שינוי גדול",
    "subtitleAr": "مبادرة صغيرة، تغيير كبير",
    "level": "A2 · כיתה ז׳",
    "imageUrl": "/assets/aistudio/121__a93c0a32.png",
    "imageAlt": "יוזמה קטנה, שינוי גדול – נורה עם נבט, ספר פתוח ותלמידים משתפים פעולה",
    "accentColor": "#7c3aed",
    "ringColor": "#10b981",
    "enabled": true,
    "teenHook": "רעיון קטן של תלמיד או תלמידה אחת — סקר קצר, הצעה ברורה ותורנות — יכול לשנות את האווירה בכל בית הספר!",
    "teenHookAr": "فكرة صغيرة من طالب واحد — استطلاع قصير واقتراح واضح ومناوبة — تغيّر أجواء المدرسة كلّها!",
    "emotionPrompt": "איך מרגישים כשלוקחים אחריות ורואים רעיון שלך הופך למציאות בבית הספר?",
    "values": [
      {
        "label": "יוזמה",
        "ar": "المبادرة",
        "icon": "💡"
      },
      {
        "label": "אחריות",
        "ar": "المسؤوليّة",
        "icon": "🛡️"
      },
      {
        "label": "הקשבה",
        "ar": "الإصغاء",
        "icon": "👂"
      },
      {
        "label": "עבודה משותפת",
        "ar": "العمل المشترك",
        "icon": "🤝"
      }
    ],
    "sceneCards": [
      {
        "emoji": "📊",
        "title": "סקר בכיתות",
        "ar": "استطلاع رأي في الصفوف",
        "desc": "רים ויוסף שואלים את התלמידים מה חסר בחצר ומגלים שרובם רוצים פינה שקטה."
      },
      {
        "emoji": "📚",
        "title": "הפינה השקטה ליד הספרייה",
        "ar": "الزاوية الهادئة بجانب المكتبة",
        "desc": "ספסלים, עציצים עם צמחים ומדף ספרים — הצעה ברורה שמקבלת אישור מהמנהל."
      },
      {
        "emoji": "🗓️",
        "title": "לוח תורנות ואחריות",
        "ar": "لوحة المناوبات والمسؤوليّة",
        "desc": "מקשיבים לחברים, פותרים ויכוחים בכבוד ותולים לוח תורנות לטיפול בצמחים."
      }
    ]
  }
];

export const LOGO_URL = "/assets/aistudio/__________________________9364ac33.png";

export function formatWordPron(word: WordItem): string {
  return `${word.nq} (${word.syllables} · ${word.phoneticAr})`;
}

const NIKUD_RE = /[\u0591-\u05C7]/g;

export function lookupPron(term: string): { say: string; pron: string } {
  const trimmed = term.trim();
  const stripped = trimmed.replace(NIKUD_RE, "");
  const found = [...WORDS_T1, ...WORDS_T2, ...WORDS_T3].find(
    (w) => w.he === trimmed || w.nq === trimmed || w.nq.replace(NIKUD_RE, "") === stripped
  );
  if (found) {
    return { say: found.nq, pron: formatWordPron(found) };
  }
  const extra =
    EXTRA_PRON_T1[trimmed] ||
    EXTRA_PRON_T1[stripped] ||
    EXTRA_PRON_T2[trimmed] ||
    EXTRA_PRON_T2[stripped] ||
    EXTRA_PRON_T3[trimmed] ||
    EXTRA_PRON_T3[stripped];
  if (extra) {
    return { say: extra.nq, pron: `${extra.nq} (${extra.syllables} · ${extra.phoneticAr})` };
  }
  return { say: trimmed, pron: trimmed };
}

export function stampKey(topicId: TopicId, key: string): string {
  if (topicId === "topic-2-neighborly-relations") return `t2_${key}`;
  if (topicId === "topic-3-small-initiative") return `t3_${key}`;
  return key;
}

export function getTopicConfig(topicId: TopicId): TopicConfig {
  if (topicId === "topic-3-small-initiative") {
    return {
      topicId,
      topicLabel: "נושא 3 · יוזמה קטנה, שינוי גדול",
      topicTitle: "יוזמה קטנה, שינוי גדול",
      topicSubtitleAr: "مبادرة صغيرة، تغيير كبير",
      words: WORDS_T3,
      sets: SETS_T3,
      setsAr: SETS_AR_T3,
      fillQuestions: FILL_QS_T3,
      fillSubtitle: "משפטים מתוך \"יוזמה קטנה, שינוי גדול\". בוחרים את המילה החסרה.",
      labQuestions: LAB_QS_T3,
      labSubtitle:
        "יחיד ורבים, שורש ש־מ־ר, מילות קישור, מילות הפניה, חלקי דיבר והתאמה – כמו בחלק ב׳ של המבחן.",
      listeningPassages: LISTEN_T3,
      listeningSubtitle:
        "ארבעה קטעים ברמה A2 על יוזמות של תלמידי כיתה ז׳: פח מחזור, הפינה השקטה, מועצת התלמידים וסיפור הצלחה.",
      raceTitle: "מרוץ היוזמה",
      raceSubtitle:
        "60 שניות! תמונה ומילה בערבית ← בוחרים את המילה בעברית ושומעים את ההגייה שלה. 8 נכונות = חותמת.",
      raceAr: "٦٠ ثانية – أسرع مبادر في المدرسة!",
    };
  }
  if (topicId === "topic-2-neighborly-relations") {
    return {
      topicId,
      topicLabel: "נושא 2 · יחסי שכנות",
      topicTitle: "יחסי שכנות ושיתוף פעולה",
      topicSubtitleAr: "علاقات الجيرة والتعاون",
      words: WORDS_T2,
      sets: SETS_T2,
      setsAr: SETS_AR_T2,
      fillQuestions: FILL_QS_T2,
      fillSubtitle: "משפטים מתוך \"שכנות טובה מתחילה בדלת ליד\". בוחרים את המילה החסרה.",
      labQuestions: LAB_QS_T2,
      labSubtitle:
        "יחיד ורבים, שורש ע־ז־ר, מילות קישור, מילות הפניה, חלקי דיבר והתאמה – כמו בחלק ב׳ של המבחן.",
      listeningPassages: LISTEN_T2,
      listeningSubtitle:
        "ארבעה קטעים ברמה A2 על יחסי שכנות ושיתוף פעולה בכיתה ז׳: סיפור, הודעה, שיחה ופעילות בחצר.",
      raceTitle: "מרוץ השכונה",
      raceSubtitle:
        "60 שניות! תמונה ומילה בערבית ← בוחרים את המילה בעברית ושומעים את ההגייה שלה. 8 נכונות = חותמת.",
      raceAr: "٦٠ ثانية – أسرع جار متعاون في الحيّ!",
    };
  }
  return {
    topicId: "topic-1-traditional-food",
    topicLabel: "נושא 1 · מאכלים מסורתיים",
    topicTitle: "מאכלים מסורתיים – לכל מאכל יש סיפור",
    topicSubtitleAr: "المأكولات التقليديّة – لكلّ أكلة حكاية",
    words: WORDS_T1,
    sets: SETS_T1,
    setsAr: SETS_AR_T1,
    fillQuestions: FILL_QS_T1,
    fillSubtitle: "משפטים מתוך \"לכל מאכל יש סיפור\". בוחרים את המילה החסרה.",
    labQuestions: LAB_QS_T1,
    labSubtitle:
      "יחיד ורבים, שורש ב־ש־ל, מילות קישור, מילות הפניה, חלקי דיבר והתאמה – כמו בחלק ב׳ של המבחן.",
    listeningPassages: LISTEN_T1,
    listeningSubtitle:
      "ארבעה קטעים ברמה A2 על יום התחנות בכיתה: סיפור, הודעה, שיחה ותחרות. מאזינים פעמיים ועונים על שאלות איתור מידע והבנה.",
    raceTitle: "מרוץ השוק",
    raceSubtitle:
      "60 שניות! תמונה ומילה בערבית ← בוחרים את המילה בעברית ושומעים את ההגייה שלה. 8 נכונות = חותמת.",
    raceAr: "٦٠ ثانية – أسرع بائع في السوق!",
  };
}

export function getSelfChecks(topicId: TopicId): string[] {
  if (topicId === "topic-3-small-initiative") return SELF_CHECKS_T3;
  return topicId === "topic-2-neighborly-relations" ? SELF_CHECKS_T2 : SELF_CHECKS_T1;
}

export function getMafmarListening(topicId: TopicId): MafmarListeningPassage[] {
  if (topicId === "topic-3-small-initiative") return MAFMAR_LISTEN_T3;
  return topicId === "topic-2-neighborly-relations" ? MAFMAR_LISTEN_T2 : MAFMAR_LISTEN_T1;
}

export function gradeMafmarListening(
  passage: MafmarListeningPassage,
  answers: MafmarAnswers
): MafmarGradeResult {
  const trim = (v?: string) => (v || "").trim();
  const q1Earned = answers.q1 === passage.q1.correctIndex ? passage.q1.points : 0;
  const q2Earned = answers.q2 === passage.q2.correctIndex ? passage.q2.points : 0;
  let q3Earned = 0;
  passage.q3.items.forEach((item, idx) => {
    if (trim(answers.q3[idx]) === trim(item.answer)) q3Earned += 1;
  });
  let q4Earned = 0;
  passage.q4.statements.forEach((stmt, idx) => {
    if (answers.q4[idx] === stmt.answer) q4Earned += 2;
  });
  const q5Earned = answers.q5 === passage.q5.correctIndex ? passage.q5.points : 0;
  return {
    total: q1Earned + q2Earned + q3Earned + q4Earned + q5Earned,
    max: passage.points,
    details: {
      q1: {
        earned: q1Earned,
        max: passage.q1.points,
        correctText: passage.q1.options[passage.q1.correctIndex],
      },
      q2: {
        earned: q2Earned,
        max: passage.q2.points,
        correctText: passage.q2.options[passage.q2.correctIndex],
      },
      q3: {
        earned: q3Earned,
        max: passage.q3.points,
        correctText: passage.q3.items.map((it, i) => `${i + 1}. ${it.answer}`).join(" · "),
      },
      q4: {
        earned: q4Earned,
        max: passage.q4.points,
        correctText: passage.q4.statements.map((st, i) => `${i + 1}. ${st.answer}`).join(" · "),
      },
      q5: {
        earned: q5Earned,
        max: passage.q5.points,
        correctText: passage.q5.options[passage.q5.correctIndex],
      },
    },
  };
}

export function enrichQuizPron(questions: QuizQuestion[]): QuizQuestion[] {
  return questions.map((q) => {
    const info = q.o.map((opt) => lookupPron(opt));
    return {
      ...q,
      optionSay: info.map((x) => x.say),
      optionPron: info.map((x) => x.pron),
    };
  });
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function escapeHtml(str: unknown): string {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;",
    };
    return map[ch] || ch;
  });
}

export function filterWords(
  setKey: SetFilterKey,
  topicId: TopicId = "topic-1-traditional-food"
): WordItem[] {
  const list =
    topicId === "topic-3-small-initiative"
      ? WORDS_T3
      : topicId === "topic-2-neighborly-relations"
        ? WORDS_T2
        : WORDS_T1;
  return setKey === "all" ? list : list.filter((w) => w.g === setKey);
}

export function getTaggedWordsForTopic(topicId: TopicId): TaggedWord[] {
  if (topicId === "topic-2-neighborly-relations") {
    return WORDS_T2.map((w) => ({
      ...w,
      topicId,
      topicNum: 2,
      topicShort: "יחסי שכנות",
      topicEmoji: "🤝",
      topicColor: "#0891b2",
    }));
  }
  if (topicId === "topic-3-small-initiative") {
    return WORDS_T3.map((w) => ({
      ...w,
      topicId,
      topicNum: 3,
      topicShort: "יוזמה קטנה",
      topicEmoji: "💡",
      topicColor: "#059669",
    }));
  }
  return WORDS_T1.map((w) => ({
    ...w,
    topicId: "topic-1-traditional-food",
    topicNum: 1,
    topicShort: "מאכלים מסורתיים",
    topicEmoji: "🍲",
    topicColor: "#6d28d9",
  }));
}

export function getAllTaggedWords(): TaggedWord[] {
  return [
    ...getTaggedWordsForTopic("topic-1-traditional-food"),
    ...getTaggedWordsForTopic("topic-2-neighborly-relations"),
    ...getTaggedWordsForTopic("topic-3-small-initiative"),
  ];
}

export interface TaggedQuizQuestion extends QuizQuestion {
  topicNum: 1 | 2 | 3;
  topicShort: string;
  topicEmoji: string;
}

export function getAllUnitsGrammarAndFillPool(): TaggedQuizQuestion[] {
  return [
    ...FILL_QS_T1.map((q) => ({ ...q, topicNum: 1 as const, topicShort: "מאכלים מסורתיים", topicEmoji: "🍲" })),
    ...LAB_QS_T1.map((q) => ({ ...q, topicNum: 1 as const, topicShort: "מאכלים מסורתיים", topicEmoji: "🍲" })),
    ...FILL_QS_T2.map((q) => ({ ...q, topicNum: 2 as const, topicShort: "יחסי שכנות", topicEmoji: "🤝" })),
    ...LAB_QS_T2.map((q) => ({ ...q, topicNum: 2 as const, topicShort: "יחסי שכנות", topicEmoji: "🤝" })),
    ...FILL_QS_T3.map((q) => ({ ...q, topicNum: 3 as const, topicShort: "יוזמה קטנה", topicEmoji: "💡" })),
    ...LAB_QS_T3.map((q) => ({ ...q, topicNum: 3 as const, topicShort: "יוזמה קטנה", topicEmoji: "💡" })),
  ];
}

