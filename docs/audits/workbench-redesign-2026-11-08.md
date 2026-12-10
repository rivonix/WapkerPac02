# Paper workbench redesign

The user authorized Impeccable/Hallmark installation, a complete visual redesign,
simpler navigation, an organized library and clearer actual-box previews. They
selected light paper, dark ink and deep green through the structured question.
`PRODUCT.md` records the confirmed workflow; `DESIGN.md` locks that shared system.

## Before and intended change

The old library mixed editable templates with readiness wording that did not
explain the difference between software qualification and references. Source
collections were discoverable only through several specialist pages. Its original
manual/automated audit is retained under `.hallmark/before*` and
`work/design-audit-before.log`: 20 Floor findings, 5 Reflex findings and 2 warnings.
These findings were not a passed accessibility audit.

Principal issues: low-contrast captions/focus rings; repetitive promotional labels;
small card text; a visually dense category sidebar; zero-thickness thumbnail caps;
and a default image view that could suppress the floor of an open display tray.
The working pagination, abort/retry behavior, stable routes, CAD controls and
current-size export checks were retained as constraints.

## New information model

- **All packaging** retains the original primary thirty and their order.
- **Prototype** selects primary records whose existing default-size assessment
  says `prototype`; this remains software qualification, not physical approval.
- **Development** shows unqualified primary items and non-primary generated
  candidates, with the actual existing readiness summary and limitation.
- **References** unifies 501 PackLib and 1,120 Packmage metadata entries. No source
  record gets a definition or Create Project action. Available study codes link
  to the actual six-study API; other records remain explicitly metadata.

The new server-only catalog indexes metadata and assessments once, returns eight
records per page, validates filters and keeps reference datasets out of browser
bundles. The original `/api/library/ready` and its primary pagination behavior are
unchanged. Search/category/scope/source selections appear in the URL and restore
on reload; old-filter fetches are aborted when the view changes.

## Visual and interaction implementation

One top navigation links Library, Projects and Import; expert/research routes stay
available in the tools menu and library footer. The library uses an inline status
row and categories instead of a second navigation sidebar. Phone layouts show
all four scopes and a native category selector. Loading, empty, error/retry and
full results remain explicit.

`app/workbench.css` supplies shared tokens and a visual override layer; existing
structural styles remain for canvas coordinates, editor split/drag behavior and
3D transforms. Functional axis/material/cut colours remain data or semantic
colours, not brand decoration. A real browser capture found an undefined font
variable causing a serif fallback; it was replaced with a complete Thai-capable
sans stack. Existing high-specificity styles were then overridden in the explicit
workbench scope, rather than changing CAD styles.

New preview surfaces come from the original 100% fold transforms, actual caliper,
panel/window loops and visible caps/edges. A bounded orthographic stage keeps the
full object inside the card. Open trays/displays retain their interior floor.
No generator, hinge mathematics, cut vectors or manufacturing rules were edited.

## Tooling and evidence boundary

Impeccable 4.8.0 and Hallmark 2.0.0 are installed under `.agents/skills`, pinned
by `.agents/design-skills.lock.json` with their licenses. No hooks, approval
settings or external Apply agent were enabled. Impeccable context was run once;
its final source detector is saved at `work/impeccable-design-audit.json`.
Its border-accent warning matches the active tab underline; the computed tab
radius is zero, so the rounded-card allegation is a false positive.

Hallmark's rendered baseline used isolated Puppeteer tooling and the existing
Playwright Chromium. The temporary workspace-lock entry from that tooling was
restored; application dependencies/lockfile remain unchanged. Reports distinguish
tool findings, manual review and tests. A fresh-agent finish review was unavailable
after a worker credit failure; the primary agent completes the in-thread visual
review and does not claim independent signoff.

## Finished library render review

Hallmark rendered five actual library views (1280×800, 1440×900, 1920×1080,
1440 full page and 375 full page). The baseline was **20 Floor / 5 Reflex / 2
warnings**. The final source/render review is **0 Floor / 1 Reflex / 12 warnings**,
with exit code **1**, not an automatic all-green report. The original post-render
attempt (1 Floor / 2 Reflex / 12 warnings) is also retained. Its handler finding
was a lexical comparison: the same handlers had renamed local variables. Their
original handler text is restored, and the kept check now confirms **34/34 links,
1/1 fields, 4/4 handlers and 3/3 test hooks**.

Manual dispositions of the remaining findings:

- **39b:** the 467 px element is the whole navigable template card, an anchor
  with a short accessible name. It is intentionally a large hit area, not a
  small command button. Reducing the entire card to 52 px would break selection.
- **23 / F4:** prefixed selectors are mistaken for viewport-wide accent fills
  or thirteen simultaneous primary actions. Rendered page fields stay neutral;
  selected tabs, small status counts and editor controls have separate roles.
- **F7:** shared material-choice controls use the same recipe intentionally.
- **28a:** the first source-reference image is lazy, but the primary library's
  first product image is an inline CAD diagram. It has no image fetch or lazy
  attribute. Reference images load on demand in their separate scope.
- **kept headings / figures:** the simpler page heading and removal of the
  visible `100%` badge are deliberate copy changes recorded in source comments.
  Actual fold completion remains in the accessible diagram name. A preview
  percentage must not imply that a physical assembly was approved.

An earlier drawn-illustration Reflex disappeared after the real CAD image was
explicitly named a fold diagram. It is generated from OPD geometry and stock,
not decorative artwork. No checker, threshold or vendored skill was altered.
The warnings remain in the receipt; these dispositions are manual review, not
an independent accessibility certification.

Separate browser screenshots show the library, reference scope, phone, live
Quick View and a temporary editor project. The browser recorded **no page errors**
and the temporary project was deleted. Final test receipts and remaining limits
are recorded in `docs/verification/major-upgrade.md`. No new physical qualification
or deployment is implied by this redesign.
