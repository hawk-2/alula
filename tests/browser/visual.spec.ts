import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

for (const theme of ['light', 'dark']) {
  test(`reviewed preview screenshot in ${theme} mode`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' || !process.env.ALULA_VISUAL, 'The reference uses Chromium with the capture host fonts.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/?theme=${theme}`);
    await page.locator('[data-icon=plus][style]').waitFor();
    const icon = await page.request.get('/modules/alula-icons/svg/plus.svg');
    expect(icon.ok()).toBe(true);
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
    const actual = await page.screenshot({ animations: 'disabled', fullPage: true });
    const reference = await import('node:fs/promises').then(fs => fs.readFile(resolve(`docs/images/alula-${theme}.png`)));
    expect(actual.equals(reference)).toBe(true);
  });
}

for (const theme of ['light', 'dark']) {
  test(`focus and overlay state baselines in ${theme} mode`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' || !process.env.ALULA_VISUAL, 'The reference uses Chromium with the capture host fonts.');
    await page.setViewportSize({ width: 640, height: 400 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/fixture');
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.locator('main').evaluate((main, scheme) => {
      document.documentElement.dataset.alTheme = scheme;
      main.innerHTML = `<div style="max-width:360px;margin:32px auto">
        <al-text-field label="Workspace name" value="Design studio" invalid>
          <span slot="error">That workspace name is already taken.</span>
        </al-text-field>
        <al-button id="launch" style="margin-top:20px">Open settings</al-button>
        <al-dialog id="settings">
          <span slot="title">Workspace settings</span>
          <p slot="description">Manage the workspace name and notifications.</p>
        </al-dialog>
      </div>`;
      main.querySelector('#launch')!.addEventListener('click', () => main.querySelector('al-dialog')!.showModal());
    }, theme);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('textbox', { name: 'Workspace name' })).toBeFocused();
    await expect(page).toHaveScreenshot(`focused-error-${theme}.png`, { animations: 'disabled' });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Workspace settings' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close' })).toHaveCSS('border-top-left-radius', '999px');
    await expect(page).toHaveScreenshot(`open-dialog-${theme}.png`, { animations: 'disabled' });
  });
}
