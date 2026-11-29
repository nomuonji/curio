# curio — approved homepage reference

![Approved homepage image](homepage-reference.png)

The user approved this generated mockup on 2026-11-29. The PNG here is the byte-identical original (Git blob bf22e21ed97434eb3dd604f3cd76bfe8c584c971).

## Visual contract
- Cream textured paper, thick rounded Japanese lettering, marker highlights, uneven hand-drawn lines. Not a gallery, not a dashboard.
- Header: curio✱, 新着・いろいろ・ここは何？, decorative three dots.
- Hero: left yellow highlighted 「なんか気になる。」, blue eyebrow, pink starburst 「とくに用はない」, yellow random button, cat. Right: curiosity shelf with lamp, globe, dinosaur, books, laptop, camera, plant, crystals and objects.
- Overlapping torn-note 「今日の拾いもの。」, wide yellow feature with reading room, first row 3 pastel illustrated cards, next row 4 smaller cards. On phone, two columns and legible type.
- Bottom: highlighted 「いろいろ置いてある。」 and colored category pills.
- All site text, navigation, cards and content are native HTML. Never substitute the full mockup for an actual UI.

## Independent assets
`public/art/*.webp` contains ten standalone illustrations cut from the approved mockup. The matching SVG files are optional fallbacks; Astro selects the WebP at build time. Crop edges are masked where needed to remove neighboring lettering. The reference PNG stays under docs and is not a rendered homepage asset.

See [editorial rules](../EDITORIAL.md). Do not commit private likes data.
