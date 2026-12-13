/* Navigazione tra le sezioni: salto con transizione "iride", hash, voce attiva, menu mobile. */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sections = [...document.querySelectorAll('main > section[id]')];
const ids = new Set(sections.map((s) => s.id));
/* Stati di Competenze raggiungibili da hash: appartengono alla sezione #skills. */
const SKILL_STATES = new Set(['brand-design', 'personal-trainer']);
const skillsSection = document.getElementById('skills');
const html = document.documentElement;

function skillsState() { return skillsSection ? skillsSection.dataset.state : 'overview'; }
function hashFor(id) {
  if (id === 'skills' && skillsState() !== 'overview') return `#${skillsState()}`;
  return id === 'home' ? location.pathname + location.search : `#${id}`;
}

/* Cambia stato di Competenze con dissolvenza (View Transitions) e animazione ridotta se richiesto. */
function setSkillsState(state) {
  if (!skillsSection || skillsSection.dataset.state === state) return;
  const apply = () => {
    skillsSection.dataset.state = state;
    skillsSection.querySelectorAll('.sk-view').forEach((v) => { v.inert = v.dataset.view !== state; });
  };
  if (document.startViewTransition && !reduced.matches) document.startViewTransition(apply);
  else apply();
}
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

function jump(section, push, state) {
  if (section.id === 'skills') setSkillsState(state || 'overview');
  section.scrollIntoView({ behavior: 'instant', block: 'start' });
  if (push) history.pushState(null, '', state && state !== 'overview' ? `#${state}` : hashFor(section.id));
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

function go(section, event, state) {
  if (!document.startViewTransition || reduced.matches) {
    jump(section, true, state);
    return;
  }
  const rect = event.target.closest('a, button')?.getBoundingClientRect();
  const pointer = event.clientX || event.clientY;
  const x = pointer ? event.clientX : rect ? rect.left + rect.width / 2 : innerWidth / 2;
  const y = pointer ? event.clientY : rect ? rect.top + rect.height / 2 : innerHeight / 2;
  irisFrom(x, y);
  jumping = true;
  html.classList.add('vt-iris');
  const t = document.startViewTransition(() => jump(section, true, state));
  t.finished.finally(() => { jumping = false; html.classList.remove('vt-iris'); });
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const id = link.getAttribute('href').slice(1);
  const isState = SKILL_STATES.has(id);
  if (!ids.has(id) && !isState) return;
  event.preventDefault();
  if (menu && menu.open) menu.close();
  if (isState) {
    /* Dentro Competenze: cambio di stato senza iride. */
    if (current === 'skills') { setSkillsState(id); history.pushState(null, '', `#${id}`); focusHeading(skillsSection); }
    else go(skillsSection, event, id);
    return;
  }
  if (id === 'skills' && current === 'skills') {
    setSkillsState('overview');
    history.pushState(null, '', '#skills');
    return;
  }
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
    history.replaceState(null, '', hashFor(id));
  });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach((s) => observer.observe(s));

function route() {
  const id = location.hash.slice(1);
  const isState = SKILL_STATES.has(id);
  const target = isState ? skillsSection : ids.has(id) ? document.getElementById(id) : sections[0];
  if (!target) return;
  if (target.id === 'skills') setSkillsState(isState ? id : 'overview');
  target.scrollIntoView({ behavior: 'instant', block: 'start' });
  setCurrent(target.id);
}
window.addEventListener('popstate', route);

if (skillsSection) skillsSection.querySelectorAll('.sk-view').forEach((v) => { v.inert = v.dataset.view !== 'overview'; });
if (location.hash.length > 1) route(); else setCurrent(sections[0].id);
