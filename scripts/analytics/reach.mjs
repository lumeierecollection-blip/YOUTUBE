/**
 * Read-only reach metrics for one video: subscribers lost, traffic sources, thumbnail impressions and click-through.
 * Used by scripts/analytics/retention.mjs. It only issues GET requests to the YouTube Analytics API with the scope the
 * retention report already uses. Every group is requested on its own, so a metric the API refuses never hides the others.
 *
 * Nothing here is estimated. A metric the API does not return is listed in `unavailable` with the API's own message.
 * Shorts "viewed vs swiped away" is NOT in this API; it is recorded by hand from YouTube Studio
 * (docs/analytics/STUDIO-SWIPE-AWAY.md, data/analytics/studio-swipe-away.json).
 */

/** Impression metrics were added to the Analytics API under these names; both spellings are tried in order and the one the API accepts is recorded. */
export const IMPRESSION_METRIC_SETS = [
  { impressions: "videoThumbnailImpressions", ctr: "videoThumbnailImpressionsClickRate" },
  { impressions: "impressions", ctr: "impressionsClickThroughRate" },
];

const msg = (e) => String(e?.message || e).slice(0, 200);

/**
 * @param {(url: string) => Promise<{rows?: any[][], columnHeaders?: {name: string}[]}>} get  authorised GET returning parsed JSON
 * @param {string} base  Analytics endpoint
 * @param {string} q     "ids=channel==MINE&startDate=..&endDate=..&filters=video==ID"
 */
export async function collectReach(get, base, q) {
  const out = { subscribers_lost: null, traffic_sources: null, impressions: null, impressions_ctr: null, impression_metric_names: null, unavailable: {} };

  try {
    const r = (await get(`${base}?${q}&metrics=subscribersLost`)).rows?.[0];
    out.subscribers_lost = r ? Number(r[0]) : 0;
  } catch (e) { out.unavailable.subscribersLost = msg(e); }

  try {
    const rows = (await get(`${base}?${q}&metrics=views,estimatedMinutesWatched&dimensions=insightTrafficSourceType&sort=-views`)).rows || [];
    out.traffic_sources = rows.map(([type, views, minutes]) => ({ type, views: Number(views), minutes_watched: Number(minutes) }));
  } catch (e) { out.unavailable.trafficSources = msg(e); }

  const tried = [];
  for (const set of IMPRESSION_METRIC_SETS) {
    try {
      const r = (await get(`${base}?${q}&metrics=${set.impressions},${set.ctr}`)).rows?.[0];
      out.impressions = r ? Number(r[0]) : 0;
      out.impressions_ctr = r ? Number(r[1]) : null;
      out.impression_metric_names = set;
      tried.length = 0;
      break;
    } catch (e) { tried.push(`${set.impressions}/${set.ctr}: ${msg(e)}`); }
  }
  if (tried.length) out.unavailable.impressions = tried.join(" | ");

  return out;
}

/** Share of the starting audience already gone at a point of the curve. Uses the curve's own first point, so a replay start above 1.0 does not flatter the video. */
export function relativeLoss(curve, at) {
  if (!curve || curve.length < 10 || !(curve[0][1] > 0)) return null;
  const point = curve.reduce((best, p) => (Math.abs(p[0] - at) < Math.abs(best[0] - at) ? p : best));
  return +(1 - point[1] / curve[0][1]).toFixed(3);
}
