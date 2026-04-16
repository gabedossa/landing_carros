export function initHeader(): void {
  const header = document.getElementById('header') as HTMLElement;
  const navToggle = document.getElementById('navToggle') as HTMLButtonElement;
  const nav = document.getElementById('nav') as HTMLElement;

  // Sticky header on scroll
  const handleScroll = (): void => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile nav toggle
  navToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close mobile nav when a link is clicked
  nav.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-label', 'Abrir menu');
      document.body.style.overflow = '';
    });
  });

  // Active link highlighting on scroll
  const sections = document.querySelectorAll<HTMLElement>('section[id]');

  const highlightNav = (): void => {
    const scrollY = window.scrollY + 80;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id') ?? '';
      const link = nav.querySelector<HTMLAnchorElement>(`.nav__link[href="#${id}"]`);

      if (scrollY >= top && scrollY < top + height) {
        nav.querySelectorAll('.nav__link').forEach((l) => l.classList.remove('active'));
        link?.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', highlightNav, { passive: true });
}
