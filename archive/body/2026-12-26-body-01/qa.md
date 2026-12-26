PASS

# QA: 2026-12-26-body-1, "What Happens When You Get a Static Shock?" (round 2)

Frame 1 test (muted, frozen, 0.0 / 0.9): YES. A giant fingertip, doorknob and spark under a readable "WHO ZAPPED YOU?" (owner directive 2026-12-25: sensation + on-screen question in the first 2 s). Bigger sensation than the leg-bouncing or bruise openers.

## Round 1 (FAIL — spark ~75 px, face dominated) fixes, verified
1. Extreme close-up opener (zapClose). 2. Spark holds and surges on "ZAPS", cut to the hero at ~1.8 s. 3. Hero's left arm inside the frame. 4. Loop: last frame = frame 0 in the picture area. 5. A/B pills stay big to the cut. 6. B pill clear of the right edge. 7. Grey crackles removed. 8. "Z"-like zigzags at the socks removed. 9. Hair strokes clear of the B pill. 10. HUMID/DRY clear of the dial rim. 11. KNUCKLE pill off the ear, leader reaches the fist. 12. Lips and tongue redrawn (no burger/grimace). 13. Evaporation wisps beside the head. 14. Finger stops short of the knob.
Run tidy-up after round 2: S05 window ring radius 140 → 115 (was ~7 px from the left edge).

## Checks
- "you" not revealed by pill, tracker or caption before it is spoken (caption 23.99, check 24.04).
- TEST 14 control: no silent end question; no MYTH stamp, no share line, no voltage numbers.
- Captions one yellow each, spelling right, ≥0.3 s; L1/L7 re-chunks and hand-fixed timings correct.
- Facts match script.json sources (UKy SciWorks, McGill OSS, Alaska GI, Northeastern, OSU Wexner). No gore, no medical advice.

## Notes
- meta.json rewatch_detail/first_frame: the hero and charge dots now first appear at ~1.8 s, not frame 1.
