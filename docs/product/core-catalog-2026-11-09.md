# Six-family catalog checkpoint — 9 November 2026

The user authorized catalog curation, six pilot families, clearer previews and
preservation of old projects. Paper workbench colours/type/navigation remain.

## Current scope

- Primary: RSC, corner-glued Mailer, straight tuck, reverse tuck, corner-glued
  Tray and taped Book Wrap. The other 27 current designs are Development.
- Every historical slug remains routable. Five replaced core IDs and six older
  slotted IDs are lookup-only with their original generators. Stored OPD data
  is not migrated. Explicit structure selection chooses a current revision.
- Physical approvals: zero. The actual Mailer/Tray variants require corner glue.
  They do not satisfy the planned glue-free ear-lock Mailer / locking Tray goal.
  That mechanism work remains open; a card or sample download cannot close it.

## Geometry changes and acceptance

The previous general inspection passed surfaces while finite stock intersected.
The new revisions put reliefs and clearance into actual cut/crease coordinates,
use a one-caliper return glue lap, shorten the seam outside tongue entry regions,
stagger dust-flap scores, and size the receiving notch from the pre-bent tongue
reach as well as caliper. No core display-only layer shim is used.

New core revisions require explicit receiving panels, full projected overlap and
one-caliper glue mid-plane separation, plus 101 sampled finite-caliper poses.
The existing RSC retains its stepped score/finite-stock inspection. Shared hinge
bend zones remain excluded. These are sampled rigid checks, not a continuous
swept proof, adhesive/load test, flexibility simulation or factory certificate.

The reproducible matrix has three discrete dimension samples and three calipers
per family: 54 cases. Carton/tray calipers are 0.3/0.5/0.8 mm; RSC/Mailer/Book
calipers are 1/2/3 mm. These samples do not certify every intermediate size or
board grade. Resizing and changing Board rerun the current-size export checks.

`scripts/qualify-core-six.ts` writes the report and six nominal SVG/DXF/OPD/guide
sets into `work/core-six-qualification-2026-11-09`. `/qualification` offers six
current families at compact/nominal/large sizes, with measured-caliper input,
SHA-256-bound sample records and nine-file ZIPs. Legacy packet IDs remain usable.

## Catalog and images

Three scopes stay: แบบกล่อง, กำลังพัฒนา, คลังอ้างอิง. Categories, Thai/English
search, URL filters, retry and eight-item pagination remain. Primary has six
entries so needs no additional page; Development/references still lazy-load.
Cards name the actual assembly method and separate curation from software status.

Images are our actual OPDs rendered by the same Three.js MeshPreview as the
editor, with paper material, thickness, perspective and studio light. Closed,
open and dieline controls are independent of the navigation link. Open poses
keep the erected body/bottom and open only the top; a camera from the usable
side avoids hiding the interior behind the lid. Nothing is persisted from that
presentation pose. No Boxlab image, proprietary mesh or server algorithm is used.

The render manifest is keyed by geometry/panels/hinges/material/root and a render
revision. Stale material/geometry uses the computed SVG fallback instead of an
incorrect photo. `scripts/render-core-previews.ts` regenerates the twelve WebPs.

## Remaining work

1. Design and independently qualify a genuine ear-lock Mailer and locking Tray.
   Keep these separate from the honest corner-glued variants and old project IDs.
2. Cut all six sample families on measured board. Record inside dimensions,
   crease tooling, grain, actual bonded area, opening cycles and load evidence.
3. Requalify Development entries individually. Do not restore a target count of
   30/50 through cosmetic variants or unchanged `popular` tags.
4. Add new commercial families only after the same geometry/export checks and
   recorded physical trials. Auto-lock/Snap-lock remain separate mechanism work.
