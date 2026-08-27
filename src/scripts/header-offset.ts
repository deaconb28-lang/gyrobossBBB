/**
 * Keeps `--gb-header-offset` in step with the sticky header's real height.
 *
 * The design's 80px `scroll-margin-top` assumes the ~86px desktop header. The
 * responsive header is two rows and taller, which would drop anchor targets
 * underneath it. Measuring beats maintaining a table of per-breakpoint numbers.
 */

export function initHeaderOffset(root: Document | HTMLElement = document): void {
  const header = root.querySelector<HTMLElement>('header');
  if (!header) return;

  const apply = () => {
    const height = Math.round(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--gb-header-offset', `${height}px`);
  };

  apply();

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(apply).observe(header);
  } else {
    window.addEventListener('resize', apply, { passive: true });
  }
}
