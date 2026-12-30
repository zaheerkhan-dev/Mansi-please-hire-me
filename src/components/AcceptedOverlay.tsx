import { useState } from "react";
import { ArrowUpRight, Check, Gamepad2, Heart, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  MANSI_PROFILE,
  NICE_NOTES,
  OFFER_PERKS,
} from "../data/mansi-content";

type AcceptedOverlayProps = {
  dodgeCount: number;
  heartsSent: number;
  onSendHeart: (x: number, y: number) => void;
  onOpenGame: () => void;
  onClose: () => void;
};

export function AcceptedOverlay({
  dodgeCount,
  heartsSent,
  onSendHeart,
  onOpenGame,
  onClose,
}: AcceptedOverlayProps) {
  const [noteIndex, setNoteIndex] = useState(0);
  const [stamped, setStamped] = useState(false);

  const subtitle =
    dodgeCount === 0
      ? "Zero hesitation. Easily the smartest hiring call on LinkedIn."
      : dodgeCount === 1
        ? "Only tried rejecting me once. I'll take that as a strong yes."
        : dodgeCount === 2
          ? "Only chased Reject twice. Strong culture fit confirmed."
          : `Took ${dodgeCount} attempts to stop chasing Reject, but we got there.`;

  const handleNextNote = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onSendHeart(rect.left + rect.width / 2, rect.top);
    setNoteIndex((prev) => (prev + 1) % NICE_NOTES.length);
  };

  const handleStamp = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onSendHeart(rect.left + rect.width / 2, rect.top + rect.height / 2);
    setStamped(true);
  };

  return (
    <motion.section
      className="writer accepted-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Offer accepted"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="writer-head">
        <span className="logo">
          hire<span className="logo-dot">.</span>
        </span>
        <div className="accepted-head-actions">
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={onOpenGame}
          >
            <Gamepad2 size={13} strokeWidth={1.7} aria-hidden="true" />
            Play mini-game
          </button>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={onClose}
          >
            Back
            <X size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="accepted-scroll">
        <div className="accepted-inner">
          <div className="accepted-top-row">
            <div className="accepted-identity">
              <img
                src={MANSI_PROFILE.photoUrl}
                alt={MANSI_PROFILE.name}
                className="accepted-avatar"
              />
              <div>
                <div className="eyebrow">
                  OFFICIALLY HIRED · 1 ARROW, 2 GOALS
                </div>
                <div className="accepted-byline">
                  Approved by {MANSI_PROFILE.name}
                </div>
              </div>
            </div>

            <motion.button
              type="button"
              className={`stamp-btn${stamped ? " is-stamped" : ""}`}
              onClick={handleStamp}
              whileTap={{ scale: 0.94 }}
              animate={
                stamped
                  ? { rotate: -6, scale: [1.14, 0.96, 1] }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
            >
              {stamped ? (
                <>
                  <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                  HR STAMPED
                </>
              ) : (
                "Tap to HR stamp"
              )}
            </motion.button>
          </div>

          <motion.h1
            className="accepted-title"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            Best hiring decision all year,{" "}
            <span className="rose-text">{MANSI_PROFILE.firstName}.</span>
          </motion.h1>

          <p className="accepted-sub">{subtitle}</p>

          <div className="accepted-section-label">
            Included in your package
          </div>

          <ul className="offer-list">
            {OFFER_PERKS.map((perk, idx) => (
              <motion.li
                key={perk.index}
                className="offer-item"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.1 + idx * 0.06,
                  duration: 0.38,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className="offer-index">{perk.index}</span>
                <div className="offer-copy">
                  <strong className="offer-name">{perk.title}</strong>
                  <span className="offer-detail">{perk.detail}</span>
                </div>
                <Heart
                  size={14}
                  className="offer-heart"
                  fill="currentColor"
                  aria-hidden="true"
                />
              </motion.li>
            ))}
          </ul>

          <div className="nice-note-card">
            <div className="nice-note-meta">
              <span className="eyebrow">
                NOTE {noteIndex + 1} OF {NICE_NOTES.length}
              </span>
              <span className="heart-tally">
                {heartsSent} {heartsSent === 1 ? "heart" : "hearts"} sent
              </span>
            </div>

            <div className="nice-note-stage">
              <AnimatePresence mode="wait">
                <motion.p
                  key={noteIndex}
                  className="nice-note-text"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  {NICE_NOTES[noteIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="nice-note-actions">
              <motion.button
                type="button"
                className="btn btn--rose btn--md"
                onClick={handleNextNote}
                whileTap={{ scale: 0.96 }}
              >
                <Heart size={15} fill="currentColor" aria-hidden="true" />
                Send a heart &amp; next note
              </motion.button>

              <a
                href={MANSI_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline btn--md"
              >
                Back to LinkedIn
                <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
              </a>
            </div>
          </div>

          <p className="accepted-ps">
            P.S. If this made you smile even a little, you officially owe Zaheer
            a coffee.
          </p>
        </div>
      </div>
    </motion.section>
  );
}
