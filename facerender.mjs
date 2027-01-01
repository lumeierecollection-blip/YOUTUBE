// renders the first three seconds in a few ticker settings so the real visual analyzer can be run on them
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
const serveUrl = await bundle({ entryPoint: "src/index.jsx" });
const data = JSON.parse(fs.readFileSync("build/data.json"));
fs.mkdirSync("facetest", { recursive: true });
for (const [speed, dim] of [[300, 0.74], [450, 0.74], [450, 0.55], [700, 0.55]]) {
  const inputProps = { channel: "rl", words: [{ text: "Did", start: 9, end: 9.5, sentence: 0 }], cuts: [0], seconds: 4.4, data: { ...data, tk: { speed, dim } } };
  fs.mkdirSync("public", { recursive: true });
  const composition = await selectComposition({ serveUrl, id: "Film", inputProps, chromiumOptions: { gl: "swangle" } });
  await renderMedia({ serveUrl, composition, inputProps, codec: "h264", crf: 20, muted: true, frameRange: [0, 89], outputLocation: `facetest/${speed}_${Math.round(dim * 100)}.mp4`, chromiumOptions: { gl: "swangle" } });
}
