import { FormEvent, useState } from "react";
import { submitWord, WordEntry } from "../lib/api";
import { blendWord } from "../lib/blend";

export default function SubmitForm({
  onCreated,
}: {
  onCreated: (entry: WordEntry) => void;
}) {
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const preview = blendWord(word);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!word.trim() || !meaning.trim()) return;

    setStatus("loading");
    setErrorMsg("");
    try {
      const entry = await submitWord({
        word: word.trim(),
        meaning: meaning.trim(),
        submitted_by: name.trim() || undefined,
      });
      onCreated(entry);
      setWord("");
      setMeaning("");
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form className="submit-card" onSubmit={handleSubmit}>
      <label htmlFor="word">Word</label>
      <input
        id="word"
        value={word}
        onChange={(e) => setWord(e.target.value)}
        placeholder="e.g. monday"
        required
      />

      {preview.blended && (
        <div className="live-preview" style={{ marginTop: -10, marginBottom: 16 }}>
          becomes <span className="headword">{preview.blended}</span>
        </div>
      )}

      <label htmlFor="meaning">What does it actually mean now?</label>
      <textarea
        id="meaning"
        value={meaning}
        onChange={(e) => setMeaning(e.target.value)}
        placeholder="Write the inside-joke definition…"
        required
      />

      <label htmlFor="name">Your name (optional)</label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Anonymous"
      />

      <button type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Adding…" : "Add to Irfanary"}
      </button>

      {status === "error" && <p className="form-status error">{errorMsg}</p>}
      {status === "success" && (
        <p className="form-status success">Added! Scroll up to see it.</p>
      )}
    </form>
  );
}
