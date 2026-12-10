# REA findings — first live research checkpoint

Date: 2026-10-19 (Asia/Bangkok). This is a bounded setup/source-audit/public-page
investigation, not completion of the whole REA master prompt. WapkerPac remains
on local `main`, base `83fb231c09dda6e844959113adbc5c9240719452`, with the previous
uncommitted artwork/readiness changes preserved. No commit/push/merge/deploy.

## Identity and setup receipt

| Source | Observed identity | Meaning |
| --- | --- | --- |
| Supplied rea-main.zip | SHA256 `6970EA4DCFB2913165EF362339B947739217B3BB566888DD8E956C5D5932D97A`; package 6.7.0; skill 42 | Safely extracted source reference, not a running installation. |
| Official GitHub main | First checked `9aca543f46085f502dbc5445002e129e5d2974e9`; rechecked after the user's update approval at `69aa5465cd77c5cf9ff435e7a5a322d90c1db12c` (commit time 2026-10-19T10:21:16Z); package still 6.7.0 | Moving source branch, not proof of npm contents. [Pinned source snapshot](https://github.com/morluto/rea/tree/69aa5465cd77c5cf9ff435e7a5a322d90c1db12c). |
| npm published release | `rea-agents@6.7.0`, registry latest when checked; integrity `sha512-yhIx2ioJYYT1C/tONfYeitC6LhnKmCh+ZwRUOgYuhSc733lGhkkt73zhug9WmLgxoMdKuqIYGCoBfD4fXkOhFw==` | Registry-declared package identity, not a claim that every current main commit is released. No source-main build was substituted. |
| Actual CLI / self-test server | 6.7.0, SDK 2.3.1; protocol 2025-11-25; 207 tools / 6 prompts; catalog digest `96d8f6e6ea1b1ba13557216624a3461c738729d53c79b4b0100d1f3a3a32441c` | Production stdio startup/inventory/target-free binary_session passed in a separate CLI process. |
| Actual installed skill | v42, tool_count 207; SHA256 `FBCD39D6ABE803CF7AA49C1880815BC8E22BA2AF87A23681944F687BB7629EB1` | Main agent read the installed skill completely. Required recovery/runtime/evidence/JavaScript reference texts match the previously read ZIP references after line-ending normalization. |
| Active Codex chat | REA tools absent from the exposed inventory at this checkpoint | Setup is not a hot reconnection. Verify actual tool inventory/server identity after reconnect, not by reinstalling. |

Node 24.13.0 satisfies the release's engine range. Acquisition used the pinned
public launcher through npm, an isolated workspace cache, ignored install
scripts and omitted optional dependencies. No global Node/npm change, Hopper,
Ghidra, IDA, Frida target instrumentation or legacy target execution occurred.
Static JavaScript inspection needs no native disassembler.

After a scoped doctor and dry-run, the human explicitly approved the displayed
Codex-only registration, backup and matching skill installation, and asked for
the official REA update. Setup applied that scope successfully:

- Config: `C:/Users/spind/.codex/config.toml`.
- Backup: `C:/Users/spind/.codex/config.toml.rea.backup`.
- Skill: `C:/Users/spind/.agents/skills/reverse-engineer-anything`.
- Runner: `cmd.exe /d /c npx -y rea-agents@6.7.0 mcp`.
- No provider environment variables or other client registrations added.

The config changed outside this operation while approval was pending. The plan
was refreshed before application, with the same two actions. Setup backed up
the actual current file (SHA256 `BE3161824857E94FB705413A8BF10D2901E7A2B9FCF7DFAF159AF0314A586F41`),
not the earlier inspected hash. The resulting config SHA256 is
`FD716133A350C7A967A3788224254DFCC71B634839E6286CB6D8D695BBAEB7D8`;
the complete old contents, ignoring trailing whitespace, remain its prefix.
These hashes identify this observation only; Codex/user settings may change later.
No config content, secret-bearing backup or runtime capture is copied into Git.

Post-setup doctor: explicit Codex + skill scope healthy, exit 0. Overall
environment_healthy remains false because optional native providers and other
unselected clients are absent; that is not a JavaScript-analysis failure.
The duplicate discovery paths `.bin/rea` and `.bin/rea.cmd` are shims from one
cache acquisition, not evidence of two installed package versions.

The exact registered `cmd.exe /d /c npx -y rea-agents@6.7.0` runner was also
tested through `mcp doctor` using the normal npm cache (install scripts ignored,
optional dependencies omitted during acquisition). Startup, inventory, identity
and request flow passed again; report `rea-registered-runner-self-test.json`.
This prepares/checks the launcher, not the currently running Codex connection.

The registration location follows [official Codex MCP documentation](https://learn.chatgpt.com/docs/extend/mcp?surface=cli).
Setup/reconnection policy follows the actual installed REA skill, not an inferred
permission from the existence of the source ZIP.

## Saved artifacts and scope

Research root (outside the app/compiler/Git source tree):
`C:/Users/spind/Documents/Codex/2026-08-26/files-mentioned-by-the-user-packlib800setup/work`.
Paths below are relative to that root unless stated otherwise. Full inline
Evidence is retained; the IDs are returned by REA, not local invented IDs.
The complete records retain provider/environment/parameters/locations/limits.

| Artifact / operation | Actual REA Evidence ID | Scope / retained location |
| --- | --- | --- |
| Catalog scenario | `ev_d99bf177b18d6ab2689a7c887569eea2fc0c401d57de7d002d0527ac37f762ae` | `rea-pacdora-dielines-capture.json`; final `public-catalog-settle` artifacts |
| Reverse tuck detail scenario | `ev_073f31f98383587b6d478786fafd9623963712997a3a913681acf94d681b7ce2` | `rea-pacdora-tuck-capture.json`; final `tuck-details-settle` artifacts |
| mm/length/Design Online interaction | `ev_969b1b7e082b48987ce7879042d58b04cc3a34c8389bfb71a44e53a0b0fab98f` | `rea-pacdora-tuck-interaction-capture.json`; steps `switch-to-mm`, `resized-view-settle`, `design-view-settle` |
| Retained script export | `ev_9c545f1e7021420c3ee54ed04ab7928012e2725141700292467cf321d52f15e3` | `rea-pacdora-tuck-export.json`; `rea-pacdora-tuck-scripts/manifest.json` |
| Selected static application analysis | `ev_0043d04ba7de78297bb2b37d6b61782656af2edfcc50ca823467d78718b45fbe` | `rea-pacdora-selected-analysis.json`; 4 selected sources, 125 unselected |
| Summary projection | `ev_357540119c705ba5a1bb0229cfda2559510e7d0cd6e3e89686d6ae780798e233` | `rea-pacdora-summary-view.json`; authenticated inline parent, no repeat analysis |
| Module identity page | `ev_a0c9169b0d4dfa45c5f384c51e862fdfef5179d8499d5604ad4a5c62e705c71b` | `rea-pacdora-modules-view.json`; first 8/322 retained module identities, not an exhaustive read |
| Exact source-module projection | `ev_ec3c4a0198bd7c81f344a3ba8190c353ce0c58acfef377c836ac1930ff0fd02f` | `rea-pacdora-material-module-view.json`; node `jag_node_8b8bfb46e4990fe9bafb2f17cce3f0f3906f5825d7625bdf4a43d366629d1112` |

Each scenario launches an owned headless Chrome 155.0.8059.84 temporary profile,
1440×900, en-US, Asia/Bangkok, reduced motion, blocked service workers and empty
seed storage. No existing user tab/profile/login was attached. Commands completed
normally through REA's cleanup lifecycle; no owned WapkerPac server was started.
No account signup, upload, payment, Share or export-download action was requested.
Design Online opened a popup whose retained URL is null, and the root URL later
gained a guest `id` query. That does not establish popup editor contents or cloud
project persistence; neither is claimed as observed.

Public navigation targets:

- [Catalog](https://www.pacdora.com/dielines).
- [Observed reverse-tuck detail target](https://www.pacdora.com/dielines-detail/custom-dimensions-tuck-end-boxes-double-tray-dieline-100010), selected from the captured catalog, not a guessed route.

Scenario navigation does not implement a network allowlist: ordinary third-party
requests are present in the raw captures. Static selection is strictly limited
to four retained `https://cdn.pacdora.com/_pacui/assets/` files. Of 129 exported
scripts, 124 are CDN-origin; five others (Google/Facebook/host AdGuard injection)
were excluded from source analysis. Host-injected content is not attributed to
Pacdora. The full 129-file inventory remains part of the artifact identity;
125 unselected files are explicitly outside semantic analysis. Nothing was
imported into WapkerPac or executed from the exported source tree.

The first export attempt used a CLI transport wrapper and was rejected by REA.
The complete `.data` Evidence was then extracted unchanged to `*-evidence.json`
and accepted. No capture was repeated to work around validation, and no missing
sources were refetched. `prepare-rea-capture.mjs` also decodes requested artifacts
and verifies their byte counts/SHA256 before writing PNG/HTML/text companions.
The rejected attempt is retained as `rea-pacdora-script-export.json`.

## Input and artifact digests

SHA256 unless explicitly marked otherwise. PNG/DOM hashes match the actual
retained artifact bytes. JSON-envelope hashes are separate from semantic REA IDs.

| Input/artifact | Digest |
| --- | --- |
| Approved refreshed setup plan JSON | `767AC649159539CB954D18BF04A336BA7182FFBC63900174C5FAC88BACC8E8A7` |
| Applied setup report JSON | `48D4256FE9E94BC2F66894C74FFACC7D7E49BB7266193AB805467462CFA21C55` |
| Post-setup doctor JSON | `147F30174E56E3E657DC49C95C6C3606D82B11B8E5973AFD0BF9FF6FF94A6DAF` |
| Separate MCP self-test JSON | `637E56D1507C5D5C3DFB53C5E888DD5D7F6A01369D583FA958353D8A28E9708D` |
| Catalog capture envelope | `6F101B8C5D0DE593D667223F3D1D009AC3C97C2F8A67F9DDFF783384DA861F1F` |
| Detail capture envelope | `09A03806503130C2F0D62F776D8F01F3378265F1D5B91D05530AC89D2FE6B9C9` |
| Interaction capture envelope | `8DBE86147BE507FF1CC713EE7E0C8D8A86BBB8C84E4F4FBB19CD221966138563` |
| Detail screenshot `rea-pacdora-tuck.png` | `78d77b7a1014e8113ca913abb7ba9f77182ac285841dbf38fac15a96f64a580b` |
| Interaction screenshot `rea-pacdora-tuck-interaction.png` | `f028f9944c4d0265fd61be2cd873d686c27aa9e9c59379e00ff43bc884c7b535` |
| Export manifest | `0cb896bf7ea8403e7cd6ce3e6898371e7d067910d848fe1624ce06eca45977d5` |
| Static inventory root | `3e8a6027ca41028de4383ea9b79473670ca7a33250fff33826e2d56d97cd382a` |
| Complete selected-analysis envelope | `3F2366EF8BEB9BB56B51F83B08C9D73932EA255522D69F1ED7FB78AE5EE2C9C6` |

Selected paths, relative to the captured CDN's `/_pacui/assets/` URL prefix:

| Retained source | Bytes | SHA256 |
| --- | --- | --- |
| `dielines-detail/index-y6JpjqnG.js` | 30279 | `4eb63ab3f38ce3e29cf19342013c8acaffd0cb650e725bc6fe81579625dca24b` |
| `Calc-DcxU6RiJmT.js` | 9036 | `5b3c0c6fe6bc8c30dab83bea43298b5d17ec0519c8a4763ce1b3c1a90b3fe8c5` |
| `knifeEffect-CMFTf2PpAn.js` | 2545 | `ec85defd76eb7abfb0f98bda850380e583143c9b6fc69b1d43a8cad3ad82f7a8` |
| `boxMaterialSpherePresetApplier-C5am_tUUNU.js` | 16264 | `1bfd4f067fbdcb1cf8807ff5eb88bf01443c22e7fd0ee6dc1c326b90890096cb` |

Names selected investigation candidates, not proven feature participation.
The manifest preserves exact URL, transaction/response sequence, local path,
representation and digest. Analysis reads 58,124 bytes / 4 files; 0 parse failures,
450 findings. Artifact-local minified names/ordinals are not persistent identity.

## Findings and remaining questions

| Question | Classification / result | Evidence boundary and next probe |
| --- | --- | --- |
| Does setup provide real REA functionality? | OBSERVED — pinned CLI executes capture/export/static analysis; Codex registration/skill healthy | Saved diagnostics and actual IDs above. Active chat MCP remains unverified until reconnect. |
| Is the detail workflow reachable without an existing account? | OBSERVED — size/material/thickness controls, 2D dieline and small folded view are visible | Detail artifacts; not proof of export entitlement or access to all editor capabilities. |
| Does a length edit affect displayed values? | OBSERVED — mm switch shows 120×60×160; edit/Tab eventually shows 150×60×160, thickness 0.5 | Interaction step artifacts. During recompute, fields were disabled and inner/outer readouts temporarily retained older values. Final readouts changed. This verifies UI behavior, not cut accuracy or manufacturing formulas. |
| Does Design Online expose the artwork editor? | UNKNOWN — popup-opened recorded with null URL; root document remains the dieline editor | Do not infer popup contents from a successful click or chat iframe. Needs a separately selected, observed editor target. |
| What code did static analysis recover? | DERIVED — four captured ESM/UI candidate files parsed; exact source module has recorded hash, imports/exports and ranges | Static source-module view and parent. Call paths, runtime defaults and shader execution are not proven by export bindings. |
| Full-sheet anchoring, inside UV reflection, resize semantics? | UNKNOWN for Pacdora | No artwork uploaded or moved, no exact runtime transform trace. WapkerPac's existing own-frame behavior is separately tested, not a claimed recovery. |
| Spot UV/Foil/Emboss mask channels, overlap and shader equations? | UNKNOWN for Pacdora | A file with a material-related name is insufficient. Need exact material UI observations/source-range trace; no server/shader recovery claimed. |
| Is separation of substrate/artwork/masks a sound next design? | INFERRED independent design choice | Existing OPD/frame/export architecture supports it; implement with our own parameters and tests, not copied competitor code or assumed numerical parity. |
| Lock mechanics and calibrated board allowances? | BLOCKED_BY_EVIDENCE | Still need paired vectors, measured board and assembly/physical samples. Public UI/rendered meshes cannot qualify manufacture. |

The catalog/detail captures' final DOM/accessibility/screenshot artifacts are
complete for their requested steps, but event coverage is incomplete: one
network-content event was dropped in each at the selected total-allocation
budget, and other body reads have explicit unavailable states. The interaction
capture is complete for its requested page artifacts, page-errors and popup
events; network bodies/storage/history were not requested. None is a complete
website/runtime history. Static semantic coverage is partial and truncated at
explicit ceilings (6000 nodes total / 2000 per file, 2000 unknown records total /
500 per file); the summary preserves omitted-occurrence families. Never treat
these limits, unselected dependencies or unsupported dynamic values as absence.
Playwright body bytes may involve its follow-up load; no wire-byte or original
network-transaction provenance claim is made. No source maps were fetched.

## WapkerPac source audit / acceptance handoff

The implementation matrix lives in `docs/exec-plans/major-upgrade.md`. Key source
anchors: template registry `packages/templates/index.ts:42`; shared readiness
`packages/geometry/src/model-readiness.ts:23`; artwork `packages/artwork/src/index.ts:9`
and `three.ts:8`; mask contract `packages/packaging-format/src/finishes.ts:22`;
domain persistence `app/lib/project-state.ts:6`; actual renderer `app/components/mesh-preview.tsx:69`;
SVG analysis-only route `app/components/import-dieline-client.tsx:18`; DXF parser
`packages/import-dxf/src/index.ts:11`; rectangular layout `packages/layout/src/index.ts:3`;
project CAS `app/lib/projects.ts:124`; R2-only artwork route `app/api/artwork/route.ts:19`;
missing ownership boundary `db/schema.ts:3`.

Fresh software checks for this REA checkpoint: 200/200 unit tests and TypeScript
passed. Application code/lockfile/storage was not changed by REA research. Earlier
lint/build/browser results remain their dated checkpoints, not freshly rerun
results: the functional sweep was 35 passed / 1 camera-name failure, followed by
the fix and 5 relevant post-fix passes, not a new all-green 36-case run.

Next independent software increment: shared Spot UV/Foil rendering, then authoring
controls only after capability verification. Reuse the existing physical frame,
side/window/glue semantics; define mask channel/color encoding, ordered overlap,
inversion and opacity; prove save/reload/undo, seam/partial/rotated/inside mappings,
unchanged geometry/caliper/readiness and failure recovery. Keep unsupported
Basic/GLB/proof paths gated. Emboss/deboss shading and geometry displacement are
separate work. No public multi-user release before project/asset ownership and
data backup/restore. All of this can proceed independently of competitor internals.

## 2026-10-19 — connected MCP identity during local finish integration

Observed through the advertised `binary_session` tool, not inferred from config:
package/server 6.7.0, SDK 2.3.1, skill version 42, 207 tools / 6 prompts;
package root `C:/Users/spind/AppData/Local/npm-cache/_npx/a1722018f28f9df2/node_modules/rea-agents`.
Entry command: `scripts/rea.mjs`; catalog digest
`96d8f6e6ea1b1ba13557216624a3461c738729d53c79b4b0100d1f3a3a32441c`.
The expected version/digest were aligned. Current client was
`codex-mcp-client 0.163.0-alpha.10.2`, protocol **2025-06-18**, server start
`2026-10-19T12:54:24.616Z`. This negotiated MCP protocol is distinct from the
earlier standalone CLI session's protocol; neither replaces the other's receipt.

No target was open. No reinstall, config change, new competitor capture,
decompilation, recovered shader/asset import or legacy EXE/DLL execution occurred.
The source merge and acceptance use ordinary repository/Playwright tools, as REA
routes ordinary source analysis away from binary investigation. Existing Evidence
IDs and uncertainty above remain unchanged; connection identity alone proves no
external behavior or WapkerPac rendering correctness.
