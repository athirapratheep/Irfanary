import { useEffect, useRef, useState } from "react";

export default function Typewriter({
  text,
  speedMs = 22,
}: {
  text: string;
  speedMs?: number;
}) {
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // Guard against double-invocation in React StrictMode dev runs.
    if (started.current) return;
    started.current = true;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setShown(text);
      setDone(true);
      return;
    }

    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(id);
        setDone(true);
      }
    }, speedMs);

    return () => clearInterval(id);
  }, [text, speedMs]);

  return (
    <span className={`typewriter${done ? " typewriter-done" : ""}`}>
      {shown}
      {!done && <span className="typewriter-cursor" aria-hidden="true" />}
    </span>
  );
}