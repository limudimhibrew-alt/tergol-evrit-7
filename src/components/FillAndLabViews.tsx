import { useMemo, useState } from 'react';
import { enrichQuizPron, getTopicConfig, shuffle, stampKey } from '../data/topics';
import type { TopicId } from '../types';
import { QuizEngine } from './QuizEngine';

interface StationQuizProps {
  topicId: TopicId;
  onStamp: (key: string) => void;
  onAddPoints: (pts: number) => void;
  onOpenWorksheet: (kind: string) => void;
}

export function FillView({ topicId, onStamp, onAddPoints, onOpenWorksheet }: StationQuizProps) {
  const [round, setRound] = useState(0);
  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const questions = useMemo(
    () => enrichQuizPron(shuffle(cfg.fillQuestions).slice(0, 10)),
    [cfg.fillQuestions, round]
  );

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div>
            <h2 className="text-[clamp(26px,3.6vw,38px)] font-extrabold mb-1">
              ✍️ משלימים את הטקסט
            </h2>
            <p className="text-[#6e5866] m-0">
              {cfg.fillSubtitle} <span className="ar">أكملوا الجملة من النصّ</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenWorksheet('fill')}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
          >
            🖨️ דף עבודה
          </button>
        </div>

        <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-4 sm:p-8 shadow-[0_8px_0_#ecdcc8]">
          <QuizEngine
            questions={questions}
            stampKey={stampKey(topicId, 'fill')}
            onStamp={onStamp}
            onAddPoints={onAddPoints}
            onRestart={() => setRound((r) => r + 1)}
          />
        </div>
      </div>
    </section>
  );
}

export function LabView({ topicId, onStamp, onAddPoints, onOpenWorksheet }: StationQuizProps) {
  const [round, setRound] = useState(0);
  const cfg = useMemo(() => getTopicConfig(topicId), [topicId]);
  const questions = useMemo(
    () => enrichQuizPron(shuffle(cfg.labQuestions).slice(0, 12)),
    [cfg.labQuestions, round]
  );

  return (
    <section className="py-7 px-4">
      <div className="max-w-[1180px] mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div>
            <h2 className="text-[clamp(26px,3.6vw,38px)] font-extrabold mb-1">🧪 מעבדת הלשון</h2>
            <p className="text-[#6e5866] m-0">
              {cfg.labSubtitle} <span className="ar">مختبر اللغة</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenWorksheet('lab')}
            className="min-h-[44px] px-4 py-2 rounded-[14px] bg-white border-2 border-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
          >
            🖨️ דף עבודה
          </button>
        </div>

        <div className="bg-white border-2 border-[#ecdcc8] rounded-[22px] p-4 sm:p-8 shadow-[0_8px_0_#ecdcc8]">
          <QuizEngine
            questions={questions}
            stampKey={stampKey(topicId, 'lab')}
            onStamp={onStamp}
            onAddPoints={onAddPoints}
            onRestart={() => setRound((r) => r + 1)}
          />
        </div>
      </div>
    </section>
  );
}
