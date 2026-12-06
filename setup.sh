#!/bin/bash
# Fresh-session setup for the Kairox factory. Idempotent: a warm container skips every step in seconds.
# Installs: three.js (npm), Kokoro voice, faster-whisper models, earshot (own venv + listening models), CC0 sound library.
set -e
cd "$(dirname "$0")"
command -v uv >/dev/null || pip install -q uv
[ -d node_modules/three ] || npm ci --silent
uv run -q --python 3.12 --with kokoro --with soundfile --with numpy python -c "from kokoro import KPipeline;KPipeline(lang_code='a')" >/dev/null
uv run -q --with faster-whisper --with 'av<14' python -c "from faster_whisper import WhisperModel as W;W('base.en');W('small.en')"
uv run -q --with playwright --with pytest --with numpy --with scipy --with soundfile python -c "import playwright"
E=~/.cache/kx/earshot_venv
if [ ! -x $E/bin/earshot ]; then   # --clear: a half-finished earlier install is redone, not refused
  uv venv -q --clear $E --python 3.12
  VIRTUAL_ENV=$E uv pip install -q --no-sources torch "earshot[listen] @ git+https://github.com/Leonxlnx/earshot" matplotlib pillow
fi
$E/bin/earshot doctor --fetch >/dev/null   # downloads the listening models once (~1.1 GB); QA fails without them
# optional: CC0 sound library for hand-picked SFX (the engine ships its own); a failed clone must not block the session
[ -d .claude/skills/editing-videos/library/sfx ] || sh .claude/skills/editing-videos/library/fetch-audio.sh || echo "WARN: CC0 sound library not fetched"
echo "kairox setup ok"
