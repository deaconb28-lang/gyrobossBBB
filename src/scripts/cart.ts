/**
 * Demo cart counter.
 *
 * The design specifies a single integer that every "+" increments and that both
 * cart badges (header, floating button) display. There is no real cart — the
 * ordering itself happens on the third-party provider.
 *
 * Deliberately not persisted: a fake count surviving a reload reads as a real
 * cart the customer then can't check out.
 */

const COUNT_SELECTOR = '[data-gb-cart-count]';
const ADD_SELECTOR = '[data-gb-add]';
const STATUS_ID = 'gb-cart-status';

export function initCart(root: Document | HTMLElement = document): void {
  let count = 0;

  const render = (announcement: string) => {
    for (const badge of root.querySelectorAll<HTMLElement>(COUNT_SELECTOR)) {
      badge.textContent = String(count);
    }
    const status = document.getElementById(STATUS_ID);
    if (status) status.textContent = announcement;
  };

  // Delegated so it covers "+" buttons in every category panel, including the
  // ones that are hidden on first paint.
  root.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLElement>(ADD_SELECTOR);
    if (!button) return;

    count += 1;
    const item = button.dataset.gbAdd?.trim() || 'Item';
    render(`${item} added. ${count} ${count === 1 ? 'item' : 'items'} in cart.`);
  });
}
