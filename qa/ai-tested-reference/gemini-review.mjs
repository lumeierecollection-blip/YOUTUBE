// Read-only visual review of a rendered AI Tested Short against the reference spec.
// Sends the rendered contact sheet + our written spec to Gemini; never touches YouTube or secrets besides the env key.
import fs from "node:fs";
import path from "node:path";

const id = process.env.REVIEW_ID || "44";
const base = path.resolve(import.meta.dirname);
const repo = path.resolve(base, "..", "..");
const specPath = path.join(repo, "docs", "ai-tested", "reference-match", "REFERENCE-SPEC.md");
const sheetPath = path.join(base, `contact${id}.png`);
const outPath = path.join(base, `gemini-review-${id}.md`);
const key = process.env.GEMINI_API_KEY;

const spec = fs.existsSync(specPath) ? fs.readFileSync(specPath, "utf8").slice(0, 9000) : "Reference spec unavailable";
if (!fs.existsSync(sheetPath)) {
  fs.writeFileSync(outPath, `# Gemini review — Short ${id}\n\nUNAVAILABLE: rendered contact sheet not found (${sheetPath}).\n`);
  process.exit(0);
}
if (!key) {
  fs.writeFileSync(outPath, `# Gemini review — Short ${id}\n\nUNAVAILABLE: GEMINI_API_KEY was not provided to this job.\n`);
  process.exit(0);
}

const prompt = `You are an independent visual QA reviewer. Compare the supplied contact sheet from our rendered Short ${id} against this written reference specification. Do not knowingly flatter it. Score each axis 0-10, list concrete failures with timestamps/tiles, and give exactly three targeted corrections. Return Markdown with sections: SCORES (composition, typography, evidence_scale, motion, rhythm, reference_match), FAILURES, CORRECTIONS, VERDICT (pass/fail). Specification:\n${spec}`;
const body = {
  contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/png", data: fs.readFileSync(sheetPath).toString("base64") } }] }],
  generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
};
try {
  let res, j, lastStatus = 0, used = "none";
  const models = ["gemini-3.8-flash", "gemini-3.8-pro", "gemini-2.5-pro", "gemini-2.5-flash"];
  outer: for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
      });
      j = await res.json();
      lastStatus = res.status;
      used = model;
      if (res.ok) break outer;
      if (res.status === 404 || res.status === 400) break; // model not available to this key
      await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
    }
  }
  let text = j?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("\n") || "";
  // Current Gemini models prefer the Interactions API. Fall back to it when the
  // legacy generateContent path is retired or overloaded.
  if (!res?.ok) {
    for (const model of ["gemini-4-hydrogen", "gemini-4-carbon", "gemini-3.8-flash"]) {
      try {
        const ir = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key, "Api-Revision": "2026-05-20" },
          body: JSON.stringify({ model, input: [
            { type: "text", text: prompt },
            { type: "image", data: fs.readFileSync(sheetPath).toString("base64"), mime_type: "image/png" },
          ], generation_config: { thinking_level: "low" } }),
        });
        const ij = await ir.json();
        if (ir.ok) { text = ij.output_text || ij.interaction?.output_text || JSON.stringify(ij); used = `${model}/interactions`; res = { ok: true }; lastStatus = ir.status; break; }
        lastStatus = ir.status; used = `${model}/interactions`;
        if (ir.status !== 503) continue;
      } catch (e) { used = `${model}/interactions (error)`; }
    }
  }
  fs.writeFileSync(outPath, `# Gemini review — Short ${id}\n\nStatus: ${res?.ok ? "completed" : `API error ${lastStatus}`} · model: ${used}\n\n${text || JSON.stringify(j?.error || j || {}).slice(0, 2000)}\n`);
  console.log(`gemini review: ${res?.ok ? "completed" : `error ${lastStatus}`} (${used}) -> ${outPath}`);
} catch (e) {
  fs.writeFileSync(outPath, `# Gemini review — Short ${id}\n\nUNAVAILABLE: ${String(e).slice(0, 300)}\n`);
  console.log("gemini review unavailable:", String(e).slice(0, 200));
}
