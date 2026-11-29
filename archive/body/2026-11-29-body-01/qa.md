PASS
Round 2 re-check: all three round-1 blocking defects are fixed. CHECK OK, duration 34.76 s.
- S03 (frames 5.3, 6.9): rings no longer cover the MOUTH / SKIN labels, which now sit at y~885 under the rings. Mouth ring left edge ~50, skin ring right edge ~1055 (faint grey outer glow ~1060). The lens edges have >=40 px margin. Optional polish: shift the skin lens ~10 px left to clear 30 px for the glow.
- S05 (frame 11.8): shock lines and ear now max ~x1025, which is 55 px margin.
- S12 (frame 27.0): racer bib right edge ~x930 and legs end ~x890, clear of the finish strip (~x955). No overlap.
- Hook vs last frame: frame 0 and 34.73 are identical outside the badges and caption. The steam is moved right so it no longer covers the tongue, and the tongue, red tip, sparkle, tag and pills all read cleanly. The end-card badges stay on (convention).
- Frame 0 has no caption (it starts at 0.35 s) but the premise is fully on screen.

--- Round 1 notes (resolved) ---
Round 1 QA, body / inside-out, "burn your tongue". Check OK, duration 34.76 s (matches). 3 blocking defects, all small. Everything else passes.

## Blocking fixes
1. S03, 5.25-5.85 (ring on "mouth") and 6.70-7.40 (ring on "skin"): the K.hiRing(…, 250, 250) glow ring (a) sits on top of the MOUTH / SKIN label pills and hides them (frame 6.9: "SKIN" is half covered; frame 5.3: "MOUTH" is half covered), and (b) reaches x~28 px on the left (mouth ring) and x~1080 on the right (skin ring), which breaks the 30 px edge margin at camera push.
   Change: in src/shots.js (S03) use hiRing radius 228 instead of 250 (ring then ends ~x62 / ~x1018 plus glow), move the two K.pill('MOUTH'/'SKIN', …, 870, …) calls to y 885, and draw them AFTER the two hiRing calls so the labels are never covered. Re-check that the A FASTER pill (y 1003) still has >=25 px gap under the labels.
2. S05, 11.55-11.89 (on "scorches"): shock lines above the hero's head reach x~1070 (only ~10 px margin) and his right ear is at x~1060. Frame 11.8.
   Change: move the hero face about 50 px left (center x 840 to ~790) or shorten the shock lines by ~30%, so the max x of lines and ear is <=1020 at full push. The pizza tip (x~470) still clears the face.
3. S12, 25.65-27.97 (frame 27.0): the mouth racer's bib "HEALING GENES ALREADY ON" and its legs overlap the checkered finish strip (strip x~955-1025, bib right edge ~985).
   Change: stop the racer so its bib right edge is <=940 (racer center about x830 at the finish), or move the strip right ~60 px (it must stay <=1050). The "3 bars vs 1" distance bars can stay.

## Non-blocking (do if cheap)
- Hook S01 0.0-2.4: steam wisps cross the right half of the tongue and the regrowing-bud sparkle. Shift the steam about 40 px right or lower its alpha so the tongue and red tip read cleanly at 0.5 s. Not a fail: the tongue, spoon, tag and pills are all clear.
- Bib label is tiny (~16 px type); acceptable as rewatch detail. Toe badge in end card is small but readable.

## What passes
- Section 7: frame 1 carries the hook (tongue on steaming spoon, red tip, UP TO 10,000 TASTE BUDS tag, A / B pills, caption by 0.35 s; nothing empty in the first second). Line 2 has "ten thousand". Last frame loops to frame 1 with no black and the same scale and positions; the end-card badges BODY FILES, FOLLOW and NEXT stay on (convention, OK). Length 34.76 s.
- Caption zone: nothing within 80 px of caption top (~y1245). Closest are the hook pills (bottom ~1137, 108 px), the ONE STUDY pill in S11 (bottom ~1130) and the 3x pill in S12 (bottom ~1110). All clear.
- Captions: 36 chunks, each has exactly one yellow word. Chunk boundaries sit on the cuts (2.43, 4.87, 7.89, 10.23 ...), so no chunk runs past a cut. Shortest chunk 0.48 s (>=0.3). Text matches script.json. Spelling OK.
- Reveals: S03 A pill at "faster" 5.76 and B at "slower" 7.14; S11 check on "faster"; ONE STUDY on "One"; 3x on "three"; 10 DAYS on "ten"; NEXT pill and tease start on "Next" (30.62), not before. No effect appears before its cause.
- COMMENT A OR B is full size at 24.25, 24.6 and 25.25 (about 1.6 s on screen). It sits at y~190, clear of the lanes and caption.
- On-screen text is only 10,000 / 10 DAYS / 3x plus labels (MOUTH, SKIN, BUMPS, TASTE BUD, ONE STUDY, HEALING GENES ALREADY ON), and all trace to the meta sources. Singular/plural OK ("TASTE BUD" tag on one bud, "BUMPS", "10 DAYS"; series name BODY FILES vs voiced "Body File" is fine).
- Edge margins elsewhere OK: calendar right ~1005, stopwatch zaps ~1042, S08 push clear. Pizza hand and pants leg enter from off-frame on purpose (OK). Table at the right edge in S14 is scenery.
- Facts: Cleveland Clinic 2,000-10,000 taste buds and ~10-day regrowth; NIH and Science News 2018 about 3x faster, hedged with "One study"; Stanford two-wave pain only in the tease. Safety line is only "Blisters or lasting pain? See a doctor." No medical advice beyond that. Burn visuals are mild (red tip, steam, no gore). S06/S08/S09 full-bleed pink backgrounds keep white captions legible, so they are acceptable.

## After fixing
Re-run `node tools/capture.mjs check`, then cues and mix (timing is unchanged). Re-check frames 5.3, 6.9, 11.8 and 27.0 only.
