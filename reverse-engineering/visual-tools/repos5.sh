set +e
O=/tmp/out; cd /tmp
for r in JustPratiyush/huashu-art-motion artemnovitckii/claude-animation-skills kevinbadi/claude-motion-faceless-skills Jilucodes/motion-graphics locomotion-pro/locomotion tugrulz/kurzgesagt-style; do
  n=$(basename $r); echo "=== $r"
  git clone --depth 1 https://github.com/$r $n 2>&1 | tail -1
  [ -d $n ] || { echo "CLONE FAILED $r" >> $O/summary.txt; continue; }
  (cd $n
    echo "## $r"; echo "commit: $(git rev-parse HEAD)"; echo "files: $(git ls-files | wc -l)  size: $(du -sh . | cut -f1)"
    echo "licence files: $(ls | grep -i -E '^(licen[sc]e|copying)' | tr '\n' ' ')"; head -3 LICENSE* 2>/dev/null
    echo "--- top level"; ls
    echo "--- package.json deps"; [ -f package.json ] && node -e "const p=require('./package.json');console.log(JSON.stringify({name:p.name,scripts:p.scripts,dependencies:p.dependencies,devDependencies:p.devDependencies}))"
    echo "--- requirements"; cat requirements.txt 2>/dev/null | head -20
    echo "--- SKILL.md / style files"; git ls-files | grep -i -E 'skill\.md|style|preset|theme' | head -80
    echo "--- media files in repo"; git ls-files | grep -i -E '\.(png|jpe?g|gif|webp|mp4|webm|mov)$' | head -80
    echo "--- README"; head -80 README.md 2>/dev/null
  ) > $O/$n-recon.txt 2>&1
  mkdir -p $O/previews/$n
  (cd $n; git ls-files | grep -i -E '\.(png|jpe?g|gif|webp|mp4|webm)$' | while read f; do s=$(stat -c %s "$f"); [ $s -lt 6000000 ] && { d=$O/previews/$n/$(echo "$f" | tr '/' '_'); cp "$f" "$d"; }; done)
  echo "$n: $(ls $O/previews/$n | wc -l) preview files" >> $O/summary.txt
done
# thumbnails: stills from videos, resized stills from images, then a contact sheet per repo
for d in $O/previews/*/; do
  n=$(basename $d); mkdir -p /tmp/th/$n; i=0
  for f in $d*; do
    [ -f "$f" ] || continue; i=$((i+1)); b=$(printf "%03d" $i)
    case "$f" in
      *.mp4|*.webm) ffmpeg -nostdin -v error -y -ss 1 -i "$f" -frames:v 1 -vf "scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2" /tmp/th/$n/$b.jpg ;;
      *) ffmpeg -nostdin -v error -y -i "$f" -frames:v 1 -vf "scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2" /tmp/th/$n/$b.jpg ;;
    esac
  done
  c=$(ls /tmp/th/$n/*.jpg 2>/dev/null | wc -l); echo "$n thumbs: $c" >> $O/summary.txt
  [ $c -gt 0 ] && ffmpeg -nostdin -v error -y -pattern_type glob -i "/tmp/th/$n/*.jpg" -vf "tile=4x$(( (c>24?24:c)/4 + 1 ))" -frames:v 1 $O/sheet-$n.jpg
done
cat $O/summary.txt
rm -rf $O/previews
