import React, { useEffect, useRef } from 'react';

const CONFETTI_COLORS = [
  '#fe2c55',
  '#25f4ee',
  '#f5b700',
  '#24c65f',
  '#8b5cf6',
  '#ff7a00',
  '#3b82f6',
  '#ec4899',
];

interface ConfettiCanvasProps {
  active: boolean;
  durationMs?: number;
  density?: number;
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({
  active,
  durationMs = 4500,
  density = 75,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles = Array.from({ length: density }, () => {
      const isRect = Math.random() > 0.35;
      return {
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.6,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 1.8 + Math.random() * 2.6,
        width: isRect ? 5 + Math.random() * 5 : 4 + Math.random() * 3,
        height: isRect ? 9 + Math.random() * 7 : 4 + Math.random() * 3,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.04 + Math.random() * 0.06,
        opacity: 0.92,
      };
    });

    const startTime = performance.now();
    let frameId = 0;

    const render = (now: number) => {
      const elapsed = now - startTime;
      const fadeProgress = Math.max(0, (elapsed - (durationMs - 1100)) / 1100);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.wobble += p.wobbleSpeed;
        p.x += p.vx + Math.sin(p.wobble) * 0.7;
        p.y += p.vy;
        p.rotation += p.vRot;
        const alpha = Math.max(0, p.opacity * (1 - fadeProgress));
        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(Math.cos(p.wobble * 0.9), 1);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        ctx.restore();
      }

      if (elapsed < durationMs) {
        frameId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    frameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameId);
  }, [active, durationMs, density]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed sm:absolute inset-0 w-full h-full z-30"
      aria-hidden="true"
    />
  );
};
