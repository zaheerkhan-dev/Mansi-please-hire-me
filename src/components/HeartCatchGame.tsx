import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { GAME_COMPLIMENTS, MANSI_PROFILE } from "../data/mansi-content";

type HeartCatchGameProps = {
  onBurst: (x: number, y: number, count?: number) => void;
  onShower: () => void;
  onHire: () => void;
  onClose: () => void;
};

type GameItem = {
  id: number;
  kind: "heart" | "ghost";
  x: number; // percentage 10..86
  y: number; // percentage 0..100
  speed: number; // pct per second
  swayPhase: number;
  swayAmp: number;
  label: string;
};

const TARGET_SCORE = 10;
const GHOST_LABELS = [
  "we'll get back to you",
  "on hold",
  "resume on file",
];

export function HeartCatchGame({
  onBurst,
  onShower,
  onHire,
  onClose,
}: HeartCatchGameProps) {
  const [score, setScore] = useState(0);
  const [ghostHits, setGhostHits] = useState(0);
  const [won, setWon] = useState(false);
  const [statusLine, setStatusLine] = useState(
    "Tap 10 floating hearts. Dodge the ghosting emails.",
  );
  const [items, setItems] = useState<GameItem[]>([]);

  const nextIdRef = useRef(1);
  const lastFrameRef = useRef<number | null>(null);
  const spawnAccumRef = useRef(0);
  const scoreRef = useRef(0);

  const resetGame = useCallback(() => {
    scoreRef.current = 0;
    setScore(0);
    setGhostHits(0);
    setWon(false);
    setItems([]);
    setStatusLine("Tap 10 floating hearts. Dodge the ghosting emails.");
    spawnAccumRef.current = 0;
    lastFrameRef.current = null;
  }, []);

  useEffect(() => {
    if (won) return;

    let rafId = 0;

    const spawnOne = (): GameItem => {
      const id = nextIdRef.current++;
      const isGhost = Math.random() < 0.28;
      return {
        id,
        kind: isGhost ? "ghost" : "heart",
        x: isGhost ? 16 + Math.random() * 60 : 10 + Math.random() * 78,
        y: 106,
        speed: isGhost ? 17 + Math.random() * 8 : 19 + Math.random() * 11,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: isGhost ? 1.5 : 3.2,
        label: isGhost
          ? GHOST_LABELS[id % GHOST_LABELS.length]
          : "heart",
      };
    };

    // Seed 3 initial hearts immediately so the board feels alive on open
    setItems([
      { ...spawnOne(), kind: "heart", y: 78, x: 24 },
      { ...spawnOne(), kind: "heart", y: 58, x: 64 },
      { ...spawnOne(), kind: "heart", y: 92, x: 46 },
    ]);

    const step = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.06);
      lastFrameRef.current = now;
      spawnAccumRef.current += dt;

      const shouldSpawn = spawnAccumRef.current >= 0.72;
      if (shouldSpawn) {
        spawnAccumRef.current = 0;
      }

      setItems((prev) => {
        const moved = prev
          .map((item) => ({
            ...item,
            y: item.y - item.speed * dt,
            swayPhase: item.swayPhase + dt * 2.4,
          }))
          .filter((item) => item.y > -14);

        if (shouldSpawn && moved.length < 9) {
          moved.push(spawnOne());
        }
        return moved;
      });

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [won]);

  const handleItemTap = (
    item: GameItem,
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    const x = event.clientX;
    const y = event.clientY;

    setItems((prev) => prev.filter((entry) => entry.id !== item.id));

    if (item.kind === "ghost") {
      setGhostHits((prev) => prev + 1);
      setStatusLine('Oops, caught a "we\'ll get back to you" email. Dodge those.');
      return;
    }

    onBurst(x, y, 16);
    const nextScore = scoreRef.current + 1;
    scoreRef.current = nextScore;
    setScore(nextScore);

    if (nextScore >= TARGET_SCORE) {
      setWon(true);
      setStatusLine("10/10. Technical round officially passed.");
      onShower();
    } else {
      const note = GAME_COMPLIMENTS[(nextScore - 1) % GAME_COMPLIMENTS.length];
      setStatusLine(`${nextScore}/${TARGET_SCORE} · ${note}`);
    }
  };

  return (
    <motion.section
      className="writer game-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Catch hearts mini-game"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="writer-head">
        <span className="logo">
          play<span className="logo-dot">.</span>
        </span>
        <div className="accepted-head-actions">
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={resetGame}
          >
            <RotateCcw size={13} strokeWidth={1.7} aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={onClose}
          >
            Close
            <X size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="game-body">
        <div className="game-top">
          <div>
            <div className="eyebrow">PLAYABLE ROUND · FOR {MANSI_PROFILE.firstName.toUpperCase()}</div>
            <h2 className="game-title">Catch 10 hearts.</h2>
          </div>

          <div className="game-score-pill" aria-live="polite">
            <Heart size={13} fill="currentColor" className="rose-text" aria-hidden="true" />
            <span>
              {score} / {TARGET_SCORE}
            </span>
          </div>
        </div>

        <p className="game-status" aria-live="polite">
          {statusLine}
        </p>

        <div className="game-arena">
          <div className="game-arena-grid" aria-hidden="true" />

          {!won &&
            items.map((item) => {
              const offsetX = Math.sin(item.swayPhase) * item.swayAmp;
              const leftPct = Math.min(86, Math.max(8, item.x + offsetX));

              return (
                <button
                  key={item.id}
                  type="button"
                  className={
                    item.kind === "heart"
                      ? "game-target game-target--heart"
                      : "game-target game-target--ghost"
                  }
                  style={{
                    left: `${leftPct}%`,
                    top: `${item.y}%`,
                  }}
                  onPointerDown={(event) => handleItemTap(item, event)}
                >
                  {item.kind === "heart" ? (
                    <Heart size={20} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <span>{item.label}</span>
                  )}
                </button>
              );
            })}

          <AnimatePresence>
            {won && (
              <motion.div
                className="game-win-card"
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 360, damping: 26 }}
              >
                <div className="eyebrow">ROUND COMPLETE</div>
                <h3 className="game-win-title">
                  10/10, {MANSI_PROFILE.firstName}.
                </h3>
                <p className="game-win-copy">
                  {ghostHits === 0
                    ? "Zero ghosting emails clicked. Easily the cleanest HR record on LinkedIn. You officially owe Zaheer a coffee."
                    : `Caught all 10 hearts (and only clicked ${ghostHits} ghosting ${ghostHits === 1 ? "email" : "emails"}). Coffee is officially on the schedule.`}
                </p>
                <div className="game-win-actions">
                  <button
                    type="button"
                    className="btn btn--rose btn--md"
                    onClick={onHire}
                  >
                    <Heart size={15} fill="currentColor" aria-hidden="true" />
                    Hire Zaheer now
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--md"
                    onClick={resetGame}
                  >
                    Play again
                    <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
