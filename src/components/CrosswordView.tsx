import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { getTopicConfig, shuffle, stampKey } from '../data/topics';
import { playCorrect, playTap, playUnlock, playVictory, playWrong } from '../lib/sfx';
import { speakText } from '../lib/tts';
import { VISUAL_ASSETS } from '../lib/visualAssets';
import type { TopicId, WordItem } from '../types';

const NIKUD_RE = /[\u0591-\u05C7]/g;
const HEBREW_KEYPAD = [
  'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י',
  'כ', 'ך', 'ל', 'מ', 'ם', 'נ', 'ן', 'ס', 'ע', 'פ',
  'ף', 'צ', 'ץ', 'ק', 'ר', 'ש', 'ת',
];

const FINAL_MAP: Record<string, string> = {
  ך: 'כ',
  ם: 'מ',
  ן: 'נ',
  ף: 'פ',
  ץ: 'צ',
};

function normChar(ch: string): string {
  const c = ch.trim();
  return FINAL_MAP[c] || c;
}

function stripNikud(s: string): string {
  return s.replace(NIKUD_RE, '').trim();
}

function maskInSentence(sentence: string, wordHe: string): string {
  const clean = stripNikud(wordHe);
  if (clean && sentence.includes(clean)) {
    return sentence.replace(clean, '_____');
  }
  return sentence;
}

type Direction = 'across' | 'down';

interface PlacedWord {
  num: number;
  dir: Direction;
  row: number;
  col: number;
  answer: string; // clean Hebrew letters, no spaces
  word: WordItem;
  cells: Array<{ r: number; c: number; ch: string }>;
}

interface CrosswordBoard {
  rows: number;
  cols: number;
  solution: (string | null)[][];
  cellNumbers: Record<string, number>;
  words: PlacedWord[];
}

function buildCrossword(pool: WordItem[], seedOffset: number): CrosswordBoard {
  // Filter to single Hebrew words (3..8 chars, letters only)
  const cleanCandidates = pool
    .map((word) => ({ word, answer: stripNikud(word.he) }))
    .filter(
      ({ answer }) =>
        answer.length >= 3 &&
        answer.length <= 8 &&
        /^[\u05D0-\u05EA]+$/.test(answer)
    );

  // Deduplicate by answer
  const seen = new Set<string>();
  const unique = cleanCandidates.filter((item) => {
    if (seen.has(item.answer)) return false;
    seen.add(item.answer);
    return true;
  });

  // Deterministic rotation for boards 0, 1, 2; random for >= 3
  const orderedBase =
    seedOffset >= 3
      ? shuffle(unique)
      : unique
          .slice()
          .sort((a, b) => b.answer.length - a.answer.length)
          .map((_, i, arr) => arr[(i + seedOffset * 5) % arr.length]);

  // Try a few starting words and keep the board with the most intersecting words (target 7)
  let bestBoard: CrosswordBoard | null = null;
  const maxAttempts = Math.min(8, orderedBase.length);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const startIdx = (attempt * 3) % orderedBase.length;
    const candidates = [
      orderedBase[startIdx],
      ...orderedBase.filter((_, idx) => idx !== startIdx),
    ];

    const grid = new Map<string, string>();
    const placed: Array<{
      dir: Direction;
      row: number;
      col: number;
      answer: string;
      word: WordItem;
    }> = [];

    const key = (r: number, c: number) => `${r},${c}`;
    const get = (r: number, c: number) => grid.get(key(r, c)) || null;

    const place = (
      dir: Direction,
      row: number,
      col: number,
      answer: string,
      word: WordItem
    ) => {
      for (let i = 0; i < answer.length; i++) {
        const r = dir === 'down' ? row + i : row;
        const c = dir === 'across' ? col - i : col;
        grid.set(key(r, c), answer[i]);
      }
      placed.push({ dir, row, col, answer, word });
    };

    const canPlace = (dir: Direction, row: number, col: number, answer: string): number => {
      // Check cell right before start and right after end
      if (dir === 'across') {
        if (get(row, col + 1) || get(row, col - answer.length)) return -1;
      } else {
        if (get(row - 1, col) || get(row + answer.length, col)) return -1;
      }

      let intersections = 0;
      for (let i = 0; i < answer.length; i++) {
        const r = dir === 'down' ? row + i : row;
        const c = dir === 'across' ? col - i : col;
        const existing = get(r, c);
        if (existing) {
          if (existing !== answer[i]) return -1;
          intersections++;
        } else {
          // Ensure perpendicular neighbors are empty to avoid unintended adjacent letters
          if (dir === 'across') {
            if (get(r - 1, c) || get(r + 1, c)) return -1;
          } else {
            if (get(r, c - 1) || get(r, c + 1)) return -1;
          }
        }
      }
      return intersections;
    };

    // Place first word across centered around (0, 0)
    const first = candidates[0];
    if (!first) continue;
    place('across', 0, Math.floor(first.answer.length / 2), first.answer, first.word);

    // Greedily intersect up to 7 words
    const remaining = candidates.slice(1);
    for (let pass = 0; pass < 2 && placed.length < 7; pass++) {
      for (let ci = 0; ci < remaining.length && placed.length < 7; ci++) {
        const cand = remaining[ci];
        if (!cand || placed.some((p) => p.answer === cand.answer)) continue;

        let bestMove: { dir: Direction; row: number; col: number; score: number } | null = null;

        for (const p of placed) {
          const tryDir: Direction = p.dir === 'across' ? 'down' : 'across';
          for (let pi = 0; pi < p.answer.length; pi++) {
            const pRow = p.dir === 'down' ? p.row + pi : p.row;
            const pCol = p.dir === 'across' ? p.col - pi : p.col;
            const ch = p.answer[pi];

            for (let ki = 0; ki < cand.answer.length; ki++) {
              if (cand.answer[ki] !== ch) continue;
              const candRow = tryDir === 'down' ? pRow - ki : pRow;
              const candCol = tryDir === 'across' ? pCol + ki : pCol;
              const crossings = canPlace(tryDir, candRow, candCol, cand.answer);
              if (crossings > 0 && (!bestMove || crossings > bestMove.score)) {
                bestMove = { dir: tryDir, row: candRow, col: candCol, score: crossings };
              }
            }
          }
        }

        if (bestMove) {
          place(bestMove.dir, bestMove.row, bestMove.col, cand.answer, cand.word);
        }
      }
    }

    // Normalize bounding box
    let minR = Infinity;
    let maxR = -Infinity;
    let minC = Infinity;
    let maxC = -Infinity;
    grid.forEach((_v, k) => {
      const [r, c] = k.split(',').map(Number);
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
    });

    const rows = maxR - minR + 1;
    const cols = maxC - minC + 1;
    if (rows > 12 || cols > 12) continue;

    const solution: (string | null)[][] = Array.from({ length: rows }, () =>
      Array(cols).fill(null)
    );
    grid.forEach((ch, k) => {
      const [r, c] = k.split(',').map(Number);
      solution[r - minR][c - minC] = ch;
    });

    // Sort placed words top-to-bottom, right-to-left (Hebrew reading order) for numbering
    const normalized = placed
      .map((p) => {
        const r0 = p.row - minR;
        const c0 = p.col - minC;
        const cells = Array.from(p.answer).map((ch, i) => ({
          r: p.dir === 'down' ? r0 + i : r0,
          c: p.dir === 'across' ? c0 - i : c0,
          ch,
        }));
        return { ...p, row: r0, col: c0, cells };
      })
      .sort((a, b) => (a.row !== b.row ? a.row - b.row : b.col - a.col));

    const cellNumbers: Record<string, number> = {};
    let nextNum = 1;
    const numberedWords: PlacedWord[] = normalized.map((p) => {
      const ck = `${p.row},${p.col}`;
      if (!cellNumbers[ck]) {
        cellNumbers[ck] = nextNum++;
      }
      return {
        num: cellNumbers[ck],
        dir: p.dir,
        row: p.row,
        col: p.col,
        answer: p.answer,
        word: p.word,
        cells: p.cells,
      };
    });

    const board: CrosswordBoard = { rows, cols, solution, cellNumbers, words: numberedWords };
    if (!bestBoard || board.words.length > bestBoard.words.length) {
      bestBoard = board;
      if (board.words.length >= 7) break;
    }
  }

  return (
    bestBoard || {
      rows: 1,
      cols: 1,
      solution: [['א']],
      cellNumbers: { '0,0': 1 },
      words: [],
    }
  );
}

interface CrosswordViewProps {
  topicId: TopicId;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onMasterWords: (words: string[]) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function CrosswordView({
  topicId,
  onStamp,
  onAddPoints,
  onMasterWords,
  onOpenWorksheet,
}: CrosswordViewProps) {
  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const [boardPreset, setBoardPreset] = useState(0);
  const [shuffleCounter, setShuffleCounter] = useState(0);

  const board = useMemo(
    () => buildCrossword(cfg.words, boardPreset >= 3 ? 3 + shuffleCounter : boardPreset),
    [cfg.words, boardPreset, shuffleCounter]
  );

  const [entries, setEntries] = useState<Record<string, string>>({});
  const [checkedStatus, setCheckedStatus] = useState<Record<string, 'ok' | 'bad'>>({});
  const [solvedWordKeys, setSolvedWordKeys] = useState<string[]>([]);
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [activeCell, setActiveCell] = useState<{ r: number; c: number } | null>(null);
  const [showFullKeyboard, setShowFullKeyboard] = useState(false);
  const [boardCompleted, setBoardCompleted] = useState(false);

  const hiddenInputRef = useRef<HTMLInputElement | null>(null);

  // Reset board state when topic or preset changes
  useEffect(() => {
    setEntries({});
    setCheckedStatus({});
    setSolvedWordKeys([]);
    setBoardCompleted(false);
    setActiveWordIdx(0);
    if (board.words[0]) {
      setActiveCell({ r: board.words[0].row, c: board.words[0].col });
    } else {
      setActiveCell(null);
    }
  }, [topicId, boardPreset, shuffleCounter, board]);

  const activeWord = board.words[activeWordIdx] || board.words[0];

  const activeCellSet = useMemo(() => {
    const s = new Set<string>();
    activeWord?.cells.forEach((cell) => s.add(`${cell.r},${cell.c}`));
    return s;
  }, [activeWord]);

  const solvedCellSet = useMemo(() => {
    const s = new Set<string>();
    board.words.forEach((w) => {
      if (solvedWordKeys.includes(`${w.num}-${w.dir}`)) {
        w.cells.forEach((cell) => s.add(`${cell.r},${cell.c}`));
      }
    });
    return s;
  }, [board.words, solvedWordKeys]);

  // Letters needed for the active word + 4 helpful decoys
  const smartLetterRack = useMemo(() => {
    if (!activeWord) return [];
    const needed = Array.from(activeWord.answer);
    const extras = shuffle(HEBREW_KEYPAD.filter((ch) => !needed.includes(ch))).slice(0, 4);
    return shuffle([...Array.from(new Set(needed)), ...extras]);
  }, [activeWord]);

  const evaluateSolvedWords = useCallback(
    (nextEntries: Record<string, string>) => {
      const newlySolved: PlacedWord[] = [];
      const nextSolvedKeys = [...solvedWordKeys];

      board.words.forEach((pw) => {
        const wk = `${pw.num}-${pw.dir}`;
        if (nextSolvedKeys.includes(wk)) return;
        const complete = pw.cells.every((cell) => {
          const typed = nextEntries[`${cell.r},${cell.c}`] || '';
          return typed && normChar(typed) === normChar(cell.ch);
        });
        if (complete) {
          nextSolvedKeys.push(wk);
          newlySolved.push(pw);
        }
      });

      if (newlySolved.length > 0) {
        setSolvedWordKeys(nextSolvedKeys);
        onMasterWords(newlySolved.map((w) => w.word.he));
        speakText(newlySolved[0].word.nq).catch(() => {});

        if (nextSolvedKeys.length === board.words.length) {
          playVictory();
          setBoardCompleted(true);
          onStamp(stampKey(topicId, 'crossword'));
        } else {
          playCorrect(nextSolvedKeys.length);
        }
      }
      return newlySolved.length;
    },
    [board.words, solvedWordKeys, onMasterWords, onStamp, topicId]
  );

  const setLetterAt = useCallback(
    (r: number, c: number, rawCh: string, fromReveal = false) => {
      const ch = rawCh.replace(/[^\u05D0-\u05EA]/g, '');
      if (!ch) return;
      const expected = board.solution[r]?.[c];
      const displayCh = expected && normChar(ch) === normChar(expected) ? expected : ch;

      playTap();
      const k = `${r},${c}`;
      const nextEntries = { ...entries, [k]: displayCh };
      setEntries(nextEntries);
      setCheckedStatus((prev) => {
        const copy = { ...prev };
        delete copy[k];
        return copy;
      });
      const solvedNow = evaluateSolvedWords(nextEntries);
      if (!fromReveal && solvedNow > 0) {
        onAddPoints(solvedNow);
      }

      // Auto-advance along the active word to the next cell
      if (activeWord) {
        const curPos = activeWord.cells.findIndex((cell) => cell.r === r && cell.c === c);
        if (curPos !== -1) {
          // Prefer next empty cell in this word, otherwise next cell
          const nextEmpty = activeWord.cells
            .slice(curPos + 1)
            .find((cell) => !nextEntries[`${cell.r},${cell.c}`]);
          const fallbackNext = activeWord.cells[curPos + 1];
          const target = nextEmpty || fallbackNext;
          if (target) {
            setActiveCell({ r: target.r, c: target.c });
          }
        }
      }
    },
    [entries, board.solution, activeWord, evaluateSolvedWords, onAddPoints]
  );

  const handleBackspace = useCallback(() => {
    if (!activeCell || !activeWord) return;
    const k = `${activeCell.r},${activeCell.c}`;
    if (entries[k] && !solvedCellSet.has(k)) {
      const next = { ...entries };
      delete next[k];
      setEntries(next);
      return;
    }
    const curPos = activeWord.cells.findIndex(
      (cell) => cell.r === activeCell.r && cell.c === activeCell.c
    );
    if (curPos > 0) {
      const prevCell = activeWord.cells[curPos - 1];
      setActiveCell({ r: prevCell.r, c: prevCell.c });
      const pk = `${prevCell.r},${prevCell.c}`;
      if (!solvedCellSet.has(pk)) {
        const next = { ...entries };
        delete next[pk];
        setEntries(next);
      }
    }
  }, [activeCell, activeWord, entries, solvedCellSet]);

  const handleCellClick = (r: number, c: number) => {
    playTap();
    // Find words covering (r, c)
    const matchingIndices = board.words
      .map((w, i) => ({ w, i }))
      .filter(({ w }) => w.cells.some((cell) => cell.r === r && cell.c === c))
      .map(({ i }) => i);

    if (matchingIndices.length > 0) {
      // If clicking the same cell that belongs to 2 words, toggle direction!
      if (
        activeCell &&
        activeCell.r === r &&
        activeCell.c === c &&
        matchingIndices.length > 1
      ) {
        const other = matchingIndices.find((i) => i !== activeWordIdx);
        if (other !== undefined) setActiveWordIdx(other);
      } else if (!matchingIndices.includes(activeWordIdx)) {
        setActiveWordIdx(matchingIndices[0]);
      }
    }
    setActiveCell({ r, c });
    hiddenInputRef.current?.focus();
  };

  const handleSelectClue = (idx: number) => {
    playTap();
    setActiveWordIdx(idx);
    const pw = board.words[idx];
    if (pw) {
      const firstEmpty = pw.cells.find((cell) => !entries[`${cell.r},${cell.c}`]) || pw.cells[0];
      setActiveCell({ r: firstEmpty.r, c: firstEmpty.c });
    }
    hiddenInputRef.current?.focus();
  };

  const handleRevealLetter = () => {
    if (!activeCell) return;
    const expected = board.solution[activeCell.r]?.[activeCell.c];
    if (!expected) return;
    playUnlock();
    setLetterAt(activeCell.r, activeCell.c, expected, true);
  };

  const handleCheckBoard = () => {
    const nextStatus: Record<string, 'ok' | 'bad'> = {};
    let wrongCount = 0;
    let filledCount = 0;
    for (let r = 0; r < board.rows; r++) {
      for (let c = 0; c < board.cols; c++) {
        const sol = board.solution[r][c];
        if (!sol) continue;
        const k = `${r},${c}`;
        const val = entries[k];
        if (!val) continue;
        filledCount++;
        if (normChar(val) === normChar(sol)) {
          nextStatus[k] = 'ok';
        } else {
          nextStatus[k] = 'bad';
          wrongCount++;
        }
      }
    }
    setCheckedStatus(nextStatus);
    if (filledCount === 0) return;
    if (wrongCount === 0) playCorrect(2);
    else playWrong();
  };

  const acrossWords = board.words
    .map((w, i) => ({ w, i }))
    .filter(({ w }) => w.dir === 'across');
  const downWords = board.words
    .map((w, i) => ({ w, i }))
    .filter(({ w }) => w.dir === 'down');

  return (
    <section className="py-6 px-4">
      <div className="max-w-[1140px] mx-auto space-y-5">
        {/* Header & Board Preset Selector */}
        <div className="bg-white border border-[var(--line)] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="hidden sm:block w-28 h-20 rounded-2xl overflow-hidden border-2 border-[#99f6e4] bg-[#f0fdfa] shrink-0 shadow-xs">
                <img
                  src={VISUAL_ASSETS.bannerCrossword}
                  alt="איור תשבץ צבעוני עם ינשוף ושועל"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="text-[13px] font-bold text-[#0f766e]">
                  {cfg.topicLabel} · תשבץ אינטראקטיבי בעברית (ימין לשמאל)
                </div>
                <h2 className="text-[24px] sm:text-[30px] font-extrabold text-[var(--ink)] m-0 mt-0.5">
                  🧩 תשבץ המילים · <span className="ar text-[20px] font-bold text-[var(--soft)]">الكلمات المتقاطعة</span>
                </h2>
                <p className="text-[14px] text-[var(--soft)] m-0 mt-1">
                  לחצו על הגדרה או משבצת והקלידו במקלדת או דרך אותיות המסך. כל מילה שתפתרו נכון מזכה ב־+1 נקודה!
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[14px] font-extrabold text-[#0f766e] bg-[#f0fdfa] border border-[#99f6e4] px-3.5 py-1.5 rounded-xl tabular-nums">
                נפתרו: {solvedWordKeys.length}/{board.words.length}
              </span>
              <button
                type="button"
                onClick={() => onOpenWorksheet('crossword')}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--line)] text-[var(--ink)] text-[13px] font-bold cursor-pointer hover:border-[#0f766e]"
              >
                🖨️ דף תשבץ להדפסה
              </button>
            </div>
          </div>

          {/* 3 Boards per Unit + Random New Puzzle */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { id: 0, label: '🧩 תשבץ 1' },
              { id: 1, label: '🧩 תשבץ 2' },
              { id: 2, label: '🧩 תשבץ 3' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  playTap();
                  setBoardPreset(b.id);
                }}
                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer border transition-colors ${
                  boardPreset === b.id
                    ? 'bg-[#0f766e] text-white border-[#0f766e]'
                    : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[#0f766e]'
                }`}
              >
                {b.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                playTap();
                setBoardPreset(3);
                setShuffleCounter((c) => c + 1);
              }}
              className="min-h-[38px] px-4 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer border bg-[#fffbeb] border-[#fde68a] text-[#92400e] hover:bg-[#fef3c7]"
            >
              🎲 ערבב תשבץ חדש
            </button>
          </div>
        </div>

        {/* Victory Banner */}
        {boardCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-gradient-to-l from-[#059669] to-[#0891b2] text-white p-5 flex flex-wrap items-center justify-between gap-3 shadow-md"
          >
            <div className="flex items-center gap-3">
              <span className="text-[40px] leading-none">🎉</span>
              <div>
                <b className="text-[20px] block">אלופים! פתרתם את כל התשבץ וקיבלתם חותמת!</b>
                <span className="text-[14px] text-emerald-100">
                  אפשר לעבור לתשבץ הבא של היחידה או להמשיך לחדר הבא למטה.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setBoardPreset((p) => (p + 1) % 3);
              }}
              className="min-h-[42px] px-5 py-2 rounded-2xl bg-white text-[#065f46] font-extrabold text-[14px] cursor-pointer hover:opacity-95"
            >
              🧩 נסו עוד תשבץ ביחידה
            </button>
          </motion.div>
        )}

        {/* Main 2-Column Crossword Stage: Grid + Clues */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-5 items-start">
          {/* Crossword Board + Active Clue Banner + On-screen Letter Rack */}
          <div className="bg-white border border-[var(--line)] rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
            {/* Active Clue Focus Strip */}
            {activeWord && (
              <div className="rounded-2xl bg-[#f0fdfa] border border-[#99f6e4] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="text-[12px] font-extrabold text-[#0f766e]">
                    {activeWord.num}. {activeWord.dir === 'across' ? 'מאוזן (ימין לשמאל ←)' : 'מאונך (מלמעלה למטה ↓)'} ·{' '}
                    {activeWord.answer.length} אותיות
                  </div>
                  <div className="text-[17px] font-bold text-[var(--ink)] flex flex-wrap items-center gap-2">
                    <span className="text-[22px]">{activeWord.word.e}</span>
                    <span className="ar text-[20px] text-[#0f766e]">{activeWord.word.ar}</span>
                    <span className="text-[13px] text-[var(--soft)] font-normal">
                      ({activeWord.word.pos})
                    </span>
                  </div>
                  <div className="text-[13px] text-[var(--soft)]">
                    {maskInSentence(activeWord.word.s, activeWord.word.he)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakText(activeWord.word.nq).catch(() => {})}
                    className="min-h-[38px] px-3 py-1 rounded-xl bg-[#0891b2] text-white text-[13px] font-bold cursor-pointer hover:opacity-95"
                  >
                    🔊 שמע
                  </button>
                  <button
                    type="button"
                    onClick={handleRevealLetter}
                    className="min-h-[38px] px-3 py-1 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-[#92400e] text-[13px] font-bold cursor-pointer hover:bg-[#fef3c7]"
                  >
                    💡 גלה אות
                  </button>
                  <button
                    type="button"
                    onClick={handleCheckBoard}
                    className="min-h-[38px] px-3 py-1 rounded-xl bg-[#6d28d9] text-white text-[13px] font-bold cursor-pointer hover:opacity-95"
                  >
                    ✔ בדוק
                  </button>
                </div>
              </div>
            )}

            {/* Hidden Keyboard Capture Input for seamless Hebrew desktop typing */}
            <input
              ref={hiddenInputRef}
              type="text"
              value=""
              aria-label="הקלדת אות בתשבץ"
              className="sr-only"
              onChange={(e) => {
                const val = e.target.value;
                if (val && activeCell) {
                  setLetterAt(activeCell.r, activeCell.c, val[val.length - 1]);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace') {
                  e.preventDefault();
                  handleBackspace();
                }
              }}
            />

            {/* Intersecting Grid (rendered LTR so column indices map deterministically to RTL Hebrew across words!) */}
            <div className="overflow-x-auto py-1 flex justify-center">
              <div
                dir="ltr"
                className="inline-grid gap-1.5 bg-[#0f172a] p-3 rounded-2xl border-2 border-slate-800 shadow-inner"
                style={{
                  gridTemplateColumns: `repeat(${board.cols}, minmax(38px, 48px))`,
                }}
              >
                {board.solution.map((rowArr, r) =>
                  rowArr.map((solCh, c) => {
                    const k = `${r},${c}`;
                    if (!solCh) {
                      return (
                        <div
                          key={k}
                          className="w-[38px] h-[38px] sm:w-[46px] sm:h-[46px] rounded-lg bg-slate-900/70"
                          aria-hidden="true"
                        />
                      );
                    }
                    const isSelected = activeCell?.r === r && activeCell?.c === c;
                    const isInActiveWord = activeCellSet.has(k);
                    const isSolved = solvedCellSet.has(k);
                    const check = checkedStatus[k];
                    const num = board.cellNumbers[k];
                    const val = entries[k] || '';

                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleCellClick(r, c)}
                        className={`relative w-[38px] h-[38px] sm:w-[46px] sm:h-[46px] rounded-xl font-extrabold text-[22px] sm:text-[24px] grid place-items-center cursor-pointer transition-all border-2 ${
                          isSelected
                            ? 'bg-amber-200 border-amber-500 text-slate-950 scale-105 z-10'
                            : isSolved || check === 'ok'
                              ? 'bg-[#d1fae5] border-[#10b981] text-[#065f46]'
                              : check === 'bad'
                                ? 'bg-[#fee2e2] border-[#ef4444] text-[#991b1b]'
                                : isInActiveWord
                                  ? 'bg-[#e0f2fe] border-[#0284c7] text-slate-900'
                                  : 'bg-white border-slate-300 text-slate-900 hover:border-cyan-400'
                        }`}
                      >
                        {num && (
                          <span className="absolute top-0.5 right-1 text-[10px] font-extrabold text-slate-500 leading-none tabular-nums">
                            {num}
                          </span>
                        )}
                        <span>{val}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Tactile On-Screen Letter Bank (Touch & Keyboard Friendly!) */}
            <div className="rounded-2xl bg-[var(--bg)] border border-[var(--line)] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span className="font-bold text-[var(--ink)]">
                  ⌨️ לחצו על אות להצבה (או הקלידו במקלדת):
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleBackspace}
                    className="min-h-[32px] px-2.5 py-0.5 rounded-lg bg-white border border-[var(--line)] text-[12px] font-bold text-[var(--ink)] cursor-pointer hover:border-rose-400"
                  >
                    ⌫ מחיקה
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFullKeyboard((v) => !v)}
                    className="min-h-[32px] px-2.5 py-0.5 rounded-lg bg-white border border-[var(--line)] text-[12px] font-bold text-[#6d28d9] cursor-pointer hover:border-[#6d28d9]"
                  >
                    {showFullKeyboard ? 'אותיות ממוקדות' : 'כל ה־א״ב'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-1.5" dir="rtl">
                {(showFullKeyboard ? HEBREW_KEYPAD : smartLetterRack).map((ch, idx) => (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    onClick={() => {
                      if (activeCell) setLetterAt(activeCell.r, activeCell.c, ch);
                    }}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border border-[#cbd5e1] text-[var(--ink)] font-extrabold text-[20px] grid place-items-center cursor-pointer shadow-2xs hover:border-[#0f766e] hover:bg-[#f0fdfa] active:scale-95 transition-transform"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Clues Panel (מאוזן & מאונך) */}
          <div className="bg-white border border-[var(--line)] rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="space-y-2">
              <h3 className="text-[16px] font-extrabold text-[#0f766e] m-0 flex items-center gap-2">
                <span>← מאוזן (ימין לשמאל)</span>
                <span className="ar text-[13px] font-normal text-[var(--soft)]">أفقي</span>
              </h3>
              <div className="space-y-1.5">
                {acrossWords.map(({ w, i }) => {
                  const isAct = i === activeWordIdx;
                  const done = solvedWordKeys.includes(`${w.num}-${w.dir}`);
                  return (
                    <button
                      key={`${w.num}-a`}
                      type="button"
                      onClick={() => handleSelectClue(i)}
                      className={`w-full rounded-2xl p-3 text-right border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        done
                          ? 'bg-[#ecfdf5] border-[#6ee7b7] text-[#065f46]'
                          : isAct
                            ? 'bg-[#f0fdfa] border-[#0f766e] text-[var(--ink)]'
                            : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink)] hover:border-[#0891b2]'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-bold text-[15px] flex items-center gap-1.5 flex-wrap">
                          <span className="tabular-nums text-[#0f766e]">{w.num}.</span>
                          <span>{w.word.e}</span>
                          <span className="ar text-[17px]">{w.word.ar}</span>
                          <span className="text-[12px] text-[var(--soft)] font-normal">
                            ({w.answer.length} אותיות)
                          </span>
                        </div>
                        <div className="text-[12px] text-[var(--soft)]">
                          {maskInSentence(w.word.s, w.word.he)}
                        </div>
                      </div>
                      <span className="text-[15px] shrink-0 font-bold">
                        {done ? '✓' : '←'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--line)]">
              <h3 className="text-[16px] font-extrabold text-[#6d28d9] m-0 flex items-center gap-2">
                <span>↓ מאונך (מלמעלה למטה)</span>
                <span className="ar text-[13px] font-normal text-[var(--soft)]">عمودي</span>
              </h3>
              <div className="space-y-1.5">
                {downWords.map(({ w, i }) => {
                  const isAct = i === activeWordIdx;
                  const done = solvedWordKeys.includes(`${w.num}-${w.dir}`);
                  return (
                    <button
                      key={`${w.num}-d`}
                      type="button"
                      onClick={() => handleSelectClue(i)}
                      className={`w-full rounded-2xl p-3 text-right border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        done
                          ? 'bg-[#ecfdf5] border-[#6ee7b7] text-[#065f46]'
                          : isAct
                            ? 'bg-[#f5f3ff] border-[#6d28d9] text-[var(--ink)]'
                            : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink)] hover:border-[#6d28d9]'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-bold text-[15px] flex items-center gap-1.5 flex-wrap">
                          <span className="tabular-nums text-[#6d28d9]">{w.num}.</span>
                          <span>{w.word.e}</span>
                          <span className="ar text-[17px]">{w.word.ar}</span>
                          <span className="text-[12px] text-[var(--soft)] font-normal">
                            ({w.answer.length} אותיות)
                          </span>
                        </div>
                        <div className="text-[12px] text-[var(--soft)]">
                          {maskInSentence(w.word.s, w.word.he)}
                        </div>
                      </div>
                      <span className="text-[15px] shrink-0 font-bold">
                        {done ? '✓' : '↓'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
