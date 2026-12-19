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
