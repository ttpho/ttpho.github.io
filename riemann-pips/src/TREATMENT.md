# Riemann Pips — Treatment

Style: Blob Simulation (`pip-simulation`). Language: Vietnamese voice (edge-tts `vi-VN-HoaiMyNeural`) and burned-in Vietnamese subtitles. ~50 s, 1920×1080, 24 fps.

## 1. Three candidate structures

1. **The census → the walk → the line (chosen).** Overhead on a board already full of 100 Pips, numbered 1–100. Close on three Pips to show the rule (Möbius μ(n): +1 / −1 / 0). Every Pip then walks to its place on the running total M(n), and the crowd *becomes* the chart: a random walk inside a printed mint corridor ±√n. Time-lapse to n = 10 000 (printed line). Turn: Riemann's claim is the same thing as "every zero of ζ stands on the line ½" — the cast pops up on a printed critical line. Ends held still on that line.
2. **Two boards side by side.** Fair coins vs. Möbius signs, two random walks that look the same. Strong idea, but it doubles the cast and needs a second rule explained in 50 s; too much.
3. **A countdown of zeros.** Opens on the critical line, each zero popping up with a pitched note, and only then explains why. Beautiful ending material, but the opening has no rule the viewer can follow; the style wants the rule first, then the crowd.

Chosen: 1. It shows a real computation where one Pip = one integer, uses the medium's "Pips into the chart" for the hinge, and ends on "the cast on a number line" (the zeros), not on the demo's bar chart.

## 2. Logline and arc

A hundred integers each take one step up, one step down or stand still by the rule of their prime factors; together they walk a path that never strays beyond √n — and Riemann's hypothesis says it never will.

- **Setup** (0–14 s): the board of numbers, the rule shown on 6, 7, 12.
- **Turn** (14–33 s): the Pips walk into the running sum; the mint corridor ±√n appears; the walk runs on to 10 000 and still stays inside (M(10 000) = −23, √ = 100).
- **Ending** (33–50 s): "this is equivalent to: every zero lies on Re(s) = ½"; ten Pips pop up on the critical line at the true heights of the first ten zeros; final hold: "10¹³ zeros checked — all on the line. The rest? Unproven."

## 3. Benchmark

- *Agent-based simulation explainers* (one character = one individual, rule then outcome): learn the rule-then-crowd rhythm and the drop from one to all. Don't take characters, colours or layouts.
- *3Blue1Brown's zeta explainer*: learn how a single printed line (Re = ½) can be the whole climax. Don't take its visuals (no complex-plane domain colouring here — everything is printed on paper).

## 4. Shot list

| # | Time | Framing / angle | Move | Why |
|---|---|---|---|---|
| 1 | 0.0–5.0 | Board-wide, high oblique, 100 Pips in a 10×10 grid with printed numbers | slow crane down & orbit | Hook: a full board, the title on the haze above |
| 2 | 5.0–14.0 | Low close-ups on Pip 6, then 7, then 12 (1.2 high, 3.2 away) | slerp between three look points; focus pull | The rule told through individuals: 6 stretches up (+1, cobalt), 7 sinks (−1, tomato), 12 slumps grey (0) |
| 3 | 14.0–17.0 | Rise to overhead | crane up | From one to all: every Pip's colour flips by the rule in a wave from 1 to 100 |
| 4 | 17.0–27.0 | Oblique board-wide, the chart region | slow push along the walk | Pips walk in order to (n, M(n)): the crowd becomes the random walk; mint corridor ±√n printed |
| 5 | 27.0–33.0 | Overhead, rising | crane up / pull back | Time-lapse: the printed path extends to n = 10 000, still inside the corridor; big number −23 |
| 6 | 33.0–45.0 | Low oblique on the second region, a printed vertical axis "Re(s) = ½" | track up the line | The ten zeros pop up as Pips standing on the line at heights 14.13…49.77, each with a pitched note |
| 7 | 45.0–50.0 | Wide, still | camera stops | The result is held ≥ 2.5 s, no breathing |

Four+ moves: crane, slerp/focus pull, push, pull-back, track, hold.

## 5. Beat sheet

- 0.0 marimba pickup; title "Giả thuyết Riemann" on the haze; Pips breathe.
- 1.0 VO1 "Một trăm con Pip. Mỗi con là một số nguyên."
- 5.0 cut-on-beat to close-up of 6; VO2 rule. 6 hops +1 (pitched high note), 7 hops back (low note), 12 slumps (falling sigh).
- 14.0 the colour wave sweeps 1 → 100 (mint band, the morning wave), each Pip's tint flips with a pluck pitched by μ.
- 17.0 VO "Cộng dồn lại…": Pips hop, one by one, to the walk; felt steps; each landing pitched by M(n).
- 22.0 near-silence (music drops to a single held vibraphone) — the corridor ±√n is printed in mint.
- 24.0 VO Riemann's claim; music returns.
- 27.0 time-lapse to 10 000: shaker accelerando; the big number rolls to −23.
- 33.0 second near-silence, then a single glock strike as the first zero pops at 14.13.
- 34–43 ten zeros pop in rising pitch.
- 45–50 final card held, everything still; one bowed vibraphone chord.

## 6. Cue map

96 bpm (0.625 s per beat), 4/4. Sections: intro 0–5 (8 beats), rule 5–14, wave 14–17, walk 17–27, lapse 27–33, zeros 33–45, hold 45–end. Cuts at 5.0 (beat 8), shot 3 at 14.0 (beat ≈22.4 → snapped to the timeline seconds; the picture is the source of truth, the score is written from `events.json`).

## 7. Sound design table

| Section | Ambience | Foley | Music |
|---|---|---|---|
| Intro | soft room tone | breathing, a few felt steps | marimba motif |
| Rule | room tone | hop (+1 up), sink (−1), slump sigh (0) | kalimba plucks pitched by μ |
| Wave | room tone | 100 soft pops | shaker |
| Walk | room tone | felt steps, landings pitched by M(n) | marimba + pizz cello bass |
| Corridor | near-silence | paper print swish | one held vibraphone |
| Lapse | room tone | shaker accelerando, tick roll | marimba ostinato |
| Zeros | near-silence → | pop + mint ring per zero | glockenspiel pitched by height |
| Hold | room tone | none | bowed vibraphone chord |

## 8. Type

- Vietnamese is the film's only language: subtitles alone in the upper line's place (lower left, board-coloured plate, 36 px Inter 500, ink).
- Fredoka has no Vietnamese glyphs, so titles use **Nunito 800** (OFL, rounded, Vietnamese subset) in Fredoka's role; numbers stay Fredoka 600. Labels Inter 500/600; eyebrows in capitals.
- One largest type per frame: title → μ value → M(n) → −23 → "½".
