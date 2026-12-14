/* Progetti: filtri, trascinamento col mouse, indicatore di scorrimento, dettaglio e ritorno. */
const section = document.getElementById('projects');
if (section) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scroller = section.querySelector('.pj-scroller');
  const items = [...section.querySelectorAll('.pj-item')];
  const filters = [...section.querySelectorAll('.pj-filter')];
  const details = [...section.querySelectorAll('.pj-detail')];
  const count = section.querySelector('.pj-count') || { textContent: '' };
  const bar = section.querySelector('.pj-bar i');
  let current = 'all';
  let last = 0;

  const en = document.documentElement.lang === 'en';
  const label = (n) => (en ? `${n} ${n === 1 ? 'project' : 'projects'}` : `${n} ${n === 1 ? 'progetto' : 'progetti'}`);
  const visible = () => items.filter((li) => !li.hidden);

  function applyFilter(key) {
    current = key;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    const run = () => {
      items.forEach((li) => {
        li.hidden = !(key === 'all' || li.dataset.cat === key);
        li.classList.remove('is-out');
      });
      scroller.scrollLeft = 0;
      count.textContent = label(visible().length);
      progress();
    };
    if (reduced.matches) return run();
    items.forEach((li) => { if (!li.hidden) li.classList.add('is-out'); });
    setTimeout(run, 220);
  }
  filters.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

  function progress() {
    const max = scroller.scrollWidth - scroller.clientWidth;
    const w = max > 0 ? scroller.clientWidth / scroller.scrollWidth : 1;
    bar.style.width = `${Math.max(w * 100, 8)}%`;
    const track = bar.parentElement.clientWidth;
    const x = max > 0 ? (scroller.scrollLeft / max) * (track - bar.clientWidth) : 0;
    bar.style.setProperty('--bx', `${x}px`);
  }
  scroller.addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);

  /* Trascinamento col mouse (touch e trackpad scorrono già da soli). */
  let drag = null;
  scroller.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: scroller.scrollLeft, moved: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; scroller.classList.add('is-drag'); }
    if (drag.moved) scroller.scrollLeft = drag.left - dx;
  });
  const end = () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    scroller.classList.remove('is-drag');
    if (moved) scroller.dataset.dragged = '1';
    setTimeout(() => delete scroller.dataset.dragged, 0);
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  scroller.addEventListener('click', (e) => { if (scroller.dataset.dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  scroller.addEventListener('dragstart', (e) => e.preventDefault());

  /* Dettaglio */
  function swap(fn, after) {
    if (document.startViewTransition && !reduced.matches) {
      document.startViewTransition(fn).updateCallbackDone.then(after);
    } else { fn(); after(); }
  }
  function show(n, focusWhat) {
    swap(() => {
      section.dataset.state = n ? 'detail' : 'gallery';
      section.dataset.sel = String(n);
      details.forEach((d) => { d.inert = Number(d.dataset.detail) !== n; });
      if (!n) progress();
    }, () => {
      if (n) section.querySelector(`#pj-h-${n}`)?.focus({ preventScroll: true });
      else {
        const card = section.querySelector(`[data-open="${last}"]`);
        (card && !card.closest('li').hidden ? card : filters[0] || card)?.focus({ preventScroll: true });
        card?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
      }
    });
  }
  section.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    if (open) { last = Number(open.dataset.open); return show(last); }
    if (e.target.closest('[data-pj-back]')) return show(0);
    const step = e.target.closest('[data-pj-step]');
    if (step) {
      const ids = visible().map((li) => Number(li.querySelector('[data-open]').dataset.open));
      const i = ids.indexOf(last);
      last = ids[(i + Number(step.dataset.pjStep) + ids.length) % ids.length];
      show(last);
    }
  });

  /* Uscendo dalla sezione, si torna alla galleria. */
  new IntersectionObserver((es) => {
    es.forEach((en) => { if (!en.isIntersecting && section.dataset.state !== 'gallery') show(0); });
  }, { threshold: 0 }).observe(section);

  details.forEach((d) => { d.inert = true; });
  section.dataset.sel = '0';
  count.textContent = label(items.length);
  progress();
}
