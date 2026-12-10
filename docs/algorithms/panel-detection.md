# Panel detection

The clean-room RSC template emits explicit polygons, so panel identity is confirmed rather than inferred. Imported geometry will require this pipeline:

1. Normalize units and merge endpoints within a centralized tolerance.
2. Split segments at intersections and form a half-edge planar graph.
3. Traverse bounded faces, reject degenerate or self-intersecting rings, and normalize winding.
4. Match crease edges shared by two faces to create hinge candidates.
5. Preserve ambiguous edges for user confirmation instead of inventing topology.

SVG normalization is implemented for line, polyline, polygon, path, and flattened basic curves. It preserves group/layer evidence, infers common manufacturing semantics, assigns confidence, and requests confirmation for ambiguity. DXF normalization is implemented for LINE, LWPOLYLINE, POLYLINE, and ARC entities.

The planar graph, bounded-face extraction, and automatic hinge inference stages are not yet implemented. The editor therefore exposes normalized import evidence without claiming that an imported file has become a validated packaging structure.
