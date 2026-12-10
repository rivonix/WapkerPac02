# Spot UV / Foil surface pipeline v1

This increment implements our own bounded, appearance-only pipeline. It does not
reproduce a competitor shader or qualify physical print output. REA research
provenance remains in `docs/research/rea-findings.md`; that research did not reveal
mask equations, artwork anchoring or resize algorithms. No new REA run occurred
while preparing this ZIP.

## Supported paths

| Target | Active Spot UV / Foil | Active Emboss / Deboss |
| --- | --- | --- |
| Solid 3D, normal view | Shared physical surface | Explicit base-only notice |
| PNG / JPG from Solid, Save view, turntable | Same scene, wait for assets and baking | Blocked |
| Basic 3D | Explicit base-only notice; presentation capture blocked | Blocked |
| GLB, artwork SVG proof | Blocked | Blocked |
| OPD | Full mask contract retained | Full mask contract retained |
| Explicit structural PDF / DXF / prototype SVG / OBJ / HTML | Existing structural scope; no finish claim | Existing structural scope; no relief claim |

An active mask is visible, has opacity > 0 and strength > 0. Hidden/zero masks do
not block a base proof. A mixed active UV/foil/relief document stays base-only and
blocked for presentation; unsupported masks are never silently dropped. Hide
them explicitly to use the supported subset. Inside/outside coloring and
transparent inspection temporarily show the inspection view; captures with
active masks require those inspection modes off. Hide-top remains intentional.

## Physical frame and scope

- `finishMaskPlacement` and `artworkUvMapper` reuse artwork's canonical mm frame.
  Sheet coordinates anchor at blank-bounds top-left. Panel-local coordinates
  keep the existing centered anchor. Rotation is about the image center.
- Inside reflects source U once; geometry reverses winding and occupies the
  corresponding negative-thickness face. Sheet frames do not refit per panel.
- Glue needs `includeGlueFlaps: true`, including panel-local glue masks.
- A rotated-frame bounding box chooses candidate panels. `ShapeGeometry` clips
  the final surface to all real panel components and holes. The bounding box
  never changes manufacturing geometry.
- All 33 generators retain stored physical offsets, size, scale and rotation
  through L/W/H/Board changes. A missing panel anchor is retained in OPD and
  raises a rendering error for review.

## Pixel and overlap contract

Source RGBA is sRGB color with linear alpha. Sampling uses bilinear,
premultiplied **linear RGB** so transparent colors do not create dark/blue
fringes. Source v increases down the image.

For alpha `a` and decoded linear RGB `r,g,b`:

| Mask channel | Normal coverage | Inverted coverage |
| --- | --- | --- |
| luminance | `(.2126*r + .7152*g + .0722*b) * a` | `(1 - luminance) * a` |
| alpha | `a` | `1 - a` |

Multiply by opacity and effect strength, then clamp. Samples outside [0,1]²
always have zero coverage, including inverted masks. Inverted luminance keeps
transparent source pixels empty; inverted alpha intentionally fills transparent
pixels **within** the image frame. No mask assumes a white background.

Artwork is composited over paper in OPD artwork order. Finish masks then apply in
OPD array order, bottom to top:

- Spot UV adds a clearcoat, preserving substrate/ink albedo, base roughness and
  base metalness. Coating coverage uses source-over composition. Coat roughness
  is weighted by contributed coating coverage.
- Foil blends the current linear albedo toward foil color, and interpolates
  base roughness/metalness. It attenuates earlier clearcoat by `1 - coverage`.
  A later UV mask can coat the foil. This is a documented visual approximation,
  not a simulation of printing chemistry, interference or flake orientation.

Three 0.180.0 `MeshPhysicalMaterial` consumes three maps: sRGB albedo; linear
roughness G / metalness B; linear clearcoat R / coat roughness G. The installed
Three shader chunks were inspected to confirm channel assignments. DataTexture
rows are reversed once to match `v = 1 - sheetY`; `flipY=false`. The original
paper bump maps back to mm to avoid changing its scale on composed faces.
No custom finish GLSL, production dependency or runtime REA dependency is added.

## Readiness, limits and lifecycle

The renderer builds only candidate panel/side surfaces. It retains original
artwork until a composite is attached. Fold/camera changes update transforms;
mask/material/artwork/geometry changes rebuild surfaces. Old work aborts on
replacement/unmount; late loads cannot add meshes to a disposed renderer.
Synchronous reference and cooperative browser baking use the identical row
compositor. The browser checks cancellation per row and yields after 32,768
pixel-layer samples or an 8 ms observed slice. This is cooperative scheduling,
not a hard real-time deadline or a worker-thread implementation.

- Requested density: 4 px/mm; at most 1024 px on either texture dimension.
- At most 4,194,304 baked pixels across all panel sides, with uniform density
  reduction when needed. Three RGBA maps consume at most about 48 MiB before
  mipmaps, plus small paper maps and existing board/artwork resources.
- Input: at most 16 MP per image, 32 MP of unique decoded images per scene.
  Finish/composited-artwork loads share a 15-second load deadline and require
  readable CORS pixels. Sequential URL-deduplicated decoding bounds requests.
- These image limits are **post-decode retained-raster/readback budgets**, not a
  peak browser-decode memory bound. Existing artwork textures may also retain
  their own decoded images. Oversized/untrusted SVG/image decode isolation still
  requires separate upload-side validation or a preflight decoder.
- CPU budget: at most 64 artwork/finish layers per surface and 33,554,432
  pixel-layer samples across the scene (including one base sample per pixel).
  Over-budget documents fail explicitly without changing OPD or dropping layers.
- Legacy CSS substrate colors are normalized through the same Three color parser
  as the board, in derived render data only. Canonical appearance is preserved.
- An 8K capture is still bounded by those material textures; it is not an 8K
  finish separation. Thin details below bake resolution can soften.
- Capture waits for original textures **and** finish surfaces. Missing URL,
  request failure, unreadable pixels, invalid frame or over-budget images raise
  a visible error and block the capture. No automatic base-only download.
- GLB/proof capability is separate from asset readiness and remains gated.
  After the recorded 221-unit / 44-browser baseline acceptance, increment 5 adds
  mask authoring in Step 02 → Spot UV / Foil. Upload/replace uses the existing
  bounded asset endpoint; the post-decode size check is not peak-decode isolation.
  Both sides, panel/sheet frames, signed mm transforms, explicit Fit, order,
  visibility, channel/inversion/glue and surface parameters use domain commits.
  Replacement retains physical placement; async completion checks latest project
  structure and does not resurrect a removed mask. Existing asset ownership/
  receipts/garbage collection remain a separate public-release blocker.

Diagnostics for browser acceptance: `data-finish-ready` is loading / ready /
error / unsupported / inspection; `data-finish-error` contains the user-facing
failure; `data-finish-fragments` lists panel, side, mask IDs and texture sizes.
`data-artwork-ready` remains the original artwork load state; it alone does not
prove finishes are ready.

## Verification boundary

CPU/material tests cover channels, inversion, color interpolation, ordered
overlap, side/rotation/partial placement, windows, allocation, work budgets,
missing assets, mid-panel cancellation, CSS colors and unchanged OPD/readiness.
Local Windows browser acceptance now checks actual downloaded PNGs on both sides,
UV on/off at front/oblique angles with uncoated pixels unchanged, folded captures,
JPG, Save view, decoded MP4/WebM frames, windows/glue, resize/undo/history,
save/reload, missing assets and renderer/context-loss recovery. Results and
initial failures are recorded in `verification/major-upgrade.md`; the supplied
ZIP's discovery-only result is retained there as historical evidence.

UV is view/light-dependent clearcoat, not white ink. A head-on view may show no
measurable highlight; acceptance compares two angles without repainting albedo.
This renderer is a bounded RGB material approximation, not press-color or
manufacturing qualification. Exhaustive hardware/browser, arbitrary image-decode
peak memory, continuous folding contact, emboss/deboss and finish exports in
GLB/proofs remain separate work.
