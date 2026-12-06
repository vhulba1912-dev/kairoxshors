# Kairox Factory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn a ~12-line beats file into a QA-passed, upload-ready Kairox Short with no hand-placed cameras or hand-retimed cuts, so 2–3 episodes a day fit in the owner's 30 minutes.

**Architecture:** A Python compiler (`engine/compile.py`) expands `beats.json` into the existing `story.json` format using a scene-type library (`engine/scenes.py`) driven by Kokoro word times; the existing three.js/Playwright renderer is unchanged apart from a draft mode and a layout dump. QA gains earshot listening checks and layout checks (pure functions in `engine/checks.py`), and `make.py day` batches episodes through resumable stages.

**Tech Stack:** Python 3.12 via `uv`, ffmpeg, Playwright + Chromium (`/opt/pw-browsers/chromium`, SwiftShader), three.js, Kokoro TTS, faster-whisper, earshot (github.com/Leonxlnx/earshot, `[listen]` extra, CPU torch), pytest.

**Spec:** `docs/superpowers/specs/2026-12-06-kairox-factory-design.md`

## Global Constraints
- 1080×1920, 30 fps, duration 30–33 s, English narration.
- Captions: Lilita One, ≤3 words, yellow keywords, pop-in, y=1380, broken on phrases (`/`), never mid-phrase; box x within 60–960, y within 1100–1560.
- `@Kairox` watermark top centre, 75% opacity.
- Loudness −14.9 LUFS ±0.5, true peak < −1.4 dBTP on the final MP4, fixed gain (no loudnorm), alimiter limit ≤ 0.80.
- Sad soft music; SFX only on key beats plus a swish per whip; looping end (loop PSNR > 18); like prompt at 33–50% of duration.
- Title pattern "The [X] Boss In Steal An Egg [twist] + emoji + #roblox #stealanegg"; description+tags < 500 chars; package states CTR is not guaranteed.
- No ripped game assets, logos, UI art or music; never copy or name the reference channel.
- Ask before spending vidIQ credits or publishing. Owner uploads.
- Never report an episode done without viewing a contact sheet of every beat and checking black/frozen, loop, loudness, SFX sync.
- Tests: `uv run -q --with pytest --with numpy python -m pytest tests -q` from the repo root.
- Read `~/.claude/LESSONS.md` before engine work; log new mistakes there.

## Review Focus
1. **Script too long:** beats whose voiced total exceeds 33 s must stop the build with the overrun in seconds, not render a 36 s Short (Task 6 test `test_compile_rejects_overlong`).
2. **Ears unavailable:** if earshot or its models are missing/offline, QA must report `ears: unavailable` and PASS=False, never pass silently (Task 2 test `test_qa_fails_without_ears`).
3. **Persistent mishearing:** if Whisper still mishears a line after the comma retries, the build stops and names the line and words; it never ships (Task 7 test `test_voice_gives_up_loudly`).
4. **Draft shipped as final:** `package` must refuse a `video.mp4` rendered in draft mode (Task 5 test `test_package_refuses_draft`).
5. **Day batch after a crash or wiped container:** `make.py day` must resume at the first stage without a done-marker and re-run a stage whose output file is missing (Task 11 test `test_day_resumes_and_reruns_missing`).

---

### Task 1: Repo, ignore rules, test harness, private GitHub repo

**Files:**
- Create: `.gitignore`, `tests/conftest.py`, `tests/test_smoke.py`
- Modify: `README.md` (test command)

**Interfaces:**
- Produces: `tests/conftest.py` fixture `ep02` → path `episodes/ep02_hatched`; the repo `kairox-shorts` (private) on the owner's GitHub with `master` pushed.

- [ ] **Step 1:** Write `.gitignore`: `node_modules/`, `episodes/*/frames/`, `episodes/*/*.mp4`, `episodes/*/mix.wav`, `episodes/*/vo_phonon/`, `episodes/*/*.log`, `*.zip`, `__pycache__/`, `.cache/`. Keep `episodes/*/vo/*.wav` and `engine/sfx/*.wav` tracked.
- [ ] **Step 2:** Write `tests/test_smoke.py::test_make_imports` asserting `make.T('ep02_hatched','a+1.15')` equals `timing['lines']['a'][0]+1.15` within 1e-6. Run tests; expect PASS.
- [ ] **Step 3:** Create the private repo `kairox-shorts` with the GitHub MCP `create_repository` (private: true); if that fails, read `read_documentation` topic `github.access` and tell the owner. Add remote, commit, `git push -u origin master`.

### Task 2: Ears — earshot listening wrapper

**Files:**
- Create: `engine/ears.py`, `tests/test_ears.py`
- Modify: `make.py` (`qa` calls ears), `/root/.claude/LESSONS.md`

**Interfaces:**
- Consumes: `episodes/<ep>/cues.txt` (one cue time per line, written by `audio.py mix`), final `<ep>.mp4`.
- Produces: `ears(ep) -> dict` with keys `available: bool`, `sfx_off: list[float]` (cue times with no audible event within ±0.08 s), `clicks: list[float]`, `cutoffs: list[float]` (speech/SFX ending abruptly), `level_jumps: list[float]`, `sheet: str` (path to `ears.png`); writes `episodes/<ep>/ears.json`. Pure helper `score_sync(cues: list[float], events: list[float], tol=0.08) -> list[float]` returns unmatched cues.

- [ ] **Step 1:** Install: `uv pip`-free route — `uv run -q --python 3.12 --with torch --index https://download.pytorch.org/whl/cpu --with "earshot[listen] @ git+https://github.com/Leonxlnx/earshot" earshot doctor --fetch`. Confirm models load (`earshot doctor --load` prints both models OK). If a host is blocked, follow `read_documentation` topic `environment.network`.
- [ ] **Step 2:** Write tests: `test_score_sync` (cues [1.0, 2.0, 3.0], events [1.03, 2.5, 2.98] → [2.0]); `test_ears_finds_click` (numpy-synthesised 3 s tone with a 1-sample spike at 1.5 s → `clicks` contains a time within 0.05 of 1.5); `test_qa_fails_without_ears` (monkeypatch import of earshot to raise ImportError → `ears()['available'] is False` and `qa` result `PASS` False). Run; expect FAIL.
- [ ] **Step 3:** Implement `engine/ears.py` using `from earshot import api` in one process (models load once): `api.timeline(mp4, video=mp4, cues=cues.txt)` for events/sync, `api.sheet(...)` for `ears.png`; clicks/cutoffs/level jumps from earshot's measurements where it reports them, else from the envelope (sample-to-sample jump > 0.5 FS for clicks; > 12 dB drop inside 10 ms followed by silence for cutoffs).
- [ ] **Step 4:** Wire into `make.qa`: `R['ears']=ears(ep)`; PASS requires `available` and empty `sfx_off`, `clicks`, `cutoffs`. Run tests; expect PASS.
- [ ] **Step 5:** Calibrate on ep02: run `python make.py qa ep02_hatched`, read `ears.png`, and adjust `tol`/thresholds only if a flagged item is not audible in the waveform; note the calibration in `LESSONS.md`. Commit.

### Task 3: Layout checks — faces, captions, linger, off-frame

**Files:**
- Create: `engine/checks.py`, `tests/test_checks.py`
- Modify: `engine/film.js` (expose `window.HEADS`), `engine/shot.py` (`layout` mode), `make.py` (`qa`)

**Interfaces:**
- Consumes: `window.CAPS`/`window.CAPBOX` (existing caption groups/boxes per frame).
- Produces: `engine/shot.py <ep> layout <fps>` writes `episodes/<ep>/layout.json`: `[{t, caps:[{text,x0,y0,x1,y1}], heads:[{id,x0,y0,x1,y1}], chars:[{id,x0,y0,x1,y1}]}]` sampled at 6 fps. Pure checks, each returning a list of offending times: `face_overlap(layout)`, `caption_linger(layout, lines, slack=0.1)`, `off_frame(layout, allow:set[str])`, `like_position(story, timing) -> float` (fraction of duration).

- [ ] **Step 1:** Write tests with synthetic layouts: caption box overlapping a head box at t=4.0 → `face_overlap` == [4.0]; caption "IT NEVER FORGOT" visible at line-end+0.2 → `caption_linger` reports it, at +0.05 → not; char box x1=1150 → `off_frame` reports unless id in `allow`; like shot at 10.9 s of 32.1 → 0.34. Run; expect FAIL.
- [ ] **Step 2:** In `film.js`, publish each visible character's head and body screen boxes per frame as `window.HEADS`/`window.CHARBOX` (from the card billboard's projected bounds; head = top 45% of the card). Add `layout` mode to `shot.py` that steps time at 6 fps without encoding and dumps the JSON.
- [ ] **Step 3:** Implement `engine/checks.py`; wire into `qa` (PASS requires all empty and like fraction within 0.33–0.50; also duration 30–33 s and truePeak < −1.4 on the final file). Run tests; expect PASS. Commit.

### Task 4: Ep02 harsh review and re-polish

**Files:**
- Modify: `episodes/ep02_hatched/story.json`, engine files as findings require
- Create: `episodes/ep02_hatched/review.md`

**Interfaces:**
- Consumes: Tasks 2–3 QA.

- [ ] **Step 1:** Run `python make.py qa ep02_hatched` (new checks) and a 3 fps contact sheet of the whole video; read every frame and `ears.png`. Write `review.md`: every finding, harshest first, with time and cause. Known items to confirm: caption linger into loop shot; TP drift to −1.3 on a re-render.
- [ ] **Step 2:** Fix every finding at its cause (engine bug → engine; framing → story). Re-run stills for touched shots.
- [ ] **Step 3:** Full render, mix, QA. Expected: PASS True with ears and layout checks; re-read the dense sheet. Send the MP4 to the owner. Commit `story.json` + `review.md`.

### Task 5: Draft render mode

**Files:**
- Modify: `engine/shot.py`, `engine/film.js` (render scale), `make.py` (`render --draft`, `package` guard)
- Create: `tests/test_draft.py`

**Interfaces:**
- Produces: `make.render(ep, wait=False, draft=False)`; draft writes `video_draft.mp4` at 540×960, 15 fps and never `video.mp4`. `package` raises `SystemExit('draft video, render final first')` if `video.mp4` is missing or its height ≠ 1920.

- [ ] **Step 1:** Tests: `test_package_refuses_draft` (tmp episode with a 540×960 `video.mp4` made by ffmpeg `testsrc` → package exits with that message); `test_draft_dims` runs a 2 s draft of ep02 (`--range 0 2`) and ffprobes 540×960@15. Run; expect FAIL.
- [ ] **Step 2:** Implement: draft sets device viewport 540×960 with the same 1080×1920 layout scaled (CSS/canvas scale 0.5) and steps time at 1/15 s. Add `--range a b` to `shot.py video` for partial renders. Run tests; expect PASS.
- [ ] **Step 3:** Time a full ep02 draft; record seconds in README (target ≤ 1/3 of the 532 s final). Commit.

### Task 6: Compiler core — beats to story.json

**Files:**
- Create: `engine/compile.py`, `engine/defaults.json`, `tests/test_compile.py`, `episodes/ep02_hatched/beats.json`
- Modify: `make.py` (`build` command), `engine/audio.py` (voice reads lines from beats when story.json absent)

**Interfaces:**
- Consumes: `beats.json` schema from the spec §1; `timing.json` (`lines`, `words`, `end`).
- Produces:
  - `compile_story(beats: dict, timing: dict, seed: int) -> dict` (story.json dict).
  - `phrase_cuts(words: list[list[float]], text: str, line_start: float) -> list[float]`: absolute times of each `/` phrase start (first word start − 0.05).
  - `make.py build <ep>`: beats.json → `lines` for voice → voice+align → compile → story.json → stills.
  - Scene functions are looked up in `scenes.SCENES[name](ctx) -> {'shots':[...], 'sfx':[...], 'fx':{...}, 'music':[...]}` where `ctx` = `{beat, idx, start, end, cuts, cast, setting, light, seed, total}` (Task 6b fills `SCENES`; this task ships a single `wide` fallback).
  - `defaults.json`: captions block, loudness `{target:-13.8, limit:0.78}`, voice `{engine:kokoro,name:am_michael}`, `cardTint:0.3`, music bed, watermark, package description template with `{guess_line}`.

- [ ] **Step 1:** Write `episodes/ep02_hatched/beats.json` reproducing ep02's twelve lines (texts, `say`, `gap`, `speed` exactly as in its story.json) with scene names from the spec.
- [ ] **Step 2:** Tests: `test_phrase_cuts` (ep02 line b words → cuts at each `/` phrase start); `test_compile_shape` (ep02 beats + timing → first shot `at` 0, last shot has `repeat` of shot 0, shot `at` values strictly increasing, every cut within 0.06 s of a phrase start or line start, like shot fraction 0.33–0.50, `lines` and caption keys carried over); `test_compile_rejects_overlong` (timing end 34.0 → `SystemExit` naming the overrun "1.0 s over 33 s"). Run; expect FAIL.
- [ ] **Step 3:** Implement `compile_story` (merge defaults, map each beat through `SCENES.get(scene, SCENES['wide'])`, concatenate, derive fx whips at scene changes listed as `whip:true` by scenes, add loop shot, write package title/backups from beats) and `make.py build`. Run tests; expect PASS. Commit.

### Task 6b: Scene library with camera variants

**Files:**
- Create: `engine/scenes.py`, `tests/test_scenes.py`

**Interfaces:**
- Consumes: Task 6 `ctx` and return shape.
- Produces: `SCENES` entries `hook, carry, hatch, like, chase, turn, freeze, reunion, sacrifice, watcher, comment, loop, talk, react, wide`; helper `frame(subject_xz, kind:'close'|'medium'|'wide'|'two', variant:int) -> cam dict` applying LESSONS rules (+x screen-left; close-ups aim low so faces sit above y≈1300; ground-level small characters get a higher camera looking down; punches start at u=0.06).

- [ ] **Step 1:** Tests: every scene returns ≥1 shot whose `at` equals `ctx.start` (first) and whose cuts come from `ctx.cuts`; `like` returns the `like` overlay with `hy` 1750 and a "pls?" bubble anchored to the baby or Kairox; `comment` places 4 guess bubbles from `beat.guesses` inside x 80–1000, y 300–1250; `hook` includes the `pill` text at y 230 and `punch` starting ≥0.06; two seeds give different `cam` for `chase`. Run; expect FAIL.
- [ ] **Step 2:** Implement scenes, porting framing from ep02's shots (the reference look per type) with 2–3 variants each chosen by `seed`.
- [ ] **Step 3:** Run tests; then `python make.py build ep02_rebuilt` (copy of ep02 beats) and compare `sheet.png` against ep02's stills side by side; fix any scene whose framing is worse (faces under captions, crops, empty frames). Commit.

### Task 7: Voice auto-retry on mishearing

**Files:**
- Modify: `engine/audio.py`, `engine/align.py`, `make.py` (`voice`)
- Create: `tests/test_voice_retry.py`

**Interfaces:**
- Produces: `align.py` writes `timing.json["misheard"] = {line_id: [words]}`. `comma_variants(say: str, missed: list[str]) -> list[str]` returns up to 2 rewrites inserting a comma (then an ellipsis) before each missed word. `make.voice` regenerates only misheard lines with those variants, then stops with `SystemExit("line f still misheard: ['hers']")` if any remain.

- [ ] **Step 1:** Tests: `comma_variants("The egg he stole was hers.", ["he"])` → first item `"The egg, he stole was hers."`; `test_voice_gives_up_loudly` (stub TTS/align that always reports `misheard={'f':['hers']}` → SystemExit with that message after 2 retries). Run; expect FAIL.
- [ ] **Step 2:** Implement (`audio.py voice --only f,g` regenerates selected lines and rebuilds timing). Run tests; expect PASS. Commit.

### Task 8: Cast roster — three new bosses and babies

**Files:**
- Modify: `engine/chars.js`, `engine/csheet.py` (list new kinds)
- Create: `tests/test_chars.py`

**Interfaces:**
- Produces: `draw` kinds `duck`+`duckling`, `owl`+`owlet`, `swan`+`cygnet`, each supporting moods `happy sad cry angry shock scared love guilty determined` and flags `run, sit, tears, hop, tilt` like `hen`/`chick`.

- [ ] **Step 1:** Test: `csheet.py all` renders every kind × mood without a page error and each card has non-transparent pixels > 5% (Playwright console errors fail the test). Run; expect FAIL for new kinds.
- [ ] **Step 2:** Draw each in the existing ink-outline card style (original designs, no game art), porting the hen/chick structure. Run test; view `csheet` image and fix anything off-model. Commit.

### Task 9: Settings roster

**Files:**
- Modify: `engine/world.js`, `engine/compile.py` (setting → world preset + character anchor positions)

**Interfaces:**
- Produces: `setting` values `nest` (existing), `pond`, `barn`, `snow`; each exports anchor points `{home, away, watcher}` (x,z) that scenes use instead of hard-coded ep02 coordinates.

- [ ] **Step 1:** Test in `tests/test_compile.py::test_settings_anchors`: compiling ep02 beats with each setting yields characters at that setting's anchors. Run; expect FAIL.
- [ ] **Step 2:** Build the three worlds from the existing block/outline primitives under all four lights; render a stills sheet per setting and view it. Run tests; expect PASS. Commit.

### Task 10: Ideas, series and log

**Files:**
- Create: `ideas.md`, `series.md`, `log.md`, `engine/ideas.py`, `tests/test_ideas.py`
- Modify: `make.py` (`ideas`, `posted` commands)

**Interfaces:**
- Produces: `unused_combos(arcs, bosses, settings, used) -> list[tuple]`; `make.py ideas` prints 5 candidate (arc, boss, setting) combos not in `log.md`, open cliffhangers from `series.md` first; `make.py posted <ep>` appends to `log.md`. The agent writes hook/title text for each candidate using the hook-writer and youtube-shorts skills.

- [ ] **Step 1:** Tests: used `{('lost egg','hen','nest')}` excluded; open cliffhanger listed first. Run; expect FAIL.
- [ ] **Step 2:** Implement; seed `ideas.md` with 5 arcs (lost egg, wrong mother, sacrifice, rival boss, watcher reveal) as beat-order templates, `series.md` with "Part 3: who was watching? (from ep02)", `log.md` with ep01, ep02. Run tests; expect PASS. Commit.

### Task 11: `make.py day` batch

**Files:**
- Modify: `make.py`
- Create: `tests/test_day.py`

**Interfaces:**
- Produces: `day(eps: list[str], stages=('build','render','mix','qa','package'))`; markers `episodes/<ep>/.done/<stage>`; a stage is skipped only if its marker exists and its output exists (`story.json`, `video.mp4`, `<ep>.mp4`, `qa.json` with PASS, `package.md`). QA failure stops that episode and continues with the next; ends with a table of ep × stage status.

- [ ] **Step 1:** Test `test_day_resumes_and_reruns_missing` with stage functions monkeypatched: markers for build+render, `video.mp4` deleted → render re-runs, build skipped. Run; expect FAIL.
- [ ] **Step 2:** Implement. Run tests; expect PASS. Commit.

### Task 12: Session setup script and first factory episode

**Files:**
- Create: `setup.sh`, `episodes/ep03_*/beats.json`
- Modify: `README.md` (daily flow: `ideas` → pick → `day` → watch → upload → `posted`)

- [ ] **Step 1:** Write `setup.sh` (idempotent: `npm ci`, prefetch Kokoro + whisper + earshot models, Lilita One font check); run it from the parent directory and see each step succeed. Save it as the environment's setup script with `update_environment` / `create_environment` per `get_environment`.
- [ ] **Step 2:** Acceptance: `python make.py ideas`, pick one (Part 3 cliffhanger first), write its beats, `python make.py day ep03_<name>`. Expected: PASS, wall clock ≤ 45 min, contact sheet of every beat viewed, different boss or setting from ep02. Send the MP4, covers and package. Push. Commit.
