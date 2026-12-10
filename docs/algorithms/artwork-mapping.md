# Artwork mapping

Each OPD artwork item stores a stable ID, panel ID, object key or preview URL, source name and media type, panel-local translation, width, height, scale, rotation, opacity, lock state, and visibility. Both renderers read the same placement. The 2D view clips it to the panel polygon; the 3D view nests it inside the corresponding transformed panel, so it follows the fold automatically.

Uploads accept PNG, JPEG, WebP, and SVG up to 10 MB. Raster files are verified by signature before R2 storage. SVG is accepted only if static inspection rejects scripts, event handlers, foreign objects, JavaScript URLs, and external references. Responses use `X-Content-Type-Options: nosniff`, and SVG adds a restrictive content security policy.

Move, scale, rotate, opacity, duplicate, lock, hide, and delete operations are domain transactions and therefore participate in undo/redo and autosave. Current mapping is intentionally panel-local; automatic multi-panel splitting is future work.
