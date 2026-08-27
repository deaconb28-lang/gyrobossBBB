/**
 * Floating "Order Online" button reveal.
 *
 * The design's rule is "shown once the hero's bottom is above 60% of the
 * viewport". Expressed as an IntersectionObserver (per the handoff's note to
 * prefer one over a scroll listener): shrink the root's bottom edge by 40% of
 * the viewport, and the hero stops intersecting at exactly that moment.
 */

export function initOrderFab(root: Document | HTMLElement = document): void {
  const fab = root.querySelector<HTMLElement>('[data-gb-fab]');
  const hero = document.getElementById('top');
  if (!fab || !hero) return;

  const show = (visible: boolean) => {
    fab.dataset.gbFab = visible ? 'shown' : 'hidden';
    // Keep it out of the tab order and off the a11y tree while invisible —
    // the same CTA is already in the header.
    fab.inert = !visible;
  };

  if (!('IntersectionObserver' in window)) {
    show(true); // No observer support: better always-on than never.
    return;
  }

  const observer = new IntersectionObserver(
    ([entry]) => show(!entry!.isIntersecting),
    { rootMargin: '0px 0px -40% 0px', threshold: 0 },
  );

  observer.observe(hero);
}
