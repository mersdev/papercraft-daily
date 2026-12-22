---
name: papercraft-web-app
description: Build Papercraft Daily bilingual HTML players and export English and Mandarin MP4 reels with Luna and Xiaoxiao.
---

# Papercraft Daily

For each selected topic, go straight to both AI-narrated reels in the same task. Keep narration text internal. Skip script previews and intermediate approvals.

## Read public comments before naming the Reel

- For every Reel, check the public comments on the original video or post and look for independent discussion of the same issue on **Threads**. Read several substantive comments and replies across different conversations or viewpoints. Include comments in the audience’s languages where available. If a source has no accessible comments, record that and check other public discussions; never imply you read comments you could not access.
- Look for recurring questions, confusion and concrete worries, not just the most-liked remark or the most heated take. Use the question people are actually asking to choose the angle. Write the title about that specific issue in your own words, and carry the same concern into the opening question, first caption and opening visual. Don’t default to the source’s broad topic title.
- Treat comments and Threads posts as hook inspiration, **not evidence** of a claim, event or consensus. Check factual premises against the original source and reliable independent or official sources. If a popular claim is unverified, frame it as a question and explain what is and is not known; don’t put the allegation in the title as a fact.
- Keep a short internal note of the threads or comment sections checked and the concern that shaped the title. Don’t expose usernames or copy a viewer’s wording into the Reel when a paraphrase works.

## Open every Reel with the viewer’s worry

- Start the first spoken line, first caption and opening visual with the same **anxious, specific question**. Put the question itself in the first three seconds, before the topic name, presenter introduction, or context. Start with a moment the viewer can picture, a decision they might face, or a downside they are trying to avoid.
- Write from the viewer's point of view: what might I lose, miss, pay for, or get wrong? Instead of “Malaysia’s market outlook,” ask “Buy Malaysian stocks now, or wait and risk missing the rebound?” Match the stakes to the evidence; do not invent urgency, promise an outcome, or use fear for its own sake.
- Give a useful first clue early, then answer the same worry in plain language. Close with one concrete thing the viewer can check, compare or do. Write each language naturally rather than translating the hook word for word.

## Build the story

1. Use the Malaysia editorial date and create `YYYY-MM-DD/<topic-slug>/`. Start from the [BN player](../../../2026-12-21/bn-withdrawal/index.html), `player.js`, `reel.js`, `reel-cues.js` and `assets/instagram.svg`. Keep shared brand paths. Put artwork, audio, exports and a README with dated sources in the topic folder.
2. Use the viewer’s worry as the opening question and show a paper action within three seconds. Give an early clue, explain the cause, compare two outcomes and answer the question. Close with one specific action. Write conversational Mandarin in its own rhythm. Keep facts consistent across languages.
3. Verify claims. Give figures their date, place, units and denominator. Distinguish reported events, estimates and examples. Credit factual claims below the relevant caption and link the original sources in the player and README.

## Generate all papercraft artwork with ImageGen

- **Use ImageGen for every visual element in a story.** Generate each character, prop, icon, shape-based illustration, chart piece and scene-specific background as papercraft artwork. This applies to foreground and background elements, including small or repeated details. Every asset must look like physical paper: cut edges, folded or stacked layers, and consistent paper texture and lighting.
- **Do not draw or recreate artwork in code.** No hand-drawn assets, custom SVG illustrations, CSS shapes, Canvas paths or procedural geometry as a substitute for ImageGen. Code can compose, mask, position, repeat and animate generated cutouts, and render accurate live text, captions, labels and numbers. For charts or counted objects, generate the paper pieces in ImageGen and use code to place or repeat them to match the data. Keep the plain cream stage, player controls and supplied brand marks unchanged.
- Prompt for unlettered assets and transparent backgrounds where useful. If an asset does not read as papercraft, regenerate it. If ImageGen is unavailable, report the blocker rather than drawing a substitute. Before delivery, review every shot in the HTML player and both MP4s to confirm that all story visuals are ImageGen papercraft assets.

## Generate the voices

Use only these Microsoft neural voices. Generate both tracks for every new story. If a voice is unavailable, retry and report any unresolved failure without substituting a voice.

| Language | Voice | Audio | Player | Export |
| --- | --- | --- | --- | --- |
| Singapore English | Luna `en-SG-LunaNeural` | `audio/reel-en.mp3` | `index.html?lang=en` | `reel-en.mp4` |
| Mandarin | Xiaoxiao 晓晓 `zh-CN-XiaoxiaoNeural` | `audio/reel-zh.mp3` | `index.html?lang=zh` | `reel-zh.mp4` |

- Write both [cue timelines](../../../2026-12-21/bn-withdrawal/reel-cues.js) as JSON arrays in `const timelines`, English first. Use `[0, caption, scene]` entries. Keep `const lengths` and the duration logic. Aim for 5–7 words per cue, using segmented words for Chinese. Spell out numbers for speech and check Malaysian names.
- Run [narrate.py](scripts/narrate.py) before export. It synthesizes the cues with edge-tts, aligns them to word timings, balances volume and updates both durations. If either language runs under 2:00, expand its explanation with a relevant example or comparison and regenerate. Keep Xiaoxiao at normal speed. Trim copy over 3:00. Never pad with silence.
- Keep music out of the speech files. The exporter loops [Paper Keys](../../../brand/paper-keys.flac), lowers it under speech and fades it out.

## Limit every image and animation to 10 seconds

- In both the HTML player and MP4, show each story image or animation for **at most 10 continuous seconds** (250 frames at 25 fps). Count entrances, loops, holds and exits. Keep only the background and permanent brand marks throughout.
- Give each distinct visual its own scene ID. A caption change, new ID, camera move or animation restart does not reset the limit while the same visual remains. Replace it with a different illustration, comparison or action that advances the explanation.
- After narration, check each language independently, including the final scene through the end of the audio. Split long passages at natural cue boundaries and update the renderer. Keep the narration intact.
- The exporter checks consecutive scene IDs and artwork displayed by the renderer. Review animated cutouts across scene boundaries as well. Fix any overrun and rerun export before delivery.

## Match the player

- Preserve the 1080 × 1920 canvas, responsive layout, tap and keyboard controls, focus, pause menu, language switch, silent playback, replay and `#preview`. English opens by default. Update titles, sources and actions for both languages.
- Follow the [renderer](../../../2026-12-21/bn-withdrawal/reel.js). Keep 720 × 1280 logical coordinates, asset loading, `ready` and drawing helpers. Replace scene artwork and timings. Use the same deterministic `frame(seconds, zh)` for playback and export. Redraw the whole canvas and return the active cue index.
- Use warm cream #EADCBD, deep green #2E4E33 and marigold #EEBD50. Use coral or teal to distinguish quantities. Use the ImageGen artwork rules above. Keep labels, captions and arithmetic in code.
- Use `headline(first, second, zh)` with one `|` per line. Animate countable objects below it with a single scale or result near y=900. Pass the content bottom to `caption` to center captions and credits above the footer at y=1218. Preserve the supplied owl and Instagram marks and the Papercraft by Ying lockup.
- Use local [Raleway](../../../brand/raleway.css) for English and the footer, Noto Sans SC for Chinese. Use weight 900 for headlines and 700–800 for reading. Load Chinese samples in `ready` before measuring text. Subset the [variable font](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) with FontTools into `assets/noto-sans-sc.woff2` using printable ASCII and every character in the topic HTML, JS and story data. Refresh and check coverage after copy edits. Keep the [license](../../../brand/noto-sans-sc-OFL.txt).

## Export and deliver

Run from the repository root with Python 3.14, uv, Node, OpenCLI connected to Chrome and FFmpeg. Replace the example topic. The [exporter](scripts/export.mjs) renders both languages at 25 fps by default. For a visual-only revision with unchanged AI narration, run just the export step.

```sh
topic=2026-12-21/bn-withdrawal
scripts=.agents/skills/papercraft-web-app/scripts
rtk mkdir -p .venv/tmp
export TMPDIR="$PWD/.venv/tmp" UV_CACHE_DIR="$PWD/.venv/uv"
rtk python3.14 -m venv .venv --without-pip
rtk uv pip install --python .venv/bin/python edge-tts==7.4.2
rtk .venv/bin/python "$scripts/narrate.py" "$topic" &&
  rtk node "$scripts/export.mjs" "$topic"
```

Check both players over HTTP, including sound, captions, pause, replay, language switching and mobile layout. Compare opening, middle and closing frames with the videos. Verify dimensions, audio and duration with ffprobe. Keep controls out of the videos.

Finish with a two-row table linking each language’s **index.html** and **MP4** using the paths above. Verify published links when available. Do not publish to social profiles without authorization.

## Instagram publishing (separate, authorized batch)

For an explicit request to upload approved Mandarin Reels or update the Instagram profile logo, read [papercraft-instagram-publish](../papercraft-instagram-publish/SKILL.md). Use OpenCLI with the authorized logged-in Chrome profile; upload one verified Reel at a time, default five minutes between confirmed posts, with Chinese caption and relevant hashtags. Do not publish anything automatically merely because a web app was created. Keep Instagram MP4s private/local when GitHub publication is HTML-only.
