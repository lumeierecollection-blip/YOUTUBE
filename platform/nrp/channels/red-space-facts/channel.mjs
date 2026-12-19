import { cpSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// Red Space Facts: cinematic scientific space documentary. Sound: low suspense drone with rising hits at each camera flight,
// plus event-tied space effects (dolly riser, flight whooshes, clock ticks, dial chimes, sunrise swells, cloud-deck hiss).
export default {
  engines: ["axisrow/open-solar-system"],
  mood: "suspense",
  palette: "space",
  async stage({ EXP, extra }) {
    const dst = join(EXP, "vendor", "open-solar-system");
    mkdirSync(dst, { recursive: true });
    cpSync(join(extra["axisrow/open-solar-system"], "js"), join(dst, "js"), { recursive: true });
  },
};
