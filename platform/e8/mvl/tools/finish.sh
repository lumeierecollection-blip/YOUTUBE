#!/usr/bin/env bash
# frames + mix.wav -> film.mp4 at -18 LUFS, true peak <= -1.5 dBTP, then technical QC
set -euo pipefail
F=$1; MIX=$2; OUT=$3; mkdir -p $OUT
M=$(ffmpeg -hide_banner -i $MIX -af loudnorm=I=-18:TP=-1.8:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -framerate 30 -i $F/%05d.jpg -i $MIX -af "loudnorm=I=-18:TP=-1.8:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709" -c:a aac -b:a 256k -movflags +faststart -shortest $OUT/mvl.mp4
python3 - "$OUT" <<'PY'
import json,subprocess,sys,re
o=sys.argv[1];f=o+"/mvl.mp4"
p=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",f]))
e=lambda *a:subprocess.run(["ffmpeg","-hide_banner","-i",f,*a,"-f","null","-"],capture_output=True,text=True).stderr
l=e("-af","ebur128=peak=true"); s=l[l.rindex("Summary"):]
v=[x for x in p["streams"] if x["codec_type"]=="video"][0];a=[x for x in p["streams"] if x["codec_type"]=="audio"][0]
q=dict(duration=float(p["format"]["duration"]),video=dict(w=v["width"],h=v["height"],fps=v["r_frame_rate"],codec=v["codec_name"],frames=v["nb_frames"]),audio=dict(codec=a["codec_name"],rate=a["sample_rate"],ch=a["channels"]),
 lufs=float(re.search(r"I:\s+(-?[\d.]+)",s)[1]),true_peak=float(re.search(r"Peak:\s+(-?[\d.]+)",s)[1]),lra=float(re.search(r"LRA:\s+(-?[\d.]+)",s)[1]),
 black=re.findall(r"black_start:[^\n]+",e("-vf","blackdetect=d=0.08:pix_th=0.08","-an")),freeze=re.findall(r"freeze_(?:start|duration): [\d.]+",e("-vf","freezedetect=n=0.0012:d=0.4","-an")))
json.dump(q,open(o+"/qc.json","w"),indent=1);print(json.dumps(q,indent=1))
PY
ffmpeg -v error -y -i $OUT/mvl.mp4 -vf "fps=2,scale=216:-1,tile=10x6" -frames:v 1 -q:v 3 $OUT/contact-sheet.jpg
