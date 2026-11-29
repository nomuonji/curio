# curio — approved homepage reference

User approved the generated 2026-11-29 mockup: “いいね。じゃあそれをサイトイメージとしてレポに保存しておいて。それを参考にしながら最後まで実装して”.

## Visual contract
- Cream textured paper, thick rounded Japanese lettering, marker highlights, uneven hand-drawn lines. Not a gallery, not a dashboard.
- Header: curio✱, 新着・いろいろ・ここは何？, three dots (decorative, not a fake button).
- Hero: left yellow highlighted 「なんか気になる。」, blue eyebrow, pink starburst 「とくに用はない」, yellow random button, cat. Right: actual curiosity shelf with lamp, globe, dinosaur, books, laptop, camera, plant, crystals and objects.
- Overlapping torn-note 「今日の拾いもの。」, wide yellow feature with reading room, first row 3 pastel illustrated cards, next row 4 smaller cards. On phone, two columns and legible type.
- Bottom: highlighted 「いろいろ置いてある。」 and colored category pills.
- All site text, navigation, cards, and content are native HTML. Do not use the entire mockup image as a website.

## Asset source and import
The original approved PNG is intended at `docs/design/homepage-reference.png`. The independent art pieces are intended at `public/art/*.webp`. The GitHub connector currently only exposed text writes and base64 blob creation, without access to the local image bytes; the original PNG is not yet committed. The separate SVG assets in this commit are hand-reconstructed fallbacks. An accompanying binary Git patch contains the original PNG and optional independent WebP artwork cut from the same approved reference. Apply it to the repository root with `git apply curio-reference-assets.patch`, then commit the added files. Astro automatically chooses a matching WebP when it exists. The PNG is a reference only and is never served as the whole UI.

See [editorial rules](../EDITORIAL.md). Do not commit private likes data.
