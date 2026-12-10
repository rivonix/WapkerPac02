# Mock and partial functionality inventory

Audit date: 2026-08-27.

## Must replace in this iteration

1. **Hardcoded 3D carton** — six CSS faces are independent of `definition.panels` and `definition.hinges`. Parameter changes only alter presentation ratios.
2. **Cosmetic fold slider** — a single CSS angle affects the top face/front tilt; canonical hinge axes, parents, directions, sequence, and thickness are unused.
3. **Cosmetic fold reversal** — the button reverses one CSS variable instead of editing a selected canonical hinge.
4. **Artwork front-face shortcut** — the uploaded image is a CSS background on `.box-face.front`; `panelId` is not used to place it on a transformed canonical panel.
5. **Drawing tools** — Pan, Line, Arc, Panel, Measure, and Annotation buttons have no handlers or domain commands.
6. **Template library shell** — the RSC chip has no create/open action and the Tuck End row is a disabled placeholder.
7. **Validation claim** — “Closed cut boundary” is displayed without a geometry topology validator.
8. **Structure summary** — the selected panel is not reflected in the hardcoded 3D renderer.

## Real but incomplete

- Parameter edits regenerate canonical coordinates, panels, hinges, 2D SVG, and exports.
- D1 save/reload is real but stores a single demonstration project and omits fold/view state.
- Undo/redo changes parameters but not artwork or fold edits.
- R2 upload and media-signature checks are real for PNG/JPEG/WebP; SVG artwork is unsupported.
- SVG export uses current cut and crease coordinates but lacks score/safe content and testable serialization boundaries.
- 2D panel click state exists, but overlaid manufacturing lines can intercept pointer selection.

## Product rule

Unimplemented tools must be either connected to a domain operation or visibly disabled and labeled as unavailable. No control may imply an engineering consequence that it does not perform.
