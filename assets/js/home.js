/* HOME: linee tra triangolo e pillole + deriva lenta delle pillole.
   Le linee sono un SVG in pixel reali, ricalcolate ad ogni cambio di misura
   e, durante la deriva, ad ogni fotogramma insieme alle pillole. */

const MOBILE_QUERY = '(orientation: portrait), (max-width: 699px)';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const SVG_NS = 'http://www.w3.org/2000/svg';

/* Layout in unità del viewBox (desktop 1440x810, mobile 810x1440).
   exit: lato della pillola da cui esce la linea.
   port: dove entra nel triangolo, in frazione del suo riquadro (x o y). */
const LAYOUTS = {
  desktop: {
    viewBox: [1440, 810],
    safeMargin: 82,
    triangle: [626, 327, 165, 157],
    amplitude: 10,
    lines: {
      skills:         { exit: 'left',   enter: 'top',    port: 0.42 },
      collaborations: { exit: 'bottom', enter: 'right',  port: 0.46 },
      contacts:       { exit: 'bottom', enter: 'left',   port: 0.46 },
      experiences:    { exit: 'top',    enter: 'left',   port: 0.69 },
      projects:       { exit: 'left',   enter: 'bottom', port: 0.58 },
      services:       { exit: 'top',    enter: 'bottom', port: 'pill' },
    },
  },
  mobile: {
    viewBox: [810, 1440],
    safeMargin: 74,
    triangle: [321, 676, 217, 208],
    amplitude: 10,
    lines: {
      collaborations: { exit: 'bottom', enter: 'top',    port: 'pill' },
      contacts:       { exit: 'bottom', enter: 'left',   port: 0.45 },
      skills:         { exit: 'bottom', enter: 'right',  port: 0.55 },
      experiences:    { exit: 'top',    enter: 'left',   port: 0.84 },
      projects:       { exit: 'top',    enter: 'right',  port: 0.69 },
      services:       { exit: 'top',    enter: 'bottom', port: 'pill' },
    },
  },
};

/* Periodi (s) e fasi della deriva: valori fissi, nessun casuale. */
const DRIFT = {
  skills:         { tx: 11, ty: 14, px: 0.0, py: 1.1 },
  collaborations: { tx: 13, ty: 10, px: 2.3, py: 0.4 },
  contacts:       { tx: 9,  ty: 12, px: 4.1, py: 2.9 },
  projects:       { tx: 15, ty: 11, px: 1.7, py: 5.2 },
  experiences:    { tx: 12, ty: 17, px: 3.4, py: 0.8 },
  services:       { tx: 14, ty: 13, px: 5.6, py: 3.7 },
};

const stage = document.querySelector('.home-stage');
const section = document.getElementById('home');

/* Accesso alla scena per la sequenza Home -> Chi sono (home-intro.js).
   Con takeover attivo la deriva continua a contare il tempo ma non muove nulla: comanda la sequenza. */
export const homeScene = { ready: false, takeover: false };

if (stage && section) {
  const svg = stage.querySelector('.home-lines');
  const triangle = stage.querySelector('.home-triangle');
  const pills = [...stage.querySelectorAll('[data-pill]')].map((el) => ({
    el,
    key: el.dataset.pill,
    time: 0,
    frozen: false,
    base: null,
    dx: 0,
    dy: 0,
    path: null,
  }));

  const mobileMq = matchMedia(MOBILE_QUERY);
  const reducedMq = matchMedia(REDUCED_QUERY);

  let layout = LAYOUTS.desktop;
  let unit = 1;
  let tri = null;
  let visible = true;
  let rafId = 0;
  let lastTs = 0;

  function createPaths() {
    pills.forEach((p, i) => {
      if (p.path) return;
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('pathLength', '1');
      path.style.setProperty('--i', String(i));
      svg.appendChild(path);
      p.path = path;
    });
  }

  /* Misure a riposo, frazionarie: posizione e dimensioni dalle variabili CSS del layout (--x, --y, --w, --h)
     moltiplicate per l'unità. Così non risentono ne' della deriva ne' dell'arrotondamento dei pixel. */
  function measure() {
    layout = mobileMq.matches ? LAYOUTS.mobile : LAYOUTS.desktop;
    unit = stage.getBoundingClientRect().width / layout.viewBox[0];
    const [tx, ty, tw, th] = layout.triangle;
    tri = { x: tx * unit, y: ty * unit, w: tw * unit, h: th * unit };
    pills.forEach((p) => {
      const cs = getComputedStyle(p.el);
      const v = (name) => parseFloat(cs.getPropertyValue(name)) * unit;
      p.base = { x: v('--x'), y: v('--y'), w: v('--w'), h: v('--h') };
    });
    const width = layout.viewBox[0] * unit;
    const height = layout.viewBox[1] * unit;
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    /* Spessore: un solo valore in px, uguale per tutte le linee. */
    const lineWidth = parseFloat(getComputedStyle(stage).getPropertyValue('--line-w')) || 6;
    pills.forEach((p) => p.path.setAttribute('stroke-width', String(lineWidth)));
    svg.dataset.lineWidth = String(lineWidth);
  }

  /* Spostamento della pillola al tempo accumulato. Su ogni asse l'oscillazione resta nell'intervallo
     consentito dal margine di sicurezza (ampiezza massima +-amplitude): niente scatti contro il bordo. */
  function range(rest, size, total, margin, amp) {
    const lo = Math.max(-amp, margin - rest);
    const hi = Math.min(amp, total - margin - size - rest);
    return hi >= lo ? [lo, hi] : [0, 0];
  }

  function offsetFor(p) {
    if (reducedMq.matches) return [0, 0];
    const d = DRIFT[p.key];
    const a = layout.amplitude * unit;
    const margin = layout.safeMargin * unit;
    const tau = Math.PI * 2;
    const [x0, x1] = range(p.base.x, p.base.w, layout.viewBox[0] * unit, margin, a);
    const [y0, y1] = range(p.base.y, p.base.h, layout.viewBox[1] * unit, margin, a);
    const sx = Math.sin((tau * p.time) / d.tx + d.px);
    const sy = Math.cos((tau * p.time) / d.ty + d.py);
    return [(x0 + x1) / 2 + ((x1 - x0) / 2) * sx, (y0 + y1) / 2 + ((y1 - y0) / 2) * sy];
  }

  const EXIT_DIR = { bottom: [0, 1], top: [0, -1], left: [-1, 0], right: [1, 0] };
  /* Direzione di marcia con cui la linea entra nel triangolo. */
  const ENTER_DIR = { top: [0, 1], bottom: [0, -1], left: [1, 0], right: [-1, 0] };

  /* Curva morbida: esce dalla pillola lungo il suo lato, arriva nel triangolo lungo la sua porta. */
  function buildPath(p, cfg) {
    const lw = parseFloat(svg.dataset.lineWidth) || 6;
    const inset = lw / 2 + 1;
    const px = p.base.x + p.dx;
    const py = p.base.y + p.dy;
    const pcx = px + p.base.w / 2;
    const pcy = py + p.base.h / 2;
    const tcx = tri.x + tri.w / 2;
    const tcy = tri.y + tri.h / 2;

    let sx;
    let sy;
    if (cfg.exit === 'bottom') { sx = pcx; sy = py + p.base.h - inset; }
    else if (cfg.exit === 'top') { sx = pcx; sy = py + inset; }
    else if (cfg.exit === 'left') { sx = px + inset; sy = pcy; }
    else { sx = px + p.base.w - inset; sy = pcy; }

    const vertEntry = cfg.enter === 'top' || cfg.enter === 'bottom';
    let ex;
    let ey;
    if (vertEntry) {
      ex = cfg.port === 'pill' ? pcx : tri.x + tri.w * cfg.port;
      ey = tcy;
    } else {
      ex = tcx;
      ey = tri.y + tri.h * cfg.port;
    }

    const out = EXIT_DIR[cfg.exit];
    const inn = ENTER_DIR[cfg.enter];
    const dx = Math.abs(ex - sx);
    const dy = Math.abs(ey - sy);
    const k = 0.62;
    /* Lunghezza delle maniglie: proporzionale alla distanza lungo l'asse di uscita / di ingresso. */
    const k1 = (out[0] ? dx : dy) * k;
    const k2 = (inn[0] ? dx : dy) * k;
    const c1x = sx + out[0] * k1;
    const c1y = sy + out[1] * k1;
    const c2x = ex - inn[0] * k2;
    const c2y = ey - inn[1] * k2;
    return `M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`;
  }

  function render() {
    pills.forEach((p) => {
      const [dx, dy] = offsetFor(p);
      p.dx = dx;
      p.dy = dy;
      p.el.style.transform = dx || dy ? `translate3d(${dx}px, ${dy}px, 0)` : '';
      p.path.setAttribute('d', buildPath(p, layout.lines[p.key]));
    });
  }

  function frame(ts) {
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.1) : 0;
    lastTs = ts;
    pills.forEach((p) => {
      if (!p.frozen) p.time += dt;
    });
    if (!homeScene.takeover) render();
    rafId = requestAnimationFrame(frame);
  }

  function shouldRun() {
    return visible && !document.hidden && !reducedMq.matches;
  }

  function sync() {
    if (shouldRun()) {
      if (!rafId) {
        lastTs = 0;
        pills.forEach((p) => { p.el.style.willChange = 'transform'; });
        rafId = requestAnimationFrame(frame);
      }
    } else {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      pills.forEach((p) => { p.el.style.willChange = ''; });
      if (!homeScene.takeover) render();
    }
  }

  let resizePending = false;
  function onResize() {
    if (resizePending) return;
    resizePending = true;
    requestAnimationFrame(() => {
      resizePending = false;
      measure();
      if (!homeScene.takeover) render();
    });
  }

  function drawIn() {
    if (reducedMq.matches) {
      svg.classList.add('is-drawn');
      return;
    }
    svg.classList.add('is-drawing');
    const last = pills[pills.length - 1].path;
    last.addEventListener('animationend', () => {
      svg.classList.remove('is-drawing');
      svg.classList.add('is-drawn');
    }, { once: true });
  }

  /* La pillola sotto il mouse o con il focus resta ferma: il bersaglio non scappa. */
  pills.forEach((p) => {
    const freeze = () => { p.frozen = true; };
    const release = () => { p.frozen = false; };
    p.el.addEventListener('pointerenter', freeze);
    p.el.addEventListener('pointerleave', release);
    p.el.addEventListener('focus', freeze);
    p.el.addEventListener('blur', release);
  });

  createPaths();
  measure();
  render();

  Object.assign(homeScene, {
    ready: true,
    stage,
    section,
    svg,
    triangle,
    pills,
    isMobile: () => mobileMq.matches,
    unit: () => unit,
    tri: () => tri,
    measure,
    render,
    offsetFor,
    /* Ricalcola solo le linee con le posizioni correnti (p.dx, p.dy) scelte dalla sequenza. */
    renderPaths: () => pills.forEach((p) => p.path.setAttribute('d', buildPath(p, layout.lines[p.key]))),
  });

  new ResizeObserver(onResize).observe(stage);
  mobileMq.addEventListener('change', onResize);
  reducedMq.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(section);

  /* I font cambiano la larghezza dei testi ma non le pillole (misure fisse): si ricalcola comunque. */
  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    measure();
    render();
    drawIn();
    sync();
  });
}
