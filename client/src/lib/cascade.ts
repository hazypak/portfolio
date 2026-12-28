/**
 * The Work windows stick under each other, so a window's place on screen says
 * little about where it is in the page. These work out the scroll position at
 * which one window is pinned with nothing covering it.
 */
export function pinnedTop(item: HTMLElement): number {
  const list = item.parentElement!;
  const index = Array.prototype.indexOf.call(list.children, item);
  const style = getComputedStyle(item);
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  const top = list.getBoundingClientRect().top + window.scrollY;
  if (style.position === "sticky")
    return top + index * (item.offsetHeight + gap) - parseFloat(style.top);
  return item.getBoundingClientRect().top + window.scrollY - 76;
}

/** Scrolls to a site in the Work section. */
export function goToSite(id: string) {
  const item = document.querySelector<HTMLElement>(`[data-site="${id}"]`);
  if (item) window.scrollTo({ top: pinnedTop(item) });
}
