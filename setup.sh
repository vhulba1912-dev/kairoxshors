#!/bin/bash
# Fresh-session setup for the Kairox factory. Idempotent: a warm container skips every step in seconds.
# Installs: three.js (npm), Kokoro voice, faster-whisper models, earshot (own venv + listening models), CC0 sound library.
set -e
cd "$(dirname "$0")"
command -v uv >/dev/null || pip install -q uv
[ -d node_modules/three ] || npm ci --silent
uv run -q --python 3.12 --with kokoro --with soundfile --with numpy python -c "from kokoro import KPipeline;KPipeline(lang_code='a')" >/dev/null 2>&1
uv run -q --with faster-whisper --with 'av<14' python -c "from faster_whisper import WhisperModel as W;W('base.en');W('small.en')"
uv run -q --with playwright --with pytest --with numpy --with scipy --with soundfile python -c "import playwright"
E=~/.cache/kx/earshot_venv
if [ ! -x $E/bin/earshot ]; then
  uv venv -q $E --python 3.12
  VIRTUAL_ENV=$E uv pip install -q --no-sources torch "earshot[listen] @ git+https://github.com/Leonxlnx/earshot" matplotlib pillow
fi
$E/bin/earshot doctor >/dev/null 2>&1   # first run downloads the listening models (~1.1 GB)
[ -d .claude/skills/editing-videos/library/sfx ] || sh .claude/skills/editing-videos/library/fetch-audio.sh
echo "kairox setup ok"
