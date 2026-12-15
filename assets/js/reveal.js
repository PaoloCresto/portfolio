/* Comparsa allo scroll: ogni blocco appare una volta sola, con un piccolo scaglionamento.
   Senza IntersectionObserver o con "riduci movimento" non fa nulla e tutto resta visibile. */

const TARGETS = {
  about: '.about-title, .about-text, .about-cta--desktop, .about-media',
  services: '.sv-title, .sv-list',
  skills: '.sk-card',
  projects: '.pj-title, .pj-filters, .pj-scroller, .pj-bar',
  experiences: '.xp-title, .xp-bubbles',
  collaborations: '.cb-title, .cb-text, .cb-card',
  contacts: '.ct-title, .ct-list, .ct-qr',
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduced.matches) {
  const els = [];
  for (const [id, sel] of Object.entries(TARGETS)) {
    document.querySelectorAll(`#${id} ${sel.split(',').map((s) => s.trim()).join(`, #${id} `)}`).forEach((el) => els.push(el));
  }
  els.forEach((el) => el.classList.add('rv'));
  document.documentElement.classList.add('rv-on');

  const show = (el, delay) => {
    el.style.setProperty('--rv-d', `${delay}ms`);
    el.classList.add('rv-in');
    /* A fine transizione si toglie tutto, così gli stili propri dell'elemento tornano a comandare. */
    setTimeout(() => {
      el.classList.remove('rv', 'rv-in');
      el.style.removeProperty('--rv-d');
    }, delay + 1100);
  };

  const io = new IntersectionObserver((entries, obs) => {
    let i = 0;
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      obs.unobserve(e.target);
      show(e.target, i++ * 110);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  els.forEach((el) => io.observe(el));

  /* Rete di sicurezza: se per qualunque motivo qualcosa resta nascosto, dopo 6 s si mostra tutto. */
  setTimeout(() => document.documentElement.classList.remove('rv-on'), 6000);
}
