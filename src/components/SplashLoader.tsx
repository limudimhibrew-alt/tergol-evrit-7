import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { LOGO_URL } from '../data/topics';

interface SplashLoaderProps {
  onDone: () => void;
}

const FLOATING_SPARKLES = [
  { icon: '✨', top: '16%', right: '18%', delay: 0.1 },
  { icon: '⭐', top: '22%', left: '20%', delay: 0.25 },
  { icon: '🎯', bottom: '22%', right: '22%', delay: 0.4 },
  { icon: '🌟', bottom: '20%', left: '18%', delay: 0.3 },
];

export function SplashLoader({ onDone }: SplashLoaderProps) {
  const [logoErr, setLogoErr] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(onDone, 2150);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      onClick={onDone}
      role="status"
      aria-label="טוען את מאגר תרגולים בעברית לכיתה ז׳"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#fffaf2] via-[#f7f2ff] to-[#eafcff] px-6 text-center cursor-pointer overflow-hidden"
    >
      {/* Soft ambient pastel blobs */}
      <div
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#ddd6fe]/45 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#bae6fd]/50 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Playful floating sparkles */}
      {FLOATING_SPARKLES.map((sp, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0.4, y: 12 }}
          animate={{
            opacity: [0, 1, 0.75, 1],
            scale: [0.5, 1.2, 0.95, 1.1],
            y: [12, -8, 4, -6],
          }}
          transition={{ duration: 1.8, delay: sp.delay, repeat: Infinity, repeatType: 'reverse' }}
          style={{
            top: sp.top,
            bottom: sp.bottom,
            left: sp.left,
            right: sp.right,
          }}
          className="absolute text-3xl sm:text-4xl select-none pointer-events-none"
          aria-hidden="true"
        >
          {sp.icon}
        </motion.span>
      ))}

      {/* Animated Logo Emblem */}
      <div className="relative flex items-center justify-center mb-6">
        {/* Spinning colourful halo ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border-4 border-dashed border-[#a78bfa]/70"
          aria-hidden="true"
        />
        {/* Pulsing warm aura */}
        <motion.div
          animate={{ scale: [0.95, 1.12, 0.98], opacity: [0.45, 0.8, 0.45] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-gradient-to-tr from-[#fde68a]/60 via-[#c4b5fd]/50 to-[#67e8f9]/60 blur-md"
          aria-hidden="true"
        />

        {/* Bouncing Logo */}
        <motion.div
          initial={{ scale: 0.35, rotate: -16, opacity: 0 }}
          animate={{
            scale: [0.35, 1.1, 0.97, 1],
            rotate: [-16, 6, -3, 0],
            opacity: 1,
          }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-white border-4 border-white shadow-[0_18px_45px_rgba(109,40,217,0.22)] flex items-center justify-center p-2 overflow-hidden"
        >
          {logoErr ? (
            <span className="text-5xl font-extrabold text-[#6d28d9]">ע</span>
          ) : (
            <img
              src={LOGO_URL}
              alt="סמל מאגר תרגולים בעברית לכיתה ז׳"
              referrerPolicy="no-referrer"
              onError={() => setLogoErr(true)}
              className="w-full h-full object-contain"
            />
          )}
        </motion.div>
      </div>

      {/* Animated Title & Subtitle */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="space-y-1.5 max-w-[440px]"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-[#e9e2f8] text-[13px] font-bold text-[#6d28d9] shadow-2xs">
          <span>✨ חוכמה, תבונה ודעת · כיתה ז׳</span>
        </div>
        <h1 className="text-[28px] sm:text-[34px] font-extrabold m-0 bg-gradient-to-l from-[#6d28d9] via-[#7c3aed] to-[#0891b2] bg-clip-text text-transparent">
          מאגר תרגולים בעברית
        </h1>
        <p className="text-[15px] text-[#5c5178] font-medium m-0">
          מכינים את החדרים, המשחקים והקולות…
        </p>
      </motion.div>

      {/* Smooth Playful Progress Bar */}
      <div className="mt-6 w-60 sm:w-72 h-3 rounded-full bg-white/90 border border-[#e9e2f8] p-0.5 shadow-inner overflow-hidden">
        <motion.div
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-to-l from-[#f59e0b] via-[#7c3aed] to-[#06b6d4]"
        />
      </div>

      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: 0.8 }}
        className="mt-3 text-[12px] text-[#5c5178]"
      >
        לחצו בכל מקום להמשך מיידי
      </motion.span>
    </motion.div>
  );
}
