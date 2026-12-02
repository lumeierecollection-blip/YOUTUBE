import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { toUnits, checkSpokenOpening, checkOpeningNamesSubject, firstSentence, asrWordsFrom } from "../gate-opening.mjs";

const words = (s) => s.toLowerCase().replace(/[^a-z0-9. -]/g, "").replace(/-/g, " ").split(/\s+/).filter(Boolean);

test("spoken numbers fold into one unit; 'one of' is not a figure", () => {
  assert.deepEqual(toUnits(words("Forty-five point six percent")), ["45.6", "percent"]);
  assert.deepEqual(toUnits(words("twelve thousand seven hundred and four matches")), ["12704", "matches"]);
  assert.deepEqual(toUnits(words("one of its points")), ["1", "of", "its", "points"]);
});

const VO = "Forty-five point six percent. That is how often the home team won, across all twelve thousand seven hundred and four Premier League matches.";
const asr = (s) => s.split(" ").map((w, i) => [w, i * 0.4]);

test("DIR-04 fails when the opening figure is missing from the audio (the 2fpY-wOByro defect) and passes when it is spoken", () => {
  const published = checkSpokenOpening(VO, asr("That is how often the home team won across all 12 704 Premier League matches"));
  assert.equal(published.ok, false);
  assert.deepEqual(published.missing, ["45.6", "percent"]);
  const repaired = checkSpokenOpening(VO, asr("45.6% That is how often the home team won across all 12 704"));
  assert.equal(repaired.ok, true, JSON.stringify(repaired));
  const spelled = checkSpokenOpening(VO, asr("Forty-five point six percent That is how often the home team won"));
  assert.equal(spelled.ok, true);
});

test("DIR-04 only counts words heard inside the first 10 seconds and allows one miss", () => {
  const late = checkSpokenOpening("Alpha beta gamma delta epsilon zeta eta theta iota", [["alpha", 0], ["beta", 1], ["gamma", 2], ["delta", 3], ["epsilon", 4], ["zeta", 5], ["eta", 6], ["theta", 12]]);
  assert.equal(late.ok, true);
  assert.deepEqual(late.missing, ["theta"]);
  const two = checkSpokenOpening("Alpha beta gamma delta epsilon zeta eta theta", [["alpha", 0], ["beta", 1], ["gamma", 2], ["delta", 3], ["epsilon", 4], ["zeta", 5], ["eta", 11], ["theta", 12]]);
  assert.equal(two.ok, false);
});

test("DIR-05 first sentence must name the subject; a figure alone fails and is reported as such", () => {
  const bad = checkOpeningNamesSubject("Why Do Home Teams Win So Much?", VO);
  assert.equal(bad.ok, false);
  assert.equal(bad.figure_without_subject, true);
  assert.equal(firstSentence(VO), "Forty-five point six percent.");
  const good = checkOpeningNamesSubject("Why Do Home Teams Win So Much?", "Home teams win 45.6% of Premier League matches, and nobody agrees why.");
  assert.equal(good.ok, true);
  const noFigure = checkOpeningNamesSubject("How Russia Ended Up Owning a Piece of Germany", "On the border between Poland and Lithuania there is one stretch of land NATO fears.");
  assert.equal(noFigure.ok, false);
  assert.equal(noFigure.figure_without_subject, false);
});

test("the published 2fpY-wOByro audio fails DIR-04 against its own script (evidence file)", { skip: !existsSync("reports/youtube-director/evidence/asr/2fpY-wOByro.json") }, () => {
  const r = checkSpokenOpening(VO, asrWordsFrom(JSON.parse(readFileSync("reports/youtube-director/evidence/asr/2fpY-wOByro.json", "utf8"))));
  assert.equal(r.ok, false);
});
