/**
 * Menu category tabs — the ARIA tabs pattern with arrow-key navigation.
 *
 * Every category's panel is rendered server-side and hidden with the `hidden`
 * attribute, so the whole menu is in the HTML for search engines and for
 * no-JS visitors. Switching tabs only flips `hidden`; because that moves the
 * panel out of `display: none`, the rows' staggered entrance animation
 * restarts on its own with no JS involvement.
 */

export function initMenuTabs(root: Document | HTMLElement = document): void {
  const tablist = root.querySelector<HTMLElement>('[data-gb-tablist]');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  if (tabs.length === 0) return;

  const panelFor = (tab: HTMLButtonElement): HTMLElement | null => {
    const id = tab.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  };

  const select = (next: HTMLButtonElement, { focus = false } = {}) => {
    for (const tab of tabs) {
      const selected = tab === next;
      tab.setAttribute('aria-selected', String(selected));
      // Roving tabindex: only the active tab is in the tab order.
      tab.tabIndex = selected ? 0 : -1;
      const panel = panelFor(tab);
      if (panel) panel.hidden = !selected;
    }
    if (focus) next.focus();
  };

  tablist.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const tab = target.closest<HTMLButtonElement>('[role="tab"]');
    if (tab && tabs.includes(tab)) select(tab);
  });

  tablist.addEventListener('keydown', (event) => {
    const current = tabs.findIndex((tab) => tab === document.activeElement);
    if (current === -1) return;

    let nextIndex: number | null = null;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (current + 1) % tabs.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = (current - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    select(tabs[nextIndex]!, { focus: true });
  });
}
