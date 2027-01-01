"""Remove photo backgrounds (rembg, MIT; models run locally on the runner)."""
from PIL import Image, ImageFilter
from rembg import new_session, remove

# key: crop box as fractions, applied before removal
PEOPLE = {"pichai": (0.50, 0.0, 0.93, 1.0), "altman": (0.0, 0.0, 1.0, 1.0), "adams": (0.0, 0.0, 1.0, 1.0)}
session = new_session("u2net_human_seg")
for key, box in PEOPLE.items():
    im = Image.open(f"public/{key}.jpg").convert("RGB")
    w, h = im.size
    im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
    if im.width < 900:  # small archival portrait: upscale once, before matting
        k = 900 / im.width
        im = im.resize((900, int(im.height * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    out = remove(im, session=session, post_process_mask=True)
    out = out.crop(out.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox())
    out.save(f"public/{key}.png")
    print(key, out.size)
