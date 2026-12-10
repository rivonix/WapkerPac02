# Legacy source analysis

## Executive finding

All three sources are structurally useful. The primary package is PackLib v8.0.11.0, the EXE is an outer v8.0.14.0 WiX bundle carrying a v8.0.17.0 MSI, and the `.cr` file is a complete, readable PackLib v10.2.5.0 MSI. No supplied binary was executed.

## Primary MSI

`packlib800setup.msi` is an InstallShield-authored Windows Installer database. Its one media row points to embedded `#Data1.cab` through File sequence 3476. The two features are `PackLIB` and `DataBASE`; module signatures include the main v8.0.11 merge module, Pic3DExporter v8.0.8, and StackBuilder GUI extension v2.0.25.

The extracted `PicParam.db` is valid SQLite (`integrity_check=ok`), 175,415,296 bytes, SHA-256 `35F314920841AA115ADE594420615446F8103A949DDF5382CEA0BBDED15A86FC`. It contains 16 application tables. Important row counts: TreeNode 1,957; Thumbnail 1,957; Document 1,304; TreeNodeDocument 1,304; Component 501; File 3,262; ParamDefaultValue 17,872; MajorationSet 159; Majoration 1,081.

`PicParamEmpty.db` is also valid SQLite, 143,360 bytes, SHA-256 `EED3D41E7A9DE36322E53BC70527252319E32268F19372152E059FD362438C85`. It is the empty-schema seed, not the library dataset.

The verified database graph is:

```text
TreeNode → Thumbnail → File
   │
   └→ TreeNodeDocument → Document → DocumentType
                              │
                              ├→ File
                              └→ Component → ParamDefaultValue
                                      └→ MajorationSet → Majoration
```

Foreign keys are explicit in SQLite metadata. Legacy spelling `ComponentDependancy` is verified.

## Secondary EXE and package chain

The real format is a PE WiX Burn bundle. The Burn manifest records bundle registration `8.0.14.0`, install folder `ProgramFiles\treeDiM\PLMPack\PLMPackLib`, and launch target `Bin32\PLMPackLib.exe`.

The chain contains:

1. External Microsoft .NET Framework 4 Full installer, 50,449,456 bytes, downloaded only when detection fails.
2. Embedded `PLMPackLibMSI.msi`, 24,784,896 bytes, ProductCode `{E693A687-E667-4D73-A46B-CA3E4152DB17}`, UpgradeCode `{85B2DB64-71DA-437B-BD2F-6A1511265E15}`, ProductVersion `8.0.17.0`.

That MSI has 130 files in `#media1.cab`. Its `PackLib_DB_Install.zip` contains 391 items: 157 BMP, 132 DLL, 33 PDF, 33 PNG, 30 JPG, 4 DES, 1 DES3, and `PicParam.db`. The database is 19,144,704 bytes, SHA-256 `ED9812FFB5D19E043741D261AFCD838F7AA03423A0531A3E0BDEB9FBF5788E90`, with `integrity_check=ok`. It is a smaller curated dataset (132 components and 1,024 default parameter rows), not a replacement for the large primary library.

## Version 10.2.5 MSI

The misleadingly named `.cr` file opens cleanly through the Windows Installer database API. It declares 5,825 files totaling 500,889,733 uncompressed bytes across `#cab1.cab`, `#cab2.cab`, and `#cab3.cab`. Dominant extensions are DLL 2,471; BMP 1,460; PNG 842; PDF 602; DES 279; JPG 111; DES3 16.

Its `PicParam.db` was recovered from cabinet 2. The database is 194,306,048 bytes, SHA-256 `995B51EFE2E8CBADB2454CE695CBB3E471D86351C781A893FAE6FE3A3B68863A`, and passes `integrity_check`. Counts rise to TreeNode 2,198; Document 1,483; Component 592; File 3,870; ParamDefaultValue 41,381. Document types add CFF2 and Autodesk DXF.

## Limits

Parametric component geometry is stored in per-template DLLs. Static evidence relates templates, parameters, thumbnails, and binary assets, but does not reveal the proprietary geometry-generation behavior. DES/DES3 decoding and general fold reconstruction remain `metadata-only`. No relationship or geometry has been fabricated; the application proceeds with clean-room templates.
