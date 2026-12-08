import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { subscribeReactions, type ReactionEvent } from '../lib/reactions';
import { VISUAL_ASSETS } from '../lib/visualAssets';

const BURST_STARS = [
  { x: -78, y: -56, rot: -25, icon: '⭐', delay: 0 },
  { x: 76, y: -62, rot: 22, icon: '✨', delay: 0.04 },
  { x: -94, y: 12, rot: -40, icon: '🎉', delay: 0.06 },
  { x: 96, y: 8, rot: 35, icon: '🌟', delay: 0.05 },
  { x: -45, y: -88, rot: -15, icon: '💫', delay: 0.08 },
  { x: 52, y: -86, rot: 18, icon: '🔥', delay: 0.09 },
];

export function CorrectReactionOverlay() {
  const [active, setActive] = useState<ReactionEvent | null>(null);

  useEffect(() => {
    let timer = 0;
    const unsub = subscribeReactions((ev) => {
      window.clearTimeout(timer);
      setActive(ev);
      timer = window.setTimeout(() => {
        setActive((prev) => (prev && prev.id === ev.id ? null : prev));
      }, ev.variant === 'rocket' ? 1850 : 1550);
    });
    return () => {
      window.clearTimeout(timer);
      unsub();
    };
  }, []);

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-50 pointer-events-none px-3 w-full max-w-[370px] sm:w-auto"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {active && (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 36, scale: 0.72, rotate: -4 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: -24, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="relative"
          >
            {/* Playful flying sparkle burst */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {BURST_STARS.map((star, idx) => (
                <motion.span
                  key={`${active.id}-${idx}`}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                  animate={{
                    opacity: [1, 1, 0],
                    x: star.x,
                    y: star.y,
                    scale: [0.5, 1.25, 0.8],
                    rotate: star.rot,
                  }}
                  transition={{ duration: 0.85, delay: star.delay, ease: 'easeOut' }}
                  className="absolute text-xl select-none"
                  aria-hidden="true"
                >
                  {star.icon}
                </motion.span>
              ))}
            </div>

            <div
              className="relative flex items-center gap-3 rounded-3xl bg-white/95 backdrop-blur-md border-2 px-3.5 py-2.5 shadow-[0_18px_40px_rgba(91,33,182,0.24)] overflow-hidden"
              style={{ borderColor: active.accent }}
            >
              {/* Soft celebratory shimmer strip */}
              <div
                className="absolute inset-y-0 right-0 w-2"
                style={{ backgroundColor: active.accent }}
                aria-hidden="true"
              />

              {/* Bouncing playful mascot sticker */}
              <motion.div
                initial={{ scale: 0.65, rotate: -14 }}
                animate={{ scale: [0.7, 1.14, 1], rotate: [-12, 8, 0] }}
                transition={{ duration: 0.45 }}
                className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 border-[#fde68a] bg-[#fffbeb] shadow-sm"
              >
                <img
                  src={
                    active.variant === 'rocket'
                      ? VISUAL_ASSETS.mascotRocket
                      : VISUAL_ASSETS.mascotCheer
                  }
                  alt={
                    active.variant === 'rocket'
                      ? 'ינשוף על טיל חוגג רצף תשובות נכונות'
                      : 'שועל שמח מריע לתשובה נכונה'
                  }
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </motion.div>

              <div className="min-w-0 flex-1 pl-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-black text-white shadow-2xs"
                    style={{ backgroundColor: active.accent }}
                  >
                    +{active.pts} נק׳ ⭐
                  </span>
                  {active.streak >= 2 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black bg-[#fef3c7] text-[#b45309] border border-[#fcd34d]">
                      🔥 רצף ×{active.streak}
                    </span>
                  )}
                </div>
                <div className="text-[16px] font-black text-[#1f1335] leading-tight">
                  {active.emoji} {active.he}
                </div>
                <div className="ar text-[13px] font-bold text-[#64748b] leading-snug">
                  {active.ar}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
