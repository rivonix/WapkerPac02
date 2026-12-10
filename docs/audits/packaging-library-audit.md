# Packaging library audit — iteration 3 (historical source audit)

Iteration 5 preserves the recovered counts below but no longer combines every row in one client-facing list. The current product separates 8 Ready-to-Create structures from 501 server-side PackLib References.

## Root cause of the empty-library experience

The previous UI was backed by a two-record constant rather than a catalog or seed pipeline. One record generated a usable Regular Slotted Carton; the second was a metadata-only Seal End record with no portable geometry. The library appeared as a technical modal and its preview tiles were CSS placeholders. There was no database query, static catalog import, category inventory, visual-thumbnails pipeline, or beginner path from selection to a configured project.

The failure was therefore a product/data integration gap, not an empty SQL query. Before this iteration the effective counts were:

- 2 catalog rows total.
- 1 project-capable parametric template.
- 1 legacy metadata placeholder.
- 0 PackLib catalog rows visible in the normal product.
- 0 source-derived legacy thumbnails.

## Source evidence

The primary static source is `PicParam.db` recovered from PackLib v8.0.11.0. All inspection and conversion are read-only; OpenPack never executes PackLib, PLMPackLib, or recovered DLLs.

| Source table or relation | Recovered count |
| --- | ---: |
| `TreeNode` | 1,957 |
| `Document` | 1,304 |
| `Component` | 501 |
| raw `ParamDefaultValue` rows | 17,872 |
| `Thumbnail` | 1,957 |
| `File` | 3,262 |
| component records selected for the catalog | 501 |
| selected records with reliable direct parameters | 105 |
| selected reliable parameter rows | 1,150 |

The importer follows these relations conservatively:

`TreeNode → Thumbnail → File`

`TreeNode → TreeNodeDocument → Document → DocumentType/File → Component → ParamDefaultValue`

Legacy thumbnail caches advertise JPEG in metadata but begin with BMP magic bytes. The importer inspects actual content and writes browser-ready WebP files instead of trusting the extension.

## Implemented fix

`scripts/import-packlib-catalog.py` reproducibly reads the SQLite source and writes:

- `packages/library/data/packlib-v8-catalog.json`
- 501 WebP files under `public/legacy-thumbnails/`

The importer made all 8 clean-room parametric templates and 501 PackLib metadata records discoverable. The current UI presents them as separate availability levels: `/library` contains only Ready-to-Create structures, while `/reference/packlib` searches PackLib evidence through a paginated server API. No recovered parameter row is treated as portable geometry.

Legacy category ancestry is mapped conservatively into useful browse facets such as Folding Carton, Corrugated, Mailer, Sleeve, and Display while the Imported / Legacy facet always returns all 501 source records.

## Current counts

| Capability | Count |
| --- | ---: |
| preserved source records across both availability levels | 509 |
| project-capable parametric templates | 8 |
| generated live 2D/3D starter previews | 8 |
| imported PackLib metadata records | 501 |
| recovered legacy thumbnails | 501 |
| legacy records with recovered parameters | 105 |
| reliable recovered parameter rows | 1,150 |
| converted PackLib 2D geometries | 0 |
| converted PackLib fold/3D structures | 0 |

## Remaining conversion boundary

PackLib component binaries may contain geometry-producing behavior, but the audited records do not expose a validated portable panel graph, cut/crease representation, or fold hierarchy. The safe next step is targeted clean-room reconstruction of high-value families, followed by the same structural validation used for the eight OpenPack templates. A name, DLL reference, thumbnail, or parameter list alone is never sufficient to enable Create Project.
