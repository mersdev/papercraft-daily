---
name: papercraft-instagram-publish
description: Publish approved Mandarin Papercraft by Ying Reels sequentially to the authorized Instagram account using OpenCLI and a logged-in Chrome profile, with verified captions, hashtags, AI disclosure, and a five-minute gap; update the approved logo only when explicitly requested.
---

# Publish Papercraft by Ying on Instagram

Use this skill when the owner asks to upload approved Papercraft Reels or change the Instagram logo. This is not blanket authority to publish future content. Read the latest [papercraft-web-app skill](../papercraft-web-app/SKILL.md) and the upstream [OpenCLI browser skill](https://github.com/jackwener/opencli/blob/main/skills/opencli-browser/SKILL.md) first.

## 1. Preflight OpenCLI and account

- Prefer OpenCLI on the computer with the approved MP4s and the owner's authorized, signed-in Instagram Chrome profile. Verify Node >=20.18.1, current OpenCLI CLI and Browser Bridge extension installed and connected. Official setup: [OpenCLI](https://github.com/jackwener/opencli#quick-start). Do not install an extension or make a new sign-in unless the environment permits it and the owner has authorized any required access.
- Never read or export cookies, tokens or credentials. Never call Instagram's private endpoints, bypass bot checks or circumvent rate limits. Use normal UI controls. If OpenCLI is unavailable in the current environment, say so; use the host's supported browser only when the owner permits that fallback. Do not pretend OpenCLI performed the upload.
- Discover adapters and commands first. Instagram publishing may not have a built-in adapter; use the documented browser commands rather than inventing an `instagram publish` command.

```sh
opencli --version
opencli doctor
opencli list --site instagram
opencli browser upload --help -f json
opencli browser snapshot --help -f json
opencli profile list
```

Choose the authorized profile by its observed account, never by guessing. Use the same named browser session for this batch:

```sh
opencli browser open https://www.instagram.com/ --session papercraft-ig
opencli browser snapshot -i --max-chars 20000 --session papercraft-ig
```

Check the displayed logged-in handle matches the owner's selected account and inspect the profile grid for existing posts. If signed out or account differs, stop for secure login/selection. Do not change visibility, bio, username, linked accounts, followers, or account type unless separately authorized. Note that private account Reels are visible only to approved followers. The owner approved a public Creator profile on 23 December 2026. Verify current visibility before a discovery batch; do not change it without explicit permission.

## 2. Stage a durable publishing queue

- Publish the Mandarin `reel-zh.mp4` only unless a different language is explicitly requested. The website `index.html` remains on GitHub Pages; MP4s stay local/private for Instagram.
- Verify each exported video has 1080 × 1920 vertical framing, H.264 video, audible AAC Mandarin narration generated with the owner's approved MOSS-TTS-Nano HsiaoChen or JunHao voice for new Reels (previously authorized existing archival MP4s retain their original voice), complete synced Simplified Chinese captions, correct title colors (deep green **and** marigold), and **25–35 seconds measured runtime for short-arm Reels or 45–60 seconds for control-arm Reels as assigned in the latest owner-approved pilot** (including natural Mandarin sentence pauses). Inspect opening/mid/end and fix stale or overlong exports before uploading; already authorized archival videos may keep their existing durations. Instagram [does not recommend Reels above three minutes to new audiences](https://srt.facebook.com/help/instagram/2720958398006062); both duration brackets are the owner's controlled growth test.
- For each entry save order, unique topic slug, absolute MP4 path, intended handle, caption, hashtags, duration, status (pending/publishing/confirmed/blocked), confirmed Reel URL, and confirmation timestamp. Keep queue state outside the public repo. Never use a filename or count alone as proof of upload.
- Write natural Mandarin captions: an audience-first question, a concrete useful takeaway, and optional honest engagement question. Add 3–5 relevant Malaysian/topic hashtags including `#PapercraftByYing`. Avoid misleading claims, generic tag stuffing, controversial allegations, or unverified promises. Confirm factual claims against the sources used for the Reel. No cross-posting or collaborator tags without authorization.
- If an updated logo is requested, use the exact approved square image. In the verified profile, open Change profile photo → Upload photo, select only that file, and verify the new avatar visually in the profile. Do not post the logo as a Reel.


- **Owner color correction (28 Dec 2026): Use the warm pale cream paper background matching the approved reference, RGB (255, 237, 203), hex `#FFEDCB` (not pale yellow-green).** The source web stage may already match within 1 RGB level; the upload video must also preserve its appearance. The previous full-range BT.601/BT.470bg H.264 export appeared yellow-green in Instagram. Encode the final upload in limited-range YUV420p with explicit Rec.709 primaries, transfer and matrix; preserve narration and duration. Verify `ffprobe` reports `color_range=tv, color_space=bt709, color_transfer=bt709, color_primaries=bt709`. Compare the actual Instagram edit preview and published grid with the approved cream color before further uploads. Do not use untagged or full-range BT.601 files for new IG posts. **Owner cover correction (28 Dec 2026): the Instagram cover MUST be an unchanged, actual frame from the approved original Reel (prefer the complete illustrated opening hook, or another clear illustrated scene). Do not separately design a cover, overlay extra title text, replace or prepend any video frame, change timing, or modify the approved content. Select the frame in the Instagram cover picker or upload an unmodified frame extracted from the original source. Verify the actual frame, title and artwork in the editor and grid.** Do not alter published content without owner approval.

## 3. Use OpenCLI to upload one Reel

All controls below are examples grounded in Instagram's desktop publishing flow as observed in December 2026. Re-snapshot after every dialog/navigation and use actual current refs/semantic locators. Do not hardcode numeric refs. OpenCLI supports browser `upload <target> <file...>`; use the actual visible, correctly scoped file input from the current snapshot. If the current bridge/version does not support this action, stop rather than injecting a file through page JS.

Example pattern (replace placeholders with current observed controls and actual absolute file):

```sh
opencli browser snapshot -i --max-chars 20000 --session papercraft-ig
opencli browser click '<observed Create/Post control>' --session papercraft-ig
opencli browser snapshot dialog --session papercraft-ig
opencli browser upload '<observed file-input selector or ref>' '/absolute/path/reel-zh.mp4' --session papercraft-ig
opencli browser snapshot dialog --session papercraft-ig
```

1. Click Create / Post; select exactly one queue MP4. If the site shows a notice that video posts become Reels, read it, acknowledge only if appropriate, and do not change the account's privacy.
2. Choose **9:16** or original portrait ratio; never use default square crop. Inspect that headline, captions, and footer remain visible.
3. Next → Edit. Verify full runtime (no trim) and Sound on. Choose an actual, unmodified illustrated frame of the approved source Reel from the cover picker; do not create or add separate cover artwork.
4. Next → New reel. Fill the live caption box with the approved topic-specific caption and tags. Enable native **Add AI label** (AI-generated papercraft and synthetic realistic-sounding narration). Verify the switch is checked; if a first click only blurs the caption, re-snapshot and set the switch.
5. Inspect the account, complete caption, AI label, preview and intended audience. Ensure no cross-post or unexpected destination. Wait until at least five minutes after last **confirmed** Instagram publication, even if scheduler wakes early. Check actual clock before Share.
6. Click Share once only after the approved preflight. Wait for Instagram's **Your reel has been shared** or equivalent unambiguous success. Sharing spinner is not success; allow time for processing.
7. Click Done, inspect the user's profile, find the matching caption and video thumbnail, and capture the actual Reel permalink. Record confirmed timestamp and URL. If an upload result is unknown, inspect the profile before any retry; do not submit a duplicate. If rate-limited, rejected, or login/security challenge occurs, stop safely and report what remains.

For multipart actions use OpenCLI snapshot → observed atomic actions → verify changes. See upstream [upload syntax and browser-agent runtime](https://github.com/jackwener/opencli/blob/main/docs/design/browser-agent-runtime.md). OpenCLI JSON output `ok:true` for clicking Share only confirms interaction, not that Instagram published. Check the business outcome separately.


- **Owner update (25 Dec 2026): Explicitly select an actual illustrated frame of the original video with the papercraft character and topic artwork plus readable headline; upload an extracted, unchanged frame only if necessary. Never accept an empty/text-only first frame or the default cover. Inspect the published profile grid thumbnail (not just the video playing); ensure the title and artwork remain within the crop. If the web editor cannot change a published cover, preserve the post unless the owner explicitly authorizes deleting and reposting that particular Reel.**

## 4. Sequential scheduling and reporting

For the growth experiment, recommend two owner-approved topics a day from different audience-interest categories rather than ten consecutive posts. This is an experiment, not an Instagram rate-limit rule. Respect explicit batch instructions and never publish unapproved content. Track comparable 24-hour and 72-hour performance (non-follower reach, average watch time, shares/sends, saves and follows); do not manufacture metrics or infer a winner from an inadequate sample.

- Upload **one Reel at a time, in order**, no parallel uploading. Default gap is **five minutes after the previous confirmed post**, or the owner's most recent explicit interval. Do not use a five-minute repeating timer that can overlap unfinished uploads.
- Once a Reel is confirmed, send one individual message to the owner: `Reel N/total — Chinese title — actual Instagram permalink — published time`. Continue the next item without requiring another review when the batch is authorized.
- Sleep or schedule the next one-time wake from the confirmation timestamp; verify the time and live account again on resumption. If a run wakes early, prepare but wait before Share. Use a durable queue to prevent duplicate submissions across restarts. If an existing item already appears with the matching caption and video, record it as confirmed instead of posting again.
- Stop after the last authorized Reel, if the user pauses/cancels, or if identity, account access, posting result, or moderation state is uncertain. Report successfully published count, any blocker, and links. Keep the rest of the queue private and intact.

## References

- [OpenCLI installation and Browser Bridge](https://github.com/jackwener/opencli#quick-start)
- [OpenCLI browser agent skill: snapshots, upload, wait and unknown-write recovery](https://github.com/jackwener/opencli/blob/main/skills/opencli-browser/SKILL.md)
- [OpenCLI upload command contract](https://github.com/jackwener/opencli/blob/main/docs/design/browser-agent-runtime.md)
- [Meta AI content labeling guidance](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/)

## Owner-approved retention experiment (30 Dec 2026, 21:29 MYT — latest rule)
The goal is high comparable-age views AND high end completion AND shares/saves; do not maximize one metric by sacrificing the others. From tonight, use short 25–35s Reels for most new topics, keeping 45–60s as an experimental control. The seven-day formal cohort is Dec 31–Jan 6 MYT; this section overrides older duration mandates only for new cohort videos and supersedes the prior requirement for separate permission to shorten. Existing published Reels stay unchanged. Daily ten: 3 short + 2 control per five info-gap and five everyday topics; five B2B: 3 short + 2 control; location 5: 3/2 or 6: 4/2; marketing/validation two: one per arm, rotate series daily. Alternate posting order and topic type, keep all series and volumes unchanged. Label actual duration arm and measured publication time in private queue; both language players and MP4s must fall in the assigned bracket. Explicit `--duration-profile short` or `--duration-profile control` for the narration helper; control is the legacy default. Custom B2 renderer and all final ffprobe validators must use the same bracket, not the historic fixed minimum. No accelerated voices, no filler or abrupt cuts. Short arc: 0–3s stake/result clue, 3–10s actual answer, 10–25s mechanism/demo, final 2–3s CTA. Control arc same early payoff, only add worthwhile detail; move long details to report. Keep natural B2 voice and established English voice, original illustrated papercraft cover, warm background and readable green/marigold brand. No logo introduction, no excessive fades, no duplicate hooks, no fabricated results or bait. 
Measure true completion/end retention when visible, first 3s rate, average watch seconds and watch ratio separately, views, viewers, shares and saves per 100 viewers, resource requests and buyer outcomes at comparable 24h/72h ages. Mobile graphs may be required; missing = unknown, not zero. 3 Jan 21:00 first revision checkpoint; 9 Jan 21:00 decision for all mature 72h posts, Jan 10 check if remaining Jan 6 cohort is not mature. Directional decision threshold ≥8 posts and 500 views/arm in comparable set, actual completion data for both (ideally ≥5 per arm). Internal target: median views +20%, completion +10 percentage points or +20% relative vs matched control, share/save rate not lower (aim +20%); inspect average watch seconds and buyer outcomes too. These are test goals, not universal benchmarks or guarantees. If insufficient, continue measurement; no winner based on a single viral post. Existing daily 21:00 review owns milestone, no additional publication or schedule changes. 


## Owner visual correction — 2027-01-01 13:11 MYT (latest)
Restore the **original first-Reel/Causeway source paper palette**: flat stage color `#EADCBD` (RGB 234, 220, 189; measured in the original saved template), forest green `#2E4E33` and marigold `#EEBD50`. This overrides the later `#FFEDCB` **Reel stage** instruction for new Reels/HTML-player stages/MP4s/covers only. Do not alter the separate established free-tool/report page palette or already-published Reels. The owner explicitly dislikes borders around letters: **all text must be solid fill only, no outline/stroke, text shadow/halo or faux outline in canvas, CSS, SVG or export.** Remove any `ctx.strokeText` and `-webkit-text-stroke` on headline text; keep the two original solid inks. Put essential numbers, key conclusions and captions in high-contrast dark green; marigold is an accent or secondary heading run, never a sole critical small label. Match the original background in the actual frame, English and Mandarin. Check a blank stage pixel equals RGB 234/220/189 in the native rendered frame; verify the limited-range Rec.709 upload and actual Instagram preview/grid stay visually consistent. Preserve no overlap, 9:16, original illustrated frame cover, current duration arms, voices, schedule and sequential publication. No historical deletion/reposting.

## Owner-approved brand direction — 2027-01-01 17:09 MYT
**Papercraft by Ying's intellectual signature:** We turn overlooked Malaysian data into opportunities that ordinary people and small businesses can actually use.

Five recurring beliefs: information gaps cost money; overlooked repetitive problems can become profitable businesses; decisions need evidence, not instinct; AI should simplify real work rather than add complexity; validate demand before investing. Every Reel connects naturally to at least one of these ideas. Vary the angle (problem, stakes, lived/observed evidence, surprising pattern, how-to, comparison, counterintuitive truth), not the central mission; do not churn out generic advice.

Three editorial pillars: (1) hidden information and everyday money decisions (daily topics, attracting a broad audience); (2) evidence-led business intelligence (location series, joining legitimate alternative/public data such as transit trips, mapped amenities, rent asks, official price or demographic records, using explicit geography/date and limitations); (3) practical entrepreneurship/AI (100-business experiment, Marketing Lab and Validation, building useful tools and testing genuine willingness to pay). These are chapters of one ongoing journey. Use a character's real dilemma, show an actionable verified result early (3–8 seconds), explain what makes it surprising, and link the relevant useful free resource. Connect the caption to our distinctive insight or ongoing experiment when natural; avoid repetitive boilerplate, motivation, fake urgency and generic high-volume topics. Preserve visual style, existing series/volume/schedule, auto-publishing authority, duration experiment, existing posts, and no invented outcomes. The brand may stay faceless.

Establish authority through actual public-data joins with reuse/attribution checked, testable calculations, original demonstrations, and transparent progress based on the verified ledger. Distinguish a proxy from measured demand; station trips are not shop footfall, map listings aren't a complete census, asking rents aren't transactions. A free request is not paid demand; clearly distinguish prototypes, waitlist, buyer feedback, actual orders, and recurring revenue. Share genuine lessons and setbacks, not private customer information or fabricated success. Measure comparable-age views, actual completion, shares/saves, resource requests and qualified customer outcomes at the existing 21:00 review; watch return engagement and follows if visible. Use feedback to refine hooks and repeated themes within the existing schedules; no additional series or reposting.
