/** Runs once, a little before the element scrolls into view. */
export function whenNear(element: Element, run: () => void) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    run();
  }, { rootMargin: '200% 0px' });
  observer.observe(element);
}
