import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Plus, Trash2, X } from "lucide-react";
import { motion } from "motion/react";

const ILLUSTRATION_URL =
  "/api/studio/media/prj_01M9VKMWGRAK8ZC8NN1CZ5B90G/med_01M9VKZDHGYM65JD5V8G0X68YZ";

const PROMPTS = [
  "What happened today that you would normally skip over?",
  "Describe the room you are in right now, in five sentences.",
  "What have you been putting off, and why?",
  "Write about a conversation you still remember.",
];

/* One prompt per day, so "Today's prompt" on the card is literally true. */
function todaysPromptIndex(): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / 86_400_000,
  );
  return dayOfYear % PROMPTS.length;
}

const STORAGE_KEY = "blank.drafts.v1";

type Panel = "write" | "prompts" | "archive" | null;

type Draft = {
  id: string;
  prompt: string;
  body: string;
  createdAt: number;
  updatedAt: number;
};

function loadDrafts(): Draft[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Draft => {
      if (!item || typeof item !== "object") return false;
      const draft = item as Partial<Draft>;
      return (
        typeof draft.id === "string" &&
        typeof draft.prompt === "string" &&
        typeof draft.body === "string" &&
        typeof draft.updatedAt === "number"
      );
    });
  } catch {
    return [];
  }
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `draft-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
  })
    .format(new Date(timestamp))
    .toUpperCase();
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [todayIndex] = useState(todaysPromptIndex);
  const [drafts, setDrafts] = useState<Draft[]>(loadDrafts);

  const [writerPrompt, setWriterPrompt] = useState(PROMPTS[todayIndex]);
  const [draftText, setDraftText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number | null>(null);

  const activePrompt = PROMPTS[todayIndex];
  const wordCount = countWords(draftText);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  /* Close the menu when clicking anywhere outside it. */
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

  /* Lock page scroll while a panel is open. */
  useEffect(() => {
    if (!panel) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [panel]);

  const commitDraft = useCallback(
    (body: string, prompt: string, id: string | null) => {
      const clean = body.trim();
      if (!clean) return;
      const now = Date.now();
      const exists = Boolean(id && drafts.some((draft) => draft.id === id));
      const next: Draft[] = exists
        ? drafts.map((draft) =>
            draft.id === id
              ? { ...draft, body: clean, prompt, updatedAt: now }
              : draft,
          )
        : [
            {
              id: makeId(),
              prompt,
              body: clean,
              createdAt: now,
              updatedAt: now,
            },
            ...drafts,
          ];

      setDrafts(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* Storage can be unavailable in private mode — keep the in-memory copy. */
      }
    },
    [drafts],
  );

  const openWriter = useCallback(
    (options?: { prompt?: string; draft?: Draft }) => {
      setMenuOpen(false);
      if (options?.draft) {
        setEditingId(options.draft.id);
        setWriterPrompt(options.draft.prompt);
        setDraftText(options.draft.body);
      } else {
        setEditingId(null);
        setWriterPrompt(options?.prompt ?? activePrompt);
        setDraftText("");
      }
      setPanel("write");
    },
    [activePrompt],
  );

  const closeWriter = useCallback(() => {
    const clean = draftText.trim();
    const existing = editingId
      ? drafts.find((draft) => draft.id === editingId)
      : undefined;
    const changed = existing
      ? existing.body !== clean || existing.prompt !== writerPrompt
      : clean.length > 0;

    if (clean && changed) {
      commitDraft(clean, writerPrompt, editingId);
    }
    setPanel(null);
  }, [commitDraft, draftText, drafts, editingId, writerPrompt]);

  const handleSave = () => {
    const clean = draftText.trim();
    if (!clean) {
      setPanel(null);
      return;
    }
    commitDraft(clean, writerPrompt, editingId);
    setPanel(null);
    showToast(editingId ? "Draft updated." : "Draft saved.");
  };

  const openPanel = (next: Exclude<Panel, null>) => {
    setMenuOpen(false);
    setPanel(next);
  };

  const handlePromptSelect = (index: number) => {
    openWriter({ prompt: PROMPTS[index] });
  };

  const removeDraft = (id: string) => {
    const next = drafts.filter((draft) => draft.id !== id);
    setDrafts(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* Ignore storage failures. */
    }
    showToast("Draft deleted.");
  };

  /* Escape closes the topmost layer. */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (panel === "write") {
        closeWriter();
      } else if (panel) {
        setPanel(null);
      } else if (menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeWriter, menuOpen, panel]);

  return (
    <div className="site">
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
        <a
          className="logo"
          href="#top"
          aria-label="blank. home"
          onClick={(event) => {
            event.preventDefault();
            setMenuOpen(false);
            setPanel(null);
          }}
        >
          blank.
        </a>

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
                onClick={() => openWriter()}
              >
                New draft
              </button>
              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={() => openPanel("prompts")}
              >
                Writing prompts
              </button>
              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={() => openPanel("archive")}
              >
                Saved drafts
                {drafts.length > 0 && (
                  <span className="menu-item-count">{drafts.length}</span>
                )}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <main className="hero" id="top">
        <aside className="prompt-card" aria-label="Today's writing prompt">
          <div className="prompt-label">Prompt of the day</div>
          <div className="prompt-rule" aria-hidden="true" />
          <p className="prompt-text">{activePrompt}</p>
        </aside>

        <div className="illustration-wrap" aria-hidden="true">
          <img
            src={ILLUSTRATION_URL}
            alt=""
            draggable={false}
            decoding="async"
            fetchPriority="high"
          />
        </div>

        <section className="hero-copy" aria-labelledby="hero-title">
          <h1 className="headline" id="hero-title">
            <span className="headline-line">A quiet</span>
            <motion.span className="headline-line headline-line--indent" initial={{ opacity: 0, x: 28 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>place to</motion.span>
            <motion.span className="headline-line" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>write.</motion.span>
          </h1>

          <button
            type="button"
            className="btn btn--dark btn--md hero-cta text-center"
            onClick={() => openWriter()}
          >
            Start writing
            <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </section>

        <p className="hero-note">
          No account needed. Your drafts are saved in this browser.
        </p>
      </main>

      {/* Bottom navigation */}
      <nav className="dock" aria-label="Primary">
        <button type="button" className="dock-btn" onClick={() => openWriter()}>
          Write
        </button>
        <span className="dock-dot" aria-hidden="true" />
        <button type="button" className="dock-btn" onClick={() => openPanel("prompts")}>
          Prompts
        </button>
        <span className="dock-dot" aria-hidden="true" />
        <button type="button" className="dock-btn" onClick={() => openPanel("archive")}>
          Drafts
        </button>
      </nav>

      {/* Full-screen writer */}
      {panel === "write" && (
        <section className="writer" role="dialog" aria-modal="true" aria-label="Draft editor">
          <header className="writer-head">
            <span className="logo">blank.</span>
            <button type="button" className="btn btn--outline btn--sm" onClick={closeWriter}>
              Close
              <X size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </header>

          <div className="writer-body">
            <div className="writer-meta">
              {editingId ? "Editing draft" : "New draft"}
            </div>
            <p className="writer-prompt">
              <span className="writer-prompt-label">Prompt</span>
              {writerPrompt}
            </p>
            <textarea
              className="writer-textarea"
              value={draftText}
              onChange={(event) => setDraftText(event.target.value)}
              placeholder="Start writing here…"
              aria-label="Draft text"
              spellCheck="true"
              autoFocus
            />
          </div>

          <footer className="writer-foot">
            <span className="writer-count" aria-live="polite">
              {wordCount} {wordCount === 1 ? "word" : "words"}
              <span className="writer-saved"> · Stored in this browser</span>
            </span>
            <div className="writer-actions">
              <button type="button" className="btn btn--dark btn--md" onClick={handleSave}>
                Save draft
                <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
          </footer>
        </section>
      )}

      {/* Prompts modal */}
      {panel === "prompts" && (
        <>
          <div className="scrim" aria-hidden="true" onClick={() => setPanel(null)} />
          <div className="modal-shell">
            <section
              className="modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="prompts-title"
            >
              <div className="modal-top">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close prompts"
                  onClick={() => setPanel(null)}
                  autoFocus
                >
                  <X size={15} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>

              <h2 className="modal-title" id="prompts-title">
                Need a place to start?
              </h2>
              <p className="modal-sub">
                Pick a prompt and write from there. You can stop whenever you like.
              </p>

              <div className="prompt-list">
                {PROMPTS.map((prompt, index) => (
                  <button
                    key={prompt}
                    type="button"
                    className="prompt-option"
                    onClick={() => handlePromptSelect(index)}
                  >
                    <span className="prompt-option-text">
                      {prompt}
                      {index === todayIndex && <span className="prompt-today">Today</span>}
                    </span>
                    <ArrowUpRight
                      className="prompt-option-arrow"
                      size={17}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Saved drafts drawer */}
      {panel === "archive" && (
        <>
          <div className="scrim" aria-hidden="true" onClick={() => setPanel(null)} />
          <aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="archive-title"
          >
            <header className="drawer-head">
              <div>
                <span className="eyebrow">Saved in this browser</span>
                <h2 className="drawer-title" id="archive-title" style={{ marginTop: 8 }}>
                  Drafts
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close drafts"
                onClick={() => setPanel(null)}
                autoFocus
              >
                <X size={15} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </header>

            <div className="drawer-body">
              {drafts.length === 0 ? (
                <div className="archive-empty">
                  <p className="archive-empty-title">No drafts yet.</p>
                  <p className="archive-empty-copy">
                    Anything you save will show up here, ready to read again or keep
                    writing.
                  </p>
                  <button
                    type="button"
                    className="btn btn--dark btn--md"
                    onClick={() => openWriter()}
                  >
                    Start writing
                    <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <ul className="draft-list">
                  {drafts.map((draft) => {
                    const words = countWords(draft.body);
                    return (
                      <li className="draft-item" key={draft.id}>
                        <button
                          type="button"
                          className="draft-open"
                          onClick={() => openWriter({ draft })}
                        >
                          <span className="draft-meta">
                            {formatDate(draft.updatedAt)} · {words} {words === 1 ? "word" : "words"}
                          </span>
                          <span className="draft-excerpt">{draft.body}</span>
                          <span className="draft-prompt">Prompt: {draft.prompt}</span>
                        </button>
                        <button
                          type="button"
                          className="draft-delete"
                          aria-label="Delete draft"
                          onClick={() => removeDraft(draft.id)}
                        >
                          <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </>
      )}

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
