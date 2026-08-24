import { WordEntry } from "../lib/api";
import WordCard from "./WordCard";

export default function BrowseAll({
  entries,
  loading,
  onUpdated,
}: {
  entries: WordEntry[];
  loading: boolean;
  onUpdated?: (entry: WordEntry) => void;
}) {
  if (loading) {
    return <p className="empty-state">Loading the dictionary…</p>;
  }

  if (entries.length === 0) {
    return <p className="empty-state">No entries yet — be the first to add one below.</p>;
  }

  return (
    <div>
      {entries.map((entry) => (
        <WordCard key={entry.id} entry={entry} onUpdated={onUpdated} />
      ))}
    </div>
  );
}