'use client';

import { useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';

/* ─────────────────────────────────────────────
   Scene types mapped to URL patterns
───────────────────────────────────────────── */
type Scene =
  | 'home'
  | 'camp'
  | 'camel'
  | 'quad'
  | 'fourx4'
  | 'transfer'
  | 'experiences'
  | 'default';

function detectScene(pathname: string): Scene {
  if (/luxury-camp/.test(pathname)) return 'camp';
  if (/camel-trekking/.test(pathname)) return 'camel';
  if (/quad-atv/.test(pathname)) return 'quad';
  if (/4x4-tours/.test(pathname)) return 'fourx4';
  if (/transfers/.test(pathname)) return 'transfer';
  if (/experiences/.test(pathname)) return 'experiences';
  // home: e.g. /en  /fr  /ar  /es  (only locale segment)
  if (/^\/[a-z]{2}\/?$/.test(pathname)) return 'home';
  return 'default';
}

/* ─────────────────────────────────────────────
   Colour palettes per scene
───────────────────────────────────────────── */
const PALETTES: Record<Scene, { bg: string; particles: string[]; glow: string }> = {
  home: {
    bg: 'linear-gradient(160deg,#1a0f04 0%,#2c1a07 40%,#3d2410 100%)',
    particles: ['#e8c57a', '#d4a843', '#f0d89a', '#c8933a', '#fff4d6'],
    glow: 'rgba(220,160,40,0.18)',
  },
  camp: {
    bg: 'linear-gradient(160deg,#0d0905 0%,#1c1208 50%,#2a1c0e 100%)',
    particles: ['#f5dfa0', '#e8c57a', '#fdefc8', '#d4a843', '#fffbe8'],
    glow: 'rgba(240,200,100,0.14)',
  },
  camel: {
    bg: 'linear-gradient(160deg,#12080a 0%,#251508 45%,#331e0b 100%)',
    particles: ['#d4a870', '#c8904a', '#e8c090', '#b87840', '#f5d8a8'],
    glow: 'rgba(200,140,60,0.16)',
  },
  quad: {
    bg: 'linear-gradient(160deg,#080808 0%,#141008 50%,#201808 100%)',
    particles: ['#d4550a', '#e07020', '#f09040', '#b84010', '#ffa050'],
    glow: 'rgba(220,80,10,0.22)',
  },
  fourx4: {
    bg: 'linear-gradient(160deg,#060a08 0%,#0c1408 50%,#141e0c 100%)',
    particles: ['#7aba70', '#5aaa50', '#9ad090', '#4a9040', '#c0e8b0'],
    glow: 'rgba(90,170,80,0.18)',
  },
  transfer: {
    bg: 'linear-gradient(160deg,#040810 0%,#080e1e 50%,#0c1428 100%)',
    particles: ['#8ab4e8', '#6090d0', '#b0d0f8', '#4878c0', '#d0e8ff'],
    glow: 'rgba(80,140,230,0.18)',
  },
  experiences: {
    bg: 'linear-gradient(160deg,#120a02 0%,#241408 50%,#341e0e 100%)',
    particles: ['#e8b860', '#d09030', '#f0d080', '#c07820', '#fff0a0'],
    glow: 'rgba(220,160,50,0.16)',
  },
  default: {
    bg: 'linear-gradient(160deg,#120d08 0%,#1e1610 50%,#2a1e14 100%)',
    particles: ['#d4b080', '#c09060', '#e8c8a0', '#b07848', '#f0dcb8'],
    glow: 'rgba(190,140,70,0.14)',
  },
};

/* ─────────────────────────────────────────────
   Particle definitions per scene
───────────────────────────────────────────── */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  life: number;
  maxLife: number;
  type: 'sand' | 'star' | 'dust' | 'spark' | 'track';
  angle?: number;
  spin?: number;
}

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function pickColor(colors: string[]) {
  return colors[Math.floor(Math.random() * colors.length)];
}

/* ─────────────────────────────────────────────
   Main canvas renderer
───────────────────────────────────────────── */
function useDesertCanvas(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  scene: Scene,
) {
  const animRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const timeRef = useRef(0);

  const palette = PALETTES[scene];

  const spawnParticle = useCallback(
    (w: number, h: number): Particle => {
      const colors = palette.particles;

      // scene-specific spawn logic
      if (scene === 'quad' || scene === 'fourx4') {
        // fast dust bursts from bottom
        return {
          x: randomBetween(0, w),
          y: h + 10,
          vx: randomBetween(-1.5, 1.5),
          vy: randomBetween(-3.5, -1.2),
          size: randomBetween(2, 7),
          opacity: randomBetween(0.4, 0.85),
          color: pickColor(colors),
          life: 0,
          maxLife: randomBetween(90, 180),
          type: 'dust',
          spin: randomBetween(-0.05, 0.05),
          angle: 0,
        };
      }

      if (scene === 'transfer') {
        // stars floating in
        return {
          x: randomBetween(0, w),
          y: randomBetween(0, h * 0.7),
          vx: randomBetween(-0.15, 0.15),
          vy: randomBetween(-0.08, -0.04),
          size: randomBetween(0.8, 3.5),
          opacity: randomBetween(0.3, 1),
          color: pickColor(colors),
          life: 0,
          maxLife: randomBetween(200, 400),
          type: 'star',
        };
      }

      if (scene === 'camel') {
        // slow sand wave from right
        return {
          x: randomBetween(w * 0.5, w + 20),
          y: randomBetween(h * 0.3, h),
          vx: randomBetween(-0.8, -0.2),
          vy: randomBetween(-0.3, 0.15),
          size: randomBetween(4, 14),
          opacity: randomBetween(0.15, 0.55),
          color: pickColor(colors),
          life: 0,
          maxLife: randomBetween(200, 360),
          type: 'sand',
        };
      }

      // default / home / camp / experiences — drifting sand grains
      return {
        x: randomBetween(-20, w + 20),
        y: randomBetween(h * 0.2, h + 20),
        vx: randomBetween(0.1, 0.55),
        vy: randomBetween(-0.4, 0.1),
        size: randomBetween(1, 6),
        opacity: randomBetween(0.1, 0.6),
        color: pickColor(colors),
        life: 0,
        maxLife: randomBetween(180, 340),
        type: 'sand',
      };
    },
    [scene, palette.particles],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    // Initial particle count
    const targetCount = scene === 'transfer' ? 180 : scene === 'quad' ? 80 : 120;
    particlesRef.current = Array.from({ length: targetCount }, () =>
      spawnParticle(w, h),
    );
    // Spread initial life so they don't all appear at once
    particlesRef.current.forEach((p) => {
      p.life = Math.random() * p.maxLife;
    });

    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    window.addEventListener('resize', onResize, { passive: true });

    /* ── draw loop ── */
    const draw = () => {
      timeRef.current++;
      ctx.clearRect(0, 0, w, h);

      // Subtle radial glow overlay
      const grd = ctx.createRadialGradient(
        w * 0.5, h * 0.7, 0,
        w * 0.5, h * 0.7, w * 0.8,
      );
      grd.addColorStop(0, palette.glow);
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);

      // Sand dune waves for sand-type scenes
      if (['home', 'camp', 'camel', 'experiences', 'default'].includes(scene)) {
        drawDuneWaves(ctx, w, h, timeRef.current, palette.particles);
      }

      // Draw & update particles
      particlesRef.current.forEach((p, i) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        if (p.angle !== undefined && p.spin !== undefined) p.angle += p.spin;

        const progress = p.life / p.maxLife;
        const alpha =
          progress < 0.15
            ? (progress / 0.15) * p.opacity
            : progress > 0.75
            ? ((1 - progress) / 0.25) * p.opacity
            : p.opacity;

        if (p.type === 'star') {
          drawStar(ctx, p, alpha, timeRef.current);
        } else if (p.type === 'dust') {
          drawDust(ctx, p, alpha);
        } else {
          drawSandGrain(ctx, p, alpha);
        }

        // Respawn when expired or out of bounds
        if (
          p.life >= p.maxLife ||
          p.x < -40 ||
          p.x > w + 40 ||
          p.y < -40 ||
          p.y > h + 40
        ) {
          particlesRef.current[i] = spawnParticle(w, h);
        }
      });

      // Extra: spark streaks for quad/4x4
      if (scene === 'quad' || scene === 'fourx4') {
        drawSpeedLines(ctx, w, h, timeRef.current, palette.particles);
      }

      // Extra: constellation for transfer
      if (scene === 'transfer') {
        drawConstellations(ctx, particlesRef.current, w, h);
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', onResize);
    };
  }, [scene, spawnParticle, palette.glow, palette.particles]);
}

/* ─────────────────────────────────────────────
   Drawing helpers
───────────────────────────────────────────── */
function drawSandGrain(ctx: CanvasRenderingContext2D, p: Particle, alpha: number) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, p.size, p.size * 0.55, Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDust(ctx: CanvasRenderingContext2D, p: Particle, alpha: number) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.7));
  const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
  grd.addColorStop(0, p.color);
  grd.addColorStop(1, 'transparent');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  alpha: number,
  time: number,
) {
  const twinkle = 0.5 + 0.5 * Math.sin(time * 0.04 + p.x * 0.1);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha * twinkle));
  ctx.fillStyle = p.color;
  ctx.shadowColor = p.color;
  ctx.shadowBlur = p.size * 3;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDuneWaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  colors: string[],
) {
  const layers = [
    { yBase: 0.82, amplitude: 18, speed: 0.0008, opacity: 0.07, color: colors[0] ?? '#e8c57a' },
    { yBase: 0.87, amplitude: 12, speed: 0.0012, opacity: 0.09, color: colors[1] ?? '#d4a843' },
    { yBase: 0.92, amplitude: 8,  speed: 0.0018, opacity: 0.12, color: colors[2] ?? '#f0d89a' },
  ];

  layers.forEach(({ yBase, amplitude, speed, opacity, color }) => {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const y =
        h * yBase +
        Math.sin(x * 0.006 + time * speed * 1000) * amplitude +
        Math.sin(x * 0.003 + time * speed * 700 + 1.2) * amplitude * 0.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}

function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  colors: string[],
) {
  const count = 6;
  for (let i = 0; i < count; i++) {
    const seed = (i * 137.5 + time * 0.3) % w;
    const y = h * (0.6 + (i / count) * 0.3);
    const len = 60 + (i % 3) * 40;
    const opacity = 0.08 + (i % 2) * 0.05;
    ctx.save();
    ctx.globalAlpha = opacity;
    const grd = ctx.createLinearGradient(seed - len, y, seed, y);
    grd.addColorStop(0, 'transparent');
    grd.addColorStop(1, colors[i % colors.length] ?? '#e07020');
    ctx.strokeStyle = grd;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(seed - len, y);
    ctx.lineTo(seed, y);
    ctx.stroke();
    ctx.restore();
  }
}

function drawConstellations(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  w: number,
  h: number,
) {
  const stars = particles.filter((p) => p.type === 'star').slice(0, 40);
  const maxDist = Math.min(w, h) * 0.15;
  ctx.save();
  ctx.strokeStyle = 'rgba(160,200,255,0.07)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < stars.length; i++) {
    for (let j = i + 1; j < stars.length; j++) {
      const dx = stars[i].x - stars[j].x;
      const dy = stars[i].y - stars[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < maxDist) {
        ctx.globalAlpha = (1 - dist / maxDist) * 0.35;
        ctx.beginPath();
        ctx.moveTo(stars[i].x, stars[i].y);
        ctx.lineTo(stars[j].x, stars[j].y);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/* ─────────────────────────────────────────────
   Transition overlay (scene change flash)
───────────────────────────────────────────── */
function useSceneTransition(scene: Scene) {
  const prevScene = useRef<Scene>(scene);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prevScene.current === scene) return;
    prevScene.current = scene;
    const el = overlayRef.current;
    if (!el) return;
    el.style.opacity = '1';
    const t = setTimeout(() => {
      el.style.opacity = '0';
    }, 60);
    return () => clearTimeout(t);
  }, [scene]);

  return overlayRef;
}

/* ─────────────────────────────────────────────
   Public component
───────────────────────────────────────────── */
export function DynamicBackground() {
  const pathname = usePathname();
  const scene = detectScene(pathname);
  const palette = PALETTES[scene];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useSceneTransition(scene);

  useDesertCanvas(canvasRef, scene);

  return (
    <>
      {/* Fixed background gradient */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          background: palette.bg,
          transition: 'background 1.4s cubic-bezier(0.4,0,0.2,1)',
          pointerEvents: 'none',
        }}
      />

      {/* Canvas particle layer */}
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          mixBlendMode: 'screen',
          opacity: 0.85,
        }}
      />

      {/* Scene-change flash overlay */}
      <div
        ref={overlayRef}
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 2,
          background: palette.glow,
          opacity: 0,
          pointerEvents: 'none',
          transition: 'opacity 1.2s ease',
        }}
      />
    </>
  );
}
