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
