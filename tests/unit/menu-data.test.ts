import { describe, expect, it } from 'vitest';
import raw from '../../src/data/menu.json';
import { categorySlug, menu, validateMenu, MenuDataError } from '../../src/data/menu';

describe('menu.json', () => {
  it('matches the categories and ordering from the design handoff', () => {
    expect(menu.categories.map((c) => c.name)).toEqual([
      'Sandwiches',
      'Vegan Sandwiches',
      'Salads',
      'Plates',
      'Sides',
      'Kids',
      'Drinks & Dessert',
    ]);
  });

  it('carries every item from the prototype', () => {
    const total = menu.categories.reduce((sum, c) => sum + c.items.length, 0);
    expect(total).toBe(47);
  });

  it('prices every item as a two-decimal string', () => {
    for (const category of menu.categories) {
      for (const item of category.items) {
        expect(item.price, `${category.name} / ${item.name}`).toMatch(/^\d+\.\d{2}$/);
      }
    }
  });

  it('keeps the three House Favorites prices in step with the menu', () => {
    const priceOf = (name: string) =>
      menu.categories.flatMap((c) => c.items).find((i) => i.name === name)?.price;

    expect(priceOf('Gyro Sandwich')).toBe('9.99');
    expect(priceOf('Falafel Salad')).toBe('13.99');
    expect(priceOf('Kabab Plate')).toBe('18.99');
  });

  it('produces a unique, DOM-safe slug per category', () => {
    const slugs = menu.categories.map((c) => categorySlug(c.name));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(categorySlug('Drinks & Dessert')).toBe('drinks-and-dessert');
  });
});

describe('validateMenu', () => {
  const clone = () => structuredClone(raw) as any;

  it('accepts the shipped data unchanged', () => {
    expect(() => validateMenu(raw)).not.toThrow();
  });

  it.each([
    ['a non-object root', 'nope'],
    ['a missing categories array', {}],
    ['an empty categories array', { categories: [] }],
  ])('rejects %s', (_label, input) => {
    expect(() => validateMenu(input)).toThrow(MenuDataError);
  });

  it('rejects a price that is not a two-decimal string', () => {
    const bad = clone();
    bad.categories[0].items[0].price = '10';
    expect(() => validateMenu(bad)).toThrow(/price must be a decimal string/);
  });

  it('rejects a category with no items', () => {
    const bad = clone();
    bad.categories[1].items = [];
    expect(() => validateMenu(bad)).toThrow(/non-empty "items" array/);
  });

  it('rejects a duplicate item within a category', () => {
    const bad = clone();
    bad.categories[0].items.push({ ...bad.categories[0].items[0] });
    expect(() => validateMenu(bad)).toThrow(/duplicate item/);
  });

  it('names the offending path in the error', () => {
    const bad = clone();
    bad.categories[2].items[1].name = '';
    expect(() => validateMenu(bad)).toThrow(/categories\[2\]\.items\[1\]\.name/);
  });
});
