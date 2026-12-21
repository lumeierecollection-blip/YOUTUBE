"""v4 scout, part 2: images from official Marvel/Disney pages and credited press coverage (pages found by web search
and listed here by hand). For each page: og:image and every large <img>, with alt text and the nearest figcaption
(where the photo credit usually is). Keeps images at least 600 px on the long side. Read-only.
Writes <out>/articles.json and <out>/articles/."""
import html, io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image

OUT = sys.argv[1]
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)", "Accept-Language": "en-US,en;q=0.9"}
PAGES = {
    "npr-verdict": "https://www.npr.org/2023/12/18/1220040473/jonathan-majors-verdict-guilty",
    "pbs-verdict": "https://www.pbs.org/newshour/arts/actor-jonathan-majors-found-guilty-of-assaulting-his-former-girlfriend-in-car-in-new-york",
    "abc7-verdict": "https://abc7.com/post/actor-dropped-by-marvel-after-domestic-violence-trial-verdict/14202285/",
    "voa-verdict": "https://www.voanews.com/a/marvel-disney-drop-actor-jonathan-majors-after-assault-conviction/7403719.html",
    "cbc-rdj": "https://www.cbc.ca/1.7278090",
    "abc7-rdj": "https://abc7.com/15111140",
    "fox5-rdj": "https://www.fox5atlanta.com/news/robert-downey-jr-doctor-doom-avengers-doomsday-marvel",
    "abcnews-rdj": "https://abcnews.go.com/Business/wireStory/marvels-new-avengers-films-star-harrison-ford-robert-112341188",
    "disney-pr-2024": "https://thewaltdisneycompany.com/news/marvel-studios-announces-robert-downey-jr-and-the-russo-brothers-to-return-for-avengers-doomsday/",
    "disneyuk-hallh-2024": "https://press.disney.co.uk/news/marvel-studios-hall-h-comic-con-panel-features-exclusive-footage-surprise-appearances-and-major-news",
    "marvel-sdcc24-recap": "https://www.marvel.com/articles/live-events/sdcc-2024-marvel-studios-hall-h-panel-recap",
    "marvel-sdcc24-rdj": "https://www.marvel.com/articles/live-events/sdcc-2024-robert-downey-jr-doom-avengers-doomsday-marvel-studios-hall-h-panel",
    "marvel-kang-dynasty-2022": "https://www.marvel.com/articles/movies/sdcc-2022-marvel-studios-avengers-the-kang-dynasty-announced",
    "marvel-sdcc22-all": "https://www.marvel.com/articles/movies/sdcc-2022-all-of-the-marvel-studios-news-coming-out-of-hall-h-at-san-diego-comic-con",
    "disney-pr-2022": "https://thewaltdisneycompany.com/news/marvel-studios-debuts-trailers-for-black-panther-wakanda-forever-and-she-hulk-attorney-at-law-alongside-major-announcements-at-san-diego-comic-con-2022/",
    "variety-2022": "https://variety.com/2022/tv/news/marvel-studios-phase-5-phase-6-multiverse-saga-comic-con-1235323893",
    "marvel-kang-quantumania": "https://marvel.com/articles/movies/ant-man-and-the-wasp-quantumania-jonathan-majors-kang",
    "cbm-kang-look": "https://comicbookmovie.com/ant-man/ant-man_3_quantumania/ant-man-the-wasp-quantumania-image-gives-us-a-new-look-at-jonathan-majors-as-kang-a197936",
    "cb-kang-look": "https://comicbook.com/movies/news/ant-man-and-the-wasp-quantumania-kang-new-look-released",
    "gamesradar-kang": "https://www.gamesradar.com/ant-man-and-the-wasp-Quantumania-jonathan-majors-exclusive-image",
    "disney-doomsday": "https://movies.disney.com/avengers%2Ddoomsday",
    "cbm-doomsday-stills": "https://comicbookmovie.com/avengers/avengers-doomsday/avengers-doomsday-poster-may-confirm-major-doctor-doom-plot-point-as-first-stills-are-released-a228900",
    "thedirect-doomsday": "https://thedirect.com/article/avengers-doomsday-photos-movie",
    "hypebeast-doom-art": "https://hypebeast.com/2026/7/marvel-studios-concept-art-first-look-avengers-doomsday-robert-downey-jr",
    "slashfilm-doom-art": "https://www.slashfilm.com/2206140/robert-downey-jr-doctor-doom-avengers-doomsday-promo-art/",
    "abc7-doomsday-trailer": "https://abc7.com/post/avengers-doomsday-official-trailer-offers-sneak-peek-robert-downey-jrs-take-doctor-doom/19544753/",
    "variety-feige-2026": "https://au.variety.com/2026/film/news/doctor-doom-avengers-kang-dynasty-jonathan-majors-fired-42701/",
}


def get(url, binary=True):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45) as r:
                return r.read(), r.geturl()
        except Exception as e:
            print("retry", url[:90], e); time.sleep(3 * (i + 1))
    return None, url


os.makedirs(os.path.join(OUT, "articles"), exist_ok=True)
rows = []
for key, url in PAGES.items():
    b, final = get(url)
    if not b:
        rows.append(dict(page=key, url=url, error="fetch failed")); continue
    h = b.decode("utf-8", "replace")
    title = html.unescape((re.search(r"<title[^>]*>(.*?)</title>", h, re.S | re.I) or [None, ""])[1]).strip()[:160]
    cands = []
    for m in re.finditer(r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)(?::src)?["\'][^>]*content=["\']([^"\']+)', h, re.I):
        cands.append((m.group(1), "og:image", ""))
    for m in re.finditer(r"<img\b[^>]*>", h, re.I):
        tag = m.group(0)
        src = None
        ss = re.search(r'(?:data-srcset|srcset)=["\']([^"\']+)', tag)
        if ss:
            parts = [p.strip().split(" ") for p in ss.group(1).split(",") if p.strip()]
            src = parts[-1][0] if parts else None
        src = src or (re.search(r'(?:data-src|data-lazy-src|src)=["\']([^"\']+)', tag) or [None, None])[1]
        if not src or src.startswith("data:"): continue
        alt = html.unescape((re.search(r'alt=["\']([^"\']*)', tag) or [None, ""])[1])
        tail = h[m.end(): m.end() + 2500]
        cap = re.search(r"<figcaption[^>]*>(.*?)</figcaption>", tail, re.S | re.I)
        cap = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", cap.group(1)))).strip()[:300] if cap else ""
        cands.append((src, alt, cap))
    seen = set(); n = 0
    for src, alt, cap in cands:
        src = urllib.parse.urljoin(final, html.unescape(src))
        if src in seen or re.search(r"(logo|icon|avatar|sprite|pixel|badge|\.svg|\.gif)", src, re.I): continue
        seen.add(src)
        ib, _ = get(src)
        if not ib: continue
        try:
            im = Image.open(io.BytesIO(ib)); im.load()
        except Exception:
            continue
        if max(im.size) < 600: continue
        fn = f"{key}-{n:02d}.jpg"; n += 1
        im.convert("RGB").save(os.path.join(OUT, "articles", fn), quality=90)
        rows.append(dict(page=key, page_url=url, page_title=title, image_url=src, alt=alt[:200], caption=cap, w=im.size[0], h=im.size[1], saved=fn))
        if n >= 14: break
    print(key, title[:60], n, "images")
    time.sleep(1)
json.dump(rows, open(os.path.join(OUT, "articles.json"), "w"), indent=1)
