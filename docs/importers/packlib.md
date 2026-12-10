# PackLib importer

The investigation pipeline is identify → extract → inventory → parse → relate → normalize → preserve. It is static and read-only.

Implemented research methods include magic-byte checks, SHA-256, PE version metadata, MSI table export through the Windows Installer read-only API, embedded-cabinet extraction, archive listing, SQLite immutable/read-only queries, schema inspection, row counts, and GUID-to-asset correlation.

Supported today: MSI/CFB identification, MSI tables, CAB inventory, ZIP inventory, SQLite schema/data, XML, hashes, PE metadata, and preservation metadata. Metadata-only: legacy parametric DLLs, DES/DES3 geometry, and folding behavior. The production app does not import these binaries and has no PackLib runtime dependency.
