# Kairox Shorts engine

## Daily flow (~30 min hands-on, 2-3 Shorts)
```
python make.py ideas                     # 5 candidates: open cliffhangers first, then unused arc x boss x setting
# write episodes/<ep>/beats.json (copy episodes/ep03_owl/beats.json): boss, baby, setting, arc, 11-12 beats
python make.py day ep04_a ep05_b         # build -> render -> mix -> qa -> package, each episode in turn (~10 min each, resumable)
# watch each <ep>.mp4 + qa_sheet.png, upload with package.md, then:
python make.py posted ep04_a             # logs it so ideas never repeats the combo
```
New cloud session: pick the **kairoxshors** environment; its setup script runs `setup.sh` (voice, whisper, earshot, CC0 sounds).

### beats.json
| key | meaning |
|---|---|
| `arc_name` | the story arc from `ideas` (logged to log.md on package) |
| `boss` / `baby` | hen/chick, duck/duckling, owl/owlet, swan/cygnet |
| `setting` | nest, pond, barn, snow |
| `arc[]` | light per beat: day, gold, dusk, night |
| `keys[]` | caption words drawn yellow |
| `beats[]` | `{id, scene, line, say?, gap, speed, ...}`; scenes: hook carry hatch talk like chase turn freeze reunion watcher comment loop react sacrifice wide; `like` must land at 33-50% (compile checks) |
| `package` | title, backups, description, tags (<500 chars); CTR is never guaranteed |

## Hand-built episodes (story.json)

One `story.json` per episode → narrated 1080x1920/30fps Short with captions, music, SFX, cover and upload text.

```
python make.py new ep03_bear            # copies episodes/_template (or --from ep02_hatched)
python make.py voice ep03_bear          # TTS (Phonon "Easton") -> vo/*.wav + timing.json
python make.py retime ep03_bear         # re-apply gaps only, no TTS
python make.py stills ep03_bear         # sheet.png, one frame per shot (check framing here first)
python make.py render ep03_bear --wait  # video.mp4 (background; log + ETA in render.log)
python make.py render ep03_bear --draft --wait  # quick look: video_draft.mp4, 540x960@15, ep02 = 142 s vs ~530 s final (27%)
python make.py mix ep03_bear            # mix.wav -> <ep>.mp4 at fixed gain (no loudnorm)
python make.py qa ep03_bear             # black/frozen, loop PSNR, LUFS/TP, caption safe zone, SFX sync, qa_sheet.png
python make.py package ep03_bear        # cover.png + package.md (title, backups, description, tags)
python make.py all ep03_bear            # everything above
uv run -q --with pytest --with numpy --with playwright python -m pytest tests -q   # tests
```
Needs `uv`, `ffmpeg`, `npm i` (three.js) at the root. Windows uses local Chrome + D3D11 (`engine/serve.py LAUNCH`); Linux uses SwiftShader.
Character sheets: `ROOT=. uv run -q --with playwright python engine/csheet.py all|cmp out.png`.

## story.json

| key | meaning |
|---|---|
| `title`, `polish` | name; `polish:true` adds trees, tufts, swaying grass, drifting clouds |
| `voice` `{name,pitch}`, `start`, `tail` | TTS voice, lead-in and tail seconds |
| `lines[]` | `{id,text,speed,gap,pitch?,say?,soft?,level?}`; `/` marks caption phrase breaks; `say` overrides pronunciation; `gap` after the line (held silence) |
| `captions` | `{mode:"phrase", y:1380, maxW, keys:[yellow words]}`; max 3 words, broken at `/` |
| `cast` | `{ID:{draw:"kairox"|"noob"|"hen"|"chick"|"eggc", size}}` |
| `fx` | `whips`, `dips`, `flashes`: lists of times |
| `shots[]` | `at` (time), `light` day/gold/dusk/night (keyable), `blur`, `slow`, `rays`, `dust`, `world`, `cam`, `chars[]`, `over[]`, `repeat`/`uOffset` (loop shot) |
| `cam` | `preset` chase/side/push/orbit or raw `pos`/`look`; `fov`; `shake`; `punch:[u..]`,`punchAmt` |
| `chars[]` | `id,x,z,mood,run,look,sit,tears,hop,tilt,squash,scale,tOff,show,...` (any value keyable) |
| `over[]` | overlay items: pill, lines, hearts, stars, like, bolts, stamp, bubbles, word, sparkles, rays, flash; `from`/`to` in shot-u |
| `music` | `{level, parts:[arp|note|pad|melody|chord]}` with `from`/`to`/`at` times, `gain` keys |
| `sfx[]` | `{name (engine/sfx/*.wav), at, amp, rate?, n?, every?, ...}`; keep to key beats + a swish per whip |
| `loudness` | `{target:-14.6, limit:.84}` fixed-gain remux |
| `cover` / `coverShot` | time to grab clean, or a dedicated shot rendered for the cover |
| `package` | `title`, `backups[]`, `description`, `tags` (<500 chars) |

**Times:** seconds, `"c"` (line c start), `"c.end+0.2"`, `"c-0.07"`, `"END-0.62"`.
**Values:** a number; keys `[[u,v,ease]]` (eases s l sq in out pop step lx); `{lin:[a,b]}`; `{sum:[...]}`; `{sin|abs:[amp,freq,phase]}` (`clock:"t"`); `{arc:[amp,u0,u1]}`. Key times: seconds, `"45%"` of the shot, `"45%c"` of line c.

## Idea backlog
- The Bear Boss who lets noobs win (and why)
- The $1/s pet nobody wanted
- The Swan who waited every night
- The hoarding Raccoon
- Chicken Part 3: the chick's first day
- Part 4: who stole the Owl Boss's egg?
