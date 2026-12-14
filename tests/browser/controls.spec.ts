import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const fill = async (page: import('@playwright/test').Page, markup: string) => {
  await page.goto('/fixture');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await page.locator('main').evaluate((main, html) => { main.innerHTML = html; }, markup);
};

test('nested themes, density and OS preferences are independent', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await fill(page, `<section data-al-theme="dark" data-al-density="compact"><al-button>Dark compact</al-button>
    <div data-al-theme="light"><al-button>Light compact</al-button>
    <div data-al-theme="system" data-al-density="comfortable"><al-button>System comfortable</al-button></div></div></section>`);
  const buttons = page.getByRole('button');
  await expect(buttons.nth(0)).toHaveCSS('background-color', 'rgb(176, 194, 248)');
  await expect(buttons.nth(1)).toHaveCSS('background-color', 'rgb(52, 75, 128)');
  await expect(buttons.nth(1)).toHaveCSS('height', '32px');
  await expect(buttons.nth(2)).toHaveCSS('height', '48px');
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await expect(buttons.nth(2)).toHaveCSS('background-color', 'rgb(176, 194, 248)');
  await expect(buttons.nth(2)).toHaveCSS('transition-duration', '0s');
});

test('form validation, label activation, submission, reset and change counts', async ({ page }) => {
  await fill(page, `<form id="f">
    <label for="field">Team name</label><al-text-field name="team" id="field" required></al-text-field>
    <al-checkbox name="approval" value="yes">Approved</al-checkbox>
    <al-select name="level" label="Access"><option value="team">Team</option><option value="public">Public</option></al-select>
    <al-button type="submit" name="action" value="save">Save</al-button><al-button type="reset">Reset</al-button>
    </form><output></output>`);
  await page.locator('form').evaluate((form: HTMLFormElement) => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      document.querySelector('output')!.textContent = JSON.stringify([...new FormData(form, event.submitter)]);
    });
    form.addEventListener('change', () => form.dataset.changes = String(Number(form.dataset.changes ?? 0) + 1));
  });
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('output')).toBeEmpty();
  await page.locator('label[for=field]').click();
  const field = page.getByRole('textbox', { name: 'Team name' });
  await expect(field).toBeFocused();
  await field.fill('Alula');
  await page.getByRole('checkbox', { name: 'Approved' }).press('Space');
  await page.getByRole('combobox', { name: 'Access' }).selectOption('public');
  await expect(page.locator('form')).toHaveAttribute('data-changes', '3');
  await page.getByRole('button', { name: 'Save' }).press('Enter');
  await expect(page.locator('output')).toHaveText('[["team","Alula"],["approval","yes"],["level","public"],["action","save"]]');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(field).toHaveValue('');
  await expect(page.getByRole('checkbox')).not.toBeChecked();
  await expect(page.getByRole('combobox')).toHaveValue('team');
  await expect(page.locator('form')).toHaveAttribute('data-changes', '3');
});

test('mixed, disabled and invalid states keep independent semantics', async ({ page }) => {
  await fill(page, `<al-checkbox disabled checked>Mixed checklist</al-checkbox>
    <al-chip disabled selected>Active filter</al-chip>
    <al-text-field label="Email" invalid value="wrong"><span slot="error">Check the address.</span></al-text-field>`);
  await page.locator('al-checkbox').evaluate(element => { element.indeterminate = true; });
  const checkbox = page.getByRole('checkbox');
  await expect(checkbox).toBeDisabled();
  await expect(checkbox).toBeChecked({ indeterminate: true });
  const chip = page.getByRole('button');
  await expect(chip).toBeDisabled();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  const field = page.getByRole('textbox');
  await field.focus();
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription('Check the address.');
});

test('exclusive groups and tabs navigate with keyboard', async ({ page }) => {
  await fill(page, `<al-segment-group aria-label="Time" value="day" dir="rtl">
    <al-segment value="day">Day</al-segment><al-segment disabled value="week">Week</al-segment><al-segment value="month">Month</al-segment></al-segment-group>
    <form><al-radio-group name="plan" aria-label="Plan" required>
      <al-radio value="free" checked>Free</al-radio><al-radio value="pro">Pro</al-radio></al-radio-group></form>
    <al-tabs aria-label="Details"><al-tab slot="tabs" value="notes">Notes</al-tab><al-tab slot="tabs" value="files">Files</al-tab>
    <div data-al-panel="notes">Notes panel</div><div data-al-panel="files">Files panel</div></al-tabs>`);
  await page.getByRole('radio', { name: 'Day' }).press('ArrowLeft');
  await expect(page.getByRole('radio', { name: 'Month' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Month' })).toBeFocused();
  await page.getByRole('radio', { name: 'Free' }).press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
  expect(await page.locator('form').evaluate(form => new FormData(form).get('plan'))).toBe('pro');
  await page.getByRole('tab', { name: 'Notes' }).press('End');
  await expect(page.getByRole('tab', { name: 'Files' })).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Files' })).toBeVisible();
  await expect(page.getByRole('tabpanel', { name: 'Notes' })).toHaveCount(0);
});

test('nested menu, tooltip and modal dialog dismiss and restore focus', async ({ page }) => {
  await fill(page, `<button id="launch">Launch</button><al-dialog>
    <span slot="title">Review changes</span>
    <al-menu><button slot="trigger">Commands</button><al-menu-item>First command</al-menu-item><al-menu-item disabled>Unavailable</al-menu-item><al-menu-item>Last command</al-menu-item></al-menu>
    <al-tooltip content="Open help"><button>Help</button></al-tooltip></al-dialog>`);
  await page.locator('#launch').evaluate(button => button.addEventListener('click', () => document.querySelector('al-dialog')!.showModal()));
  await page.getByRole('button', { name: 'Launch' }).click();
  const dialog = page.getByRole('dialog', { name: 'Review changes' });
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: 'Commands' }).press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'First command' })).toBeFocused();
  await page.getByRole('menuitem', { name: 'First command' }).press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Last command' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Commands' })).toBeFocused();
  const help = page.getByRole('button', { name: 'Help' });
  await help.focus();
  await expect(help).toHaveAccessibleDescription('Open help');
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Launch' })).toBeFocused();
});

for (const theme of ['light', 'dark']) {
  test(`axe and layout on the ${theme} preview`, async ({ page }) => {
    await page.goto(`/?theme=${theme}`);
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(results.violations.map(violation => [violation.id, violation.nodes.map(node => node.target)])).toEqual([]);
    await page.setViewportSize({ width: 320, height: 750 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}

test('native range keyboard, quiet property changes and forced colors', async ({ page, browserName }) => {
  await fill(page, `<al-slider label="Level" min="0" max="100" step="5" value="50"></al-slider>
    <al-button variant="outline">Apply</al-button>`);
  const slider = page.getByRole('slider', { name: 'Level' });
  await slider.press('End');
  await expect(slider).toHaveValue('100');
  await slider.press('ArrowLeft');
  await expect(slider).toHaveValue('95');
  await page.locator('al-slider').evaluate(slider => {
    slider.addEventListener('change', () => slider.dataset.changed = 'true');
    slider.value = '52';
  });
  await expect(slider).toHaveValue('50');
  await expect(page.locator('al-slider')).not.toHaveAttribute('data-changed');
  if (browserName === 'chromium') {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.getByRole('button', { name: 'Apply' }).press('Tab');
    await slider.focus();
    await expect(slider).toHaveCSS('outline-style', 'solid');
  }
});

for (const theme of ['light', 'dark']) {
  test(`rendered button contrast across interaction states in ${theme} mode`, async ({ page }) => {
    await fill(page, `<section data-al-theme="${theme}" style="background:var(--al-color-surface);padding:16px">
      <al-button>Filled</al-button><al-button variant="tonal">Tonal</al-button>
      <al-button variant="outline">Outline</al-button></section>`);
    for (const label of ['Filled', 'Tonal', 'Outline']) {
      const button = page.getByRole('button', { name: label });
      const ratio = () => button.evaluate(element => {
        const style = getComputedStyle(element);
        const background = style.backgroundColor === 'rgba(0, 0, 0, 0)'
          ? getComputedStyle(document.querySelector('section')!).backgroundColor : style.backgroundColor;
        function luminance(color: string) {
          const channels = color.match(/\d+/g)!.slice(0, 3).map(Number).map(channel => {
            const srgb = channel / 255;
            return srgb <= .04045 ? srgb / 12.92 : ((srgb + .055) / 1.055) ** 2.4;
          });
          return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
        }
        const pair = [luminance(style.color), luminance(background)];
        return (Math.max(...pair) + .05) / (Math.min(...pair) + .05);
      });
      expect(await ratio()).toBeGreaterThanOrEqual(4.5);
      await button.hover();
      expect(await ratio()).toBeGreaterThanOrEqual(4.5);
      await page.mouse.down();
      expect(await ratio()).toBeGreaterThanOrEqual(4.5);
      await page.mouse.up();
      await page.mouse.move(0, 0);
    }
  });
}

test('connected corners adapt to position, press and RTL', async ({ page }) => {
  await fill(page, `<al-segment-group aria-label="Layout" value="daily" dir="rtl">
    <al-segment value="daily">Daily</al-segment><al-segment value="weekly">Weekly</al-segment><al-segment value="monthly">Monthly</al-segment>
  </al-segment-group><al-segment-group aria-label="Single"><al-segment value="only">Only</al-segment></al-segment-group>`);
  const first = page.getByRole('radio', { name: 'Daily' });
  const middle = page.getByRole('radio', { name: 'Weekly' });
  const last = page.getByRole('radio', { name: 'Monthly' });
  const only = page.getByRole('radio', { name: 'Only' });
  await expect(first).toHaveCSS('border-top-right-radius', '24px');
  await expect(first).toHaveCSS('border-top-left-radius', '6px');
  await expect(last).toHaveCSS('border-top-left-radius', '24px');
  await expect(only).toHaveCSS('border-top-right-radius', '24px');
  await expect(only).toHaveCSS('border-top-left-radius', '24px');
  await middle.hover();
  await page.mouse.down();
  await expect(middle).toHaveCSS('border-top-left-radius', '0px');
  await expect(middle).toHaveCSS('border-top-right-radius', '0px');
  await page.mouse.up();
  await expect(middle).toBeChecked();
});

for (const theme of ['light', 'dark']) {
  test(`softened field outline and icon remain distinct in ${theme} mode`, async ({ page }) => {
    await page.goto(`/?theme=${theme}`);
    await expect(page.locator('[data-icon=plus][style]')).toBeVisible();
    const ratios = await page.evaluate(() => {
      const field = document.querySelector('al-text-field')!.shadowRoot!.querySelector('input')!;
      const icon = document.querySelector('[data-icon=plus]')!;
      const iconButton = document.querySelector('al-icon-button')!.shadowRoot!.querySelector('button')!;
      const context = document.createElement('canvas').getContext('2d')!;
      function luminance(color: string) {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const pixel = context.getImageData(0, 0, 1, 1).data;
        const channels = Array.from(pixel.slice(0, 3), channel => {
          const srgb = channel / 255;
          return srgb <= .04045 ? srgb / 12.92 : ((srgb + .055) / 1.055) ** 2.4;
        });
        return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
      }
      function contrast(foreground: string, background: string) {
        const pair = [luminance(foreground), luminance(background)];
        return (Math.max(...pair) + .05) / (Math.min(...pair) + .05);
      }
      const fieldStyle = getComputedStyle(field);
      return {
        field: contrast(fieldStyle.borderTopColor, fieldStyle.backgroundColor),
        icon: contrast(getComputedStyle(icon).backgroundColor, getComputedStyle(iconButton).backgroundColor),
      };
    });
    expect(ratios.field).toBeGreaterThanOrEqual(3);
    expect(ratios.icon).toBeGreaterThanOrEqual(3);
  });
}

test('select respects native option defaults and successful form values', async ({ page }) => {
  await fill(page, `<form><al-select name="plan" label="Plan" required>
    <optgroup label="Retired plans" disabled><option value="retired">Retired</option></optgroup>
    <option value="free">Free</option><option value="pro">Pro</option>
  </al-select></form>`);
  const select = page.getByRole('combobox', { name: 'Plan' });
  await expect(select).toHaveValue('free');
  await select.selectOption('pro');
  const form = page.locator('form');
  expect(await form.evaluate(form => new FormData(form).get('plan'))).toBe('pro');
  await page.locator('al-select > option[value=pro]').evaluate(option => option.setAttribute('disabled', ''));
  await expect.poll(() => form.evaluate(form => new FormData(form).has('plan'))).toBe(false);
  await form.evaluate(form => form.reset());
  await expect(select).toHaveValue('free');
  expect(await form.evaluate(form => new FormData(form).get('plan'))).toBe('free');
});

test('tabs keep unique relationships after insertion and disabling', async ({ page }) => {
  await fill(page, `<al-tabs aria-label="Dynamic pages">
    <al-tab value="one" slot="tabs">One</al-tab><al-tab value="two" slot="tabs">Two</al-tab>
    <div data-al-panel="one">First panel</div><div data-al-panel="two">Second panel</div></al-tabs>`);
  await expect(page.getByRole('tabpanel', { name: 'One' })).toBeVisible();
  await page.locator('al-tabs').evaluate(tabs => {
    tabs.insertAdjacentHTML('afterbegin', '<al-tab value="zero" slot="tabs">Zero</al-tab><div data-al-panel="zero">New panel</div>');
  });
  const zero = page.getByRole('tab', { name: 'Zero' });
  const one = page.getByRole('tab', { name: 'One' });
  await expect(zero).toHaveAttribute('aria-controls', /.+/);
  expect(await zero.getAttribute('id')).not.toBe(await one.getAttribute('id'));
  expect(await zero.getAttribute('aria-controls')).not.toBe(await one.getAttribute('aria-controls'));
  await zero.click();
  await expect(page.getByRole('tabpanel', { name: 'Zero' })).toBeVisible();
  await zero.evaluate(tab => { (tab as HTMLElement & { disabled: boolean }).disabled = true; });
  await expect(zero).toHaveAttribute('aria-disabled', 'true');
  await expect(zero).toHaveAttribute('tabindex', '-1');
  await expect(page.getByRole('tabpanel', { name: 'One' })).toBeVisible();
});

for (const direction of ['ltr', 'rtl']) {
  test(`command menu stays within the viewport in ${direction}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 360 });
    await fill(page, `<al-menu dir="${direction}" style="position:fixed;bottom:8px;${direction === 'ltr' ? 'right' : 'left'}:8px">
      <button slot="trigger">Open</button><al-menu-item>Manage workspace settings</al-menu-item><al-menu-item>Export data</al-menu-item>
    </al-menu>`);
    await page.getByRole('button', { name: 'Open' }).press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Manage workspace settings' })).toBeFocused();
    const menu = await page.getByRole('menu').boundingBox();
    const trigger = await page.getByRole('button', { name: 'Open' }).boundingBox();
    expect(menu!.x).toBeGreaterThanOrEqual(7);
    expect(menu!.x + menu!.width).toBeLessThanOrEqual(353);
    expect(menu!.y + menu!.height).toBeLessThan(trigger!.y);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open' })).toBeFocused();
  });
}

test('required radio groups reconcile disabled and removed options', async ({ page }) => {
  await fill(page, `<form><al-radio-group required name="plan" aria-label="Plan">
    <al-radio value="one" checked>One</al-radio><al-radio value="two">Two</al-radio>
  </al-radio-group></form>`);
  const form = page.locator('form');
  const valid = () => form.evaluate(form => form.checkValidity());
  await expect.poll(valid).toBe(true);
  await page.locator('al-radio[value=one]').evaluate(radio => radio.setAttribute('disabled', ''));
  await expect.poll(valid).toBe(false);
  expect(await form.evaluate(form => new FormData(form).has('plan'))).toBe(false);
  await page.getByRole('radio', { name: 'Two' }).click();
  expect(await valid()).toBe(true);
  await page.locator('al-radio-group').evaluate(group => group.replaceChildren());
  await expect.poll(valid).toBe(false);
  expect(await form.evaluate(form => new FormData(form).has('plan'))).toBe(false);
});

test('Enter in a shadow field submits its owning form through the default submit button', async ({ page }) => {
  await fill(page, `<form id="search">
    <al-text-field name="q" label="Search" required></al-text-field><output></output>
  </form><al-button type="submit" form="search" name="action" value="find">Find</al-button>`);
  await page.locator('form').evaluate(form => form.addEventListener('submit', event => {
    event.preventDefault();
    form.querySelector('output')!.textContent = JSON.stringify([...new FormData(form, event.submitter)]);
  }));
  const field = page.getByRole('textbox', { name: 'Search' });
  await field.press('Enter');
  await expect(page.locator('output')).toBeEmpty();
  await field.fill('Alula');
  await field.press('Enter');
  await expect(page.locator('output')).toHaveText('[["q","Alula"],["action","find"]]');
});

test('menu commands remain clickable beyond a clipping ancestor', async ({ page }) => {
  await fill(page, `<div style="overflow:hidden;height:40px;width:80px">
    <al-menu><button slot="trigger">Options</button><al-menu-item>Run command</al-menu-item></al-menu>
  </div><output></output>`);
  await page.locator('al-menu-item').evaluate(item => {
    item.addEventListener('click', () => { document.querySelector('output')!.textContent = 'Command ran'; });
  });
  await page.getByRole('button', { name: 'Options' }).click();
  await page.getByRole('menuitem', { name: 'Run command' }).click();
  await expect(page.locator('output')).toHaveText('Command ran');
  await expect(page.getByRole('button', { name: 'Options' })).toBeFocused();
});

test('nested modals restore focus one dialog at a time', async ({ page }) => {
  await fill(page, `<button id="launch">Launch settings</button><al-dialog id="outer" aria-label="Settings">
    <button id="edit">Edit account</button><al-dialog id="inner" aria-label="Account"><button autofocus>Account action</button></al-dialog>
  </al-dialog>`);
  await page.locator('main').evaluate(main => {
    main.querySelector('#launch')!.addEventListener('click', () => main.querySelector('al-dialog#outer')!.showModal());
    main.querySelector('#edit')!.addEventListener('click', () => main.querySelector('al-dialog#inner')!.showModal());
  });
  await page.getByRole('button', { name: 'Launch settings' }).click();
  await page.getByRole('button', { name: 'Edit account' }).click();
  await expect(page.getByRole('button', { name: 'Account action' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Account' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Edit account' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Settings' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Launch settings' })).toBeFocused();
});

test('replacing and editing an externally associated label updates the accessible name', async ({ page }) => {
  await fill(page, '<label for="alias">Old label</label><al-text-field id="alias"></al-text-field>');
  await expect(page.getByRole('textbox', { name: 'Old label' })).toBeVisible();
  await page.locator('label[for=alias]').evaluate(label => { label.outerHTML = '<label for="alias"><span>New label</span></label>'; });
  await expect(page.getByRole('textbox', { name: 'New label' })).toBeVisible();
  await page.locator('label[for=alias] span').evaluate(label => { label.firstChild!.textContent = 'Updated label'; });
  await expect(page.getByRole('textbox', { name: 'Updated label' })).toBeVisible();
});
