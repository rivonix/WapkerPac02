# Tuck insertion upgrade — 2026-10-12

Straight/reverse tuck cartons now use an independent lid and tongue, with a real crease shared by both polygons. Reverse tuck places its bottom lid on body 3. Dust flaps have receiving-edge relief, and tongues have shoulders. Top closures on Auto-lock, Snap-lock, B4022 and F2060 inherit these changes; the lock-bottom mechanisms remain unfinished.

The staged rigid motion pre-bends each tongue to 125 degrees before its lid closes, then settles to 90 degrees as the lid reaches 90 degrees. This avoids sweeping the tongue through the opposite wall. The motion is stored on the hinge in OPD, rendered by the common fold evaluator, and validated against the parent lid. Invalid advanced edits are reported and do not crash the preview. This is a kinematic approximation, not a compliant-paper or locking-force simulation.

Software verification: 147 unit tests passed; three browser tests passed, including all 22 preview routes, size edits, rotation, perspective switching, foil appearance, fold playback and guide download. Six affected families were checked at four sizes and 101 poses. The 198-case size audit now has 20 failing cases, exposed in the existing readiness report; all 22 defaults pass the sampled geometry checks. Type checking and production build passed. A large client chunk warning remains.

The preview adds a 32-degree perspective camera, orthographic toggle, procedural paper relief and silver/gold appearance presets. Camera rotation no longer refits model scale on each drag angle. Foil presets describe appearance, not tooling separations. The UI and prototype exports provide an assembly companion with dimensions, thickness and actual hinge stages.

Prototype SVG/DXF and assembly records are in `outputs/tuck-prototypes-2026-10-12/`. Their dimensions are nominal crease references. Physical cutting, scoring, adhesive and fit trials remain necessary; these files have not been physically validated.

Outstanding work: recover/obtain dimensioned Auto-lock and Snap-lock vectors plus glue/engagement instructions, model their real articulated subpanels and constraints, and physically verify them. Curved creases remain rejected by the rigid solver pending a separate deformable model; flexible packaging remains a separate future system. No legacy DLL or installer was executed. Sites publication remains blocked by project NOT_FOUND; this update is available on localhost.

The rendering direction was compared with the public iC3D feature list (https://ic3dsoftware.com/features-and-modules/), which lists dieline editing/folding, materials, studio lighting and camera controls. Implementation and procedural assets here are native OpenPack code.
