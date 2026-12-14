# Alula 1.0 release review

Candidate version `1.0.0-rc.1`. The [original checklist](../design/handoff/RELEASE_CHECKLIST.md) remains the stable-release gate.

The repository started as a Lit stub. The implementation uses Bun for workspace, preview, packaging and unit tasks, and TypeScript for unbundled ESM and declarations. Lit is a peer of the component package. Storybook owns Vite. The palette retains the inspected sRGB anchors and the OKLCH generator is deferred for this candidate, pending maintainer scope approval for stable 1.0.

The token pipeline compares all 113 paths, normalized names, original values, units, types and alias relationships against the snapshot in all four theme and motion combinations. Playwright checks nested scopes, density, OS preference changes, forms, groups, tabs, menu/dialog/tooltip behavior, and runs axe on both preview themes. The package build produces the Custom Elements Manifest and the five package distributions.

Code Connect returned that the selected library component could only be mapped with library edit access. The Figma node references remain in [the component inventory](../design/handoff/components.json).
