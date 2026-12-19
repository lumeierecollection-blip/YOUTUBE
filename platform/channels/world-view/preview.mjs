// World View Short: the Svalbard Treaty, drawn on real satellite imagery with the same engine as the Hidden Past satellite Shorts
// (platform/channels/hidden-past/sat-short-preview.mjs, composition HiddenPastSatShort). The engine is shared, the story, geometry and palette are World View's own.
// Honest limit: the registry describes World View's look as VOX-inspired visual journalism; this Short uses the satellite-map look instead, because it is the engine that exists on this branch.
import satShortPreview from "../hidden-past/sat-short-preview.mjs";
import { STORY } from "./svalbard-story.mjs";

export default async function worldViewPreview({ key, runId, tools }) {
  return satShortPreview({ key, runId, tools, story: STORY });
}
