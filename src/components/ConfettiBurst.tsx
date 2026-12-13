import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

interface ConfettiBurstProps {
  active: boolean;
  onComplete?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  wobble: number;
  vWobble: number;
  shape: "rect" | "coin";
  alpha: number;
}

const COLORS = [
  "#f6c445",
  "#ffe187",
  "#2bb686",
  "#74d4b0",
  "#ffffff",
  "#e8573f",
];

export function ConfettiBurst({ active, onComplete }: ConfettiBurstProps) {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active || reducedMotion) {
      if (active && reducedMotion) {
        onComplete?.();
      }
      return;
    }

    setVisible(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = width < 640 ? 64 : 100;
    const particles: Particle[] = [];

    const spawn = (originX: number, originY: number, angleBase: number, spread: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const angle = angleBase + (Math.random() - 0.5) * spread;
        const speed = (width < 640 ? 7.5 : 10.5) + Math.random() * 8.5;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 6,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          wobble: Math.random() * Math.PI * 2,
          vWobble: 0.08 + Math.random() * 0.1,
          shape: Math.random() > 0.24 ? "rect" : "coin",
          alpha: 1,
        });
      }
    };

    // Twin side-top celebratory bursts + center crown burst
    const half = Math.floor(count * 0.38);
    spawn(width * 0.12, height * 0.28, -Math.PI / 3.2, 0.75, half);
    spawn(width * 0.88, height * 0.28, -Math.PI + Math.PI / 3.2, 0.75, half);
    spawn(width * 0.5, height * 0.16, -Math.PI / 2, 1.35, count - half * 2);

    const start = performance.now();
    const duration = 3100;
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      const globalFade =
        elapsed > 2100 ? Math.max(0, 1 - (elapsed - 2100) / (duration - 2100)) : 1;

      for (const p of particles) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.24; // gravity + gentle drag
        p.x += p.vx + Math.sin(p.wobble) * 0.75;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.wobble += p.vWobble;
        p.alpha = globalFade;

        if (p.y > height + 30 || p.alpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const tilt = Math.cos(p.wobble);
        ctx.scale(1, Math.max(0.25, Math.abs(tilt)));
        ctx.fillStyle = p.color;

        if (p.shape === "coin") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.65, -p.size * 0.35, p.size * 1.3, p.size * 0.7);
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        setVisible(false);
        onComplete?.();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [active, reducedMotion, onComplete]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-30 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
