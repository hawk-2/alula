# Alula 1.0 release review

Candidate version `1.0.0-rc.1`. The [original checklist](../design/handoff/RELEASE_CHECKLIST.md) remains the stable-release gate.

The repository started as a Lit stub. The implementation uses Bun for workspace, preview, packaging and unit tasks, and TypeScript for unbundled ESM and declarations. Lit is a peer of the component package. Storybook owns Vite. The palette retains the inspected sRGB anchors and the OKLCH generator is deferred for this candidate, pending maintainer scope approval for stable 1.0.

The token pipeline compares all 113 paths, normalized names, original values, units, types and alias relationships against the snapshot in all four theme and motion combinations. Playwright checks nested scopes, density, OS preference changes, forms, groups, tabs, menu/dialog/tooltip behavior, and runs axe on both preview themes. The package build produces the Custom Elements Manifest and the five package distributions.

Code Connect returned that the selected library component could only be mapped with library edit access. The Figma node references remain in [the component inventory](../design/handoff/components.json).

## Verification record

| Command or check | Result |
| --- | --- |
| `bun install --frozen-lockfile`, `bun run build`, `bun run lint`, `bun run check` | Five packages compiled. The manifest includes 27 element tags. All 113 token paths match the Figma snapshot. |
| `bun test tests/unit` | 2 passed. |
| `ALULA_VISUAL=1 bunx playwright test --project chromium --project firefox` | 28 checks passed. Chromium and Firefox covered keyboard, forms, motion, reflow, axe, rendered contrast, and connected geometry. Two Chromium pixel comparisons use the reviewed README screenshots. Firefox does not compare against Chromium images. |
| `bun run test:pack` | Five tarballs installed into a clean vanilla project. Strict TypeScript consumer compilation, native import map and CSS, an SVG icon, duplicate registration, and packaged CEM passed. The same installed tarballs passed a browser smoke test when mounted into a temporary Talon checkout at `b3eef94`. This was a sample integration using Talon’s HTML. |
| `bun run build:storybook` | Static build passed. Storybook’s preview bundle exceeded Vite’s 500 kB minified warning threshold. |
| GitHub Pages | Antora built the project index, nav, and Alula page. The deployed page returned HTTP 200. |

Local tooling used Bun 1.4.5, Node 26.15.0, TypeScript 7.0.2, Lit 3.3.3, Style Dictionary 5.8.0, Custom Elements Manifest Analyzer 0.11.0, Storybook 11.0.5, Playwright 1.66.0, axe Playwright adapter 4.14.1, and Lucide Static 1.91.0. Storybook’s own compiler API uses TypeScript 6.0.2. Chromium ran as 160.0.8195.19 and Firefox as 162.0. Playwright’s WebKit Linux build needs host libraries absent on this Arch setup. The GitHub Actions matrix installs its own browser dependencies and runs WebKit.

Packed sizes before publication review were 7,584 B for tokens, 3,008 B for CSS, 4,362 B for icons, 1,353 B for motion, and 31,287 B for components. No formal budgets have been approved. The packages carry the project’s MIT license. The official Lucide assets carry their upstream ISC and Feather notices. The preview uses local fallback fonts.

## Follow-up review

Reviewed narrow-screen overlays, forms with changing options, and tabs updated after first render. Menus now choose the side with sufficient space, stay inside the horizontal viewport in LTR and RTL, and preserve keyboard focus. Selects follow native option default selection and omit disabled options from form submission. Required radio groups update validity and submitted values when choices are disabled or removed. Tabs reconcile active panels and keep their generated IDs distinct after insertion. Each case has browser regression coverage.

## Outstanding stable-release gates

- Lock and approve the v1 APIs, browser support matrix, and the candidate’s OKLCH deferral. Review npm scope ownership, install access, dependency notices and size budgets.
- Complete per-variant visual sign-off against the light and dark Figma library specimens. The vanilla preview exercises the component palette and geometry in a different page layout. Browser-native select arrows, UI typography fallbacks, intrinsic specimen widths, and outside focus rings are known departures from fixed Figma specimens. Connected controls use the Figma corner sizes with a shared tonal surface, the native range has a custom 6 px track and 20 px thumb, and the preview uses 24 px card corners. Field outlines retain a tested 3:1 minimum against field backgrounds in both themes. Storybook illustrates hover, pressed and focus using live interaction. Screenshots cover the two preview compositions. A dedicated baseline for every component state is pending.
- Complete manual keyboard, screen-reader, zoom/reflow, forced-colors, touch target, and state contrast review across the full component inventory. Current axe checks, behavioral tests, and rendered button contrast checks are scoped evidence.
- Review remaining form and overlay combinations as part of public browser support approval. The follow-up below records the covered cases.
- Obtain Figma library edit access to apply Code Connect maps and review library publication. No Code Connect maps were written to Figma.
- Approve the release and rollback procedure. If stable publication is later approved, publish the packages from a verified clean build, then confirm installs from the registry. If a stable package is faulty, deprecate the affected version and publish a corrected patch. Stable version promotion, tags, and package or Figma publication require maintainer approval.

## Talon integration and remaining gates

The candidate can be tested in Talon using local tarballs and the [usage guide](usage.md). Public stable 1.0 still requires explicit API and browser support approval, manual assistive-technology review, and npm scope ownership and publication access.

The form and overlay follow-up covers Enter submission through a form-associated default button, replacement and text edits of external labels, menus extending beyond clipping ancestors where Popover is available, and nested modal Escape and focus restoration. Browser regression tests cover these paths. The browser matrix is verification evidence for the proposed support policy.

The packaging smoke prints the combined compressed size of the five Alula tarballs, excluding Lit and other separately installed peer dependencies, alongside the proposed 50,000-byte target. This build measured 47,139 bytes, 2,861 bytes below the proposed target. It reports an overage without failing the build while the target awaits approval. An unauthenticated lookup of `@hawk2/alula` returned 404, and the npm CLI reported no authenticated session. Scope ownership and publishing authorization remain unverified.

The candidate retains the reviewed sRGB values. Explicit maintainer approval is still needed to defer the OKLCH generator for stable 1.0. Per-variant Figma sign-off remains design QA. Focused-invalid and open-dialog baselines now cover both themes. Full per-state baselines and Code Connect remain follow-up work, and Storybook’s bundle warning applies to the documentation build.
