# Map plan: part 1 (Base + Forest edge)

Goal: one reusable 3D set for many Steal An Egg Shorts, with 2D drawn characters in it.
It is a video set in our own art, not a playable game. No ripped models, logos, UI art or music.

## Tool
`cartoon-3d-short` skill (installed, from github.com/mromidev/claude-animated-shorts, MIT): three.js inside Remotion.
No Remotion project found on this PC, so we scaffold one and start from the skill's `templates/bridge/`.

## What the area looks like
Seen in SkellyPlays gameplay (youtube.com/watch?v=NmDCfLjBZv4). The Forest interior was NOT seen:
it is our own design based on the wiki (Chicken guardian, first biome, no speed needed).

```
                 FOREST (stylized)          z = 60..90 m
          trees      nest  CHICKEN  nest      trees
      ---------------- red line ------------  z = 55
  W   [Trails shop]    [chained gate]    [OP shop]     z = 48     W
  A                                                               A
  L        egg spots (small eggs on grass)           z = 30..40   L
  L                                                               L
       [plot 1]|fence|   run lane (8 m)   |fence|[plot 2]  z = 5..25
       [plot 3]|fence|   treadmill        |fence|[SELL pad] z = -10..5
      --------------------- back wall -----------------------
              40 m wide, walls 8 m high
```

## Assets
| 3D (simple blocks) | 2D (drawn cards) | Overlay |
|---|---|---|
| studded green floor, tan brick walls | noob (walk, run, carry, hold) | 3-word yellow-keyword captions |
| wooden fences, plot pads | Cerberus (from last Short) | speed + cash counter, own lettering |
| 2 awning stalls, chained gate, SELL pad | Chicken guardian (calm, angry, sad) | egg reset timer |
| treadmill, red line | 3 pets: Chicken, Dog, Bear | "+$2" popups |
| low-poly trees (CC0 Kenney, recoloured), nests | eggs, dust, hearts | signs |

## Camera moves (reusable presets)
1. **Drone reveal:** high over the back wall, dive down the lane to the noob (hook).
2. **Egg push-in:** low, slow push on the egg, Forest blurred behind.
3. **Chase:** camera runs backward down the lane, noob front, Chicken behind, shake.
4. **Line crossing:** side view, freeze as the noob crosses the red line.
5. **Plot orbit:** slow arc around a plot while pets pop "+$".

## Look
Bright noon sky, black ink outlines on the world, background blur on close-ups, bloom only on eggs and money.
Our format overrides the skill's defaults: ~28 s (not 55-70), captions on, local TTS, current SFX style.

## Build steps (each ends with something to look at)
1. Scaffold Remotion + three.js; render one test frame.
2. Grey-block layout; 5 stills, one per camera move. **You approve the layout.**
3. Paint textures, ink, sky, lights; 5 stills again.
4. Draw the noob and Chicken cards with walk/run poses; 5 s test clip.
5. HUD, captions, popups.
6. Script, voice, SFX, full Short, frame QA.

Renders use a temp folder with plenty of space (158 GB free on C:; Remotion bundles pile up).

## First story on this map: "The Slowest Guardian"
- "Nobody is scared of the Chicken." Day 1: a noob with 10 speed barely escapes her.
- Day 30: he is so fast she never gets close. Other thieves do not even look at her.
- Day 100: she stops chasing. She just sits on the empty nest.
- He walks back, steps off his speed, and runs slowly. She chases. Both happy.
- CTA mid-video: "Like so she can catch him once."
- Last line loops to the first: "Nobody is scared of the Chicken..."
