# WapkerPac contributor guide

WapkerPac is a clean-room, browser-native packaging CAD foundation. Legacy PackLib packages are research inputs only and never runtime dependencies.

For a new session, read `START_HERE.md` first. It links the current handoff,
verification limits and next tasks. Do not load the entire historical progress
log or request the old conversation by default. `RESUME_PROMPT_TH.md` is the
portable new-session prompt. Dated old inventory counts are historical; use the
current template registry/portfolio and current checkpoint receipt.

## Navigation

- `app/`: editor UI and D1/R2 route handlers.
- `packages/packaging-format/`: versioned OPD canonical model.
- `packages/dieline/`: deterministic template generators.
- `db/`: durable project and asset metadata schema.
- `docs/ARCHITECTURE.md`: system boundaries and decisions.
- `docs/source/`: verified legacy-source research.
- `docs/algorithms/`: geometry, panel, fold, and artwork notes.
- `tests/`: deterministic geometry tests.

## Commands

Use pnpm: `pnpm dev`, `pnpm typecheck`, `pnpm test`, `pnpm lint`, and `pnpm build`.

Keep millimeters as canonical units. UI state must never replace the OPD definition as source of truth. Do not use `eval` for constraints. Treat uploads and every legacy executable as untrusted; static analysis only unless an isolated research environment is explicitly approved.

## UI design

Read `PRODUCT.md` and `DESIGN.md` for the user-approved Paper workbench system.
Impeccable/Hallmark are project-local skills in `.agents/skills`; their source
versions are pinned in `.agents/design-skills.lock.json`. Preserve CAD behavior,
readiness/export gates and source-only status during a visual change. See
`docs/tooling/design-skills.md` for invocation and audit boundaries.
