PASS

# QA: 2026-12-25-body-1, "Is One Side of Your Nose Blocked Right Now?" (round 2)

Frame 1 test (vs bruise / leg bouncing): YES. Muted and frozen, the big nose badge with one nostril swollen red and an air arrow into the other, over a face scrunched in bed, reads at once as "one side of my nose is blocked". At 0.9 s (thumbnail) he is still mid-struggle.

## Round 1 (FAIL — frame 1 read as "man wincing/licking lip") fixes, verified
1. Nose badge replaces the x-ray lens in the hook and loop.
2. Struggle held through 0.9 s.
3. Yellow face rings removed (read as pacifier/snout).
4. Big pillow ring across the face removed.
5. Badge pops on "bottom" with both nostrils open, blocks on "clogs".
6. Cheek dash removed; swollen wing red.
7. Badge air arrows inside the disc (no drip look); bnbNoseBadge updated (backward compatible, blk=1 default).
8. Reaching arm connects to the shoulder.
9. BLOCKED NOW? pill clear of badge and lamp.
Extra (run): caption "*BLOCKED | RIGHT *NOW?" → "*BLOCKED RIGHT | *NOW?" (was 0.27 s; now 23.24-23.81 / 23.81-24.17).

## Checks
- No share line, no MYTH stamp. TEST 14 arm A: silent BLOCKED NOW? in the last 3 s, not over a face. COMMENT A OR B silent, during the reveal.
- Guess: check, dimmed NO and lens swelling only on "yes".
- Captions spelled right, one yellow each, ≥0.3 s; nothing overlaps the caption zone or a label.
- Facts match script.json sources (Cleveland Clinic one-nostril page; Pendolino 2019); no on-screen percentages; brain/nerve picture is a fair simplification. No advice beyond seeing a doctor.
- Loop: 0.0 and 33.83 match apart from end-card badges, pill and caption.

## Notes, not blocking
- S06 two-bell timer reads as an alarm clock; fine since it rings on "timer".
- S02/S11 hand-at-chin reads as checking/thinking.
- Some shots.js note strings still mention the old lens/rings (no render effect).
