import { useEffect, useState } from "react";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import DailyWord from "./components/DailyWord";
import BrowseAll from "./components/BrowseAll";
import SubmitForm from "./components/SubmitForm";
import {
  fetchDailyWord,
  fetchWordsPage,
  searchWordsPage,
  PAGE_SIZE,
  WordEntry,
} from "./lib/api";

export default function App() {
  const [allWords, setAllWords] = useState<WordEntry[]>([]);
  const [allHasMore, setAllHasMore] = useState(false);
  const [allLoading, setAllLoading] = useState(true);
  const [allLoadingMore, setAllLoadingMore] = useState(false);

  const [daily, setDaily] = useState<WordEntry | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<WordEntry[] | null>(null);
  const [resultsHasMore, setResultsHasMore] = useState(false);
  const [resultsLoadingMore, setResultsLoadingMore] = useState(false);

  useEffect(() => {
    Promise.all([fetchWordsPage(0, PAGE_SIZE), fetchDailyWord()])
      .then(([page, dailyWord]) => {
        setAllWords(page.entries);
        setAllHasMore(page.hasMore);
        setDaily(dailyWord);
      })
      .catch(() => {
        setAllWords([]);
      })
      .finally(() => setAllLoading(false));
  }, []);

  async function handleSearch(q: string) {
    setQuery(q);
    if (!q.trim()) {
      setResults(null);
      return;
    }
    try {
      const page = await searchWordsPage(q.trim(), 0, PAGE_SIZE);
      setResults(page.entries);
      setResultsHasMore(page.hasMore);
    } catch {
      setResults([]);
      setResultsHasMore(false);
    }
  }

  async function loadMoreAll() {
    setAllLoadingMore(true);
    try {
      const page = await fetchWordsPage(allWords.length, PAGE_SIZE);
      setAllWords((prev) => [...prev, ...page.entries]);
      setAllHasMore(page.hasMore);
    } finally {
      setAllLoadingMore(false);
    }
  }

  async function loadMoreResults() {
    if (!results) return;
    setResultsLoadingMore(true);
    try {
      const page = await searchWordsPage(query.trim(), results.length, PAGE_SIZE);
      setResults((prev) => [...(prev ?? []), ...page.entries]);
      setResultsHasMore(page.hasMore);
    } finally {
      setResultsLoadingMore(false);
    }
  }

  // Keeps calling the paginated endpoint until nothing's left, rather than
  // raising the backend's page-size cap — so rate-limiting stays intact
  // but the user gets a real "everything, right now" button.
  async function showAllWords() {
    setAllLoadingMore(true);
    try {
      let offset = allWords.length;
      let combined = allWords;
      let more = allHasMore;
      while (more) {
        const page = await fetchWordsPage(offset, PAGE_SIZE);
        if (page.entries.length === 0) break;
        combined = combined.concat(page.entries);
        offset += page.entries.length;
        more = page.hasMore;
      }
      setAllWords(combined);
      setAllHasMore(false);
    } finally {
      setAllLoadingMore(false);
    }
  }

  async function showAllResults() {
    if (!results) return;
    setResultsLoadingMore(true);
    try {
      let offset = results.length;
      let combined = results;
      let more = resultsHasMore;
      while (more) {
        const page = await searchWordsPage(query.trim(), offset, PAGE_SIZE);
        if (page.entries.length === 0) break;
        combined = combined.concat(page.entries);
        offset += page.entries.length;
        more = page.hasMore;
      }
      setResults(combined);
      setResultsHasMore(false);
    } finally {
      setResultsLoadingMore(false);
    }
  }

  function handleCreated(entry: WordEntry) {
    setAllWords((prev) => [entry, ...prev]);
    setResults(null);
    setQuery("");
  }

  function handleUpdated(updated: WordEntry) {
    setAllWords((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
    setResults((prev) => (prev ? prev.map((w) => (w.id === updated.id ? updated : w)) : prev));
    setDaily((prev) => (prev && prev.id === updated.id ? updated : prev));
  }

  const showingResults = results !== null;
  const listToShow = showingResults ? results : allWords;
  const hasMore = showingResults ? resultsHasMore : allHasMore;
  const loadingMore = showingResults ? resultsLoadingMore : allLoadingMore;
  const loadMore = showingResults ? loadMoreResults : loadMoreAll;
  const showAll = showingResults ? showAllResults : showAllWords;

  return (
    <div className="app">
      <div className="sheet">
        <Header />
        <SearchBar onSearch={handleSearch} />

        {!showingResults && <DailyWord entry={daily} onUpdated={handleUpdated} />}

        <h2 className="section-title">{showingResults ? "Results" : "All entries"}</h2>
        <BrowseAll entries={listToShow} loading={allLoading} onUpdated={handleUpdated} />

        {!allLoading && listToShow.length > 0 && hasMore && (
          <div className="pagination-actions">
            <button className="load-more-btn" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? "Loading…" : "Load more"}
            </button>
            <button className="show-all-btn" onClick={showAll} disabled={loadingMore}>
              Show all
            </button>
          </div>
        )}

        <h2 className="section-title">Add a word</h2>
        <SubmitForm onCreated={handleCreated} />
      </div>
    </div>
  );
}