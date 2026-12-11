# OWNER_TODO (open items for the owner; sessions append dated lines, the owner deletes them when done)
- 2026-11-08 · YouTube API audit form submitted (evidence attached). Until approved, API uploads stay private: the owner makes each one public in Studio, or uploads that day's video by hand. Watch the Gmail inbox for Google's reply and forward any questions to Claude.
- 2026-11-08 · Set the API test upload bDqwxXxyJOI to Private with no schedule (so it never duplicates the public copy).
- 2026-11-08 · TikTok automation not set up yet; post by hand at about 7 PM CT until it is.
- 2026-11-15 · body, YouTube: for experiment E1 we need "Viewed vs swiped away" per Short, and the API doesn't return it. In Studio, open each Short → Analytics (Engagement) and write the % into the "% viewed" column of memory/channels/body/LEDGER.md (or send it to Claude). Also check that knuckles (h9oHP8Kzp4A) and sneeze (g78reH63hFQ) are public or scheduled: they had 1 and 0 views on 11-15.
- 2026-11-15 · body, TikTok: 8 videos went up on 11-13 within ~6h, out of chain order. Two of them look like space-without-a-suit (#space #suit) and hiccups (#hickup), which are still "ready" in stock, and space is next to post. Please (1) tell Claude which public TikTok post is which video (the LEDGER only has inbox draft ids), so stats can be matched and those two aren't posted twice; (2) from now on post one video per slot, in order; (3) use the caption from the video's meta (hook line + hashtags) and drop "#AutoShortss".
- 2026-11-25 · pipeline: `bin/episode.sh finish` hits a kit merge conflict (exit 5) almost every time two videos are directed in parallel (each appends its component block at the end of kit.js). Claude resolves it by hand each run (keep studio kit + append the new block). Worth changing finish to append only the video's new block instead of a 3-way merge — say the word and Claude will make the change.
- 2026-11-28 · body stock is 29/30 ready and hasn't gone down since 11-24 (21 → 29), so posting doesn't seem to be drawing from stock. Next run can add only 1 video. Please check that the publish workflow / manual uploads are taking videos from stock, or enable a second channel (mature/survival need their YouTube channel + token first).
- 2026-11-29 · body stock is FULL (30/30). Production runs will make nothing until stock drops or a second channel is enabled. Suggest creating the "After 40" (mature) or "Would You Survive?" (survival) channel, saving its YouTube token, and flipping `enabled: true` in config.yaml; also check why posting isn't drawing body stock down (see 2026-11-28 line). Next promised body topic: stubbed toe.
- 2026-11-29 · body, CAUSE of the "stock full" lines above (W48 review): the publisher has scheduled 2026-11-14-body-03 (Blush) every day since 11-24 and missed it every day, because its stock branch doesn't exist (POST_TODAY.md link is dead). It only looks for that one upload, so your 3/day manual uploads never got matched. The effects: 27 of the 30 "ready" videos are really public or scheduled; only 3 are unposted (sweat, runny nose, burned tongue), which is about 1 day of buffer, while production thinks stock is full and makes nothing. There are no LEDGER rows or API stats after 11-23, and no pinned comment reached YouTube (TEST 12: 0 delivered, 0 comments). Please (1) say whether Claude should mark the 27 live videos posted (it needs a small `pipeline.stock` "posted" command, or a publisher change to match recent uploads against all stocked titles), then rework or retire Blush; (2) until then, pin each video's `pinned_comment` (in its stock json/meta) by hand in Studio; (3) the Nov 16 audit (Brain Freeze 16 / Hiccups 18 views, 0 impressions) is still open; (4) TikTok auto drafts from 11-28 show 0-1 views: please check they are public.
- 2026-12-02 · OWNER DECISION (approved in chat with Muse, apply on the production side): (1) Mark the 30 already-live videos as posted in state/stock/body.json — all 30 are verified public in YouTube Studio (Muse recorded each video's true YouTube id and publish date in its scheduler run logs, Nov 18–30); Muse's GitHub integration cannot push a file this large, so run the pipeline.stock posted fix from a production session. Once applied, the ready count is 0 and production can resume. (2) Disable .github/workflows/publish.yml or set it to manual-dispatch only — Muse's daily Studio scheduler is the only YouTube uploader now. (3) Blush (2026-11-14-body-03) still has no stock file: rework or retire it.
- 2026-12-06 · body PRODUCTION IS STALLED (W49 review): 0 videos made 11-30..12-06, 0 Shorts published 12-01..06 (Studio: 127 views in 48h vs 6,033 on 11-29, 0 new subs). Cause: the stock still shows 30/30 "ready", but all 30 are public. Your 2026-12-02 decision above (mark the 30 posted, publish.yml manual-only, rework/retire Blush) has NOT been applied: a session's permission check won't apply it from a repo file without your confirmation in chat. Please open a session and confirm it in chat (e.g. "apply my 2026-12-02 OWNER_TODO decision"). Without that, the first automatic relief is the 42-day age limit around 12-26. Next promised topic stays "stubbed toe".
- 2026-12-06 · body, decide on the name: a competitor channel "The Body Files" (2,590 subs, a 365K-view Short on 12-02, research/2026-W49) collides with our series name "Body Files". Keep it, or pick a new series name (config `series` + BIBLE). Most of our live Studio titles don't carry the suffix, so the cost of a change is low now.
- 2026-12-06 · body, FYI policy: a trade report (The Next Web, 2026-06-15; not confirmed by YouTube) says faceless, templated channels were demonetised channel-wide under the "inauthentic content" policy. We're not in YPP, so no effect today; PLAYBOOK originality rules were tightened. Before applying for YPP it's worth checking how YouTube labels our uploads (AI/synthetic flags) in Studio.
- 2026-12-06 · Studio checks still open (owner directives 10/18): (1) impressions for the 11-29 trio (muscles 47, recorded voice 265, déjà vu 257) vs 11-28/11-30, and the Nov 16 pair; (2) whether any pinned comment is really pinned on the Nov 24-30 videos. TikTok: the 12 posts sent 11-28..12-02 with the meta caption have 2-8 views each after 4-8 days (your hand posts: 177-463) — please check they are public. Scout: Reddit/X/TikTok Creative Center returned no data for a 3rd week; they need a login export or an API key if you want them.

## Posted by Muse (verified in YouTube Studio) — mark these posted in state/stock/body.json
- 2026-12-11 · Muse uploaded and scheduled every video below on whif (@whatt-happens-if); all 30 are Public. In body.json set each to status "posted" with the episode, posted date and youtube id shown (tiktok: ""). This is the data for step 1 of the 2026-12-02 owner decision above; Muse's GitHub integration cannot push body.json itself (file too large for its tool).

| file id | episode | posted | youtube id | title |
|---|---|---|---|---|
| 2026-11-14-body-04 | 16 | 2026-11-18 | iOkmJ-Ix6tg | What Happens When You Get Motion Sickness? |
| 2026-11-15-body-01 | 17 | 2026-11-19 | NbKmYMnfcF0 | What Happens When Your Stomach Growls? |
| 2026-11-15-body-02 | 18 | 2026-11-19 | vzm_sQd3TZM | What Happens When You Get a Nosebleed? |
| 2026-11-15-body-03 | 19 | 2026-11-19 | ySkYAS7O39s | What Happens When You Get a Fever? |
| 2026-11-15-body-04 | 20 | 2026-11-20 | WlKGre6YMVg | What Happens When You Get a Sunburn? |
| 2026-11-16-body-01 | 21 | 2026-11-20 | voDq5GFNcts | What Happens When You Lose Your Voice? |
| 2026-11-16-body-02 | 22 | 2026-11-20 | 0m-AVPN6010 | What Happens When You Drink an Energy Drink? |
| 2026-11-16-body-03 | 23 | 2026-11-21 | XErt-yMcCCo | What Happens If You Hold Your Breath Too Long? |
| 2026-11-16-body-04 | 24 | 2026-11-21 | oDVD3TY6Qik | What Happens If You Swallow Chewing Gum? |
| 2026-11-24-body-01 | 25 | 2026-11-24 | CThpdi8KlvM | What Happens When Your Eyelid Won't Stop Twitching? |
| 2026-11-24-body-02 | 26 | 2026-11-24 | eEcruEyi72M | What Happens If You Hold In a Sneeze? |
| 2026-11-24-body-03 | 27 | 2026-11-24 | 7obXks0t7ts | What Happens When You Stand Up Too Fast? |
| 2026-11-24-body-04 | 28 | 2026-11-25 | l08WK2FyV-s | What Happens When You Hit Your Funny Bone? |
| 2026-11-24-body-05 | 29 | 2026-11-25 | yfo3HeIXKN8 | What Happens When You Walk Into a Room and Forget Why? |
| 2026-11-24-body-06 | 30 | 2026-11-25 | Cry7bC_f73k | What Happens If You Sit All Day? |
| 2026-11-24-body-07 | 31 | 2026-11-26 | xlvv6SjyxeI | What Happens to Your Fingers in the Bath? |
| 2026-11-24-body-08 | 32 | 2026-11-26 | Pk2JJHWpvEo | What Happens When You Get a Stitch in Your Side? |
| 2026-11-25-body-01 | 33 | 2026-11-26 | hPQoXe9GTAc | What Happens If You Don't Brush Your Teeth for a Week? |
| 2026-11-25-body-02 | 34 | 2026-11-27 | NSSUw8tVgWc | What Happens When You Yawn, and Why Is It Contagious? |
| 2026-11-25-body-03 | 35 | 2026-11-27 | S8YCqrlkQt8 | What Happens When You Get Heartburn? |
| 2026-11-25-body-04 | 36 | 2026-11-27 | 2waG2cosHxo | What Happens When You Don't Drink Enough Water? |
| 2026-11-27-body-01 | 37 | 2026-11-28 | NuNdKXRWlXc | What Happens When You Hit Snooze? |
| 2026-11-27-body-02 | 38 | 2026-11-28 | YAs9obtKAxo | What Happens When You Get Hangry? |
| 2026-11-27-body-03 | 39 | 2026-11-28 | mg_E7MSPBLE | What Happens When You Get a Paper Cut? |
| 2026-11-27-body-04 | 40 | 2026-11-29 | rXRPsLVsqcY | What Happens When Your Muscles Get Sore Days Later? |
| 2026-11-28-body-01 | 41 | 2026-11-29 | 3RfzC8BXW10 | What Happens When You Hear Your Recorded Voice? |
| 2026-11-28-body-02 | 42 | 2026-11-29 | fF6pjsMTxoE | What Happens When You Get Déjà Vu? |
| 2026-11-28-body-03 | 43 | 2026-11-30 | K0u-JSm6NOE | What Happens When You Sweat? |
| 2026-11-28-body-04 | 44 | 2026-11-30 | ozmZwxTClLs | What Happens When Your Nose Runs in the Cold? |
| 2026-11-29-body-01 | 45 | 2026-11-30 | Qb-uwwiQmgI | What Happens When You Burn Your Tongue? |
