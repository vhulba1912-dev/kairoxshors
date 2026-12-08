# Plan: "What If Every Sneeze Teleported You?" — long-form #2 (16:9)

Status: DRAFT, awaiting approval. Nothing is built.

## What changes vs wi01 (the lesson)
wi01 was a narrated explainer: about 22% of its runtime is 3D, all in one bedroom, with one character who only changes poses. The rest is 2D cards. Nothing walks, runs or chases, and the problems are told rather than shown, so there is no real climax.

Rules for wi02:
- **At least 70% of runtime in 3D**, across 3 sets.
- **2D number cards** only for 3–4 beats, each 3 s or shorter.
- **Show, don't narrate.** Every problem is a scene with action. The narrator bridges between scenes and never replaces one.
- **A real arc:** want → fun → threat → chase → climax rescue → twist/hook.
- **Dialogue,** not just a narrator. Two or three Kokoro voices; mouths animate from the voice-over level.

## Why this premise
- The sneeze is involuntary, so conflict is built in. You can't sneeze when you need to, and you always sneeze when you shouldn't.
- Teleporting justifies new locations and constant motion: running, falling, popping in and out.
- There is a real science hook: some people sneeze when they look at bright light (the photic sneeze reflex; estimates of how common it is vary, verify). That gives the hero a "trigger" he can use: sunlight, pepper, pollen.
- **Risk:** "what if you could teleport" is a common topic. The sneeze trigger, the characters and the chase are the differentiators.

## Story (target ~7:00; don't pad to 8:00)
| Act | Time | Beat (on screen, 3D unless noted) |
|---|---|---|
| Cold open | 0:00–0:25 | Kitchen. Pepper. He winds up, sneezes, POP. He lands in his pajamas in the middle of the street, a car honks, he dives aside. Title slam. |
| 1. What just happened | 0:25–1:30 | He walks home barefoot past staring neighbours. Sun in his eyes, sneeze, POP, he lands in the park pond with ducks. Card: "1 in 4 people sneeze at bright light" (2D, 3 s). He tests at home: sneeze, bedroom; sneeze, roof. The rule: he lands wherever he's thinking about. |
| 2. The fun | 1:30–3:00 | His best friend PIP (new character) films it. Montage: no more school bus, front of every line, the top of the stadium. The video goes viral; a phone fills with views (reuses the wi01 phone template). |
| 3. The threat | 3:00–4:15 | A gray van. Two agents in sunglasses knock. "We'd like to study your nose." He runs. Chase down the street: fences, a jump over a trash can. He can't sneeze when he needs to (no pepper). They nearly grab him; a cat sheds into his face, sneeze, POP, escape. |
| 4. Climax | 4:15–5:45 | The fair at night. Pip is stuck at the top of a broken Ferris wheel in the wind. The agents block the path. He runs into the flower stall: pollen, the wind-up... and it fizzles (fake-out). A second try works: POP to the top. He grabs Pip; the cabin tips. He has to sneeze again while falling: POP, and both land in the park pond (callback). |
| 5. Resolution + hook | 5:45–7:00 | The agents turn out to be allergy researchers. He agrees to help on his terms (pepper supply for life). Final gag: he catches a cold. Rapid sneezes take him to the desert, an iceberg, the Moon (each 1 s). Last sneeze: POP into a pitch-dark room, and something breathes. "Part 2?" Comment bait: "where would YOU sneeze to?" |

## Cast (one procedural rig, recoloured and restyled)
- **Hero:** the existing orange-hoodie rig.
- **Pip:** a smaller, purple hoodie, different hair, glasses.
- **2 agents:** gray suits, sunglasses, taller.
- **6–8 crowd extras:** palette-swapped low-detail versions for the street and the fair.

## Sets (3 new, built from primitives like the bedroom)
1. **Home:** the existing bedroom plus a kitchen corner (counter, stove, pepper shaker).
2. **Street:** two-sided houses, sidewalk, fences, cars, a lamp post. It also works as the chase lane.
3. **Park + fair:** pond with ducks, flower stall, Ferris wheel, string lights. There is a day and a night lighting state (`night()` already exists).

The roof, the stadium and the montage gags reuse sets or are one-shot 2D backdrops.

## Engine work (the real cost)
1. **Locomotion:**
   - procedural walk, run, jump, fall and dive cycles (limb swing, body bob, lean);
   - path-following along spline points with ground snap.
2. **Sneeze action:** a four-stage wind-up (head back, eyes squint, nostrils flare, snap forward), then a teleport effect (swirl, puff, pop) and an arrival squash-and-stretch.
3. **Multiple characters:** rig instances with palette and size options; each one is posed or animated independently.
4. **Camera:**
   - tracking and follow shots during chases;
   - dolly and crane moves on the Ferris wheel;
   - a handheld shake option.
5. **Dialogue:**
   - per-line voice choice in story.json;
   - mouth opening driven by the voice-over envelope;
   - speaker turns their head toward the listener.
6. **Template reuse:** caption, chapter tag, phone, card, the mix and the QA pipeline are unchanged.

## Checkpoints (you approve each)
1. Script with dialogue, the beat sheet with shot list, and a sources file.
2. **Motion test (spike, ~15 s):** the hero walks, breaks into a run down the street, jumps a trash can, sneezes and pops, with the camera following. If it looks stiff we fix it here, before anything else.
3. Animatic stills: 8–12 per act.
4. Full render plus QA: 1 fps and 4 fps contact sheets, black and freeze checks, loudness −14 LUFS with true peak ≤ −1.5, earshot sync.
5. Title, description and 3 thumbnails.

## Estimates and risks
- **Render:** bigger scenes and several characters on software WebGL will be roughly 2–3x slower than wi01, so about 40–60 min for 7 min of video. No paid credits.
- **Biggest risk:** procedural animation can look robotic. That is what checkpoint 2 is for.
- **Voice risk:** Kokoro dialogue is flatter than real acting. Your own voice for the hero line reads would help a lot (optional).

## Open decisions (yours)
1. Premise: this one, or another what-if you prefer.
2. Voice: all Kokoro (free), or you record the hero's lines.
