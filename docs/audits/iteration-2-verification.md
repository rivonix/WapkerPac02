# Iteration 2 browser verification

Verified against the running application after the implementation pass.

| Area | Evidence | Result |
| --- | --- | --- |
| Template creation | Library creates the RSC at 400 × 300 × 250 mm with 13 panels and 12 hinge controls | Passed |
| Parametric regeneration | Committing length 500 mm changed the flat sheet to 1635 × 550 mm and changed canonical 2D and 3D body geometry | Passed |
| Folding | Flat produced identity panel transforms; 100% produced recursive body/flap rotations and translations | Passed |
| Shared selection | Selecting Body 2 in 2D selected the same canonical panel in 3D, and the reverse path worked for Body 3 | Passed |
| Hinge correction | Reversing `hinge:body:2` changed its world transform; undo restored the exact prior matrix | Passed |
| Artwork | Uploaded artwork used one stable artwork ID in 2D and inside `panel:body:1` in folded 3D | Passed |
| Persistence | Autosave followed by reload restored 500 × 300 × 250 mm, full fold, artwork, view state, and OPD 1.1 | Passed |
| Export | OPD and SVG serializers have unit coverage; PNG export produced a 2048 px folded mockup and surfaced a success notice | Passed |
| SVG import | Fixture produced 15 normalized segments: four CUT and eleven CREASE segments across two source groups with 96% semantic confidence | Passed |
| Developer views | Geometry view exposed nine toggles plus 13 panels/12 hinges; legacy view exposed verified Seal_End metadata and clean-room boundary | Passed |
| Persistence API | Project GET returned OPD 1.1, 13 panels, 12 hinges, fold 1, and one artwork object; artwork GET returned its validated media type with `nosniff` | Passed |

## Interpretation

The RSC geometry, hinge graph, folding transforms, artwork mapping, and persistence are functional and share one canonical project model. The imported SVG/DXF work is a normalization and semantic-classification foundation only; general face extraction and automatic hinge inference are deliberately not claimed.
