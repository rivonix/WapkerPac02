# Legacy parameter dictionary

Names are scoped to individual components. No global meaning is assumed.

| Name(s) | Evidence | Interpretation | Confidence |
|---|---|---|---|
| `L`, `L1`, `L2`, `L3` | Hundreds of positive values, generally packaging-scale | Length-like dimensions within many templates | probable |
| `B`, `B1`…`B4` | Hundreds of positive values, generally packaging-scale | Breadth/width-like dimensions | probable |
| `H`, `H1`…`H4` | Hundreds of positive values, generally packaging-scale | Height-like dimensions | probable |
| `R`, `R1`, `R2`, `Rc` | Small positive values; `Rc` often 10 | Radius-like values in some templates | probable |
| `ep1` | Most frequent name; 0–6, default 0.5 in Seal_End; “épaisseur” is a plausible French abbreviation | Thickness or compensation value | probable, not confirmed |
| `th1` | Most frequent alongside `ep1`; 0.5–1.0 in most records | Thickness-related or template switch | probable, not confirmed |
| `G` / `g` | Values commonly 10–35; Seal_End `g=15` | Gap, glue, or allowance depending on template | unknown |
| `dbw`, `mth`, `mtl` | Repeated fixed/small numeric values in a limited template group | Internal generator controls | unknown |
| `v`, `v1`, `v2`, `x*`, `z*`, `t*` | Small integers, booleans, offsets, and some negative values | Mixed switches/offsets; template-specific | unknown |

Frequency alone is not semantic proof. The primary DB contains 17,872 default rows; v10 contains 41,381. Mean and range comparisons show broader v10 coverage, but the same name can carry different roles in different components. A future importer must retain `sourceName`, component ID, and raw value even when a semantic mapping is unavailable.
