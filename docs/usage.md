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

## Install the candidate in another project

Build the same file layout Alula will distribute and pack the component and CSS packages.

```sh
bun install --frozen-lockfile
bun run build
mkdir -p artifacts
(cd packages/alula && bun pm pack --destination ../../artifacts)
(cd packages/css && bun pm pack --destination ../../artifacts)
```

From your application directory, install Lit 3 and the tarballs. Replace `/path/to/alula` with the source checkout.

```sh
bun add lit@3.3.3 /path/to/alula/artifacts/hawk2-alula-1.0.0-rc.1.tgz /path/to/alula/artifacts/hawk2-alula-css-1.0.0-rc.1.tgz
```

With a package-aware CSS resolver, load both imports in your entry module.

```js
import '@hawk2/alula-css/styles.css';
import '@hawk2/alula/register';
```

In a static HTML app, serve the packaged CSS with a stylesheet link and map the emitted JS modules and Lit’s browser imports in an import map. The [preview server](../apps/playground/server.ts) and [preview HTML](../apps/playground/index.html) provide a working example. If your application only needs styles, install the CSS package alone and omit the registration import.

## Read and validate a form

```html
<form id="preferences" data-al-theme="system">
  <al-text-field name="displayName" label="Display name" required>
    <span slot="hint">Shown to other workspace members.</span>
    <span slot="error">Choose a different display name.</span>
  </al-text-field>
  <al-select name="role" label="Workspace role" required>
    <option value="">Choose a role</option>
    <option value="designer">Designer</option>
    <option value="engineer">Engineer</option>
  </al-select>
  <al-radio-group name="digest" aria-label="Digest frequency" required>
    <al-radio value="daily">Daily</al-radio>
    <al-radio value="weekly" checked>Weekly</al-radio>
  </al-radio-group>
  <al-checkbox name="reminders" value="yes">Send reminders</al-checkbox>
  <al-button type="submit">Save preferences</al-button>
  <al-button type="reset" variant="outline">Reset</al-button>
</form>
<output id="status" aria-live="polite"></output>
```

```js
const form = document.querySelector('#preferences');
const status = document.querySelector('#status');
form.addEventListener('submit', event => {
  event.preventDefault();
  const preferences = Object.fromEntries(new FormData(form, event.submitter));
  status.textContent = 'Saved preferences for ' + preferences.displayName + '.';
});
```

Use `input` to respond during edits and `change` for committed edits. Read `element.value` for fields and `element.checked` for checkboxes and switches. Set `field.invalid = true` to display its error slot and call `field.setCustomValidity(message)` to supply the native validation message. Clear the presentation state and call `field.setCustomValidity('')` after correction. For external labels, give the custom element an ID and point the label’s `for` attribute at it.

## Open a modal dialog

```html
<al-button id="settings-trigger" variant="tonal">Workspace settings</al-button>
<al-dialog id="settings-dialog">
  <span slot="title">Workspace settings</span>
  <p slot="description">Choose how you receive workspace updates.</p>
  <al-switch checked>Email summary</al-switch>
  <al-button id="settings-done" slot="footer">Done</al-button>
</al-dialog>
```

```js
const dialog = document.querySelector('#settings-dialog');
document.querySelector('#settings-trigger').addEventListener('click', () => dialog.showModal());
document.querySelector('#settings-done').addEventListener('click', () => dialog.close());
```

Give each dialog a title and explicit close action. Escape requests cancellation. Listen for `cancel` on the dialog and call `preventDefault()` to keep it open when needed. For commands such as Rename or Archive, use `al-menu` with a button in its `trigger` slot and `al-menu-item` children.

## Apply a local theme

```html
<article class="workspace" data-al-theme="dark" data-al-density="compact">
  <al-button variant="tonal">Compact dark action</al-button>
</article>
```

```css
.workspace {
  --al-font-interface: system-ui, sans-serif;
  --al-card-radius: var(--al-radius-24);
}

.workspace al-button::part(label) {
  font-weight: 700;
}
```

Set `data-al-theme="system"` to follow the OS and `data-al-density="comfortable"` for roomier controls. Use component custom properties for colors or geometry and use `::part()` for the documented internal parts. Retest color pairings and keyboard focus in both themes when customizing the palette.

## Try the packages with Talon

Build Alula and point its package smoke test at an existing Talon checkout.

```sh
bun run build
ALULA_TALON_ROOT=/path/to/talon bun run test:pack
```

The smoke test installs the five tarballs into a clean vanilla consumer and mounts an Alula control into a copy of Talon’s HTML. Use the release-candidate tarballs for Talon integration. The [release review](release-review.md) tracks the separate public stable gates.
