# PackLib: 50-source conversion batch

Status: selected, not reconstructed; 2026-10-12.

The 501 current catalog rows were joined back to the extracted primary PicParam.db using their TreeNode IDs. All 501 directly linked generator documents have `.dll` extension and `Parametric component` document type. No directly linked DXF, SVG, CF2, DES or PDF was found in those rows. The catalog importer intentionally imports component records, not every document in the database.

Some sibling nodes reference PDF documents (for example SP 01 3D, Boite_Cloche_3D, FTB 01/02 3D and Patisserie_box_01_3D). These sibling files were not validated as scaled cutting vectors or hinge/assembly definitions. The DLL-only result does not prove that no useful vectors exist elsewhere in the original packages.

Fifty distinct source records were selected, prioritizing FEFCO 02xx/03xx/04xx families. The exact nodes, source paths, thumbnails, linked documents and sibling document inventory are in `packlib-50-conversion-targets.json`. Selection by family/name is implementation triage, not geometry recovery or manufacturing qualification.

## Required to promote a source

1. Recover or obtain exact cut/crease/score vectors, units and nominal dimensions; preserve analytic curves.
2. Identify panels and parent/child hinge graph; confirm fold directions and root panel.
3. Model tuck tongues, slots, glued seams and locking subpanels. Do not reuse a generic carton while retaining a different source code/name.
4. Define genuine parameter regeneration, dimensional restrictions and material allowances.
5. Test flat-sheet consistency, hinges, thickness, closure and representative sizes/poses; review native 3D and prototype exports.
6. Obtain physical assembly evidence before claiming ready-to-cut manufacturing quality.

## This turn

- No legacy DLL, installer or native application was executed.
- No fabricated/renamed template was added to Ready to Create.
- The existing 22 editable prototypes remain intact; this is not a completed set of 50 usable structures.
- Completion requires portable source dielines/assembly evidence or a user decision to accept newly designed clean-room adaptations instead of recovered original designs. Adaptations would still require physical sample testing.
- Existing Sites project lookup continues to return NOT_FOUND; publication was not attempted with a replacement identity.

Reproduce the source selection with `node --no-warnings scripts/plan-packlib-50.mjs <absolute-extracted-PicParam.db>`; it only reads SQLite and emits JSON.
