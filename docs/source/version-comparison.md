# Version comparison

| Layer | Primary MSI | Secondary EXE/MSI | Unconfirmed file |
|---|---|---|---|
| Container | MSI | WiX Burn PE → embedded MSI | MSI despite `.cr` extension |
| Product version | 8.0.11.0 | outer 8.0.14.0; embedded MSI 8.0.17.0 | 10.2.5.0 |
| File rows | 3,476 | 130 MSI files + 391 database-ZIP items | 5,825 |
| Main DB bytes | 175,415,296 | 19,144,704 | 194,306,048 |
| Components | 501 | 132 | 592 |
| Param defaults | 17,872 | 1,024 | 41,381 |
| DES / DES3 assets | 240 / 15 | 4 / 1 | 279 / 16 |
| Document types | 9 | 9 | 11 (adds CFF2 and DXF) |

The database table set remains stable across the inspected datasets; v10 expands records and document taxonomy instead of replacing the relational model.

Representative binary changes from primary v8.0.11 to embedded v8.0.17:

| Component | v8.0.11 bytes/version | v8.0.17 bytes/version |
|---|---|---|
| `PLMPackLib.exe` | 825,040 / 8.0.11.0 | 840,912 / 8.0.17.0 |
| `Pic.Factory2D.dll` | 97,792 / 8.0.11.0 | 100,864 / 8.0.17.0 |
| `Pic.DAL.dll` | 116,224 / 8.0.11.0 | 117,248 / 8.0.17.0 |
| `DesLib4NET.dll` | 19,968 / 8.0.11.0 | 20,480 / 8.0.17.0 |
| `Pic3DExporter.exe` | 102,912 / 8.0.8.0 | 119,808 / 8.0.26.0 |

Verified byte-identical assets between the two v8 packages include `PicParamEmpty.db`, `CardboardFormats.xml`, `ExporterSettings.xml`, `netDxf.dll`, and `treeDiM.DiecutLib.dll` (SHA-256 equality, not merely matching size).

The v10 MSI reports product 10.2.5.0 while its core managed application files report 10.1.1.0. This is another verified package/component version distinction and should be retained in provenance.
