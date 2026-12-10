# Current application audit

Audit date: 2026-08-27. The local repository and `http://localhost:3000/` were used as the source of truth. The legacy installers were not executed.

## Summary

The first build already contains a deterministic RSC coordinate generator, canonical OPD records, SVG rendering/export, D1 project storage, R2 artwork storage, and a coherent editor shell. The critical gap is the folding chain: the visible 3D carton is a separately authored six-face CSS box and does not render the 13 canonical panels or apply the 11 canonical hinges. Several drawing and library controls are also presentational only.

| Feature | Route | UI exists? | Real logic? | Persistence? | Geometry integration? | 3D integration? | Status | Required fix |
|---|---|---:|---:|---:|---:|---:|---|---|
| Dashboard | `/` | No distinct dashboard | No | N/A | No | No | NOT IMPLEMENTED | Keep editor-first; add only if project navigation warrants it. |
| Packaging Library | `/` inspector strip | Partial | One real RSC record; second disabled placeholder | No | RSC only | RSC preview only | PARTIAL | Use searchable, data-driven RSC and legacy records. |
| New Project | `/` | No explicit flow | State initializes from defaults | Single fixed project | Yes | Partial | PARTIAL | Add a real create/reset action from the library. |
| Editor | `/` | Yes | Mixed | Yes | Yes | Partial | PARTIAL | Replace disconnected 3D and inert tools. |
| 2D View | `/` | Yes | Canonical SVG panels/cut/crease geometry | Via OPD | Yes | N/A | WORKING | Add pan, zoom, fit, cursor, guide and segment selection. |
| 3D View | `/` | Yes | Six hardcoded faces | Fold/view state not saved | Uses L/W/H only as CSS ratios | No hinge graph | MOCKED | Render canonical panels with recursive hinge matrices. |
| Split View | `/` | Yes | 2D and 3D shown together | No divider preference | 2D only | Partial | PARTIAL | Add resizable persisted divider and shared selection. |
| Parameter Panel | `/` | Yes | Re-generates actual coordinates | Saved manually | Yes | CSS size ratios only | PARTIAL | Connect regenerated panels to real 3D and autosave. |
| Layers | `/` | Legend only | No layer visibility model | No | Render groups only | No | NOT IMPLEMENTED | Add real cut/crease/panel/artwork visibility switches. |
| Structure Tree | `/` | Selected summary only | Canonical panels exist | Definition saved | Yes | No shared 3D selection | PARTIAL | Add panel/hinge tree and one canonical selection state. |
| Material Controls | `/` | Summary only | Fixed kraft material | Saved in OPD | Thickness affects metadata only | Color only | STATIC | Separate structural board properties from render appearance. |
| Artwork | `/` | Yes | Upload and one transform record | R2 bytes; OPD placement | Image is positioned in 2D | Front-face CSS background only | PARTIAL | Anchor artwork in panel-local coordinates and render inside transformed panel. |
| Import | N/A | No | No | No | No | No | NOT IMPLEMENTED | Add safe SVG parser and canonical normalization foundation. |
| Export | `/` | SVG and JSON | Current generated segments are serialized | N/A | Yes | No PNG | PARTIAL | Make exporter reusable/testable; add all semantic groups and mockup export later. |
| Save | `/` | Yes | PUTs canonical definition to D1 | Yes | Yes | Fold/view state omitted | PARTIAL | Persist canonical fold, material, artwork and relevant view state. |
| Project Reload | `/` | Yes | Loads one fixed project | Yes | Yes | Fold/view state omitted | PARTIAL | Normalize older OPD and restore complete domain state. |
| Undo / Redo | `/` | Yes | Parameters only | No | Parameters | No | PARTIAL | Store domain commands/snapshots for parameters, folds and artwork. |
| Validation | `/` | Yes | Parameter warnings only | N/A | Does not inspect geometry graph | No | PARTIAL | Add structural geometry/panel/hinge validator with actionable issue IDs. |
| Geometry debugger | `/` `#` | ID labels only | Toggles panel IDs | Device state only | Partial | No | PARTIAL | Add `/dev/geometry` and detailed geometry toggles. |
| Legacy inspector | `/dev/legacy` | No | Forensic docs exist | N/A | Metadata only | No | NOT IMPLEMENTED | Expose the verified Seal_End relationship as metadata-only. |

## Browser observations

- The root route returned HTTP 200; `/library`, `/projects/new`, `/dev/geometry`, and `/dev/legacy` returned 404.
- Changing Length from 240 mm to 400 mm changed the dieline view box and flat-sheet width from 828 mm to 1148 mm, confirming coordinate regeneration rather than CSS-only scaling.
- The rendered dieline contained 13 panel polygons, 22 cut segments, and 12 crease segments.
- The 3D DOM contained six authored `.box-face` elements and zero elements linked with hinge IDs.
- Choosing the Line tool left Select active and produced no domain change.
- The debug button exposed all 13 panel IDs.
- Artwork upload stored a real R2 object and appeared once in 2D, but 3D used it only as the front face's CSS background.
- Saving Length 400 and reloading restored Length 400 from D1.

Baseline screenshot: [`screenshots/baseline-editor.png`](screenshots/baseline-editor.png).
