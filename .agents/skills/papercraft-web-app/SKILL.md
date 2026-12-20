---
name: papercraft-web-app
description: Build or revise an interactive papercraft web app that matches A Bite’s Journey, One Heartbeat and One Breath in the Papercraft SPM gallery. Use for requests to make a papercraft web app, animation or lesson in that style.
---

# Papercraft web app

## Start from the shipped lessons

Open and run the three reference lessons before building. Start from their existing implementation, rather than designing a new shell. If a new topic needs a different illustration, swap the art, content, hotspots and voice cues; keep the viewing experience.

| Reference | What to carry over |
| --- | --- |
| [A Bite’s Journey](https://mersdev.github.io/papercraft-spm/biology-spm-digestion/index.html) | Full-height portrait stage with no dead space below, forest-green language controls, clear cutaway artwork and separate animated paths for different substances. |
| [One Heartbeat](https://mersdev.github.io/papercraft-spm/biology-spm-heart/index.html) | Opening sound-choice layout, chapter pacing and in-scene anatomy labels that appear as the animation reaches each structure and stay for that chapter. |
| [One Breath](https://mersdev.github.io/papercraft-spm/biology-spm-lungs/index.html) | Actions inside the scene that let students observe a change and continue the story. |

Live gallery: https://mersdev.github.io/papercraft-spm/

## Match the player

- Reuse the Heart opening: a centered sound-choice card over the blurred stage, a single full-width language button, then **Play with sound** and **Continue without sound** (localized). Nothing starts before the choice. Silent mode keeps captions.
- **English is the default** on a fresh visit. Support **English and Simplified Chinese (简体中文)** across the opening, interface, captions, labels, metadata and tap-to-explore explanations, with distinct English and natural Mandarin voiceover tracks. Use a single destination toggle: **切换至中文** from English or **Switch to English** from Chinese; in compact nav use **中文** / **EN** with full accessible labels. Mark content using `en` / `zh-Hans`. Respect an explicit saved choice, and keep the language preference independent of sound consent. Nothing plays until the student chooses sound; in silent mode still display the selected captions. Use the shared Imagine with Ying theme.
- Use the Bite portrait layout: spend the available viewport height on the stage, keep captions and controls below it and use a responsive viewBox with label anchors. Don’t stretch the art or clip labels. Preserve usable touch targets of at least 44 px for controls and hotspots. Let very short screens scroll rather than covering the story.
- Match the simple playback controls: chapters, sound, pause/resume, replay and manual Next. Do not advance chapters automatically. Do not add quizzes, roaming avatars, or lesson dashboards unless asked.

## Animate the teaching point

1. Break the topic into short story chapters. For curriculum material, confirm the exact syllabus scope and credit the source.
2. Use **ImageGen for every illustrated element in the scene**, including the main anatomy, characters, scenery, and small moving items (e.g. chewed food, saliva, digestive juices, nutrients, and waste). Generate separate background-free cutouts or a spaced atlas and export individual transparent sprites. Animate these actual generated layers; a rendered backdrop, a flattened mockup, or plain vector placeholder shapes for objects do not satisfy this. Retain the source alignment so overlays and labels stay anatomically accurate. Keep text, controls, semantic flow arrows, motion paths, and hit targets live in HTML/SVG; never bake these into a screenshot.
3. Show the actual process. Use small, color-matched cut-paper arrows for direction in the animation, keep distinct teaching symbols (such as the labelled O₂ and CO₂ circles), and distinguish substances or states that students could confuse. Match the legend icon to the actual cutout. Write captions as full sentences without arrow characters.
4. **Wrap liquids and gases when the process calls for it.** Show the substance approach, make contact, then spread around the real contour on more than one side. Use independent, transparent ImageGen papercraft layers behind and in front of the object, clipped to the surface or surrounding space. Keep the effect attached as the object moves, deforms, breaks up or mixes. For gases, show diffusion or filling the available space, not a liquid-like glaze. For example, gastric juice surrounds the bolus while churning turns it into chyme; bile disperses fat into smaller droplets; air spreads inside an alveolus and gases cross its surface. Don’t use a floating symbol, static ring or trail as a substitute for contact. Keep arrows for direction only, and keep them separate from the coating or gas.
5. Put the labels inside the scene and point them at the structure, not the moving token. Reveal each as the animation reaches the structure, keep revealed labels visible until the chapter ends, and clear them when the student changes chapter. Let students pause and tap relevant parts to see what they do. Build at least one meaningful interaction into the story.
6. Use one active, clean, echo-free narration track per selected language. Cue the animation to that track and make captions match the selected recording word for word. Pause or replace it when switching languages or exploring a part. Do not play overlapping voices or start audio before consent. Preserve the learner’s chapter and sound choice when changing language.

7. For Papercraft Daily, display narration as **5–7 words per cue** in English, or **5–7 segmented words** in Simplified Chinese (not characters). Preserve the script verbatim; align cue starts to the actual recorded narration, not equal time slices. Drive silent playback from the same cue timeline, and freeze it when paused or exploring. Tie visual changes to the matching spoken beat.
8. Calibrate the actual point of contact for each moving piece (tyres on the road, feet on the ground, liquids on their surface). Keep the art, props and contact paths in one responsive coordinate plane. Do not zoom or translate the scenery independently of grounded props. Check the start, midpoint and end of each path on a narrow phone before publishing. If two pieces are only related conceptually, use a separate framed inset rather than making the smaller piece look suspended in the main scene.

9. For Papercraft by Ying Daily, every chapter must offer a visible, touch-friendly interaction that changes the actual stage: move an object along its grounded path, compare quantities, or focus different meaningful parts of the illustration. Full-screen autoplay alone or a button that only opens a paragraph is not enough. Keep the experience paced like a reel with a strong question up front and concise narration. Use the brand cream for page and stage, forest-green reading text, marigold action accents, and center caption lines beneath the stage. Keep the interactive web preview separate from the later recording approval.

## Check before publishing

- Serve the project locally over HTTP and open the real lesson entry point. Check the opening, both languages, both sound choices, captions, manual Next, replay, and tap-to-explore in every chapter.
- Test portrait at 320 px and at a typical phone size (around 390 px), plus desktop and a short viewport. Check that controls stay reachable, the stage uses the available height, and labels remain readable and anchored after changes in screen size.
- Inspect every moving sprite and transformation on mobile; confirm authentic paper edges, transparent margins, matching legend icons, and no generic placeholders or background rectangles.
- For every surrounding effect, pause before contact, during the wrap, and after the material changes. Verify that coverage travels with the target, follows the scene boundaries, and leaves the subject and label legible on mobile. Check that the arrows have no trailing connector lines.
- Confirm there is no audio before consent and only one narration plays at a time. When publishing, open the actual Pages link and verify that it serves the tested version.

## Daily editorial workflow

This repository stores approved original papercraft explainers, not the research shortlist. Use Malaysia time for the editorial date. Ask Bao to approve at least five distinct topics from the daily shortlist of ten before creating folders. Five is the minimum, not a cap: build every topic Bao explicitly selects, including six or more. Document the source links, snapshot date, what is confirmed or uncertain, and the Malaysian audience angle in each topic README. The editorial filter is what a Malaysian audience would want to watch, not whether an item is breaking news. Look across technology and AI, the economy and money, science, culture, sport, explainable trends and grounded what-if scenarios. Consider Malaysian topics and major international topics when the practical or cultural Malaysian hook is clear; say what the hook is. Curate a varied mix rather than filling the list with headlines or multiple versions of the same event. A what-if may qualify via a timely related signal; label it Hypothetical and distinguish the measured signal, verified premise and assumptions from the imagined outcome. Apply the heat score to the actual evidence, not to an imagined search trend. Reuse the player from the reference lessons with original artwork and both English and Mandarin narration; do not embed third-party news footage, music, brand characters, or art without permission. Get a separate review of all built scenes before making recordings. After approval, verify and save one finished 2–3 minute Reel alongside each topic. See the root README for the folder layout.

### Imagine with Ying branding

Load the shared [brand theme](../../../brand/theme.css) and use the approved [palette and contrast guidance](../../../brand/README.md) for Papercraft Daily layouts, illustration prompts and social assets. Prefer paper cream, deep forest and marigold; coral and teal are supporting accents. Keep the source lessons’ interaction and sound-consent patterns without inheriting their Biology-specific palette. Keep data and anatomy colors when they are instructional.

Follow the [Imagine With Ying lettering rules](../../../brand/README.md#imagine-with-ying-lettering) for all Daily stories and Reel/Canva title cards. Use rounded, hand-lettered capitals for the English brand wordmark and bold angular cut-paper lettering for the Simplified Chinese wordmark. For the bilingual lockup, place **萦纸间** above **PAPERCRAFT BY YING** and highlight **萦** and **YING** in marigold on forest. Carry the display style into short titles, but keep captions, labels and controls in readable live sans-serif text. Use the shared language-aware typography classes in `brand/theme.css`; they are fallbacks, not an identification of the original custom lettering. Keep exact approved wordmark art where appropriate and do not substitute a generic serif. Before publishing, check the Chinese glyphs, legibility at 320 px, and consistency between the app, Reel and Canva.

## Reel format

Every finished Papercraft by Ying Reel is **2:00–3:00 inclusive** and **vertical 9:16**. Short internal previews are exempt. Write the one useful message a Malaysian viewer should remember before making the storyboard.

1. **Hook in the first three seconds.** Start with a specific question, surprising contrast, or visual puzzle. Show the key paper action right away. Don't start with a menu, a long logo intro, or generic context.
2. **Substance.** Explain why it matters, then build one idea at a time. Place meaningful, verified stats beside the relevant visual as the narration reaches them. Give each stat its units, timeframe, source, and any comparison or denominator needed to understand it. Clearly distinguish measured data, forecasts, and worked examples. Use the time for evidence, explanation and a practical implication; don't pad a thin topic.
3. **Key message, then CTA.** Answer the hook in plain language before ending with one specific, relevant call to action: for example, check the live source, save a useful checklist, or share it with someone affected. Avoid a generic list of calls to follow, like, comment and share.
4. **Production check.** Use the cream brand layout, approved Papercraft by Ying logo, a single clean voiceover, and centered 5–7-word captions. Check that the hook and takeaway make sense on mute, that every factual card matches its source, and that the exported runtime is within range. After Bao approves the built story, save one finished Reel in its topic folder and deliver an editable Canva version with separate text and audio where feasible. Do not post to social profiles without authorization. The web app remains English-default with optional Mandarin and matching Chinese captions.

### Five-YES gate before video generation

Review the title, opening beat, script, evidence, visual sequence and CTA as a cold viewer before rendering, recording or generating a finished Reel. Answer each independently:

1. **Would I watch it three times?** Name the specific visual surprise or useful moment that rewards a replay; a loop or an eye-catching cover alone doesn't count.
2. **Does it give me the information I came for?** State the answer plainly and support important claims with relevant, sourced evidence. Separate example math from measured results.
3. **Is it obviously for me, immediately?** Identify the audience, place or everyday situation in the title/first frame. Prefer a specific question where it creates curiosity. Avoid unsupported claims about who's to blame.
4. **Would I pay to keep getting this quality of content?** Name what makes the ongoing series worth paying for instead of getting similar information for free. Free follows, praise and views aren't evidence of willingness to pay; don't imply that actual demand has been proven.
5. **Would I take this CTA after watching?** Ask for one useful, specific action and make it easy to do immediately. Don't tell viewers to use a link unless it's actually available where you say it is.

If any answer is **NO** or unproven in the editorial review, do not generate the video yet. Revise the script or storyboard and rerun all five, or hold it and report what failed. A passing editorial review is not a guarantee of real audience behavior and does not replace Bao's existing approval before recording or social publishing. Recheck the finished export against the same five questions and the 2:00–3:00 runtime.
