set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/OpenMontageInc/OpenMontage om 2>&1 | tail -1
(cd om; git rev-parse HEAD; git ls-files | wc -l; git ls-files | head -120; head -120 README.md; ls LICENSE*; head -5 LICENSE*; cat requirements.txt 2>/dev/null | head -60; cat package.json 2>/dev/null | head -40) > $O/openmontage-tree.txt 2>&1
pip install scenedetect[opencv-headless] 2>&1 | tail -2
git clone --depth 1 https://github.com/Breakthrough/PySceneDetect psd 2>&1 | tail -1
# make a 2-scene test clip and detect cuts
ffmpeg -nostdin -v error -y -f lavfi -i "color=c=red:s=640x360:d=3" -f lavfi -i "color=c=blue:s=640x360:d=3" -filter_complex "[0][1]concat=n=2:v=1:a=0" /tmp/cut.mp4
scenedetect -i /tmp/cut.mp4 detect-content list-scenes 2>&1 | tail -12 > $O/scenedetect.txt
ls -la $O
