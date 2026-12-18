#!/bin/bash
# Usage: bash verify-repos.sh > repos.tsv. Reads GitHub's own metadata; no code is run.
for r in givemotion/givemotion GovinduSasanka/opus-motion-library doorlessai/explainer-video Anil-matcha/vox-ai-motion-graphics-generator Alisa0808/vox-director CK42BB/vox-explainer-skill adcunico/vox-style-animation ManimCommunity/manim 3b1b/manim greensock/GSAP mrdoob/three.js blender/blender remotion-dev/remotion openfilm/openfilm Open-Montage-desktop/OpenMontage FFmpeg/FFmpeg Zulko/moviepy JuneYaooo/rea-video ai-forever/VideoMAE Breakthrough/PySceneDetect opencv/opencv m-bain/whisperX SYSTRAN/faster-whisper openai/whisper MTG/essentia LAION-AI/CLAP tensorflow/models qiuqiangkong/audioset_tagging_cnn microsoft/unilm YuanGongND/ast; do
  gh api repos/$r --jq '[.full_name, (.license.spdx_id // "NONE"), .pushed_at[0:10], (.archived|tostring), (.stargazers_count|tostring), (.description // "")[0:70]] | @tsv' 2>/dev/null || echo -e "$r\tNOT FOUND (404)"
done
