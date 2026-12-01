// Thumbnail stage for the active Rival Lines storyboard engine.
// Reference principle (intrcpt KRiP6lrk-gQ / FMS): one authentic focal image,
// one dominant number, one short curiosity line, one directional indicator,
// maximum ~4 words of headline text, legible at ~320px wide.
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
const SPLIT = 664;            // left text panel width
const PW = W - SPLIT;         // right photo width

// Right half: authentic penalty still (illustrative, not a named incident).
const photo = await sharp(still)
  .resize(PW, H, { fit: "cover", position: "centre" })
  .modulate({ saturation: 1.05, brightness: 1.02 })
  .png()
  .toBuffer();

// Subtle bottom scrim so the small credit stays legible over the grass.
const scrim = Buffer.from(`<svg width="${PW}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.66" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.52"/></linearGradient></defs>
  <rect width="${PW}" height="${H}" fill="url(#g)"/>
</svg>`);

const svg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <!-- thin separator -->
  <rect x="${SPLIT - 5}" y="0" width="5" height="${H}" fill="#F2C14E"/>
  <!-- left text panel -->
  <text x="50" y="86" fill="#F2C14E" font-family="DejaVu Sans,Arial,sans-serif" font-size="25" font-weight="700" letter-spacing="5">PENALTY xG</text>
  <text x="40" y="256" fill="#FFFFFF" font-family="DejaVu Sans,Arial,sans-serif" font-size="184" font-weight="900">0.79</text>
  <text x="50" y="318" fill="#D8E2DF" font-family="DejaVu Sans,Arial,sans-serif" font-size="30" font-weight="700" letter-spacing="1">OPEN PLAY <tspan fill="#8FA8A0">0.61</tspan></text>
  <!-- directional indicator under the number, like the reference -->
  <path d="M 110 462 C 210 525, 320 500, 400 440" fill="none" stroke="#E4572E" stroke-width="13" stroke-linecap="round"/>
  <path d="M 375 430 L 410 412 L 388 453 Z" fill="#E4572E"/>
  <text x="44" y="532" fill="#FFFFFF" font-family="DejaVu Sans,Arial,sans-serif" font-size="80" font-weight="900">TOO EASY?</text>
  <text x="48" y="662" fill="#F2C14E" font-family="DejaVu Sans,Arial,sans-serif" font-size="23" font-weight="700" letter-spacing="3">ONE CHANCE / TWO VALUES</text>
  <text x="890" y="704" fill="#FFFFFF" fill-opacity="0.8" font-family="DejaVu Sans,Arial,sans-serif" font-size="16">RIVAL LINES / CC BY-SA FOOTAGE</text>
</svg>`);

await sharp({ create: { width: W, height: H, channels: 4, background: "#0B3D2E" } })
  .composite([
    { input: photo, left: SPLIT, top: 0 },
    { input: scrim, left: SPLIT, top: 0 },
    { input: svg, left: 0, top: 0 },
  ])
  .png().toFile(out);

const spec = {
  video: "one-chance-two-values",
  focal_point: "real penalty still from rights-verified Wikimedia Commons clip (illustrative, not a named incident)",
  text: ["PENALTY xG", "0.79", "OPEN PLAY 0.61", "TOO EASY?", "ONE CHANCE / TWO VALUES"],
  reference_principles: ["single authentic focal image", "one dominant number", "short curiosity line", "red directional indicator", "legible at 320px wide"],
  output: path.relative(root, out),
};
fs.writeFileSync(path.join(jobDir, "thumbnail-spec.json"), JSON.stringify(spec, null, 2) + "\n");
console.log(`[rival-lines] thumbnail: ${out}`);
