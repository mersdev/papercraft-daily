# Imagine with Ying · Brand colors

These flat color tokens are sampled from Bao’s supplied **Imagine with Ying** logo. Use the shared [CSS palette](theme.css) in future Papercraft Daily apps, illustrations, captions, and social artwork. Keep scene-specific teaching colors where they carry meaning.

| Color | Hex | Use |
| --- | --- | --- |
| Paper cream | `#FDF4E9` | Main paper canvas, light captions on forest |
| Deep forest | `#043A31` | Text, outlines, dark title and opening cards |
| Marigold | `#FEBA43` | Primary action, section tabs and small graphic accents |
| Peach coral | `#FC926C` | Warm secondary accent, expressive details |
| Jade teal | `#39AD9B` | Cool secondary accent, supporting details |

Use deep forest for text on paper cream or marigold. Don’t use marigold or the secondary accents as body text on cream or as the only cue for an action. The palette controls the visual identity, not the science or data legend.

From `YYYY-MM-DD/topic/index.html` load:

```html
<link rel="stylesheet" href="../../brand/theme.css">
```

Use the semantic `--brand-*` variables for controls and layout. For ImageGen prompts, specify the sampled hex values and keep cream, forest and marigold dominant; use teal and coral sparingly. Keep the supplied logo unaltered when using it as a reference.

## Imagine With Ying lettering

Use Bao’s supplied Imagine With Ying wordmark and the bilingual Papercraft by Ying owl wordmark as the visual references. The original is lettering in artwork; no original font file is supplied. Reuse approved wordmark artwork when an exact match is required. For live text, use the local display stacks in `theme.css` as fallbacks. Only replace them with a matching font when a licensed source is available. Do not claim that a fallback is the original font.

- **English display:** bold, rounded, slightly informal hand-lettered capitals for the brand wordmark and short opener/end-card labels. For the brand line, use **PAPERCRAFT BY YING**, with **YING** in marigold on a forest background. Avoid serif title lettering and thin scripts.
- **Simplified Chinese display:** chunky, angular paper-cut strokes. In the bilingual mark, set **萦纸间** above the English name, with **萦** in marigold and **纸间** in cream on forest. Check all three glyphs visually; preserve the Simplified Chinese spelling. Keep captions and dense text in a plain, readable sans serif.
- **In web apps and Canva:** apply the display style to short story titles and the opening/end cards. Use editable, live text for titles, chapter labels, captions and controls; do not bake narration captions into generated imagery. Use `.brand-display` for display text, add `.brand-wordmark-en` only where English brand capitals are intended, and use `.brand-reading` for long text. Mark bilingual text with `lang="en"` or `lang="zh-Hans"` so it gets the correct stack. Keep the typography readable at 320 px and verify glyphs and contrast in the exported Reel.
