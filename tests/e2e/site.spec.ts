import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const ORDER_URL = 'https://www.gyrobosslfp.com/order';

/** A menu item heading, scoped to #menu so favorites cards don't collide. */
const menuHeading = (page: Page, name: string) =>
  page.locator('#menu').getByRole('heading', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('page shell', () => {
  test('renders the hero headline and the primary CTA', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Eat Like\s*A Boss\./);
    await expect(
      page.getByRole('banner').getByRole('link', { name: /order online/i }),
    ).toHaveAttribute('href', ORDER_URL);
  });

  test('points every Order Online instance at the provider in a new tab', async ({ page }) => {
    const links = page.getByRole('link', { name: /order online/i });
    await expect(links).toHaveCount(3); // header, footer, floating button

    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', ORDER_URL);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('exposes the phone number as a tel: link', async ({ page }) => {
    await expect(
      page.getByRole('banner').getByRole('link', { name: '(206) 913-2931' }),
    ).toHaveAttribute('href', 'tel:12069132931');
  });

  test('publishes Restaurant structured data including the menu', async ({ page }) => {
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(raw!);

    expect(data['@type']).toBe('Restaurant');
    expect(data.telephone).toBe('(206) 913-2931');
    expect(data.address.postalCode).toBe('98155');
    expect(data.hasMenu.hasMenuSection).toHaveLength(7);
  });
});

test.describe('menu tabs', () => {
  test('opens on Sandwiches with the other panels hidden', async ({ page }) => {
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(7);
    await expect(page.getByRole('tab', { name: 'Sandwiches', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    // Scoped to #menu: "Gyro Sandwich" is also a House Favorites card.
    await expect(menuHeading(page, 'Gyro Sandwich')).toBeVisible();
  });

  test('renders every category server-side so the full menu is crawlable', async ({ page }) => {
    // 47 items across 7 categories, present in the HTML even while hidden.
    await expect(page.locator('#menu [data-gb-add]')).toHaveCount(47);
  });

  test('switches panels on click', async ({ page }) => {
    await page.getByRole('tab', { name: 'Drinks & Dessert', exact: true }).click();

    await expect(page.getByRole('tab', { name: 'Drinks & Dessert', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.getByRole('tab', { name: 'Sandwiches', exact: true })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    await expect(menuHeading(page, 'Baklava')).toBeVisible();
    await expect(menuHeading(page, 'Gyro Sandwich')).toBeHidden();
  });

  test('moves between tabs with arrow, Home and End keys', async ({ page }) => {
    const first = page.getByRole('tab', { name: 'Sandwiches', exact: true });
    await first.focus();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Vegan Sandwiches', exact: true })).toBeFocused();
    await expect(page.getByRole('tab', { name: 'Vegan Sandwiches', exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Drinks & Dessert', exact: true })).toBeFocused();

    // Wraps forward from the last tab back to the first.
    await page.keyboard.press('ArrowRight');
    await expect(first).toBeFocused();

    await page.keyboard.press('Home');
    await expect(first).toBeFocused();
  });

  test('keeps only the active tab in the tab order', async ({ page }) => {
    await expect(page.getByRole('tab', { name: 'Sandwiches', exact: true })).toHaveAttribute('tabindex', '0');
    await expect(page.getByRole('tab', { name: 'Salads', exact: true })).toHaveAttribute('tabindex', '-1');
  });
});

test.describe('cart counter', () => {
  test('increments every badge and announces the item', async ({ page }) => {
    const badges = page.locator('[data-gb-cart-count]');
    await expect(badges).toHaveCount(2); // header + floating button
    for (const badge of await badges.all()) {
      await expect(badge).toHaveText('0');
    }

    await page.getByRole('button', { name: 'Add Gyro Sandwich to cart' }).click();

    for (const badge of await badges.all()) {
      await expect(badge).toHaveText('1');
    }
    await expect(page.locator('#gb-cart-status')).toHaveText(
      'Gyro Sandwich added. 1 item in cart.',
    );

    await page.getByRole('button', { name: 'Add Kufta Sandwich to cart' }).click();
    await expect(page.locator('#gb-cart-status')).toHaveText(
      'Kufta Sandwich added. 2 items in cart.',
    );
  });

  test('counts additions made in a different category', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Gyro Sandwich to cart' }).click();
    await page.getByRole('tab', { name: 'Sides', exact: true }).click();
    await page.getByRole('button', { name: 'Add Lentil Soup to cart' }).click();

    await expect(page.locator('[data-gb-cart-count]').first()).toHaveText('2');
  });
});

test.describe('floating order button', () => {
  test('is hidden over the hero and revealed once it scrolls away', async ({ page }) => {
    const fab = page.locator('[data-gb-fab]');

    // Playwright counts an `opacity: 0` element as visible, so assert the two
    // things that actually matter: it is painted out, and it is inert (not
    // clickable, not focusable, not in the a11y tree).
    const opacity = () => fab.evaluate((el) => getComputedStyle(el).opacity);

    await expect(fab).toHaveAttribute('data-gb-fab', 'hidden');
    await expect(fab).toHaveAttribute('inert', '');
    await expect.poll(opacity).toBe('0');

    await page.locator('#visit').scrollIntoViewIfNeeded();
    await expect(fab).toHaveAttribute('data-gb-fab', 'shown');
    await expect(fab).not.toHaveAttribute('inert', '');
    await expect.poll(opacity).toBe('1');
    await expect(fab.getByRole('link', { name: /order online/i })).toBeVisible();

    // Returning to the top hides it again.
    await page.locator('#top').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, -5000);
    await expect(fab).toHaveAttribute('data-gb-fab', 'hidden');
    await expect.poll(opacity).toBe('0');
  });
});

test.describe('anchor navigation', () => {
  for (const [label, id] of [
    ['Menu', 'menu'],
    ['Gallery', 'gallery'],
    ['Visit', 'visit'],
  ] as const) {
    test(`the ${label} nav link jumps to #${id} clear of the sticky header`, async ({ page }) => {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));

      const headerBox = (await page.getByRole('banner').boundingBox())!;
      const targetBox = (await page.locator(`#${id}`).boundingBox())!;
      // The section must land below the sticky header, not under it.
      expect(targetBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 1);
    });
  }
});

test.describe('accessibility', () => {
  test('gives every content image alt text and marks decorative ones empty', async ({ page }) => {
    for (const img of await page.locator('img').all()) {
      await expect(img).toHaveAttribute('alt');
    }
    // The header logo sits inside a link that already names the brand.
    await expect(page.getByRole('banner').locator('img')).toHaveAttribute('alt', '');
  });

  test('offers a skip link as the first tab stop', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /skip to content/i })).toBeFocused();
  });

  test('has exactly one h1', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
  });
});
