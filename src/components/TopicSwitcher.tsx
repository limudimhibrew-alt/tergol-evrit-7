import { useState } from 'react';
import { motion } from 'motion/react';
import { TOPICS_CATALOG } from '../data/topics';
import type { TopicId } from '../types';

interface TopicSwitcherProps {
  activeTopicId: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  compact?: boolean;
}

export function TopicSwitcher({ activeTopicId, onSelectTopic, compact = false }: TopicSwitcherProps) {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 bg-[var(--bg)] border border-[var(--line)] rounded-full p-1">
        {TOPICS_CATALOG.map((topic) => {
          const isActive = topic.id === activeTopicId;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTopic(topic.id)}
              aria-pressed={isActive}
              className={`min-h-[32px] px-3 py-1 rounded-full text-[12px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#6d28d9] text-white shadow-2xs'
                  : 'bg-transparent text-[var(--ink)] hover:bg-white'
              }`}
            >
              {topic.numberLabel}: {topic.shortTitle}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center items-start gap-8 sm:gap-12 pt-3">
      {TOPICS_CATALOG.map((topic) => {
        const isActive = topic.id === activeTopicId;
        const failed = !!imgErrors[topic.id];
        return (
          <motion.button
            key={topic.id}
            type="button"
            onClick={() => onSelectTopic(topic.id)}
            aria-pressed={isActive}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            className="group bg-transparent border-0 p-0 cursor-pointer flex flex-col items-center text-center focus-visible:outline-none"
          >
            <div className="relative">
              <div
                style={{
                  borderColor: isActive ? topic.ringColor : 'var(--line)',
                  boxShadow: isActive ? `0 0 0 6px ${topic.ringColor}28` : undefined,
                }}
                className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border-4 overflow-hidden bg-white transition-all shadow-md group-hover:shadow-xl flex items-center justify-center"
              >
                {failed ? (
                  <span className="text-6xl" aria-hidden="true">
                    {topic.id === 'topic-3-small-initiative'
                      ? '💡'
                      : topic.id === 'topic-2-neighborly-relations'
                        ? '🏘️'
                        : '🍲'}
                  </span>
                ) : (
                  <img
                    src={topic.imageUrl}
                    alt={topic.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, [topic.id]: true }))}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
              </div>
              {isActive && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  style={{ background: topic.accentColor }}
                  className="absolute bottom-2 right-4 w-10 h-10 rounded-full text-white border-[3px] border-white flex items-center justify-center text-base font-extrabold shadow-md"
                  aria-label="נושא פעיל"
                >
                  ✔
                </motion.span>
              )}
            </div>
            <div className="mt-3 max-w-[230px]">
              <div
                style={{ color: isActive ? topic.accentColor : 'var(--soft)' }}
                className="text-[13px] font-bold tracking-wide"
              >
                {topic.numberLabel} · {topic.level}
              </div>
              <div className="text-[20px] font-extrabold text-[var(--ink)] leading-snug mt-0.5">
                {topic.title}
              </div>
              <div className="ar text-[15px] text-[var(--soft)] mt-0.5">{topic.subtitleAr}</div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
