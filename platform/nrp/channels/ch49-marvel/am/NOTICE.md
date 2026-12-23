# art-motion (vendored)

Files util.js, motion.js, paint.js, render.js, camera.js, kit.js, diagram.js, collage.js, post.js and typo.js are copied
from https://github.com/Hostlife22/art-motion (scripts/engine/lib, MIT licence, LICENSE-art-motion in this folder),
commit cloned on 23 Dec 2026. Changes, so the libraries draw on a 1080x1920 vertical frame instead of a fixed
1920x1080 one: the stage size in paint.js, render.js, post.js and kit.js now follows U.setStage like the other
libraries, and the clip mask in render.js (BIG) is large enough for any frame. Nothing else is changed.
They are loaded in this order by ../remotion/artmotion.tsx and drawn on canvas layers inside the Remotion render.
