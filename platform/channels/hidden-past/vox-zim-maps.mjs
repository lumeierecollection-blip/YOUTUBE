// Natural Earth maps for the Zimmermann Telegram Short: Mexico tinted as the frame colour, the United States as the focus colour, one pin on Mexico City. Drawn, not photographed.
import { drawMap } from "./vox-hans-maps.mjs";

export const MEXICO_CITY = { name: "Mexico City", lat: 19.4326, lon: -99.1332 };
const DATA = "Natural Earth 1:50m (public domain); city coordinates from English Wikipedia";
const US = "United States of America";
export const WIDE = () => drawMap({
  framing: [MEXICO_CITY, { lat: 49.0, lon: -124.0 }, { lat: 14.0, lon: -80.0 }], zoom: 3.0, pins: [{ ...MEXICO_CITY, side: "left" }], frame: "Mexico", focus: US, data: DATA,
  labels: [["UNITED STATES", -100, 40.0, 56], ["MEXICO", -102, 25.5, 52], ["CUBA", -79.5, 21.8, 30]],
});
export const ZOOM = () => drawMap({
  framing: [MEXICO_CITY, { lat: 33.0, lon: -118.0 }, { lat: 14.0, lon: -86.0 }], zoom: 3.0, pins: [{ ...MEXICO_CITY, side: "left" }], frame: "Mexico", focus: US, data: DATA,
  labels: [["UNITED STATES", -105, 36.0, 48], ["MEXICO", -104, 24.0, 52], ["GUATEMALA", -90.5, 15.6, 26]],
});
