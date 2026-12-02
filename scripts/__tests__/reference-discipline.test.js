import test from "node:test";
import assert from "node:assert/strict";
import { designatedFromReferences, referencesNamedIn, checkEpisodes, checkIdentity, runAll } from "../gate-reference-discipline.mjs";

const md = [
  "| Channel (ours) | Reference channel | Video id | Title | Note |",
  "|---|---|---|---|---|",
  "| Hidden Past | RealLifeLore | WiRLNEl-4bk | Why Nepal | |",
  "| Rival Lines | Football Made Simple | N8PZt_9_adI | Flick | |",
].join("\n");

test("designated channels are read from the REFERENCES table", () => {
  const d = designatedFromReferences(md);
  assert.deepEqual([...d["Hidden Past"]], ["RealLifeLore"]);
  assert.deepEqual([...d["Rival Lines"]], ["Football Made Simple"]);
});

test("reference names are found in CLONE, Structure reference and owner-approved lines", () => {
  const t = [
    '// CLONE of Epic History TV, "Austerlitz" (bhQe2cjr5XQ)',
    'X: { title: "Structure reference (not a fact source): intrcptProductions, Left-Footed", url: "u" },',
    "// Formula taken from the owner-approved reference (Simba FC, \"How An Unknown\", oFcltk1xL4M)",
  ].join("\n");
  assert.deepEqual(referencesNamedIn(t).sort(), ["Epic History TV", "Simba FC", "intrcptProductions"]);
});

test("a new episode naming a non-designated reference fails; a designated one passes; a recorded exception is reported not hidden", () => {
  const d = designatedFromReferences(md);
  const bad = checkEpisodes([{ file: "rival-lines-new.mjs", text: '// CLONE of intrcptProductions, "x" (abc)' }], d);
  assert.equal(bad.problems.length, 1);
  assert.match(bad.problems[0], /DIR-01/);
  assert.equal(checkEpisodes([{ file: "rival-lines-new.mjs", text: '// CLONE of Football Made Simple, "x" (abc)' }], d).problems.length, 0);
  const ex = checkEpisodes([{ file: "rival-lines-old.mjs", text: '// CLONE of intrcptProductions, "x"' }], d, [{ episode: "rival-lines-old.mjs", reference_channel: "intrcptProductions", approved_by_owner: false }]);
  assert.equal(ex.problems.length, 0);
  assert.equal(ex.excepted[0].approved_by_owner, false);
});

test("channels outside Hidden Past and Rival Lines are not checked", () => {
  const d = designatedFromReferences(md);
  assert.equal(checkEpisodes([{ file: "ai-tested-x.mjs", text: "// CLONE of Somebody, x" }], d).problems.length, 0);
});

test("Hidden Past identity blocks must be equal and name the designated channel", () => {
  const d = designatedFromReferences(md);
  const id = { designated_reference_channel: "RealLifeLore" };
  const cfg = (over = {}) => ({
    channels: [{ channel_name: "Hidden Past", identity: id }],
    registry: { channels: [{ key: "hidden-past", identity: id }] },
    formats: { channels: { "hidden-past": { identity: id, references: [{ channel: "RealLifeLore", designated: true }, { channel: "This Is History", designated: false }] }, "rival-lines": { references: [{ channel: "Football Made Simple", designated: true }] } } },
    v2: { "hidden-past": { identity: id } },
    ...over,
  });
  assert.deepEqual(checkIdentity(cfg(), d), []);
  assert.ok(checkIdentity(cfg({ v2: { "hidden-past": { identity: { designated_reference_channel: "RealLifeLore", extra: 1 } } } }), d).some((p) => /DIR-02/.test(p)));
  assert.ok(checkIdentity(cfg({ v2: { "hidden-past": {} } }), d).some((p) => /no identity block/.test(p)));
  const wrongMark = cfg();
  wrongMark.formats.channels["hidden-past"].references[1].designated = true;
  assert.ok(checkIdentity(wrongMark, d).some((p) => /DIR-03/.test(p)));
});

test("the repository as it stands passes the gate", () => {
  const r = runAll(".");
  assert.deepEqual(r.problems, []);
  assert.ok(r.excepted.every((x) => x.approved_by_owner === false), "recorded exceptions must stay visibly unapproved until the owner decides");
});
