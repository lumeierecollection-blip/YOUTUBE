// Run: node --test src/skills/script-writer/validate.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SHORTS_LIMITS, LONGFORM_WORDS, wordCount, countSectionWords, resolveWpm,
  estimateSeconds, checkLength, qualityCheck, parseArgs,
} from './validate.js';

const shorts = (seconds) => checkLength({ format: 'shorts', words: 0, seconds });
const longform = (words) => checkLength({ format: 'longform', words, seconds: 0 });
const noAddWords = (msgs) => msgs.every(m => !/\badd\b.*\bwords?\b|\bmore words\b/i.test(m));

test('shorts: 35.0 s passes, 35.1 s fails', () => {
  assert.equal(SHORTS_LIMITS.failAboveSeconds, 35.0);
  assert.deepEqual(shorts(35.0).errors, []);
  assert.equal(shorts(35.1).errors.length, 1);
  assert.match(shorts(35.1).errors[0], /hard limit 35\.0 s/);
});

test('shorts: warns above 32 s, clean between 15 and 32 s', () => {
  assert.equal(shorts(32.0).warnings.length, 0);
  assert.equal(shorts(32.1).warnings.length, 1);
  assert.equal(shorts(32.1).errors.length, 0);
  assert.deepEqual(shorts(28), { errors: [], warnings: [] });
  assert.deepEqual(shorts(15.0), { errors: [], warnings: [] });
});

test('shorts: warns below 15 s and never asks for more words', () => {
  const r = shorts(14.9);
  assert.equal(r.errors.length, 0);
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0], /do not pad/);
  assert.ok(noAddWords([...r.warnings, ...shorts(40).errors, ...shorts(33).warnings]));
});

test('shorts: the old 60-200 word band no longer applies', () => {
  // 50 words at 180 wpm = 16.7 s: fine, though under the old 60-word minimum.
  assert.deepEqual(checkLength({ format: 'shorts', words: 50, seconds: estimateSeconds(50, 180) }),
    { errors: [], warnings: [] });
  // 110 words at 150 wpm = 44 s: fails, though inside the old 60-200 band.
  assert.equal(checkLength({ format: 'shorts', words: 110, seconds: estimateSeconds(110, 150) }).errors.length, 1);
});

test('estimateSeconds uses the given WPM, to one decimal', () => {
  assert.equal(estimateSeconds(90, 180), 30);
  assert.equal(estimateSeconds(100, 168), 35.7);
  assert.throws(() => estimateSeconds(90, 0));
});

test('resolveWpm: --wpm, then research, then channel voice_wpm, then style with a warning', () => {
  const channel = { voice_wpm: 170 };
  const research = { voice_wpm: 160 };
  assert.deepEqual(
    [resolveWpm({ cliWpm: '182', research, channel, style: 'minimal' }).wpm,
     resolveWpm({ research, channel, style: 'minimal' }).wpm,
     resolveWpm({ channel, style: 'minimal' }).wpm],
    [182, 160, 170]);
  const fallback = resolveWpm({ channel: {}, research: {}, style: 'motion-graphics' });
  assert.equal(fallback.wpm, 145);
  assert.equal(fallback.measured, false);
  assert.match(fallback.warning, /No measured voice WPM/);
  assert.equal(resolveWpm({ channel, style: 'minimal' }).warning, null);
  assert.equal(resolveWpm({ cliWpm: 'abc', channel, style: 'minimal' }).wpm, 170);
});

test('longform: messages state the same band the check uses', () => {
  assert.deepEqual(LONGFORM_WORDS, { targetMin: 1000, targetMax: 1200, toleranceMin: 900, toleranceMax: 1300 });
  for (const words of [900, 1000, 1100, 1200, 1300]) assert.deepEqual(longform(words).warnings, []);
  const short = longform(899).warnings;
  const long = longform(1301).warnings;
  assert.equal(short.length, 1);
  assert.equal(long.length, 1);
  for (const m of [...short, ...long]) assert.match(m, /target 1000-1200 words, accepted 900-1300/);
  assert.ok(noAddWords(short));
  assert.equal(longform(5000).errors.length, 0); // longform stays warn-only
});

test('countSectionWords counts the voiceover, not the template figure', () => {
  const sections = [
    { id: 'hook', word_count: 15, voiceover: 'One two three.' },
    { id: 'proof', word_count: 80, voiceover: 'Four five.' },
  ];
  assert.equal(countSectionWords(sections), 5);
  assert.equal(sections[0].word_count, 3);
  assert.equal(sections[0].word_count_target, 15);
  assert.equal(wordCount('  a  b\nc '), 3);
});

test('qualityCheck returns length errors separately from warnings', () => {
  const script = { sections: [{ id: 'hook', voiceover: 'In 1986 a dam failed.' }], total_words: 120 };
  const r = qualityCheck(script, 'shorts', { seconds: estimateSeconds(120, 150) });
  assert.equal(r.errors.length, 1);
  assert.deepEqual(r.warnings, []);
});

test('parseArgs handles flags in any position', () => {
  assert.deepEqual(parseArgs(['3', '--format', 'shorts', 'my-topic', '--wpm', '168']),
    { channelId: '3', slug: 'my-topic', format: 'shorts', wpm: '168' });
  assert.deepEqual(parseArgs(['--wpm=150', '2']),
    { channelId: '2', slug: null, format: 'longform', wpm: '150' });
});
