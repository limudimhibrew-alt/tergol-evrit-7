import { getTopicConfig } from '../data/topics';
import type { SetFilterKey, TopicId } from '../types';

const SET_KEYS: SetFilterKey[] = ['A', 'B', 'C', 'D', 'all'];

interface SetFilterProps {
  value: SetFilterKey;
  onChange: (value: SetFilterKey) => void;
  topicId?: TopicId;
}

export function SetFilter({
  value,
  onChange,
  topicId = 'topic-1-traditional-food',
}: SetFilterProps) {
  const { sets, setsAr } = getTopicConfig(topicId);

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="בחירת קבוצת מילים">
      {SET_KEYS.map((key) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={active}
            className={`min-h-[42px] px-4 py-1.5 rounded-full border-2 text-[15px] transition-colors cursor-pointer ${
              active
                ? 'bg-[#f2a541] border-[#f2a541] text-[#2a1526] font-bold'
                : 'bg-white border-[#ecdcc8] text-[#2a1526] hover:border-[#f2a541]'
            }`}
          >
            <span>{sets[key]}</span>{' '}
            <span className="ar text-[13px] opacity-80">{setsAr[key]}</span>
          </button>
        );
      })}
    </div>
  );
}
