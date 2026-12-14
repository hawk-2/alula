# alula. — Codex implementation handoff

**Designed to feel natural.** · Hawk² · Implementation candidate, not stable 1.0

Design source: [Alula 1 — Design System](https://www.figma.com/design/3nBk7rb73qcjyCW9QsoW4F)

Start with the [Engineering Handoff](https://www.figma.com/design/3nBk7rb73qcjyCW9QsoW4F?node-id=21-3). Figma is the visual source; this folder is the inspected token and component inventory plus the proposed runtime contract. It is not an implementation of the packages.

## How to use

1. Extract this folder into the Alula repository as `design/handoff/` (or use a different folder and update the prompt). Do not replace an existing repository or AGENTS.md blindly.
2. Open that repository in Codex. Connect Figma if available so Codex can inspect the node references in `components.json`. If not connected, request visual context from the file as needed; do not pretend the JSON specifies every geometry or interaction detail.
3. Paste `CODEX_PROMPT.md` into Codex. It points to the implementation requirements, source files and gates.
4. Work in dependency order, produce actual code, and keep the reviewable API and test evidence in the repository. Do not publish a stable release until the gates are met.

## Contents

| File | Purpose |
| --- | --- |
| `CODEX_PROMPT.md` | Copy-paste task for Codex |
| `IMPLEMENTATION.md` | Package architecture, proposed API, behavior contracts, acceptance tests |
| `RELEASE_CHECKLIST.md` | Stable 1.0 go/no-go gates |
| `figma-variable-snapshot.json` | 113 inspected variables, names, modes and aliases |
| `tokens/*.tokens.json` | DTCG-shaped sources: merge shared primitives, dimensions, components and exactly one semantic and motion mode; preserve aliases |
| `typography.json` | 10 inspected text styles, with weights and sizes |
| `components.json` | 27 component set references, variant axes and proposed code mappings (233 variants) |
| `alula-reference.css` | Generated reference CSS for token values, themes and motion; selectors are proposed |
| `contrast-audit.json` | Recomputed design-token contrast audit: 38 active checks pass; not WCAG certification |
| `build_handoff.py`, `build_components.py` | Reproduce the included derived snapshots using the manually transcribed Figma inspection results |

The token files use the DTCG color object and dimension/duration units; production integration must verify compatibility with the exact selected Style Dictionary release. DTCG mode resolution is intentionally handled by selecting independent files, not by duplicating every theme × density × motion combination. The CSS is a reference output, not a tested browser package.

## Important decisions and limitations

- Full token paths normalize to `--al-*`. Older `--alula-*` Figma code syntax was normalized in place; Figma variable IDs and visual values were preserved. If an existing implementation uses older names, audit and migrate them (or provide compatibility aliases before release).
- Existing color anchors are sRGB values. The planned OKLCH tonal-scale generator has not been finalized or implemented. Freeze the snapshot for the first implementation, and treat any later generated-palette change as a reviewed design change.
- Element names, parts, events, theme selectors and package layout are proposed implementation contracts, not existing stable APIs. No repository or published package was independently verified or modified for this handoff.
- Figma variants are visual examples, not a complete behavioral state machine. The implementation must support combinations of valid states, long content, native semantics, keyboard interaction and responsive layouts. Some v1 candidates not shown in the 27-set library (e.g. FAB, breadcrumbs, skeletons, popovers) are deliberately not required by the initial handoff; review scope before adding them.
- Interactive motion prototypes, complete per-state visual QA, code parity, Code Connect, accessibility certification, publishing, and npm installation have not been completed. The user owns final release authorization.
