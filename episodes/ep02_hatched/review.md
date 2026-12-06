# ep02 harsh review (2026-12-06)

Method: `make.py qa` (layout checks + earshot), 3 fps contact sheets of all 32.8 s, full-size stills on every suspect frame.

## Found and fixed
| t (s) | Defect | Cause | Fix |
|---|---|---|---|
| every cut | Swish = 1.8 s of hiss under the narration, peaking 0.5 s after the cut; earshot heard no swish at 2.19 / 23.25 / 32.21 | `sfx/swish.wav` was a long whoosh; visual whip lasts ±0.13 s | New 0.38 s swish (60 ms attack, peak inside the whip). SFX hits ≤40 ms: 50% → 78%, 0 silent cues |
| 9.0–10.0 | Egg visible behind Kairox's legs right after it hatched | decorative field egg at (0,42) sat on the carry-path anchor (0.2,40.5) | field egg moved to (4,44). (First guess, the nest egg, was wrong: the stills still showed it.) |
| 11.3–13.0 | LIKE pill sits on Kairox's hair; "pls?" bubble covers his cheek | like camera aimed too low; bubble anchored at face height | aim y 1.75 → 1.92, pill y 300 → 260, bubble moved beside the chick |
| 20.7–21.0 | "SHE FROZE": comb cut by the top edge | push-in too close | camera pulled back 1 unit |

## QA gaps found (checker passed bad frames)
- `head_crop` only checked left/right edges → now checks the top edge too (`test_head_crop_top_edge`); on the pre-fix layout it flags exactly 20.67.
- Overlay bubbles ("pls?", "peep!") over faces are not checked: overlays are not in `layout.json`. Deferred.
- Continuity (props that should be gone) cannot be auto-checked; stays in the eyes-on review.

## Checked, acceptable
- Loop seam: last frame matches frame 0; the low PSNR (19.4) is only the hook caption and pill popping in on frame 0.
- 24.2 / 26.8: the chick's face sits above the caption (the contact-sheet thumbnail made it look covered).
- "MOTHERS" / "SOMETHING" one-word captions: dramatic beats, kept on purpose.
