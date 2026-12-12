import { useEffect, useRef } from 'react';

interface SparkleCelebrationProps {
  active: boolean;
  onComplete?: () => void;
}

interface ShimmerParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vRot: number;
}

const SCRAPBOOK_SPARKLE_PALETTE = [
  '#7C1D1D', // Deep crimson ink
  '#E49AA4', // Soft ribbon pink
  '#FAF6F0', // Scrapbook cream
  '#D4AF37', // Candle glow accent
];

export function SparkleCelebration({ active, onComplete }: SparkleCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onComplete?.();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    const particles: ShimmerParticle[] = [];
    const count = 28;
    const originX = width / 2;
    const originY = height * 0.44;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 3.6;
      particles.push({
        x: originX + (Math.random() - 0.5) * 32,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 2.2 + Math.random() * 2.8,
        color: SCRAPBOOK_SPARKLE_PALETTE[i % SCRAPBOOK_SPARKLE_PALETTE.length],
        alpha: 0.85,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08,
      });
    }

    let rafId = 0;
    const startTime = performance.now();
    const durationMs = 1900;

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        p.alpha = Math.max(0, 0.85 * (1 - elapsed / durationMs));

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.75);
        ctx.lineTo(p.size * 0.45, 0);
        ctx.lineTo(0, p.size * 0.75);
        ctx.lineTo(-p.size * 0.45, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      if (elapsed < durationMs) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        onComplete?.();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
