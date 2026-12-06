You are taking over a YouTube Shorts channel, "Kairox" (handle @Kairox), that makes emotional 2D-character animated Shorts set in the Roblox game "Steal An Egg". Work in C:\Users\vhulb\ClaudeMain\projects\KairoxShorts (move the session there first). Be concise, verify by looking at real frames, and finish to a final MP4 without next-step questions. Ask only before spending credits (vidIQ) or publishing.

## What exists (episode 1, finished)
- ep01_chicken/: "The Slowest Boss In Steal An Egg" (31.7 s). Read film.js, chars.js, world.js, tokens.json, timing.json, tts.py, mix.py, shot.py, remux.sh. Final: chicken.mp4. chars.png = the character expression sheet. ref/ has the older Cerberus Short (render.py = skia renderer), MAP_PLAN.md, kairox_avatar.png.
- Tech: three.js world (blocks + black ink outlines, day/gold/dusk light presets) with 2D Canvas "cards" for characters (billboards, 1024px, ink outline), a 2D overlay canvas for captions/pills/hearts, rendered frame by frame with Playwright (channel chrome) to ffmpeg. Run: `uv run -q --with playwright python shot.py <times...>` for stills (sheet.png), `python shot.py` for the full video, `bash remux.sh` for audio mix + fixed-gain loudness. Voice: Phonon via `uv run -q --with ptts python tts.py` (voice "Easton"); it writes timing.json that drives every shot. Music is my own piano arrangement from earshot felt_piano notes (mix.py). Install deps with `npm i three` in the episode folder.
- Results: ep1 had 71.8% stayed-to-watch, 4.2% likes, +60 subs in 11 h (the Cerberus Short before it: 61.6%, 1.7%, +9). Keep what worked: opening already mid-action, emotion carried by faces, day-to-dusk light, quiet beat before the turn, few SFX, a like-prompt at 1/3-1/2, the last frame looping into the first.

## Rules that apply (from the owner)
- Niche = Steal An Egg world and the same general format as the channel "What The Blox?!" (private study only; never copy its scripts, characters or shots, never name it). Stories, art and voice are ours. This is a stylized video set in our own art, not a playable game clone: no ripped game assets, logos, UI art or music.
- 1080x1920, 30 fps, ~30-33 s, narrated, English. Captions: Lilita One (font.ttf), 3 words per caption, yellow keywords, pop-in, positioned ~72% down the frame (y=1380 of 1920) so Shorts UI does not cover them; break on phrases, never mid-phrase. Watermark "@Kairox" top centre, 75% opacity, in every video.
- Loudness about -14.9 LUFS (ffmpeg ebur128), true peak below -1.4. Use a fixed gain, not dynamic loudnorm (it destroys the quiet beat). Music sad/soft; sound effects only on key beats (far fewer than cuts); a swish on each whip transition.
- Never report done before viewing the actual frames (contact sheet of every beat) and checking: no black/frozen frames, loop frames match, loudness, SFX sync with earshot `timeline`. Long renders go in the background with an ETA. Before reusing a character in a new engine, port the approved drawing one-to-one, then add detail. Log mistakes to ~/.claude/LESSONS.md with the lessons-learned skill. Read ~/.claude/LESSONS.md first.
- Titles: "The [X] Boss In Steal An Egg [twist] + 1-2 emoji + #roblox #stealanegg". Give title + backups, description (hook, tease without spoiling, "Comment ___ so ..." call, hashtags, handle), and tags (under 500 chars) with each video. State that CTR is not guaranteed.

## TRACK A: make Episode 2 (the video)
"The Egg He Stole Hatched" (Chicken Part 2). Hero is now Kairox, my avatar: see ref/kairox_avatar.png (messy ginger/orange swooping hair, huge open-mouth grin, black shirt, blocky Roblox build, bright sky-blue background). Redraw the noob as Kairox in chars.js (new hair, black shirt, same body/arm/leg rig and the same expression set: happy, joy, determined, scared, sad, cry, guilty). Show me a side-by-side still of old noob, Kairox and the Chicken before building scenes. Add a baby chick (same rig, expressions: curious, peeping, sleepy, joy). Reuse the map, Chicken, music approach and overlay code.

Story (draft; improve it, keep the beats and ~90 words):
a hook (frame 0 already mid-action: an egg cracking on a plot, Kairox flinching, small shake): "The egg he stole was hers."
b "He kept it warm at his base. Every night. For a hundred days."
c "Then it cracked. A tiny chick. It followed him everywhere."
d (like prompt at 1/3-1/2) "Smash like, so the chick finds its mother."
e "He carried it back to the Forest. To the nest where she waited."
f (then a held ~1 s silence) "She didn't know it. She chased them both away."
g "But the chick stopped. And peeped."
h "She froze. Mothers always know."
i (slow-motion reunion, hearts, big piano swell) "And she never chased him again."
j loop line that flows into frame 0, plus "Comment PART 3 for the chick's first day."
Beats that must be present: stake (she lost her egg), a cost (he nearly lost the chick/was chased off), a held silent moment, a recognition payoff, like-prompt, looping end. The voice on sad lines is slower and softer than the neutral tempo.

Polish list to apply (the video must look better than ep1): (1) sharper first 2 s with a camera punch/shake; (2) slow motion + camera punch on the reunion, a held pause on the lowest beat; (3) cluck/peep sounds on reactions, a sad sting, a more memorable piano melody; (4) sunset light rays, fireflies/stars at dusk, swaying grass, drifting clouds, more tree variety, squash-and-stretch on run/land, feather and hair bounce, background blur on fast shots; (5) phrase-based caption breaks. Also output a custom cover image (crying/hopeful close-up, no text).

## TRACK B: a system to make videos faster (build it WHILE doing Track A; episode 2 is its first user)
Goal: a new episode = write one story file + run one command, with the engine reusable.
1. Move shared code into engine/ (world.js, chars.js, overlays, captions, mix, render) and keep episodes in episodes/<slug>/.
2. Make shots data-driven: episodes/<slug>/story.json with lines (id, text, speed, gap after), light per shot, shot type from a library of named camera presets (chase, push-in, side-track, orbit, closeup, wide, whip), characters/moods/props, overlay items (day pill, speed counter, like button, comment bubbles), and sfx/music cues. film.js renders any story.json.
3. One CLI `python make.py <cmd> <episode>`: new (scaffold from a template), voice, stills (contact sheet), render (background, prints ETA), mix, qa (black/frozen frames, loop match, LUFS/peak, caption safe-zone check), package (title + 2 backups, description, tags, cover frame), all.
4. First prove it: port ep01 to story.json and confirm the render matches chicken.mp4 (compare frames); then build ep02 only through the system. Keep episodes/ep01 working.
5. Write a short README.md of the commands and the story.json fields, and a template story to start the next idea. Idea backlog for later episodes: Bear who lets noobs win, the $1/s pet, the Swan who waited every night, the hoarding Raccoon.

## Deliver
Send me with SendUserFile: the final MP4, the cover image, and the character sheet (Kairox + chick). Reply briefly: duration, LUFS, what is better than ep1, title/description/tags, how to run the system. No closing question unless a decision is truly mine.
