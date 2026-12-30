import { useState } from "react";
import { ArrowUpRight, Heart, X } from "lucide-react";
import { motion } from "motion/react";

type ScorecardModalProps = {
  onHire: () => void;
  onClose: () => void;
};

export function ScorecardModal({ onHire, onClose }: ScorecardModalProps) {
  const [laughs, setLaughs] = useState(98);
  const [coding, setCoding] = useState(95);
  const [flirting, setFlirting] = useState(99);
  const [ghostWarning, setGhostWarning] = useState<string | null>(null);
  const [ghostTries, setGhostTries] = useState(0);

  const avg = Math.round((laughs + coding + flirting) / 3);

  const handleGhostAttempt = () => {
    const next = ghostTries + 1;
    setGhostTries(next);
    setGhostWarning(
      next === 1
        ? "Locked at 0%. Nice try, HR."
        : next === 2
          ? "Still 0%. Not leaving you on seen."
          : "Bold of you to keep trying.",
    );
  };

  return (
    <>
      <div className="scrim" aria-hidden="true" onClick={onClose} />
      <div className="modal-shell">
        <motion.section
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scorecard-title"
          initial={{ opacity: 0, y: 14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.97 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="modal-top modal-top--between">
            <span className="eyebrow">HR SCORECARD</span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close scorecard"
              onClick={onClose}
              autoFocus
            >
              <X size={15} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>

          <h2 className="modal-title" id="scorecard-title">
            Rate Zaheer.
          </h2>
          <p className="modal-sub">Drag anything. One refuses to move.</p>

          <div className="slider-list">
            <label className="slider-row">
              <div className="slider-head">
                <span className="slider-name">Making you laugh</span>
                <span className="slider-val">{laughs}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                value={laughs}
                onChange={(e) => setLaughs(Number(e.target.value))}
                className="editorial-range"
              />
            </label>

            <label className="slider-row">
              <div className="slider-head">
                <span className="slider-name">Coding skills</span>
                <span className="slider-val">{coding}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                value={coding}
                onChange={(e) => setCoding(Number(e.target.value))}
                className="editorial-range"
              />
            </label>

            <label className="slider-row">
              <div className="slider-head">
                <span className="slider-name">Midnight flirting</span>
                <span className="slider-val">{flirting}%</span>
              </div>
              <input
                type="range"
                min={70}
                max={100}
                value={flirting}
                onChange={(e) => setFlirting(Number(e.target.value))}
                className="editorial-range"
              />
            </label>

            <label className="slider-row">
              <div className="slider-head">
                <span className="slider-name">Ghosting you</span>
                <span className="slider-val rose-text">0%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={0}
                onChange={handleGhostAttempt}
                onPointerUp={handleGhostAttempt}
                className="editorial-range editorial-range--locked"
              />
              {ghostWarning && (
                <span className="slider-hint">{ghostWarning}</span>
              )}
            </label>
          </div>

          <div className="scorecard-foot">
            <div>
              <span className="eyebrow">VERDICT</span>
              <div className="scorecard-verdict">{avg}% · Hire him</div>
            </div>

            <button
              type="button"
              className="btn btn--dark btn--md"
              onClick={onHire}
            >
              <Heart size={14} fill="#e11d48" color="#e11d48" aria-hidden="true" />
              Hire Zaheer
              <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </motion.section>
      </div>
    </>
  );
}
