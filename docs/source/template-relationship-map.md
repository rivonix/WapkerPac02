# Verified template relationship map

## Example: Seal_End

This is a real relationship recovered from the primary v8 database and MSI File table.

```text
TreeNode path
Root (61)
└─ Plugin Components (18836)
   └─ Folding_Carton (18873)
      └─ Seal_End (18902)
           ├─ Thumbnail 18902
           │    └─ File 31680 → 65fc80db-9623-4df1-8bb3-0c1c34cdb3e1.bmp
           └─ TreeNodeDocument
                └─ Document 12747 “Seal_End” (Parametric component)
                     ├─ File 31679 → b6110bb1-1a01-4789-9383-b0cd4e1915f3.dll
                     └─ Component 5458
                          └─ 29 ParamDefaultValue rows
```

Component GUID is `af7fb901-90de-4034-9a27-c21d51f826d2`. The component DLL is present in the cabinet, 33,280 bytes, file version 3.0.0.0. The thumbnail file is present, 1,022 bytes; the Thumbnail row also contains a 90,054-byte JPEG cache and declares 150×150 `image/Jpeg`.

Verified defaults include `A=100`, `A1=60`, `A2=60`, `B=60`, `B1=B2=B3=50`, `ep1=0.5`, `th1=0.5`, `g=15`, `h=100`, `r=1`, and control-like values `v=2`, `v1=2`, `x/x2/x3/x4=0`, `z/z1=0`.

No DES, DES3, DXF, CFF2, or PDF document is linked to this node. The parametric DLL is therefore the only recovered geometry-producing asset, and it was not loaded or executed. Status: relationship `supported`; geometry `requires-adapter` / `metadata-only`.

This example demonstrates that the simple conceptual chain “one template → all file formats” is not universal in PackLib. Some nodes point to a parametric DLL plus thumbnail and parameters; other nodes are static DES/DES3/PDF documents.
