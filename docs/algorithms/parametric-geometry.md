# Parametric geometry

The RSC generator receives `{length, width, height, boardThickness, glueFlap}` in millimeters. Defaults are `400 × 300 × 250 mm`, `3 mm` board, and a `35 mm` glue flap. It derives four body widths `[L, W, L, W]`, top and bottom flap depths of `W/2`, and a glue panel. A parameter edit regenerates points, semantic segments, panels, hinges, bounds, 2D, 3D, validation, and exports; it never scales a stored SVG.

The generator emits 13 panels and 12 explicit parent/child hinges: three body-to-body hinges, eight body-to-flap hinges, and one body-to-glue hinge. Central invariants tested across four size classes are finite coordinates, positive parameters, valid panel rings, unique IDs, no zero-length segments, flat width `glueFlap + 2(L + W)`, and flat height `H + W`.

The structural validator reports non-finite coordinates, zero-length or duplicate segments, invalid or self-intersecting panel polygons, invalid hinge references, missing fold direction, and orphan crease segments. Generation and validation are kept separate so imported geometry can use the same diagnostics.

The current generator is imperative, deterministic, and clean-room authored. A future constraint evaluator should parse a limited expression grammar, build a dependency graph, topologically evaluate it, and reject cycles. JavaScript `eval` is prohibited.
