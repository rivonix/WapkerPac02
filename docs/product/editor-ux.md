# Editor UX

OpenPack Studio uses a task-led editor: a compact app bar, a 312 px control rail on the left, and a canvas that receives the remaining space. The default Split view keeps the 2D dieline and folded package synchronized; a bottom segmented control switches to focused 2D or 3D views. The split divider can be dragged, adjusted from the keyboard, or reset with a double-click.

The app bar contains Library, project identity, undo/redo, save state, the Advanced toggle, and one Export menu. Export groups production, presentation, and editable-source formats. Formats that are not implemented are explicitly disabled instead of acting like mock controls.

Simple mode exposes three project tasks—Size, Artwork, and Material. View switching stays on the canvas and Export stays in the app bar. Numeric edits preview the regenerated package while typing, commit as one undo action, and highlight the corresponding length, width, or height guide. Artwork can be selected and directly dragged, resized, or rotated on the dieline with panel-center and edge snapping.

The camera surface is limited to View presets and Fit. Fold controls live in one Fold / Animate popover. Engineering controls use human labels in Advanced mode; raw IDs and timing diagnostics are restricted to `/dev/geometry` and `/admin/legacy`.

All visual surfaces derive from the same OPD definition. Save state remains visible as Edited, Saving, Saved, Offline, or Save failed. `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`, and `Ctrl/Cmd+S` remain available in both modes.
