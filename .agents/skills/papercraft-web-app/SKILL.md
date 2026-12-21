---
name: papercraft-web-app
description: Create or revise Papercraft Daily topics using the Causeway index.html player and canvas layout, then export approved stories as narrated MP4 reels from the same frames.
---

# Papercraft Daily — one page and video per topic

## Start from the Causeway files

Prepare English and spoken Mandarin scripts before producing the video. Open with a short question that makes the viewer feel a specific consequence, cost or decision. Make the stakes honest and answer the question in the story. Read the opening aloud and cut any preamble.

For Bao's narration, provide the scripts and a bilingual HTML recorder using [the recording page](../../../2026-12-21/record.html) as a template. Let Bao record, review and save each take locally. Wait for the selected recordings before generating the video. Align each language’s cues, scene changes and duration to its actual take. Keep the original recordings. Use a synthetic voice only if requested.

Use [the original index.html](../../../2026-12-20/jb-singapore-queue/index.html) as the actual template. Compare the result with the [published page](https://mersdev.github.io/papercraft-daily/2026-12-20/jb-singapore-queue/) and [146-second video](../../../2026-12-20/jb-singapore-queue/Causeway-Papercraft-Reel-146s.mp4). Leave the reference files intact.

1. Create `YYYY-MM-DD/<topic-slug>/` using the editorial date in Malaysia. Copy the reference `index.html`, `reel.js`, `reel-cues.js` and `assets/instagram.svg` into the same relative locations. Keep the shared brand paths. Create the new topic's artwork, narration and README there.
2. Preserve the HTML structure, styles, 1080 × 1920 canvas, responsive sizing, focus handling, pause menu, tap and keyboard controls, replay, `?lang=zh` and `#preview` behavior. Replace the title, transcript, action and companion links. Remove the traffic camera button **and** its event code, hard-coded cue offsets and obsolete cache keys. Keep topic-specific interactions in the companion story or pause menu.
3. In [reel.js](../../../2026-12-20/jb-singapore-queue/reel.js), retain the 720 × 1280 logical coordinates, font and image loading, `image`, `type`, `headline` and `caption` helpers. Replace the asset list, bridge drawing and scene branches. Keep `ready` and a deterministic `frame(seconds, zh)` that redraws the entire canvas and returns the active cue index. Use the same renderer for playback, seeking and export.
4. Replace the [cue sheet](../../../2026-12-20/jb-singapore-queue/reel-cues.js) with ordered `[startSeconds, english, simplifiedChinese]` entries starting at zero. Set `duration` once from the new timeline. Align both voice tracks to the cues, store them in `audio/reel-en.mp3` and `audio/reel-zh.mp3`, and switch the audio source with the language. Remove the original English-only sound restriction when Mandarin is available.

## Write the spoken story

Use the [Fakta ke Auta? road reel](https://www.facebook.com/reel/1181846467554970/) as a writing reference. These beats describe that example. Adapt the pacing to the topic and actual narration.

- Open with something the viewer can picture, then a consequence that seems to contradict it. Put both in the first two breaths. Skip introductions.
- Give a partial answer early. Let it raise a sharper question. Explain the cause in short, conversational lines, each suggesting one paper action.
- Move from the mechanism to a concrete consequence. Use a well-sourced figure where it changes the viewer’s understanding. Keep each line easy to say aloud.
- Walk through two plausible choices or outcomes. Show what each costs or changes. For news, distinguish reported events, estimates and hypothetical outcomes.
- Resolve the opening puzzle in plain words. End with a specific choice or question the viewer can now answer. Avoid generic engagement prompts.
- Write Mandarin for speech in its own rhythm. Keep the logic and facts consistent across languages. Preserve the reference’s economy even in a longer reel.

## Match the reel

- Use one flat warm cream background across the page and every frame. Match the car windshield sample at **#EADCBD**.
- Use the car's deep green trim at **#2E4E33** and marigold roof at **#EEBD50** for display text. Coral and teal can distinguish different objects or quantities.
- Use local [Raleway](../../../brand/raleway.css) for English and the Papercraft by Ying footer. Use [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC?preview.script=Hans&preview.lang=zh_Hans) for the Simplified Chinese version, including headlines, captions, labels, figures, source lines and controls. Keep the two-tone headline treatment, weight 900 for headlines and 700–800 for reading text.
- Keep original papercraft cutouts tactile, folded, layered and consistent with the Causeway car. Use ImageGen to make new illustrated scene elements. Keep text, captions, arithmetic and labels live in the layout or render code.
- Lead with pictures. Animate countable paper objects to show what changes, keep one short scale or result beside them, and move detailed arithmetic to the companion story. For instance, a savings story can add one envelope each payday and a separate coin at quarter end.
- Use `headline(first, second, zh)` with a single `|` in each line to switch ink. Keep artwork below the title and above the scale near y=900. Pass the actual bottom of the content to `caption` so the caption block centers above the footer at y=1218.
- Use a vertical 9:16 frame. Keep the scene headline at the top, the large visual and simple chart in the middle, the narration caption below the scene content, and the Papercraft by Ying brand mark at the bottom. Center the entire caption and any factual source credit halfway between the final content and the top edge of the brand mark.
- Use the approved owl wordmark where the reel already uses it and the Instagram mark beside the Papercraft by Ying footer lockup. Do not redraw or alter the supplied marks.
- Keep controls out of finished video frames. For a web preview, reveal accessible playback and language controls when the viewer pauses.

## Captions, language and sources

- Default to English. Follow the [savings player](../../../2026-12-21/save-rm10000-2027/index.html) and [canvas renderer](../../../2026-12-21/save-rm10000-2027/reel.js) for font loading. Select Noto Sans SC before measuring or drawing each Chinese frame. Explicitly load the bold and black faces with Chinese sample text in `ready` so the first frame and the export use the same font.
- Generate the topic's `assets/noto-sans-sc.woff2` from the [Google Fonts variable TTF](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) with FontTools. Include printable ASCII and all characters from the final HTML, scripts, captions and story data. Refresh the subset after copy changes and check glyph coverage. Each subset is specific to its story. Keep the [OFL license](../../../brand/noto-sans-sc-OFL.txt) with the project.
- Use the recorded narration as the source for caption text and timing. Keep English cues to 5–7 words and Chinese cues to 5–7 segmented words. Keep each cue centered in the gap between the scene and footer.
- Give factual figures their date, place, direction, units and relevant denominator in nearby narration or visible context.
- Add a concise source line under a caption only when that scene contains a sourced factual claim. Omit source text for worked examples, calculations and illustrative counts.
- Link to the underlying report, official advisory or data source in the companion story. Do not describe a historical report as live traffic.

## Reel format

Finished reels run from **2:00 through 3:00**, inclusive, in vertical 9:16. Short internal previews can be shorter.

1. Start with a specific question or visual puzzle. Show the key paper action within three seconds.
2. Teach one clear idea with a visual comparison. Build the explanation in the same order as the narration. Clearly label measured figures, forecasts and illustrative examples.
3. State the takeaway plainly and finish with one practical, specific action.

Use one clean voice track per language. Cue motion and captions to the actual voice recording. Keep the selected language and caption timing synchronized. The preview may offer silent playback with matching captions.

## Work and review

- Follow the repository's daily editorial approval stages. Finish approved story scenes and their sources before recording or exporting finished reels.
- Review the script, evidence, visual sequence and closing action before producing a finished reel. Make sure the hook is clear, the viewer gets the answer, example math is distinguished from measured facts and the action is usable.
- Open the actual page over HTTP and check English and Chinese, visual counts, narration and captions, pause and replay, mobile layout and the published Pages version.
- Check the final MP4 is 1080 × 1920 or equivalent 9:16, runs 2:00–3:00 and keeps narration and visuals in sync.
- Keep files in the topic folder. Do not publish to social profiles without authorization.

## Voice and music

When Bao requests AI narration, use Microsoft **Luna** (`en-SG-LunaNeural`, Singapore English) and **Xiaoxiao 晓晓** (`zh-CN-XiaoxiaoNeural`, Mandarin). Prefer Bao’s own take for any language he supplies unless he asks to replace it. Give the opening question a conversational delivery, pause briefly before the answer and check Malaysian names and numbers before export.

Always master Bao’s selected recording before mixing. Preserve the original privately. Work from the original take, reduce rumble and background noise, tame sibilance, shape speech clarity with gentle EQ, compress uneven levels and limit peaks. Preserve pitch, breaths, pace and pauses. Aim for roughly −16 to −17 LUFS and true peaks below −1.5 dBTP. Keep a separate clean 48 kHz WAV. Use the cleaned speech alone for the narration input.

Use the same [Paper Keys](../../../brand/paper-keys.flac) instrumental for every reel and language. The exporter loops it quietly, ducks it under speech and fades at the end. Never add it twice. Review speech clarity and timing before delivery. Keep personal voice files and mixes local unless publication is authorized.

## Export the approved page

When the user requests an export of the completed page, render the video in the same task. Run the [exporter](scripts/export.mjs) from the repository root with Node, OpenCLI connected to Chrome, and FFmpeg. Replace the example folder with the approved topic.

```sh
rtk node .agents/skills/papercraft-web-app/scripts/export.mjs 2026-12-21/save-rm10000-2027 en
rtk node .agents/skills/papercraft-web-app/scripts/export.mjs 2026-12-21/save-rm10000-2027 zh
```

Export each requested language with matching narration and captions. The exporter waits for the page assets, samples the canvas at 25 fps and writes `reel-en.mp4` or `reel-zh.mp4` beside `index.html`. Keep browser controls out of the video. Review the opening, a comparison and the closing action against the page, check audio and video durations with ffprobe, and link the finished files.
