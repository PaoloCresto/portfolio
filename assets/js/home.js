const HOME_GEOMETRY = {
  desktop: {
    viewBox: [1440, 810],
    pills: {
      skills: { x: 1116, y: 160, w: 242, h: 69 },
      collaborations: { x: 878, y: 257, w: 240, h: 69 },
      contacts: { x: 82, y: 292, w: 241, h: 70 },
      projects: { x: 995, y: 508, w: 242, h: 70 },
      experiences: { x: 230, y: 545, w: 242, h: 69 }
    },
    triangle: { x: 626, y: 327, w: 165, h: 157 },
    drift: { safe_margin: 60, amplitude: 10, min_gap_pills: 8, min_gap_fixed_elements: 24, rest_margins: { left: 82, right: 82, top: 160, bottom: 196 } }
  },
  mobile: {
    viewBox: [810, 1440],
    pills: {
      collaborations: { x: 290, y: 358, w: 239, h: 69 },
      contacts: { x: 101, y: 489, w: 241, h: 70 },
      skills: { x: 487, y: 490, w: 241, h: 69 },
      projects: { x: 487, y: 958, w: 241, h: 70 },
      experiences: { x: 74, y: 1012, w: 242, h: 69 }
    },
    triangle: { x: 321, y: 676, w: 217, h: 208 },
    drift: { safe_margin: 64, amplitude: 10, min_gap_pills: 8, min_gap_fixed_elements: 24, rest_margins: { left: 74, right: 82, top: 358, bottom: 359 } }
  },
  lines: { stroke_width_px: 6 }
};

const driftParams = {
  skills: { px: 11, phx: 0, py: 13, phy: 1 },
  collaborations: { px: 14, phx: 2, py: 10, phy: 3 },
  contacts: { px: 9, phx: 4, py: 16, phy: 5 },
  projects: { px: 17, phx: 1, py: 11, phy: 2 },
  experiences: { px: 12, phx: 3, py: 15, phy: 4 }
};

let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let isVisible = false;
let isHidden = false;
let hoveredPill = null;
let focusedPill = null;
let animationFrameId = null;

const stage = document.querySelector('.home-stage');
if (!stage) return;

const pills = {
  skills: document.getElementById('pill-skills'),
  collaborations: document.getElementById('pill-collaborations'),
  contacts: document.getElementById('pill-contacts'),
  projects: document.getElementById('pill-projects'),
  experiences: document.getElementById('pill-experiences')
};
const triangle = document.getElementById('home-triangle');
const linesSvg = document.getElementById('home-lines');

function getGeometry() {
  return window.matchMedia('(orientation: portrait), (max-width: 699px)').matches 
    ? HOME_GEOMETRY.mobile 
    : HOME_GEOMETRY.desktop;
}

function updateLayout() {
  const geo = getGeometry();
  const rect = stage.getBoundingClientRect();
  const scale = rect.width / geo.viewBox[0];
  
  const tri = geo.triangle;
  const triCx = (tri.x + tri.w / 2) * scale;
  const triCy = (tri.y + tri.h / 2) * scale;
  
  triangle.style.left = `${tri.x * scale}px`;
  triangle.style.top = `${tri.y * scale}px`;
  triangle.style.width = `${tri.w * scale}px`;
  triangle.style.height = `${tri.h * scale}px`;
  
  linesSvg.setAttribute('width', rect.width);
  linesSvg.setAttribute('height', rect.height);
  linesSvg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
  linesSvg.innerHTML = '';
  
  const lineWidth = HOME_GEOMETRY.lines.stroke_width_px;
  
  Object.keys(pills).forEach(key => {
    const pill = pills[key];
    const p = geo.pills[key];
    
    pill.style.left = `${p.x * scale}px`;
    pill.style.top = `${p.y * scale}px`;
    pill.style.width = `${p.w * scale}px`;
    pill.style.height = `${p.h * scale}px`;
    
    pill.dataset.baseX = p.x * scale;
    pill.dataset.baseY = p.y * scale;
    pill.dataset.baseW = p.w * scale;
    pill.dataset.baseH = p.h * scale;
    
    const pillCx = (p.x + p.w / 2) * scale;
    const pillCy = (p.y + p.h / 2) * scale;
    
    const dx = pillCx - triCx;
    const dy = pillCy - triCy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    const shorten = (lineWidth / 2) + 1;
    const endDist = Math.max(0, dist - shorten);
    const endX = triCx + (dx / dist) * endDist;
    const endY = triCy + (dy / dist) * endDist;
    
    const cp1x = triCx;
    const cp1y = triCy + (endY - triCy) * 0.5;
    const cp2x = endX;
    const cp2y = triCy + (endY - triCy) * 0.5;
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M ${triCx} ${triCy} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`);
    path.setAttribute('stroke', 'var(--c-white)');
    path.setAttribute('stroke-width', lineWidth);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('pathLength', '1');
    path.style.strokeDasharray = '1';
    path.style.strokeDashoffset = '1';
    path.style.pointerEvents = 'none';
    
    linesSvg.appendChild(path);
  });
  
  if (!isReducedMotion) {
    const paths = linesSvg.querySelectorAll('path');
    paths.forEach((path, i) => {
      setTimeout(() => {
        path.style.strokeDashoffset = '0';
      }, i * 120);
    });
    
    setTimeout(() => {
      paths.forEach(path => {
        path.classList.add('is-drawn');
      });
      stage.classList.add('is-drifting');
      startDrift();
    }, 900 + (paths.length - 1) * 120 + 100);
  } else {
    const paths = linesSvg.querySelectorAll('path');
    paths.forEach(path => path.classList.add('is-drawn'));
  }
}

function startDrift() {
  if (isReducedMotion) return;
  
  function loop(timestamp) {
    if (!isVisible || isHidden || hoveredPill || focusedPill) {
      animationFrameId = requestAnimationFrame(loop);
      return;
    }
    
    const geo = getGeometry();
    const rect = stage.getBoundingClientRect();
    const scale = rect.width / geo.viewBox[0];
    const amplitude = 10 * scale;
    
    const tri = geo.triangle;
    const triCx = (tri.x + tri.w / 2) * scale;
    const triCy = (tri.y + tri.h / 2) * scale;
    const lineWidth = HOME_GEOMETRY.lines.stroke_width_px;
    
    const time = timestamp / 1000;
    
    Object.keys(pills).forEach(key => {
      const pill = pills[key];
      const params = driftParams[key];
      
      const dx = Math.sin((time / params.px) * 2 * Math.PI + params.phx) * amplitude;
      const dy = Math.sin((time / params.py) * 2 * Math.PI + params.phy) * amplitude;
      
      const clampedDx = Math.max(-amplitude, Math.min(amplitude, dx));
      const clampedDy = Math.max(-amplitude, Math.min(amplitude, dy));
      
      pill.style.transform = `translate3d(${clampedDx}px, ${clampedDy}px, 0)`;
      
      const baseX = parseFloat(pill.dataset.baseX);
      const baseY = parseFloat(pill.dataset.baseY);
      const baseW = parseFloat(pill.dataset.baseW);
      const baseH = parseFloat(pill.dataset.baseH);
      
      const pillCx = baseX + baseW / 2 + clampedDx;
      const pillCy = baseY + baseH / 2 + clampedDy;
      
      const vdx = pillCx - triCx;
      const vdy = pillCy - triCy;
      const dist = Math.sqrt(vdx * vdx + vdy * vdy);
      const shorten = (lineWidth / 2) + 1;
      const endDist = Math.max(0, dist - shorten);
      const endX = triCx + (vdx / dist) * endDist;
      const endY = triCy + (vdy / dist) * endDist;
      
      const cp1x = triCx;
      const cp1y = triCy + (endY - triCy) * 0.5;
      const cp2x = endX;
      const cp2y = triCy + (endY - triCy) * 0.5;
      
      const path = linesSvg.children[Object.keys(pills).indexOf(key)];
      if (path) {
        path.setAttribute('d', `M ${triCx} ${triCy} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`);
      }
    });
    
    animationFrameId = requestAnimationFrame(loop);
  }
  
  animationFrameId = requestAnimationFrame(loop);
}

const resizeObserver = new ResizeObserver(() => {
  cancelAnimationFrame(animationFrameId);
  stage.classList.remove('is-drifting');
  Object.values(pills).forEach(p => p.style.transform = 'translate3d(0,0,0)');
  updateLayout();
});
resizeObserver.observe(stage);

const intersectionObserver = new IntersectionObserver((entries) => {
  isVisible = entries[0].isIntersecting;
}, { threshold: 0.1 });
intersectionObserver.observe(document.getElementById('home'));

document.addEventListener('visibilitychange', () => {
  isHidden = document.hidden;
});

Object.values(pills).forEach(pill => {
  pill.addEventListener('mouseenter', () => { hoveredPill = pill; });
  pill.addEventListener('mouseleave', () => { hoveredPill = null; });
  pill.addEventListener('focus', () => { focusedPill = pill; });
  pill.addEventListener('blur', () => { focusedPill = null; });
});

document.fonts.ready.then(() => {
  updateLayout();
});