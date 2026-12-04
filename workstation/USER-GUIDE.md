# GlyphPaint Character Graphics Workstation — Draft/HOLD

Open `GlyphPaint.html` directly in a desktop browser. The original Paint-style editor is unchanged; choose **Workstation** in its titlebar to open the experimental layered editor. The first visit captures the current original canvas (within the v2 limits). Returning to the original editor does not flatten or discard the workstation document. **Capture original** explicitly replaces the workstation copy, and **Transfer flat to original** replaces the original canvas with the current composed frame after confirmation.

## Editing workflow

- Start a new bounded document (1–256 columns and rows), or open a legacy v1 or layered v2 JSON project.
- Add layers, reorder with arrows, change visibility, lock a layer, and rename it. Empty (null) contributions, explicit space glyphs and independent background contributions are distinct. The top visible contribution to each property wins.
- Pick a glyph, pattern, two colours, brush size, spacing, deterministic seed and deposition density. Select the channels to edit. The seeded spray, density ramp, pattern, dither, gradient and mirrored brushes deposit character cells, not pixels. Straight collinear input sampling is tested; arbitrary differently sampled curves can rasterize differently.
- Use the Region selection tool and drag a rectangle. Clear, move, copy or flip cells on the active layer; movement clips at document boundaries. A selection limits palette/font transformations, but does not mask freehand brushes.
- On the focused artwork canvas, arrow keys move a cell cursor and Enter/Space deposits a mark. Shift+arrow extends a region. Ctrl+Z/Y undo/redo; Ctrl+S saves v2. Each completed pointer stroke is one undo action.
- Edit or import a named RGB palette bank; choose swatches with left/right click. Quantize the active layer/region in weighted linear RGB. Cycle existing palette colours in the current frame. Glyph families are Unicode repertoires, not an OEM-byte decoder. Font previews use installed fonts and fallback; no font is bundled. Wide and combining characters may not occupy the same terminal width on other systems.
- Duplicate or create blank frames, reorder, set duration (20–10,000 ms), toggle onion skin, and play. Layers are frame-local and each frame/layer has an explicit identity.
- Open the original art catalogue, edit any example, save v2, or export a genuine canvas PNG or bounded sprite sheet. All eight source projects and first-frame SVG previews are in [examples](../examples/README.md).
- **Save locally** explicitly stores a recovery copy under the v2 key. Browser quota/permission failures are reported. **Recover** replaces the current workstation document after confirmation; regular v2 file downloads are the portable backup.

## Interchange and resource contract

V2 JSON is the lossless layered/animated format. Flat v1 JSON preserves the composed current frame's character identities, colour strings and text style, not layer/frame structure. Plain text omits styling. ANSI supports bounded SGR text (reset, basic/bright colours, indexed colours, RGB, bold/italic/underline); unsupported CSI/OSC/control sequences are refused as artwork data. ANSI output requires six-digit RGB colours and one Unicode scalar per cell and does not preserve font family. PNG and sprite sheets are rasterized and exclude selection/grid/onion overlays. Sprite sheets are capped at 16 megapixels and 8192 pixels per axis.

Limits: 256×256 per frame, 16 layers per frame, 32 frames, 262,144 total allocated layer cell slots, 32 MiB project input, 2 MiB text input. Snapshot history is limited to 24 entries and an approximate 24 MiB UTF-16 budget per stack; large snapshots can be evicted immediately. The original editor retains its original limits and behavior. V1 documents outside the new cap remain editable in the original editor.

## Qualification and evaluator

The HTML is self-contained. In Workstation, **Self-test** runs embedded deterministic model fixtures; inspect browser console for row-level results. No browser network dependency is required.

From a full Git checkout, run:

```sh
node workstation/build.mjs --check
node workstation/core.test.mjs
npm install --no-save playwright@1.56.1
npx playwright install chromium firefox
node workstation/browser.test.mjs chromium
node workstation/browser.test.mjs firefox
```

On Linux Playwright may require additional OS dependencies (`npx playwright install --with-deps chromium firefox`). The browser evaluator compares the original editor against the exact accepted Git commit, exercises real pointer/keyboard interaction, runs offline, emits reports and real rendered PNGs in `workstation-evidence/<engine>/`, and binds evidence to Git HEAD and the HTML SHA-256. No owner Windows/Firefox hardware qualification is claimed by this guide.

## Explicitly deferred

No PNGGPU-specific import adapter or CP437 byte-codepage adapter is yet authenticated. No GIF/APNG encoder, floating/dockable panels, arbitrary rotation/resampling or shared animation layers are supplied in the v2 mode. The original editor remains available for its existing shapes, text, resize/skew and raster/image import. Browser font fidelity and timing must be qualified on the owner system. This is an experimental separate mode, not a complete unification of all original tools and v2 layers.
