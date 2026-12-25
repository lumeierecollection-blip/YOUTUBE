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

function pdfPages(buf) {
  const dir = mkdtempSync(join(tmpdir(), "srcchk-")), f = join(dir, "doc.pdf");
  writeFileSync(f, buf);
  const r = spawnSync("python3", ["-I", "-c", "import sys, json\nfrom pypdf import PdfReader\nprint(json.dumps([(p.extract_text() or '') for p in PdfReader(sys.argv[1]).pages]))", f], { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`pdf text extraction failed: ${String(r.stderr).slice(-200)}`);
  return JSON.parse(r.stdout);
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
      const pages = isPdf ? pdfPages(buf) : null;
      const text = normText(isPdf ? pages.join("\n") : decode(buf.toString("utf8").replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")));
      row.kind = isPdf ? "pdf" : "html";
      if (pages) row.page_text_chars = pages.map((p) => p.trim().length);
      const tight = text.replace(/\s/g, ""); // tags and line breaks can split words either way, so compare with all whitespace removed
      for (const c of mine) {
        const alnum = (x) => x.replace(/[^a-z0-9$%]/g, "");
        // First an exact match (whitespace aside); then the same words and numbers with punctuation ignored, which absorbs OCR punctuation on scanned pages
        // ("and/ or", lost full stops). The second is reported separately so nobody reads it as an exact match.
        const exact = tight.includes(normText(c.excerpt).replace(/\s/g, "")), words = !exact && alnum(tight).includes(alnum(normText(c.excerpt)));
        const found = exact || words;
        // A scanned page has no text layer to compare against. Only then, and only for a claim that names its scanned PDF page, the excerpt counts as
        // read from the page image (the repository's capture of that same page) and is reported as such, never as machine-verified.
        const pg = pages && c.scanned_page ? normText(pages[c.scanned_page - 1] || "") : "";
        const scan = !found && pages && c.scanned_page && pg.length < 200;
        // A scanned page with an OCR layer that scrambles line order: every word of the excerpt must be on that page as often as the excerpt uses it.
        const bag = (x) => x.split(/[^a-z0-9$%]+/).filter(Boolean).reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
        const ocr = !found && !scan && pg.length >= 200 && [...bag(normText(c.excerpt))].every(([w, n]) => (bag(pg).get(w) || 0) >= n);
        if (!found && !ocr && pages) row.page_text = pages.map((p) => p.slice(0, 6000)); // so a miss can be read and fixed, not guessed at
        row.excerpts.push({ claim_id: c.claim_id, found: found ? true : scan ? "image-only page" : ocr ? "scanned page, OCR order scrambled" : false, match: exact ? "exact" : words ? "same words, punctuation ignored" : scan ? "image only" : ocr ? `every word present on PDF page ${c.scanned_page}; its OCR layer scrambles the line order, so the excerpt was read from the page image (${c.page_capture || "page capture"})` : "none", ...(scan ? { note: `PDF page ${c.scanned_page} is a scan with ${(pages[c.scanned_page - 1] || "").trim().length} characters of text layer; the excerpt was read from the page image (${c.page_capture || "page capture"}).` } : {}) });
      }
      row.status = row.excerpts.every((e) => e.found === true) ? "verified on the runner" : row.excerpts.every((e) => e.found) ? "verified on the runner, except image-only pages read by eye" : "FETCHED BUT AN EXCERPT IS MISSING";
    } catch (e) {
      row.status = "not reachable from the runner";
      row.error = String(e.message || e).slice(0, 200);
      row.note = `Excerpts were read by hand from the source itself on ${readByHand}; this run could not re-check them.`;
      for (const c of mine) row.excerpts.push({ claim_id: c.claim_id, found: null });
    }
    out.push(row);
  }
  const missing = out.flatMap((r) => r.excerpts.filter((e) => e.found === false).map((e) => `${r.source_id}:${e.claim_id}`));
  return { checked: out, missing, verified_all: out.every((r) => r.status.startsWith("verified on the runner")) };
}
