# Project design skills

Installed specifically for WapkerPac, at the user's request. Source commits and
relative installation paths are in `.agents/design-skills.lock.json`.

- Impeccable 4.8.0: `pbakaus/impeccable` commit
  `687bc381bc9091bf252c0a05303640561014a425`, Apache-2.0 license included.
- Hallmark 2.0.0: `Nutlope/hallmark` commit
  `407fa689f4a276f2fd389208d271d0fef08f5058`, MIT license included.

Installed using the supplied skill-installer download helper into
`.agents/skills`. This manual skill installation does not enable design hooks or
change Codex configuration. Skills are available on the next turn; if discovery
has not refreshed, reopen the project/chat. They are not application runtime
dependencies and are excluded from application ESLint.

This chat opens the enclosing workspace rather than this nested repository.
Workspace-local `.agents/skills/impeccable` and `.agents/skills/hallmark` directory
junctions point to these versioned project copies so discovery works from either
location. Those junctions are outside the repository; no global skill or Codex
configuration was changed. A fresh clone opened directly at the repository root
uses the checked-in copies without needing these local junctions.

Read PRODUCT.md and DESIGN.md before a design change. The user chose the Paper
workbench system. UI quality tools do not override geometry/export qualification,
produce physical sample evidence, or justify changing canonical mm values.

Example Codex chat prompts:

```
$impeccable audit app/components/library-client.tsx
$impeccable polish ปุ่มและการนำทาง โดยรักษาพฤติกรรม CAD เดิม
$hallmark audit app/components/library-client.tsx
```

On Windows, the engine launcher is
`.agents/skills/impeccable/scripts/impeccable.cmd`. It validates its version-pinned
engine download against the included checksums. Live Apply is not configured;
if deliberately introduced later, keep it in the chat with
`IMPECCABLE_LIVE_COPY_AGENT=chat` rather than an unattended external agent.

Hallmark's rendered checks can use `HALLMARK_PUPPETEER` for isolated tooling and
`CHROME_PATH` for an existing browser. Generated reports and screenshots are local
audit artifacts; retain actual failures and do not label a missing render pass.
