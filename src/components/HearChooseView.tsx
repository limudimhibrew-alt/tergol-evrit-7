import { useMemo, useState } from 'react';
import { filterWords, formatWordPron, getTopicConfig, shuffle, stampKey } from '../data/topics';
import type { SetFilterKey, TopicId } from '../types';
import { QuizEngine } from './QuizEngine';
import { SetFilter } from './SetFilter';

interface HearChooseViewProps {
  topicId: TopicId;
  activeSet: SetFilterKey;
  onChangeSet: (val: SetFilterKey) => void;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function HearChooseView({
  topicId,
  activeSet,
  onChangeSet,
  onStamp,
  onAddPoints,
  onOpenWorksheet,
}: HearChooseViewProps) {
  const [level, setLevel] = useState<1 | 2>(1);
  const [round, setRound] = useState(0);
  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);

  const questions = useMemo(
    () =>
      shuffle(filterWords(activeSet, topicId))
        .slice(0, 10)
        .map((word) => {
          const choices = [word, ...shuffle(cfg.words.filter((w) => w !== word)).slice(0, 3)];
          return {
            q: 'הקשיבו ובחרו',
            say: word.nq,
            pron: formatWordPron(word),
            o: choices.map((c) => (level === 1 ? `${c.e}  ${c.ar}` : `${c.e}  ${c.nq}`)),
            optionSay: choices.map((c) => c.nq),
            optionPron: choices.map((c) => formatWordPron(c)),
            a: 0,
          };
        }),
    [activeSet, level, round, topicId, cfg.words]
  );

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div>
            <h2 className="text-[clamp(26px,3.6vw,38px)] font-extrabold mb-1">👂 שמע ובחר</h2>
            <p className="text-[#6e5866] m-0">
              שומעים מילה ← בוחרים את התמונה ורואים את ההגייה בעברית.{' '}
              <span className="ar">اسمعوا الكلمة واختاروا الصورة الصحيحة</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenWorksheet('hear')}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
          >
            🖨️ דף עבודה
          </button>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <SetFilter value={activeSet} onChange={onChangeSet} topicId={topicId} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLevel(1)}
              aria-pressed={level === 1}
              className={`min-h-[42px] px-4 py-1.5 rounded-full border-2 text-[14px] font-bold cursor-pointer ${
                level === 1
                  ? 'bg-[#6d28d9] border-[#6d28d9] text-white'
                  : 'bg-white border-[#ecdcc8] text-[#2a1526]'
              }`}
            >
              רמה 1: תמונה + ערבית
            </button>
            <button
              type="button"
              onClick={() => setLevel(2)}
              aria-pressed={level === 2}
              className={`min-h-[42px] px-4 py-1.5 rounded-full border-2 text-[14px] font-bold cursor-pointer ${
                level === 2
                  ? 'bg-[#6d28d9] border-[#6d28d9] text-white'
                  : 'bg-white border-[#ecdcc8] text-[#2a1526]'
              }`}
            >
              רמה 2: קריאה בעברית
            </button>
          </div>
        </div>

        <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-4 sm:p-8 shadow-[0_8px_0_#ecdcc8]">
          <QuizEngine
            questions={questions}
            stampKey={stampKey(topicId, 'hear')}
            autoPlayFirst={true}
            onStamp={onStamp}
            onAddPoints={onAddPoints}
            onRestart={() => setRound((r) => r + 1)}
          />
        </div>
      </div>
    </section>
  );
}
