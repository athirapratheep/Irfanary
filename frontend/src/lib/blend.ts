// The core of Irfanary: turn any word into an "irfan word".
//
// Rule 1 (overlap blend): if the end of "irfan" shares letters with the
// start of the word, splice them together at the overlap, but only if
// that leaves at least one letter of the word actually showing.
//   "another" -> shares "an" -> "irfan" + "other" -> "irfanother"
//
// Rule 2 (fallback blend): if there's no usable overlap, take "irf"
// (irfan minus "an") and glue it to the word with its first letter
// dropped.
//   "smile" -> "irf" + "mile" -> "irfmile"
//
// Rule 3 (degenerate guard): some short words (e.g. "fan", "an") are
// almost entirely contained inside "irfan" itself, so rules 1 and 2 can
// both collapse back to plain "irfan" with nothing of the original word
// left — not much of a joke. When that happens, put the whole word in
// front of "irfan" instead, so the pun reads as "word + irfan".
//   "fan" -> would collapse to "irfan" -> "fan" + "irfan" -> "fanirfan"
//
// markStart/markLen tell the UI exactly which slice of the blended word
// came from "irfan" itself, so it can be styled differently (stamped) —
// regardless of whether that slice sits at the front (the usual case) or
// the end (the degenerate-guard case).

const BASE = "irfan";
const CORE = BASE.slice(0, 3); // "irf"

export interface BlendResult {
  original: string;
  blended: string;
  markStart: number;
  markLen: number;
}

export function blendWord(rawWord: string): BlendResult {
  const word = rawWord.trim().toLowerCase().replace(/[^a-z]/g, "");

  if (!word) {
    return { original: "", blended: "", markStart: 0, markLen: 0 };
  }

  const maxOverlap = Math.min(BASE.length, word.length);
  let overlap = 0;
  for (let k = maxOverlap; k >= 1; k--) {
    if (BASE.slice(BASE.length - k) === word.slice(0, k)) {
      overlap = k;
      break;
    }
  }

  // Rule 1: overlap blend — only if it leaves some of the word visible.
  if (overlap > 0 && overlap < word.length) {
    return {
      original: word,
      blended: BASE + word.slice(overlap),
      markStart: 0,
      markLen: BASE.length,
    };
  }

  // Rule 2: fallback blend.
  const rest = word.length > 1 ? word.slice(1) : word;
  const fallback = CORE + rest;

  // Rule 3: degenerate guard — if the fallback (or the overlap case we
  // skipped) would just reproduce "irfan" itself, put the word in front
  // instead of dropping a letter: "fan" -> "fanirfan".
  if (fallback === BASE || fallback === word) {
    return {
      original: word,
      blended: word + BASE,
      markStart: word.length,
      markLen: BASE.length,
    };
  }

  return {
    original: word,
    blended: fallback,
    markStart: 0,
    markLen: CORE.length,
  };
}