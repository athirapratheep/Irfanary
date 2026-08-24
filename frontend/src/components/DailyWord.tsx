import { WordEntry } from "../lib/api";
import WordCard from "./WordCard";

export default function DailyWord({
  entry,
  onUpdated,
}: {
  entry: WordEntry | null;
  onUpdated?: (entry: WordEntry) => void;
}) {
  if (!entry) return null;

  return (
    <section>
      <span className="daily-ribbon">Word of the day</span>
      <WordCard entry={entry} onUpdated={onUpdated} />
    </section>
  );
}