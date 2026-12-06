# Kairox Factory — design

## Intent
The owner wants to post **2–3 Kairox Shorts a day** while spending **~30 minutes a day** on it. Today one episode
costs hours of agent work (hand-placed cameras, hand-retimed cuts, glitches caught by eye) and ~10 min of render. The
factory turns an idea into a QA-passed, upload-ready Short with almost no owner input, and keeps each video different
enough to stay clear of YouTube's repetitious / mass-produced content rules.

## Owner's day (30 min)
1. `/kairox ideas` → 5 ideas (hook line, title, boss, setting, twist). Owner picks 2–3. (~2 min)
2. Agent builds each: beats → story → voice → draft render → auto-QA → self-fix loop → final render → package.
3. Owner watches each final (or draft, if they want a say earlier), gives notes or approves. (~15 min)
4. Owner uploads with the prepared title/description/tags. (~10 min) Publishing stays the owner's action.

## Goals
- One command per stage, and one command for the whole day: `make.py day <ep...>` (build, render, QA, package in batch).
- Episode authored as a **beats file** (~12 lines) compiled to `story.json` by a **scene-type library**.
- Cuts, caption timing and SFX cues derived from Kokoro word timestamps, never hand-retimed.
- Auto-QA catches everything the ep02 reviews caught by hand, plus audio checks by earshot, and blocks the package on failure.
- Variety: a cast roster (≥4 original bosses + Kairox + babies) and ≥4 settings, so consecutive videos look different.
- Fresh cloud session is ready in one step (setup script installs Kokoro, Whisper, earshot, fonts, Chromium deps).
- Episode 2 re-polished as the first test of the new QA, with every glitch found fixed.

## Non-goals
- Automatic uploading/publishing (owner uploads; the brief requires asking before publishing).
- Paid voice/visual generation (vidIQ credits are only spent after asking).
- Rewriting the renderer (three.js + canvas cards stays).

## Anti-goals (failure even if it "works")
- Videos that look like reskins of each other.
- Shipping a video the agent didn't view (contact sheet of every beat) and listen-check (Whisper + earshot).
- Ripped game assets, logos, UI art or music; copying the reference channel's scripts, characters or shots.
- Captions over faces, captions breaking mid-phrase, misheard narration.

## Constraints (from PROMPT.md, unchanged)
1080×1920, 30 fps, 30–33 s, English narration; Lilita One captions ≤3 words, yellow keywords, pop-in, y=1380, phrase
breaks; @Kairox watermark top centre 75%; −14.9 LUFS ±0.5, TP < −1.4, fixed gain; sad soft music; SFX on key beats +
whip swishes; looping end; like prompt at 1/3–1/2; titles "The [X] Boss In Steal An Egg [twist] emoji #roblox
#stealanegg"; package description+tags < 500 chars, states CTR is not guaranteed. 4-core box, renders ~10 min each.

## Approaches
- A. Template copy-and-edit: fastest to build; every video looks alike (policy risk), cuts still hand-timed. Rejected.
- **B. Beats compiler + scene library + auto-QA loop + cast/setting roster. Chosen** (agent's call; owner handed over the how).
- C. Freeform per-episode authoring (status quo): hours per episode. Rejected.

## Design

### 1. Beats file (`episodes/<ep>/beats.json`)
```json
{"title":"...", "boss":"hen", "baby":"chick", "setting":"nest", "arc":["day","gold","dusk","night"],
 "beats":[
  {"scene":"hook","line":"The egg / he stole / was hers.","say":"The egg, he stole... was hers.","pill":"HE STOLE IT?!"},
  {"scene":"carry","line":"He kept it / safe and warm, / every night, / a hundred days."},
  {"scene":"hatch","line":"Then it cracked. / A tiny chick. / ..."},
  {"scene":"like","line":"Hit like / if the chick / deserves its mom."},
  {"scene":"chase","line":"..."}, {"scene":"turn","line":"..."}, {"scene":"reunion","line":"..."},
  {"scene":"watcher","line":"..."}, {"scene":"comment","line":"Who is it? / Comment your guess.","guesses":["THE FOX?","A WOLF?","THE OWL?","PART 3!"]},
  {"scene":"loop","line":"It never forgot..."}]}
```
Optional per-beat overrides: `mood`, `light`, `sfx`, `shots` (raw story.json shots, escape hatch), `gap`, `speed`.

### 2. Scene library (`engine/scenes.py`)
Each scene type is a function `(beat, cast, setting, words) → shots, sfx, fx, music keys`. It splits the beat into
1–3 shots, cutting on phrase boundaries from the Kokoro word times, and frames cameras from character positions using
the framing rules already learned (faces above y≈1300, close-ups aim low, +x is screen-left, punch starts at 0.06).
Initial types: hook, carry, hatch, like, chase, turn, freeze, reunion, watcher, comment, loop, plus generic
`talk`/`react`/`wide`. Each type has 2–3 camera variants chosen by episode seed, so the same scene type differs
between episodes. The ep02 shots are the reference for what each type should look like.

### 3. Compiler (`make.py build <ep>`)
beats.json → voice (Kokoro, with Whisper misheard-word check; auto-retry with comma-inserted `say` on mismatch) →
story.json (scenes + captions/keys/music/loudness/package defaults from `engine/defaults.json`) → stills contact sheet.

### 4. Auto-QA (extends `make.py qa`)
Existing: LUFS/TP, black/frozen, loop PSNR, caption safe zone, ≤3 words, SFX sync, like position.
Added:
- **earshot** (`[listen]` extra, models cached): `timeline --video --cues` for SFX sync and audible events; clicks,
  cut-off speech tails and level jumps; `sheet` image for the agent to read.
- Caption linger: no caption visible after its line ends + 0.1 s (fixes the loop-shot linger).
- Faces vs captions: character head boxes (from the card renderer) must not intersect any caption box.
- Off-frame check: characters/overlays fully inside 0–1080 where the scene type says they should be.
- Like prompt between 33% and 50%; duration 30–33 s; TP < −1.4 on the *final* file (re-run limiter if not).
QA failures print a fix hint; agent fixes and re-runs. Package is refused unless PASS.

### 5. Speed
- `render --draft`: 540×960 at 15 fps (~4× faster) for the owner's optional early look and for agent review.
- Stills-first loop: framing is checked on stills (seconds) before any full render.
- `make.py day ep_a ep_b ep_c`: sequential batch (renders are CPU-bound; parallel slows each ~2×), resumable per stage.
Target: ≤ 45 min wall clock per episode end to end, mostly unattended render.

### 6. Variety: cast and settings roster
- Bosses (original 2D designs, no game art): hen (exists), plus 3 new, e.g. duck, owl, goose/swan boss, each with
  moods (happy/sad/cry/angry/shock/scared/love) and a baby.
- Settings: nest clearing (exists), pond, barn/hay loft, snowy field, built as world.js presets.
- Story idea bank (`ideas.md`): templates of emotional arcs (lost egg, wrong mother, sacrifice, rival boss, the
  watcher reveal / Part N) that `/kairox ideas` draws from, avoiding repeats of the last 10 posted.

### 7. Persistence and session setup
The cloud container is wiped between sessions. The project lives in a private GitHub repo, and an environment setup
script installs dependencies and caches models, so each day's session starts ready. Episode renders are not
committed (too big); finals are delivered in chat and kept in the session.

### 8. Skills and plugins used
youtube-shorts, hook-writer and idea-generation (ideas, hooks, titles); earshot (audio QA); superpowers
(plan, TDD on compiler, verification); vidIQ only for title/keyword checks that cost no credits, and voice only
after asking.

### 9. Ep02 re-polish
Run the new QA on ep02, plus the agent's harsh frame-by-frame and earshot review; fix all findings; re-render.

## Answers to the builder check
- **earshot** is github.com/Leonxlnx/earshot (MIT, CPU), not the unrelated PyPI `earshot`. Install with
  `pip install "earshot[listen,mcp] @ git+https://github.com/Leonxlnx/earshot"` (CPU torch first); models (~1.1 GB)
  cache in `~/.cache/earshot`. PROMPT.md already names earshot `timeline` for SFX sync and `felt_piano` for music:
  the factory adopts both (music beds from earshot notes replace the current bed where they fit).
- **Story shapes** (agent's call): Kairox is the recurring hero in every episode (channel identity). Scene types are
  generic beats (hook, carry, reveal, like, chase, turn, freeze, reunion, sacrifice, watcher, comment, loop,
  talk/react/wide), and `ideas.md` holds 5+ arc templates (lost egg, wrong mother, sacrifice, rival boss, watcher
  reveal) that order them differently. `series.md` tracks open cliffhangers ("Part 3: who was watching?"); a promised
  Part N is scheduled within the next 3 episodes.
- **State between sessions** (agent's call): the repo holds `episodes/<ep>/beats.json`, `story.json`, `package.md`
  and a `log.md` (built / approved / owner says "posted"). Ideas avoid every arc+boss+setting combo already in the
  repo. Owner notes go into the episode's `notes.md`.

## Owner decisions
- Runs in **cloud sessions** (2026-12-06). This includes the agent creating a private GitHub repo on the owner's account
  for the project, plus an environment setup script. Finals are delivered in chat.
- Design approved with that choice; build order as listed below.

## Left to the builder
Exact camera math per scene type; draft render implementation; earshot thresholds (calibrated on ep01/ep02);
boss designs within the style of the existing cards; order of building (recommended: earshot + QA → ep02 re-polish →
compiler and scenes reproducing ep02 from beats → roster → batch/day command → setup script and repo).
