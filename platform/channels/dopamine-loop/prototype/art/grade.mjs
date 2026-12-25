// Night grade applied over a finished frame: darken everything toward blue-grey, then add light back where it comes from.
import { W, H, rgba, glow } from "./kit.mjs";
export function grade(c, { dark = 0.55, tint = "#566175", lights = [] } = {}) {
  c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = tint; c.globalAlpha = dark; c.fillRect(0, 0, W, H); c.restore();
  for (const l of lights) glow(c, l.x, l.y, l.r, l.col, l.a, "screen");
}
