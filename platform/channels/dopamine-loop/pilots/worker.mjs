// One drawing worker: loads a pilot's film module and draws whole frames on request (frames are independent: film.draw is a pure function of time).
import { parentPort, workerData } from "node:worker_threads";
import { pathToFileURL } from "node:url";
import { shotAt } from "./timeline.mjs";
const film = await import(pathToFileURL(workerData.film).href);
const tl = workerData.timeline;
await film.init(tl);
parentPort.on("message", (m) => {
  if (m.stop) return process.exit(0);
  const time = m.f / film.FPS, sh = shotAt(tl, time);
  const { rgba, actors } = film.draw(sh, time - sh.start, time);
  const buf = rgba.buffer.byteLength === rgba.length ? rgba : Buffer.from(rgba);
  parentPort.postMessage({ f: m.f, rgba: buf, actors }, [buf.buffer]);
});
parentPort.postMessage({ ready: true });
