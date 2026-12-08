import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { CelebrationState } from '../types';
import { VISUAL_ASSETS } from '../lib/visualAssets';

interface CelebrationToastProps {
  celebration: CelebrationState | null;
  onDismiss: () => void;
}

const CONFETTI_COLORS = ['#6d28d9', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
  shape: 'rect' | 'ribbon' | 'circle';
  alpha: number;
}

export function CelebrationToast({ celebration, onDismiss }: CelebrationToastProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!celebration) return;
    const dismissTimer = window.setTimeout(onDismiss, 4200);

    const canvas = canvasRef.current;
    if (!canvas) return () => window.clearTimeout(dismissTimer);
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => window.clearTimeout(dismissTimer);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return () => window.clearTimeout(dismissTimer);

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Particle[] = [];
    const shapes: Array<'rect' | 'ribbon' | 'circle'> = ['rect', 'ribbon', 'circle'];
    const spawnBurst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 8;
        particles.push({
          x: cx + (Math.random() - 0.5) * 36,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          size: 5 + Math.random() * 6,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          shape: shapes[i % shapes.length],
          alpha: 1,
        });
      }
    };

    spawnBurst(canvas.width * 0.3, canvas.height * 0.22, 42);
    spawnBurst(canvas.width * 0.7, canvas.height * 0.22, 42);

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.alpha -= 0.011;
        if (p.alpha <= 0) continue;
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size, -p.size * 0.25, p.size * 2, p.size * 0.5);
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
        }
        ctx.restore();
      }
      if (alive) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(dismissTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [celebration, onDismiss]);

  return (
    <AnimatePresence>
      {celebration && (
        <div
          key={celebration.id}
          className="fixed inset-0 z-50 pointer-events-none flex items-start justify-center pt-6 px-4"
        >
          <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" aria-hidden="true" />
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.86 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="pointer-events-auto relative z-10 max-w-[520px] w-full rounded-3xl bg-white/95 backdrop-blur-md border-2 border-[#6d28d9] shadow-[0_18px_40px_rgba(91,33,182,0.22)] px-5 py-3.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <motion.div
                initial={{ rotate: -14, scale: 0.7 }}
                animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 border-2 border-[#fcd34d] bg-[#fffbeb] shadow-sm"
              >
                <img
                  src={VISUAL_ASSETS.mascotRocket}
                  alt="ינשוף חוגג השגת חותמת חדשה"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <div className="min-w-0">
                <div className="text-[16px] font-extrabold text-[#23143d] leading-snug">
                  🎉 כל הכבוד! השגת חותמת חדשה בדרכון!
                </div>
                <div className="text-[14px] font-bold text-[#0891b2] truncate">
                  🛂 {celebration.stampLabel} · חותמת נוספה לדרכון 🏅
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="סגירת הודעת החגיגה"
              className="w-8 h-8 rounded-full bg-[#f5f3ff] border border-[#ddd6fe] text-[#5b21b6] font-bold text-sm cursor-pointer shrink-0 hover:bg-[#ede9fe]"
            >
              ✕
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
