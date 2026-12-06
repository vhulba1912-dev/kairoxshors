#!/bin/sh
# The skill's CC0 sound/music library (53 MB) is not committed; run this once per fresh session.
set -e; cd "$(dirname "$0")"; T=$(mktemp -d)
git clone -q --depth 1 https://github.com/kmilo93sd/agent-video-editor "$T"
cp -r "$T/skills/editing-videos/library/sfx" "$T/skills/editing-videos/library/music" .; rm -rf "$T"
