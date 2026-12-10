# Phase 00 — source analysis

## Completed

- SHA-256, size, magic bytes, filesystem metadata, and PE version metadata for all supplied files.
- Read-only export of primary MSI tables; embedded cabinet recovery and 3,476-entry inventory.
- Integrity, schema, relationship, taxonomy, material, and parameter analysis of both v8 databases.
- WiX Burn manifest and package chain reconstruction; embedded v8.0.17 MSI and database ZIP recovery.
- Correct identification of the `.cr` file as a valid v10.2.5 MSI; cabinet 2 and the 194 MB SQLite database recovered and checked.
- End-to-end relationship evidence for the Seal_End template.
- Cross-version record, file, component, and hash comparison.

## Deferred

- DES/DES3 binary geometry decoding.
- Static IL-level behavioral research of parametric component DLLs.
- Full extraction and per-file hashing of all three v10 cabinets.

Those items do not block the clean-room product and must not turn legacy binaries into runtime dependencies.
