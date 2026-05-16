/* ── CONFIG ── */
const WA_NUM = "27820649768";
const wa = msg => window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg)}`, '_blank');

/* ── MOBILE NAV ── */
function toggleMenu() {
  const m = document.getElementById('nav-mobile');
  m.classList.toggle('open');
}

/* ── NAV SCROLL EFFECT ── */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  if (window.scrollY > 40) {
    nav.style.boxShadow = '0 4px 32px rgba(0,0,0,0.10)';
  } else {
    nav.style.boxShadow = '0 2px 20px rgba(0,0,0,0.06)';
  }
});

/* ── HERO PARTICLES ── */
(()=>{
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, pts = [];

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 45; i++) {
    pts.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * 0.35, vy: (Math.random() - .5) * 0.35,
      r: Math.random() * 2 + 1,
      o: Math.random() * 0.4 + 0.1,
      p: Math.random() * Math.PI * 2
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.p += 0.01;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      const ao = p.o + Math.sin(p.p) * 0.12;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,168,85,${ao})`;
      ctx.fill();
    });
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d < 110) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(0,168,85,${(1-d/110)*0.06})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ── SCROLL REVEAL ── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ── SEND QUOTE VIA WHATSAPP ── */
function sendQuote() {
  const name   = document.getElementById('qf-name').value.trim();
  const phone  = document.getElementById('qf-phone').value.trim();
  const svc    = document.getElementById('qf-svc').value;
  const detail = document.getElementById('qf-detail').value.trim();

  if (!name || !phone) {
    alert('Please enter your name and WhatsApp number so we can contact you.');
    return;
  }

  const msg =
`🏗️ QUOTE REQUEST — Master of Masters

Good day! I would like to request a free quote.

My Details:
• Name: ${name}
• WhatsApp: ${phone}

Service Required: ${svc || 'Not specified'}

Project Details:
${detail || 'No additional details provided.'}

Please contact me at your earliest convenience. Thank you!`;

  wa(msg);
}
