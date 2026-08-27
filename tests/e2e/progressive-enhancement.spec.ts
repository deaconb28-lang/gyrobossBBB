import { expect, test } from '@playwright/test';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows every category at once, each under its own heading', async ({ page }) => {
    await page.goto('/');

    // The tab bar is inert without JS, so it is hidden.
    await expect(page.getByRole('tablist')).toBeHidden();

    // All seven panels are visible, each labelled.
    const panels = page.locator('[role="tabpanel"]');
    await expect(panels).toHaveCount(7);
    for (const panel of await panels.all()) {
      await expect(panel).toBeVisible();
    }

    // Each panel is labelled by the heading that only the <noscript> CSS reveals.
    await expect(page.locator('#menu .panel-label')).toHaveCount(7);
    await expect(page.locator('#menu .panel-label').last()).toBeVisible();
    await expect(page.locator('#menu [data-gb-add]')).toHaveCount(47);
  });

  test('keeps the ordering link and phone number usable', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('banner').getByRole('link', { name: /order online/i }),
    ).toHaveAttribute('href', 'https://www.gyrobosslfp.com/order');
    await expect(
      page.getByRole('banner').getByRole('link', { name: '(206) 913-2931' }),
    ).toBeVisible();
  });
});

test.describe('reduced motion', () => {
  test('parks the marquee and still renders the menu rows opaque', async ({ page }) => {
    // Emulated explicitly rather than via `test.use({ reducedMotion })`, which
    // does not reach the page in this Playwright version.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect
      .poll(() => page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
      .toBe(true);

    const track = page.locator('.tape .track, [class*="track"]').first();
    await expect(track).toHaveCSS('animation-name', 'none');

    // The row entrance animation uses `both` fill; if it were suppressed
    // mid-flight the rows would be stuck at opacity 0.
    const firstRow = page.locator('#menu [role="tabpanel"]:not([hidden]) article').first();
    await expect(firstRow).toHaveCSS('opacity', '1');
  });
});

test.describe('layout', () => {
  for (const width of [320, 390, 768, 1280]) {
    test(`does not scroll horizontally at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  }
});
