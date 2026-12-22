// Deletes exactly the five private betrayed Shorts of 22 Dec 2026 (owner's request of 22 Dec 2026, "Delete the current
// thing and do it again"). Each id is checked first: it must belong to channel 54 (betrayed), still be private and carry
// the title it was uploaded with. Anything else is left alone. Writes delete-evidence.json.
import { writeFileSync } from "node:fs";
import { accessToken, ytGet } from "../../scripts/autopilot/deliver.mjs";
const CH = "UCBdsNgcXAUYPI1nBg-4nt4g";
const OLD = {
  YOhsNTj6YYs: "3 Things Hidden in Doctor Doom's Castle (Avengers: Doomsday) #Shorts",
  "7pF3EbfTA2c": "Tom Holland Isn't in Avengers: Doomsday. Spider-Man Is. #Shorts",
  frxBAwrEZC4: "Thor Had Doom Beaten. So Why Did He Stop? (Avengers: Doomsday) #Shorts",
  "6YKk3FAmVkc": "Doctor Doom's Accent Came From a Hotel Worker #Shorts",
  jxdvEACFBn4: "What You Missed in the Avengers: Doomsday Credits #Shorts",
};
const tok = await accessToken(54);
const info = await (await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${tok}`)).json();
const ev = { scopes: info.scope, videos: [] };
for (const [id, title] of Object.entries(OLD)) {
  const v = (await ytGet(`videos?part=snippet,status&id=${id}`, tok)).items?.[0];
  const row = { id, found: !!v };
  if (v) Object.assign(row, { channel_ok: v.snippet.channelId === CH, title_ok: v.snippet.title === title, privacy: v.status.privacyStatus });
  if (v && row.channel_ok && row.title_ok && row.privacy === "private") {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${id}`, { method: "DELETE", headers: { authorization: `Bearer ${tok}` } });
    row.delete_http = r.status; if (!r.ok) row.delete_error = (await r.text()).slice(0, 300);
    row.gone_after = !(await ytGet(`videos?part=id&id=${id}`, tok)).items?.length;
  } else row.skipped = "did not match the expected private betrayed upload";
  ev.videos.push(row); console.log(JSON.stringify(row));
}
writeFileSync("delete-evidence.json", JSON.stringify(ev, null, 2)); console.log(JSON.stringify(ev, null, 2));
if (ev.videos.some((r) => r.found && !r.skipped && !r.gone_after)) process.exit(1);
