# iC3D 10.1.1 — static research, 2026-10-12

## Evidence and boundaries

No installer, patch, DLL, AIP plugin, SWF or embedded Python code was run. Serial.txt was not read. No vendor models, textures, code or activation material was imported into OpenPack. The web application and existing user projects were not changed during this investigation.

The supplied installer reports Creative Edge Software / iC3D Suite 10.1.1 in Windows version resources; Authenticode reports NotSigned. Neither identity resources nor this signature result establish authenticity or malware status. 7-Zip cannot inventory the full installer. PE/overlay inspection found a BitRock marker and 542 plausible ZIP local headers, mostly bundled pip packages plus legacy Adobe CSXS manifests/SWF extensions. Those legacy manifests alone do not establish compatibility of the separate 2023–2024 AIP files.

The plugin RAR contains two compiled AIP files and a language pointer. The patch RAR contains replacement EXE/DLL files and Serial.txt, not a separately listed dieline/model database. No patching, activation bypass or native runtime integration was attempted.

## Referenced existing library

The language pointer refers to `C:/ProgramData/Creative Edge Software/iC3D`. That existing folder contains:

| Category | Files | Formats |
| --- | ---: | --- |
| Templates | 81 | 33 TPM + 48 VAR |
| Models | 48 | MDL |
| Materials | 170 | MAT |
| Substrates | 21 | 17 SUB + 4 SSS |
| Camera presets | 52 | ICP |
| Shapes | 45 | SHP |
| Environment maps | 11 | ENV |

These are file counts, not counts of validated ready-to-cut cartons. Templates span bags, shrink film, modelling, groups and containers. Carton has three principal TPM files (horizontal shipper, vertical shipper, generic carton fold-up) and six variants. This folder's version/provenance and redistribution permissions are not established by the attached installer or ownership of the computer.

Sample TPM/MDL/SUB files have `!PEL` binary containers. Standard bounded zlib decompression produces structured binary data, not direct JSON/XML formulas. Merely unpacking bytes does not recover correct millimeter dielines, hinge graphs, templates or deformation algorithms. No engine decompilation or asset conversion was performed.

## Upgrade recommendations for OpenPack

1. Correct the real carton assemblies first: split score-bearing lock flaps into subpanels, define tuck tongues/slots and glue constraints, author assembly sequence, and validate physical samples. Current 22-shape audit has 29 failing combinations out of 198 cases; more attractive rendering cannot resolve them.
2. Request/export user-created dielines (DXF, SVG/AI/PDF as appropriate) and models (OBJ/DAE/STL) from an authorized iC3D workflow. Keep the flat vector, dimensions, material thickness, assembly guide and artwork with each design. A static mesh is not a parametric cutting template; triangulation does not recover editable dimensions or folding constraints. Confirm units and a scale gauge on each interchange.
3. Reimplement studio presentation using OpenPack's existing Three.js renderer: paper/foil/clearcoat material masks, independently owned textures/environment lighting, perspective/technical cameras, consistent turntables and multi-angle export. Do not describe WebGL PBR as iC3D's ray-tracing engine or promise identical output.
4. Separate deformable curved-fold/film work from rigid carton folding. Preserve analytic flat curves, use explicit shell/deformation approximations for preview, and retain production warnings until physical validation exists.
5. Treat Illustrator/iC3D synchronization as a future supported export/import bridge, not execution of a Windows AIP/DLL in a browser. Native installation or testing would need a separate, explicit isolated-environment request and trusted installer; it is not authorized by this research step.

## Primary public references

- [iC3D features and modules](https://ic3dsoftware.com/features-and-modules/) — dieline/3D interchange, substrates/materials, lighting, carton editing, animation and ray tracing. Current marketing capabilities are not a tested capability inventory for the attached 10.1.1 binary.
- [Basic carton template workflow](https://ic3dsoftware.com/2016/11/29/tutorial-basic-carton-fold-template-creation/) — assign cuts/folds and angles from DXF profiles, then apply materials/artwork.
- [Curved folding](https://ic3dsoftware.com/2018/09/27/curved-folding/) — separate curved-fold/face functionality.

Machine-readable hashes/container evidence are saved in the task's `outputs/ic3d-static-audit/inventory.json`. The installed assets remain at their original location; none has been redistributed or used as an application dependency.
