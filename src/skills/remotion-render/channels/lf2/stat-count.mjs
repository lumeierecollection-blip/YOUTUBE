// The opening figure's count-up (IxStat in ix.jsx), as plain functions so the render, the stills timeline and scripts/gate-stat-consistency.mjs (DIR-06) all use the same maths.
// Remotion's Easing.out(Easing.exp) is 1 - 2^(-10 t), which stops at 0.99902, not 1: a value of 45.6 finished the ramp at 45.5555. That still rounds to 45.6, but a figure
// whose last digit sits near a rounding edge would settle one step low, and every frame before the end reads lower than the script. The curve is divided by its own end
// so the ramp finishes exactly on the value.
export const STAT_RAMP = { start: 10, end: 60 };
const END = 1 - 2 ** -10;

export function statProgress(f, { start, end } = STAT_RAMP) {
  const t = Math.min(1, Math.max(0, (f - start) / (end - start)));
  return (1 - 2 ** (-10 * t)) / END;
}

export const statNumber = (value, from, f, ramp = STAT_RAMP) => from + (value - from) * statProgress(f, ramp);
export const statText = ({ value, from = 0, decimals = 0, prefix = "", suffix = "" }, f, ramp = STAT_RAMP) => prefix + statNumber(value, from, f, ramp).toFixed(decimals) + suffix;

/** First frame at which the displayed text equals the final text (the figure the narration states), and the final text. */
export function statSettles(scene, ramp = STAT_RAMP) {
  const final = statText(scene, ramp.end + 1000, ramp);
  for (let f = 0; f <= ramp.end + 1000; f++) if (statText(scene, f, ramp) === final) return { frame: f, text: final };
  return { frame: null, text: final };
}
