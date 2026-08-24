import { FormEvent, useState } from "react";
import { updateWord, WordEntry } from "../lib/api";
import { blendWord } from "../lib/blend";

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "added today";
  if (days === 1) return "added yesterday";
  return `added ${days} days ago`;
}

export default function WordCard({
  entry,
  onUpdated,
}: {
  entry: WordEntry;
  onUpdated?: (entry: WordEntry) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [word, setWord] = useState(entry.original_word);
  const [meaning, setMeaning] = useState(entry.meaning);
  const [editKey, setEditKey] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Recompute the split locally so we always know which slice of the
  // headword to stamp — the "irfan" part can land at the start (usual
  // case) or the end (degenerate-guard case, e.g. "fan" -> "fanirfan").
  const { markStart, markLen } = blendWord(entry.original_word);
  const beforePart = entry.blended_word.slice(0, markStart);
  const stampPart = entry.blended_word.slice(markStart, markStart + markLen);
  const afterPart = entry.blended_word.slice(markStart + markLen);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const updated = await updateWord(entry.id, { word, meaning, edit_key: editKey });
      onUpdated?.(updated);
      setEditing(false);
      setEditKey("");
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Couldn't save that edit.");
    }
  }

  if (editing) {
    return (
      <article className="word-card">
        <form onSubmit={handleSave}>
          <label htmlFor={`word-${entry.id}`}>Word</label>
          <input
            id={`word-${entry.id}`}
            value={word}
            onChange={(e) => setWord(e.target.value)}
            required
          />
          <label htmlFor={`meaning-${entry.id}`}>Meaning</label>
          <textarea
            id={`meaning-${entry.id}`}
            value={meaning}
            onChange={(e) => setMeaning(e.target.value)}
            required
          />
          <label htmlFor={`key-${entry.id}`}>Edit password</label>
          <input
            id={`key-${entry.id}`}
            type="password"
            value={editKey}
            onChange={(e) => setEditKey(e.target.value)}
            required
          />
          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" disabled={status === "loading"}>
              {status === "loading" ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setEditing(false);
                setWord(entry.original_word);
                setMeaning(entry.meaning);
                setEditKey("");
                setStatus("idle");
                setErrorMsg("");
              }}
            >
              Cancel
            </button>
          </div>
          {status === "error" && <p className="form-status error">{errorMsg}</p>}
        </form>
      </article>
    );
  }

  return (
    <article className="word-card">
      <div className="headword-row">
        <span className="headword">
          {beforePart && <span className="rest">{beforePart}</span>}
          <span className="stamp">{stampPart}</span>
          {afterPart && <span className="rest">{afterPart}</span>}
        </span>
        <span className="pos-tag">informal · irfanary</span>
        <button
          type="button"
          className="edit-link"
          onClick={() => setEditing(true)}
          aria-label={`Edit ${entry.blended_word}`}
        >
          edit
        </button>
      </div>
      <div className="source-word">from "{entry.original_word}"</div>
      <p className="meaning">{entry.meaning}</p>
      <div className="meta">
        {timeAgo(entry.created_at)}
        {entry.submitted_by ? ` · submitted by ${entry.submitted_by}` : ""}
      </div>
    </article>
  );
}