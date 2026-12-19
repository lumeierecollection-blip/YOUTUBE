import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const repos = [["Third-Space-interactive/screen-demo", "main"], ["doorlessai/explainer-video", "main"], ["remotion-dev/remotion", "main"], ["remotion-dev/skills", "main"], ["bouclem/OpenAnimateMyMaps", "main"], ["Cele-san/vox-style-animation", "main"], ["andrewRowlinson/mplsoccer", "main"], ["JustPratiyush/huashu-art-motion", "main"], ["GovinduSasanka/opus-motion-library", "main"], ["locomotion-pro/locomotion", "main"], ["axisrow/open-solar-system", "main"], ["sanderblue/solar-system-threejs", "gh-pages"], ["mrdoob/three.js", "dev"], ["digin1/brain-threejs", "main"], ["bubblik525/head", "main"], ["Lee-AI-Lin/brain-atlas", "main"], ["mjohnsullivan/rive-by-example", "main"], ["rive-app/rive-use-cases", "main"]];
const gh = (p, jq) => execFileSync("gh", ["api", p, "--jq", jq], { encoding: "utf8", shell: false }).trim();
const out = { pinned_at: new Date().toISOString().slice(0, 10), note: "Pinned reference engines. license is the GitHub SPDX id. NO-LICENSE / NOASSERTION: technique may be studied, no code is copied into this repo; the engine may still be cloned and executed in CI as an unmodified third-party tool.", repos: {} };
for (const [r, b] of repos) {
  const [sha, date] = gh(`repos/${r}/commits/${b}`, '.sha+" "+.commit.committer.date').split(" ");
  out.repos[r] = { branch: b, sha, committed: date, license: gh(`repos/${r}`, '.license.spdx_id // "NO-LICENSE"'), url: "https://github.com/" + r };
}
writeFileSync("platform/nrp/ref-engines.json", JSON.stringify(out, null, 1));
console.log(Object.entries(out.repos).map(([k, v]) => `${k} ${v.sha.slice(0, 9)} ${v.license}`).join("\n"));
