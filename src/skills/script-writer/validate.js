// Script Writer validation: word counts, duration estimates and the thresholds
// they are checked against. Pure functions only, so they can be unit-tested
// (see validate.test.js) without touching channel config or research files.
//
// Rules (platform/seven/SCRIPT-STANDARD.md, section 3, and WORKFLOW.md):
//   Shorts   - duration, not words, is the limit. Estimated seconds =
//              words / measured WPM of the channel's locked voice * 60.
//              > 35.0 s FAILS (non-zero exit), > 32 s warns, < 15 s warns.
//              Word counts are reported, never targeted: no message ever
//              asks for more words.
//   Longform - WORKFLOW.md documents a 1,000-1,200 word target band. The
//              check accepts a tolerance of 900-1,300 words around it, and
//              the messages report both numbers so they always agree with
//              the check. Outside the tolerance is a warning, as before.

export const SHORTS_LIMITS = Object.freeze({
  failAboveSeconds: 35.0,
  warnAboveSeconds: 32.0,
  warnBelowSeconds: 15.0,
});

export const LONGFORM_WORDS = Object.freeze({
  targetMin: 1000,
  targetMax: 1200,
  toleranceMin: 900,
  toleranceMax: 1300,
});

// Generic per-style pacing from WORKFLOW.md. Only a fallback: the channel
// voices actually measure ~136-200 wpm, so an estimate from these numbers is
// flagged as unreliable whenever it is used.
export const STYLE_WPM = Object.freeze({
  'cinematic-documentary': 135,
  'minimal': 155,
  'motion-graphics': 145,
});
export const DEFAULT_STYLE_WPM = 140;

export function wordCount(text) {
  return String(text || '').split(/\s+/).filter(Boolean).length;
}

function positiveNumber(value) {
  const n = typeof value === 'string' ? Number(value.trim()) : value;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : null;
}

// Templates hard-code each section's word_count as a planning figure, so the
// old total (the sum of those figures) never reflected the narration actually
// written. Count the voiceover text instead; keep the template figure as
// word_count_target where it differs, for reference only.
export function countSectionWords(sections) {
  let total = 0;
  for (const section of sections) {
    const actual = wordCount(section.voiceover);
    if (typeof section.word_count === 'number' && section.word_count !== actual) {
      section.word_count_target = section.word_count;
    }
    section.word_count = actual;
    total += actual;
  }
  return total;
}

// Picks the WPM used for the duration estimate, most specific first:
//   1. explicit --wpm on the command line
//   2. voice_wpm on the research file (per-video override)
//   3. voice_wpm on the channel config entry (the locked channel voice)
//   4. generic style WPM, with a warning that the estimate is unmeasured
export function resolveWpm({ cliWpm, research, channel, style } = {}) {
  const candidates = [
    ['--wpm', cliWpm],
    ['research.voice_wpm', research && research.voice_wpm],
    ['channel.voice_wpm', channel && channel.voice_wpm],
  ];
  for (const [source, value] of candidates) {
    const wpm = positiveNumber(value);
    if (wpm) return { wpm, source, measured: true, warning: null };
  }
  const wpm = STYLE_WPM[style] || DEFAULT_STYLE_WPM;
  return {
    wpm,
    source: `style:${style || 'unknown'}`,
    measured: false,
    warning:
      `No measured voice WPM (pass --wpm or set voice_wpm); estimating with the generic ` +
      `${style || 'default'} rate of ${wpm} wpm. The channel voices measure ~136-200 wpm, ` +
      `so this duration estimate may be wrong.`,
  };
}

// Seconds, to one decimal place.
export function estimateSeconds(words, wpm) {
  if (!positiveNumber(wpm)) throw new Error(`Invalid WPM: ${wpm}`);
  return Math.round((words / wpm) * 600) / 10;
}

export function formatDuration(seconds) {
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

// Returns { errors, warnings }. errors make the run exit non-zero.
export function checkLength({ format, words, seconds }) {
  const errors = [];
  const warnings = [];

  if (format === 'shorts') {
    const est = `${seconds.toFixed(1)} s estimated from ${words} words`;
    if (seconds > SHORTS_LIMITS.failAboveSeconds) {
      errors.push(
        `Shorts narration too long: ${est} (hard limit ${SHORTS_LIMITS.failAboveSeconds.toFixed(1)} s). ` +
        `Cut lines that do not serve the central question.`
      );
    } else if (seconds > SHORTS_LIMITS.warnAboveSeconds) {
      warnings.push(
        `Shorts narration near the limit: ${est} (aim 25-32 s, hard limit ` +
        `${SHORTS_LIMITS.failAboveSeconds.toFixed(1)} s). Measure the rendered narration.`
      );
    }
    if (seconds < SHORTS_LIMITS.warnBelowSeconds) {
      warnings.push(
        `Shorts narration short: ${est} (repo floor ${SHORTS_LIMITS.warnBelowSeconds} s). ` +
        `Check the story is complete; do not pad.`
      );
    }
    return { errors, warnings };
  }

  const { targetMin, targetMax, toleranceMin, toleranceMax } = LONGFORM_WORDS;
  const band = `target ${targetMin}-${targetMax} words, accepted ${toleranceMin}-${toleranceMax}`;
  if (words < toleranceMin) {
    warnings.push(
      `Script short: ${words} words (${band}). Check the story is complete; do not pad.`
    );
  } else if (words > toleranceMax) {
    warnings.push(`Script too long: ${words} words (${band}). Cut what does not serve the question.`);
  }
  return { errors, warnings };
}

// Hook, CTA and connector checks plus the length rules. Returns { errors, warnings }.
export function qualityCheck(script, format, { seconds } = {}) {
  const warnings = [];

  const hook = script.sections.find(s => s.id === 'hook');
  if (hook) {
    const hookWords = wordCount(hook.voiceover);
    if (format === 'shorts') {
      if (hookWords > 25) warnings.push(`Shorts hook too long: ${hookWords} words (max ~25)`);
    } else {
      if (hookWords > 65) warnings.push(`Hook too long: ${hookWords} words (max ~65)`);
    }
    if (/^(So|Now|And|Welcome|Hello)/i.test(hook.voiceover || '')) {
      warnings.push('Hook starts with weak word (So/Now/And/Welcome/Hello)');
    }
  }

  const ctaCount = [script.cta_primary, script.cta_secondary].filter(Boolean).length;
  if (ctaCount > 2) warnings.push(`Too many CTAs: ${ctaCount} (max 2)`);

  for (const section of script.sections) {
    if (/^(So,|Now,|And,)/i.test(section.voiceover || '')) {
      warnings.push(`Section "${section.id}" starts with weak connector`);
    }
  }

  const length = checkLength({
    format,
    words: script.total_words,
    seconds: seconds ?? script.estimated_duration_seconds,
  });
  return { errors: length.errors, warnings: [...warnings, ...length.warnings] };
}

// node run.js <channel-id> [topic-slug] [--format longform|shorts] [--wpm N]
export function parseArgs(argv) {
  const positional = [];
  let format = 'longform';
  let wpm = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--format') format = argv[++i];
    else if (a.startsWith('--format=')) format = a.slice('--format='.length);
    else if (a === '--wpm') wpm = argv[++i];
    else if (a.startsWith('--wpm=')) wpm = a.slice('--wpm='.length);
    else positional.push(a);
  }
  return { channelId: positional[0] || null, slug: positional[1] || null, format, wpm };
}
