import type {
  GradeEntry,
  MockExamAnswers,
  MockExamGradeResult,
  MockExamListeningClip,
  MockExamMeta,
  MockExamParagraph,
  TopicId,
} from "../types";

export const EXAM_META_T1: MockExamMeta = {
  "ministry": "משרד החינוך · הפיקוח על הוראת העברית בעל־יסודי בחינוך הערבי",
  "title": "דמה למבחן מפמ״ר בעברית לכיתה ז׳",
  "topic": "נושא: מאכלים מסורתיים",
  "durationMinutes": 90,
  "pdfUrl": "/assets/aistudio/____-______-________-____-___1__0ebd61f5.pdf",
  "parts": [
    {
      "part": "א",
      "domain": "הבנת הנשמע – קליטה",
      "points": 20
    },
    {
      "part": "ב",
      "domain": "הבנת הנקרא וכשירויות לשון תקשורתיות – קליטה",
      "points": 60
    },
    {
      "part": "ג",
      "domain": "הבעה בכתב – הפקה",
      "points": 20
    }
  ],
  "rules": [
    "משך המבחן: שעה וחצי (90 דקות).",
    "יש לענות על כל השאלות בגוף המבחן, לפי ההוראות.",
    "הקפידו על כתב ברור, על כתיב נכון, על כללי הדקדוק ועל פיסוק הגיוני.",
    "בשאלה שבה יש לבחור תשובה אחת, סמנו את התשובה המתאימה."
  ]
};

export const EXAM_LISTENING_T1: MockExamListeningClip[] = [
  {
    "id": "exam_l1",
    "title": "קטע 1 – 8 נקודות",
    "points": 8,
    "instructions": "ענו על שאלות 1–4 על פי הקטע ששמעתם. כל קטע יושמע פעמיים.",
    "lines": [
      {
        "t": "ביום שישי בבוקר הגיעה לינא לבית סבתא שלה. סבתא הכינה מקלובה לארוחת הצהריים של כל המשפחה. לינא רצתה ללמוד את המתכון, ולכן היא עזרה לסבתא: היא שטפה את האורז וחתכה את החצילים. סבתא לא כתבה את המתכון בשום מקום, כי היא למדה אותו מאמא שלה. בצהריים הפך אבא של לינא את הסיר הגדול על המגש, וכולם מחאו כפיים. לינא כתבה את המתכון במחברת שלה, כדי שהוא יעבור גם לילדים שלה בעתיד.",
        "v": "airy"
      }
    ]
  },
  {
    "id": "exam_l2",
    "title": "קטע 2 – 12 נקודות",
    "points": 12,
    "instructions": "ענו על שאלות 5–7 על פי הקטע ששמעתם. כל קטע יושמע פעמיים.",
    "lines": [
      {
        "t": "שלום לכל התלמידים! ביום רביעי הבא יתקיים בבית הספר \"שוק המאכלים\". כל תלמיד יביא מאכל מסורתי מהבית ויציג אותו לחברים. כדאי להכין כרטיס קטן ולכתוב עליו את שם המאכל, את המרכיבים ואת המקור שלו. בזמן ההצגה, ספרו גם על המנהג: מתי אוכלים את המאכל הזה במשפחה שלכם? חשוב להקשיב לחברים בכבוד, גם אם הטעם שונה ממה שאתם רגילים אליו. אם יש לכם אלרגיה למאכל מסוים, ספרו למורה לפני השוק. ניפגש באולם בשעה עשר. בתיאבון!",
        "v": "airy"
      }
    ]
  }
];

export const EXAM_READING_TITLE_T1: string = "לכל מאכל יש סיפור";

export const EXAM_PARAGRAPHS_T1: MockExamParagraph[] = [
  {
    "num": 1,
    "text": "בכל משפחה יש מאכלים מיוחדים שאוכלים בחגים, בשבתות או בארוחות משפחתיות. מאכל מסורתי הוא מאכל שעובר מדור לדור: סבתא מלמדת את אמא, ואמא מלמדת את הילדים. מאכל כזה הוא לא רק אוכל טעים. יש לו גם משמעות מיוחדת: הוא מזכיר לנו את המשפחה, את הבית ואת המקום שממנו באנו."
  },
  {
    "num": 2,
    "text": "לכל מאכל מסורתי יש מתכון. המתכון מסביר אילו מרכיבים צריך וכמה זמן לוקחת ההכנה. במשפחות רבות המתכון אינו כתוב על דף. הילדים לומדים אותו כשהם עומדים ליד ההורים במטבח, מסתכלים, טועמים ועוזרים. כך הם לומדים לא רק לבשל, אלא גם לשמור על המסורת של המשפחה."
  },
  {
    "num": 3,
    "text": "בכיתה ז׳ בבית הספר \"אלנור\" ערכו התלמידים פעילות בשם \"שוק המאכלים\". כל תלמיד הביא מאכל מהבית והציג אותו לחברים. לינא הביאה מקלובה, וסיפרה שבמשפחה שלה הופכים את הסיר הגדול על מגש, וכולם מוחאים כפיים. סמיר הביא פלאפל, וסיפר שאבא שלו מכין אותו בכל שבת בבוקר. התלמידים טעמו, שאלו שאלות ולמדו על המנהגים של החברים."
  },
  {
    "num": 4,
    "text": "לא כל התלמידים אהבו את כל המאכלים. אחד התלמידים אמר בקול: \"אני לא אוהב את הריח של המאכל הזה!\" לינא נפגעה, והייתה שתיקה בכיתה. המורה הסבירה שלכל אחד יש טעם אחר, אבל חשוב לדבר בכבוד. התלמיד התנצל ואמר: \"מעניין לשמוע על המנהג שלך, גם אם הטעם שונה ממה שאני רגיל אליו.\" אחרי השיחה, האווירה בכיתה הייתה נעימה יותר."
  },
  {
    "num": 5,
    "text": "בסוף הפעילות, התלמידים הכינו יחד חוברת מתכונים של הכיתה. כל תלמיד כתב את המתכון של המאכל שלו, וגם סיפור קצר על החוויה המשפחתית שקשורה אליו. התלמידים הבינו שלכל מאכל יש סיפור. כשאנחנו משתפים אחרים במאכלים שלנו ומקשיבים לסיפורים שלהם, אנחנו מכירים זה את זה טוב יותר."
  }
];

export const EXAM_WRITING_PROMPTS_T1: string[] = [
  "מה שם המאכל, ומה המרכיבים העיקריים שלו?",
  "מתי אוכלים אותו במשפחה שלכם?",
  "מי מכין אותו, וממי הוא למד את המתכון?",
  "איזו חוויה או זיכרון קשורים למאכל הזה?",
  "שאלו את החבר או את החברה על מאכל מסורתי במשפחה שלהם."
];

export const EXAM_META_T2: MockExamMeta = {
  "ministry": "משרד החינוך · הפיקוח על הוראת העברית בעל־יסודי בחינוך הערבי",
  "title": "דמה למבחן מפמ״ר בעברית לכיתה ז׳",
  "topic": "נושא: יחסי שכנות",
  "durationMinutes": 90,
  "pdfUrl": "/assets/aistudio/_________________________________1__e8695f0f.pdf",
  "parts": [
    {
      "part": "א",
      "domain": "הבנת הנשמע – קליטה",
      "points": 20
    },
    {
      "part": "ב",
      "domain": "הבנת הנקרא וכשירויות לשון תקשורתיות – קליטה",
      "points": 60
    },
    {
      "part": "ג",
      "domain": "הבעה בכתב – הפקה",
      "points": 20
    }
  ],
  "rules": [
    "משך המבחן: שעה וחצי (90 דקות).",
    "יש לענות על כל השאלות בגוף המבחן, לפי ההוראות.",
    "הקפידו על כתב ברור, על כתיב נכון, על כללי הדקדוק ועל פיסוק הגיוני.",
    "בשאלה שבה יש לבחור תשובה אחת, סמנו את התשובה המתאימה."
  ]
};

export const EXAM_LISTENING_T2: MockExamListeningClip[] = [
  {
    "id": "exam_l1",
    "title": "קטע 1 – 8 נקודות",
    "points": 8,
    "instructions": "ענו על שאלות 1–4 על פי הקטע ששמעתם. כל קטע יושמע פעמיים.",
    "driveUrl": "https://drive.google.com/file/d/1oCZ5blCYXBU7sNc8pAa99SAw9g4Jhtxj/view?usp=sharing",
    "lines": [
      {
        "t": "בשעות אחר הצהריים חזרה מרים, דיירת מבוגרת, מן המכולת. כשניסתה לפתוח את דלת הבניין, אחת השקיות נקרעה והמצרכים נפלו על הרצפה. מרים התקשתה להרים את הכול, מפני שהקניות היו כבדות. שני ילדים מן הבניין הבחינו בה, אספו את המצרכים והחזירו אותם לשקיות. אחד השכנים ניקה את הרצפה, ושכנה אחרת עזרה למרים להעלות את הקניות לדירתה. איש לא תכנן את העזרה מראש, אבל כל אחד עשה דבר קטן. מרים הודתה לשכנים ואמרה שכך מרגישים כשגרים ליד אנשים שאכפת להם.",
        "v": "airy"
      }
    ]
  },
  {
    "id": "exam_l2",
    "title": "קטע 2 – 12 נקודות",
    "points": 12,
    "instructions": "ענו על שאלות 5–7 על פי הקטע ששמעתם. כל קטע יושמע פעמיים.",
    "driveUrl": "https://drive.google.com/file/d/1EVULNUL2jN8EfBqoHaSGh6IcpcXG-TnH/view?usp=sharing",
    "lines": [
      {
        "t": "שכנות טובה מתחילה בהתחשבות באנשים שגרים לידנו. אפשר להנמיך מוזיקה בשעות המנוחה, לשמור על הניקיון במדרגות ולברך את מי שפוגשים במעלית. כאשר מתעוררת בעיה, עדיף לא לשלוח מיד הודעה כועסת, אלא לקיים שיחה רגועה. בשיחה אפשר להסביר מה מפריע ולחפש פתרון שמתאים לכולם. גם מעשים קטנים, כמו קבלת חבילה או עזרה לשכן מבוגר, יוצרים תחושה של קהילה בבניין. כל דייר יכול לתרום ליחסים טובים, גם אם השכנים אינם חברים קרובים.",
        "v": "rounded"
      }
    ]
  }
];

export const EXAM_READING_TITLE_T2: string = "שכנות טובה מתחילה בדלת ליד";

export const EXAM_PARAGRAPHS_T2: MockExamParagraph[] = [
  {
    "num": 1,
    "text": "אנשים שגרים באותו בניין נפגשים לעיתים קרובות: במדרגות, במעלית, בחצר או ליד תיבות הדואר. למרות הקרבה, לא תמיד הם מכירים זה את זה. שכנות טובה אינה מחייבת חברות קרובה, אבל היא דורשת כבוד, התחשבות ותקשורת. אפילו ברכת \"בוקר טוב\" או חיוך יכולים לפתוח דלת לקשר נעים ולגרום לאנשים להרגיש שייכים למקום שבו הם גרים."
  },
  {
    "num": 2,
    "text": "חוקרים שבדקו קשרים בין שכנים גילו כי בבניינים שבהם הדיירים מכירים זה את זה, אנשים מרגישים בטוחים יותר. שכן יכול לשים לב לדלת שנשארה פתוחה, לקבל חבילה עבור דייר שאינו בבית או לעזור במקרה חירום. גם ילדים מרוויחים מקשרים כאלה: הם מכירים מבוגרים בסביבתם ויודעים למי אפשר לפנות כאשר הם זקוקים לעזרה."
  },
  {
    "num": 3,
    "text": "יחסי שכנות טובים נבנים גם באמצעות מעשים פשוטים. בבניין אחד, למשל, החליטו בני נוער לעזור לדייר מבוגר להעלות קניות לדירתו. דיירים אחרים הצטרפו אליהם, ובהמשך הקימו קבוצת הודעות משותפת. בקבוצה הם פרסמו בקשות לעזרה, הודיעו על חפצים שנמצאו ותיאמו פעילויות ניקיון. כך הפך מעשה קטן לשיתוף פעולה קבוע."
  },
  {
    "num": 4,
    "text": "עם זאת, החיים בקרבת אנשים אחרים עלולים ליצור גם מחלוקות. מוזיקה חזקה, פסולת בחדר המדרגות או שימוש לא הוגן בחצר המשותפת יכולים להרגיז את הדיירים. לפעמים אנשים ממהרים לכעוס או שולחים הודעה לא נעימה בלי לבדוק מה קרה. שיחה רגועה מאפשרת לכל צד להסביר את עצמו ולעיתים מגלה שהבעיה נוצרה מחוסר הבנה ולא מחוסר כבוד."
  },
  {
    "num": 5,
    "text": "לסיכום, יחסי שכנות טובים אינם נוצרים ביום אחד. הם מתפתחים כאשר אנשים מתחשבים זה בזה, מציעים עזרה ופותרים בעיות בדרך מכבדת. אין צורך להסכים על כל דבר או להפוך לחברים קרובים. חשוב לזכור שכל אחד יכול להשפיע על האווירה בבניין, ומחווה קטנה עשויה להפוך מקום מגורים לקהילה נעימה ובטוחה."
  }
];

export const EXAM_WRITING_PROMPTS_T2: string[] = [
  "איך אתם והשכנים מתנהגים זה עם זה ביום־יום?",
  "האם אתם עוזרים זה לזה? תנו דוגמה.",
  "מה הדבר החשוב ביותר בעיניכם ביחסי שכנות: כבוד, שקט, ניקיון, עזרה או תקשורת? מדוע?",
  "שאלו את החבר או את החברה כיצד נראים יחסי השכנות במקום מגוריהם."
];

function norm(s?: string): string {
  return (s || "")
    .trim()
    .replace(/["'״׳.,!?־\-]/g, " ")
    .replace(/\s+/g, " ");
}

export function gradeMockExamT1(e: MockExamAnswers): MockExamGradeResult {
  const t: Record<string, GradeEntry> = {};
  t.q1 = { earned: e.q1 === 1 ? 2 : 0, max: 2, correctText: "מקלובה" };
  t.q2 = { earned: e.q2 === 1 ? 2 : 0, max: 2, correctText: "היא שטפה את האורז וחתכה את החצילים" };
  t.q3 = { earned: e.q3 === 1 ? 2 : 0, max: 2, correctText: "כי היא למדה אותו מאמא שלה" };
  t.q4 = {
    earned: e.q4 === 0 ? 2 : 0,
    max: 2,
    correctText: "מתכונים מסורתיים עוברים מדור לדור, ולינא רוצה לשמור על המסורת",
  };
  let n = 0;
  if (norm(e.q5_1) === "מרכיבים") n += 1;
  if (norm(e.q5_2) === "מקור") n += 1;
  if (norm(e.q5_3) === "מנהג") n += 1;
  if (norm(e.q5_4) === "בכבוד") n += 1;
  t.q5 = { earned: n, max: 4, correctText: "1. מרכיבים · 2. מקור · 3. מנהג · 4. בכבוד" };
  t.q6 = { earned: e.q6 === 1 ? 4 : 0, max: 4, correctText: "כל תלמיד יביא מאכל מסורתי מהבית" };
  t.q7 = { earned: e.q7 === 1 ? 4 : 0, max: 4, correctText: "להציג את המאכל, לספר עליו ולהקשיב לחברים בכבוד" };

  const partA = t.q1.earned + t.q2.earned + t.q3.earned + t.q4.earned + t.q5.earned + t.q6.earned + t.q7.earned;

  const classifyQ8 = (val?: string) => {
    const v = norm(val);
    if (!v) return null;
    if (v.includes("חג")) return "holiday";
    if (v.includes("שבת")) return "shabbat";
    if (v.includes("ארוח")) return "meal";
    return null;
  };
  const a8 = classifyQ8(e.q8_1);
  const b8 = classifyQ8(e.q8_2);
  let s8 = 0;
  if (a8) s8 += 1;
  if (b8 && b8 !== a8) s8 += 1;
  t.q8 = { earned: s8, max: 2, correctText: "שניים מתוך: בחגים, בשבתות, בארוחות משפחתיות" };

  const c9 = norm(e.q9_1).includes("משפחה");
  const l9 = norm(e.q9_2).includes("מקום");
  t.q9 = { earned: (c9 ? 1 : 0) + (l9 ? 1 : 0), max: 2, correctText: "משפחה · מקום" };
  t.q10 = {
    earned: e.q10 === 1 ? 3 : 0,
    max: 3,
    correctText: "ההורים והסבים מלמדים אותו את הילדים, וכך הוא נשמר שנים רבות",
  };
  t.q11 = {
    earned: e.q11 === 1 ? 2 : 0,
    max: 2,
    correctText: "הם עומדים ליד ההורים במטבח, וגם שומעים סיפורים מחברים בכיתה",
  };
  const u12 = new Set(e.q12 || []);
  let d12 = 0;
  if (u12.has(0)) d12 += 1;
  if (u12.has(2)) d12 += 1;
  if (u12.has(3)) d12 += 1;
  if (u12.has(1)) d12 = Math.max(0, d12 - 1);
  t.q12 = { earned: d12, max: 3, correctText: "מסתכלים, טועמים, עוזרים" };
  t.q13 = { earned: e.q13 === 1 ? 2 : 0, max: 2, correctText: "שאבא שלו מכין אותו בכל שבת בבוקר" };
  t.q14 = {
    earned: e.q14 === 1 ? 3 : 0,
    max: 3,
    correctText: "כשמשתפים במאכלים ומקשיבים לסיפורים, מכירים זה את זה טוב יותר",
  };
  let f15 = 0;
  if (norm(e.q15_1) === norm("הערה לא מכבדת על הריח")) f15 += 1;
  if (norm(e.q15_2) === norm("התלמיד התנצל")) f15 += 1;
  if (norm(e.q15_3) === norm("שיחה בכבוד ובהקשבה")) f15 += 1;
  t.q15 = {
    earned: f15,
    max: 3,
    correctText: "(1) הערה לא מכבדת על הריח · (2) התלמיד התנצל · (3) שיחה בכבוד ובהקשבה",
  };
  t.q16 = {
    earned: e.q16 === 1 ? 3 : 0,
    max: 3,
    correctText: "הוא אינו פתוח לדברים חדשים ואינו מתחשב ברגשות של אחרים",
  };
  t.q17 = { earned: e.q17 === 0 ? 3 : 0, max: 3, correctText: "שוק המאכלים בכיתה" };
  t.q18 = {
    earned: e.q18 === 0 ? 3 : 0,
    max: 3,
    correctText: "מותר לא לאהוב מאכל, אבל צריך להביע את הדעה בצורה מנומסת",
  };
  let p19 = 0;
  if (e.q19_1 === "לא נכון") p19 += 2;
  if (e.q19_2 === "נכון") p19 += 2;
  t.q19 = { earned: p19, max: 4, correctText: "1. לא נכון · 2. נכון" };
  t.q20 = {
    earned: e.q20 === 1 ? 3 : 0,
    max: 3,
    correctText: "בדומה לטקסט, התמונה מראה תלמידים שמציגים מאכלים מהבית ומשתפים זה את זה",
  };
  t.q21 = { earned: e.q21 === 0 ? 3 : 0, max: 3, correctText: "אירוע משמעותי שעברנו ואנחנו זוכרים" };
  t.q22 = { earned: norm(e.q22).includes("לינ") ? 3 : 0, max: 3, correctText: "של לינא / לינא" };
  t.q23 = { earned: norm(e.q23).includes("מאכל") ? 3 : 0, max: 3, correctText: "המאכל המסורתי" };
  t.q24 = { earned: e.q24 === 3 ? 2 : 0, max: 2, correctText: "שם פועל" };
  let m25 = 0;
  if (norm(e.q25_1) === "גם") m25 += 1;
  if (norm(e.q25_2) === "אבל") m25 += 1;
  if (norm(e.q25_3) === "כי") m25 += 1;
  t.q25 = { earned: m25, max: 3, correctText: "1. גם · 2. אבל · 3. כי" };
  let h26 = 0;
  if (norm(e.q26_1) === "בישול") h26 += 1;
  if (norm(e.q26_2) === "מבשלת") h26 += 1;
  if (norm(e.q26_3) === "לבשל") h26 += 1;
  t.q26 = { earned: h26, max: 3, correctText: "1. בישול · 2. מבשלת · 3. לבשל" };
  let g27 = 0;
  if (norm(e.q27_1) === "מאכלים") g27 += 1;
  if (norm(e.q27_2) === "מתכון") g27 += 1;
  if (norm(e.q27_3) === "משפחות") g27 += 1;
  t.q27 = { earned: g27, max: 3, correctText: "מאכלים · מתכון · משפחות" };
  t.q28 = { earned: norm(e.q28) === "מאכל מסורתי" ? 2 : 0, max: 2, correctText: "מאכל מסורתי" };
  let k29 = 0;
  if (e.q29_1 === "טעימה") k29 += 1;
  if (e.q29_2 === "אוהבים") k29 += 1;
  t.q29 = { earned: k29, max: 2, correctText: "טעימה · אוהבים" };

  const partB =
    t.q8.earned + t.q9.earned + t.q10.earned + t.q11.earned + t.q12.earned +
    t.q13.earned + t.q14.earned + t.q15.earned + t.q16.earned + t.q17.earned +
    t.q18.earned + t.q19.earned + t.q20.earned + t.q21.earned + t.q22.earned +
    t.q23.earned + t.q24.earned + t.q25.earned + t.q26.earned + t.q27.earned +
    t.q28.earned + t.q29.earned;

  const wordsCount = (e.q30_text || "").trim().split(/\s+/).filter(Boolean).length;
  const checkedCount = (e.q30_checks || []).filter(Boolean).length;
  let partC = 0;
  if (wordsCount >= 40) partC += 10;
  else if (wordsCount >= 25) partC += 7;
  else if (wordsCount >= 12) partC += 4;
  else if (wordsCount >= 4) partC += 2;
  partC += Math.min(10, checkedCount * 2);
  t.q30 = {
    earned: partC,
    max: 20,
    correctText: "הערכה עצמית לפי 5 השאלות המנחות והיקף של 6–8 שורות (לפחות ~40 מילים).",
  };

  return { partA, partB, partC, total: partA + partB + partC, details: t };
}

export function gradeMockExamT2(e: MockExamAnswers): MockExamGradeResult {
  const t: Record<string, GradeEntry> = {};
  t.q1 = { earned: e.q1 === 2 ? 2 : 0, max: 2, correctText: "אספו אותם והחזירו אותם לשקיות" };
  t.q2 = { earned: e.q2 === 1 ? 2 : 0, max: 2, correctText: "היא הייתה מבוגרת והקניות היו כבדות" };
  t.q3 = { earned: e.q3 === 3 ? 2 : 0, max: 2, correctText: "אחד השכנים" };
  t.q4 = {
    earned: e.q4 === 0 ? 2 : 0,
    max: 2,
    correctText: "שכנים טובים עוזרים זה לזה גם בלי שמתכננים זאת מראש",
  };
  let n = 0;
  if (norm(e.q5_1) === "התחשבות") n += 1;
  if (norm(e.q5_2) === "ניקיון") n += 1;
  if (norm(e.q5_3) === "שיחה") n += 1;
  if (norm(e.q5_4) === "קהילה") n += 1;
  t.q5 = { earned: n, max: 4, correctText: "1. התחשבות · 2. ניקיון · 3. שיחה · 4. קהילה" };
  t.q6 = {
    earned: e.q6 === 2 ? 4 : 0,
    max: 4,
    correctText: "כל דייר יכול לתרום ליחסים טובים באמצעות מעשים יומיומיים",
  };
  t.q7 = { earned: e.q7 === 1 ? 4 : 0, max: 4, correctText: "לדבר בכבוד ולחפש פתרון שמתאים לכולם" };

  const partA = t.q1.earned + t.q2.earned + t.q3.earned + t.q4.earned + t.q5.earned + t.q6.earned + t.q7.earned;

  const classifyQ8 = (val?: string) => {
    const v = norm(val);
    if (!v) return null;
    if (v.includes("ברכ") || v.includes("בוקר טוב") || v.includes("שלום")) return "greet";
    if (v.includes("חיוך") || v.includes("לחייך")) return "smile";
    return null;
  };
  const a8 = classifyQ8(e.q8_1);
  const b8 = classifyQ8(e.q8_2);
  let s8 = 0;
  if (a8) s8 += 1;
  if (b8 && b8 !== a8) s8 += 1;
  t.q8 = { earned: s8, max: 2, correctText: "ברכת \"בוקר טוב\" · חיוך" };

  const c9 = norm(e.q9_1).includes("חברות");
  const l9 = norm(e.q9_2).includes("התחשבות");
  t.q9 = { earned: (c9 ? 1 : 0) + (l9 ? 1 : 0), max: 2, correctText: "חברות · התחשבות" };
  t.q10 = {
    earned: e.q10 === 1 ? 3 : 0,
    max: 3,
    correctText: "להתחיל ליצור קשר חיובי ונעים עם אנשים בסביבה",
  };
  t.q11 = {
    earned: e.q11 === 2 ? 2 : 0,
    max: 2,
    correctText: "אנשים מרגישים בטוחים יותר ויכולים לעזור זה לזה",
  };
  const u12 = new Set(e.q12 || []);
  let d12 = 0;
  if (u12.has(0)) d12 += 1;
  if (u12.has(1)) d12 += 1;
  if (u12.has(3)) d12 += 1;
  if (u12.has(2)) d12 = Math.max(0, d12 - 1);
  t.q12 = {
    earned: d12,
    max: 3,
    correctText: "תחושת ביטחון, קבלת חבילה עבור דייר שאינו בבית, קבלת עזרה במקרה חירום",
  };
  t.q13 = {
    earned: e.q13 === 2 ? 2 : 0,
    max: 2,
    correctText: "הדיירים הצטרפו לעזרה והקימו קבוצת הודעות משותפת",
  };
  t.q14 = {
    earned: e.q14 === 3 ? 3 : 0,
    max: 3,
    correctText: "מעשים קטנים והתנהגות מכבדת יכולים לבנות קהילה נעימה",
  };
  let f15 = 0;
  if (norm(e.q15_1) === norm("מוזיקה חזקה")) f15 += 1;
  if (norm(e.q15_2) === norm("עלולה להחמיר את הבעיה")) f15 += 1;
  if (norm(e.q15_3) === norm("שיחה רגועה")) f15 += 1;
  t.q15 = {
    earned: f15,
    max: 3,
    correctText: "(1) מוזיקה חזקה · (2) עלולה להחמיר את הבעיה · (3) שיחה רגועה",
  };
  t.q16 = {
    earned: e.q16 === 1 ? 3 : 0,
    max: 3,
    correctText: "היא פועלת במהירות בלי לברר את המצב ובלי לנסות שיחה רגועה",
  };
  t.q17 = { earned: e.q17 === 0 ? 3 : 0, max: 3, correctText: "ממעשה קטן לשיתוף פעולה" };
  t.q18 = {
    earned: e.q18 === 0 ? 3 : 0,
    max: 3,
    correctText: "כדאי לאפשר לכל אדם להציג את עמדתו בדרך מכבדת",
  };
  let p19 = 0;
  if (e.q19_1 === "נכון") p19 += 2;
  if (e.q19_2 === "לא נכון") p19 += 2;
  t.q19 = { earned: p19, max: 4, correctText: "1. נכון · 2. לא נכון" };
  t.q20 = {
    earned: e.q20 === 1 ? 3 : 0,
    max: 3,
    correctText: "בדומה לטקסט, התמונה מראה ששיתוף פעולה בין שכנים משפר את הסביבה המשותפת",
  };
  t.q21 = { earned: e.q21 === 0 ? 3 : 0, max: 3, correctText: "מעשה שמביע רצון טוב" };
  const m22 = norm(e.q22);
  t.q22 = {
    earned: m22.includes("נוער") || m22.includes("דייר") || m22.includes("שכנ") ? 3 : 0,
    max: 3,
    correctText: "בני הנוער והדיירים (חברי קבוצת ההודעות)",
  };
  t.q23 = { earned: norm(e.q23).includes("שכנות") ? 3 : 0, max: 3, correctText: "שכנות טובה" };
  t.q24 = { earned: e.q24 === 0 ? 2 : 0, max: 2, correctText: "שם עצם" };
  let h25 = 0;
  if (norm(e.q25_1) === "גם") h25 += 1;
  if (norm(e.q25_2) === "כי") h25 += 1;
  if (norm(e.q25_3) === "אבל") h25 += 1;
  t.q25 = { earned: h25, max: 3, correctText: "1. גם · 2. כי · 3. אבל" };
  let g26 = 0;
  if (norm(e.q26_1) === "עזרה") g26 += 1;
  if (norm(e.q26_2) === "לעזור") g26 += 1;
  if (norm(e.q26_3) === "עוזרת") g26 += 1;
  t.q26 = { earned: g26, max: 3, correctText: "1. עזרה · 2. לעזור · 3. עוזרת" };
  let k27 = 0;
  if (norm(e.q27_1) === "שכנים") k27 += 1;
  if (norm(e.q27_2) === "דייר") k27 += 1;
  if (norm(e.q27_3) === "חצרות") k27 += 1;
  t.q27 = { earned: k27, max: 3, correctText: "שכנים · דייר · חצרות" };
  t.q28 = { earned: norm(e.q28) === "שכן טוב" ? 2 : 0, max: 2, correctText: "שכן טוב" };
  let v29 = 0;
  if (norm(e.q29_1) === "עוזרת") v29 += 1;
  if (norm(e.q29_2) === "יכולה") v29 += 1;
  t.q29 = { earned: v29, max: 2, correctText: "עוזרת · יכולה" };

  const partB =
    t.q8.earned + t.q9.earned + t.q10.earned + t.q11.earned + t.q12.earned +
    t.q13.earned + t.q14.earned + t.q15.earned + t.q16.earned + t.q17.earned +
    t.q18.earned + t.q19.earned + t.q20.earned + t.q21.earned + t.q22.earned +
    t.q23.earned + t.q24.earned + t.q25.earned + t.q26.earned + t.q27.earned +
    t.q28.earned + t.q29.earned;

  const wordsCount = (e.q30_text || "").trim().split(/\s+/).filter(Boolean).length;
  const checkedCount = (e.q30_checks || []).filter(Boolean).length;
  let partC = 0;
  if (wordsCount >= 40) partC += 10;
  else if (wordsCount >= 25) partC += 7;
  else if (wordsCount >= 12) partC += 4;
  else if (wordsCount >= 4) partC += 2;
  partC += Math.min(10, checkedCount * 2.5);
  partC = Math.min(20, Math.round(partC));
  t.q30 = {
    earned: partC,
    max: 20,
    correctText: "הערכה עצמית לפי 4 השאלות המנחות והיקף של 6–8 שורות (לפחות ~40 מילים).",
  };

  return { partA, partB, partC, total: partA + partB + partC, details: t };
}

export const EXAM_META_T3: MockExamMeta = {
  ministry: "משרד החינוך · הפיקוח על הוראת העברית בעל־יסודי בחינוך הערבי",
  title: "דמה למבחן מפמ\"ר בעברית לכיתה ז׳",
  topic: "נושא: יוזמה קטנה, שינוי גדול",
  durationMinutes: 90,
  pdfUrl: "/assets/aistudio/____-_____-____-_____-____-____-___1__941c97b6.pdf",
  parts: [
    { part: "א", domain: "הבנת הנשמע – קליטה", points: 20 },
    { part: "ב", domain: "הבנת הנקרא וכשירויות לשון תקשורתיות – קליטה", points: 60 },
    { part: "ג", domain: "הבעה בכתב – הפקה", points: 20 },
  ],
  rules: [
    "משך המבחן: שעה וחצי (90 דקות).",
    "חומר עזר מותר בשימוש: אין.",
    "יש לענות על כל השאלות בגוף המבחן, לפי ההוראות.",
    "הקפידו על כתב ברור, על כתיב נכון, על כללי הדקדוק ועל פיסוק הגיוני.",
    "השאלות מנוסחות בלשון רבים, אך על כל תלמיד ותלמידה להשיב עליהן באופן אישי.",
  ],
};

export const EXAM_LISTENING_T3: MockExamListeningClip[] = [
  {
    id: "exam_t3_l1",
    title: "קטע 1 – 8 נקודות",
    points: 8,
    instructions: "ענו על שאלות 1–4 על פי הקטע ששמעתם. כל קטע יושמע פעמיים.",
    driveUrl: "https://drive.google.com/file/d/1LYMr595XeWvj3WCmUm54kDUpVRxN1jYL/view?usp=sharing",
    lines: [
      {
        v: "airy",
        t: "בהפסקה הגדולה ראתה רים שהפחים בחצר מלאים, והרבה בקבוקים זרוקים על האדמה. היא סיפרה על זה לחבר שלה, יוסף. יוסף אמר: \"אולי נשים בחצר פח מיוחד למחזור בקבוקים?\" הם כתבו הצעה קצרה והביאו אותה למנהלת. המנהלת אישרה את ההצעה, אבל ביקשה שהתלמידים יהיו אחראים על הפח. לכן הם הכינו תורנות: בכל שבוע כיתה אחרת שומרת על הסדר. אחרי חודש, החצר הייתה נקייה יותר, ותלמידים רבים הצטרפו ליוזמה.",
      },
    ],
  },
  {
    id: "exam_t3_l2",
    title: "קטע 2 – 12 נקודות",
    points: 12,
    instructions: "ענו על שאלות 5–7 על פי הקטע ששמעתם. כל קטע יושמע פעמיים.",
    driveUrl: "https://drive.google.com/file/d/1lt2Fb37ppfFPZLOPJAkVFr4f1zTRxT5b/view?usp=sharing",
    lines: [
      {
        v: "rounded",
        t: "שלום לכל התלמידים! מועצת התלמידים מזמינה אתכם להציע יוזמות לשינוי קטן בבית הספר. כל יוזמה מתחילה בצורך: חשבו מה חסר לכם בבית הספר. אחר כך ערכו סקר קצר בכיתה, כדי לשמוע מה התלמידים האחרים חושבים. את ההצעה כתבו בצורה ברורה, והסבירו מי יהיה אחראי על הביצוע. את ההצעות שלחו עד יום חמישי. ההצעה הטובה ביותר תקבל תקציב קטן מבית הספר. זכרו: גם רעיון קטן יכול לשנות הרבה!",
      },
    ],
  },
];

export const EXAM_READING_TITLE_T3 = "יוזמה קטנה, שינוי גדול";

export const EXAM_PARAGRAPHS_T3: MockExamParagraph[] = [
  {
    num: 1,
    text: "בכל בית ספר יש דברים שאפשר לשפר. לפעמים התלמידים מרגישים שחסר משהו, אבל הם לא יודעים מה לעשות. יוזמה היא רעיון חדש שאדם מתחיל בעצמו, כדי לפתור בעיה או לענות על צורך. יוזמה לא חייבת להיות גדולה ויקרה, אבל היא דורשת מחשבה, אחריות ועבודה משותפת. אפילו הצעה קטנה של תלמיד אחד יכולה לשנות את האווירה בכל בית הספר.",
  },
  {
    num: 2,
    text: "בבית הספר של רים ויוסף, החצר הייתה רועשת מאוד בהפסקות. תלמידים רבים רצו לשבת בשקט, לקרוא ספר או לדבר עם חברים, אבל לא היה להם מקום. רים ויוסף החליטו לעשות משהו. קודם הם ערכו סקר בכיתות ושאלו את התלמידים מה הם צריכים. רוב התלמידים ענו שהם רוצים פינה שקטה ליד הספרייה.",
  },
  {
    num: 3,
    text: "אחרי הסקר, רים ויוסף כתבו הצעה ברורה: לשים בפינה ספסלים, עציצים עם צמחים ומדף קטן של ספרים. הם הביאו את ההצעה למורה ולמנהל, וביקשו אישור. המנהל אהב את הרעיון, אבל שאל: \"מי ישמור על הפינה?\" לכן הם הכינו תורנות: בכל שבוע כיתה אחרת אחראית לנקות את הפינה ולהשקות את הצמחים.",
  },
  {
    num: 4,
    text: "לא הכול היה קל. כמה תלמידים רצו להשתמש במקום הריק למשחקי כדור, והתחיל ויכוח. רים ויוסף לא כעסו. הם הקשיבו לחברים והציעו פתרון: המגרש הגדול יישאר למשחקים, והפינה הקטנה ליד הספרייה תהיה לשקט. בנוסף, היו ימים שבהם הצמחים לא קיבלו מים, כי התורנים שכחו. אז התלמידים תלו לוח תורנות גדול ליד הדלת.",
  },
  {
    num: 5,
    text: "היום, הפינה השקטה היא אחד המקומות האהובים בבית הספר. תלמידים יושבים בה, קוראים ומדברים בשקט, והמורים מספרים שהאווירה בהפסקות נעימה יותר. רים ויוסף למדו שכדי שיוזמה תצליח, צריך להקשיב לאחרים, לתכנן היטב ולקחת אחריות. יוזמה קטנה יכולה להפוך לשינוי גדול.",
  },
];

export const EXAM_WRITING_PROMPTS_T3: string[] = [
  "מה הבעיה או הצורך בבית הספר שלכם?",
  "מה הרעיון שלכם, ואיך תבצעו אותו?",
  "מי יהיה אחראי על היוזמה?",
  "למה זה רעיון טוב? תנו נימוק.",
  "שאלו את החבר או את החברה איזו יוזמה הם היו מציעים.",
];

export function gradeMockExamT3(e: MockExamAnswers): MockExamGradeResult {
  const t: Record<string, GradeEntry> = {};

  t.q1 = {
    earned: e.q1 === 1 ? 2 : 0,
    max: 2,
    correctText: "שהפחים מלאים, והרבה בקבוקים זרוקים על האדמה",
  };
  t.q2 = {
    earned: e.q2 === 2 ? 2 : 0,
    max: 2,
    correctText: "לשים בחצר פח מיוחד למחזור בקבוקים",
  };
  t.q3 = {
    earned: e.q3 === 1 ? 2 : 0,
    max: 2,
    correctText: "שהתלמידים יהיו אחראים על הפח",
  };
  t.q4 = {
    earned: e.q4 === 1 ? 2 : 0,
    max: 2,
    correctText: "יוזמה קטנה של תלמידים יכולה לעשות שינוי גדול",
  };

  let n = 0;
  if (norm(e.q5_1) === "צורך") n += 1;
  if (norm(e.q5_2) === "סקר") n += 1;
  if (norm(e.q5_3) === "אחראי") n += 1;
  if (norm(e.q5_4) === "תקציב") n += 1;
  t.q5 = { earned: n, max: 4, correctText: "1. צורך · 2. סקר · 3. אחראי · 4. תקציב" };

  t.q6 = {
    earned: e.q6 === 1 ? 4 : 0,
    max: 4,
    correctText: "צריך לשלוח את ההצעות עד יום חמישי",
  };
  t.q7 = {
    earned: e.q7 === 1 ? 4 : 0,
    max: 4,
    correctText: "לתכנן יוזמה בעזרת סקר והצעה ברורה, גם אם הרעיון קטן",
  };

  const partA =
    t.q1.earned + t.q2.earned + t.q3.earned + t.q4.earned + t.q5.earned + t.q6.earned + t.q7.earned;

  const classifyQ8 = (val?: string) => {
    const v = norm(val);
    if (!v) return null;
    if (v.includes("מחשבה") || v.includes("לחשוב")) return "thought";
    if (v.includes("אחריות") || v.includes("אחראי")) return "responsibility";
    if (v.includes("עבודה") || v.includes("משותפת") || v.includes("שיתוף")) return "teamwork";
    return null;
  };
  const a8 = classifyQ8(e.q8_1);
  const b8 = classifyQ8(e.q8_2);
  let s8 = 0;
  if (a8) s8 += 1;
  if (b8 && b8 !== a8) s8 += 1;
  t.q8 = { earned: s8, max: 2, correctText: "שניים מתוך: מחשבה · אחריות · עבודה משותפת" };

  const c9 = norm(e.q9_1).includes("יקרה");
  const l9 = norm(e.q9_2).includes("אחריות");
  t.q9 = { earned: (c9 ? 1 : 0) + (l9 ? 1 : 0), max: 2, correctText: "יקרה · אחריות" };

  t.q10 = {
    earned: e.q10 === 1 ? 3 : 0,
    max: 3,
    correctText: "לגרום לאנשים להרגיש אחרת וטוב יותר במקום",
  };
  t.q11 = {
    earned: e.q11 === 1 ? 2 : 0,
    max: 2,
    correctText: "רוב התלמידים רצו פינה שקטה, ולכן רים ויוסף כתבו הצעה",
  };

  const u12 = new Set(e.q12 || []);
  let d12 = 0;
  if (u12.has(0)) d12 += 1;
  if (u12.has(2)) d12 += 1;
  if (u12.has(3)) d12 += 1;
  if (u12.has(1)) d12 = Math.max(0, d12 - 1);
  t.q12 = {
    earned: d12,
    max: 3,
    correctText: "ספסלים, עציצים עם צמחים, מדף קטן של ספרים",
  };

  t.q13 = {
    earned: e.q13 === 0 ? 2 : 0,
    max: 2,
    correctText: "כי המנהל שאל מי ישמור על הפינה",
  };
  t.q14 = {
    earned: e.q14 === 1 ? 3 : 0,
    max: 3,
    correctText: "כדי שיוזמה תצליח, צריך להקשיב, לתכנן ולקחת אחריות",
  };

  let f15 = 0;
  if (norm(e.q15_1) === norm("משחקי כדור במקום הריק")) f15 += 1;
  if (norm(e.q15_2) === norm("לוח תורנות ליד הדלת")) f15 += 1;
  if (norm(e.q15_3) === norm("הקשבה והצעת פתרון")) f15 += 1;
  t.q15 = {
    earned: f15,
    max: 3,
    correctText: "(1) משחקי כדור במקום הריק · (2) לוח תורנות ליד הדלת · (3) הקשבה והצעת פתרון",
  };

  t.q16 = {
    earned: e.q16 === 1 ? 3 : 0,
    max: 3,
    correctText: "היא אינה לוקחת אחריות ומחכה לאחרים",
  };
  t.q17 = { earned: e.q17 === 0 ? 3 : 0, max: 3, correctText: "מרעיון להצעה ולתורנות" };
  t.q18 = {
    earned: e.q18 === 0 ? 3 : 0,
    max: 3,
    correctText: "הם שמעו מה החברים רוצים והציעו דרך לפתור את הבעיה",
  };

  let p19 = 0;
  if (e.q19_1 === "נכון") p19 += 2;
  if (e.q19_2 === "לא נכון") p19 += 2;
  t.q19 = { earned: p19, max: 4, correctText: "1. נכון · 2. לא נכון" };

  t.q20 = {
    earned: e.q20 === 1 ? 3 : 0,
    max: 3,
    correctText: "בדומה לטקסט, התמונה מראה פינה שקטה עם ספסלים, צמחים וספרים, שהתלמידים יצרו",
  };
  t.q21 = { earned: e.q21 === 0 ? 3 : 0, max: 3, correctText: "רשות או הסכמה לעשות משהו" };

  const m22 = norm(e.q22);
  t.q22 = {
    earned: m22.includes("רים") || m22.includes("יוסף") || m22.includes("שניהם") ? 3 : 0,
    max: 3,
    correctText: "רים ויוסף",
  };
  const m23 = norm(e.q23);
  t.q23 = {
    earned: m23.includes("יוזמה") || m23.includes("יזמה") ? 3 : 0,
    max: 3,
    correctText: "יוזמה",
  };

  t.q24 = { earned: e.q24 === 2 ? 2 : 0, max: 2, correctText: "שם תואר" };

  let h25 = 0;
  if (norm(e.q25_1) === "אבל") h25 += 1;
  if (norm(e.q25_2) === "כי") h25 += 1;
  if (norm(e.q25_3) === "גם") h25 += 1;
  t.q25 = { earned: h25, max: 3, correctText: "1. אבל · 2. כי · 3. גם" };

  let g26 = 0;
  if (norm(e.q26_1) === "שמירה") g26 += 1;
  if (norm(e.q26_2) === "שומרים") g26 += 1;
  if (norm(e.q26_3) === "לשמור") g26 += 1;
  t.q26 = { earned: g26, max: 3, correctText: "1. שמירה · 2. שומרים · 3. לשמור" };

  let k27 = 0;
  if (norm(e.q27_1) === "יוזמות" || norm(e.q27_1) === "יזמות") k27 += 1;
  if (norm(e.q27_2) === "ספסל") k27 += 1;
  if (norm(e.q27_3) === "צמחים") k27 += 1;
  t.q27 = { earned: k27, max: 3, correctText: "יוזמות · ספסל · צמחים" };

  t.q28 = { earned: norm(e.q28) === "הצעה ברורה" ? 2 : 0, max: 2, correctText: "הצעה ברורה" };

  let v29 = 0;
  if (norm(e.q29_1) === "יפה") v29 += 1;
  if (norm(e.q29_2) === "אוהבים") v29 += 1;
  t.q29 = { earned: v29, max: 2, correctText: "יפה · אוהבים" };

  const partB =
    t.q8.earned + t.q9.earned + t.q10.earned + t.q11.earned + t.q12.earned +
    t.q13.earned + t.q14.earned + t.q15.earned + t.q16.earned + t.q17.earned +
    t.q18.earned + t.q19.earned + t.q20.earned + t.q21.earned + t.q22.earned +
    t.q23.earned + t.q24.earned + t.q25.earned + t.q26.earned + t.q27.earned +
    t.q28.earned + t.q29.earned;

  const wordsCount = (e.q30_text || "").trim().split(/\s+/).filter(Boolean).length;
  const checkedCount = (e.q30_checks || []).filter(Boolean).length;
  let partC = 0;
  if (wordsCount >= 40) partC += 10;
  else if (wordsCount >= 25) partC += 7;
  else if (wordsCount >= 12) partC += 4;
  else if (wordsCount >= 4) partC += 2;
  partC += Math.min(10, checkedCount * 2);
  partC = Math.min(20, Math.round(partC));
  t.q30 = {
    earned: partC,
    max: 20,
    correctText: "הערכה עצמית לפי 5 השאלות המנחות והיקף של 6–8 שורות (לפחות ~40 מילים).",
  };

  return { partA, partB, partC, total: partA + partB + partC, details: t };
}

export function getExamStorageKey(topicId: TopicId): string {
  if (topicId === "topic-3-small-initiative") return "ivrit7-mock-exam-t3-v1";
  return topicId === "topic-2-neighborly-relations" ? "ivrit7-mock-exam-t2-v1" : "ivrit7-mock-exam-v1";
}

export function loadMockExamAnswers(topicId: TopicId): MockExamAnswers {
  try {
    const raw = localStorage.getItem(getExamStorageKey(topicId));
    if (!raw) return { q30_checks: [false, false, false, false, false] };
    const parsed = JSON.parse(raw) as Partial<MockExamAnswers>;
    return {
      ...parsed,
      q30_checks: Array.isArray(parsed.q30_checks)
        ? parsed.q30_checks.map(Boolean)
        : [false, false, false, false, false],
    };
  } catch {
    return { q30_checks: [false, false, false, false, false] };
  }
}

export function saveMockExamAnswers(topicId: TopicId, answers: MockExamAnswers): void {
  try {
    localStorage.setItem(getExamStorageKey(topicId), JSON.stringify(answers));
  } catch {
    // ignore storage quota errors
  }
}
