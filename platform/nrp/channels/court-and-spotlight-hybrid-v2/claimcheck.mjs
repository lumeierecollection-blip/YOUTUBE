// Scout helper: runs the v2 claim gate on its own and saves each source's normalised text, so exact phrases can be
// checked before a full render. Never fails the job; the full render runs the same gate again and stops on a miss.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { verifyClaims, fetchSource } from "../../lib/claims.mjs";
import * as story from "./story.mjs";
const out = process.argv[2]; mkdirSync(out, { recursive: true });
for (const [k, s] of Object.entries(story.SOURCES)) {
  try { writeFileSync(join(out, `source-${k}.txt`), await fetchSource(s.url)); } catch (e) { writeFileSync(join(out, `source-${k}.txt`), "UNREACHABLE " + e.message); }
}
try { await verifyClaims({ sources: story.SOURCES, claims: story.CLAIMS, outFile: join(out, "claim-gate.json") }); console.log("claim gate passed"); }
catch (e) { console.log(String(e.message)); writeFileSync(join(out, "claim-gate-error.txt"), String(e.message)); }
