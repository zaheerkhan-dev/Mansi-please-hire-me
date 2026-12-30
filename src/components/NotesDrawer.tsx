import { useState } from "react";
import { Heart, Send, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { MANSI_PROFILE, NICE_NOTES } from "../data/mansi-content";

export type MansiNote = {
  id: string;
  body: string;
  createdAt: number;
};

type NotesDrawerProps = {
  savedNotes: MansiNote[];
  onAddNote: (body: string) => void;
  onDeleteNote: (id: string) => void;
  onBurst: (x: number, y: number, count?: number) => void;
  onClose: () => void;
};

function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
  })
    .format(new Date(timestamp))
    .toUpperCase();
}

export function NotesDrawer({
  savedNotes,
  onAddNote,
  onDeleteNote,
  onBurst,
  onClose,
}: NotesDrawerProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = input.trim();
    if (!clean) return;
    onAddNote(clean);
    setInput("");
    onBurst(window.innerWidth - 180, window.innerHeight - 110, 14);
  };

  return (
    <>
      <div className="scrim" aria-hidden="true" onClick={onClose} />
      <motion.aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notes-title"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="drawer-head">
          <div>
            <span className="eyebrow">FOR {MANSI_PROFILE.name.toUpperCase()}</span>
            <h2 className="drawer-title" id="notes-title" style={{ marginTop: 8 }}>
              Nice notes.
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close notes"
            onClick={onClose}
            autoFocus
          >
            <X size={15} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </header>

        <div className="drawer-body">
          <ul className="draft-list">
            {NICE_NOTES.map((note, idx) => (
              <li className="draft-item" key={note}>
                <button
                  type="button"
                  className="draft-open"
                  onClick={(e) => onBurst(e.clientX, e.clientY, 14)}
                >
                  <span className="draft-meta">
                    FROM ZAHEER · NOTE 0{idx + 1} · TAP FOR HEARTS
                  </span>
                  <span className="note-full-text">{note}</span>
                </button>
                <span className="note-heart-chip" aria-hidden="true">
                  <Heart size={13} fill="currentColor" />
                </span>
              </li>
            ))}

            {savedNotes.map((note) => (
              <li className="draft-item" key={note.id}>
                <div className="draft-open">
                  <span className="draft-meta">
                    MANSI&apos;S VERDICT · {formatTime(note.createdAt)}
                  </span>
                  <span className="note-full-text">{note.body}</span>
                </div>
                <button
                  type="button"
                  className="draft-delete"
                  aria-label="Delete note"
                  onClick={() => onDeleteNote(note.id)}
                >
                  <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <form className="drawer-compose" onSubmit={handleSubmit}>
          <input
            type="text"
            className="drawer-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write your HR verdict for Zaheer..."
            aria-label="Write a note"
          />
          <button
            type="submit"
            className="btn btn--dark btn--sm"
            disabled={!input.trim()}
          >
            Save
            <Send size={12} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </form>
      </motion.aside>
    </>
  );
}
