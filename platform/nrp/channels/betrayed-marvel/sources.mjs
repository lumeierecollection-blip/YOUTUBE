// Sources for the five betrayed Shorts. Every page was fetched from the GitHub runner by the scout run 50920218876
// (betrayed/scout/... on claude/doom-short-v2-renders) and the claim phrases below were checked against that text.
// Publishers can refuse CI addresses later, so each is marked soft: if unreachable at render time its claims are
// reported UNVERIFIED in claim-gate.json instead of failing the render (same rule as Doom Short v4's Variety source).
export const SRC = {
  loopSmall: { id: "looper-2026-12-18-small-details", url: "https://www.looper.com/2349589/avengers-doomsday-small-details/", page: "https://www.looper.com/2349589/avengers-doomsday-small-details/", soft: true, name: "Looper, Small Details You Missed In Avengers: Doomsday (18 Dec 2026)" },
  loopDeaths: { id: "looper-2026-12-18-deaths", url: "https://www.looper.com/2349370/avengers-doomsday-deaths-explained/", page: "https://www.looper.com/2349370/avengers-doomsday-deaths-explained/", soft: true, name: "Looper, Every Major Death In Avengers: Doomsday Explained (17 Dec 2026)" },
  slash: { id: "slashfilm-2026-12-18-spider-man", url: "https://www.slashfilm.com/2347774/avengers-doomsday-what-happened-tom-holland-spider-man/", page: "https://www.slashfilm.com/2347774/avengers-doomsday-what-happened-tom-holland-spider-man/", soft: true, name: "/Film, Avengers: Doomsday Officially Confirms What Happened To Tom Holland's Spider-Man (17 Dec 2026)" },
  bsp: { id: "bamsmackpow-2026-12-18-collection", url: "https://bamsmackpow.com/avengers-doomsday-tom-holland-spider-man-cameo-doom-collection-explained", page: "https://bamsmackpow.com/avengers-doomsday-tom-holland-spider-man-cameo-doom-collection-explained", soft: true, name: "Bam Smack Pow, Is Tom Holland's Spider-Man in Avengers: Doomsday? (18 Dec 2026)" },
  dog: { id: "denofgeek-2026-12-17-post-credits", url: "https://www.denofgeek.com/movies/avengers-doomsday-post-credits-scene-explained/", page: "https://www.denofgeek.com/movies/avengers-doomsday-post-credits-scene-explained/", soft: true, name: "Den of Geek, Avengers: Doomsday Post-Credits Scene Explained (17 Dec 2026)" },
  cbmAccent: { id: "comicbookmovie-2026-11-16-accent-empire", url: "https://comicbookmovie.com/avengers/avengers-doomsday/robert-downey-jr-found-doctor-dooms-accent-while-preparing-for-this-avengers-doomsday-scene-a231039", page: "https://comicbookmovie.com/avengers/avengers-doomsday/robert-downey-jr-found-doctor-dooms-accent-while-preparing-for-this-avengers-doomsday-scene-a231039", soft: true, name: "ComicBookMovie.com, quoting Downey's Empire Magazine interview (16 Nov 2026)" },
  kimmel: { id: "martincid-2026-12-17-kimmel", url: "https://www.martincid.com/movies/robert-downey-jr-doctor-doom-accent-latvian-hotel-worker-kimmel/", page: "https://www.martincid.com/movies/robert-downey-jr-doctor-doom-accent-latvian-hotel-worker-kimmel/", soft: true, name: "Martin Cid Magazine, on Downey's Jimmy Kimmel Live interview of 15 Dec 2026 (17 Dec 2026)" },
};
export const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, SRC[k]]));
export const claimer = (SOURCES) => (id, text, klass, srcKey, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES[srcKey].id, source_url: SOURCES[srcKey].page, musts: musts.map((m) => ({ from: Array.isArray(m) ? m[0] : srcKey, text: Array.isArray(m) ? m[1] : m })) });
export const S = (scene, text, claims = []) => ({ scene, text, claims });

// v3: Disney's own videos at 1080p (hd_sources.py, run 51210691605), for full-frame vertical shots.
// vclip: a moving shot cropped to 9:16 around a focal point f (0..1 across the frame); vstill: one full frame.
export const HDV = { SL: "hd/hd-1_l948gwgg.mp4", FT: "hd/hd-1_1m4ncmf7.mp4", TR: "hd/hd-1_a3nrp0hb.mp4", RET: "hd/hd-1_0t2c2568.mp4" };
const HDNAME = { [HDV.SL]: "Special Look", [HDV.FT]: "Final Trailer", [HDV.TR]: "Official Trailer", [HDV.RET]: "The Return featurette" };
const DIS = (src) => ({ credit: "MARVEL STUDIOS · " + (HDNAME[src] || "FOOTAGE").toUpperCase() + " VIA DISNEY", rights: "Avengers: Doomsday " + (HDNAME[src] || "footage") + " from Disney's own film page (1080p); muted" });
// the trailers are letterboxed (2.39:1 picture at y 138-942 of the 1080p frame, found with cropdetect); the bars are cut first
const BARS = { [HDV.SL]: "crop=1920:804:0:138", [HDV.FT]: "crop=1920:804:0:138", [HDV.TR]: "crop=1920:804:0:138" };
export const vclip = (src, ss, t, f, subject) => ({ clip: true, hd: true, src, ss, t, vf: [BARS[src], `crop=ih*9/16:ih:max(0\\,min(iw-ih*9/16\\,iw*${f}-ih*9/32)):0`].filter(Boolean).join(","), ...DIS(src), subject });
export const vstill = (src, still, subject) => ({ src, still, vf: BARS[src] || null, ...DIS(src), subject });
