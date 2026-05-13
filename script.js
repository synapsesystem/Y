/* ================================
   STUDENT HUB — script.js v3.0
   Phase 1: Auth + Profiles + Dashboard
   ================================ */

/* ================================
   AUTH SYSTEM
   ================================ */
const Auth = {
  // Get all registered users
  getUsers() {
    return JSON.parse(localStorage.getItem('sh-users') || '{}');
  },

  // Save users object
  saveUsers(users) {
    localStorage.setItem('sh-users', JSON.stringify(users));
  },

  // Get currently logged-in user
  getUser() {
    const email = localStorage.getItem('sh-current-user');
    if (!email) return null;
    const users = this.getUsers();
    return users[email] || null;
  },

  // Register new user
  register(data) {
    const users = this.getUsers();
    if (users[data.email]) return { ok: false, msg: 'An account with this email already exists.' };
    users[data.email] = {
      ...data,
      joinDate: new Date().toISOString(),
      streak: 0,
      lastVisit: '',
      daysActive: 0,
      sessionsCompleted: 0,
      tasksDone: 0,
      activityLog: [],
    };
    this.saveUsers(users);
    localStorage.setItem('sh-current-user', data.email);
    return { ok: true };
  },

  // Login
  login(email, password) {
    const users = this.getUsers();
    const user  = users[email];
    if (!user) return { ok: false, msg: 'No account found with this email.' };
    if (user.password !== password) return { ok: false, msg: 'Incorrect password. Please try again.' };
    localStorage.setItem('sh-current-user', email);
    return { ok: true };
  },

  // Logout
  logout() {
    localStorage.removeItem('sh-current-user');
    window.location.href = 'login.html';
  },

  // Update user data
  updateUser(updates) {
    const email = localStorage.getItem('sh-current-user');
    if (!email) return;
    const users = this.getUsers();
    if (!users[email]) return;
    users[email] = { ...users[email], ...updates };
    this.saveUsers(users);
  },

  // Record today's visit + update streak
  recordVisit() {
    const user = this.getUser();
    if (!user) return;
    const today     = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let { streak = 0, lastVisit = '', daysActive = 0 } = user;

    if (lastVisit === today) return; // already logged today

    if (lastVisit === yesterday.toDateString()) streak += 1;
    else if (lastVisit) streak = 1;
    else streak = 1;

    daysActive += 1;

    // Add to activity log (keep last 70 entries)
    const log = user.activityLog || [];
    log.push({ date: today, level: 1 });
    if (log.length > 70) log.shift();

    this.updateUser({ streak, lastVisit: today, daysActive, activityLog: log });
  },

  // Require login — redirect if not logged in
  requireAuth() {
    if (!this.getUser()) {
      window.location.href = 'login.html';
    }
  },

  // Redirect if already logged in
  redirectIfLoggedIn() {
    if (this.getUser()) {
      window.location.href = 'dashboard.html';
    }
  }
};

/* Global logout function */
function logoutUser() { Auth.logout(); }

/* ================================
   NAV USER WIDGET — populate if logged in
   ================================ */
function initNavUser() {
  const user    = Auth.getUser();
  const navUser = document.getElementById('nav-user');
  if (!navUser) return;

  if (user) {
    const initials = ((user.firstName || '?')[0] + (user.lastName || '')[0]).toUpperCase();
    const avatarEl = document.getElementById('nav-avatar');
    const nameEl   = document.getElementById('nav-username');
    if (avatarEl) avatarEl.textContent = initials;
    if (nameEl)   nameEl.textContent   = user.firstName;
    navUser.style.display = 'flex';
  } else {
    // Replace nav-user with login link
    navUser.innerHTML = `<a href="login.html" class="btn btn-outline" style="font-size:12px;padding:8px 16px;">Sign In</a>`;
    navUser.style.display = 'flex';
  }
}

/* ================================
   LOGIN PAGE LOGIC
   ================================ */
function showTab(tab) {
  const panels  = ['login', 'register'];
  panels.forEach(p => {
    document.getElementById('panel-' + p)?.classList.remove('active');
    document.getElementById('tab-' + p + '-btn')?.classList.remove('active');
  });
  document.getElementById('panel-' + tab)?.classList.add('active');
  document.getElementById('tab-' + tab + '-btn')?.classList.add('active');
}

function togglePw(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? '👁' : '🙈';
}

function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('login-email')?.value.trim();
  const password = document.getElementById('login-password')?.value;
  const errEl    = document.getElementById('login-error');
  const btnText  = document.getElementById('login-btn-text');

  if (errEl) errEl.textContent = '';
  if (btnText) btnText.textContent = 'Signing in...';

  setTimeout(() => {
    const result = Auth.login(email, password);
    if (!result.ok) {
      if (errEl) errEl.textContent = result.msg;
      if (btnText) btnText.textContent = 'Sign In';
      return;
    }
    Auth.recordVisit();
    window.location.href = 'dashboard.html';
  }, 600);
}

function handleRegister(e) {
  e.preventDefault();
  const firstName = document.getElementById('reg-firstname')?.value.trim();
  const lastName  = document.getElementById('reg-lastname')?.value.trim();
  const email     = document.getElementById('reg-email')?.value.trim().toLowerCase();
  const grade     = document.getElementById('reg-grade')?.value;
  const province  = document.getElementById('reg-province')?.value;
  const school    = document.getElementById('reg-school')?.value.trim();
  const password  = document.getElementById('reg-password')?.value;
  const errEl     = document.getElementById('register-error');
  const btnText   = document.getElementById('register-btn-text');

  if (errEl) errEl.textContent = '';

  if (!firstName || !lastName || !email || !grade || !province || !school || !password) {
    if (errEl) errEl.textContent = 'Please fill in all required fields.';
    return;
  }

  if (password.length < 6) {
    if (errEl) errEl.textContent = 'Password must be at least 6 characters.';
    return;
  }

  if (btnText) btnText.textContent = 'Creating account...';

  setTimeout(() => {
    const result = Auth.register({ firstName, lastName, email, grade, province, school, password });
    if (!result.ok) {
      if (errEl) errEl.textContent = result.msg;
      if (btnText) btnText.textContent = 'Create Account';
      return;
    }
    Auth.recordVisit();
    window.location.href = 'dashboard.html';
  }, 800);
}

/* ================================
   DASHBOARD LOGIC
   ================================ */
function initDashboard() {
  const user = Auth.getUser();
  if (!user) return;

  // Greeting by time
  const hour = new Date().getHours();
  const greetingEl = document.getElementById('dash-time-greeting');
  if (greetingEl) {
    greetingEl.textContent =
      hour < 12 ? 'Good morning ☀️' :
      hour < 17 ? 'Good afternoon 👋' : 'Good evening 🌙';
  }

  // Name + meta
  const nameEl = document.getElementById('dash-name');
  const metaEl = document.getElementById('dash-meta');
  const avatarEl = document.getElementById('dash-avatar');
  const navAvatarEl = document.getElementById('nav-avatar');

  const initials = ((user.firstName || '?')[0] + (user.lastName || '')[0]).toUpperCase();
  if (nameEl)   nameEl.textContent   = user.firstName + ' ' + user.lastName;
  if (metaEl)   metaEl.textContent   = [user.grade, user.school, user.province].filter(Boolean).join(' · ');
  if (avatarEl) avatarEl.textContent = initials;
  if (navAvatarEl) navAvatarEl.textContent = initials;

  // Stat cards
  const todos    = JSON.parse(localStorage.getItem('sh-todos') || '[]');
  const tasksDone = todos.filter(t => t.done).length;

  // Save tasks done to user profile
  Auth.updateUser({ tasksDone });

  setText('ds-streak',   user.streak || 0);
  setText('ds-tasks',    tasksDone);
  setText('ds-sessions', user.sessionsCompleted || 0);
  setText('ds-days',     user.daysActive || 0);

  // Grade average from saved grades
  const savedGrades = JSON.parse(localStorage.getItem('sh-saved-grades') || '[]');
  if (savedGrades.length > 0) {
    const avg = savedGrades.reduce((a, b) => a + b.pct, 0) / savedGrades.length;
    setText('ds-avg', Math.round(avg) + '%');
    renderDashGrades(savedGrades);
  }

  // To-do preview
  renderDashTodos(todos);

  // Deadlines
  renderDashDeadlines();

  // Activity grid
  renderActivityGrid(user.activityLog || []);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function renderDashGrades(grades) {
  const el = document.getElementById('dash-grades-content');
  if (!el || grades.length === 0) return;
  el.innerHTML = grades.slice(0, 5).map(g => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 24px;border-bottom:1px solid var(--border);">
      <span style="font-size:13px;color:var(--text);">${g.subject || 'Subject'}</span>
      <span style="font-family:var(--font-display);font-size:15px;font-weight:700;color:${g.pct>=70?'var(--green)':g.pct>=50?'#ffb400':'#ff5050'};">${g.pct}%</span>
    </div>
  `).join('');
}

function renderDashTodos(todos) {
  const el = document.getElementById('dash-todos-content');
  if (!el) return;
  const active = todos.filter(t => !t.done).slice(0, 5);
  if (active.length === 0) return;
  el.innerHTML = active.map(t => `
    <div style="display:flex;align-items:center;gap:10px;padding:12px 24px;border-bottom:1px solid var(--border);">
      <div class="todo-priority ${t.priority}" style="width:8px;height:8px;border-radius:50%;flex-shrink:0;background:${t.priority==='high'?'#ff5050':t.priority==='low'?'var(--green)':'#ffb400'}"></div>
      <span style="font-size:13px;color:var(--text);">${t.text}</span>
    </div>
  `).join('');
}

function renderDashDeadlines() {
  const el = document.getElementById('dash-deadlines-content');
  if (!el) return;

  const deadlines = [
    { name: 'NSFAS',           date: '2026-09-30' },
    { name: 'Sasol Bursary',   date: '2026-07-31' },
    { name: 'Allan Gray',      date: '2026-05-15' },
    { name: 'Nedbank',         date: '2026-06-30' },
    { name: 'Absa Bursary',    date: '2026-08-15' },
  ];

  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = deadlines
    .map(d => ({ ...d, diff: Math.ceil((new Date(d.date) - today) / 86400000) }))
    .filter(d => d.diff > 0)
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 5);

  el.innerHTML = upcoming.map(d => {
    const cls = d.diff <= 14 ? 'urgent' : d.diff <= 45 ? 'soon' : 'ok';
    return `
      <div class="dash-deadline-item">
        <span class="ddi-name">${d.name}</span>
        <span class="ddi-days ${cls}">${d.diff}d</span>
      </div>
    `;
  }).join('');
}

function renderActivityGrid(log) {
  const grid = document.getElementById('activity-grid');
  if (!grid) return;

  // Build last 28 days
  const days = 28;
  const today = new Date(); today.setHours(0,0,0,0);
  const logMap = {};
  log.forEach(e => { logMap[e.date] = e.level || 1; });

  grid.innerHTML = '';
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key   = d.toDateString();
    const level = logMap[key] || 0;
    const box   = document.createElement('div');
    box.className = 'act-box';
    if (level > 0) box.dataset.level = Math.min(level, 3);
    box.title = d.toLocaleDateString('en-ZA', { day:'numeric', month:'short' }) + (level ? ' — Active' : '');
    grid.appendChild(box);
  }
}

/* ================================
   PRINT REPORT
   ================================ */
function printReport() {
  const user = Auth.getUser();
  if (!user) return;

  const todos    = JSON.parse(localStorage.getItem('sh-todos') || '[]');
  const tasksDone = todos.filter(t => t.done).length;

  const report = document.getElementById('print-report');
  if (report) {
    report.style.display = 'block';
    setText('report-date', 'Generated: ' + new Date().toLocaleDateString('en-ZA', { day:'numeric', month:'long', year:'numeric' }));
    setText('report-name', user.firstName + ' ' + user.lastName);
    setText('report-meta', `${user.grade} · ${user.school} · ${user.province}`);
    const statsEl = document.getElementById('report-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <table style="width:100%;border-collapse:collapse;margin-top:24px;">
          <tr style="border-bottom:2px solid #000;">
            <th style="text-align:left;padding:10px 0;">Metric</th>
            <th style="text-align:right;padding:10px 0;">Value</th>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Day Streak</td>
            <td style="text-align:right;padding:10px 0;">${user.streak || 0} days</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Days Active on Platform</td>
            <td style="text-align:right;padding:10px 0;">${user.daysActive || 0} days</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Tasks Completed</td>
            <td style="text-align:right;padding:10px 0;">${tasksDone}</td>
          </tr>
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:10px 0;">Study Sessions (Pomodoro)</td>
            <td style="text-align:right;padding:10px 0;">${user.sessionsCompleted || 0}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;">Member Since</td>
            <td style="text-align:right;padding:10px 0;">${new Date(user.joinDate).toLocaleDateString('en-ZA', { day:'numeric', month:'long', year:'numeric' })}</td>
          </tr>
        </table>
      `;
    }
  }
  window.print();
  if (report) report.style.display = 'none';
}

/* ================================
   PROFILE PAGE
   ================================ */
function initProfilePage() {
  const user = Auth.getUser();
  if (!user) return;

  const initials = ((user.firstName || '?')[0] + (user.lastName || '')[0]).toUpperCase();

  setText('profile-avatar-big', initials);
  setText('profile-fullname',   user.firstName + ' ' + user.lastName);
  setText('profile-school-label', [user.grade, user.school, user.province].filter(Boolean).join(' · '));
  setText('badge-streak-val',   user.streak || 0);
  setText('badge-since',        new Date(user.joinDate || Date.now()).getFullYear());
  setText('psm-tasks',          user.tasksDone || 0);
  setText('psm-sessions',       user.sessionsCompleted || 0);
  setText('psm-days',           user.daysActive || 0);

  // Pre-fill form
  setVal('pf-firstname', user.firstName || '');
  setVal('pf-lastname',  user.lastName  || '');
  setVal('pf-email',     user.email     || '');
  setVal('pf-grade',     user.grade     || '');
  setVal('pf-province',  user.province  || '');
  setVal('pf-school',    user.school    || '');
  setVal('pf-goals',     user.goals     || '');
  setVal('pf-subjects',  user.subjects  || '');
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function saveProfile(e) {
  e.preventDefault();
  const updates = {
    firstName: document.getElementById('pf-firstname')?.value.trim(),
    lastName:  document.getElementById('pf-lastname')?.value.trim(),
    grade:     document.getElementById('pf-grade')?.value,
    province:  document.getElementById('pf-province')?.value,
    school:    document.getElementById('pf-school')?.value.trim(),
    goals:     document.getElementById('pf-goals')?.value.trim(),
    subjects:  document.getElementById('pf-subjects')?.value.trim(),
  };
  Auth.updateUser(updates);
  showToast('✅ Profile saved!');
  initProfilePage(); // refresh display
}

function changePassword(e) {
  e.preventDefault();
  const current = document.getElementById('pw-current')?.value;
  const newPw   = document.getElementById('pw-new')?.value;
  const confirm = document.getElementById('pw-confirm')?.value;
  const user    = Auth.getUser();

  if (user.password !== current) { showToast('❌ Current password is wrong'); return; }
  if (newPw.length < 6)          { showToast('❌ New password must be 6+ characters'); return; }
  if (newPw !== confirm)          { showToast('❌ Passwords don\'t match'); return; }

  Auth.updateUser({ password: newPw });
  document.getElementById('pw-current').value = '';
  document.getElementById('pw-new').value     = '';
  document.getElementById('pw-confirm').value = '';
  showToast('✅ Password updated!');
}

/* ================================
   GLOBAL INIT
   ================================ */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';

  // Auth guards
  if (page === 'login.html') {
    Auth.redirectIfLoggedIn();
  }

  if (['dashboard.html', 'profile.html'].includes(page)) {
    Auth.requireAuth();
    Auth.recordVisit();
  }

  // Page-specific init
  if (page === 'dashboard.html') initDashboard();
  if (page === 'profile.html')   initProfilePage();

  // Nav user widget on all pages
  initNavUser();

  // Streak on all pages
  initStreakBanner();

  // Everything else
  revealOnScroll();
  setTimeout(revealOnScroll, 200);
});

/* ================================
   STREAK BANNER (homepage + tools)
   ================================ */
function initStreakBanner() {
  const countEl = document.getElementById('streak-count');
  const msgEl   = document.getElementById('streak-msg');
  if (!countEl) return;

  const user = Auth.getUser();
  const streak = user ? (user.streak || 0) : parseInt(localStorage.getItem('sh-streak') || '0');

  countEl.textContent = streak;

  const msgs = [
    'Keep going — every day counts!',
    'You showed up. That\'s already winning.',
    'Consistency is the secret weapon.',
    'Champions show up every single day.',
    'Your future self is thanking you.',
  ];

  if (streak >= 7 && msgEl)    msgEl.textContent = `🏆 ${streak} days strong! You\'re unstoppable.`;
  else if (streak >= 3 && msgEl) msgEl.textContent = msgs[streak % msgs.length];
  else if (msgEl) msgEl.textContent = 'Visit daily to build your streak!';
}

/* ================================
   SHARED NAV / SCROLL / REVEAL
   ================================ */
const header = document.querySelector('header');
if (header) {
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });
}

(function() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
})();

function toggleMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.getElementById('hamburger');
  if (!nav || !btn) return;
  const open = nav.classList.toggle('open');
  btn.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

function closeMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const btn = document.getElementById('hamburger');
  if (!nav || !btn) return;
  nav.classList.remove('open');
  btn.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileNav(); });

(function() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    bar.style.width = Math.min(window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100, 100) + '%';
  }, { passive: true });
})();

(function() {
  const btn = document.getElementById('back-top');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 400), { passive: true });
})();

function revealOnScroll() {
  document.querySelectorAll('.reveal:not(.active)').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 70) el.classList.add('active');
  });
}
window.addEventListener('scroll', revealOnScroll, { passive: true });

function showToast(msg, duration = 3200) {
  let toast = document.getElementById('toast');
  if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; document.body.appendChild(toast); }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

function scrollToSection() {
  const el = document.getElementById('features');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ================================
   QUOTES
   ================================ */
const ALL_QUOTES = [
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "Small steps every day add up to massive results.", author: "Unknown" },
  { text: "You are your only limit.", author: "Unknown" },
  { text: "Don't wish for it. Work for it.", author: "Unknown" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Success is the sum of small efforts repeated daily.", author: "Robert Collier" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Push yourself because no one else is going to do it for you.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Your future is created by what you do today.", author: "Unknown" },
];
let lastQuoteIndex = -1;

function getRandomQuote() {
  let idx;
  do { idx = Math.floor(Math.random() * ALL_QUOTES.length); } while (idx === lastQuoteIndex);
  lastQuoteIndex = idx;
  return ALL_QUOTES[idx];
}

function newQuote() {
  const textEl = document.getElementById('quote-text');
  const authEl = document.getElementById('quote-author');
  if (!textEl) return;
  textEl.style.opacity = '0';
  setTimeout(() => {
    const q = getRandomQuote();
    textEl.textContent = q.text;
    if (authEl) authEl.textContent = '— ' + q.author;
    textEl.style.opacity = '1';
  }, 250);
}

function copyQuote() {
  const textEl = document.getElementById('quote-text');
  if (!textEl) return;
  navigator.clipboard.writeText(textEl.textContent).then(() => showToast('Quote copied! 📋'));
}

function shareQuote() {
  const textEl = document.getElementById('quote-text');
  if (!textEl) return;
  window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent('"' + textEl.textContent + '" — Student Hub'), '_blank');
}

/* ================================
   POMODORO TIMER
   ================================ */
(function() {
  const timerEl  = document.getElementById('timer-time');
  const phaseEl  = document.getElementById('timer-phase');
  const startBtn = document.getElementById('timer-start');
  const resetBtn = document.getElementById('timer-reset');
  const ring     = document.getElementById('timer-ring-fill');
  const modeBtns = document.querySelectorAll('.mode-btn');
  if (!timerEl) return;

  const MODES = {
    focus: { label: 'Focus', mins: 60 },
    short: { label: 'Short Break', mins: 5 },
    long:  { label: 'Long Break', mins: 15 },
  };
  const CIRC = 2 * Math.PI * 70;
  let mode = 'focus', total = MODES.focus.mins * 60, remaining = total, running = false, interval = null;

  function render() {
    const m = String(Math.floor(remaining / 60)).padStart(2, '0');
    const s = String(remaining % 60).padStart(2, '0');
    timerEl.textContent = m + ':' + s;
    if (phaseEl) phaseEl.textContent = MODES[mode].label;
    if (ring) ring.style.strokeDashoffset = CIRC * (1 - remaining / total);
    document.title = running ? m + ':' + s + ' — Student Hub' : 'Student Hub';
  }

  function setMode(m) {
    mode = m; total = MODES[m].mins * 60; remaining = total;
    running = false; clearInterval(interval);
    if (startBtn) startBtn.textContent = 'Start';
    modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === m));
    render();
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      if (running) {
        running = false; clearInterval(interval);
        startBtn.textContent = 'Resume';
      } else {
        running = true; startBtn.textContent = 'Pause';
        interval = setInterval(() => {
          remaining--;
          if (remaining <= 0) {
            clearInterval(interval); running = false;
            startBtn.textContent = 'Start';
            // Track completed sessions
            const user = Auth.getUser();
            if (user && mode === 'focus') Auth.updateUser({ sessionsCompleted: (user.sessionsCompleted || 0) + 1 });
            showToast('⏰ ' + MODES[mode].label + ' complete!');
            if (mode === 'focus') setMode('short');
            return;
          }
          render();
        }, 1000);
      }
      render();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      clearInterval(interval); running = false; remaining = total;
      if (startBtn) startBtn.textContent = 'Start';
      render();
    });
  }

  modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  if (ring) ring.style.strokeDasharray = CIRC;
  render();
})();

/* ================================
   OPPORTUNITIES FILTER + SEARCH
   ================================ */
(function() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const oppCards   = document.querySelectorAll('.opp-card');
  const noResults  = document.getElementById('no-results');
  if (!filterBtns.length || !oppCards.length) return;

  let activeFilter = 'all', activeSearch = '';

  function applyFilters() {
    let visible = 0;
    oppCards.forEach(card => {
      const matchFilter = activeFilter === 'all' || card.dataset.type === activeFilter;
      const searchIn = ((card.dataset.name || '') + ' ' + (card.querySelector('h3')?.textContent || '') + ' ' + (card.querySelector('p')?.textContent || '')).toLowerCase();
      const matchSearch = !activeSearch || searchIn.includes(activeSearch);
      const show = matchFilter && matchSearch;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (noResults) noResults.style.display = visible === 0 ? 'block' : 'none';
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter || 'all';
      applyFilters();
    });
  });

  window.searchOpps = function(val) {
    activeSearch = val.trim().toLowerCase();
    const clearBtn = document.getElementById('search-clear');
    if (clearBtn) clearBtn.style.display = activeSearch ? 'block' : 'none';
    applyFilters();
  };

  window.clearSearch = function() {
    const inp = document.getElementById('opp-search');
    if (inp) inp.value = '';
    activeSearch = '';
    const clearBtn = document.getElementById('search-clear');
    if (clearBtn) clearBtn.style.display = 'none';
    applyFilters();
  };
})();

/* ================================
   BURSARY DEADLINES
   ================================ */
(function() {
  const grid = document.getElementById('deadline-grid');
  if (!grid) return;
  const deadlines = [
    { name: 'NSFAS',             date: '2026-09-30' },
    { name: 'Sasol Bursary',     date: '2026-07-31' },
    { name: 'Allan Gray',        date: '2026-05-15' },
    { name: 'Nedbank',           date: '2026-06-30' },
    { name: 'Absa Bursary',      date: '2026-08-15' },
    { name: 'UCT Application',   date: '2026-09-30' },
    { name: 'Wits Application',  date: '2026-09-30' },
    { name: 'Eskom Learnership', date: '2026-04-30' },
  ];
  const today = new Date(); today.setHours(0,0,0,0);
  deadlines.forEach(d => {
    const deadline = new Date(d.date);
    const diff = Math.ceil((deadline - today) / 86400000);
    if (diff < 0) return;
    const urgency = diff <= 14 ? 'urgent' : diff <= 45 ? 'soon' : 'ok';
    const card = document.createElement('div');
    card.className = 'deadline-card ' + urgency;
    card.innerHTML = `
      <div class="deadline-name">${d.name}</div>
      <div class="deadline-date">${deadline.toLocaleDateString('en-ZA', { day:'numeric', month:'short', year:'numeric' })}</div>
      <div class="deadline-countdown">${diff}</div>
      <div class="deadline-unit">Days Left</div>
    `;
    grid.appendChild(card);
  });
})();

/* ================================
   TOOL TABS
   ================================ */
function switchTab(id, btn) {
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tool-tab').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('tab-' + id);
  if (panel) panel.classList.add('active');
  if (btn) btn.classList.add('active');
}

/* ================================
   GRADE CALCULATOR
   ================================ */
function addGradeRow() {
  const container = document.getElementById('grade-rows');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'grade-row';
  row.innerHTML = `
    <input type="text"   class="grade-subject" placeholder="Subject / Assessment">
    <input type="number" class="grade-mark"    placeholder="Mark (%)"   min="0" max="100">
    <input type="number" class="grade-weight"  placeholder="Weight (%)" min="0" max="100">
    <button class="grade-remove-btn" onclick="removeGradeRow(this)" title="Remove">✕</button>
  `;
  container.appendChild(row);
}

function removeGradeRow(btn) {
  if (document.querySelectorAll('.grade-row').length <= 1) { showToast('Need at least one row'); return; }
  btn.closest('.grade-row').remove();
}

function calculateGrades() {
  const marks = document.querySelectorAll('.grade-mark');
  const weights = document.querySelectorAll('.grade-weight');
  const subjects = document.querySelectorAll('.grade-subject');
  let totalWeight = 0, weightedSum = 0;
  const savedGrades = [];

  for (let i = 0; i < marks.length; i++) {
    const m = parseFloat(marks[i].value);
    const w = parseFloat(weights[i].value);
    const s = subjects[i]?.value.trim() || 'Subject';
    if (isNaN(m) || isNaN(w)) continue;
    weightedSum += m * w;
    totalWeight += w;
    savedGrades.push({ subject: s, mark: m, weight: w, pct: m });
  }

  if (totalWeight === 0) { showToast('Please enter at least one mark and weight'); return; }

  const avg = weightedSum / totalWeight;
  const pct = Math.round(avg * 10) / 10;

  let symbol = '';
  if (pct >= 80)      symbol = 'A — Distinction';
  else if (pct >= 70) symbol = 'B — Merit';
  else if (pct >= 60) symbol = 'C — Proficient';
  else if (pct >= 50) symbol = 'D — Adequate';
  else if (pct >= 40) symbol = 'E — Elementary';
  else                symbol = 'F — Not Achieved';

  const result = document.getElementById('grade-result');
  const pctEl  = document.getElementById('grade-pct');
  const symEl  = document.getElementById('grade-symbol');
  const barEl  = document.getElementById('grade-bar');

  if (!result) return;
  result.style.display = 'block';
  pctEl.textContent = pct + '%';
  symEl.textContent = symbol;
  setTimeout(() => { if (barEl) barEl.style.width = Math.min(pct, 100) + '%'; }, 50);

  const color = pct >= 70 ? 'var(--green)' : pct >= 50 ? '#ffb400' : '#ff5050';
  pctEl.style.color = color;
  if (barEl) barEl.style.background = color;

  // Save grades to localStorage for dashboard
  localStorage.setItem('sh-saved-grades', JSON.stringify(savedGrades));
}

/* ================================
   STUDY PLANNER
   ================================ */
function addPlanRow() {
  const container = document.getElementById('planner-subjects');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'planner-row';
  row.innerHTML = `
    <input type="text"   class="plan-subject" placeholder="Subject name">
    <input type="date"   class="plan-date">
    <input type="number" class="plan-hours" placeholder="Hours/day" min="1" max="12">
    <button class="grade-remove-btn" onclick="removePlanRow(this)" title="Remove">✕</button>
  `;
  container.appendChild(row);
}

function removePlanRow(btn) {
  if (document.querySelectorAll('.planner-row').length <= 1) { showToast('Need at least one subject'); return; }
  btn.closest('.planner-row').remove();
}

function generatePlan() {
  const subjects = document.querySelectorAll('.plan-subject');
  const dates    = document.querySelectorAll('.plan-date');
  const hours    = document.querySelectorAll('.plan-hours');
  const output   = document.getElementById('plan-output');
  if (!output) return;

  const items = [];
  for (let i = 0; i < subjects.length; i++) {
    const s = subjects[i].value.trim();
    const d = dates[i].value;
    const h = parseInt(hours[i].value) || 2;
    if (!s || !d) continue;
    items.push({ subject: s, deadline: new Date(d), hoursPerDay: h });
  }

  if (items.length === 0) { showToast('Please fill in at least one subject with a date'); return; }

  const today = new Date(); today.setHours(0,0,0,0);
  const days  = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const schedule = [];

  for (let d = 0; d < 14; d++) {
    const day = new Date(today);
    day.setDate(today.getDate() + d);
    const dayItems = items.filter(item => day <= item.deadline).map(item => `${item.subject} — ${item.hoursPerDay}h`);
    if (dayItems.length > 0) {
      schedule.push({
        label: (d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : days[day.getDay()]) +
               ` (${day.toLocaleDateString('en-ZA', { day:'numeric', month:'short' })})`,
        items: dayItems,
      });
    }
    if (schedule.length >= 7) break;
  }

  if (schedule.length === 0) { output.innerHTML = '<p style="color:var(--muted);padding:16px 0;">All deadlines have passed.</p>'; return; }

  output.innerHTML = `<div class="plan-week">${schedule.map(day => `
    <div class="plan-day">
      <div class="plan-day-title">${day.label}</div>
      <div class="plan-day-items">${day.items.map(i => `<div class="plan-item">${i}</div>`).join('')}</div>
    </div>`).join('')}</div>`;
  showToast('📅 Study plan generated!');
}

/* ================================
   TO-DO LIST
   ================================ */
let todos = JSON.parse(localStorage.getItem('sh-todos') || '[]');
let todoFilter = 'all';

function saveTodos() { localStorage.setItem('sh-todos', JSON.stringify(todos)); }

function renderTodos() {
  const list    = document.getElementById('todo-list');
  const countEl = document.getElementById('todo-count');
  if (!list) return;

  const filtered = todos.filter(t =>
    todoFilter === 'all' ? true : todoFilter === 'active' ? !t.done : t.done
  );

  list.innerHTML = filtered.length
    ? filtered.map(t => {
        const i = todos.indexOf(t);
        return `<li class="todo-item ${t.done ? 'done' : ''}" data-index="${i}">
          <button class="todo-check" onclick="toggleTodo(${i})">${t.done ? '✓' : ''}</button>
          <div class="todo-priority ${t.priority}"></div>
          <span class="todo-text">${t.text}</span>
          <button class="todo-delete" onclick="deleteTodo(${i})">🗑</button>
        </li>`;
      }).join('')
    : '<li style="padding:16px 0;color:var(--muted);font-size:14px;">No tasks here yet.</li>';

  const active = todos.filter(t => !t.done).length;
  if (countEl) countEl.textContent = active + ' task' + (active !== 1 ? 's' : '') + ' remaining';

  // Update dashboard tasks done count
  const done = todos.filter(t => t.done).length;
  Auth.updateUser({ tasksDone: done });
}

function addTodo() {
  const input    = document.getElementById('todo-input');
  const priority = document.getElementById('todo-priority');
  if (!input) return;
  const text = input.value.trim();
  if (!text) { showToast('Please enter a task'); return; }
  todos.unshift({ text, priority: priority?.value || 'med', done: false, id: Date.now() });
  saveTodos(); renderTodos(); input.value = '';
  showToast('Task added ✅');
}

function toggleTodo(i) { todos[i].done = !todos[i].done; saveTodos(); renderTodos(); }
function deleteTodo(i) { todos.splice(i, 1); saveTodos(); renderTodos(); }
function clearDone()   { todos = todos.filter(t => !t.done); saveTodos(); renderTodos(); showToast('Completed tasks cleared'); }

function filterTodos(filter, btn) {
  todoFilter = filter;
  document.querySelectorAll('.todo-filters .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderTodos();
}

document.addEventListener('DOMContentLoaded', renderTodos);

/* ================================
   CONTACT FORM
   ================================ */
function submitForm(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
  setTimeout(() => {
    if (btn) { btn.textContent = 'Send Message ✉️'; btn.disabled = false; }
    e.target.reset();
    showToast('✅ Message sent! We\'ll be in touch soon.');
  }, 1200);
}

/* ================================
   PHASE 2 — CAPS CURRICULUM
   ================================ */

/* Subject tab switching */
function selectSubject(id, btn) {
  document.querySelectorAll('.caps-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.subj-tab').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('panel-' + id);
  if (panel) panel.classList.add('active');
  if (btn) btn.classList.add('active');
  // Re-apply grade filter
  const activeGradeBtn = document.querySelector('.grade-btn.active');
  if (activeGradeBtn) applyGradeFilter(activeGradeBtn.dataset.grade);
}

/* Grade filter */
function selectGrade(grade, btn) {
  document.querySelectorAll('.grade-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyGradeFilter(grade);
}

function applyGradeFilter(grade) {
  document.querySelectorAll('.caps-grade-block').forEach(block => {
    if (grade === 'all') {
      block.classList.remove('hidden');
      return;
    }
    const grades = (block.dataset.grades || '').split(',').map(g => g.trim());
    block.classList.toggle('hidden', !grades.includes(grade));
  });
}

/* Tag CAPS badge on resources page */
(function() {
  if (!document.querySelector('.opp-card') && !document.querySelector('.caps-panel')) return;
  // Add CAPS badge to study page resources if applicable
})();

/* ================================
   PHASE 3 — TEACHER PORTAL
   ================================ */
const TeacherAuth = {
  getTeachers() { return JSON.parse(localStorage.getItem('sh-teachers') || '{}'); },
  saveTeachers(t) { localStorage.setItem('sh-teachers', JSON.stringify(t)); },
  getCurrent() {
    const email = localStorage.getItem('sh-teacher-current');
    if (!email) return null;
    return this.getTeachers()[email] || null;
  },
  register(data) {
    const teachers = this.getTeachers();
    if (teachers[data.email]) return { ok: false, msg: 'An account with this email already exists.' };
    const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    teachers[data.email] = { ...data, joinCode, learners: [], joinDate: new Date().toISOString() };
    this.saveTeachers(teachers);
    localStorage.setItem('sh-teacher-current', data.email);
    // Update global school count
    const count = parseInt(localStorage.getItem('sh-school-count') || '0') + 1;
    localStorage.setItem('sh-school-count', count);
    return { ok: true };
  },
  login(email, password) {
    const t = this.getTeachers()[email];
    if (!t) return { ok: false, msg: 'No account found with this email.' };
    if (t.password !== password) return { ok: false, msg: 'Incorrect password.' };
    localStorage.setItem('sh-teacher-current', email);
    return { ok: true };
  },
  logout() {
    localStorage.removeItem('sh-teacher-current');
    window.location.reload();
  }
};

function showTeacherTab(tab) {
  document.querySelectorAll('.teacher-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.teacher-tab').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('tp-' + tab);
  const btn   = document.getElementById('tt-' + tab);
  if (panel) panel.classList.add('active');
  if (btn)   btn.classList.add('active');
}

function handleTeacherRegister(e) {
  e.preventDefault();
  const data = {
    firstName: document.getElementById('tr-firstname')?.value.trim(),
    lastName:  document.getElementById('tr-lastname')?.value.trim(),
    email:     document.getElementById('tr-email')?.value.trim().toLowerCase(),
    school:    document.getElementById('tr-school')?.value.trim(),
    province:  document.getElementById('tr-province')?.value,
    subjects:  document.getElementById('tr-subjects')?.value.trim(),
    grades:    document.getElementById('tr-grades')?.value.trim(),
    emis:      document.getElementById('tr-emis')?.value.trim(),
    password:  document.getElementById('tr-password')?.value,
  };
  const errEl = document.getElementById('tr-error');
  if (errEl) errEl.textContent = '';
  if (!data.firstName || !data.email || !data.school || !data.province || !data.password) {
    if (errEl) errEl.textContent = 'Please fill in all required fields.';
    return;
  }
  const result = TeacherAuth.register(data);
  if (!result.ok) { if (errEl) errEl.textContent = result.msg; return; }
  showToast('✅ School registered! Welcome to Student Hub.');
  setTimeout(() => initTeacherDashboard(), 500);
}

function handleTeacherLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('tl-email')?.value.trim().toLowerCase();
  const password = document.getElementById('tl-password')?.value;
  const errEl    = document.getElementById('tl-error');
  if (errEl) errEl.textContent = '';
  const result = TeacherAuth.login(email, password);
  if (!result.ok) { if (errEl) errEl.textContent = result.msg; return; }
  showToast('✅ Welcome back!');
  setTimeout(() => initTeacherDashboard(), 400);
}

function teacherLogout() { TeacherAuth.logout(); }

function initTeacherDashboard() {
  const teacher = TeacherAuth.getCurrent();
  if (!teacher) return;

  const authSection  = document.getElementById('teacher-auth-section');
  const dashSection  = document.getElementById('teacher-dashboard-section');
  if (authSection) authSection.style.display = 'none';
  if (dashSection) dashSection.style.display = 'block';

  // Welcome
  const el = id => document.getElementById(id);
  if (el('td-welcome'))     el('td-welcome').textContent     = 'Welcome, ' + teacher.firstName + ' ' + teacher.lastName;
  if (el('td-school-info')) el('td-school-info').textContent = teacher.school + ' · ' + teacher.province + ' · Subjects: ' + teacher.subjects;
  if (el('td-join-code'))   el('td-join-code').textContent   = teacher.joinCode;

  // Get learners who have joined this class
  const allUsers    = Auth.getUsers();
  const classLearners = Object.values(allUsers).filter(u => u.joinCode === teacher.joinCode);

  const today = new Date().toDateString();
  const activeToday = classLearners.filter(u => u.lastVisit === today).length;
  const avgStreak   = classLearners.length ? Math.round(classLearners.reduce((a, u) => a + (u.streak || 0), 0) / classLearners.length) : 0;
  const avgTasks    = classLearners.length ? Math.round(classLearners.reduce((a, u) => a + (u.tasksDone || 0), 0) / classLearners.length) : 0;

  if (el('td-learner-count')) el('td-learner-count').textContent = classLearners.length;
  if (el('td-active-count'))  el('td-active-count').textContent  = activeToday;
  if (el('td-avg-streak'))    el('td-avg-streak').textContent    = avgStreak;
  if (el('td-avg-tasks'))     el('td-avg-tasks').textContent     = avgTasks;

  // Update global stats
  const schoolCount   = parseInt(localStorage.getItem('sh-school-count')   || '1');
  const teacherCount  = Object.keys(TeacherAuth.getTeachers()).length;
  const learnerCount  = Object.keys(allUsers).length;
  if (el('th-schools'))  el('th-schools').textContent  = schoolCount;
  if (el('th-teachers')) el('th-teachers').textContent = teacherCount;
  if (el('th-learners')) el('th-learners').textContent = learnerCount;

  // Render table
  renderLearnerTable(classLearners);
}

function renderLearnerTable(learners) {
  const tbody    = document.getElementById('learner-tbody');
  const noEl     = document.getElementById('no-learners');
  if (!tbody) return;

  if (learners.length === 0) {
    tbody.innerHTML = '';
    if (noEl) noEl.style.display = 'block';
    return;
  }
  if (noEl) noEl.style.display = 'none';

  const today = new Date().toDateString();
  tbody.innerHTML = learners.map(u => {
    const isActive = u.lastVisit === today;
    const lastSeen = u.lastVisit ? new Date(u.lastVisit).toLocaleDateString('en-ZA', { day:'numeric', month:'short' }) : 'Never';
    return `
      <tr>
        <td><div class="learner-name">${u.firstName} ${u.lastName}</div><div class="learner-school">${u.school || '—'}</div></td>
        <td>${u.grade || '—'}</td>
        <td>${u.streak || 0}🔥</td>
        <td>${u.tasksDone || 0}</td>
        <td>${u.daysActive || 0}</td>
        <td>${lastSeen}</td>
        <td><span class="status-badge ${isActive ? 'status-active' : 'status-inactive'}">${isActive ? 'Active' : 'Inactive'}</span></td>
      </tr>
    `;
  }).join('');
}

function filterLearners(val) {
  const rows = document.querySelectorAll('#learner-tbody tr');
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(val.toLowerCase()) ? '' : 'none';
  });
}

function copyJoinCode() {
  const teacher = TeacherAuth.getCurrent();
  if (!teacher) return;
  navigator.clipboard.writeText(teacher.joinCode)
    .then(() => showToast('Join code copied: ' + teacher.joinCode))
    .catch(() => showToast('Join code: ' + teacher.joinCode));
}

function generateClassReport() {
  const teacher = TeacherAuth.getCurrent();
  if (!teacher) return;

  const allUsers     = Auth.getUsers();
  const classLearners = Object.values(allUsers).filter(u => u.joinCode === teacher.joinCode);

  const report = document.getElementById('class-print-report');
  if (report) {
    report.style.display = 'block';
    const dateEl    = document.getElementById('cr-date');
    const teacherEl = document.getElementById('cr-teacher');
    const schoolEl  = document.getElementById('cr-school');
    const content   = document.getElementById('cr-content');
    if (dateEl)    dateEl.textContent    = 'Generated: ' + new Date().toLocaleDateString('en-ZA', { day:'numeric', month:'long', year:'numeric' });
    if (teacherEl) teacherEl.textContent = teacher.firstName + ' ' + teacher.lastName;
    if (schoolEl)  schoolEl.textContent  = teacher.school + ' · ' + teacher.grades + ' · ' + teacher.subjects;
    if (content) {
      content.innerHTML = classLearners.length
        ? `<table style="width:100%;border-collapse:collapse;margin-top:20px;">
            <tr style="border-bottom:2px solid #000;">
              <th style="text-align:left;padding:8px 0;">Learner</th>
              <th style="text-align:left;padding:8px 0;">Grade</th>
              <th style="text-align:right;padding:8px 0;">Streak</th>
              <th style="text-align:right;padding:8px 0;">Tasks Done</th>
              <th style="text-align:right;padding:8px 0;">Days Active</th>
            </tr>
            ${classLearners.map(u => `
              <tr style="border-bottom:1px solid #eee;">
                <td style="padding:8px 0;">${u.firstName} ${u.lastName}</td>
                <td style="padding:8px 0;">${u.grade || '—'}</td>
                <td style="text-align:right;padding:8px 0;">${u.streak || 0}</td>
                <td style="text-align:right;padding:8px 0;">${u.tasksDone || 0}</td>
                <td style="text-align:right;padding:8px 0;">${u.daysActive || 0}</td>
              </tr>
            `).join('')}
          </table>`
        : '<p style="margin-top:20px;color:#666;">No learners registered in this class yet.</p>';
    }
  }
  window.print();
  if (report) report.style.display = 'none';
}

/* ================================
   JOIN CLASS (student side)
   ================================ */
function joinClass(code) {
  if (!code) return;
  const teachers = TeacherAuth.getTeachers();
  const teacher  = Object.values(teachers).find(t => t.joinCode === code.toUpperCase());
  if (!teacher) { showToast('❌ Invalid join code. Please check with your teacher.'); return; }
  Auth.updateUser({ joinCode: code.toUpperCase(), schoolLinked: teacher.school });
  showToast('✅ Joined ' + teacher.firstName + '\'s class at ' + teacher.school + '!');
}

/* Init teacher portal page */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();
  if (page === 'teacher-portal.html') {
    const teacher = TeacherAuth.getCurrent();
    if (teacher) initTeacherDashboard();

    // Update public stats
    const schoolCount  = parseInt(localStorage.getItem('sh-school-count') || '0');
    const teacherCount = Object.keys(TeacherAuth.getTeachers()).length;
    const learnerCount = Object.keys(Auth.getUsers()).length;
    const el = id => document.getElementById(id);
    if (el('th-schools'))  el('th-schools').textContent  = schoolCount;
    if (el('th-teachers')) el('th-teachers').textContent = teacherCount;
    if (el('th-learners')) el('th-learners').textContent = learnerCount;
  }
});

/* ================================
   PHASE 4 — PWA / SERVICE WORKER
   ================================ */
(function() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js')
        .then(reg => console.log('SW registered:', reg.scope))
        .catch(err => console.log('SW registration failed:', err));
    });
  }

  // PWA install prompt
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install banner after 30 seconds if not dismissed
    setTimeout(() => {
      if (!deferredPrompt) return;
      if (localStorage.getItem('sh-pwa-dismissed')) return;
      showPWABanner();
    }, 30000);
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removePWABanner();
    showToast('✅ Student Hub installed! Find it on your home screen.');
  });

  window.installPWA = function() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(result => {
      deferredPrompt = null;
      removePWABanner();
    });
  };

  window.dismissPWABanner = function() {
    localStorage.setItem('sh-pwa-dismissed', '1');
    removePWABanner();
  };
})();

function showPWABanner() {
  if (document.getElementById('pwa-banner')) return;
  const banner = document.createElement('div');
  banner.id = 'pwa-banner';
  banner.className = 'pwa-banner';
  banner.innerHTML = `
    <span style="font-size:28px;">📱</span>
    <div class="pwa-banner-text">
      <strong>Install Student Hub</strong>
      <span>Add to your home screen — works offline!</span>
    </div>
    <div class="pwa-banner-actions">
      <button class="btn btn-primary" style="font-size:12px;padding:8px 14px;" onclick="installPWA()">Install</button>
      <button class="btn btn-outline" style="font-size:12px;padding:8px 12px;" onclick="dismissPWABanner()">✕</button>
    </div>
  `;
  document.body.appendChild(banner);
}

function removePWABanner() {
  const b = document.getElementById('pwa-banner');
  if (b) b.remove();
}
