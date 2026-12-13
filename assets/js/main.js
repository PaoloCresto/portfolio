/* Navigazione tra le sezioni: salto con transizione "iride", hash, voce attiva, menu mobile. */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sections = [...document.querySelectorAll('main > section[id]')];
const ids = new Set(sections.map((s) => s.id));
const menu = document.getElementById('menu');

let jumping = false;
let current = sections[0] ? sections[0].id : 'home';

/* Segnala alle altre sezioni (nav e pulsante MENU) che non sono quella in vista. */
function setCurrent(id) {
  current = id;
  sections.forEach((s) => {
    const live = s.id === id;
    s.querySelectorAll('.site-nav, .menu-btn').forEach((el) => { el.inert = !live; });
  });
  document.querySelectorAll('.menu-list a').forEach((a) => {
    if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function focusHeading(section) {
  const h = section.querySelector('h1, h2');
  if (!h) return;
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
}

function jump(section, push) {
  section.scrollIntoView({ behavior: 'instant', block: 'start' });
  if (push) history.pushState(null, '', `#${section.id}`);
  setCurrent(section.id);
  focusHeading(section);
}

function irisFrom(x, y) {
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement.style;
  root.setProperty('--iris-x', `${x}px`);
  root.setProperty('--iris-y', `${y}px`);
  root.setProperty('--iris-r', `${Math.ceil(r)}px`);
}

function go(section, event) {
  if (!document.startViewTransition || reduced.matches) {
    jump(section, true);
    return;
  }
  const rect = event.target.closest('a, button')?.getBoundingClientRect();
  const pointer = event.clientX || event.clientY;
  const x = pointer ? event.clientX : rect ? rect.left + rect.width / 2 : innerWidth / 2;
  const y = pointer ? event.clientY : rect ? rect.top + rect.height / 2 : innerHeight / 2;
  irisFrom(x, y);
  jumping = true;
  const t = document.startViewTransition(() => jump(section, true));
  t.finished.finally(() => { jumping = false; });
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const id = link.getAttribute('href').slice(1);
  if (!ids.has(id)) return;
  event.preventDefault();
  if (menu && menu.open) menu.close();
  go(document.getElementById(id), event);
});

/* Menu mobile */
document.querySelectorAll('[data-menu-open]').forEach((btn) => {
  btn.addEventListener('click', () => menu && menu.showModal());
});
if (menu) {
  menu.querySelector('[data-menu-close]').addEventListener('click', () => menu.close());
}

/* Sezione in vista: aggiorna hash (senza riempire la cronologia) e voce attiva. */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting || jumping) return;
    const id = entry.target.id;
    if (id === current) return;
    setCurrent(id);
    const hash = id === 'home' ? location.pathname + location.search : `#${id}`;
    history.replaceState(null, '', hash);
  });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach((s) => observer.observe(s));

window.addEventListener('popstate', () => {
  const id = location.hash.slice(1);
  const target = ids.has(id) ? document.getElementById(id) : sections[0];
  if (target) { target.scrollIntoView({ behavior: 'instant', block: 'start' }); setCurrent(target.id); }
});

const initial = ids.has(location.hash.slice(1)) ? location.hash.slice(1) : sections[0].id;
setCurrent(initial);
