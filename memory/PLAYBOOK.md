# PLAYBOOK: rules every video follows (the analyst edits this weekly; humans may too)
_Last updated: 2026-11-29 (W48 review, reviews/2026-W48.md: 37 YouTube Shorts with owner Studio data; folds in the owner's PERFORMANCE_REVIEW directives so the playbook version reflects the real recipe)_

## Hook (0-1.5 s): decides 70% of the outcome
- Frame 1 is already mid-action and shows the premise. No intro, no logo, no "hey guys".
- **Frame 1 = the felt moment on the hero, big (W48).** Show the whole hero *in* the sensation (elbow hitting the door frame,
  mid-yawn, half-way off the couch) with the x-ray cause visible. Guess pills and number tags are secondary and never the main
  subject. Evidence (owner Studio read 2026-11-29): the top 3 by views were all hero-mid-action (funny bone 63.9% stayed, yawn 60.6%,
  stand up 58.7%). Heartburn led with the quiz (pillow stack + pills, small glow) → 28.3% stayed, the worst on the channel. Extreme
  body-part macros (fingertip, eyelid) averaged 50.5% stayed (n=3, weak). A macro is OK only if the hero's face or reaction is in shot.
- QA asks: "muted, frozen on frame 1, would a stranger feel 'ouch, I know that'?" Not only "is the hook on screen".
- Voice starts by 0.4 s. The first line is the question in under 8 words, concrete and visual ("What happens if you break your knuckle?").
- Prefer premises with a body, danger, money or time stake.
- **Numbers are neutral, not a lever (E1 closed W48: number hooks 1,261 views / 58.6% stayed vs 1,236 / 56.3% without, n=11 vs 11).**
  Use a number in line 2 only when it is the tension ("holds about two cups"); never force one in.
- **Relatable first (owner, 2026-11-17):** pick topics most viewers have felt themselves (holding it in, everyday sensations,
  daily habits pushed too far). Hold your pee (1.8K, still growing) beat the exotic ones. Line 1 should make the viewer think
  "wait, I do that". Exotic or rare topics at most 1 in 5 videos (BACKLOG "Later").
- Premise lead (W46, weak evidence; no new support in W48): "push past the limit" ("hold X too long", "won't stop", "never") and "swallowed the unexpected"
  premises are preferred when the backlog allows. Evidence: our only YouTube video still growing after day 1 (hold your pee) plus the scout's
  outliers (hold your breath 47.4x, hold your pee 49.1x, swallow-X frame). Water ("too much") had the same pattern and didn't grow, so it isn't a rule yet.
- Log the first frame: meta.json gets `first_frame` (e.g. `hero-mid-action`, `xray-organ`, `object-closeup`, `object-scene`, `diagram`) so the analyst can compare.
  Use `object-closeup` only for an extreme macro of one body part/object; a wider scene of objects (desk, mirror) is `object-scene`.
- Rotate hook families for variety (no family twice in a row). The W47 "guess hooks are penalized" rule is retired: W48 guess hooks
  retained better (owner: 77.8% vs 69.2% viewed).
- **Myth-fact cold open (TEST 11, running):** line 1 is still the "What happens…" question; frame 1 stamps the MYTH on the felt moment;
  the FACT lands in the last 30% (never in line 2: an early answer kills stayed, see Space 48.8%). Only on topics nearly everyone has
  felt or heard (BACKLOG marks candidates). Tag meta `experiment_arm: "TEST11-A myth-fact"`.

## Retention
- A new visual every 2-3 s, timed to a spoken word. Camera always moving.
- Open a loop in line 2 or 3 ("but the weirdest part is what your body does next") and pay it off in the last 20%.
- Every line adds a new fact; cut any line that only repeats.
- **33-35 s target** (TEST 9 stopped W48: 25-30 s gave no gain, 63.4% viewed / 55.0% stayed vs 72.1% / 53.0% at 31-36 s, n=3 vs 12).
- **Loop close on every video** (TEST 10 adopted W48): the final image cuts back to frame 1 and the last spoken words flow into the
  opening question. It lifted the ceiling (stitch 108.1% viewed, sit all day 85.6%, snooze 85.4%), not the average (70.4% vs 70.0%).
- Captions: 1-3 words, one highlighted keyword.

## Baseline to beat (W48, owner Studio read 2026-11-29, PERFORMANCE_REVIEW.md)
- Channel: 67.6% avg viewed, 55.4% stayed (avg), 1.6 subs per 1k views, 6 shares and ~20 comments on 40 Shorts. W48 batch (n=15):
  998 avg views at 1-5 days, 53.4% stayed, 0 comments. Per-video avg % viewed drifts ±25 pts between Studio reads: compare only
  within one read. Median video lands ~1,100-1,300 and stalls; nothing has broken out yet.

## Earlier baseline (YouTube Studio, 28 days to 2026-11-15, reviews/2026-11-15-studio-snapshot.md)
- Stayed to watch 56.2% / swiped away 43.8%. Target ≥65% stayed: frame 1 must show the premise AND the guess options or the strangest
  visual, never an empty room or a slow pan. Likes ~1.7% of views; 99% of viewers are new, so every video must work for a stranger.
- Per video (n=5): only hold-pee (59.7% stayed) kept getting pushed after day 1; 54–57% got one ~1.1K burst and stopped. Treat ~60%
  as the line to clear. Line 2 must add tension or the guess (pee: "holds about two cups", lightning: "some get a weird souvenir"),
  never a setup or recipe (water: "Chug about a gallon in an hour or two" lost the most viewers in the first 10 s), and never
  the answer (space: "Spoiler, you don't explode" → 48.8%, worst; sneeze: an 1882 newspaper claim → 59.3%).
- Audience: US 75%; ages 35–44 (30%), 13–17 (28%), 25–34 (24%). Relatable beats should fit adults (work, travel, parenting, gym)
  without excluding teens. 37% of watch time is on tablet/TV.

## Engagement (owner, 2026-11-16: several Shorts reach ~1k views, then stall → they need comments, rewatches and full watches)
Every video has all five beats. They cost no extra length (target stays 30-40 s; aim under 40).
1. **Guess beat (first 4 s):** line 2 makes the viewer commit to an answer before the reveal. Two concrete options, e.g. "Is it
   your stomach or your brain? Guess." On screen: two pills "A ..." / "B ..." pop on the options. The answer lands in the last 30%
   with the right pill getting a check. The guess question is the video's main open loop.
2. **Relatable beat:** one "you've felt this" line in the middle ("Ever had your stomach growl in a silent room?"). Specific, not generic.
3. **Re-hook at ~50%:** a line starting with a turn ("But here's the weird part...", "And that's not even the strangest bit")
   plus a clear visual change (new scene or a zoom into a new place). Never let 2 calm lines run back to back.
4. **Rewatch detail:** one small on-screen detail that rewards a second look (a tiny sourced label, a background gag, a hidden
   object that matters later). Only sourced facts in text.
5. **Loop ending:** the final image cuts back toward frame 1 (same framing/object), so the replay feels seamless. The tease line stays last.
- **Comments:** the pinned comment asks for a **personal number** first, then the guess ("Be honest: how many times did you hit
  snooze this morning? Give a number. And your guess before the reveal: A or B?"). It reaches YouTube only when the publisher matches
  the upload; if it didn't, the owner pins it by hand (see OWNER_TODO 2026-11-29). Target 3+ comments per video at 7 days. One on-screen "COMMENT A OR B" pill may appear for ~1 s during the reveal, never voiced, never in the
  first 3 s. Never "like and subscribe", never "comment below for part 2", never fake urgency (YouTube treats that as engagement bait).
- **Shares:** the description's first line may be a share prompt tied to the topic ("Send this to the friend who never drinks water").
- Log in meta.json: `engagement: {guess: "A vs B", relatable: "...", rehook_line: <n>, rewatch_detail: "...", loop: "..."}`.

## Subscribe beat
- The series name is on the end card and in the title (the publisher appends "| Body Files #N" when it posts).
- Ending hook (config `ending`): `tease_next` = the final line teases the NEXT video with one vivid detail ("Next Body File: what
  happens if you swallow a magnet") and stock posts in order (`stock.order: fifo`), so every tease comes true the next day.
  `series_cta` = "Follow for a new Body File every day". Never an episode number in the video. Never a generic "like and subscribe".
- `tease_next` stays on (owner directive; E4 parked in W48 because series_cta never got videos). The stocked chain must be posted in order.
- The last line is the tease AND the loop: tease wording ends on words that lead into the opening question when the video replays.
- A follow pill animates in during the payoff, never in the first 70% of the video.
- Pinned comment: see Engagement (personal number + guess).

## Titles and descriptions
- Title = the hook question + an optional bracket ("(it's not what you think)"). Under 60 characters.
- Once a week, one title uses the exact phrasing people search ("Why do bruises change color?") — search is ~5% of traffic and
  carried Heartburn (31 search views in 48 h) despite a weak first frame.
- Description: 1 line of extra fact, 1 line next-episode tease, 3-5 hashtags, then sources.

## Originality and policy (W46, from YouTube's 2026-07 monetization clarifications, research/2026-W46)
- The narrator is a curious friend, never a doctor, nurse or "expert". No "as a doctor", no white coat on the narrator, no personal medical
  advice ("you should take..."). For anything health-related, point viewers to NHS/CDC/Cleveland Clinic-type sources ("see a doctor if...").
- Vary more than the topic: each episode needs its own structure (true story, myth-bust, countdown, timeline, thought experiment...), its
  own set of scenes and its own visual idea. Don't open with the same room shot or use the same beat order several episodes in a row.
  One recurring hero and style is fine. A topic-swapped template is what YouTube calls "mass produced".
- No realistic disaster or crash footage, and no shock clips without a story (freefall, infection topics: schematic only).
- Titles must deliver what the video shows.
- TikTok caption = the meta hook line + the meta hashtags. No tool or brand tags, and never more than one post per slot.

## Never
- Copy another creator's script, visuals or exact title. Unsourced health claims. Gore. Kid-directed framing.
- Post the same video on two of our channels. More than 3 videos/day per channel (the `slots` cap).
- Trust the repo's stock status as proof of what's live: check Studio (W48: 27 of 30 "ready" were already public/scheduled).
