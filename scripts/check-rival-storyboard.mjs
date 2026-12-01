import fs from "node:fs";
import { validateRivalLinesStoryboard } from "./rival-lines-storyboard.mjs";
const p = process.argv[2];
const doc = JSON.parse(fs.readFileSync(p, "utf8"));
const r = validateRivalLinesStoryboard(doc, { root: "C:\\Users\\user\\YOUTUBE\\.worktrees\\rival-reference", requireFiles: true });
console.log(JSON.stringify(r, null, 2));
if (!r.ok) process.exit(1);
