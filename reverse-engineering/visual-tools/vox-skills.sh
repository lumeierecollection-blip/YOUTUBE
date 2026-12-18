set +e
O=/tmp/out; cd /tmp
for r in Anil-matcha/vox-ai-motion-graphics-generator adcunico/vox-style-animation CK42BB/vox-explainer-skill AmeerBashaK/claude-skills; do
  n=$(basename $r); echo "=== $r"; git clone --depth 1 https://github.com/$r $n 2>&1 | tail -1
  (cd $n; git rev-parse HEAD; echo "files: $(git ls-files | wc -l)"; git ls-files | head -60; ls LICENSE* 2>&1 | head -2; echo "--- package/requirements"; cat package.json requirements.txt 2>/dev/null | head -40) > $O/$n-tree.txt 2>&1
  du -sh $n >> $O/$n-tree.txt
done
# try to run whatever renders in the first two
cd /tmp/vox-ai-motion-graphics-generator && ls && (npm i 2>&1 | tail -3; cat README.md | head -60) > $O/vox-ai-gen-readme.txt 2>&1
cd /tmp/vox-style-animation && ls && cat README.md | head -80 > $O/vox-style-readme.txt 2>&1
cd /tmp/vox-explainer-skill && find . -name "SKILL.md" | head && for f in $(find . -name "SKILL.md" | head -3); do echo "### $f"; head -80 $f; done > $O/vox-explainer-skill-md.txt 2>&1
cd /tmp/claude-skills && ls && find . -iname "*.md" | head -40 > $O/claude-skills-md.txt
ls -la $O
