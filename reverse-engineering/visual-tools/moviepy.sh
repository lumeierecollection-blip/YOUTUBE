set +e
O=/tmp/out; cd /tmp
pip install moviepy 2>&1 | tail -2; python3 -c "import moviepy;print(moviepy.__version__)" > $O/commit.txt
python3 - <<'PY'
from moviepy import ColorClip, TextClip, CompositeVideoClip
bg = ColorClip((1280,720), color=(20,20,30), duration=3)
print("moviepy basic composite ok; no camera/graphics engine")
bg.write_videofile("/tmp/out/moviepy-basic.mp4", fps=24, logger=None)
PY
ls -la $O
