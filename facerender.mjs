// renders real hook frames in many framings, so facetest.py can run the detector on exact pixels
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
const serveUrl = await bundle({ entryPoint: "src/index.jsx" });
const data = JSON.parse(fs.readFileSync("build/data.json"));
fs.mkdirSync("facetest", { recursive: true });
fs.copyFileSync("build/data.json", "facetest/data.json");
const shots = { a: { frame: 20, h: [1000, 1100, 1200, 1340], top: [340, 460, 580] }, c: { frame: 75, h: [1000, 1200, 1600, 2000, 2300], top: [340, 500, 620] } };
for (const [shot, v] of Object.entries(shots))
  for (const h of v.h) for (const top of v.top) for (const x of [480, 540, 600]) {
    const inputProps = { channel: "rl", words: [{ text: "Did", start: 5, end: 5.5, sentence: 0 }], cuts: [0], seconds: 4, data: { ...data, tune: { h, top, x } } };
    const composition = await selectComposition({ serveUrl, id: "Film", inputProps, chromiumOptions: { gl: "swangle" } });
    await renderStill({ serveUrl, composition, inputProps, frame: v.frame, output: `facetest/${shot}_${h}_${top}_${x}.jpg`, imageFormat: "jpeg", chromiumOptions: { gl: "swangle" } });
  }
