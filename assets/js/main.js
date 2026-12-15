/* Navigazione tra le sezioni: salto con transizione "iride", hash, voce attiva, menu mobile. */

import { initHomeIntro } from './home-intro.js';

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
function setSkillsState(state, instant) {
  if (!skillsSection || skillsSection.dataset.state === state) return;
  const apply = () => {
    skillsSection.dataset.state = state;
    skillsSection.querySelectorAll('.sk-view').forEach((v) => { v.inert = v.dataset.view !== state; });
  };
  if (document.startViewTransition && !reduced.matches && !instant) document.startViewTransition(apply);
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
  document.dispatchEvent(new CustomEvent('sectionchange', { detail: id }));
}

function focusHeading(section) {
  const h = section.querySelector('h1, h2');
  if (!h) return;
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
}

/* Avvisa home-intro.js che si sta per navigare: se la meta è la Home, torna nel flusso della pagina. */
const beforeNav = (section) => document.dispatchEvent(new CustomEvent('beforenav', { detail: section.id }));

function jump(section, push, state) {
  beforeNav(section);
  if (section.id === 'skills') setSkillsState(state || 'overview');
  section.scrollIntoView({ behavior: 'instant', block: 'start' });
  if (push) history.pushState(null, '', state && state !== 'overview' ? `#${state}` : hashFor(section.id));
  setCurrent(section.id);
  focusHeading(section);
}

/* Salto tra sezioni da click su icone, menu e pulsanti: la pagina fa un passo indietro di mezzo secondo,
   nella direzione opposta alla meta, poi scorre fino alla sezione scelta. */
const WINDUP_MS = 500;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mainEl = document.getElementById('main');
let busy = false;

function go(section, event, state) {
  beforeNav(section);
  const target = Math.round(section.getBoundingClientRect().top + scrollY);
  const dist = target - scrollY;
  if (reduced.matches || busy || !mainEl || !mainEl.animate || Math.abs(dist) < 2) {
    jump(section, true, state);
    return;
  }
  busy = true;
  jumping = true;
  const snap = html.style.scrollSnapType;
  html.style.scrollSnapType = 'none';
  const px = Math.min(innerHeight * 0.08, 90) * (dist > 0 ? 1 : -1);
  let raf = 0;
  let back = null;

  const cleanup = () => {
    cancelAnimationFrame(raf);
    ['wheel', 'touchstart', 'keydown'].forEach((t) => removeEventListener(t, abort));
    windup.cancel();
    if (back) back.cancel();
    html.style.scrollSnapType = snap;
    busy = false;
    jumping = false;
  };
  const finish = () => {
    cleanup();
    jump(section, true, state);
  };
  /* Se la persona scorre o preme un tasto durante il movimento, si ferma e lascia fare a lei. */
  const abort = () => {
    cleanup();
    const here = sections.find((x) => { const r = x.getBoundingClientRect(); return r.top <= innerHeight / 2 && r.bottom > innerHeight / 2; });
    if (here) { setCurrent(here.id); history.replaceState(null, '', hashFor(here.id)); }
  };
  ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, abort, { once: true, passive: true }));

  const windup = mainEl.animate(
    [{ transform: 'translateY(0)' }, { transform: `translateY(${px}px)` }],
    { duration: WINDUP_MS, easing: 'cubic-bezier(0.33, 0, 0.2, 1)', fill: 'forwards' }
  );
  windup.finished.then(() => {
    if (!busy) return;
    if (section.id === 'skills') setSkillsState(state || 'overview', true);
    back = mainEl.animate(
      [{ transform: `translateY(${px}px)` }, { transform: 'translateY(0)' }],
      { duration: 450, easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)' }
    );
    windup.cancel();
    const from = scrollY;
    const to = Math.round(section.getBoundingClientRect().top + scrollY);
    const ms = Math.min(1400, 650 + (Math.abs(to - from) / innerHeight) * 110);
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      scrollTo({ top: from + (to - from) * easeInOut(p), behavior: 'instant' });
      if (p < 1) raf = requestAnimationFrame(step);
      else finish();
    };
    raf = requestAnimationFrame(step);
  }, () => {});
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
  beforeNav(target);
  target.scrollIntoView({ behavior: 'instant', block: 'start' });
  setCurrent(target.id);
}
window.addEventListener('popstate', route);

if (skillsSection) skillsSection.querySelectorAll('.sk-view').forEach((v) => { v.inert = v.dataset.view !== 'overview'; });
if (location.hash.length > 1) route(); else setCurrent(sections[0].id);

/* Passaggio animato Home <-> Chi sono: riceve solo ciò che le serve della navigazione. */
initHomeIntro({
  get current() { return current; },
  isBusy: () => busy,
  setJumping: (v) => { jumping = v; },
  setCurrent,
  focusHeading,
  hashFor,
});
