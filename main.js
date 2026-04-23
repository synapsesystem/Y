/* ============================================================
   Arugula Experience · main.js
   ============================================================ */

/* ── CURSOR ── */
const cd = document.getElementById('cd');
const cr = document.getElementById('cr');
let mx = -200, my = -200, rx = -200, ry = -200;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

(function cursorLoop() {
  cd.style.left = mx + 'px';
  cd.style.top  = my + 'px';
  rx += (mx - rx) * 0.1;
  ry += (my - ry) * 0.1;
  cr.style.left = rx + 'px';
  cr.style.top  = ry + 'px';
  requestAnimationFrame(cursorLoop);
})();

document.querySelectorAll('a, button, .fc, .gc, .vc, .pl').forEach(el => {
  el.addEventListener('mouseenter', () => cr.classList.add('h'));
  el.addEventListener('mouseleave', () => cr.classList.remove('h'));
});

/* ── NAV SCROLL STATE ── */
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('sc', scrollY > 60);
}, { passive: true });

/* ── PARALLAX HERO LAYERS ── */
const hp  = document.getElementById('hp');
const bf  = document.getElementById('bf');
const bm  = document.getElementById('bm');
const bn2 = document.getElementById('bn');

window.addEventListener('scroll', () => {
  const y = scrollY;
  hp.style.transform  = `translateY(${y * 0.4}px)`;
  bf.style.transform  = `translateY(${-y * 0.08}px)`;
  bm.style.transform  = `translateY(${-y * 0.16}px)`;
  bn2.style.transform = `translateY(${-y * 0.28}px)`;
}, { passive: true });

/* ── BACKGROUND PARTICLE CANVAS ── */
const bgCanvas = document.getElementById('bc');
const bgCtx    = bgCanvas.getContext('2d');
let W, H, pts = [];

function resizeBg() {
  W = bgCanvas.width  = innerWidth;
  H = bgCanvas.height = innerHeight;
}
resizeBg();
window.addEventListener('resize', () => { resizeBg(); makePts(); }, { passive: true });

function makePts() {
  pts = [];
  const n = Math.floor(W * H / 18000);
  for (let i = 0; i < n; i++) {
    pts.push({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      r:  Math.random() * 1.2 + 0.3,
      a:  Math.random() * 0.5 + 0.1
    });
  }
}
makePts();

(function drawBg() {
  bgCtx.clearRect(0, 0, W, H);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;

    bgCtx.beginPath();
    bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(200,152,42,${p.a})`;
    bgCtx.fill();

    for (let j = i + 1; j < pts.length; j++) {
      const q  = pts[j];
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < 110) {
        bgCtx.beginPath();
        bgCtx.moveTo(p.x, p.y);
        bgCtx.lineTo(q.x, q.y);
        bgCtx.strokeStyle = `rgba(200,152,42,${0.06 * (1 - d / 110)})`;
        bgCtx.lineWidth   = 0.5;
        bgCtx.stroke();
      }
    }
  }
  requestAnimationFrame(drawBg);
})();

/* ── ATMOSPHERE NIGHT-SKY CANVAS ── */
const atmCanvas = document.getElementById('ac');
const atmCtx    = atmCanvas.getContext('2d');
let stars = [];

function resizeAtm() {
  atmCanvas.width  = atmCanvas.offsetWidth  || 600;
  atmCanvas.height = atmCanvas.offsetHeight || 600;
}
resizeAtm();
window.addEventListener('resize', resizeAtm, { passive: true });

function makeStars() {
  stars = [];
  for (let i = 0; i < 220; i++) {
    stars.push({
      x: Math.random() * atmCanvas.width,
      y: Math.random() * (atmCanvas.height * 0.65),
      r: Math.random() * 1.2 + 0.2,
      f: Math.random() * Math.PI * 2,
      s: 0.01 + Math.random() * 0.025
    });
  }
}
makeStars();

(function drawAtm() {
  const W2 = atmCanvas.width;
  const H2 = atmCanvas.height;
  atmCtx.clearRect(0, 0, W2, H2);

  /* Sky gradient */
  const sky = atmCtx.createLinearGradient(0, 0, 0, H2);
  sky.addColorStop(0,   '#050302');
  sky.addColorStop(0.5, '#0e0905');
  sky.addColorStop(0.7, '#1a1008');
  sky.addColorStop(1,   '#2b1d0e');
  atmCtx.fillStyle = sky;
  atmCtx.fillRect(0, 0, W2, H2);

  /* Twinkling stars */
  for (const s of stars) {
    s.f += s.s;
    const a = 0.3 + 0.4 * Math.sin(s.f);
    atmCtx.beginPath();
    atmCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    atmCtx.fillStyle = `rgba(242,234,216,${a})`;
    atmCtx.fill();
  }

  /* Moon glow */
  const mg = atmCtx.createRadialGradient(W2 * 0.72, H2 * 0.18, 0, W2 * 0.72, H2 * 0.18, 80);
  mg.addColorStop(0, 'rgba(200,152,42,.18)');
  mg.addColorStop(1, 'transparent');
  atmCtx.fillStyle = mg;
  atmCtx.fillRect(0, 0, W2, H2);

  atmCtx.beginPath();
  atmCtx.arc(W2 * 0.72, H2 * 0.18, 18, 0, Math.PI * 2);
  atmCtx.fillStyle = 'rgba(242,234,216,.75)';
  atmCtx.fill();

  /* Horizon glow */
  const hg = atmCtx.createLinearGradient(0, H2 * 0.6, 0, H2);
  hg.addColorStop(0,   'transparent');
  hg.addColorStop(0.5, 'rgba(200,152,42,.06)');
  hg.addColorStop(1,   'rgba(43,29,14,.6)');
  atmCtx.fillStyle = hg;
  atmCtx.fillRect(0, 0, W2, H2);

  /* Acacia tree helper */
  function acacia(x, h, sw) {
    atmCtx.fillStyle = 'rgba(6,4,1,.97)';
    atmCtx.fillRect(x - sw / 2, H2 - h, sw, h);
    atmCtx.beginPath(); atmCtx.ellipse(x,         H2 - h,            sw * 9, sw * 3.5, 0, 0, Math.PI * 2); atmCtx.fill();
    atmCtx.beginPath(); atmCtx.ellipse(x - sw * 4, H2 - h + sw * 1.2, sw * 5, sw * 2.2, 0, 0, Math.PI * 2); atmCtx.fill();
    atmCtx.beginPath(); atmCtx.ellipse(x + sw * 4.5, H2 - h + sw,    sw * 6, sw * 2.5, 0, 0, Math.PI * 2); atmCtx.fill();
  }

  function smallTree(x, h, sw) {
    atmCtx.fillStyle = 'rgba(6,4,1,.97)';
    atmCtx.fillRect(x - sw / 2, H2 - h, sw, h);
    atmCtx.beginPath(); atmCtx.ellipse(x, H2 - h, sw * 4, sw * 2.8, 0, 0, Math.PI * 2); atmCtx.fill();
  }

  acacia(W2 * 0.18, H2 * 0.48, 4);
  smallTree(W2 * 0.35, H2 * 0.28, 3);
  acacia(W2 * 0.62, H2 * 0.55, 5);
  smallTree(W2 * 0.80, H2 * 0.32, 3);
  smallTree(W2 * 0.90, H2 * 0.24, 2.5);

  /* Ground fade */
  const gd = atmCtx.createLinearGradient(0, H2 * 0.85, 0, H2);
  gd.addColorStop(0, 'transparent');
  gd.addColorStop(1, 'rgba(6,4,1,.95)');
  atmCtx.fillStyle = gd;
  atmCtx.fillRect(0, 0, W2, H2);

  requestAnimationFrame(drawAtm);
})();

/* ── SCROLL REVEAL ── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.rv').forEach(el => revealObs.observe(el));

/* ── COUNTER ANIMATION ── */
function animateCounter(el) {
  const target   = parseFloat(el.dataset.target);
  const decimals = parseInt(el.dataset.dec || 0);
  const suffix   = el.dataset.suf || '';
  const duration = 1800;
  const startTime = performance.now();

  (function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const value    = target * eased;
    el.textContent = (decimals ? value.toFixed(decimals) : Math.floor(value)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  })(startTime);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.sn[data-target]').forEach(el => counterObs.observe(el));

/* ── WHATSAPP BOOKING ── */
function doBook() {
  const name   = document.getElementById('fn2').value  || 'Guest';
  const phone  = document.getElementById('ph').value   || '';
  const date   = document.getElementById('dt').value   || 'TBC';
  const time   = document.getElementById('tm').value   || 'TBC';
  const guests = document.getElementById('gs2').value  || 'TBC';
  const notes  = document.getElementById('nt').value   || 'None';

  const msg =
    `Hi, I'd like to reserve a table at Arugula Experience Hoedspruit.\n\n` +
    `👤 Name: ${name}\n` +
    `📅 Date: ${date}\n` +
    `🕐 Time: ${time}\n` +
    `👥 Guests: ${guests}\n` +
    `📝 Notes: ${notes}\n` +
    `📞 Contact: ${phone}`;

  window.open('https://wa.me/27677723822?text=' + encodeURIComponent(msg), '_blank');
}

/* ── SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
