/* ── CONFIG ── */
const WA_NUM = "27820649768";
const wa = msg => window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg)}`,'_blank');
const zar = n => 'R\u00a0' + Math.round(n).toLocaleString('en-ZA');

/* ── CUSTOM CURSOR ── */
const cur = document.getElementById('cursor');
const curRing = document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', e=>{
  mx=e.clientX; my=e.clientY;
  cur.style.left=mx+'px'; cur.style.top=my+'px';
});
function animRing(){
  rx += (mx-rx)*0.12; ry += (my-ry)*0.12;
  curRing.style.left=rx+'px'; curRing.style.top=ry+'px';
  requestAnimationFrame(animRing);
}
animRing();

/* ── HERO PARTICLES ── */
(()=>{
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  let W,H,pts=[];
  function resize(){ W=canvas.width=window.innerWidth; H=canvas.height=window.innerHeight; }
  resize(); window.addEventListener('resize',resize);

  for(let i=0;i<55;i++){
    pts.push({
      x:Math.random()*W, y:Math.random()*H,
      vx:(Math.random()-.5)*0.3, vy:(Math.random()-.5)*0.3,
      r:Math.random()*1.5+0.5,
      o:Math.random()*0.5+0.1,
      pulse:Math.random()*Math.PI*2
    });
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    pts.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy; p.pulse+=0.012;
      if(p.x<0)p.x=W; if(p.x>W)p.x=0;
      if(p.y<0)p.y=H; if(p.y>H)p.y=0;
      const ao = p.o + Math.sin(p.pulse)*0.15;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(0,232,118,${ao})`;
      ctx.shadowBlur=8; ctx.shadowColor='rgba(0,232,118,0.5)';
      ctx.fill();
    });
    // draw lines between close particles
    ctx.shadowBlur=0;
    for(let i=0;i<pts.length;i++){
      for(let j=i+1;j<pts.length;j++){
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if(d<120){
          ctx.beginPath();
          ctx.moveTo(pts[i].x,pts[i].y);
          ctx.lineTo(pts[j].x,pts[j].y);
          ctx.strokeStyle=`rgba(0,232,118,${(1-d/120)*0.07})`;
          ctx.lineWidth=0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ── SCROLL REVEAL ── */
const ro = new IntersectionObserver(entries=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('in'); });
},{threshold:.08});
document.querySelectorAll('.reveal').forEach(el=>ro.observe(el));

/* ── FAQ ── */
function toggleFaq(item){
  const open = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i=>i.classList.remove('open'));
  if(!open) item.classList.add('open');
}

/* ── DASHBOARD TABS ── */
function switchTab(name, btn){
  document.querySelectorAll('.dash-tab').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.dash-tab-panel').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-'+name).classList.add('active');
}

/* ── WIZARD STATE ── */
const S = {loc:'', prop:'', bill:2500, ls:'', name:'', phone:'', email:'', area:''};
let curQ = 1;

function pick(el){
  const g = el.dataset.group;
  document.querySelectorAll(`[data-group="${g}"]`).forEach(o=>o.classList.remove('sel'));
  el.classList.add('sel');
  const map = {loc:'loc', prop:'prop', ls:'ls'};
  if(map[g]) S[map[g]] = el.dataset.val;
  const nextMap = {loc:'qn1', prop:'qn2', ls:'qn4'};
  if(nextMap[g]){const b=document.getElementById(nextMap[g]);if(b)b.disabled=false;}
  updateDash();
}

function billChange(el){
  S.bill = parseInt(el.value);
  const pct = ((S.bill-500)/(20000-500))*100;
  el.style.background = `linear-gradient(to right,var(--volt) ${pct}%,rgba(120,160,255,0.11) ${pct}%)`;
  document.getElementById('bill-disp').textContent = zar(S.bill);
  updateDash();
}

function capCheck(){
  S.name = document.getElementById('cap-name').value.trim();
  S.phone = document.getElementById('cap-phone').value.trim();
  document.getElementById('q-submit').disabled = !(S.name && S.phone);
}

function goQ(n){
  document.getElementById('qs'+curQ).classList.remove('active');
  curQ = n;
  document.getElementById('qs'+n).classList.add('active');
  for(let i=1;i<=5;i++){
    const p = document.getElementById('pip-'+i);
    p.className = 'q-step-pip' + (i<n?' done':i===n?' active':'');
  }
  document.getElementById('calculator').scrollIntoView({behavior:'smooth',block:'start'});
}

/* ── LIVE DASHBOARD ── */
function updateDash(){
  if(!S.bill) return;
  const TARIFF=2.80, SUN=5.8, EFF=0.80, CPK=9500;
  const BAT={critical:1.48, moderate:1.35, minor:1.18, none:1.08};
  const COV={house:0.88, townhouse:0.82, business:0.75, farm:0.85, industrial:0.70, school:0.78};

  const cov = COV[S.prop] || 0.82;
  const batMul = BAT[S.ls] || 1.18;
  const mKwh = S.bill / TARIFF;
  const sKwh = mKwh * cov;
  const rawKwp = sKwh / (SUN * EFF * 30);
  const kwp = Math.max(1.5, Math.min(Math.ceil(rawKwp*2)/2, 50));
  const saving = Math.round(sKwh * TARIFF);
  const cost = Math.round(kwp * CPK * batMul);
  const payback = Math.round(cost / saving);
  const panels = Math.ceil(kwp / 0.55);
  const inv = kwp<=3?'3kW':kwp<=5?'5kW':kwp<=8?'8kW':kwp<=12?'12kW':'15kW+';
  const bat = S.ls==='none'?null:S.ls==='minor'?'2.5kWh Li':S.ls==='moderate'?'5.12kWh Li (48V)':'10.24kWh Li (48V)';
  const sysType = S.ls==='none'?'Grid-Tied':S.ls==='minor'?'Hybrid (light)':'Off-Grid Hybrid';

  document.getElementById('dash-idle').style.display='none';
  const live = document.getElementById('dash-live');
  live.classList.add('show');
  document.getElementById('status-dot').classList.add('live');
  document.getElementById('dash-status-txt').textContent = 'LIVE · UPDATING';

  animNum('dh-saving', saving, zar);
  document.getElementById('dh-sub').textContent = `${zar(saving * 12)} per year — every year, for 25+ years`;

  document.getElementById('dk-annual').textContent = zar(saving*12);
  document.getElementById('dk-size').textContent = kwp + ' kWp';
  document.getElementById('dk-payback').textContent = payback < 24 ? payback + ' mo' : Math.round(payback/12) + ' yr';

  document.getElementById('dash-spec').innerHTML = [
    {k:'System type', v:sysType},
    {k:'System size', v:kwp+' kWp'},
    {k:'Panels', v:panels+'× 550W mono'},
    {k:'Inverter', v:inv},
    {k:'Battery', v:bat||'Not required'},
    {k:'Est. investment', v:zar(cost)+' installed', c:'volt'},
    {k:'Finance option', v:zar(Math.round(cost/36))+'/mo · 36 months'},
  ].map(r=>`<div class="dsl-row"><span class="dsl-key">${r.k}</span><span class="dsl-val ${r.c||''}">${r.v}</span></div>`).join('');

  const max = saving*60;
  document.getElementById('dash-proj').innerHTML = [
    {yr:'Yr 1', v:saving*12},
    {yr:'Yr 2', v:saving*24},
    {yr:'Yr 3', v:saving*36},
    {yr:'Yr 5', v:saving*60},
  ].map(r=>`<div class="proj-row"><span class="proj-yr mono">${r.yr}</span><div class="proj-bar"><div class="proj-fill" style="width:${Math.min((r.v/max)*100,100)}%"></div></div><span class="proj-amt mono">${zar(r.v)}</span></div>`).join('');

  document.getElementById('dash-finance').innerHTML = [
    {k:'Current annual bill',       v:zar(S.bill*12)},
    {k:'Annual saving',             v:zar(saving*12),    c:'volt'},
    {k:'Bill after solar',          v:zar((S.bill-saving)*12)+'/yr', c:'volt'},
    {k:'5-year cumulative saving',  v:zar(saving*60),    c:'volt'},
    {k:'10-year net return',        v:zar(saving*120-cost), c:'volt'},
    {k:'Full payback at',           v:payback<24?payback+' months':Math.round(payback/12)+' years', c:'volt'},
  ].map(r=>`<div class="dsl-row"><span class="dsl-key">${r.k}</span><span class="dsl-val ${r.c||''}">${r.v}</span></div>`).join('');

  window._calc = {kwp, saving, cost, payback, panels, inv, bat, sysType};
}

/* Animated counter */
function animNum(id, to, fmt){
  const el = document.getElementById(id);
  const dur = 950;
  const start = performance.now();
  function step(ts){
    const p = Math.min((ts-start)/dur,1);
    const ep = 1-Math.pow(1-p,4);
    el.textContent = fmt(Math.round(to*ep));
    if(p<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ── CALCULATE & SEND ── */
function calculate(){
  S.email = document.getElementById('cap-email').value.trim();
  S.area  = document.getElementById('cap-area').value.trim();
  updateDash();
  sendSolarWA();
}

function sendSolarWA(){
  const c = window._calc;
  if(!c || !S.name || !S.phone){alert('Please complete your name and phone number.');return;}
  const msg =
`☀️ SOLAR INVESTMENT ENQUIRY — Master of Masters

Good day. I completed the Solar Intelligence Engine on your website and would like to proceed with a free on-site assessment.

Contact Details:
• Name: ${S.name}
• WhatsApp: ${S.phone}${S.email?'\n• Email: '+S.email:''}${S.area?'\n• Area: '+S.area:''}

Property Profile:
• Location: ${S.loc||'Not specified'}
• Property Type: ${S.prop||'Not specified'}
• Monthly Bill: ${zar(S.bill)}
• Loadshedding: ${S.ls||'Not specified'}

Calculated Results:
• Projected Monthly Saving: ${zar(c.saving)}
• Recommended System: ${c.kwp}kWp · ${c.sysType}
• Configuration: ${c.panels}× 550W panels · ${c.inv} inverter
• Battery Storage: ${c.bat||'Not required (grid-tied)'}
• Estimated Investment: ${zar(c.cost)}
• Projected Payback: ${c.payback} months

I would like to book a free on-site assessment to confirm these figures and receive a formal written quote. Please advise on your available times.`;
  wa(msg);
}

/* ── CONSTRUCTION WA ── */
function sendBuildWA(){
  const name   = document.getElementById('b-name').value.trim();
  const phone  = document.getElementById('b-phone').value.trim();
  const loc    = document.getElementById('b-loc').value.trim();
  const svc    = document.getElementById('b-svc').value;
  const budget = document.getElementById('b-budget').value;
  const time   = document.getElementById('b-time').value;
  const detail = document.getElementById('b-detail').value.trim();
  if(!name||!phone){alert('Please enter your name and WhatsApp number.');return;}
  const msg =
`🏗️ CONSTRUCTION QUOTE ENQUIRY — Master of Masters

Good day. I would like to request a free site consultation and preliminary estimate.

Contact Details:
• Name: ${name}
• WhatsApp: ${phone}
• Location: ${loc||'Not specified'}

Project Details:
• Service: ${svc||'Not specified'}
• Budget: ${budget||'Not specified'}
• Start: ${time||'Not specified'}
${detail?'• Description: '+detail:''}

I would like to arrange a free site consultation and receive a written, itemised quote. Please contact me at your earliest convenience.`;
  wa(msg);
}

/* ── BILL SLIDER INIT ── */
(()=>{
  const el = document.getElementById('bill-range');
  if(el){
    const pct = ((2500-500)/(20000-500))*100;
    el.style.background = `linear-gradient(to right,var(--volt) ${pct}%,rgba(120,160,255,0.11) ${pct}%)`;
  }
})();
