PASS

# QA: body, "Do broken bones grow back stronger?" (2026-12-24-body-1), round 2

Frame 1 test (vs bruise / leg bouncing): YES. Muted and frozen it reads as "ouch, he fell and broke his wrist": wince, palm flat on the ice, impact burst, red ring on a cracked bone (crack depends on the small lens).

## Round 1 (FAIL) fixes, verified on fresh frames (review/q3)
1. S15 grey "slip marks" bar across the hero: removed.
2. S12 fracture line reappearing during "reshaping": removed (gap 0, broken false).
3. bnbForearm thumb bones outside the skin outline: now inside it.
4. AROUND IT meter nearly empty (overclaim): now moderate (0.6→0.4) and matches BREAK SITE at the end.
5. S06 stray ticks on the shirt: removed.
6. S13 clasped/pleading hands: now one hand holding the other wrist.

## Checks
- Hook: premise at frame 1, caption from 0.4 s.
- Captions: 1-3 words, one yellow, spelling right, all ≥0.38 s; hand-fixed timings (Does, Answer:, Months, Get, It) and re-chunked lines 2/4/7/8 correct.
- Verdict not shown early: "SAME." at 23.55, check at 23.6. Re-hook visuals match "that spot can be stronger".
- TEST 14 control: no silent end question; no share line, no MYTH stamp. COMMENT A OR B only during the reveal (~1.7 s).
- Tease: blocked nostril swaps on "swaps". Loop: last frame matches frame 1 apart from end-card badges and caption.
- DISUSE leader crosses the cast outline to reach its bone (no text crossed) — acceptable. Legs off the left edge read as a natural sprawl, lower leg above y1160.
- No gore; scratch pose not rude; only advice "get it checked".
- Facts match script.json sources (SDU 2026, Hackensack 2021, McGill OSS, KidsHealth, AAOS, Cleveland Clinic).

## Fix list
None.
