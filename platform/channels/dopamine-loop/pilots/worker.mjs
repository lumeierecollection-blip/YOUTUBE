// One drawing worker: loads a pilot's film module and draws whole frames on request (frames are independent: film.draw is a pure function of time).
import { parentPort, workerData } from "node:worker_threads";
import { pathToFileURL } from "node:url";
import { shotAt } from "./timeline.mjs";
import v8 from "node:v8";
import vm from "node:vm";
v8.setFlagsFromString("--expose_gc"); const gc = vm.runInNewContext("gc");
const film = await import(pathToFileURL(workerData.film).href);
const tl = workerData.timeline;
await film.init(tl);
let n = 0;
const tick = () => new Promise((r) => setImmediate(r));
parentPort.on("message", async (m) => {
  if (m.stop) return process.exit(0);
  // the rasteriser's native buffers are freed by finalizers that run on the event loop after a collection: collect, then let the loop turn
  if (++n % 4 === 0) { gc(); await tick(); gc(); await tick(); }
  const time = m.f / film.FPS, sh = shotAt(tl, time);
  const { rgba, actors } = film.draw(sh, time - sh.start, time);
  const buf = rgba.buffer.byteLength === rgba.length ? rgba : Buffer.from(rgba);
  parentPort.postMessage({ f: m.f, rgba: buf, actors }, [buf.buffer]);
});
parentPort.postMessage({ ready: true });
