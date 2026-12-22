/**
 * Lists every fixed text the site reads aloud, so its audio can be made once
 * and stored as a file (see .github/workflows/tts-audio.yml).
 * Output: tts-items.json — [{ id, lines: [{ t, v }] }]
 */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import * as T1 from '../src/data/topic1Data';
import * as T2 from '../src/data/topic2Data';
import * as T3 from '../src/data/topic3Data';
import * as EX from '../src/data/mockExamData';
import { enrichQuizPron } from '../src/data/topics';
import { ttsKey } from '../src/lib/ttsKey';

type Line = { text: string; voice?: string };
const items = new Map<string, { t: string; v: string }[]>();

function add(lines: Line[]) {
  const norm = lines
    .map((l) => ({ t: String(l.text ?? '').trim(), v: l.voice === 'rounded' ? 'rounded' : 'airy' }))
    .filter((l) => l.t);
  if (!norm.length) return;
  items.set(createHash('sha256').update(ttsKey(norm)).digest('hex').slice(0, 24), norm);
}
const one = (t?: string) => t && add([{ text: t }]);
const passage = (lines: { t: string; v?: string }[]) => add(lines.map((l) => ({ text: l.t, voice: l.v })));

for (const T of [T1, T2, T3] as any[]) {
  for (const [k, v] of Object.entries(T)) {
    if (k.startsWith('WORDS_')) for (const w of v as any[]) { one(w.nq); one(w.s); }
    if (k.startsWith('EXTRA_PRON_')) for (const p of Object.values(v as any) as any[]) one(p.nq);
    if (k.startsWith('FILL_QS_') || k.startsWith('LAB_QS_'))
      for (const q of enrichQuizPron(v as any)) { one((q as any).say); (q.optionSay || []).forEach(one); }
    if (k.startsWith('LISTEN_') || k.startsWith('MAFMAR_LISTEN_'))
      for (const p of v as any[]) { passage(p.lines); for (const [he] of p.pre || []) one(he); }
  }
}
for (const [k, v] of Object.entries(EX) as any[]) {
  if (k.startsWith('EXAM_LISTENING_')) for (const c of v) passage(c.lines);
  if (k.startsWith('EXAM_PARAGRAPHS_')) one(v.map((p: any) => p.text).join(' '));
}

// Long listening passages first: short texts can also use the device's own voice
const size = (lines: { t: string }[]) => (lines.length > 1 ? 10000 : 0) + lines.reduce((n, l) => n + l.t.length, 0);
const out = [...items]
  .map(([id, lines]) => ({ id, lines }))
  .sort((a, b) => size(b.lines) - size(a.lines));
writeFileSync('tts-items.json', JSON.stringify(out));
console.log(`${out.length} texts, ${out.reduce((n, i) => n + i.lines.reduce((m, l) => m + l.t.length, 0), 0)} characters`);
