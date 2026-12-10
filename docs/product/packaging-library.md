# Packaging library

Current organization, 9 November 2026. Library begins the packaging task;
research records are available without being presented as manufacturing templates.

| Scope | Current inventory | Action and limit |
| --- | --- | --- |
| แบบกล่อง | 6 selected prototype families | Explicit glue/tape requirements, current-size export checks and physical-test limitation. |
| Development | 27 non-primary generated candidates | Retained routes; waiting for the new mechanical qualification, not automatically broken or production-approved. |
| References | 1,621 metadata records | 501 PackLib plus 1,120 Packmage; no definition or Create Project action. |

Counts are derived, not UI constants. catalogCounts() uses STUDIO_TEMPLATES,
ALL_PARAMETRIC_TEMPLATES, existing model-readiness assessments and the metadata
inventories. Prototype status applies to default size only. The editor's live
checks decide whether the resized/changed-board model may be cut.

## Find and choose

The primary and prototype tabs were merged at the user's request. The legacy
prototype API filter remains available and old page links normalize to แบบกล่อง.
Status tabs, text search and packaging categories replace the second sidebar.
Phone layouts expose all three scopes and a native category selector. Filters
appear in the URL and restore after reload. Old requests are aborted on a filter
change. The original /api/library/ready remains the primary list API with eight
records per page and infinite scroll/manual retry. Other scopes use
/api/library/catalog. Source datasets stay on the server. A next-page failure
keeps the loaded records and offers retry.

## Readiness and graphics

Generated cards show actual readiness, L/W/H and a preview computed from the
original panels, hinges, holes and caliper. The thumbnail does not repair a
structure or infer glue/lock contact. Open trays retain their floor; opaque
cartons show exterior stock and genuine window loops. The complete object fits
inside a bounded stage. Selected cards use reproducible, fingerprint-matched
WebP studio renders from the editor's real MeshPreview. Independent controls show
assembled/open/2D views. A stale or failed image falls back to computed geometry.
Changing image pose never changes the definition sent to the editor or exports.

Reference cards show source IDs, parameter counts and original thumbnails where
supplied. Missing geometry is explicit. PackLib details retain canonical ?item=
links. Six prepared Packmage studies open the existing engineering API; other
records need an uploaded source and cannot create a production project.

## Navigation and preservation

Main navigation is Library, Projects, Import. Specialist routes remain in the
tools menu and contextual footer. Quick View confirms size/material/3D before
creating an independent project. Returning to Library never alters an old project.
No canonical mm value, generator, fold algorithm, persistence or export format was
replaced. See DESIGN.md and docs/audits/workbench-redesign-2026-11-08.md.
