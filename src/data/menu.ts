/**
 * Typed, validated access to the menu.
 *
 * `menu.json` is the staff-editable file. This module validates it at build
 * time so a malformed edit fails the build rather than shipping a broken page.
 */

import raw from './menu.json';

export interface MenuItem {
  name: string;
  price: string;
  description?: string;
}

export interface MenuCategory {
  name: string;
  items: MenuItem[];
}

export interface Menu {
  categories: MenuCategory[];
}

/** Prices are plain decimal strings, e.g. "9.99" or "2.25". */
const PRICE = /^\d+\.\d{2}$/;

export class MenuDataError extends Error {
  constructor(message: string) {
    super(`menu.json: ${message}`);
    this.name = 'MenuDataError';
  }
}

/**
 * Validates the shape and contents of the menu data.
 * Throws `MenuDataError` on the first problem, naming the exact path.
 */
export function validateMenu(data: unknown): Menu {
  if (typeof data !== 'object' || data === null) {
    throw new MenuDataError('expected an object at the root');
  }

  const { categories } = data as { categories?: unknown };
  if (!Array.isArray(categories) || categories.length === 0) {
    throw new MenuDataError('expected a non-empty "categories" array');
  }

  const seenCategories = new Set<string>();

  const parsed = categories.map((category, ci) => {
    const at = `categories[${ci}]`;
    if (typeof category !== 'object' || category === null) {
      throw new MenuDataError(`${at} is not an object`);
    }

    const { name, items } = category as { name?: unknown; items?: unknown };
    if (typeof name !== 'string' || name.trim() === '') {
      throw new MenuDataError(`${at}.name must be a non-empty string`);
    }
    if (seenCategories.has(name)) {
      throw new MenuDataError(`duplicate category name "${name}"`);
    }
    seenCategories.add(name);

    if (!Array.isArray(items) || items.length === 0) {
      throw new MenuDataError(`${at} ("${name}") must have a non-empty "items" array`);
    }

    const seenItems = new Set<string>();

    const parsedItems = items.map((item, ii): MenuItem => {
      const itemAt = `${at}.items[${ii}]`;
      if (typeof item !== 'object' || item === null) {
        throw new MenuDataError(`${itemAt} is not an object`);
      }

      const { name: itemName, price, description } = item as {
        name?: unknown;
        price?: unknown;
        description?: unknown;
      };

      if (typeof itemName !== 'string' || itemName.trim() === '') {
        throw new MenuDataError(`${itemAt}.name must be a non-empty string`);
      }
      if (seenItems.has(itemName)) {
        throw new MenuDataError(`duplicate item "${itemName}" in category "${name}"`);
      }
      seenItems.add(itemName);

      if (typeof price !== 'string' || !PRICE.test(price)) {
        throw new MenuDataError(
          `${itemAt} ("${itemName}").price must be a decimal string like "9.99", got ${JSON.stringify(price)}`,
        );
      }
      if (description !== undefined && typeof description !== 'string') {
        throw new MenuDataError(`${itemAt} ("${itemName}").description must be a string when present`);
      }

      return description ? { name: itemName, price, description } : { name: itemName, price };
    });

    return { name, items: parsedItems };
  });

  return { categories: parsed };
}

/** A stable, URL/DOM-safe id for a category — used for tab/panel wiring. */
export function categorySlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const menu: Menu = validateMenu(raw);

/** The tab selected on first paint, per the design handoff. */
export const defaultCategory: string = menu.categories[0]!.name;
