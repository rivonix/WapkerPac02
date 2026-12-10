# Physical creases and continuous material — increment 7

OPD 1.1 gains two optional, normalization-checked fields. Existing definitions
without them retain their serialized structural fingerprint. Neither field
changes recursive transform evaluation or makes the transform graph cyclic.

`Hinge.additionalSegmentIds` associates disjoint straight source crease pieces
with the primary hinge, on the same infinite axis and the same two surfaces.
The importer requires both source contours to own each piece. Validation rejects
cut/curved/missing/off-axis/off-boundary/duplicate associations. No connecting
segment is synthesized through a cut gap. C013 uses this for 20 and 21, not 22.

`OpenPackDefinition.creaseConnections` records `{segmentId,panelIds:[a,b]}` for
a real straight source crease owned by two distinct surfaces but not used as a
transform-tree parent edge. This expresses continuous material closing a loop,
not glue, a latch or an independent extra parent. H011 has six such constraints.
Validation requires both panel boundaries to contain the actual crease and a
unique physical association. Invalid entries fail closed.

For segment endpoints p0,p1 and canonical panel transforms Ta,Tb, the continuity
residual is `max(distance(Ta(p0),Tb(p0)), distance(Ta(p1),Tb(p1)))`.
It uses midplanes without display offsets, snapping or deformation. The fold
inspector samples the same poses as crossing checks and retains the worst gap
per segment if greater than 0.01 working mm. This numerical continuity check is
not a factory fit tolerance; H011/C013 source native scale is still unverified.

Association now covers every original H011/C013 crease, but H011's authored
independent tracks violate these loops. A constrained/deformable assembly model
and verified assembly/contact evidence are required; this diagnostic does not
solve the loop or change source angles. Existing crossing checks remain active.
Unknown shell mapping also prevents a motionless or crossing-free source study
from passing the prototype cutter gate. Physical certification is separate.

Regression tests preserve original production paths and 101 signed transform
poses, cover normalized round-trips/fingerprints and malformed associations,
and verify that real crossings/gaps and unknown contacts are not hidden.
