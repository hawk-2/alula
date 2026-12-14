# alula.

**Designed to feel natural.**

An adaptive, expressive design language for the Hawk² ecosystem.

Alula is an open-source design system built on native web standards. It provides a unified visual language, framework-independent design tokens, accessible Web Components, and expressive motion primitives for building coherent, performant interfaces.

## Component preview

The desktop and narrow layouts are from the vanilla Alula preview. Storybook shows the same components across interaction states and densities.

| Light | Dark |
| --- | --- |
| ![The Alula component preview in light mode, showing buttons, forms, feedback, tabs, and a native table](docs/images/alula-light.png) | ![The same Alula component preview in dark mode](docs/images/alula-dark.png) |

| Narrow layout | Modal dialog |
| --- | --- |
| ![The preview at 428 pixels wide, with wrapping actions and feedback stacked in one column](docs/images/alula-mobile.png) | ![The workspace settings dialog in dark mode, with a rounded Close button and the background dimmed](docs/images/alula-dialog.png) |

![Storybook’s Fields story showing empty, filled, invalid, and disabled text fields at compact, standard, and comfortable densities](docs/images/alula-storybook-fields.png)

## Philosophy

Alula is built around five core principles:

- **Adaptive.** Interfaces adapt to their environment through dynamic color schemes, responsive layouts, configurable density, and user preferences.
- **Expressive.** Distinctive shapes, thoughtful typography, and physically inspired motion give applications a recognizable identity without compromising usability.
- **Efficient.** Lightweight components and minimal runtime overhead make high-quality interfaces accessible across devices.
- **Coherent.** Shared foundations establish a consistent visual and behavioral language throughout the Hawk² ecosystem.
- **Accessible.** Keyboard navigation, semantic markup, sufficient contrast, and reduced-motion preferences are fundamental to the design system.

## Architecture

Alula separates its design language from its implementation. Its foundations are framework-independent, while its component library is implemented using Lit and native Web Components.

Applications can adopt the entire design system or consume individual packages independently.

### Packages

| Package | Description |
| --- | --- |
| `@hawk2/alula` | Accessible UI components built with Lit and Web Components. |
| `@hawk2/alula-tokens` | Design tokens for color, typography, spacing, shape, elevation, and motion. |
| `@hawk2/alula-icons` | Consistent, scalable iconography. |
| `@hawk2/alula-motion` | Animation primitives, easing functions, and transitions. |
| `@hawk2/alula-css` | Framework-independent styling, typography, and layout foundations. |

## Design foundations

Alula defines a shared vocabulary for interface design:

- **Color:** Semantic color roles, tonal palettes, and adaptive color schemes.
- **Typography:** A consistent type scale with clearly defined hierarchy and emphasis.
- **Shape:** Expressive geometry and a systematic corner-radius scale.
- **Spacing:** Predictable spacing, alignment, and layout conventions.
- **Elevation:** Visual hierarchy through surface treatments and depth.
- **Motion:** Purposeful transitions that communicate interaction and changes in state.
- **Density:** Configurable component spacing for different interaction contexts.
- **Iconography:** A consistent visual language for actions, objects, and navigation.

Design tokens serve as the foundation for these systems and are intended to be shared across both design and implementation.

## Web Components

Alula uses native custom elements to provide a consistent component API across frontend frameworks.

Components are designed around standard HTML attributes, properties, slots, DOM events, CSS custom properties, and Shadow DOM encapsulation.

The following illustrates the intended component API:

```html
<al-card>
  <h2>Designed to feel natural.</h2>
  <p>Build expressive interfaces with Alula.</p>

  <al-button variant="filled">
    Get started
  </al-button>

  <al-button variant="outline">
    Learn more
  </al-button>
</al-card>
```

Alula is intended to work with React, Svelte, Vue, Angular, and vanilla HTML without requiring a particular application framework.

## Theming

Alula uses semantic design tokens and CSS custom properties to enable consistent, customizable themes.

Applications can customize their visual identity without modifying component implementations.

The theming system is designed to support:

- Light and dark color schemes.
- System appearance preferences.
- Custom accent colors and palettes.
- Configurable typography and component density.
- Reduced-motion preferences.
- Application-specific theme extensions.

## Repository structure

```text
Alula/
├── packages/
│   ├── alula/
│   ├── tokens/
│   ├── css/
│   ├── icons/
│   └── motion/
├── apps/
│   └── playground/
├── docs/
└── .github/
    └── workflows/
```

## Development

Alula is developed using TypeScript, Lit, and Bun.

### Prerequisites

- Bun
- Git

### Getting started

```sh
git clone https://github.com/hawk-2/Alula.git
cd Alula
bun install --frozen-lockfile
bun run build
bun run dev
```

Open `http://127.0.0.1:4173` for the vanilla HTML preview. Run `bun run storybook` for the component stories.

See the [usage guide](docs/usage.md) for package imports, themes, and component composition.

### Technology

- **Lit** — lightweight Web Components.
- **TypeScript** — type-safe component APIs.
- **Bun** — package management and development tooling.
- **TypeScript** — unbundled JavaScript and declarations.
- **Style Dictionary** — design token transformation.
- **Storybook** — component development and documentation, with its own Vite dependency.
- **Playwright** — browser-based component testing.
- **Figma** — visual design and component specifications.

## Accessibility

Accessibility is a foundational requirement of Alula, not an optional extension.

Components aim to follow WCAG 2.2 AA and relevant WAI-ARIA Authoring Practices, with particular attention to keyboard interaction, focus management, accessible names, color contrast, and assistive technology compatibility.

Native HTML semantics are preferred wherever possible.

## The Hawk² ecosystem

Alula is developed as the shared design system for Hawk² applications, beginning with Talon.

Although developed within the Hawk² ecosystem, Alula is intended to remain independent of application-specific logic, backend services, and frontend frameworks.

Learn more about Hawk² at [hawk-2.github.io/docs](https://hawk-2.github.io/docs/).

## Project status

Alula is at `1.0.0-rc.1` on `main`. The candidate APIs are open for review. See the [release review](docs/release-review.md) for verification and open gates.

## Contributing

Contributions, design proposals, accessibility improvements, and bug reports are welcome.

Changes should respect Alula's design principles, preserve framework interoperability, and prioritize usability, accessibility, and performance.

## License

Alula is licensed under the [MIT License](LICENSE).

Copyright © 2026 Hawk².

---

**alula.** — A Hawk² project.
