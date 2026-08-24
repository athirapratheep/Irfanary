export interface WordEntry {
  id: string;
  original_word: string;
  blended_word: string;
  meaning: string;
  submitted_by: string | null;
  created_at: string;
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export interface WordPage {
  entries: WordEntry[];
  total: number;
  hasMore: boolean;
}

export const PAGE_SIZE = 20;

export async function fetchWordsPage(offset = 0, limit = PAGE_SIZE): Promise<WordPage> {
  const res = await fetch(`${API_URL}/api/words?offset=${offset}&limit=${limit}`);
  return handle<WordPage>(res);
}

export async function fetchDailyWord(): Promise<WordEntry | null> {
  const res = await fetch(`${API_URL}/api/words/daily`);
  return handle<WordEntry | null>(res);
}

export async function searchWordsPage(
  query: string,
  offset = 0,
  limit = PAGE_SIZE
): Promise<WordPage> {
  const res = await fetch(
    `${API_URL}/api/words/search?q=${encodeURIComponent(query)}&offset=${offset}&limit=${limit}`
  );
  return handle<WordPage>(res);
}

export async function submitWord(payload: {
  word: string;
  meaning: string;
  submitted_by?: string;
}): Promise<WordEntry> {
  const res = await fetch(`${API_URL}/api/words`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle<WordEntry>(res);
}

export async function updateWord(
  id: string,
  payload: { word?: string; meaning?: string; edit_key: string }
): Promise<WordEntry> {
  const res = await fetch(`${API_URL}/api/words/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle<WordEntry>(res);
}