# Folding engine

OPD hinges identify a crease segment, parent panel, child panel, local axis, target angle, mountain/valley direction, sequence, and thickness offset. The RSC graph has three body hinges, eight flap hinges, and one glue hinge. `foldProgress` interpolates from 0° to the signed hinge target. Staged mode additionally gates progress by hinge sequence. Reversing or rotating a hinge is a domain edit and never mutates the 2D geometry.

`evaluateFold` walks outward from the serialized root panel. For each parent/child relationship it composes the parent world matrix with a rotation about the hinge axis, then applies the result recursively to the child subtree. At progress zero all matrices are identity and the net is flat. At progress one every hinge reaches its target. The output is a map of real 4×4 matrices and evaluated angles that can feed any renderer or exporter.

The current 3D view uses CSS `preserve-3d`, but every face comes from the canonical panel polygon and its evaluated matrix. Orbit, pan, zoom, standard views, fit/reset, selection, and artwork all operate on this result. Collision detection and thickness-aware solid generation are intentionally out of scope for this milestone.
