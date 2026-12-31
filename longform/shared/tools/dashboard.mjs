// Build production/longform/DASHBOARD.md from production/longform/status/<slug>.json on every longform/* branch (needs gh).
// node longform/shared/tools/dashboard.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";

const R = "lumeierecollection-blip/YOUTUBE";
const gh = (args) => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const branches = gh(["api", `repos/${R}/git/matching-refs/heads/longform/`, "--jq", ".[].ref"]).split("\n").filter(Boolean).map((r) => r.replace("refs/heads/", ""));
const rows = [], detail = [];
const cell = (v) => String(v ?? "").replace(/\|/g, "/").replace(/\s+/g, " ");
for (const b of branches) {
  const slug = b.split("/")[1];
  let s;
  try {
    s = JSON.parse(Buffer.from(gh(["api", `repos/${R}/contents/production/longform/status/${slug}.json?ref=${b}`, "--jq", ".content"]), "base64").toString("utf8"));
  } catch {
    continue;
  }
  let runs = [];
  try { runs = JSON.parse(gh(["run", "list", "-R", R, "--branch", b, "--limit", "20", "--json", "databaseId,workflowName,status,conclusion"])).filter((r) => r.workflowName.startsWith("lf-")).slice(0, 2); } catch { /* runs are optional */ }
  rows.push(`| ${cell(s.channel || slug)} | ${cell(s.stage)} | ${cell(s.next)} | ${runs.map((r) => `[${r.databaseId}](https://github.com/${R}/actions/runs/${r.databaseId}) ${r.conclusion || r.status}`).join("<br>")} | ${(s.blockers || []).length} | ${cell(s.updated)} |`);
  detail.push(`## ${s.channel || slug} (\`${b}\`)`, "", `Done: ${(s.done || []).map(cell).join("; ") || "-"}`, "",
    `Artifacts: ${(s.artifacts || []).map((a) => cell(typeof a === "string" ? a : JSON.stringify(a))).join("; ") || "-"}`, "",
    ...((s.blockers || []).length ? ["Blockers:", ...s.blockers.map((x) => `- ${cell(typeof x === "string" ? x : JSON.stringify(x))}`), ""] : []));
}
mkdirSync("production/longform", { recursive: true });
writeFileSync("production/longform/DASHBOARD.md", ["# Long-form run dashboard", "", `Built ${new Date().toISOString().slice(0, 16)}Z from the status files on the longform/* branches.`, "",
  "| Channel | Stage | Next | Latest runs | Blockers | Updated |", "|---|---|---|---|---|---|", ...rows, "", ...detail].join("\n"));
console.log(`${rows.length} status files from ${branches.length} branches`);
