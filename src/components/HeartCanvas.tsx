import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type HeartCanvasHandle = {
  burst: (x: number, y: number, count?: number) => void;
  shower: () => void;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  alpha: number;
  decay: number;
  kind: "heart" | "dot";
};

const PALETTE = [
  "#e11d48",
  "#f43f5e",
  "#fb7185",
  "#fda4af",
  "#be123c",
  "#0b0b0b",
];

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.45, -s * 1.15, s * 0.65, 0, s * 1.35);
  ctx.bezierCurveTo(s * 1.15, s * 0.65, s, -s * 0.45, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const HeartCanvas = forwardRef<HeartCanvasHandle>(function HeartCanvas(
  _props,
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    const tick = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        rafRef.current = null;
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > window.innerHeight + 60 || p.y < -80) {
          list.splice(i, 1);
          continue;
        }

        if (p.kind === "heart") {
          drawHeart(ctx, p.x, p.y, p.size, p.rotation, p.color, p.alpha);
        } else {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useImperativeHandle(ref, () => ({
    burst(x: number, y: number, count = 24) {
      const list = particlesRef.current;
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
        const speed = 2.6 + Math.random() * 5.6;
        list.push({
          x: x + (Math.random() - 0.5) * 24,
          y: y + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          gravity: 0.065 + Math.random() * 0.035,
          drag: 0.986,
          size: 8 + Math.random() * 11,
          rotation: (Math.random() - 0.5) * 0.6,
          vr: (Math.random() - 0.5) * 0.05,
          color: PALETTE[Math.floor(Math.random() * (PALETTE.length - 1))],
          alpha: 0.96,
          decay: 0.0075 + Math.random() * 0.0055,
          kind: Math.random() < 0.78 ? "heart" : "dot",
        });
      }
      ensureLoop();
    },
    shower() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const origins = [
        [w * 0.22, h * 0.62],
        [w * 0.5, h * 0.52],
        [w * 0.78, h * 0.62],
      ];
      origins.forEach(([ox, oy], idx) => {
        window.setTimeout(() => {
          const list = particlesRef.current;
          for (let i = 0; i < 24; i += 1) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
            const speed = 3.2 + Math.random() * 6.2;
            list.push({
              x: ox + (Math.random() - 0.5) * 40,
              y: oy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 1.6,
              gravity: 0.06 + Math.random() * 0.03,
              drag: 0.988,
              size: 9 + Math.random() * 12,
              rotation: (Math.random() - 0.5) * 0.5,
              vr: (Math.random() - 0.5) * 0.04,
              color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
              alpha: 0.98,
              decay: 0.0065 + Math.random() * 0.0045,
              kind: Math.random() < 0.8 ? "heart" : "dot",
            });
          }
          ensureLoop();
        }, idx * 170);
      });
    },
  }));

  return <canvas ref={canvasRef} className="heart-canvas" aria-hidden="true" />;
});
