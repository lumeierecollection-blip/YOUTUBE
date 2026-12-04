// Narration word lookup shared by the node-side spec (which places sound effects) and the Remotion composition (which places motion), so both read the same frames.
export const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
/** Flat word list with end frames from the timeline captions (global frames). */
export const flatWords = (captions) => captions.flatMap((c) => c.words.map((w, i) => ({ text: w.text, from: w.from, end: c.words[i + 1] ? c.words[i + 1].from : c.to })));
/** The nth word equal to `token` with from <= start < to. Throws if the narration does not contain it, so a cue can never silently drift. */
export function findWord(words, token, { from = 0, to = 1e9, nth = 0 } = {}) {
  let n = 0;
  for (const w of words) if (w.from >= from && w.from < to && norm(w.text) === norm(token) && n++ === nth) return w;
  throw new Error(`cue word "${token}" (#${nth}) not found between frames ${from} and ${to}`);
}
