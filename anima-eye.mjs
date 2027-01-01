// Anima's shaded eye cutaway (MIT) written out as an SVG asset
import fs from "fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const m = await import(pathToFileURL(resolve(process.argv[2], "kit/icons/soft-physiology-systems.mjs")));
let svg = m.eye();
if (typeof svg !== "string") svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svg.w} ${svg.h}" width="${svg.w * 4}" height="${svg.h * 4}">${svg.inner}</svg>`;
fs.writeFileSync("public/eye.svg", svg);
console.log("eye svg", svg.length, svg.slice(0, 160));
