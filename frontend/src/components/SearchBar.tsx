import { useMemo, useState } from "react";
import { blendWord } from "../lib/blend";

export default function SearchBar({
  onSearch,
}: {
  onSearch: (query: string) => void;
}) {
  const [value, setValue] = useState("");
  const preview = useMemo(() => blendWord(value), [value]);

  return (
    <div className="search-wrap">
      <div className="search-input-row">
        <input
          type="text"
          placeholder="Look up a word…"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onSearch(e.target.value);
          }}
          aria-label="Search Irfanary"
        />
        <span className="go-icon">↵ enter</span>
      </div>
      {preview.blended && (
        <div className="live-preview">
          would become <span className="headword">{preview.blended}</span>
        </div>
      )}
    </div>
  );
}
