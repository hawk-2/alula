# Alula implementation contract — proposed 1.0 API

Identity: `alula.` · Designed to feel natural. · Hawk² · MIT. Alula is a standalone Web Component design system, not a Talon framework. The visual signatures are adaptive geometry, tonal depth, connected groups and responsive motion. Follow the supplied Figma designs, then validate the interaction contracts below in real browsers.

## 1. Architecture

Prefer the existing repo structure if compatible. Proposed workspace graph (dependencies point toward foundations):

```
@hawk2/alula-tokens       # DTCG JSON → CSS, TS, metadata
@hawk2/alula-css          # tokens → theme, type, layout & table styles
@hawk2/alula-icons        # Lucide integration, registry/adapters
@hawk2/alula-motion       # tokens → timing helpers and CSS
@hawk2/alula              # Lit 3 + tokens/css/icons/motion, as needed
```

Use Bun workspaces, TypeScript strict mode, Vite, Style Dictionary, Storybook, Custom Elements Manifest, Playwright and axe-core. No React, Svelte, Talon or LMSpec dependency. Verify existing tooling and versions; choose supported exports and build targets before implementation. CSS/tokens can be consumed without Lit. Use ESM and explicit public exports. Provide a deliberate registration entry and document whether per-element imports register automatically; registration must be idempotent and safe when the same package is imported twice. Do not silently overwrite foreign registrations. Avoid global DOM access at module evaluation when feasible. Document SSR behavior rather than implying hydration support without tests.

## 2. Design tokens and theming

`figma-variable-snapshot.json` is the inspected variable inventory. `tokens/` is its DTCG-shaped projection. Merge shared primitives, dimensions, component aliases, one semantic theme and one motion mode. Preserve alias relationships and output CSS names as `--al-` plus full hyphenated Figma path. Example: `color/primary` → `color.primary` → `--al-color-primary`. The reference CSS shows how semantic/component aliases can be redeclared on theme scopes so nested themes resolve correctly. Generate artifacts rather than maintaining two token sources by hand. Validate path uniqueness, alias targets/cycles, units, mode parity and generated CSS names. Test actual CSS computed values in nested scopes.

- Themes: light, dark, system (OS preference), independent of density. Proposed integration: `data-al-theme="light|dark|system"` on a root or theme scope; unconfigured root follows OS. System preference changes update reactively without forcing users to reload.
- Density: compact 32 px, standard 40 px, comfortable 48 px nominal control heights. Standard default; density override may be inherited or explicitly set. Touch targets must satisfy the applicable WCAG size/spacing requirements. Actual target size may exceed visual size. Do not force all elements or long text into fixed heights.
- Motion: instant/quick/standard/emphasized 0/120/200/320 ms; standard `cubic-bezier(0.2, 0, 0, 1)`; exit `cubic-bezier(0.4, 0, 1, 1)`. Respect reduced-motion preference; durations 0, linear easing. Do not depend on a transitionend event when duration is zero. Allow interruption and safe cancellation.
- Connected segments: 4 px gaps, outer radius 24 px and inner radius 6 px; pressed outer 8 px and inner 0 px. Preserve target size and use logical start/end; single-item groups should not expose an incorrect inner edge. Validate visually against Figma.
- Spacing base: 4 px, additional established radius and stroke values are in the snapshot. Tonal surfaces before shadows. Typography: Manrope display, Inter interface; use `typography.json`. Font assets and licenses must be reviewed separately, with fallbacks and no mandatory network font dependency.
- Current palette values are sRGB anchors. OKLCH generation is a planned extension; don't invent or replace palette values to make a generator seem complete. Review any new scale, map to a consistent gamut, and retest contrast.

## 3. Public element conventions

Proposed `al-` prefix and camelCase properties where appropriate; use kebab-case reflected attributes only for stable configuration. Native pseudo-classes represent interaction states. Avoid public `state="Hover"` or a monolithic `State` enum. `disabled`, `checked`, `selected`, `expanded`, `open`, `required`, `invalid`, `readOnly` and actual values are independent when semantically valid. In HTML, boolean attributes are true by presence (including `disabled="false"`); document property usage. Preserve ordinary native focus and click behavior; avoid duplicate change events and synthetic actions on disabled controls.

Expose accessible names via native label association, `aria-label` or `aria-labelledby` as appropriate. Shadow DOM must not break names, external labels, forms, focus, events or native behavior. Use `ElementInternals` for form-associated elements where needed; document required browser support and fallback strategy. For changeable controls, native-like `input` and `change` events should bubble and cross the shadow boundary as appropriate; define event timing precisely, avoid duplicate dispatch and test it. Do not emit user-change events simply because a consumer sets a property. Use default and named slots for content, and publish stable `::part()` names only after reviewing the component anatomy. Candidate names: `control`, `label`, `icon`, `indicator`, `supporting-text`, `error`, `track`, `thumb`, `header`, `body`, `footer`, `panel`, `backdrop`. Expose actual supported parts in CEM and docs; don't assume every part exists on every component.

## 4. Component contract

The manifest is the exact Figma inventory, not a guarantee every proposed supporting element has its own design set. These APIs are proposed; reconcile against the existing repo and Figma. Preserve valid native semantics even when the design set lacks a combination.

| Component | Proposed API / slots | Behavior / acceptance |
| --- | --- | --- |
| `al-button` | `variant=filled|tonal|outline`, density, disabled, `type=button|submit|reset`, default label and leading/trailing icon slots | Native button activation; keyboard Enter/Space, form action where requested, no activation while disabled. Fit content rather than default 144px specimen width. |
| `al-icon-button` | density, disabled, accessible name, icon slot | Same semantics as button. Icon-only requires a meaningful name; size and focus ring remain visible. |
| `al-segment` / `al-segment-group` | selected, disabled, value; group selection mode and value(s) | Use radio semantics for exclusive choice or toggle-button semantics for independent selection. Group manages order, selection, focus, RTL corners and keyboard behavior; no fake selection by fill alone. |
| `al-text-field` | value, name, type, required, disabled, readonly, invalid, placeholder; label/hint/error slots | Native input, form value, reset, validity, label association, selection and input/change events. Focus, filled and invalid may coexist. |
| `al-checkbox` | checked, indeterminate, value, name, required, disabled | Native checkbox or equivalent; mixed state and Space activation, form value/reset, accessible label. |
| `al-radio` / `al-radio-group` | value, checked, name, disabled; group value and required | Single checked radio in group; arrow navigation, label and form behavior; no group-level duplicate input events. |
| `al-switch` | checked, name, value, disabled; label | Binary state, switch semantics, Space activation; form behavior if exposed. |
| `al-select` | value, name, required, disabled, invalid; options and label/hint/error | Prefer native select semantics, label, option selection and form validity. A custom listbox requires equivalent keyboard and screen-reader behavior. |
| `al-textarea` | value, name, rows, required, disabled, readonly, invalid; label/hint/error | Native textarea wrapping, resize policy, form reset and validity. |
| `al-slider` | value, min, max, step, disabled; accessible label/value text | Native range input preferred; arrow/Home/End keyboard behavior as applicable, clamp/step value, input/change events, focus ring, form value if exposed. Five Figma values are examples, not a discrete limit. |
| `al-tab` / `al-tabs` | value, selected, disabled; orientation; associated panels | Tablist, tab and tabpanel relationships; roving focus, arrow navigation, Home/End, documented automatic vs manual activation. Active panel content accessible. |
| `al-nav-item` | href, selected/current, disabled if meaningful; label/icon | Navigation should be an anchor for destinations, `aria-current` for current destination. Do not pretend disabled anchors have native disabled behavior. |
| `al-card` | emphasis=flat/raised/outlined; optional heading/body/footer slots | Noninteractive container by default. Nested actions remain individually focusable. No blanket clickable card with nested buttons. |
| `al-accordion` | expanded, disabled if supported; summary/content slots | Native details/summary or disclosure semantics; keyboard activation and controlled expanded state. |
| `al-divider` | orientation, decorative/semantic policy | Native `hr` for thematic break when appropriate; otherwise separator semantics or hidden decoration. |
| `al-alert` | tone=info/success/neutral/error; default/title slot | Announce appropriate dynamically added status, don't announce every static alert or rely on color alone. |
| `al-badge` | tone; default slot | Static semantic text label, no default live region. |
| `al-progress` | value, max, label; indeterminate when no value | Progressbar or native progress semantics with appropriate accessible value; reduced-motion mode. |
| `al-menu` / `al-menu-item` | open, trigger and items; disabled/selected where applicable | Use menu semantics only for actual command menus. Arrow keys, Home/End, Escape, focus entry/restore, outside dismissal; context popovers with ordinary controls should use different semantics. |
| `al-tooltip` | content, associated trigger; show delay if documented | Supplementary text on focus/hover, Escape dismiss, no inaccessible hover-only essential information, no interactive content in tooltip. |
| `al-dialog` | open, modal if supported, labelled title, description and footer slots | Native dialog where practical; explicit close/cancel, appropriate initial focus, modal focus containment and restoration, background inertness and scroll policy. Test nested overlays. |
| `al-chip` | selected, disabled; default label, optional icon | Toggle-button semantics for filters and clear selected state. Avoid interactive nested buttons unless explicitly designed and tested. |
| `al-avatar` | size=24/32/40/48; initials; optional image proposal | Accessible fallback; decorative image/initials should not duplicate nearby names. |
| Native table styles | Density and selected/hover row styling via CSS | Use real `table`, `thead`, `tbody`, `tr`, `th`, `td`, scope and caption; do not put custom-element wrappers where native markup forbids them. Selection behavior must be implemented explicitly rather than inferred from row color. |

## 5. Implementation phases

A. Repo inventory, token pipeline, reference CSS parity, package exports and base component conventions.
B. Actions, inputs and selection, form association and group primitives.
C. Navigation, surfaces, feedback, overlays, data display, and table CSS. Compose an independent vanilla demo and compare to the Figma showcase.
D. Stories, documentation, CEM, token and component visual QA, browser tests and a11y review. Integrate with Talon only after standalone package behavior works; Talon may provide missing real-world requirements, but Alula never imports Talon.
E. Release review: freeze public APIs, review changes and explicitly approve publication. Map actual implemented components to Figma using Code Connect if available. Code Connect is a design-to-code workflow, not runtime functionality.

## 6. Test expectations

- Deterministic token generation and stale-artifact check; compare all 113 variables and aliases. Test nested theme scopes, system preference changes, independent density and forced/reduced settings. Recompute contrast, including real component states and text/icon/control contrast, not just the 19 prechecked pairs.
- Cover visual axes from `components.json` without making state samples the runtime API. Test combined states such as focused + invalid, disabled + selected, and mixed checkbox + disabled. Use long localized labels, RTL, zoom, font fallback, responsive narrow layouts and dynamic content.
- Verify form submit/reset, validation, external label activation, keyboard navigation, focus entry/restore, disabled semantics, dismissal, event counts and property changes. Check Chromium, Firefox and WebKit with Playwright, plus manual keyboard and representative screen-reader review. Include axe-core checks but do not equate zero violations with WCAG compliance.
- Storybook: stories, anatomy, slots/parts, usage, do/don't examples, accessibility guidance. Visual baselines must be reviewed before acceptance; never blindly approve snapshots after a failed test.
- Build and pack all five packages, install the tarballs in a clean vanilla project, verify import maps/exports/types/styles, avoid duplicate registration and verify package size/dependencies. Verify Talon smoke integration if repo exists; if not, report unverified.

Do not call this stable 1.0 until the accompanying checklist is satisfied and the maintainer approves. Figma design values and suggested APIs are a starting point, not a reason to conceal implementation discrepancies.
