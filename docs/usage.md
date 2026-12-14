# Using Alula

Alula 1.0.0-rc.1 can be built and packed from source. The component package requires Lit 3. Use ESM package imports with a package-aware resolver, or serve the emitted modules and map the package names with an HTML import map. The [vanilla preview](../apps/playground/server.ts) demonstrates the latter with Bun. The compiled CSS can also be served directly using a stylesheet link.

```js
import '@hawk2/alula/register';
```

```html
<section data-al-theme="system" data-al-density="comfortable">
  <al-card emphasis="outlined">
    <h2 slot="heading">Workspace</h2>
    <form>
      <al-text-field name="workspace" label="Workspace name" required>
        <span slot="hint">Shown to members.</span>
      </al-text-field>
      <al-button type="submit">Save</al-button>
    </form>
  </al-card>
</section>
```

The package root exports classes, an element map, and `registerAlula()`. The `/register` entry registers all built-in tags. Repeated calls with the same constructors are safe. Registration throws on a foreign constructor. Use root exports and `customElements.define()` for manual subsets. The build contains separate modules for component families. Server imports can use the class exports where Lit supports the host runtime, while rendering and hydration remain client-only for this candidate.

## Appearance

Import `@hawk2/alula-css/styles.css` for tokens, density, typography and the native table styles. Use `@hawk2/alula-tokens/styles.css` to consume tokens alone. Each theme scope resolves its own semantic and component aliases. Apply `data-al-theme="light"`, `"dark"`, or `"system"` independently of `data-al-density="compact"`, `"standard"`, or `"comfortable"`. The OS color and reduced-motion preferences update through CSS media queries. Set `data-al-motion="reduced"` on a subtree to reduce its timing further.

The `--al-font-interface` and `--al-font-display` variables configure font families. Alula uses system fallbacks and leaves font installation to the consumer. Set `--al-action-radius`, `--al-action-pressed-radius`, or `--al-field-radius` on a component to customize corners. Connected groups allow `--al-segment-group-background`, `--al-segment-outer-radius` and `--al-segment-inner-radius`. The slider exposes `--al-slider-fill` and `--al-slider-track`. Use `--al-card-radius` or `--al-table-divider` for the corresponding surface. Set aliases such as `--al-button-filled-background` on the element or the same theme scope where they should apply.

Use `iconUrl('plus')` with a decorative image and give its icon button its own accessible name. Use native `table` markup with the `al-table` class, a caption, and header scope. Add interaction and a separate accessible selection control where users can select a row. The `data-selected` attribute styles it.

## Behavior and accessibility

| Family | Main APIs and composition |
| --- | --- |
| `al-button`, `al-icon-button` | `variant="filled|tonal|outline"`, optional local `density`, `disabled`, `type="button|submit|reset"`, `name` and `value`. Button slots include the label, `leading`, and `trailing`. Give an icon-only button an `aria-label`. A submit uses a temporary native submitter so its name and value appear in `FormData(form, event.submitter)`. |
| `al-text-field`, `al-textarea`, `al-select`, `al-slider` | Form-associated controls expose `value`, `name`, `disabled`, `label`, and native-like validity methods. Fields have `label`, `hint` and `error` slots. Options use ordinary `option` and `optgroup` children. Range values use strings, with numerical `min` and `max` and an HTML `step`. |
| `al-checkbox`, `al-switch`, `al-radio`, `al-radio-group` | Use the default slot for text. The checkbox exposes `indeterminate`. Put exclusive radios with unique values directly inside the group and put the shared form name on the group. Arrow keys move and select. |
| `al-segment`, `al-segment-group`, `al-chip` | A standalone segment or chip toggles `selected`. Groups accept direct segments with unique values. Single selection uses `value` and arrow keys. Set `mode="multiple"` to use the `values` array and independently focusable toggle buttons. |
| `al-tabs`, `al-tab`, `al-nav-item` | Set `slot="tabs"` on direct tabs. Give each tab a unique `value` and its direct panel a matching `data-al-panel`. Arrow keys and Home/End automatically select. `orientation="vertical"` uses vertical arrows. Navigation destinations use `href` and optional `selected` for the current page. |
| `al-card`, `al-accordion`, `al-divider` | Card slots are `heading`, default body, and `footer`. Its `emphasis` accepts `flat`, `raised`, or `outlined`. Accordion uses `summary` and default content. Dividers support vertical and horizontal orientation and an optional `decorative` flag. |
| `al-alert`, `al-badge`, `al-progress`, `al-avatar` | Alerts and badges accept `tone="info|success|neutral|error"`. Use alert text to communicate the status. For dynamic messages set `announce="polite"` or `"assertive"` on an existing alert before updating content. Progress uses `label`, optional `value`, and `max`. Avatar exposes `initials`, optional `src`, `size`, and an optional useful `label`. |
| `al-menu`, `al-menu-item`, `al-tooltip`, `al-dialog` | Place a button in the menu’s `trigger` slot and commands in the default slot. Menus support Arrow keys, Home/End, Escape and outside dismissal. Tooltips use `content` with a native trigger, and provide supplemental information. Dialogs expose `open`, `modal`, and `showModal()` / `close()` with `title`, `description`, and `footer` slots. |

HTML boolean attributes are true by presence. Use `element.disabled = false` or remove the attribute. Text input events bubble as the user edits, and change events cross the shadow boundary on commit. Property assignments are silent. Menu and dialog activation preserve native keyboard behavior where their controls provide it. Keep button and link content free of nested interactive elements. Use a visible label or a supported accessible name on every field and control.

See the generated manifest at `@hawk2/alula/custom-elements.json` for slots, attributes and parts. The browser support target requires Custom Elements, Shadow DOM, native dialogs, and `ElementInternals`. See the [release review](release-review.md) for the tested browser matrix.
