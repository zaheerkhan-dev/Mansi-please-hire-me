import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  GAME_HEART_LINES,
  GAME_ZAHEER_LINES,
  MANSI_PROFILE,
  ZAHEER_PROFILE,
} from "../data/mansi-content";

type HeartCatchGameProps = {
  onBurst: (x: number, y: number, count?: number) => void;
  onShower: () => void;
  onHire: () => void;
  onClose: () => void;
};

type TargetKind = "heart" | "zaheer" | "ghost";

type GameItem = {
  id: number;
  kind: TargetKind;
  x: number;
  y: number;
  speed: number;
  swayPhase: number;
  swayAmp: number;
  label: string;
};

const TARGET_SCORE = 10;

const GHOST_PILLS: readonly { label: string; roast: string }[] = [
  { label: "we'll get back to you", roast: "Classic HR lie. Dodge that." },
  { label: "just a colleague", roast: 'Really? "Just a colleague"? Rude.' },
  { label: "let's circle back", roast: "Banned phrase. Try the hearts." },
  { label: "resume on file", roast: "Caught a ghosting email. Tragic." },
  { label: "unpaid trial", roast: "Nice try, HR. Not falling for it." },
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
    "Tap hearts (+1) or Zaheer (+2). Dodge the HR excuses.",
  );
  const [items, setItems] = useState<GameItem[]>([]);

  const nextIdRef = useRef(1);
  const lastFrameRef = useRef<number | null>(null);
  const spawnAccumRef = useRef(0);
  const scoreRef = useRef(0);
  const zaheerHitsRef = useRef(0);

  const resetGame = useCallback(() => {
    scoreRef.current = 0;
    zaheerHitsRef.current = 0;
    setScore(0);
    setGhostHits(0);
    setWon(false);
    setItems([]);
    setStatusLine("Tap hearts (+1) or Zaheer (+2). Dodge the HR excuses.");
    spawnAccumRef.current = 0;
    lastFrameRef.current = null;
  }, []);

  useEffect(() => {
    if (won) return;

    let rafId = 0;

    const spawnOne = (): GameItem => {
      const id = nextIdRef.current++;
      const roll = Math.random();
      const kind: TargetKind =
        roll < 0.3 ? "ghost" : roll < 0.48 ? "zaheer" : "heart";

      const ghostEntry = GHOST_PILLS[id % GHOST_PILLS.length];

      return {
        id,
        kind,
        x: kind === "ghost" ? 26 + Math.random() * 48 : 14 + Math.random() * 72,
        y: 106,
        speed:
          kind === "zaheer"
            ? 23 + Math.random() * 9
            : kind === "ghost"
              ? 18 + Math.random() * 8
              : 19 + Math.random() * 10,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: kind === "ghost" ? 1.4 : 3.2,
        label: kind === "ghost" ? ghostEntry.label : kind,
      };
    };

    setItems([
      { ...spawnOne(), kind: "heart", y: 76, x: 26 },
      { ...spawnOne(), kind: "zaheer", y: 60, x: 66 },
      { ...spawnOne(), kind: "ghost", y: 88, x: 46, label: GHOST_PILLS[1].label },
    ]);

    const step = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.06);
      lastFrameRef.current = now;
      spawnAccumRef.current += dt;

      const shouldSpawn = spawnAccumRef.current >= 0.68;
      if (shouldSpawn) {
        spawnAccumRef.current = 0;
      }

      setItems((prev) => {
        const moved = prev
          .map((item) => ({
            ...item,
            y: item.y - item.speed * dt,
            swayPhase: item.swayPhase + dt * 2.5,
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
      const match = GHOST_PILLS.find((g) => g.label === item.label);
      setStatusLine(match?.roast ?? "Classic HR move. Dodge those.");
      return;
    }

    const points = item.kind === "zaheer" ? 2 : 1;
    onBurst(x, y, item.kind === "zaheer" ? 24 : 14);

    const nextScore = Math.min(TARGET_SCORE, scoreRef.current + points);
    scoreRef.current = nextScore;
    setScore(nextScore);

    if (nextScore >= TARGET_SCORE) {
      setWon(true);
      setStatusLine("10/10. Officially off the clock.");
      onShower();
      return;
    }

    if (item.kind === "zaheer") {
      const idx = zaheerHitsRef.current++;
      setStatusLine(GAME_ZAHEER_LINES[idx % GAME_ZAHEER_LINES.length]);
    } else {
      setStatusLine(
        GAME_HEART_LINES[(nextScore - 1) % GAME_HEART_LINES.length],
      );
    }
  };

  return (
    <motion.section
      className="writer game-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Catch feelings mini-game"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="writer-head">
        <button
          type="button"
          className="logo logo--btn"
          aria-label="Back to homepage"
          onClick={onClose}
        >
          hire<span className="logo-dot">.</span>
        </button>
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
            <div className="eyebrow">12:09 AM MINI-GAME</div>
            <h2 className="game-title">Don&apos;t catch feelings.</h2>
          </div>

          <div className="game-score-pill" aria-live="polite">
            <Heart
              size={13}
              fill="currentColor"
              className="rose-text"
              aria-hidden="true"
            />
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
              const minLeft = item.kind === "ghost" ? 24 : 12;
              const maxLeft = item.kind === "ghost" ? 76 : 88;
              const leftPct = Math.min(maxLeft, Math.max(minLeft, item.x + offsetX));

              return (
                <button
                  key={item.id}
                  type="button"
                  className={
                    item.kind === "zaheer"
                      ? "game-target game-target--zaheer"
                      : item.kind === "heart"
                        ? "game-target game-target--heart"
                        : "game-target game-target--ghost"
                  }
                  style={{
                    left: `${leftPct}%`,
                    top: `${item.y}%`,
                  }}
                  onPointerDown={(event) => handleItemTap(item, event)}
                >
                  {item.kind === "zaheer" ? (
                    <>
                      <img
                        src={ZAHEER_PROFILE.photoUrl}
                        alt={ZAHEER_PROFILE.firstName}
                        draggable={false}
                      />
                      <span className="game-bonus-tag">+2</span>
                    </>
                  ) : item.kind === "heart" ? (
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
                <div className="eyebrow">FAILED SUCCESSFULLY</div>
                <h3 className="game-win-title">
                  10/10, {MANSI_PROFILE.firstName}.
                </h3>
                <p className="game-win-copy">
                  {ghostHits === 0
                    ? "Zero HR excuses clicked. Still pretending this is just an interview? Coffee's on you."
                    : `Caught all 10 (even after clicking ${ghostHits} HR ${ghostHits === 1 ? "excuse" : "excuses"}). Coffee's on you.`}
                </p>
                <div className="game-win-actions">
                  <button
                    type="button"
                    className="btn btn--rose btn--md"
                    onClick={onHire}
                  >
                    <Heart size={15} fill="currentColor" aria-hidden="true" />
                    Hire Zaheer
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--md"
                    onClick={resetGame}
                  >
                    Again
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
