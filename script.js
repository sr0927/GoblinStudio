const root = document.documentElement;
const body = document.body;
const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('[data-menu-toggle]');
const menu = document.querySelector('[data-menu]');
const navLinks = [...document.querySelectorAll('.primary-nav a')];
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = motionQuery.matches;
const solidHeader = header?.dataset.header === 'solid';

root.classList.add('js');
if (!reduceMotion) root.classList.add('motion-enabled');

function setHeaderState() {
  header?.classList.toggle('scrolled', solidHeader || window.scrollY > 36);
}

function closeMenu() {
  if (!menuButton || !menu) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', '開啟選單');
  menu.classList.remove('open');
  body.classList.remove('menu-open');
}

menuButton?.addEventListener('click', () => {
  const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(willOpen));
  menuButton.setAttribute('aria-label', willOpen ? '關閉選單' : '開啟選單');
  menu?.classList.toggle('open', willOpen);
  body.classList.toggle('menu-open', willOpen);
});

navLinks.forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 820) closeMenu();
});

let scrollFramePending = false;
window.addEventListener('scroll', () => {
  if (scrollFramePending) return;
  scrollFramePending = true;
  window.requestAnimationFrame(() => {
    setHeaderState();
    scrollFramePending = false;
  });
}, { passive: true });
setHeaderState();

const staggerGroups = document.querySelectorAll(
  '.service-grid, .service-list, .education-list, .values-grid, .testimonial-page-grid, .collab-gallery'
);
staggerGroups.forEach((group) => {
  [...group.children].forEach((element, index) => {
    if (!element.classList.contains('reveal')) return;
    element.style.setProperty('--reveal-delay', `${Math.min(index * 75, 300)}ms`);
  });
});

function startRevealAnimations() {
  const revealElements = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('visible'));
    return;
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });

  revealElements.forEach((element) => revealObserver.observe(element));
}

function showPage(loader) {
  root.classList.add('page-ready');
  body.removeAttribute('aria-busy');
  startRevealAnimations();

  if (!loader) return;
  loader.classList.add('is-leaving');
  window.setTimeout(() => loader.remove(), 620);
}

function hasSeenIntro() {
  try {
    const hasSeen = sessionStorage.getItem('goblin-studio-intro') === 'seen';
    sessionStorage.setItem('goblin-studio-intro', 'seen');
    return hasSeen;
  } catch {
    return false;
  }
}

function initPageLoad() {
  if (reduceMotion) {
    showPage(null);
    return;
  }

  const showLoader = !hasSeenIntro();
  let loader = null;
  const startedAt = performance.now();

  if (showLoader) {
    loader = document.createElement('div');
    loader.className = 'page-loader';
    loader.setAttribute('role', 'status');
    loader.setAttribute('aria-live', 'polite');
    loader.innerHTML = `
      <div class="loader-inner">
        <img class="loader-logo" src="asset/logo.png" alt="" width="96" height="96">
        <p>小綠老師個人工作室</p>
        <span>SOFTWARE · METAL · MODELING</span>
        <i aria-hidden="true"><b></b></i>
      </div>`;
    body.prepend(loader);
    body.setAttribute('aria-busy', 'true');
  } else {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => showPage(null));
    });
    return;
  }

  const finish = () => {
    const minimumDisplay = loader ? 720 : 0;
    const remaining = Math.max(0, minimumDisplay - (performance.now() - startedAt));
    window.setTimeout(() => showPage(loader), remaining);
  };

  if (document.readyState === 'complete') finish();
  else window.addEventListener('load', finish, { once: true });
}

initPageLoad();

const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();
