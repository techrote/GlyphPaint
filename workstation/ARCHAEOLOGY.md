# Accepted application archaeology

Baseline: [983880c7d7a05bf639a49db73f1fa3cdb165d436](https://github.com/techrote/GlyphPaint/commit/983880c7d7a05bf639a49db73f1fa3cdb165d436); [PR #1](https://github.com/techrote/GlyphPaint/pull/1) merged September 14, 2026. Original `GlyphPaint.html` blob: `ab47163bf8d3fb3b526fb418846893cd6d11735c`. Repository also contains README.txt and sample_v6c_cybertree.html. The accepted PR recorded no automated checks.

| Area | Accepted implementation |
|---|---|
| Model | Row-major flat `state.cells`: ch, fg, bg, font, bold, italic, underline; default 80×80; v1 JSON format |
| Rendering | One DOM span per cell, CSS grid, ligatures disabled, inline glyph/style; per-cell redraw; rulers and zoom transform |
| Mark making | Pencil, nine brush modes including Math.random-based airbrush, eraser, whole-signature flood fill, picker, magnifier, text |
| Shapes | 23 shape tools; outline/fill modes, geometry rasterization and glyph line selection |
| Regions | Rect/freeform selection, move, clipboard, crop, resize/skew, flips, rotation, invert |
| History | Deep whole-document snapshots, max 60, redo stack |
| Export | v1 JSON, standalone HTML, TXT, canvas PNG/JPEG, BMP/GIF, print/wallpaper |
| Import | v1 JSON, DOMParser-based coloured pre HTML, image-to-luminance glyph conversion |
| Palette | Static 32 colours, foreground/background custom pickers |
| UI | Ribbon Home/View and persistent Win98 Classic left tool panel; storage key glyphpaint.uiMode.v1 |
| Keyboard | Ctrl Z/Y/C/X/V/N/S/P; Delete; +/- zoom |
| PR #1 defaults | Foreground #ff7f27, background #ed1c24; Airbrush size 5 |

Decision: leave the accepted implementation intact and embed a separate workstation module, which snapshots valid in-bound original data and only flattens after an explicit transfer. This avoids changing old v1, HTML, existing raster exports or the original Ribbon/Classic behavior. It intentionally means the v2 mode does not yet expose all of the original shape/clipboard/text tools. Legacy renderer pixel parity is tested with an exact baseline fixture in each browser; v2 canvas rendering is a new 10×16 logical-cell presentation, not claimed pixel-identical to the legacy DOM renderer.
