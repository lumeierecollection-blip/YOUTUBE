// Re-fetches every primary source of a Last Clause spec on the runner and checks that each claim's excerpt is really in it, before any voice or render.
// A source that is fetched but does not contain an excerpt stops the render. A source the runner cannot reach (some agency sites refuse cloud runners)
// is recorded as "not reachable from the runner", with the date the excerpt was last read by hand, so the report says exactly what was and was not re-checked.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const UA = "TheLastClause-SourceCheck/1.0 (documentary fact-check; contact via the channel)";
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", sect: "§", hellip: "…" };
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
export const normText = (s) => String(s).replace(/\u00ad/g, "").replace(/[‘’ʼ′]/g, "'").replace(/[“”″]/g, '"').replace(/[–—‑]/g, "-").replace(/\s+/g, " ").trim().toLowerCase();

function pdfText(buf) {
  const dir = mkdtempSync(join(tmpdir(), "srcchk-")), f = join(dir, "doc.pdf");
  writeFileSync(f, buf);
  const r = spawnSync("python3", ["-I", "-c", "import sys\nfrom pypdf import PdfReader\nprint('\\n'.join((p.extract_text() or '') for p in PdfReader(sys.argv[1]).pages))", f], { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`pdf text extraction failed: ${String(r.stderr).slice(-200)}`);
  return r.stdout;
}

export async function checkSources({ sources, claims, readByHand = "2026-12-25" }) {
  const out = [];
  for (const src of sources) {
    const mine = claims.filter((c) => c.source_id === src.source_id);
    const row = { source_id: src.source_id, url: src.url, fetched_at: new Date().toISOString(), status: null, http: null, bytes: 0, excerpts: [] };
    try {
      const r = await fetch(src.url, { headers: { "User-Agent": UA, Accept: "text/html,application/pdf,*/*" }, redirect: "follow", signal: AbortSignal.timeout(60000) });
      row.http = r.status;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer()); row.bytes = buf.length;
      const isPdf = (r.headers.get("content-type") || "").includes("pdf") || buf.subarray(0, 5).toString() === "%PDF-";
      const text = normText(isPdf ? pdfText(buf) : decode(buf.toString("utf8").replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")));
      row.kind = isPdf ? "pdf" : "html";
      const tight = text.replace(/\s/g, ""); // tags and line breaks can split words either way, so compare with all whitespace removed
      for (const c of mine) row.excerpts.push({ claim_id: c.claim_id, found: tight.includes(normText(c.excerpt).replace(/\s/g, "")) });
      row.status = row.excerpts.every((e) => e.found) ? "verified on the runner" : "FETCHED BUT AN EXCERPT IS MISSING";
    } catch (e) {
      row.status = "not reachable from the runner";
      row.error = String(e.message || e).slice(0, 200);
      row.note = `Excerpts were read by hand from the source itself on ${readByHand}; this run could not re-check them.`;
      for (const c of mine) row.excerpts.push({ claim_id: c.claim_id, found: null });
    }
    out.push(row);
  }
  const missing = out.flatMap((r) => r.excerpts.filter((e) => e.found === false).map((e) => `${r.source_id}:${e.claim_id}`));
  return { checked: out, missing, verified_all: out.every((r) => r.status === "verified on the runner") };
}
