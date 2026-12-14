/* Esperienze: scelta di un cerchio, morfosi con View Transitions, ritorno alla panoramica. */

const section = document.getElementById('experiences');
if (section) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bubbles = [...section.querySelectorAll('.xp-bubble')];
  const panels = [...section.querySelectorAll('.xp-panel')];
  const html = document.documentElement;

  function apply(n) {
    section.dataset.sel = String(n);
    bubbles.forEach((b) => b.setAttribute('aria-expanded', String(Number(b.dataset.xp) === n)));
    panels.forEach((p) => { p.inert = Number(p.dataset.panel) !== n; });
  }

  function select(n, focusTarget) {
    if (Number(section.dataset.sel) === n) return;
    const done = () => {
      apply(n);
    };
    const after = () => {
      if (focusTarget === 'panel') section.querySelector(`#xp-h-${n}`)?.focus({ preventScroll: true });
      else if (focusTarget === 'bubble') bubbles[0]?.focus({ preventScroll: true });
    };
    if (document.startViewTransition && !reduced.matches) {
      html.classList.add('vt-xp');
      const t = document.startViewTransition(done);
      t.finished.finally(() => html.classList.remove('vt-xp'));
      t.updateCallbackDone.then(after);
    } else {
      done();
      after();
    }
  }

  bubbles.forEach((b) => b.addEventListener('click', () => select(Number(b.dataset.xp), 'panel')));
  section.querySelectorAll('[data-xp-back]').forEach((a) => {
    a.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      select(0, 'bubble');
    });
  });
  /* Uscendo dalla sezione si torna alla panoramica, così al ritorno non resta uno stato aperto. */
  new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (!e.isIntersecting && section.dataset.sel !== '0') apply(0); });
  }, { threshold: 0 }).observe(section);

  panels.forEach((p) => { p.inert = true; });
}
