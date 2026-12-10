# Source inventory

All analysis was static. Times below are filesystem metadata and are not treated as authoritative build dates.

| Supplied file | Bytes | SHA-256 | Real format | Verified product metadata | Extraction |
|---|---:|---|---|---|---|
| `packlib800setup.msi` | 110,738,944 | `40FD1933AD8B1124EE79920B71159FED1647DB366C45D374D2314D678AAEFAF4` | OLE/CFB Windows Installer database (`D0 CF 11 E0…`) | `Picador_PackLib_v8`, MSI `ProductVersion=8.0.11.0`, treeDiM | Complete table export; embedded `Data1.cab` (106,485,165 bytes, SHA-256 `891D…E06F`) expanded to 3,476 cabinet entries / 3,475 materialized files |
| `SetupPLMPackLib_8.0.17.0.exe` | 23,639,448 | `1E910D1806D461962620EF9DEC1DC1DF82155A570C9BF9825223DCBCD150087E` | PE32 WiX Burn bootstrapper (`MZ`) | Outer file/bundle registration `8.0.14.0`; embedded MSI `PLMPackLib` `8.0.17.0` | UX container and attached cabinet recovered; embedded MSI size 24,784,896, SHA-256 `0F8950…82A4`; MSI cabinet and database ZIP expanded |
| `Unconfirmed 790409.cr` | 193,216,512 | `E7B9A0BD25C098D51A37D81661FB4D7AA751350A93477E2B8F040B19F4DB20DF` | Valid OLE/CFB Windows Installer database, not a Chromium partial-download container | `PLMPack PackLib`, MSI `ProductVersion=10.2.5.0`, treeDiM | Read-only MSI opened successfully; 43 standard tables, 5,825 File rows, three embedded cabinets; cabinet 2 and intact SQLite library recovered |

Filesystem timestamps: primary MSI modified `2017-01-26T14:22:19Z`; secondary EXE modified `2017-01-25T18:44:12Z`; unconfirmed file modified `2026-08-26T15:55:51Z`. These timestamps may reflect copying or downloading.

## Primary MSI payload

The MSI has 54 application tables, 2 features (`PackLIB` and child `DataBASE`), one embedded cabinet, and 3,476 File rows totaling 319,798,690 declared bytes. Dominant extensions are BMP 1,198; PNG 709; DLL 648; PDF 547; DES 240; JPG 74; DES3 15.

Verified resources include `PicParam.db`, `PicParamEmpty.db`, `PLMPackLib.exe`, Pic Factory/DAL/Generator assemblies, `DesLib4NET.dll`, `Dxflib4NET.dll`, `netDxf.dll`, `treeDiM.DiecutLib.dll`, `Sharp3D.Math.dll`, `CardboardFormats.xml`, `ExporterSettings.xml`, PDF assets, DES/DES3 assets, and Picador3D exporters.

## Source statuses

- Primary MSI: `supported` for MSI/CAB/SQLite/XML/asset inventory; `metadata-only` for legacy DLL and DES execution semantics.
- Secondary EXE: `supported` for Burn manifest, package chain, embedded MSI/CAB/ZIP/SQLite.
- Unconfirmed file: `supported`; extension is misleading, but container and recovered database pass structural checks.
