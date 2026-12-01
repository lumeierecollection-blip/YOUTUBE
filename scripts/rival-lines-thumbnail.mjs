// Thumbnail stage for the active Rival Lines storyboard engine.
// Reference principle (intrcpt KRiP6lrk-gQ / FMS): one authentic focal image,
// one big number, one short curiosity line, one red hand-drawn indicator.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const jobDir = path.resolve(root, process.argv[2] || "data/rival-lines/penalties-reference-led-prepared");
const still = path.resolve(root, "data/rival-lines/penalties-reference-led/public/stills/penalty-still.png");
const out = path.join(jobDir, "thumbnail.png");
fs.mkdirSync(jobDir, { recursive: true });
if (!fs.existsSync(still)) throw new Error(`thumbnail still missing: ${still}`);

const W = 1280, H = 720;
const photo = await sharp(still).resize(W / 2, H, { fit: "cover", position: "attention" }).png().toBuffer();
const svg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="#0B3D2E"/>
  <rect x="${W / 2 - 4}" y="0" width="8" height="${H}" fill="#F2C14E"/>
  <text x="64" y="120" fill="#F2C14E" font-family="DejaVu Sans,Arial,sans-serif" font-size="28" font-weight="700" letter-spacing="5">PENALTY xG</text>
  <text x="56" y="300" fill="#FFFFFF" font-family="DejaVu Sans,Arial,sans-serif" font-size="180" font-weight="900">0.79</text>
  <text x="64" y="370" fill="#D8E2DF" font-family="DejaVu Sans,Arial,sans-serif" font-size="34" font-weight="700">OPEN PLAY</text>
  <text x="64" y="420" fill="#9FB3AC" font-family="DejaVu Sans,Arial,sans-serif" font-size="30">0.61</text>
  <path d="M 150 465 C 250 520, 380 500, 470 445" fill="none" stroke="#E4572E" stroke-width="14" stroke-linecap="round"/>
  <path d="M 445 455 L 485 437 L 462 480 Z" fill="#E4572E"/>
  <text x="58" y="560" fill="#FFFFFF" font-family="DejaVu Sans,Arial,sans-serif" font-size="62" font-weight="900">TOO EASY?</text>
  <text x="62" y="625" fill="#F2C14E" font-family="DejaVu Sans,Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="2">ONE CHANCE / TWO VALUES</text>
  <text x="660" y="690" fill="#FFFFFF" font-family="DejaVu Sans,Arial,sans-serif" font-size="22" opacity="0.75">RIVAL LINES / CC BY-SA FOOTAGE</text>
</svg>`);
await sharp({ create: { width: W, height: H, channels: 4, background: "#0B3D2E" } })
  .composite([{ input: photo, left: W / 2, top: 0 }, { input: svg, left: 0, top: 0 }])
  .png().toFile(out);
const spec = {
  video: "one-chance-two-values",
  focal_point: "real penalty still from rights-verified Wikimedia Commons clip (illustrative, not a named incident)",
  text: ["PENALTY xG", "0.79", "OPEN PLAY 0.61", "TOO EASY?", "ONE CHANCE / TWO VALUES"],
  reference_principles: ["single authentic focal image", "one dominant number", "short curiosity line", "red hand-drawn indicator", "legible at 320px wide"],
  output: path.relative(root, out),
};
fs.writeFileSync(path.join(jobDir, "thumbnail-spec.json"), JSON.stringify(spec, null, 2) + "\n");
console.log(`[rival-lines] thumbnail: ${out}`);
