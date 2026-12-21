import type { GroupKey, SetFilterKey, TopicId } from '../types';
import {
  escapeHtml,
  filterWords,
  getMafmarListening,
  getTopicConfig,
  LOGO_URL,
  shuffle,
  STATIONS,
  TOPICS_CATALOG,
} from '../data/topics';

export const WORKSHEET_CSS = `
*{box-sizing:border-box}
body{margin:0;font:15px/1.6 Rubik,Arial,sans-serif;color:#1d1020;direction:rtl;text-align:right}
.pg{page-break-after:always;break-after:page}
.pg:last-child{page-break-after:auto;break-after:auto}
.wh{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #4b2147;padding-bottom:8px;margin-bottom:12px;gap:10px}
.wh .b{font-weight:800;color:#4b2147}
.wh .s{font-size:12px;color:#6e5866}
.wt{font-size:24px;font-weight:800;margin:4px 0}
.wi{font-size:14px;color:#444;margin-bottom:10px}
.fields{display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px;margin-bottom:14px}
.fields div{border-bottom:1.5px solid #888;padding-top:14px;font-size:13px;color:#555}
.ar{font-family:"Noto Naskh Arabic",Tahoma,sans-serif}
table{width:100%;border-collapse:collapse}
th,td{border:1px solid #bbb;padding:6px 8px;vertical-align:middle}
th{background:#f3e8f2;font-size:13px}
.e{font-size:22px;text-align:center}
.w{font-size:18px;font-weight:700}
.ln{border-bottom:1.5px solid #999;min-width:120px;height:26px}
.q{margin:0 0 12px;break-inside:avoid}
.q b{display:block;margin-bottom:4px}
.op{display:block;margin:2px 0;padding-inline-start:8px}
.bank{border:2px dashed #4b2147;border-radius:10px;padding:8px 12px;margin:8px 0 14px;font-size:17px;font-weight:700;display:flex;flex-wrap:wrap;gap:8px 18px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:0}
.cd{border:1.5px dashed #888;height:130px;display:grid;grid-template-rows:1fr 1fr;text-align:center}
.cd div{display:grid;place-items:center;font-size:18px;font-weight:700}
.cd div+div{border-top:1px dotted #bbb;font-weight:400}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.pic{border:1.5px solid #bbb;border-radius:8px;padding:6px;text-align:center}
.pic .bx{width:34px;height:28px;border:1.5px solid #333;margin:4px auto 0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.two div{padding:6px 0;font-size:17px;border-bottom:1px dotted #ddd}
.tr{border:1.5px solid #bbb;border-radius:8px;padding:10px 14px;line-height:1.9;font-size:16px}
.key{font-size:14px}
.wf{margin-top:18px;border-top:1px solid #ccc;padding-top:6px;font-size:11px;color:#666}
.vb-cover{border:2px solid #5b21b6;border-radius:14px;padding:16px 18px;margin-bottom:16px;background:#faf8ff}
.vb-cover-title{font-size:26px;font-weight:800;color:#23143d;margin:0 0 6px}
.vb-cover-sub{font-size:15px;color:#4a3d66;margin:0 0 12px;line-height:1.6}
.vb-toc{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.vb-toc-card{border:1.5px solid #d8ccf0;border-radius:10px;padding:10px 12px;background:#fff}
.vb-toc-card b{display:block;font-size:15px;color:#4b2147;margin-bottom:2px}
.vb-toc-card span{display:block;font-size:13px;color:#5f537a}
.vb-unit-banner{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-radius:12px;margin:0 0 12px;border:2px solid #5b21b6;background:#f5f3ff}
.vb-unit-banner.u2{border-color:#0891b2;background:#ecfeff}
.vb-unit-banner.u3{border-color:#059669;background:#ecfdf5}
.vb-unit-banner h2{margin:0;font-size:22px;font-weight:800;color:#1d1020}
.vb-unit-banner .vb-u-sub{font-size:15px;color:#4a3d66;margin-top:2px}
.vb-unit-badge{font-size:13px;font-weight:800;padding:4px 12px;border-radius:999px;background:#fff;border:1.5px solid #c4b5fd;color:#4b2147;white-space:nowrap}
.vb-table{width:100%;border-collapse:collapse;margin-bottom:8px;font-size:15px}
.vb-table th{background:#3b1a5a;color:#fff;font-size:14px;font-weight:700;padding:9px 8px;border:1px solid #3b1a5a;text-align:right}
.vb-table td{border:1px solid #cfc6df;padding:8px 9px;vertical-align:middle;line-height:1.55}
.vb-table tr{break-inside:avoid;page-break-inside:avoid}
.vb-table tbody tr:nth-child(even){background:#faf9fd}
.vb-group-row td{background:#ede9fe !important;color:#3b1a5a;font-weight:800;font-size:15px;padding:7px 10px;border-top:2px solid #7c3aed}
.vb-word-main{font-size:19px;font-weight:800;color:#1d1020;display:block;line-height:1.35}
.vb-word-pron{font-size:12.5px;color:#5b4b73;display:block;margin-top:2px}
.vb-ar-main{font-family:"Noto Naskh Arabic",Tahoma,sans-serif;font-size:17px;font-weight:700;color:#1d1020;line-height:1.5}
.vb-pos{font-size:12.5px;font-weight:700;color:#5b21b6;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:6px;padding:2px 6px;display:inline-block;white-space:nowrap}
.vb-sent{font-size:14px;color:#2b1f3a;line-height:1.55}
.vb-num{text-align:center;font-weight:700;color:#5f537a;font-size:13px;width:32px}
`;

const WORKSHEET_FOOTER =
  'החומרים נשענים על חומרי הלימוד ומבחני הדמה המתפרסמים באתר אצטב״א של משרד החינוך · כתיבה ופיתוח פדגוגי: מייס עודה, מדריכה במחוזות צפון וחיפה';

const HEB_LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת';

export interface ActiveSetsMap {
  flash: SetFilterKey;
  hear: SetFilterKey;
  memory: SetFilterKey;
  race: SetFilterKey;
}

function renderHeader(title: string, subtitle: string, topicLabel: string, isTeacherKey?: boolean): string {
  return `<div class="wh">
    <div style="display:flex;align-items:center;gap:10px">
      <img src="${LOGO_URL}" alt="מאגר תרגולים בעברית" onerror="this.style.display='none'" style="width:44px;height:44px;border-radius:50%;object-fit:contain;border:1px solid #ecdcc8;background:#fff;padding:1px" />
      <div>
        <div class="b">מאגר תרגולים בעברית</div>
        <div class="s">כיתה ז׳ · רמה A2</div>
      </div>
    </div>
    <div class="s">${escapeHtml(topicLabel)}</div>
  </div>
  ${isTeacherKey ? '' : '<div class="fields"><div>שם התלמיד/ה:</div><div>כיתה:</div><div>תאריך:</div></div>'}
  <div class="wt">${title}</div>${subtitle ? `<div class="wi">${subtitle}</div>` : ''}`;
}

export function buildWorksheet(
  kind: string,
  activeSets: ActiveSetsMap,
  topicId: TopicId = 'topic-1-traditional-food'
): { title: string; html: string } {
  const cfg = getTopicConfig(topicId);
  const page = (title: string, subtitle: string, body: string, isTeacherKey?: boolean) =>
    `<div class="pg">${renderHeader(title, subtitle, cfg.topicLabel, isTeacherKey)}${body}<div class="wf">${WORKSHEET_FOOTER}</div></div>`;

  const words = cfg.words;
  const listeningPassages = cfg.listeningPassages;
  const fillQuestions = cfg.fillQuestions;
  const labQuestions = cfg.labQuestions;
  const mafmarList = getMafmarListening(topicId);

  const renderListenStudent = (id: string) => {
    const p = listeningPassages.find((x) => x.id === id);
    if (!p) return '';
    return page(
      `הבנת הנשמע: ${p.t}`,
      `האזינו לקטע פעמיים. סמנו X ליד התשובה הנכונה. <span class="ar">استمعوا مرّتين وضعوا X بجانب الإجابة الصحيحة</span>`,
      `<p><b>מילים לפני ההאזנה:</b> ${p.pre.map(([h, a]) => `${h} = <span class="ar">${a}</span>`).join(' · ')}</p>${p.qs
        .map(
          (q, idx) =>
            `<div class="q"><b>${idx + 1}. ${q.q}</b> <span style="font-size:12px;color:#777">(${q.sk ? q.sk.split(' · ')[0] : ''})</span>${shuffle(q.o)
              .map((opt) => `<span class="op">☐ ${opt}</span>`)
              .join('')}</div>`
        )
        .join('')}`
    );
  };

  const renderListenTeacher = (id: string) => {
    const p = listeningPassages.find((x) => x.id === id);
    if (!p) return '';
    return page(
      `למורה: תמליל ומפתח – ${p.t}`,
      'יש להקריא את הקטע פעמיים בקצב טבעי וברור.',
      `<div class="tr">${p.lines.map((l) => (l.w ? `<b>${l.w}:</b> ${l.t}` : l.t)).join('<br>')}</div><h3>מפתח תשובות</h3><ol class="key">${p.qs
        .map((q) => `<li>${q.q} ← <b>${q.o[0]}</b></li>`)
        .join('')}</ol>`,
      true
    );
  };

  const renderMafmarStudent = (id: string) => {
    const p = mafmarList.find((x) => x.id === id);
    if (!p) return '';
    return page(
      `הבנת הנשמע בתבנית מבחן דמה: ${p.title}`,
      `${p.instructions} <span class="ar">استمعوا مرّتين وأجيبوا عن الأسئلة الخمسة (٢٠ علامة)</span>`,
      `<p><b>מילים לפני ההאזנה:</b> ${p.pre.map(([h, a]) => `${h} = <span class="ar">${a}</span>`).join(' · ')}</p>
       <div class="q"><b>1. ${escapeHtml(p.q1.prompt)}</b> <span style="font-size:12px;color:#777">(${p.q1.points} נק׳)</span>${p.q1.options.map((o) => `<span class="op">☐ ${escapeHtml(o)}</span>`).join('')}</div>
       <div class="q"><b>2. ${escapeHtml(p.q2.prompt)}</b> <span style="font-size:12px;color:#777">(${p.q2.points} נק׳)</span>${p.q2.options.map((o) => `<span class="op">☐ ${escapeHtml(o)}</span>`).join('')}</div>
       <div class="q"><b>3. ${escapeHtml(p.q3.prompt)}</b> <span style="font-size:12px;color:#777">(${p.q3.points} נק׳)</span>
         <div class="bank"><b>מחסן מילים:</b> ${p.q3.bank.map((w) => escapeHtml(w)).join('<span>·</span>')}</div>
         ${p.q3.items.map((it) => `<span class="op">${escapeHtml(it.before)}_____________${escapeHtml(it.after)}</span>`).join('')}
       </div>
       <div class="q"><b>4. ${escapeHtml(p.q4.prompt)}</b> <span style="font-size:12px;color:#777">(${p.q4.points} נק׳)</span>
         <table style="margin-top:6px"><tr><th>המשפט</th><th style="width:90px;text-align:center">נכון</th><th style="width:90px;text-align:center">לא נכון</th></tr>
         ${p.q4.statements.map((st, i) => `<tr><td>${i + 1}. ${escapeHtml(st.text)}</td><td style="text-align:center">☐</td><td style="text-align:center">☐</td></tr>`).join('')}
         </table>
       </div>
       <div class="q"><b>5. ${escapeHtml(p.q5.prompt)}</b> <span style="font-size:12px;color:#777">(${p.q5.points} נק׳)</span>${p.q5.options.map((o) => `<span class="op">☐ ${escapeHtml(o)}</span>`).join('')}</div>`
    );
  };

  const renderMafmarTeacher = (id: string) => {
    const p = mafmarList.find((x) => x.id === id);
    if (!p) return '';
    return page(
      `למורה: תמליל ומפתח (דמה האזנה) – ${p.title}`,
      'יש להקריא את הקטע פעמיים בקצב טבעי וברור. סך הניקוד: 20 נקודות.',
      `<div class="tr">${p.lines.map((l) => (l.w ? `<b>${escapeHtml(l.w)}:</b> ${escapeHtml(l.t)}` : escapeHtml(l.t))).join('<br>')}</div>
       <h3>מפתח תשובות (20 נקודות)</h3>
       <ol class="key">
         <li>${escapeHtml(p.q1.prompt)} ← <b>${escapeHtml(p.q1.options[p.q1.correctIndex])}</b> (${p.q1.points} נק׳)</li>
         <li>${escapeHtml(p.q2.prompt)} ← <b>${escapeHtml(p.q2.options[p.q2.correctIndex])}</b> (${p.q2.points} נק׳)</li>
         <li>השלמת משפטים ממחסן מילים ← <b>${p.q3.items.map((it, i) => `${i + 1}. ${escapeHtml(it.answer)}`).join(' · ')}</b> (${p.q3.points} נק׳)</li>
         <li>נכון / לא נכון ← <b>${p.q4.statements.map((st, i) => `${i + 1}. ${st.answer}`).join(' · ')}</b> (${p.q4.points} נק׳)</li>
         <li>${escapeHtml(p.q5.prompt)} ← <b>${escapeHtml(p.q5.options[p.q5.correctIndex])}</b> (${p.q5.points} נק׳)</li>
       </ol>`,
      true
    );
  };

  const builders: Record<string, () => string> = {
    vocab() {
      const rows = words
        .map(
          (w, i) =>
            `<tr><td>${i + 1}</td><td class="w">${w.nq}</td><td class="e">${w.e}</td><td class="ar">${w.ar}</td><td style="font-size:13px">${w.pos}</td><td style="font-size:13px">${w.s}</td></tr>`
        )
        .join('');
      const practice = shuffle(words)
        .slice(0, 12)
        .map(
          (w, i) =>
            `<tr><td>${i + 1}</td><td class="e">${w.e}</td><td class="w">${w.nq}</td><td class="ln"></td></tr>`
        )
        .join('');
      return (
        page(
          `טבלת מיקוד – אוצר מילים (${cfg.topicTitle})`,
          'קראו בקול כל מילה. שימו לב לתמונה ולתרגום. <span class="ar">اقرأوا كلّ كلمة بصوت عالٍ</span>',
          `<table><tr><th>#</th><th>מילה</th><th>תמונה</th><th>ערבית</th><th>חלק דיבר</th><th>המילה בטקסט</th></tr>${rows}</table>`
        ) +
        page(
          'תרגול: כתבו את התרגום בערבית',
          'בלי להסתכל בטבלה! <span class="ar">اكتبوا الترجمة بالعربيّة بدون النظر إلى الجدول</span>',
          `<table><tr><th>#</th><th>תמונה</th><th>מילה</th><th>התרגום בערבית</th></tr>${practice}</table>`
        )
      );
    },
    flash() {
      const list = filterWords(activeSets.flash, topicId);
      return page(
        'כרטיסיות לגזירה',
        'גזרו את הכרטיסיות לאורך הקו המקווקו. קפלו באמצע: בצד אחד עברית, בצד השני ערבית. תרגלו בזוגות. <span class="ar">قصّوا البطاقات واطووها في الوسط وتدرّبوا بأزواج</span>',
        `<div class="cards">${list
          .map((w) => `<div class="cd"><div>${w.e} ${w.nq}</div><div class="ar">${w.ar}</div></div>`)
          .join('')}</div>`
      );
    },
    hear() {
      const list = shuffle(filterWords(activeSets.hear, topicId)).slice(0, 12);
      const order = shuffle(list);
      return page(
        'שמע ובחר – דף האזנה',
        'המורה מקריאה מילה בעברית. כתבו בריבוע את מספר המילה (1, 2, 3…). <span class="ar">اسمعوا الكلمة واكتبوا رقمها في المربّع</span>',
        `<div class="grid4">${list
          .map(
            (w) =>
              `<div class="pic"><div class="e" style="font-size:34px">${w.e}</div><div class="ar">${w.ar}</div><div class="bx"></div></div>`
          )
          .join('')}</div>
         <div style="margin-top:20px;border-top:2px dashed #999;padding-top:8px;font-size:13px"><b>✂ למורה – סדר ההקראה:</b> ${order.map((w, i) => `${i + 1}. ${w.nq}`).join(' · ')}</div>`
      );
    },
    memory() {
      const list = shuffle(filterWords(activeSets.memory, topicId)).slice(0, 10);
      const shuffledAr = shuffle(list);
      return page(
        'התאמה: עברית – ערבית',
        'כתבו ליד כל מילה בעברית את האות של התרגום המתאים. <span class="ar">اكتبوا الحرف المناسب بجانب كلّ كلمة</span>',
        `<div class="two"><section>${list
          .map((w, i) => `<div>${i + 1}. ${w.e} <b>${w.nq}</b> &nbsp; ____</div>`)
          .join('')}</section><section>${shuffledAr
          .map((w, i) => `<div class="ar">${HEB_LETTERS[i]}. ${w.ar}</div>`)
          .join('')}</section></div>
         <p class="key" style="margin-top:16px;color:#777">מפתח למורה: ${list
           .map((w, i) => `${i + 1}-${HEB_LETTERS[shuffledAr.indexOf(w)]}`)
           .join(' · ')}</p>`
      );
    },
    race() {
      const list = shuffle(filterWords(activeSets.race, topicId)).slice(0, 12);
      return page(
        `${cfg.raceTitle} על הדף`,
        'כתבו את המילה בעברית מתוך מחסן המילים. נסו לסיים ב־5 דקות! <span class="ar">اكتبوا الكلمة بالعبريّة من مخزن الكلمات</span>',
        `<div class="bank">${shuffle(list)
          .map((w) => w.nq)
          .join('<span>·</span>')}</div><table><tr><th>#</th><th>תמונה</th><th>ערבית</th><th>המילה בעברית</th></tr>${list
          .map(
            (w, i) =>
              `<tr><td>${i + 1}</td><td class="e">${w.e}</td><td class="ar">${w.ar}</td><td class="ln"></td></tr>`
          )
          .join('')}</table>`
      );
    },
    crossword() {
      const nikudRe = /[\u0591-\u05C7]/g;
      const singles = shuffle(
        words.filter((w) => {
          const clean = w.he.replace(nikudRe, '').trim();
          return clean.length >= 3 && clean.length <= 8 && /^[\u05D0-\u05EA]+$/.test(clean);
        })
      ).slice(0, 8);
      return page(
        `תשבץ מילים – ${cfg.topicTitle}`,
        'קראו כל הגדרה בערבית ובמשפט, וכתבו אות אחת בכל משבצת (מימין לשמאל). <span class="ar">اقرأوا كلّ تعريف واكتبوا حرفًا واحدًا في كلّ مربّع</span>',
        `<div class="bank">${shuffle(singles)
          .map((w) => escapeHtml(w.nq))
          .join('<span>·</span>')}</div>
        <table>
          <tr><th>#</th><th>הגדרה בערבית + רמז</th><th>משבצות האותיות (מימין לשמאל ←)</th></tr>
          ${singles
            .map((w, i) => {
              const clean = w.he.replace(nikudRe, '').trim();
              const boxes = Array.from(clean)
                .map(
                  () =>
                    `<span style="display:inline-block;width:24px;height:24px;border:1.5px solid #4b2147;border-radius:4px;margin:0 2px;vertical-align:middle;background:#fff"></span>`
                )
                .join('');
              const masked = w.s.includes(clean) ? w.s.replace(clean, '_____') : w.s;
              return `<tr>
                <td style="text-align:center;font-weight:700">${i + 1}</td>
                <td>${w.e} <b class="ar" style="font-size:15px">${escapeHtml(w.ar)}</b> <span style="font-size:12px;color:#555">(${clean.length} אותיות)</span><div style="font-size:12px;color:#555;margin-top:2px">${escapeHtml(masked)}</div></td>
                <td style="white-space:nowrap;text-align:center">${boxes}</td>
              </tr>`;
            })
            .join('')}
        </table>
        <p class="key" style="margin-top:14px;color:#666">מפתח למורה: ${singles
          .map((w, i) => `${i + 1}. ${escapeHtml(w.nq)}`)
          .join(' · ')}</p>`
      );
    },
    fill() {
      const bank = shuffle(fillQuestions.map((q) => q.o[0]));
      return page(
        `משלימים את הטקסט – ${cfg.topicTitle}`,
        'השלימו כל משפט במילה מתוך מחסן המילים. <span class="ar">أكملوا الجمل بكلمة من مخزن الكلمات</span>',
        `<div class="bank">${bank.join('<span>·</span>')}</div>${fillQuestions
          .map((q, i) => `<div class="q">${i + 1}. ${q.q.replace('____', '_______________')}</div>`)
          .join('')}`
      );
    },
    lab() {
      return page(
        `מעבדת הלשון – ${cfg.topicTitle}`,
        'הקיפו את התשובה הנכונה. <span class="ar">ضعوا دائرة حول الإجابة الصحيحة</span>',
        labQuestions
          .map(
            (q, i) =>
              `<div class="q"><b>${i + 1}. ${q.q}</b>${shuffle(q.o)
                .map((opt) => `<span class="op">◯ ${opt}</span>`)
                .join('')}</div>`
          )
          .join('')
      );
    },
    listen() {
      return mafmarList.map((p) => renderMafmarStudent(p.id)).join('') + listeningPassages.map((p) => renderListenStudent(p.id)).join('');
    },
    exam() {
      if (topicId === 'topic-3-small-initiative') {
        return page(
          'דמה למבחן מפמ״ר בעברית לכיתה ז׳ – יוזמה קטנה, שינוי גדול',
          'המבחן המלא (11 עמודים) זמין להדפסה ישירה מתוך קובץ ה־PDF או לתרגול מקוון בתחנת מבחן הדמה.',
          `<p><b>חלק א׳ – הבנת הנשמע (20 נק׳):</b> שני קטעי האזנה (פח המחזור של רים ויוסף + הודעה ממועצת התלמידים), שאלות 1–7.</p>
           <p><b>חלק ב׳ – הבנת הנקרא וכשירויות לשון (60 נק׳):</b> הטקסט "יוזמה קטנה, שינוי גדול" (פסקאות 1–5), שאלות 8–29.</p>
           <p><b>חלק ג׳ – הבעה בכתב (20 נק׳):</b> שאלה 30 – כתיבת מכתב אישי לחבר/ה על יוזמה קטנה בבית הספר בהיקף של 6–8 שורות.</p>
           <div class="tr"><b>פסקה לדוגמה מהטקסט:</b><br>בכל בית ספר יש דברים שאפשר לשפר. לפעמים התלמידים מרגישים שחסר משהו, אבל הם לא יודעים מה לעשות. יוזמה היא רעיון חדש שאדם מתחיל בעצמו, כדי לפתור בעיה או לענות על צורך.</div>`
        );
      }
      if (topicId === 'topic-2-neighborly-relations') {
        return page(
          'דמה למבחן מפמ״ר בעברית לכיתה ז׳ – יחסי שכנות',
          'המבחן המלא (11 עמודים) זמין להדפסה ישירה מתוך קובץ ה־PDF או לתרגול מקוון בתחנת מבחן הדמה.',
          `<p><b>חלק א׳ – הבנת הנשמע (20 נק׳):</b> שני קטעי האזנה (מרים והשקיות שנקרעו + שכנות טובה מתחילה בהתחשבות), שאלות 1–7.</p>
           <p><b>חלק ב׳ – הבנת הנקרא וכשירויות לשון (60 נק׳):</b> הטקסט "שכנות טובה מתחילה בדלת ליד" (פסקאות 1–5), שאלות 8–29.</p>
           <p><b>חלק ג׳ – הבעה בכתב (20 נק׳):</b> שאלה 30 – כתיבת מכתב אישי לחבר/ה על יחסי השכנות בהיקף של 6–8 שורות.</p>
           <div class="tr"><b>פסקה לדוגמה מהטקסט:</b><br>אנשים שגרים באותו בניין נפגשים לעיתים קרובות: במדרגות, במעלית, בחצר או ליד תיבות הדואר. שכנות טובה אינה מחייבת חברות קרובה, אבל היא דורשת כבוד, התחשבות ותקשורת.</div>`
        );
      }
      return page(
        'דמה למבחן מפמ״ר בעברית לכיתה ז׳ – מאכלים מסורתיים',
        'המבחן המלא (11 עמודים) זמין להדפסה ישירה מתוך קובץ ה־PDF או לתרגול מקוון בתחנת מבחן הדמה.',
        `<p><b>חלק א׳ – הבנת הנשמע (20 נק׳):</b> שני קטעי האזנה (המקלובה של סבתא ולינא + הודעה על שוק המאכלים), שאלות 1–7.</p>
         <p><b>חלק ב׳ – הבנת הנקרא וכשירויות לשון (60 נק׳):</b> הטקסט "לכל מאכל יש סיפור" (פסקאות 1–5), שאלות 8–29.</p>
         <p><b>חלק ג׳ – הבעה בכתב (20 נק׳):</b> שאלה 30 – כתיבת מכתב אישי לחבר/ה על מאכל מסורתי במשפחה בהיקף של 6–8 שורות.</p>
         <div class="tr"><b>פסקה לדוגמה מהטקסט:</b><br>בכל משפחה יש מאכלים מיוחדים שאוכלים בחגים, בשבתות או בארוחות משפחתיות. מאכל מסורתי הוא מאכל שעובר מדור לדור: סבתא מלמדת את אמא, ואמא מלמדת את הילדים.</div>`
      );
    },
  };

  if (kind === 'all-vocab') {
    const groupOrder: GroupKey[] = ['A', 'B', 'C', 'D'];
    const groupLetters: Record<GroupKey, string> = { A: 'א׳', B: 'ב׳', C: 'ג׳', D: 'ד׳' };
    const unitConfigs = TOPICS_CATALOG.map((item, idx) => ({
      item,
      cfg: getTopicConfig(item.id),
      idx: idx + 1,
    }));
    const totalWords = unitConfigs.reduce((sum, u) => sum + u.cfg.words.length, 0);

    const coverHtml = `<div class="vb-cover">
      <div class="vb-cover-title">📚 מאגר אוצר המילים המלא – כל ${unitConfigs.length} היחידות</div>
      <div class="vb-cover-sub">
        עברית כשפה שנייה לכיתה ז׳ (רמה A2) · סך הכול <b>${totalWords} מילים ממוקדות</b> עם ניקוד מלא, חלוקת הברות, תעתיק קריאה בערבית, תרגום מדויק ומשפט דוגמה.<br>
        <span class="ar">بنك المفردات الشامل لجميع الوحدات – الصفّ السابع · بالتشكيل الكامل والنطق والترجمة</span>
      </div>
      <div class="vb-toc">
        ${unitConfigs
          .map(
            (u) => `<div class="vb-toc-card">
              <b>${escapeHtml(u.item.numberLabel)}: ${escapeHtml(u.item.title)}</b>
              <span class="ar">${escapeHtml(u.item.subtitleAr)}</span>
              <span>${u.cfg.words.length} מילים · 4 קבוצות</span>
            </div>`
          )
          .join('')}
      </div>
    </div>`;

    const pagesHtml = unitConfigs
      .map((u, uIdx) => {
        let counter = 0;
        const rowsHtml = groupOrder
          .map((gk) => {
            const gWords = u.cfg.words.filter((w) => w.g === gk);
            if (!gWords.length) return '';
            const headerRow = `<tr class="vb-group-row">
              <td colspan="6">קבוצה ${groupLetters[gk]} · ${escapeHtml(u.cfg.sets[gk])} <span class="ar" style="font-weight:600;margin-right:8px">(${escapeHtml(u.cfg.setsAr[gk])})</span></td>
            </tr>`;
            const wordRows = gWords
              .map((w) => {
                counter += 1;
                return `<tr>
                  <td class="vb-num">${counter}</td>
                  <td class="e" style="width:42px">${w.e}</td>
                  <td style="min-width:155px">
                    <span class="vb-word-main">${escapeHtml(w.nq)}</span>
                    <span class="vb-word-pron">${escapeHtml(w.syllables)} · <span class="ar">${escapeHtml(w.phoneticAr)}</span></span>
                  </td>
                  <td class="vb-ar-main" style="min-width:130px">${escapeHtml(w.ar)}</td>
                  <td style="width:86px;text-align:center"><span class="vb-pos">${escapeHtml(w.pos)}</span></td>
                  <td class="vb-sent">${escapeHtml(w.s)}</td>
                </tr>`;
              })
              .join('');
            return headerRow + wordRows;
          })
          .join('');

        const bannerClass = u.idx === 2 ? 'u2' : u.idx === 3 ? 'u3' : '';
        return `<div class="pg">
          ${renderHeader(
            uIdx === 0 ? 'מאגר אוצר מילים להדפסה – כל היחידות' : `${u.item.numberLabel}: ${u.item.title}`,
            '',
            `כיתה ז׳ · ${u.item.numberLabel} מתוך ${unitConfigs.length}`,
            true
          )}
          ${uIdx === 0 ? coverHtml : ''}
          <div class="vb-unit-banner ${bannerClass}">
            <div>
              <h2>${escapeHtml(u.item.numberLabel)} · ${escapeHtml(u.item.title)}</h2>
              <div class="vb-u-sub ar">${escapeHtml(u.item.subtitleAr)}</div>
            </div>
            <span class="vb-unit-badge">${u.cfg.words.length} מילים · A2</span>
          </div>
          <table class="vb-table">
            <thead>
              <tr>
                <th style="text-align:center">#</th>
                <th style="text-align:center">סמל</th>
                <th>המילה בעברית + הגייה</th>
                <th>פירוש בערבית</th>
                <th style="text-align:center">חלק דיבר</th>
                <th>משפט לדוגמה מהטקסט</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="wf">${WORKSHEET_FOOTER}</div>
        </div>`;
      })
      .join('');

    return {
      title: 'מאגר כל המילים להדפסה - כל היחידות (כיתה ז׳)',
      html: pagesHtml,
    };
  }

  if (kind === 'all') {
    return {
      title: `חוברת דפי עבודה - ${cfg.topicTitle}`,
      html:
        ['vocab', 'flash', 'hear', 'memory', 'race', 'crossword', 'fill', 'lab'].map((k) => builders[k]()).join('') +
        mafmarList.map((p) => renderMafmarStudent(p.id)).join('') +
        mafmarList.map((p) => renderMafmarTeacher(p.id)).join('') +
        listeningPassages.map((p) => renderListenStudent(p.id)).join('') +
        listeningPassages.map((p) => renderListenTeacher(p.id)).join(''),
    };
  }
  if (kind.startsWith('M:')) {
    const id = kind.slice(2);
    return { title: `האזנה בתבנית מבחן דמה - קטע ${id.replace('ml', '')}`, html: renderMafmarStudent(id) };
  }
  if (kind.startsWith('MT:')) {
    const id = kind.slice(3);
    return { title: `תמליל ומפתח למורה - דמה האזנה ${id.replace('ml', '')}`, html: renderMafmarTeacher(id) };
  }
  if (kind.startsWith('L:')) {
    const id = kind.slice(2);
    return { title: `דף עבודה - האזנה ${id.replace('l', '')}`, html: renderListenStudent(id) };
  }
  if (kind.startsWith('T:')) {
    const id = kind.slice(2);
    return { title: `תמליל ומפתח למורה - האזנה ${id.replace('l', '')}`, html: renderListenTeacher(id) };
  }
  const station = STATIONS.find((s) => s.id === kind);
  return {
    title: `דף עבודה - ${station ? station.n : kind} (${cfg.topicTitle})`,
    html: (builders[kind] || builders.vocab)(),
  };
}
