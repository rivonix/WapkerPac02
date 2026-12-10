# Workspace data and dieline preparation

Updated 8 November 2026. The library has one **แบบกล่อง** tab for the primary
inventory, plus Development and References. Readiness remains on individual cards
and in current-size export checks. Legacy `scope=prototype` page links normalize
to the primary tab; the API filter remains compatible.

## Project memory JSON

Projects provides a workspace JSON download and a matching restore action. Format
`wapkerpac-workspace`, version 1, contains each project's **latest** OPD, name,
template version and dates, plus deduplicated available artwork/UV/Foil image
bytes with SHA256. Geometry, stock, camera and studio are inside the OPD.

This is explicitly a latest-state snapshot, not a history/database/server backup.
Old revisions are not exported. External/public/temporary image URLs remain links;
missing local images are listed in `unavailableAssets`. Both are reported in
`warnings`, in the download notice and before restore. Such files preserve project
data but do not pretend to be a complete offline image archive. No arbitrary
external URL is fetched by the server. Users may need to select those images again.

Restore validates the format, OPDs, image signatures/extensions and checksums
before writing. It allocates new project IDs and new R2 keys, preserving the
original projects. D1 insertion is a transactional batch; failed imports clean up
only newly allocated R2 objects. Limits are 64 MiB JSON, 1,000 projects, 10 MiB per
image and 40 MiB decoded attached images. Larger workspaces require a different
archive/streaming workflow; they are not silently truncated.

The list API supplies total/nextOffset and Projects offers incremental loading
beyond the original hundred. Workspace backup and clear use the full manifest,
not just the visible/filter-matching cards.

## Clear confirmation

The clear button prepares explicit `{id, updatedAt}` stamps and shows the exact
count. The native modal allows cancel/Escape and a backup download. Only typing
`ล้างงาน` enables confirmation. The backend accepts only explicitly supplied,
unique bounded IDs with that confirmation phrase. If any project changed or was
deleted since preparation, all deletion statements are suppressed and HTTP 409
asks for a fresh manifest. Projects created afterwards are not in the snapshot
and remain. Selected projects and their history are removed together; shared
image objects are retained, as with the existing single-project deletion.

This operates within the existing application's workspace collection and access
model; it does not introduce per-user ownership/authentication. Public multi-tenant
deployment still needs that separate ownership boundary. No live cloud deployment
or actual user's project clear was performed for this change. QA submits only
known fixture IDs; the actual SQL is first exercised in an in-memory SQLite DB.

## Preparing a dieline

The Import page now includes a three-step guide, supported/unsupported entities,
a small SVG grouping example, real Mailer SVG/DXF downloads and an in-browser
example loader. The example's 36 cut/crease segments include the actual curved
notch; the physical dieline envelope is 400 × 562 mm. That envelope is not the
finished box's L/W/H. SVG and DXF round-trip to the same physical envelope.

- Use a 1:1 document in mm. SVG should declare physical width/height and viewBox;
  DXF should declare `$INSUNITS=4`. Unknown units remain explicitly unresolved.
- Name groups/layers exactly `CUT`, `CREASE` and, where needed, `PERF`. Names have
  priority over inferred colours. Keep dimensions/artwork outside the cut groups.
- Use continuous outlines without duplicated paths or accidental gaps. A single
  centreline represents the knife; do not outline the stroke into two cuts.
- Retain analytic curves. Convert SVG rect/symbol/use and DXF BLOCK/INSERT to
  supported paths/entities first; remove clipping, non-planar geometry and widths.
  Cubic Bézier SPLINE is supported, not arbitrary rational/general splines.
- Unsupported ellipse skew/non-similarity transforms and nested SVG documents
  produce an error; do not silently flatten them into an inaccurate cutting file.

Import previews draw analytic paths with distinct cut/fold/perforation patterns,
show the actual line envelope and unit status, and cap only the on-screen drawing
at 10,000 paths (explicitly labelled). Input files are analyzed locally, up to
16 MiB. Reading 2D lines does not infer panels, hinge directions/angles/sequences,
glue/lock pairs or physical assembly approval. Those and measured board caliper
plus assembly illustrations are still needed for a 3D model.

SVG document lengths in mm/cm/in/pt/px and viewport/viewBox alignment now normalize
to mm. Canonical WapkerPac `data-units="mm"` exports retain their original CAD
origin: their padded viewBox is a viewing frame. The existing curve round-trip
test retains its original tolerance; no cut locus is changed to satisfy it.

## Board preview synchronization

Changing a profile across stock families now changes both nominal caliper and
substrate appearance. White paperboard → corrugated changes the face to kraft
brown; corrugated → paperboard restores white. Kraft keeps its identity when
choosing a paperboard profile. Same-family profile changes retain an explicit
face finish; choosing a foil finish alone still does not change stock thickness.

Solid 3D already rebuilt its extrusion from material/caliper; the profile helper
had retained the old appearance. That helper is corrected. Solid/Basic/card cut
edges now use stock-core colour instead of a fixed brown or a metallic face colour.
Actual GPU pixels and persisted caliper are checked, not just input/DOM values.
This changes appearance/profile synchronization, not hinge math, contact approval
or the existing dimension-dependent dieline rules.
