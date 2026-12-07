# Plan: "What If Every Blink Paid You $100?" — long-form (16:9)

Status: DRAFT, awaiting approval. Nothing below is built yet except the 14 s cold open (`episodes/wi00_blink/preview.mp4`).

## Why this premise
- Already proven in the preview: the hero, room, eye close-ups, phone, counter and cash systems exist and can be reused.
- It has built-in conflict, so the video escalates on its own: you cannot stop blinking, you cannot blink while asleep, and blinking faster hurts.
- **Risk:** small channels already post "every blink paid you $1" Shorts. They get a few thousand views, so the idea is not unique. What sets this one apart is the two retention devices below and the production quality, not the premise.

## Format
- Length: 9:00–9:30, which is past 8:00 so mid-roll ads are possible. About 1,350 spoken words at roughly 150 words a minute.
- Style: same as the preview. 3D toon hero and room, 2D eye close-ups and infographics, number stamps, a clock and chapter tag, sound words, one highlighted caption word.
- Voice: Kokoro am_michael, free, same as the preview. **Risk:** a TTS voice over 9 minutes sounds flatter than over 14 seconds. A human voice would be better.

## Two retention devices (the differentiator)
1. **Viewer counter.** A small corner HUD reads "YOU'D HAVE: $X". It counts the viewer's own blinks while they watch, at 15 a minute. It is introduced in the first 30 s ("by the end of this video you'll have made...") and paid off at the end.
2. **Open loop: who is BLINK BANK?** The notification sender is a mystery from 0:10. Each chapter adds one clue: no phone number, no address, the deposits come from nowhere. It is resolved in the last minute.

## Chapter beat sheet
Every chapter opens with the clock tag and ends with a number stamp and a tease of the next problem.

| # | Time | Clock tag | Beat | Payoff number / visual |
|---|------|-----------|------|------------------------|
| 0 | 0:00–0:30 | 7:00 A.M. — DAY ONE | Cold open (the existing preview, extended): blink, ding, +$100, $1.44M a day, something gets in the eye. Viewer-counter promise. Title slam. | $1,440,000 / DAY |
| 1 | 0:30–1:30 | 7:05 A.M. | The test: mirror staring contest, wink = half? (No, a wink doesn't count. That's a rule.) The bank app shows the sender "BLINK BANK" with no logo and no number (clue 1). | Rules card: 1 full blink = $100 |
| 2 | 1:30–2:30 | 9:00 A.M. | The exploit: speed blinking at 4 a second makes $24,000 a minute. Montage, the counter rockets. Then dry eyes, headache, twitching eyelid. | $24,000 / MIN, then a crash |
| 3 | 2:30–3:30 | 2:00 P.M. | The doctor: the eye doctor sets a limit. Infographic on why we blink (tear film). Eye drops become the most important thing he owns. | "MAX SAFE RATE" gauge |
| 4 | 3:30–4:30 | 11:00 P.M. | The sleep problem: closed eyes earn nothing. 8 hours of sleep "costs" $X. He tries staying awake (caffeine montage) and it goes badly. He accepts sleep. | SLEEP COSTS $X / NIGHT |
| 5 | 4:30–5:30 | DAY 3 | The bank calls: "BLINK BANK" deposits trigger a fraud freeze. The bank cannot trace the sender (clue 2). Tax letter. | $X after tax |
| 6 | 5:30–6:30 | WEEK 2 | Hacks: he moves somewhere dry and windy because wind and pollen make you blink more. Onions, allergy season = payday. | Rate chart going up |
| 7 | 6:30–7:30 | MONTH 1 → YEAR 1 | Scale: comparisons by size and stacks (a house, a jet, an island, a stadium). Fame: TV news, scientists. | $X / YEAR, rich-list climb |
| 8 | 7:30–8:30 | YEAR 40 | Lifetime math: total blinks in a life and the total fortune. The rich-list position. | $X BILLION |
| 9 | 8:30–9:15 | ??? | Twist: BLINK BANK revealed (see below). Viewer counter payoff: "you blinked about 135 times watching this, so you'd have $13,500." End-screen bait for the next what-if. | YOU'D HAVE: $13,500 |

### Twist options (pick one)
- **A (recommended):** The money was never free. Every blink is taken out of a "blink balance". The last notification reads "BLINK BALANCE: 1 REMAINING". Ominous and funny, with a strong comment bait ("would you still take it?").
- **B:** It's the viewer. BLINK BANK has been charging *you* $100 per blink the whole video, with the counter flipping red. Funny, but some viewers may feel tricked.
- **C:** It's wholesome. He gives most of it away and blinks slowly. Safe, weakest retention.

## Numbers (verify during scripting; none are final)
- Blink rate around 15 a minute (published ranges are about 15–20). 16 waking hours a day gives 14,400 blinks a day, which is $1.44M a day and about $525M a year.
- Fastest voluntary blinking is assumed at 4 a second. Verify this.
- Tax: US top federal bracket 37%. State tax varies, so keep it as "about half" if it is not specific.
- Every number on screen gets a source note in `episodes/wi01_blink/sources.md`.

## Production
- **Shot kit, not hand-built shots.** At preview density, 9 minutes would be about 340 hand-coded shots, which is not realistic. Instead, ~12 reusable templates are driven by a `shots.json` keyed to word times:
  - eye XCU
  - phone notification
  - hero in room (pose and expression presets)
  - counter / infographic
  - cash rain
  - comparison stacks
  - letter / document
  - TV news frame
  - doctor
  - chart / gauge
  - montage grid
  - title / chapter card
- **New sets: two 2D backdrops only** (doctor office, windy desert). The bank and the news appear as 2D frames, so no new 3D rooms.
- **Shots:** about 150–180 shots, averaging 3–4 s each, with a pattern interrupt at least every 6–8 s.
- **Render:** about 5x real time, so about 50 minutes for 9 minutes of video. No paid credits are needed.

## Checkpoints (you approve each)
1. Script with timings and on-screen numbers, plus the sources file.
2. Chapter stills sheets (an animatic), 8–12 frames per chapter.
3. Full render, with QA on every chapter:
   - contact sheet at 4 frames per second
   - black and frozen frame detection
   - −14 LUFS and true peak below −1.5
   - earshot sync check
4. Thumbnail (3 options), title and description.

## Open decisions (yours)
1. **Channel.** The current channel is Roblox-story Shorts. A 9-minute what-if there confuses its audience signals. **Recommendation:** start a new channel for what-ifs.
2. **Twist:** A, B or C.
3. **Voice:** Kokoro (free, ready now) or your own recording (better retention).

## Policy notes
- Animated and non-realistic, so the "altered content" label is likely not required. Re-check at upload.
- This is one strong, script-led video, not a templated batch. Mass-produced lookalikes risk YouTube's inauthentic-content rule for monetization.
