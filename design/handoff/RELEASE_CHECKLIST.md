# Stable 1.0 release gate

Status at handoff: **implementation candidate**. Check items only when there is actual evidence. The owner may explicitly revise the v1 scope before release; do not silently remove requirements. No publishing or stable tagging without approval.

## Design handoff evidence

- [x] Existing Figma file preserved; 27 inspected sets / 233 visual variants, 32 Lucide icons and 10 type styles.
- [x] 113 variables inventoried across primitives, semantic colors, dimensions, component tokens and motion; normalized CSS names.
- [x] 19 tested active color-role pairs pass applicable contrast thresholds in both themes (38 checks); disabled pair recorded separately. This is a scoped design audit.
- [x] Representative light/dark showcases and component variants visually inspected; engineering handoff page created.
- [ ] Final review of the locked v1 inventory, unreviewed variants, missing or inconsistent states, and design changes driven by implementation.
- [ ] Finalize the planned OKLCH generator or explicitly defer it to a future release while retaining the reviewed sRGB palette. If it is part of the 1.0 public API, implement and test it before release.

## Engineering

- [ ] Inspect repo and agree on dependency graph, toolchain versions, workspace names, registration behavior and supported browsers.
- [ ] Build and typecheck all five packages. Clean install and build from lockfile reproduce generated outputs.
- [ ] Validate source tokens and aliases; verify generated CSS/TS and theme/motion outputs against the Figma snapshot. Document independent theme, density, shape and typography customization.
- [ ] Implement and review every accepted component, support composition primitives and table styles, including valid state combinations and native semantics.
- [ ] Freeze and document attributes/properties, slots, parts, events, CSS variables, accessibility contracts, and custom-element registration API. Generate and validate CEM.
- [ ] Verify actual package exports, tree-shaking expectations, CSS delivery, type declarations, package contents and size budgets. Test packaged tarballs in a clean vanilla app; verify Talon integration without a reverse dependency.

## Verification

- [ ] CI executes lint, typecheck, token validation, unit and Playwright browser tests; review actual results on Chromium, Firefox and WebKit (or explicitly agreed support matrix).
- [ ] Visual regression baselines and comparison against Figma for all accepted component families, states and both themes. Check long content, RTL, narrow layout, zoom/reflow, all applicable densities and forced colors.
- [ ] Automated accessibility checks (axe-core), actual state contrast, keyboard navigation and manual representative screen-reader review. Validate touch targets, focus visibility and restoration, form labels/validation/reset, dialogs/menus/tabs and live regions.
- [ ] Reduced motion behavior and interruption work without animation dependencies; no focus or interaction deadlocks.
- [ ] Resolve release-blocking issues. Document limitations and supported environments; no unsupported claim of WCAG conformance.

## Documentation and release operations

- [ ] Complete Storybook and API references, accessibility guidance, theming and migration examples; code matches Figma's final design and token mappings.
- [ ] Map implemented elements to Figma through Code Connect where possible (or explicitly record a tooling limitation/waiver). Review and publish the Figma library with appropriate access.
- [ ] Verify license files and notices for MIT project, Lucide, fonts and dependencies; verify npm namespace/access and package ownership.
- [ ] Review CHANGELOG, semantic versioning policy, release workflow and rollback plan; test release packaging and avoid including private data or unnecessary files.
- [ ] Obtain maintainer approval, then publish agreed 1.0 packages/library and verify install/use from published artifacts.
