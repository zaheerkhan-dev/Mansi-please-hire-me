import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Heart, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AcceptedOverlay } from "../components/AcceptedOverlay";
import { HeartCanvas, type HeartCanvasHandle } from "../components/HeartCanvas";
import { HeartCatchGame } from "../components/HeartCatchGame";
import { NotesDrawer, type MansiNote } from "../components/NotesDrawer";
import { ScorecardModal } from "../components/ScorecardModal";
import {
  DODGE_STAGES,
  MANSI_PROFILE,
  MEMO_NOTES,
  PORTRAIT_TAPS,
  ZAHEER_PROFILE,
} from "../data/mansi-content";

export const meta = {
  title: "Hi Mansi · Please Hire Zaheer",
  description:
    "One arrow, two goals. Final midnight HR decision portal built live for Mansi Dixit.",
};

const STORAGE_KEY = "mansi.hire.notes.v1";

type Panel = "accepted" | "play" | "scorecard" | "notes" | null;

type Point = { x: number; y: number };

function loadSavedNotes(): MansiNote[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is MansiNote => {
      if (!item || typeof item !== "object") return false;
      const entry = item as Partial<MansiNote>;
      return (
        typeof entry.id === "string" &&
        typeof entry.body === "string" &&
        typeof entry.createdAt === "number"
      );
    });
  } catch {
    return [];
  }
}

function makeNoteId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [hired, setHired] = useState(false);
  const [heartsSent, setHeartsSent] = useState(1);

  const [dodgeCount, setDodgeCount] = useState(0);
  const [runawayOrigin, setRunawayOrigin] = useState<Point | null>(null);
  const [runawayPos, setRunawayPos] = useState<Point | null>(null);

  const [memoIndex, setMemoIndex] = useState(0);
  const [portraitTapCount, setPortraitTapCount] = useState(0);
  const [savedNotes, setSavedNotes] = useState<MansiNote[]>(loadSavedNotes);
  const [toast, setToast] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const hireBtnRef = useRef<HTMLButtonElement>(null);
  const rejectStaticRef = useRef<HTMLButtonElement>(null);
  const rejectRunawayRef = useRef<HTMLButtonElement>(null);
  const heartCanvasRef = useRef<HeartCanvasHandle>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastDodgeAtRef = useRef(0);
  const isDraggingPortraitRef = useRef(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  /* Close menu when clicking outside. */
  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [menuOpen]);

  /* Escape closes top layer. */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (panel) {
        setPanel(null);
      } else if (menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, panel]);

  /* Keep runaway Reject button inside viewport on resize. */
  useEffect(() => {
    if (!runawayPos) return;
    const handleResize = () => {
      setRunawayPos((prev) => {
        if (!prev) return prev;
        const bw = rejectRunawayRef.current?.offsetWidth ?? 132;
        const bh = rejectRunawayRef.current?.offsetHeight ?? 44;
        return {
          x: Math.min(Math.max(16, prev.x), Math.max(16, window.innerWidth - bw - 16)),
          y: Math.min(Math.max(76, prev.y), Math.max(76, window.innerHeight - bh - 92)),
        };
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [runawayPos]);

  const triggerBurst = useCallback((x: number, y: number, count = 20) => {
    heartCanvasRef.current?.burst(x, y, count);
  }, []);

  const triggerShower = useCallback(() => {
    heartCanvasRef.current?.shower();
  }, []);

  const pickSafeRejectSpot = useCallback(
    (pointerX?: number, pointerY?: number, prevRect?: DOMRect): Point => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bw = Math.max(prevRect?.width || 132, 140);
      const bh = Math.max(prevRect?.height || 44, 46);
      const hireRect = hireBtnRef.current?.getBoundingClientRect();
      const headlineRect = headlineRef.current?.getBoundingClientRect();

      const minX = 18;
      const maxX = Math.max(minX, vw - bw - 18);
      const minY = 76;
      const maxY = Math.max(minY, vh - bh - 92);

      const curX = prevRect ? prevRect.left : (hireRect ? hireRect.right + 16 : vw * 0.4);
      const curY = prevRect ? prevRect.top : (hireRect ? hireRect.top : vh * 0.5);
      const anchorX = hireRect ? hireRect.right + 56 : curX;
      const anchorY = hireRect ? hireRect.top : curY;

      const isMobile = vw <= 900;
      const minHop = isMobile ? 86 : 108;
      const maxHop = isMobile ? 168 : 210;
      const idealHop = isMobile ? 124 : 155;
      const maxAnchorRadius = isMobile ? 220 : 300;

      let bestX = curX;
      let bestY = curY;
      let bestScore = -Infinity;

      // Sample gentle local angles around the current position first so the eye never loses it
      for (let i = 0; i < 64; i += 1) {
        const angle = (Math.PI * 2 * i) / 48 + Math.random() * 0.25;
        const radius =
          i < 48
            ? minHop + Math.random() * (maxHop - minHop)
            : maxHop + Math.random() * 80;

        const rawX = curX + Math.cos(angle) * radius;
        const rawY = curY + Math.sin(angle) * radius;
        const cx = Math.min(maxX, Math.max(minX, rawX));
        const cy = Math.min(maxY, Math.max(minY, rawY));

        if (hireRect) {
          const overlapsHire =
            cx < hireRect.right + 18 &&
            cx + bw > hireRect.left - 18 &&
            cy < hireRect.bottom + 18 &&
            cy + bh > hireRect.top - 18;
          if (overlapsHire) continue;
        }

        const centerX = cx + bw / 2;
        const centerY = cy + bh / 2;
        const distPrev = Math.hypot(cx - curX, cy - curY);
        const distPointer =
          typeof pointerX === "number" && typeof pointerY === "number"
            ? Math.hypot(centerX - pointerX, centerY - pointerY)
            : 140;

        // Must move cleanly clear of the pointer so it stays unclickable
        if (distPrev < 78 || distPointer < 88) continue;

        const overlapsHeadline = headlineRect
          ? cx < headlineRect.right + 10 &&
            cx + bw > headlineRect.left - 10 &&
            cy < headlineRect.bottom + 10 &&
            cy + bh > headlineRect.top - 10
          : false;

        const distAnchor = Math.hypot(cx - anchorX, cy - anchorY);

        // Reward smooth ideal-distance hops close to the CTA neighborhood
        const hopPenalty = Math.abs(distPrev - idealHop) * 1.4;
        const anchorPenalty = Math.max(0, distAnchor - maxAnchorRadius) * 1.2;
        const pointerBonus = Math.min(distPointer, 175) * 0.7;
        const headlinePenalty = overlapsHeadline ? 320 : 0;

        const score = 300 + pointerBonus - hopPenalty - anchorPenalty - headlinePenalty;
        if (score > bestScore) {
          bestScore = score;
          bestX = cx;
          bestY = cy;
        }
      }

      return { x: Math.round(bestX), y: Math.round(bestY) };
    },
    [],
  );

  const dodgeReject = useCallback(
    (pointerX?: number, pointerY?: number) => {
      const now = Date.now();
      if (now - lastDodgeAtRef.current < 220) return;
      lastDodgeAtRef.current = now;

      const activeNode = runawayPos
        ? rejectRunawayRef.current
        : rejectStaticRef.current;
      const rect = activeNode?.getBoundingClientRect();

      if (!runawayPos && rect) {
        setRunawayOrigin({ x: rect.left, y: rect.top });
      }

      const nextSpot = pickSafeRejectSpot(pointerX, pointerY, rect);
      setRunawayPos(nextSpot);
      setDodgeCount((prev) => prev + 1);
    },
    [pickSafeRejectSpot, runawayPos],
  );

  const handleHire = useCallback(
    (originX?: number, originY?: number) => {
      setMenuOpen(false);
      setHired(true);
      setPanel("accepted");
      if (typeof originX === "number" && typeof originY === "number") {
        triggerBurst(originX, originY, 34);
      }
      triggerShower();
    },
    [triggerBurst, triggerShower],
  );

  const handleSendHeart = useCallback(
    (x: number, y: number) => {
      setHeartsSent((prev) => prev + 1);
      triggerBurst(x, y, 22);
    },
    [triggerBurst],
  );

  const handlePortraitTap = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isDraggingPortraitRef.current) return;
    triggerBurst(event.clientX, event.clientY, 16);
    const nextCount = portraitTapCount + 1;
    setPortraitTapCount(nextCount);
    const line = PORTRAIT_TAPS[(nextCount - 1) % PORTRAIT_TAPS.length];
    showToast(line);
  };

  const handleAddNote = useCallback(
    (body: string) => {
      const next: MansiNote[] = [
        { id: makeNoteId(), body, createdAt: Date.now() },
        ...savedNotes,
      ];
      setSavedNotes(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* Ignore private-mode storage limits. */
      }
      showToast("Note saved for Zaheer.");
    },
    [savedNotes, showToast],
  );

  const handleDeleteNote = useCallback(
    (id: string) => {
      const next = savedNotes.filter((entry) => entry.id !== id);
      setSavedNotes(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* Ignore storage limits. */
      }
      showToast("Note removed.");
    },
    [savedNotes, showToast],
  );

  const currentDodge =
    dodgeCount > 0
      ? DODGE_STAGES[Math.min(dodgeCount - 1, DODGE_STAGES.length - 1)]
      : null;

  const activeMemo = currentDodge ? currentDodge.memo : MEMO_NOTES[memoIndex];
  const rejectScale = Math.max(0.84, 1 - dodgeCount * 0.022);
  const showRunawayButton = Boolean(runawayPos) && !hired && panel === null;

  return (
    <div className="site">
      <HeartCanvas ref={heartCanvasRef} />

      {/* Drafting grid */}
      <div className="grid-layer" aria-hidden="true">
        <span className="grid-line grid-line--v1" />
        <span className="grid-line grid-line--v2" />
        <span className="grid-line grid-line--h1" />
        <span className="grid-line grid-line--h2" />
        <span className="cross cross--tl" />
        <span className="cross cross--tr" />
        <span className="cross cross--bl" />
        <span className="cross cross--br" />
      </div>

      {/* Top bar */}
      <header className="topbar">
        <button
          type="button"
          className="logo logo--btn"
          aria-label="hire. home"
          onClick={() => {
            setMenuOpen(false);
            setPanel(null);
            setHired(false);
            setRunawayPos(null);
            setRunawayOrigin(null);
            setDodgeCount(0);
            heroRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          hire<span className="logo-dot">.</span>
        </button>

        <div className="menu-wrap" ref={menuRef}>
          <button
            type="button"
            className={`btn btn--outline btn--sm menu-btn${menuOpen ? " is-open" : ""}`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls="main-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
            <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="menu-pop" id="main-menu" role="menu">
              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={() => handleHire()}
              >
                <span>{hired ? "View offer letter" : "Hire Zaheer"}</span>
                {hired && <span className="menu-item-pill">Hired</span>}
              </button>
              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setPanel("play");
                }}
              >
                <span>Play mini-game</span>
                <span className="menu-item-count">10♥</span>
              </button>
              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setPanel("scorecard");
                }}
              >
                HR Scorecard
              </button>
              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setPanel("notes");
                }}
              >
                <span>Nice notes</span>
                <span className="menu-item-count">
                  {6 + savedNotes.length}
                </span>
              </button>
              <a
                href={MANSI_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="menu-item"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                <span>Mansi on LinkedIn</span>
                <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <main className="hero" id="top" ref={heroRef}>
        {/* Bottom-left architectural memo card */}
        <aside
          className="prompt-card"
          aria-label="Midnight memo"
          onClick={() => {
            if (!currentDodge) {
              setMemoIndex((prev) => (prev + 1) % MEMO_NOTES.length);
            }
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              if (!currentDodge) {
                setMemoIndex((prev) => (prev + 1) % MEMO_NOTES.length);
              }
            }
          }}
        >
          <div className="prompt-head-row">
            <div className="prompt-author">
              <img
                src={ZAHEER_PROFILE.photoUrl}
                alt={ZAHEER_PROFILE.name}
                className="memo-avatar"
              />
              <span className="prompt-label">
                {currentDodge
                  ? `REJECT #${dodgeCount}`
                  : `ZAHEER · ${MANSI_PROFILE.chatTime}`}
              </span>
            </div>
            <span className="prompt-live-dot" aria-hidden="true" />
          </div>
          <div className="prompt-rule" aria-hidden="true" />
          <AnimatePresence mode="wait">
            <motion.p
              key={activeMemo}
              className="prompt-text"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeMemo}
            </motion.p>
          </AnimatePresence>
        </aside>

        {/* Right playable portrait stage for Mansi */}
        <div className="portrait-stage">
          <motion.div
            className="portrait-card"
            drag
            dragSnapToOrigin
            dragElastic={0.22}
            dragTransition={{ bounceStiffness: 340, bounceDamping: 22 }}
            onDragStart={() => {
              isDraggingPortraitRef.current = true;
            }}
            onDragEnd={(_event, info) => {
              window.setTimeout(() => {
                isDraggingPortraitRef.current = false;
              }, 80);
              if (Math.hypot(info.offset.x, info.offset.y) > 24) {
                triggerBurst(info.point.x, info.point.y, 14);
                showToast("Snaps right back. Just like my replies.");
              }
            }}
            whileHover={{ y: -3 }}
            whileDrag={{ scale: 1.03, rotate: -1.5, cursor: "grabbing" }}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            onClick={handlePortraitTap}
          >
            <div className="portrait-frame">
              <img
                src={MANSI_PROFILE.photoUrl}
                alt={MANSI_PROFILE.name}
                draggable={false}
                decoding="async"
                fetchPriority="high"
              />
              {hired && (
                <motion.span
                  className="portrait-stamp"
                  initial={{ scale: 1.4, opacity: 0, rotate: -14 }}
                  animate={{ scale: 1, opacity: 1, rotate: -7 }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                >
                  HIRED
                </motion.span>
              )}
              <span className="portrait-hint">Drag or tap</span>
            </div>

            <div className="portrait-meta">
              <div className="portrait-meta-copy">
                <div className="portrait-name">{MANSI_PROFILE.name}</div>
                <div className="portrait-role">{MANSI_PROFILE.role}</div>
              </div>
              <a
                href={MANSI_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="portrait-link"
                aria-label="Open Mansi Dixit on LinkedIn"
                onClick={(event) => event.stopPropagation()}
              >
                in
                <ArrowUpRight size={12} strokeWidth={1.9} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>

        {/* Left-center editorial headline + playable CTA row */}
        <section className="hero-copy" aria-labelledby="hero-title">
          <h1 className="headline" id="hero-title" ref={headlineRef}>
            <motion.span
              className="headline-line"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              Hi {MANSI_PROFILE.firstName},
            </motion.span>
            <motion.span
              className="headline-line headline-line--indent"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: 0.08,
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              please hire
            </motion.span>
            <motion.span
              className="headline-line"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.16,
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              Zaheer<span className="rose-text">.</span>
            </motion.span>
          </h1>

          <div className="hero-actions-wrap">
            <div className="cta-row">
              <motion.button
                ref={hireBtnRef}
                type="button"
                className={`btn btn--dark btn--md hero-cta hero-cta--avatar${dodgeCount >= 3 && !hired ? " is-nudged" : ""}`}
                onClick={(event) => handleHire(event.clientX, event.clientY)}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.96 }}
              >
                <img
                  src={ZAHEER_PROFILE.photoUrl}
                  alt=""
                  className="btn-avatar"
                  aria-hidden="true"
                />
                {hired ? "Open offer" : "Hire Zaheer"}
                <Heart
                  size={14}
                  fill="#e11d48"
                  color="#e11d48"
                  aria-hidden="true"
                />
              </motion.button>

              {!hired && !runawayPos && (
                <button
                  ref={rejectStaticRef}
                  type="button"
                  className="btn btn--reject btn--md"
                  onPointerEnter={(event) => {
                    if (
                      event.pointerType === "mouse" ||
                      event.pointerType === "pen"
                    ) {
                      dodgeReject(event.clientX, event.clientY);
                    }
                  }}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    dodgeReject(event.clientX, event.clientY);
                  }}
                  onClick={(event) => {
                    event.preventDefault();
                    dodgeReject(event.clientX, event.clientY);
                  }}
                >
                  <X size={14} strokeWidth={2} aria-hidden="true" />
                  Reject
                </button>
              )}

              {!hired && runawayPos && (
                <span className="reject-ghost" aria-hidden="true">
                  left the chat
                </span>
              )}
            </div>

            <div className="dodge-caption" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentDodge ? currentDodge.label : "idle"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  {hired
                    ? "Hired. Try Play in the dock."
                    : currentDodge
                      ? currentDodge.memo
                      : "12:09 am. Try Reject."}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </section>

        <p className="hero-note">
          For{" "}
          <a
            href={MANSI_PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hero-note-link"
          >
            {MANSI_PROFILE.name}
          </a>
          .
        </p>
      </main>

      {/* Runaway Reject button floating smoothly via damped magnetic spring */}
      {showRunawayButton && runawayPos && (
        <motion.button
          ref={rejectRunawayRef}
          type="button"
          className="btn btn--reject btn--md reject-runaway"
          initial={{
            left: runawayOrigin?.x ?? runawayPos.x,
            top: runawayOrigin?.y ?? runawayPos.y,
            scale: 1,
            rotate: 0,
          }}
          animate={{
            left: runawayPos.x,
            top: runawayPos.y,
            scale: rejectScale,
            rotate: dodgeCount % 2 === 0 ? -2 : 2,
          }}
          transition={{
            type: "spring",
            stiffness: 185,
            damping: 22,
            mass: 0.95,
          }}
          onPointerEnter={(event) => {
            if (
              event.pointerType === "mouse" ||
              event.pointerType === "pen"
            ) {
              dodgeReject(event.clientX, event.clientY);
            }
          }}
          onPointerDown={(event) => {
            event.preventDefault();
            dodgeReject(event.clientX, event.clientY);
          }}
          onClick={(event) => {
            event.preventDefault();
            dodgeReject(event.clientX, event.clientY);
          }}
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
          {currentDodge?.label ?? "Reject"}
        </motion.button>
      )}

      {/* Bottom dock navigation */}
      <nav className="dock" aria-label="Primary">
        <button
          type="button"
          className="dock-btn"
          onClick={() => handleHire()}
        >
          {hired ? "Offer" : "Hire"}
        </button>
        <span className="dock-dot" aria-hidden="true" />
        <button
          type="button"
          className="dock-btn"
          onClick={() => setPanel("play")}
        >
          Play
        </button>
        <span className="dock-dot" aria-hidden="true" />
        <button
          type="button"
          className="dock-btn"
          onClick={() => setPanel("scorecard")}
        >
          Scorecard
        </button>
        <span className="dock-dot" aria-hidden="true" />
        <button
          type="button"
          className="dock-btn"
          onClick={() => setPanel("notes")}
        >
          Notes
        </button>
      </nav>

      {/* Overlays with smooth AnimatePresence transitions */}
      <AnimatePresence>
        {panel === "accepted" && (
          <AcceptedOverlay
            dodgeCount={dodgeCount}
            heartsSent={heartsSent}
            onSendHeart={handleSendHeart}
            onOpenGame={() => setPanel("play")}
            onClose={() => setPanel(null)}
          />
        )}

        {panel === "play" && (
          <HeartCatchGame
            onBurst={triggerBurst}
            onShower={triggerShower}
            onHire={() => handleHire()}
            onClose={() => setPanel(null)}
          />
        )}

        {panel === "scorecard" && (
          <ScorecardModal
            onHire={() => handleHire()}
            onClose={() => setPanel(null)}
          />
        )}

        {panel === "notes" && (
          <NotesDrawer
            savedNotes={savedNotes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onBurst={triggerBurst}
            onClose={() => setPanel(null)}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast-dot" aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  );
}
