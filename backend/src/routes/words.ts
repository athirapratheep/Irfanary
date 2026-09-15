import { Router } from "express";
import { supabase } from "../db.js";
import { blendWord } from "../blend.js";
import { pickDailyIndex } from "../daily.js";

export const wordsRouter = Router();

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 50;

function normalizeWord(word: string): string {
  return word.trim().toLowerCase();
}

function parsePaging(req: { query: { limit?: unknown; offset?: unknown } }) {
  const rawLimit = Number(req.query.limit);
  const rawOffset = Number(req.query.offset);

  const limit = Number.isFinite(rawLimit)
    ? Math.min(Math.max(Math.trunc(rawLimit), 1), MAX_PAGE_SIZE)
    : DEFAULT_PAGE_SIZE;
  const offset = Number.isFinite(rawOffset) ? Math.max(Math.trunc(rawOffset), 0) : 0;

  return { limit, offset };
}

wordsRouter.get("/", async (req, res) => {
  const { limit, offset } = parsePaging(req);

  const { data, error, count } = await supabase
    .from("words")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: true })
    .range(offset, offset + limit - 1);

  if (error) return res.status(500).json({ error: error.message });

  const total = count ?? 0;
  res.json({
    entries: data ?? [],
    total,
    hasMore: offset + (data?.length ?? 0) < total,
  });
});

wordsRouter.get("/daily", async (_req, res) => {
  const { count, error: countError } = await supabase
    .from("words")
    .select("*", { count: "exact", head: true });

  if (countError) return res.status(500).json({ error: countError.message });
  if (!count) return res.json(null);

  const index = pickDailyIndex(count);

  const { data, error } = await supabase
    .from("words")
    .select("*")
    .order("id", { ascending: true })
    .range(index, index);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data?.[0] ?? null);
});

wordsRouter.get("/search", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const { limit, offset } = parsePaging(req);

  if (!q) return res.json({ entries: [], total: 0, hasMore: false });

  const { data, error, count } = await supabase
    .from("words")
    .select("*", { count: "exact" })
    .or(`original_word.ilike.%${q}%,blended_word.ilike.%${q}%`)
    .order("created_at", { ascending: true })
    .range(offset, offset + limit - 1);

  if (error) return res.status(500).json({ error: error.message });

  const total = count ?? 0;
  res.json({
    entries: data ?? [],
    total,
    hasMore: offset + (data?.length ?? 0) < total,
  });
});

wordsRouter.post("/", async (req, res) => {
  const { word, meaning, submitted_by } = req.body ?? {};

  if (typeof word !== "string" || !word.trim()) {
    return res.status(400).json({ error: "A word is required." });
  }
  if (typeof meaning !== "string" || !meaning.trim()) {
    return res.status(400).json({ error: "A meaning is required." });
  }
  if (meaning.trim().length > 500) {
    return res.status(400).json({ error: "Meaning is too long (500 characters max)." });
  }

  const originalWord = normalizeWord(word);
  const { blended } = blendWord(originalWord);
  if (!blended) {
    return res.status(400).json({ error: "That word couldn't be blended — try letters only." });
  }

  const { data: existingWord, error: existingError } = await supabase
    .from("words")
    .select("id")
    .eq("original_word", originalWord)
    .maybeSingle();

  if (existingError) return res.status(500).json({ error: existingError.message });
  if (existingWord) return res.status(409).json({ error: "That word is already in the Irfanary." });

  const { data, error } = await supabase
    .from("words")
    .insert({
      original_word: originalWord,
      blended_word: blended,
      meaning: meaning.trim(),
      submitted_by: typeof submitted_by === "string" && submitted_by.trim() ? submitted_by.trim() : null,
    })
    .select()
    .single();

  if (error?.code === "23505") {
    return res.status(409).json({ error: "That word is already in the Irfanary." });
  }
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

wordsRouter.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { word, meaning, edit_key } = req.body ?? {};

  const requiredPassword = process.env.EDIT_PASSWORD;
  if (!requiredPassword) {
    return res.status(403).json({ error: "Editing is disabled on this server." });
  }
  if (edit_key !== requiredPassword) {
    return res.status(401).json({ error: "Wrong edit password." });
  }

  if (word === undefined && meaning === undefined) {
    return res.status(400).json({ error: "Nothing to update — provide word and/or meaning." });
  }

  const updates: Record<string, string> = {};

  if (word !== undefined) {
    if (typeof word !== "string" || !word.trim()) {
      return res.status(400).json({ error: "Word can't be empty." });
    }
    const { blended } = blendWord(word);
    if (!blended) {
      return res.status(400).json({ error: "That word couldn't be blended — try letters only." });
    }
    const originalWord = normalizeWord(word);
    const { data: existingWord, error: existingError } = await supabase
      .from("words")
      .select("id")
      .eq("original_word", originalWord)
      .neq("id", id)
      .maybeSingle();

    if (existingError) return res.status(500).json({ error: existingError.message });
    if (existingWord) return res.status(409).json({ error: "That word is already in the Irfanary." });

    updates.original_word = originalWord;
    updates.blended_word = blended;
  }

  if (meaning !== undefined) {
    if (typeof meaning !== "string" || !meaning.trim()) {
      return res.status(400).json({ error: "Meaning can't be empty." });
    }
    if (meaning.trim().length > 500) {
      return res.status(400).json({ error: "Meaning is too long (500 characters max)." });
    }
    updates.meaning = meaning.trim();
  }

  const { data, error } = await supabase
    .from("words")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error?.code === "23505") {
    return res.status(409).json({ error: "That word is already in the Irfanary." });
  }
  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Entry not found." });
  res.json(data);
});