/* Passaggio animato Home <-> Chi sono.
   Al primo gesto verso il basso dalla Home le pillole si raccolgono attorno al triangolo, fanno un giro
   in senso orario, entrano nel triangolo e il triangolo cresce fino a coprire lo schermo: dietro la
   copertura la pagina salta a "Chi sono". Dall'inizio di "Chi sono" un gesto verso l'alto fa il contrario.
   Macchina a stati: HOME_IDLE -> TO_ABOUT -> ABOUT_TOP -> TO_HOME -> HOME_IDLE (FREE altrove nella pagina).
   Un solo orologio requestAnimationFrame su performance.now(); si animano solo transform e opacity. */

import { homeScene as scene } from './home.js';

/* Tutto ciò che si può tarare. Tempi in ms dal gesto, misure in unità --u del layout della Home. */
export const INTRO = {
  forward: {
    lines: [0, 350], //       le linee si ritraggono verso il triangolo
    texts: [0, 600], //       titolo, tagline, lingua e invito sfumano
    group: [0, 800], //       le pillole si dispongono sull'anello
    orbit: [800, 2000], //    un giro completo in senso orario
    converge: [2000, 2450], // le pillole entrano nel triangolo
    pulse: [2000, 2250], //   il triangolo pulsa
    zoom: [2250, 2900], //    il triangolo cresce fino a coprire lo schermo
    jumpBy: 2700, //          entro questo istante la copertura è totale e avviene il salto
    reveal: [2750, 3000], //  la copertura sfuma su "Chi sono"
    total: 3000,
  },
  back: {
    cover: [0, 250], //       velo scuro sopra "Chi sono"
    shrink: [250, 950], //    il triangolo si rimpicciolisce fino a quello vero
    emerge: [950, 1400], //   le pillole escono dal triangolo sull'anello
    orbit: [1400, 2600], //   un giro completo in senso antiorario
    open: [2600, 3400], //    le pillole tornano al loro posto (raccordo con la deriva)
    total: 3400,
  },
  ringRadius: { desktop: 265, mobile: 250 }, // desktop 265: con sei pillole a 60° sotto i 262u due vicine si toccano
  orbitScale: { desktop: 1, mobile: 0.8 }, // su mobile le pillole stringono per non toccare il lato del triangolo
  stageMargin: 24, //          distanza minima delle pillole dai bordi della stage durante i movimenti
  convergeScale: 0.15,
  polarLead: 0.25, //          nel raggruppo l'angolo parte subito, il raggio dopo il 25% (e viceversa al ritorno)
  pulseScale: 1.08,
  glow: { rest: 0.28, peak: 0.55 },
  textsBackFrom: 0.55, //      al ritorno titolo, lingua e invito ricompaiono dal 55% dell'apertura
  veilUntil: 0.35, //         frazione dello zoom entro cui il triangolo diventa scuro (niente lampi arancioni)
  coverMargin: 1.03, //       copertura con un 3% di margine
  ease: {
    group: [0.65, 0, 0.35, 1],
    orbit: 'inOutCubic',
    converge: 'inCubic',
    zoom: [0.7, 0, 0.9, 0.5],
    shrink: [0.1, 0.5, 0.3, 1],
    open: [0.65, 0, 0.35, 1],
  },
  input: {
    wheelThreshold: 24, //    px cumulati di rotella per avviare
    touchThreshold: 40, //    px di trascinamento verticale per avviare
    wheelGapMs: 120, //       pausa oltre cui un evento rotella è un gesto nuovo
    guardMs: 400, //          dopo una sequenza si ignora l'inerzia per questo tempo
    topTolerance: 4, //       px di tolleranza per "inizio della Home" e "inizio di Chi sono"
    streamGapMs: 150, //      l'inerzia dura finché gli eventi di scroll arrivano con pause più brevi di così
    keyScrollMs: 1000, //     idem dopo un tasto di scorrimento
  },
};

/* ---------- Curve ---------- */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1; const bx = 3 * (x2 - x1) - cx; const ax = 1 - cx - bx;
  const cy = 3 * y1; const by = 3 * (y2 - y1) - cy; const ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0; let hi = 1; let t = x;
    for (let i = 0; i < 40; i += 1) {
      if (sx(t) < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
const NAMED = {
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
};
const ease = (spec) => (typeof spec === 'string' ? NAMED[spec] : bezier(...spec));
const E = Object.fromEntries(Object.entries(INTRO.ease).map(([k, v]) => [k, ease(v)]));
const outCubic = NAMED.outCubic;
const inCubic = NAMED.inCubic;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const prog = (t, [a, b]) => clamp01((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;

/* Contorno del triangolo (viewBox 75x75 di triangle-solid.svg): estremi dei tratti dritti, poligono
   convesso inscritto nella forma. Serve a calcolare quanto scalare perché copra tutto lo schermo. */
const TRI_POLY = [[0, 14.43], [6.57, 2.71], [20, 2.23], [68.49, 27.2], [68.49, 47.81], [20, 72.79], [6.57, 72.3], [0, 60.59]];

export function initHomeIntro(nav) {
  if (!scene.ready) return;

  const html = document.documentElement;
  const about = document.getElementById('about');
  if (!about) return;
  const { stage, svg, triangle, pills } = scene;
  const homeNav = stage.querySelector('nav');
  const lang = stage.querySelector('.lang');
  const texts = [stage.querySelector('.home-header'), lang, stage.querySelector('.home-hint')].filter(Boolean);
  const triShape = triangle.querySelector('.home-triangle-shape');
  const triLabel = triangle.querySelector('.home-triangle-label');
  const homeTitle = document.getElementById('home-title');
  const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
  const C = INTRO.input;

  let state = 'HOME_IDLE';
  let run = null; //            sequenza in corso
  let guardUntil = 0; //        prima di questo istante nessun nuovo avvio
  let swallow = false; //       inerzia della rotella da assorbire dopo una sequenza
  let wallArmed = false; //     il muro a inizio "Chi sono" è attivo (si è sotto quel punto)

  const aboutTop = () => Math.round(about.getBoundingClientRect().top + scrollY);
  const atHomeTop = () => nav.current === 'home' && scrollY < C.topTolerance;
  const atAboutTop = () => nav.current === 'about' && Math.abs(scrollY - aboutTop()) <= C.topTolerance;
  function deriveState() {
    if (run) return;
    state = atHomeTop() ? 'HOME_IDLE' : atAboutTop() ? 'ABOUT_TOP' : 'FREE';
    html.dataset.homeIntro = state;
  }
  const setState = (s) => { state = s; html.dataset.homeIntro = s; };
  const canStart = () => !run && !nav.isBusy() && performance.now() >= guardUntil;

  /* ---------- Geometria della scena (pixel della stage) ---------- */
  const mode = () => (scene.isMobile() ? 'mobile' : 'desktop');
  const ringR = () => INTRO.ringRadius[mode()] * scene.unit();
  const orbitScale = () => INTRO.orbitScale[mode()];
  function triCenter() {
    const t = scene.tri();
    return [t.x + t.w / 2, t.y + t.h / 2];
  }
  const baseCenter = (p) => [p.base.x + p.base.w / 2, p.base.y + p.base.h / 2];
  function pose(p, cx, cy, s, o) {
    const [bx, by] = baseCenter(p);
    p.dx = cx - bx;
    p.dy = cy - by;
    p.el.style.transform = `translate3d(${p.dx}px, ${p.dy}px, 0)${s === 1 ? '' : ` scale(${s})`}`;
    p.el.style.opacity = o === 1 ? '' : String(o);
  }
  /* Slot sull'anello: stesso ordine angolare delle posizioni di partenza, così i percorsi non si incrociano.
     Il primo slot è ruotato per spostare il meno possibile le pillole. */
  function assignSlots(centers) {
    const [tx, ty] = triCenter();
    const step = TAU / pills.length;
    const order = centers.map((c, i) => ({ i, a: Math.atan2(c[1] - ty, c[0] - tx) })).sort((a, b) => a.a - b.a);
    let sx = 0; let sy = 0;
    order.forEach((o, k) => { sx += Math.cos(o.a - k * step); sy += Math.sin(o.a - k * step); });
    const a0 = Math.atan2(sy, sx);
    const slots = new Array(pills.length);
    order.forEach((o, k) => { slots[o.i] = a0 + k * step; });
    return slots;
  }
  /* Raggruppo e apertura in coordinate polari attorno al triangolo: l'angolo si porta avanti prima del
     raggio (lead), così due pillole partite quasi allo stesso angolo si separano prima di stringere. */
  /* Raggio massimo a cui una pillola (mezza larghezza hw, mezza altezza hh) resta dentro la stage col margine. */
  function fitRadius(a, hw, hh) {
    const [tx, ty] = triCenter();
    const u = scene.unit();
    const m = (INTRO.stageMargin + 0.5) * u; // mezzo punto di scorta contro gli arrotondamenti
    const [vw, vh] = scene.isMobile() ? [810, 1440] : [1440, 810];
    const W = vw * u;
    const H = vh * u;
    const c = Math.cos(a); const sn = Math.sin(a);
    let lim = Infinity;
    if (c > 1e-9) lim = Math.min(lim, (W - m - hw - tx) / c);
    if (c < -1e-9) lim = Math.min(lim, (m + hw - tx) / c);
    if (sn > 1e-9) lim = Math.min(lim, (H - m - hh - ty) / sn);
    if (sn < -1e-9) lim = Math.min(lim, (m + hh - ty) / sn);
    return lim;
  }
  function polarFromTo(from, toAngle, toRadius, k, angleFirst, half) {
    const [tx, ty] = triCenter();
    const a0 = Math.atan2(from[1] - ty, from[0] - tx);
    const r0 = Math.hypot(from[0] - tx, from[1] - ty);
    const da = ((toAngle - a0 + Math.PI) % TAU + TAU) % TAU - Math.PI;
    const L = INTRO.polarLead;
    const ka = angleFirst ? E.group(clamp01(k / (1 - L))) : E.group(clamp01((k - L) / (1 - L)));
    const kr = angleFirst ? E.group(clamp01((k - L) / (1 - L))) : E.group(clamp01(k / (1 - L)));
    const a = a0 + da * ka;
    /* Il tetto tiene la pillola dentro la stage mentre ruota ancora lontana dal centro. */
    const r = Math.min(lerp(r0, toRadius, kr), fitRadius(a, half[0], half[1]));
    return [tx + r * Math.cos(a), ty + r * Math.sin(a)];
  }
  const ringPoint = (a) => { const [tx, ty] = triCenter(); const r = ringR(); return [tx + r * Math.cos(a), ty + r * Math.sin(a)]; };

  /* ---------- Stato visivo della Home ---------- */
  function setGlow(v) {
    triangle.style.filter = `drop-shadow(0 0 calc(var(--u) * 18) rgb(239 91 1 / ${v.toFixed(3)}))`;
  }
  function setLines(offset, opacity) {
    pills.forEach((p) => {
      p.path.style.strokeDasharray = '1';
      p.path.style.strokeDashoffset = String(offset);
    });
    svg.style.opacity = opacity === 1 ? '' : String(opacity);
  }
  function setTexts(o) { texts.forEach((el) => { el.style.opacity = o === 1 ? '' : String(o); }); }

  function takeOver() {
    scene.takeover = true;
    svg.classList.remove('is-drawing', 'is-drawn');
    if (homeNav) homeNav.inert = true;
    if (lang) lang.inert = true;
    triangle.style.transition = 'none';
    pills.forEach((p) => { p.el.style.willChange = 'transform, opacity'; });
    triangle.style.willChange = 'transform, opacity';
  }
  /* Riporta la Home a riposo: pillole sulla deriva, linee disegnate, testi visibili. */
  function releaseHome() {
    pills.forEach((p) => {
      p.el.style.transform = '';
      p.el.style.opacity = '';
      p.el.style.willChange = '';
      p.path.style.strokeDasharray = '';
      p.path.style.strokeDashoffset = '';
    });
    svg.style.opacity = '';
    svg.classList.remove('is-drawing');
    svg.classList.add('is-drawn');
    ['transform', 'opacity', 'filter', 'transition', 'willChange'].forEach((k) => { triangle.style[k] = ''; });
    if (triLabel) triLabel.style.opacity = '';
    setTexts(1);
    if (homeNav) homeNav.inert = false;
    if (lang) lang.inert = false;
    scene.takeover = false;
    scene.render();
  }

  /* ---------- Livello del triangolo che cresce ---------- */
  function buildLayer(rect) {
    const layer = document.createElement('div');
    layer.className = 'home-intro-layer';
    layer.setAttribute('aria-hidden', 'true');
    const shape = document.createElement('div');
    shape.className = 'home-intro-shape';
    const img = document.createElement('img');
    img.src = triShape.currentSrc || triShape.src;
    img.alt = '';
    const veil = document.createElement('div');
    veil.className = 'home-intro-veil';
    shape.append(img, veil);
    layer.append(shape);
    Object.assign(shape.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });

    /* Poligono in coordinate schermo, baricentro e fattore che copre l'intera finestra. */
    const pts = TRI_POLY.map(([x, y]) => [rect.left + (x / 75) * rect.width, rect.top + (y / 75) * rect.height]);
    let a2 = 0; let gx = 0; let gy = 0;
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const cr = p[0] * q[1] - q[0] * p[1];
      a2 += cr; gx += (p[0] + q[0]) * cr; gy += (p[1] + q[1]) * cr;
    });
    const ox = gx / (3 * a2);
    const oy = gy / (3 * a2);
    const W = Math.max(innerWidth, html.clientWidth);
    const H = Math.max(innerHeight, html.clientHeight);
    const corners = [[0, 0], [W, 0], [0, H], [W, H]];
    let cover = 1;
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      let nx = q[1] - p[1]; let ny = p[0] - q[0]; //    normale al lato
      if (nx * (ox - p[0]) + ny * (oy - p[1]) > 0) { nx = -nx; ny = -ny; } // verso l'esterno
      const d = nx * (p[0] - ox) + ny * (p[1] - oy);
      corners.forEach(([cx, cy]) => { cover = Math.max(cover, (nx * (cx - ox) + ny * (cy - oy)) / d); });
    });
    cover *= INTRO.coverMargin;
    shape.style.transformOrigin = `${ox - rect.left}px ${oy - rect.top}px`;
    document.body.append(layer);
    return { layer, shape, veil, cover, origin: [ox, oy] };
  }
  function scaleLayer(L, s, veilOpacity) {
    L.shape.style.transform = `scale(${s})`;
    L.veil.style.opacity = String(veilOpacity);
    L.scale = s;
  }

  /* ---------- Salto invisibile ----------
     pushState prima dello scroll: così la voce che si lascia conserva la sua posizione e Indietro/Avanti
     non riportano il browser in un punto sbagliato. Il muro non deve reagire a questo salto. */
  function doJump(dir) {
    wallArmed = false;
    if (dir === 'forward') {
      history.pushState(null, '', '#about');
      scrollTo({ top: aboutTop(), behavior: 'instant' });
      nav.setCurrent('about');
      nav.focusHeading(about);
    } else {
      history.pushState(null, '', nav.hashFor('home'));
      scrollTo({ top: 0, behavior: 'instant' });
      nav.setCurrent('home');
    }
  }
  function preloadAbout() {
    const img = about.querySelector('.about-bg img');
    if (!img) return;
    img.loading = 'eager';
    if (img.decode) img.decode().catch(() => {});
  }

  /* ---------- Sequenze ---------- */
  function forwardFrame(r, t) {
    const F = INTRO.forward;
    const [tx, ty] = triCenter();
    const os = orbitScale();

    /* Pillole */
    const ug = prog(t, F.group);
    const uo = prog(t, F.orbit);
    const uc = prog(t, F.converge);
    pills.forEach((p, i) => {
      const slot = r.slots[i];
      if (t < F.group[1]) {
        const sc = lerp(1, os, E.group(ug));
        const [x, y] = polarFromTo(r.start[i], slot, ringR(), ug, true, [p.base.w * sc / 2, p.base.h * sc / 2]);
        pose(p, x, y, sc, 1);
      } else if (t < F.orbit[1]) {
        const [x, y] = ringPoint(slot + TAU * E.orbit(uo));
        pose(p, x, y, os, 1);
      } else {
        const [x1, y1] = ringPoint(slot);
        const k = E.converge(uc);
        pose(p, lerp(x1, tx, k), lerp(y1, ty, k), lerp(os, INTRO.convergeScale, k), 1 - k);
      }
    });

    /* Linee (seguono le pillole) e testi */
    const ul = prog(t, F.lines);
    if (ul < 1 || !r.linesGone) {
      scene.renderPaths();
      setLines(-inCubic(ul), 1 - clamp01((ul - 0.7) / 0.3));
      r.linesGone = ul >= 1;
    }
    setTexts(1 - outCubic(prog(t, F.texts)));

    /* Triangolo: bagliore, pulsazione, etichetta */
    setGlow(lerp(INTRO.glow.rest, INTRO.glow.peak, E.group(ug)));
    const up = prog(t, F.pulse);
    triangle.style.transform = up > 0 ? `scale(${lerp(1, INTRO.pulseScale, outCubic(up))})` : '';
    if (triLabel) triLabel.style.opacity = String(1 - up);

    /* Zoom del triangolo */
    if (t >= F.zoom[0]) {
      if (!r.layer) {
        r.layer = buildLayer(triShape.getBoundingClientRect());
        triangle.style.opacity = '0';
        /* Scala finale scelta perché la copertura sia totale entro jumpBy. */
        const uj = prog(F.jumpBy, F.zoom);
        r.zoomEnd = Math.exp(Math.log(r.layer.cover) / E.zoom(uj));
      }
      const uz = prog(t, F.zoom);
      /* Oltre la copertura non serve crescere: la scala si ferma poco sopra (meno raster da ridisegnare). */
      const s = Math.min(Math.exp(Math.log(r.zoomEnd) * E.zoom(uz)), r.layer.cover * 1.1);
      const veil = clamp01(uz / INTRO.veilUntil);
      scaleLayer(r.layer, s, veil);
      if (!r.jumped && s >= r.layer.cover && veil >= 1) {
        doJump('forward');
        r.jumped = true;
        r.jumpT = t;
      }
      if (r.jumped) {
        const from = Math.max(r.jumpT, F.reveal[0]);
        const ur = clamp01((t - from) / (F.reveal[1] - from));
        r.layer.layer.style.opacity = String(1 - outCubic(ur));
      }
    }
  }

  function backFrame(r, t) {
    const B = INTRO.back;
    const [tx, ty] = triCenter();
    const os = orbitScale();

    /* Copertura e salto */
    if (t < B.shrink[0]) {
      r.layer.layer.style.opacity = String(outCubic(prog(t, B.cover)));
      return;
    }
    if (!r.jumped) {
      r.layer.layer.style.opacity = '1';
      doJump('back');
      r.jumped = true;
    }

    /* Il triangolo del livello si rimpicciolisce fino a quello vero, poi lascia il posto */
    if (r.layer) {
      const us = prog(t, B.shrink);
      const s = Math.exp(Math.log(r.zoomEnd) * (1 - E.shrink(us)));
      scaleLayer(r.layer, s, 1 - clamp01((us - 0.6) / 0.4));
      if (us >= 1) {
        triangle.style.opacity = '';
        r.layer.layer.remove();
        r.layer = null;
      }
    }

    const ue = prog(t, B.emerge);
    const uo = prog(t, B.orbit);
    const un = prog(t, B.open);
    setGlow(lerp(INTRO.glow.peak, INTRO.glow.rest, outCubic(ue)));
    if (triLabel) triLabel.style.opacity = String(outCubic(ue));

    pills.forEach((p, i) => {
      const slot = r.slots[i];
      if (t < B.emerge[0]) {
        pose(p, tx, ty, INTRO.convergeScale, 0);
      } else if (t < B.emerge[1]) {
        const [x1, y1] = ringPoint(slot);
        const k = outCubic(ue);
        pose(p, lerp(tx, x1, k), lerp(ty, y1, k), lerp(INTRO.convergeScale, os, k), k);
      } else if (t < B.orbit[1]) {
        const [x, y] = ringPoint(slot - TAU * E.orbit(uo));
        pose(p, x, y, os, 1);
      } else {
        /* Verso la posizione che la deriva ha in questo istante: alla fine coincide, nessuno scatto. */
        /* Verso la posizione che la deriva ha in questo istante (base + offsetFor): stesso percorso polare
           del raggruppo letto all'indietro. A fine apertura coincide con la deriva: nessuno scatto. */
        const [ox, oy] = scene.offsetFor(p);
        const [bx, by] = baseCenter(p);
        const sc = lerp(os, 1, E.open(un));
        const [x, y] = polarFromTo([bx + ox, by + oy], slot, ringR(), 1 - un, true, [p.base.w * sc / 2, p.base.h * sc / 2]);
        pose(p, x, y, sc, 1);
      }
    });

    if (t >= B.open[0]) {
      scene.renderPaths();
      setLines(-(1 - E.open(un)), clamp01(un / 0.15));
      /* I testi tornano solo nella seconda metà: prima le pillole passano ancora sopra il titolo. */
      setTexts(outCubic(clamp01((un - INTRO.textsBackFrom) / (1 - INTRO.textsBackFrom))));
    }
  }

  function prepareBack(r) {
    /* Home pronta dietro la copertura: pillole nascoste al centro, triangolo vero nascosto, testi e linee spenti. */
    const [tx, ty] = triCenter();
    pills.forEach((p) => pose(p, tx, ty, INTRO.convergeScale, 0));
    triangle.style.opacity = '0';
    if (triLabel) triLabel.style.opacity = '0';
    setGlow(INTRO.glow.peak);
    setTexts(0);
    setLines(-1, 0);
    /* Slot dalle posizioni che le pillole avranno a fine ritorno (base + deriva). */
    r.slots = assignSlots(pills.map((p) => { const [bx, by] = baseCenter(p); const [ox, oy] = scene.offsetFor(p); return [bx + ox, by + oy]; }));
    /* Il livello parte già alla scala di copertura, sul triangolo come sarà a scroll 0. */
    const rr = triShape.getBoundingClientRect();
    const rect = { left: rr.left, top: rr.top + scrollY, width: rr.width, height: rr.height };
    r.layer = buildLayer(rect);
    r.zoomEnd = r.layer.cover;
    scaleLayer(r.layer, r.zoomEnd, 1);
    r.layer.layer.style.opacity = '0';
  }

  function start(dir) {
    if (!canStart()) return;
    if (reducedMq.matches) {
      /* Nessuna coreografia: salto istantaneo. */
      doJump(dir);
      if (dir === 'back' && homeTitle) nav.focusHeading(scene.section);
      endGuard();
      deriveState();
      return;
    }
    const r = { dir, t0: performance.now(), raf: 0, jumped: false, layer: null, snap: html.style.scrollSnapType };
    run = r;
    setState(dir === 'forward' ? 'TO_ABOUT' : 'TO_HOME');
    nav.setJumping(true);
    html.style.scrollSnapType = 'none';
    takeOver();
    if (dir === 'forward') {
      preloadAbout();
      r.start = pills.map((p) => { const [bx, by] = baseCenter(p); return [bx + p.dx, by + p.dy]; });
      r.slots = assignSlots(r.start);
      r.total = INTRO.forward.total;
      r.frame = forwardFrame;
    } else {
      prepareBack(r);
      r.total = INTRO.back.total;
      r.frame = backFrame;
    }
    const tick = (now) => {
      if (run !== r) return;
      const t = now - r.t0;
      if (t >= r.total) { finish(); return; }
      r.frame(r, t);
      r.raf = requestAnimationFrame(tick);
    };
    r.frame(r, 0);
    r.raf = requestAnimationFrame(tick);
  }

  function endGuard() {
    guardUntil = performance.now() + C.guardMs;
    swallow = true;
    wheel.consumed = true;
  }

  /* Porta subito la scena allo stato finale e completa il salto. */
  function finish() {
    const r = run;
    if (!r) return;
    cancelAnimationFrame(r.raf);
    if (!r.jumped) doJump(r.dir);
    if (r.layer) r.layer.layer.remove();
    releaseHome();
    html.style.scrollSnapType = r.snap;
    run = null;
    nav.setJumping(false);
    if (r.dir === 'back') nav.focusHeading(scene.section);
    endGuard();
    setState(r.dir === 'forward' ? 'ABOUT_TOP' : 'HOME_IDLE');
  }

  /* Interruzione senza salto (tasto Indietro): pulisce e lascia la pagina dov'è. */
  function abort() {
    const r = run;
    if (!r) return;
    cancelAnimationFrame(r.raf);
    if (r.layer) r.layer.layer.remove();
    releaseHome();
    html.style.scrollSnapType = r.snap;
    run = null;
    nav.setJumping(false);
    endGuard();
    deriveState();
  }

  /* ---------- Input ---------- */
  function ignoredTarget() {
    if (document.querySelector('dialog[open]')) return true;
    const a = document.activeElement;
    return !!a && (a.matches('input, textarea, select, [contenteditable], [contenteditable] *'));
  }
  const DOWN_KEYS = new Set(['ArrowDown', 'PageDown', 'End']);
  const UP_KEYS = new Set(['ArrowUp', 'PageUp', 'Home']);
  const keyDir = (e) => {
    if (e.key === ' ' || e.key === 'Spacebar') return e.shiftKey ? -1 : 1;
    if (e.shiftKey) return 0;
    if (DOWN_KEYS.has(e.key)) return 1;
    if (UP_KEYS.has(e.key)) return -1;
    return 0;
  };

  let lastKeyT = -1e9;
  let lastWheelT = -1e9;
  let touchActive = false;
  let scrollStream = false; //   lo scroll in corso nasce da un gesto (dito, rotella, tasto), inerzia compresa
  let lastScrollT = -1e9;
  let pinning = false;
  const coarseMq = matchMedia('(pointer: coarse)');
  const inputLive = (now) => touchActive
    || now - lastWheelT < 250
    || now - lastKeyT < C.keyScrollMs;

  /* Rotella: un gesto nuovo dopo una pausa o quando la spinta cresce; l'inerzia non conta. */
  const wheel = { lastT: -1e9, lastAbs: 0, dir: 0, acc: 0, consumed: false };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || ignoredTarget()) return;
    const now = performance.now();
    const unitPx = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const dy = e.deltaY * unitPx;
    if (!dy) return;
    const abs = Math.abs(dy);
    const dir = Math.sign(dy);
    const gap = now - wheel.lastT > C.wheelGapMs || dir !== wheel.dir;
    const growing = abs > wheel.lastAbs * 1.2 + 1;
    if (gap) wheel.acc = 0;
    if ((gap || growing) && now >= guardUntil) { wheel.consumed = false; swallow = false; }
    wheel.lastT = now; wheel.lastAbs = abs; wheel.dir = dir;
    wheel.acc += dy;
    lastWheelT = now;

    if (run) { e.preventDefault(); return; }
    if (swallow) { e.preventDefault(); return; }
    const ready = () => !wheel.consumed && canStart() && Math.abs(wheel.acc) >= C.wheelThreshold;
    if (dir > 0 && atHomeTop() && !nav.isBusy()) {
      e.preventDefault();
      if (ready()) { wheel.consumed = true; start('forward'); }
      return;
    }
    if (dir < 0 && atAboutTop() && !nav.isBusy()) {
      e.preventDefault();
      if (ready()) { wheel.consumed = true; start('back'); }
      return;
    }
    /* Muro: scorrendo verso l'alto dentro "Chi sono" ci si ferma al suo inizio. */
    if (dir < 0 && nav.current !== 'home' && !nav.isBusy()) {
      const top = aboutTop();
      if (scrollY > top + C.topTolerance && scrollY + dy < top) {
        e.preventDefault();
        scrollTo({ top, behavior: 'instant' });
        wheel.consumed = true;
      }
    }
  }, { passive: false });

  /* Touch */
  const touch = { x0: 0, y0: 0, fired: false, from: '' };
  addEventListener('touchstart', (e) => {
    touchActive = true;
    if (e.touches.length !== 1) { touch.fired = true; return; }
    touch.x0 = e.touches[0].clientX;
    touch.y0 = e.touches[0].clientY;
    touch.fired = false;
    /* Il gesto avvia una sequenza solo se comincia già all'inizio della Home o di "Chi sono". */
    touch.from = atHomeTop() ? 'home' : atAboutTop() ? 'about' : '';
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (run) { if (e.cancelable) e.preventDefault(); return; }
    if (e.touches.length !== 1 || ignoredTarget()) return;
    const dy = touch.y0 - e.touches[0].clientY; // > 0: dito che sale, pagina che scende
    const dx = touch.x0 - e.touches[0].clientX;
    const vertical = Math.abs(dy) > Math.abs(dx);
    if (dy > 0 && atHomeTop() && !nav.isBusy()) {
      if (e.cancelable) e.preventDefault();
      if (touch.from === 'home' && !touch.fired && vertical && dy >= C.touchThreshold && canStart()) { touch.fired = true; start('forward'); }
    } else if (dy < 0 && atAboutTop() && !nav.isBusy()) {
      if (e.cancelable) e.preventDefault();
      if (touch.from === 'about' && !touch.fired && vertical && -dy >= C.touchThreshold && canStart()) { touch.fired = true; start('back'); }
    }
  }, { passive: false });
  const touchEnd = (e) => { if (!e.touches.length) touchActive = false; };
  addEventListener('touchend', touchEnd, { passive: true });
  addEventListener('touchcancel', touchEnd, { passive: true });

  /* Tastiera */
  addEventListener('keydown', (e) => {
    if (run) {
      if (e.key === 'Escape') { e.preventDefault(); finish(); return; }
      if (e.key === 'Enter' && document.activeElement && document.activeElement.closest('a[href]')) { e.preventDefault(); finish(); return; }
      if (keyDir(e)) e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || ignoredTarget()) return;
    const d = keyDir(e);
    if (!d) return;
    if (e.key === ' ' && document.activeElement && document.activeElement.closest('button, summary')) return;
    const now = performance.now();
    if (d > 0 && atHomeTop() && !nav.isBusy()) {
      e.preventDefault();
      if (!e.repeat) start('forward');
      return;
    }
    if (d < 0 && atAboutTop() && !nav.isBusy()) {
      e.preventDefault();
      if (!e.repeat) start('back');
      return;
    }
    if (d < 0) lastKeyT = now;
  });

  /* Click sul triangolo: solo click primario senza modificatori, solo con la Home a riposo. */
  triangle.addEventListener('click', (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (run) { e.preventDefault(); return; }
    if (!atHomeTop() || !canStart()) return;
    e.preventDefault();
    start('forward');
  });

  /* Durante la sequenza un tocco o un click salta alla fine. Il mousedown che segue non deve togliere
     il focus al titolo appena raggiunto. */
  let keepFocusUntil = 0;
  addEventListener('pointerdown', () => {
    if (!run) return;
    finish();
    keepFocusUntil = performance.now() + 800;
  }, { capture: true });
  addEventListener('mousedown', (e) => {
    if (performance.now() < keepFocusUntil) { e.preventDefault(); keepFocusUntil = 0; }
  }, { capture: true });

  /* Indietro/Avanti del browser: istantanei, la sequenza si annulla. */
  addEventListener('popstate', () => {
    wallArmed = false;
    if (run) abort(); else deriveState();
  });

  /* Resize a metà sequenza (non il solo cambio di altezza delle barre del browser mobile): salta alla fine. */
  let lastW = innerWidth;
  addEventListener('resize', () => {
    if (run && Math.abs(innerWidth - lastW) > 1) finish();
    lastW = innerWidth;
  });

  /* Ferma lo scroll a inizio "Chi sono". Su telefono (iPhone) scrollTo non ferma l'inerzia del dito, che
     continua a spingere oltre: per un paio di fotogrammi la pagina viene resa non scorrevole, e questo
     la ferma davvero. Senza, la Home sfarfalla sotto il muro finché l'inerzia dura. */
  function pin(top) {
    scrollTo({ top, behavior: 'instant' });
    if (!coarseMq.matches || pinning) return;
    pinning = true;
    html.style.overflowY = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      html.style.overflowY = '';
      scrollTo({ top, behavior: 'instant' });
      pinning = false;
      deriveState();
    }));
  }

  /* Muro per lo scroll che non passa dalla rotella (tasti, dito, inerzia): si ferma all'inizio di
     "Chi sono". Vale finché lo scroll nasce da un gesto: l'inerzia conta fino a che gli eventi di scroll
     continuano a ritmo di fotogramma, non per un tempo fisso. Il focus da tastiera (Shift+Tab verso la
     Home) e le navigazioni del sito passano. */
  addEventListener('scroll', () => {
    if (run) return;
    const now = performance.now();
    if (inputLive(now)) scrollStream = true;
    else if (now - lastScrollT > C.streamGapMs) scrollStream = false;
    lastScrollT = now;
    if (pinning) return;
    const top = aboutTop();
    if (scrollY >= top - 2) {
      wallArmed = nav.current !== 'home';
    } else if (wallArmed && !nav.isBusy() && scrollStream) {
      pin(top);
      deriveState();
      return;
    } else {
      wallArmed = false;
    }
    deriveState();
  }, { passive: true });

  /* Sezione corrente cambiata da main.js (anche a fine go() senza nuovi eventi scroll). */
  document.addEventListener('sectionchange', deriveState);

  deriveState();
}
