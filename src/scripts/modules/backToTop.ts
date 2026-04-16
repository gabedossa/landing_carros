export function initBackToTop(): void {
  const btn = document.getElementById('backToTop') as HTMLAnchorElement | null;
  if (!btn) return;

  const toggle = (): void => {
    btn.classList.toggle('visible', window.scrollY > 400);
  };

  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
}
