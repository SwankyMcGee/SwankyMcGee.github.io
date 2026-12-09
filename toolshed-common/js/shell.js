/* ============================================================
   shell.js — one Toolshed, one frame.

   Every page of The Learning Toolshed loads this first, in <head>:
     <script src="/toolshed-common/js/shell.js"></script>
     <link rel="stylesheet" href="/toolshed-common/css/shell.css">

   It gives every page the same top bar (brand · Home · Tools ·
   Guides · Dashboard · Palette · account), keeps pages that need an
   account behind sign-in, and lets a signed-in person's palette,
   tool settings, favorites and recently used tools follow them to
   any device.

   Self-contained on purpose: the offline tools (Math Playground,
   Word Workshop, Morning Work) don't load toolshed-common.js, and
   everything here must work beside them unchanged.

   window.ToolshedShell = { THEMES, TOOLS, me(), loginUrl(), signOut(),
     favorites: {list, has, toggle}, recents(), isPublic(path),
     sync: {now()} }
   ============================================================ */
(function () {
'use strict';
if (window.ToolshedShell) return;

var D = document, L = location, ROOT = D.documentElement;

/* ---------- Palettes (keep in step with toolshed-common) ---------- */
var THEMES = [
  { id: 'toolshed', name: 'Toolshed',      note: 'sky, wood & green', chips: ['#eaf4fa', '#ffffff', '#2b3745', '#2f6f96', '#4f8a4a'] },
  { id: 'calm',     name: 'Calm',          note: 'soft blue & green', chips: ['#f2f6f8', '#ffffff', '#33414d', '#457695', '#628f5d'] },
  { id: 'lavender', name: 'Lavender',      note: 'soft purple',       chips: ['#f5f3fb', '#ffffff', '#3d3a52', '#7064bb', '#6a9a76'] },
  { id: 'mint',     name: 'Mint',          note: 'fresh green',       chips: ['#eef8f3', '#ffffff', '#2f4640', '#327c77', '#6f9a58'] },
  { id: 'peach',    name: 'Peach',         note: 'warm apricot',      chips: ['#fdf6ef', '#fffdfb', '#4d3f34', '#ab5d35', '#7a9a5a'] },
  { id: 'rose',     name: 'Rose',          note: 'soft pink',         chips: ['#fdf4f6', '#ffffff', '#4f3540', '#ba4b6e', '#6f9466'] },
  { id: 'ocean',    name: 'Ocean',         note: 'aqua blue',         chips: ['#eef8fa', '#ffffff', '#2c4750', '#2a7a93', '#5f9a6a'] },
  { id: 'low',      name: 'Low contrast',  note: 'very gentle',       chips: ['#eef1f3', '#f6f8f9', '#5b6570', '#94b4c3', '#a9c5a5'] },
  { id: 'high',     name: 'High contrast', note: 'black & bright',    chips: ['#000000', '#0b0d10', '#ffffff', '#56e0ff', '#b7ff5e'] },
  { id: 'dark',     name: 'Dark',          note: 'slate',             chips: ['#151a20', '#1e242b', '#e7edf2', '#6fa9c7', '#8fbf88'] },
  { id: 'midnight', name: 'Midnight',      note: 'deep blue',         chips: ['#0a0f1e', '#121a30', '#e3e9f7', '#6fa8ff', '#67d6a5'] },
  { id: 'warm',     name: 'Warm dark',     note: 'sepia',             chips: ['#211a14', '#2b221a', '#f0e6da', '#d9a05f', '#93b877'] }
];
var SETTINGS_KEY = 'workCycleTimer.settings.v1';
var HOME_KEY = 'toolshed.home.v1';

/* ---------- Tools (the catalog's order) ----------
   public: open to everyone without an account. */
var TOOLS = [
  { id: 'work-cycle-timer', name: 'Work Cycle Timer', icon: '⏳', href: '/work-cycle-timer/timer.html', match: /^\/work-cycle-timer\//, public: true,  blurb: 'Calm work and break cycles with a visual countdown.' },
  { id: 'our-day',          name: 'Our Day',          icon: '🗓️', href: '/our-day/',          match: /^\/our-day\//,          public: false, blurb: 'A picture schedule of the day, with gentle reminders.' },
  { id: 'morning-work',     name: 'Morning Work',     icon: '☀️', href: '/morning-work/',     match: /^\/morning-work\//,     public: false, blurb: 'A predictable start: date, weather, feelings and more.' },
  { id: 'behavior-log',     name: 'Behavior Log',     icon: '📋', href: '/behavior-log/',     match: /^\/behavior-log\//,     public: false, blurb: 'One tap per interval on your phone. The tracker builds itself.' },
  { id: 'math-playground',  name: 'Math Playground',  icon: '🔢', href: '/math-playground/',  match: /^\/math-playground\//,  public: true,  blurb: 'Counters, number lines, facts and story problems.' },
  { id: 'word-workshop',    name: 'Word Workshop',    icon: '🔤', href: '/word-workshop/',    match: /^\/word-workshop\//,    public: true,  blurb: 'Build words and sentences with picture support.' }
];

/* ---------- Which pages are open to everyone ---------- */
/* Paths are compared without ".html" — the host serves /tools.html as
   /tools, and either spelling must land on the same rule. */
function norm(path) {
  path = String(path || '/').replace(/\.html$/, '');
  if (/\/index$/.test(path)) path = path.slice(0, -5);
  return path || '/';
}
var PUBLIC = [
  /^\/$/, /^\/login$/, /^\/privacy$/, /^\/terms$/, /^\/data-privacy$/,
  /^\/tools$/, /^\/ideas$/, /^\/resources$/, /^\/resources\//,
  /^\/(quick-start|user-guide|settings-ref|troubleshooting|scenarios|glossary)$/,
  /^\/work-cycle-timer\//, /^\/math-playground\//, /^\/word-workshop\//, /^\/tour(\/|$)/, /^\/help(\/|$)/, /^\/display(\/|$)/, /^\/404$/, /^\/student(\/|$)/
];
/* Pages a signed-in student may open (their teacher turns them on per classroom). */
/* Someone who isn't signed in and opens a sign-in-only tool gets its guided look first. */
var TOURS = { 'behavior-log': 'behavior-log', 'our-day': 'our-day', 'morning-work': 'morning-work', classrooms: 'classrooms', dashboard: 'schools', home: null };
function tourFor(path) {
  var m = norm(path).match(/^\/([a-z-]+)(\/|$)/);
  return m && TOURS[m[1]] ? '/tour/' + TOURS[m[1]] + '.html' : null;
}
var STUDENT_PAGES = /^\/(morning-work|math-playground|word-workshop)\//;
function isPublic(path) {
  path = norm(path || L.pathname);
  for (var i = 0; i < PUBLIC.length; i++) if (PUBLIC[i].test(path)) return true;
  return false;
}

/* Only the Toolshed's own hosts talk to the account API. */
function accountHost() {
  var h = L.hostname;
  return L.protocol !== 'file:' &&
    (h === 'thelearningtoolshed.com' || /\.thelearningtoolshed\.com$/.test(h) ||
     /^staging\.the-learning-toolshed\.pages\.dev$/.test(h) || h === 'localhost' || h === '127.0.0.1');
}
/* The free edition: a copy of the no-account tools on GitHub Pages (built by
   toolshed-api/scripts/build-github-edition.py). No sign-in exists there: marked links point
   to the tools themselves, or to thelearningtoolshed.com for sign-in features. */
function freeEdition() { return /\.github\.io$/.test(L.hostname); }
if (freeEdition()) D.documentElement.classList.add('ts-free');
function applyFreeEdition() {
  if (!freeEdition()) return;
  D.querySelectorAll('[data-free-href]').forEach(function (a) { a.setAttribute('href', a.getAttribute('data-free-href')); });
  D.querySelectorAll('[data-free-text]').forEach(function (e) { e.textContent = e.getAttribute('data-free-text'); });
  if (/^\/login(\.html)?$/.test(L.pathname)) {                   // nothing to sign in to here
    var m = D.querySelector('main');
    if (m) m.innerHTML = '<section class="ts-free-login"><h1>Sign in at thelearningtoolshed.com</h1>' +
      '<p>This is the free edition: its tools need no account. Classrooms, Behavior Log and student dashboards are at ' +
      '<a href="https://thelearningtoolshed.com/login.html">thelearningtoolshed.com</a>.</p>' +
      '<p><a class="ts-btn" href="/#tools">Open the free tools</a></p></section>';
  }
}
function hasHint() { return /(?:^|;\s*)tl_signed_in=1(?:;|$)/.test(D.cookie); }
function hasStudentHint() { return /(?:^|;\s*)tl_student=1(?:;|$)/.test(D.cookie); }
/* A student (not staff) on this browser: the bar shows only "My dashboard". */
function studentMode() {
  var p = norm(L.pathname);
  if (/^\/student(\/|$)/.test(p)) return true;      // the student dashboard is always the student's
  if (hasHint()) return false;                         // elsewhere a staff sign-in on this browser wins
  return hasStudentHint() && STUDENT_PAGES.test(p);
}
function here() { return L.pathname + L.search + L.hash; }
function loginUrl(ret) { return '/login.html?return=' + encodeURIComponent(ret || here()); }

/* ---------- Storage helpers ---------- */
var rawGet = Storage.prototype.getItem, rawSet = Storage.prototype.setItem;
function readJSON(key, fallback) {
  try { var v = rawGet.call(localStorage, key); if (v) { var o = JSON.parse(v); if (o && typeof o === 'object') return o; } } catch (e) {}
  return fallback;
}

/* ---------- Theme before first paint ---------- */
function readTheme() {
  var s = readJSON(SETTINGS_KEY, {});
  for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === s.theme) return s.theme;
  return 'toolshed';
}
function applyTheme(id) { ROOT.dataset.theme = id; }
function setTheme(id) {
  var s = readJSON(SETTINGS_KEY, {});
  s.theme = id;
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) {}
  applyTheme(id);
  if (window.ToolshedCommon && window.ToolshedCommon.syncPicker) window.ToolshedCommon.syncPicker(id);
}
applyTheme(readTheme());
ROOT.classList.add('ts-shell');

/* ---------- Sign-in gate ----------
   A page not on the public list waits, hidden, until the account is
   confirmed, then shows — or goes to the sign-in page and comes back.
   The real protection is the API (nothing private is in these static
   pages); this keeps the site's structure honest. */
var gated = accountHost() && !isPublic();
if (gated) {
  ROOT.classList.add('ts-gate');
  var st = D.createElement('style');
  st.id = 'tsGateStyle';
  st.textContent = 'html.ts-gate body{visibility:hidden}';
  D.head.appendChild(st);
  if (!hasHint()) {
    if (hasStudentHint() && STUDENT_PAGES.test(norm(L.pathname))) { /* a student's practice page */ }
    else L.replace(hasStudentHint() ? '/student/' : (tourFor(L.pathname) || loginUrl()));
  }
}

/* ---------- Account ---------- */
var mePromise = null, meNow = null;
function fetchMe(fresh) {
  if (!accountHost()) return Promise.resolve(null);
  if (!fresh && mePromise) return mePromise;
  if (!hasHint()) { meNow = null; return (mePromise = Promise.resolve(null)); }
  mePromise = fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' })
    .then(function (r) {
      if (!r.ok || (r.headers.get('Content-Type') || '').indexOf('json') < 0) throw new Error('api');
      return r.json();
    })
    .then(function (d) { meNow = d && d.user ? d : null; return meNow; }, function () {
      /* Offline or the API is down: trust the sign-in hint so a
         classroom screen keeps working; nothing private is shown. */
      meNow = hasHint() ? { user: { name: '', email: '' }, offline: true } : null;
      return meNow;
    });
  return mePromise;
}
fetchMe().then(function (me) {
  if (gated) {
    if (!me && !studentMode()) { L.replace(hasStudentHint() ? '/student/' : (!hasHint() && tourFor(L.pathname)) || loginUrl()); return; }
    ROOT.classList.remove('ts-gate');
  }
  if (me && !me.offline) { claimDevice(me.user.id); startSync(); }
  ready(function () { drawAccount(me); drawNav(me); recordVisit(); decorateToolCards(me); });
  D.dispatchEvent(new CustomEvent('toolshed:account', { detail: me }));
});

/* ---------- Shared classroom devices ----------
   Signing out (or a different person signing in) removes everything an
   account left on this browser: Behavior Log's copy of a classroom and its
   unsent taps, tool settings that came from the account, anything a student
   answered. The person's own copy stays safe in their account. */
var DEVICE_KEY = 'toolshed.device.v1';
var DEVICE_ONLY_KEYS = [
  'workCycleTimer.behaviorLog.account.v1', 'behaviorLog.pending.v1', 'behaviorLog.classroom',
  'workCycleTimer.ourday.v1', 'workCycleTimer.ourday.fired.v1', 'workCycleTimer.morning.v1',
  'workCycleTimer.math.v1', 'workCycleTimer.word.v1', 'toolshed.home.v1', 'toolshed.layout.v1', 'toolshed.sync.v1', DEVICE_KEY
];
function forgetDevice() {
  applying = true;
  DEVICE_ONLY_KEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
  try {                                              // each classroom's copy of its Our Day schedule
    for (var i = localStorage.length - 1; i >= 0; i--) { var key = localStorage.key(i); if (key && key.indexOf('toolshed.ourday.class.') === 0) localStorage.removeItem(key); }
  } catch (e) {}
  applying = false;
  try { sessionStorage.clear(); } catch (e) {}
  dirty = {};
}
/* Students: a device keeps only one student's practice progress. When a different
   student signs in, or a shared-device student signs out, it is cleared. */
var PRACTICE_KEYS = ['workCycleTimer.morning.v1', 'workCycleTimer.math.v1', 'workCycleTimer.word.v1'];
function claimStudentDevice(studentId) {
  if (!studentId) return;
  var d = readJSON(DEVICE_KEY, {});
  if (d.student !== studentId) forgetStudentWork();
  d.student = studentId;
  try { rawSet.call(localStorage, DEVICE_KEY, JSON.stringify(d)); } catch (e) {}
}
function forgetStudentWork() {
  applying = true;
  PRACTICE_KEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
  applying = false;
}

/* Called once we know who is signed in: a different person than last time
   on this browser means the last person's leftovers go first. */
function claimDevice(userId) {
  if (!userId) return;
  var d = readJSON(DEVICE_KEY, {});
  if (d.user && d.user !== userId) forgetDevice();
  try { rawSet.call(localStorage, DEVICE_KEY, JSON.stringify({ user: userId })); } catch (e) {}
}

function signOut(to, everywhere) {
  flushSync(true);
  return fetch('/api/auth/logout' + (everywhere ? '?all=1' : ''), { method: 'POST', credentials: 'same-origin' }).catch(function () {})
    .then(function () {
      D.cookie = 'tl_signed_in=; Path=/; Max-Age=0; Secure; SameSite=Lax';
      forgetDevice();
      mePromise = Promise.resolve(null); meNow = null;
      L.href = to || (isPublic() ? here() : '/');
    });
}

/* ---------- Settings that follow you ----------
   These localStorage keys mirror to the account (never behavior data,
   never a student's answers). Every write on any page is noticed and
   sent a moment later; on load the newer copy wins. */
var SYNC_KEYS = {
  'workCycleTimer.settings.v1': [],
  'workCycleTimer.ourday.v1': [],
  'workCycleTimer.morning.v1': ['answers', 'day'],   // what a student answered stays on the device
  'workCycleTimer.math.v1': ['score'],                 // the score is the student's
  'workCycleTimer.word.v1': ['score'],
  'toolshed.home.v1': [],
  'toolshed.layout.v1': []
};
var META_KEY = 'toolshed.sync.v1';
var syncOn = false, applying = false, dirty = {}, timer = null;

function meta() { return readJSON(META_KEY, {}); }
function setMeta(m) { try { rawSet.call(localStorage, META_KEY, JSON.stringify(m)); } catch (e) {} }
function strip(key, text) {
  var omit = SYNC_KEYS[key];
  if (!omit || !omit.length) return text;
  try { var o = JSON.parse(text); omit.forEach(function (f) { delete o[f]; }); return JSON.stringify(o); } catch (e) { return text; }
}

/* Notice every write to a synced key, from any script on the page. */
Storage.prototype.setItem = function (key, value) {
  var watched = this === window.localStorage && !applying && Object.prototype.hasOwnProperty.call(SYNC_KEYS, key);
  var before = watched ? rawGet.call(this, key) : null;
  rawSet.call(this, key, value);
  /* Only a change to what's saved counts (a student's score ticking up doesn't). */
  if (watched && (before === null || strip(key, before) !== strip(key, String(value)))) {
    var m = meta(); m[key] = Date.now(); setMeta(m);
    dirty[key] = 1;
    if (syncOn) schedule();
  }
};

function schedule() { clearTimeout(timer); timer = setTimeout(function () { flushSync(false); }, 1500); }

function flushSync(leaving) {
  if (!syncOn) return;
  clearTimeout(timer);
  var m = meta();
  Object.keys(dirty).forEach(function (key) {
    delete dirty[key];
    var v = rawGet.call(localStorage, key);
    if (!v) return;
    fetch('/api/me/data/' + encodeURIComponent(key), {
      method: 'PUT', credentials: 'same-origin', keepalive: !!leaving,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: strip(key, v), updated_at: m[key] || Date.now() })
    }).catch(function () { dirty[key] = 1; });
  });
}

function startSync() {
  fetch('/api/me/data', { credentials: 'same-origin', cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d) return;
      syncOn = true;
      var m = meta(), changed = [];
      Object.keys(SYNC_KEYS).forEach(function (key) {
        var remote = d.items && d.items[key];
        var local = rawGet.call(localStorage, key);
        var localAt = m[key] || 0;
        if (remote && (remote.updated_at > localAt || !local)) {
          /* Newer on the account: take it, keeping this device's own fields. */
          var next = remote.value;
          if (local && SYNC_KEYS[key].length) {
            try {
              var lo = JSON.parse(local), ro = JSON.parse(remote.value);
              SYNC_KEYS[key].forEach(function (f) { if (f in lo) ro[f] = lo[f]; });
              next = JSON.stringify(ro);
            } catch (e) {}
          }
          if (next !== local) {
            applying = true;
            try { localStorage.setItem(key, next); } catch (e) {}
            applying = false;
            changed.push({ key: key, oldValue: local, newValue: next });
          }
          m[key] = remote.updated_at;
        } else if (local && (!remote || localAt > remote.updated_at)) {
          if (!localAt) m[key] = Date.now();
          dirty[key] = 1;
        }
      });
      setMeta(m);
      if (changed.length) announce(changed);
      flushSync(false);
    })
    .catch(function () {});
  window.addEventListener('pagehide', function () { flushSync(true); });
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') flushSync(true); });
}

/* Tell the page its settings changed: tools that listen for storage
   events update on their own; the palette always does. */
function announce(changed) {
  changed.forEach(function (c) {
    var ev;
    try { ev = new StorageEvent('storage', { key: c.key, oldValue: c.oldValue, newValue: c.newValue, storageArea: localStorage, url: L.href }); }
    catch (e) { ev = D.createEvent('Event'); ev.initEvent('storage', false, false); ev.key = c.key; }
    window.dispatchEvent(ev);
  });
  applyTheme(readTheme());
  D.dispatchEvent(new CustomEvent('toolshed:synced', { detail: changed.map(function (c) { return c.key; }) }));
  var tool = currentTool();
  var matters = changed.some(function (c) { return c.key !== HOME_KEY && c.key !== SETTINGS_KEY; }) ||
                changed.some(function (c) { return c.key === SETTINGS_KEY && tool && tool.id === 'work-cycle-timer'; });
  if (tool && matters) ready(function () { toast('Your saved settings arrived from your account.', 'Use them now', function () { L.reload(); }); });
}

/* ---------- Favorites and recently used ---------- */
function homeData() {
  var h = readJSON(HOME_KEY, {});
  if (!Array.isArray(h.favorites)) h.favorites = [];
  if (!Array.isArray(h.recents)) h.recents = [];
  return h;
}
function saveHome(h) { try { localStorage.setItem(HOME_KEY, JSON.stringify(h)); } catch (e) {} }
function currentTool() {
  for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].match.test(L.pathname)) return TOOLS[i];
  return null;
}
function recordVisit() {
  var t = currentTool();
  if (!t || !meNow || meNow.offline) return;
  var h = homeData();
  if (h.recents[0] && h.recents[0].id === t.id && Date.now() - h.recents[0].at < 10 * 60000) return;
  h.recents = [{ id: t.id, at: Date.now() }].concat(h.recents.filter(function (r) { return r.id !== t.id; })).slice(0, 8);
  saveHome(h);
}
var favorites = {
  list: function () { return homeData().favorites.slice(); },
  has: function (id) { return homeData().favorites.indexOf(id) >= 0; },
  toggle: function (id) {
    var h = homeData(), i = h.favorites.indexOf(id);
    if (i >= 0) h.favorites.splice(i, 1); else h.favorites.push(id);
    saveHome(h);
    return i < 0;
  }
};

/* ---------- The bar ---------- */
var ICON = {
  menu: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 6.5h16v2H4zm0 4.5h16v2H4zm0 4.5h16v2H4z"/></svg>',
  palette: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2.1A4.4 4.4 0 0 0 21 10.9C21 6.5 17 3 12 3zM6.6 12.4a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8zm2.7-3.7a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8zm5.4 0a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8zm2.7 3.7a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8z"/></svg>',
  person: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zm0 2.1c-3.6 0-8.4 1.8-8.4 5.3V21h16.8v-1.6c0-3.5-4.8-5.3-8.4-5.3z"/></svg>',
  shed: '<img class="ts-shed" src="/toolshed-common/img/shed.png" alt="" width="44" height="37">'
};

function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function ready(fn) { if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', fn); else fn(); }

/* ---------- Where you are ----------
   Signed in: a path from Home to this page (pages can set their own with
   ToolshedShell.setPath). Signed out: the two places a visitor needs. */
var pathOverride = null, helpOverride = null;
var HELP = {                                    // one help page per tool, under /help/
  'work-cycle-timer': '/help/work-cycle-timer.html', 'our-day': '/help/our-day.html', 'morning-work': '/help/morning-work.html',
  'math-playground': '/help/math-playground.html', 'word-workshop': '/help/word-workshop.html', 'behavior-log': '/help/behavior-log.html'
};
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pageLabel() {
  var t = currentTool();
  if (t) return t.name;
  var path = norm(L.pathname);
  var named = { '/classrooms': 'Classrooms', '/dashboard': 'Dashboard', '/home': 'Home', '/privacy': 'Privacy policy',
    '/terms': 'Terms', '/data-privacy': 'For schools', '/ideas': 'Ideas', '/student': 'My dashboard' };
  for (var k in named) if (path === k || path.indexOf(k + '/') === 0) return named[k];
  return (D.title || '').split(/\s[—–-]\s/)[0] || 'The Learning Toolshed';
}
function whereHtml(me) {
  if (studentMode()) return '<a href="/student/" aria-current="page">My dashboard</a>';
  if (!me) return '<a href="/#tools">Tools</a><a href="/data-privacy.html">For schools</a>';
  var items = pathOverride || (norm(L.pathname) === '/home' ? [{ label: 'Home' }] : [{ label: 'Home', href: '/home/' }, { label: pageLabel() }]);
  return items.map(function (it, i) {
    var last = i === items.length - 1;
    var sep = i ? '<span class="ts-sep" aria-hidden="true">›</span>' : '';
    return sep + (it.href && !last ? '<a href="' + esc(it.href) + '">' + esc(it.label) + '</a>' : '<strong aria-current="page">' + esc(it.label) + '</strong>');
  }).join('');
}
function helpHref() {
  if (helpOverride) return helpOverride;
  var t = currentTool();
  if (t && HELP[t.id]) return HELP[t.id];
  return /^\/classrooms(\/|$)/.test(norm(L.pathname)) ? '/help/classrooms.html' : '/help/';
}

function buildBar() {
  if (!D.body || D.getElementById('tsBar') || D.body.hasAttribute('data-no-shell')) return;
  var bar = el('div', 'ts-bar');
  bar.id = 'tsBar';
  bar.setAttribute('role', 'banner');
  var signedGuess = hasHint() ? {} : null;
  bar.innerHTML =
    '<a class="ts-brand" href="' + (studentMode() ? '/student/' : hasHint() ? '/home/' : '/') + '">' + ICON.shed + '<span>The Learning Toolshed</span></a>' +
    '<nav class="ts-where" id="tsWhere" aria-label="' + (signedGuess ? 'You are here' : 'Site') + '">' + whereHtml(signedGuess) + '</nav>' +
    '<div class="ts-tools">' +
      '<a class="ts-help" id="tsHelp" href="' + helpHref() + '" aria-label="Help for this page" title="Help">?</a>' +
      '<div class="ts-pop-wrap ts-account" id="tsAccount"></div>' +
    '</div>';
  D.body.insertBefore(bar, D.body.firstChild);
  if (/^staging\./.test(location.hostname)) {                       // the private test site says so on every page
    var lab = el('div', 'ts-labnote', 'Private test site — only the site owner and people they invite can sign in. The real Toolshed is thelearningtoolshed.com.');
    lab.setAttribute('role', 'note');
    D.body.insertBefore(lab, bar.nextSibling);
  }

  var skip = el('a', 'ts-skip', 'Skip to content');
  skip.href = '#' + ensureMainId();
  D.body.insertBefore(skip, bar);

  applyTheme(readTheme());

  /* Hub pages used to carry their own copy of the top bar. */
  var old = D.querySelector('header.site-head[data-shell="replace"]');
  if (old) old.remove();

  applyFreeEdition();
  if (!accountHost()) D.getElementById('tsAccount').remove();
  else drawAccount(meNow === null && hasHint() ? undefined : meNow);
}

function ensureMainId() {
  var m = D.querySelector('main');
  if (!m) return 'tsBar';
  if (!m.id) m.id = 'main';
  return m.id;
}

function popover(btn, pop) {
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = pop.hidden;
    closePops();
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var f = pop.querySelector('[aria-pressed="true"], a, button'); if (f) f.focus(); }
  });
}
function closePops() {
  D.querySelectorAll('.ts-pop').forEach(function (p) { p.hidden = true; });
  D.querySelectorAll('.ts-bar [aria-haspopup]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
}
D.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.ts-pop')) closePops(); });
D.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePops(); });

function drawNav(me) {
  if (studentMode()) return;
  var nav = D.getElementById('tsWhere');
  if (nav) { nav.innerHTML = whereHtml(me); nav.setAttribute('aria-label', me ? 'You are here' : 'Site'); }
  var brand = D.querySelector('.ts-brand');
  if (brand) brand.href = me ? '/home/' : '/';
}

function drawAccount(me) {
  if (studentMode()) { var acct = D.getElementById('tsAccount'); if (acct) acct.replaceChildren(); return; }
  var slot = D.getElementById('tsAccount');
  if (!slot) return;
  if (me === undefined) { slot.innerHTML = '<span class="ts-account-wait" aria-hidden="true"></span>'; return; }
  if (!me) {
    slot.innerHTML = '<a class="ts-signin" href="' + loginUrl(norm(L.pathname) === '/login' ? '/home/' : here()) + '">' + ICON.person + '<span>Sign in</span></a>';
    return;
  }
  var u = me.user, name = u.name || u.email || 'Signed in';
  var first = String(name).trim().split(/\s+/)[0];
  slot.innerHTML = '';
  var btn = el('button', 'ts-icon-btn ts-me');
  btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Your account' + (u.email ? ': ' + u.email : ''));
  var av = el('span', 'ts-avatar'); av.textContent = (String(name).trim()[0] || '?').toUpperCase();
  var lb = el('span', 'ts-btn-label'); lb.textContent = first;
  btn.append(av, lb);
  var pop = el('div', 'ts-pop ts-menu');
  pop.hidden = true;
  var who = el('p', 'ts-who');
  var n = el('strong'); n.textContent = u.name || '';
  var e = el('span'); e.textContent = me.offline ? 'Offline — changes save when you’re back' : (u.email || '');
  who.append(n, e);
  pop.appendChild(who);
  [['/home/', 'Home'], ['/classrooms/', 'Classrooms'], ['/dashboard/', u.is_superadmin ? 'Dashboard (owner)' : 'Dashboard']]
    .forEach(function (l) { var a = el('a'); a.href = l[0]; a.textContent = l[1]; pop.appendChild(a); });
  var colors = el('details', 'ts-colors');
  colors.innerHTML = '<summary>Colors</summary>' + THEMES.map(function (t) {
    return '<button type="button" class="ts-theme" data-theme="' + t.id + '" aria-pressed="' + (readTheme() === t.id) + '">' +
      '<span class="ts-chips" aria-hidden="true">' + t.chips.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>' +
      '<span class="ts-theme-name">' + t.name + '<small>' + t.note + '</small></span></button>';
  }).join('');
  colors.addEventListener('click', function (ev) {
    var b = ev.target.closest('.ts-theme'); if (!b) return;
    ev.stopPropagation(); setTheme(b.dataset.theme);
    colors.querySelectorAll('.ts-theme').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
  });
  pop.appendChild(colors);
  if (me.user.shared_session) {
    var note = el('p', 'ts-pop-note'); note.textContent = 'Shared device: you’ll be signed out when the browser closes or after 12 idle hours.';
    pop.appendChild(note);
  }
  var out = el('button', 'ts-signout'); out.type = 'button'; out.textContent = 'Sign out';
  out.addEventListener('click', function () { signOut(); });
  pop.appendChild(out);
  var all = el('button', 'ts-signout ts-signout-all'); all.type = 'button'; all.textContent = 'Sign out on all devices';
  all.addEventListener('click', function () { signOut(null, true); });
  pop.appendChild(all);
  slot.append(btn, pop);
  popover(btn, pop);
}

/* ---------- Tool cards: lock badges and favorite stars ----------
   Any element marked data-tool-cards gets, on each card that links to
   a tool: a "Sign in to use" badge for visitors, a star for members. */
function toolForHref(href) {
  try { var p = new URL(href, L.href).pathname; } catch (e) { return null; }
  for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].match.test(p)) return TOOLS[i];
  return null;
}
var cardObserver = null;
function decorateToolCards(me) {
  if (!cardObserver && window.MutationObserver) {
    cardObserver = new MutationObserver(function () { decorateToolCards(me); });
    D.querySelectorAll('[data-tool-cards]').forEach(function (r) { cardObserver.observe(r, { childList: true, subtree: true }); });
  }
  D.querySelectorAll('[data-tool-cards] a.card').forEach(function (a) {
    var t = toolForHref(a.getAttribute('href'));
    if (!t || a.dataset.tsDone) return;
    a.dataset.tsDone = '1';
    if (!me && !t.public && accountHost()) {
      var lock = el('span', 'ts-lock', '<span aria-hidden="true">🔒</span> Sign in to use');
      a.appendChild(lock);
      a.href = loginUrl(t.href);
    } else if (!me && t.public) {
      a.appendChild(el('span', 'ts-open-badge', 'Open to everyone'));
    }
    if (me && !me.offline) {
      var wrap = el('div', 'ts-card-wrap');
      a.parentNode.insertBefore(wrap, a);
      wrap.appendChild(a);
      var star = el('button', 'ts-star');
      star.type = 'button';
      var sync = function () {
        var on = favorites.has(t.id);
        star.textContent = on ? '★' : '☆';
        star.setAttribute('aria-pressed', on ? 'true' : 'false');
        star.setAttribute('aria-label', (on ? 'Remove ' + t.name + ' from' : 'Add ' + t.name + ' to') + ' favorites');
        star.title = on ? 'Remove from favorites' : 'Add to favorites';
      };
      sync();
      star.addEventListener('click', function () { favorites.toggle(t.id); sync(); });
      wrap.appendChild(star);
    }
  });
}

/* ---------- A calm, dismissible notice ---------- */
function toast(text, action, onAction) {
  var t = el('div', 'ts-toast');
  t.setAttribute('role', 'status');
  var p = el('span'); p.textContent = text; t.appendChild(p);
  if (action) { var b = el('button', 'ts-toast-act'); b.type = 'button'; b.textContent = action; b.addEventListener('click', onAction); t.appendChild(b); }
  var x = el('button', 'ts-toast-x', '&times;'); x.type = 'button'; x.setAttribute('aria-label', 'Dismiss');
  x.addEventListener('click', function () { t.remove(); });
  t.appendChild(x);
  D.body.appendChild(t);
}

/* ---------- Policy-change notice ----------
   A.R.S. 15-1046(C)(3) and our own policy: prominent notice before material
   changes. Bump POLICY_NOTICE.version (and the text and end date) with every
   material change to privacy.html or terms.html, at least 30 days ahead. */
var POLICY_NOTICE = {
  version: '2026-12-03',
  until: '2027-01-31',
  text: 'Our privacy policy changed on December 3, 2026: student information is now visible only to each classroom’s team and school, every look is recorded, and everything has a deletion date.'
};
function policyNotice() {
  if (studentMode()) return;
  try {
    if (new Date().toISOString().slice(0, 10) > POLICY_NOTICE.until) return;
    if (rawGet.call(localStorage, 'toolshed.policySeen') === POLICY_NOTICE.version) return;
  } catch (e) { return; }
  var bar = D.getElementById('tsBar');
  if (!bar || D.getElementById('tsPolicy')) return;
  var n = el('div', 'ts-policy');
  n.id = 'tsPolicy';
  n.setAttribute('role', 'note');
  var t = el('span'); t.textContent = POLICY_NOTICE.text + ' ';
  var a = el('a'); a.href = '/privacy.html#changes'; a.textContent = 'What changed';
  t.appendChild(a);
  var x = el('button', 'ts-policy-x', '&times;'); x.type = 'button'; x.setAttribute('aria-label', 'Dismiss this notice');
  x.addEventListener('click', function () { try { rawSet.call(localStorage, 'toolshed.policySeen', POLICY_NOTICE.version); } catch (e) {} n.remove(); });
  n.append(t, x);
  bar.insertAdjacentElement('afterend', n);
}

/* Every page links to the privacy policy (footers that don't already). */
function privacyLinks() {
  if (D.querySelector('a[href$="privacy.html"]')) return;
  var foot = D.querySelector('footer.site-foot, footer.app-foot, footer');
  var p = el('p', 'ts-legal', '<a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a> · <a href="/data-privacy.html">Data privacy</a>');
  if (foot) foot.appendChild(p); else if (D.body) D.body.appendChild(p);
}

ready(buildBar);
ready(function () { setTimeout(privacyLinks, 0); });
ready(function () { if (!/^\/(display)(\/|$)/.test(L.pathname)) policyNotice(); });

window.ToolshedShell = {
  THEMES: THEMES, TOOLS: TOOLS, isPublic: isPublic, accountHost: accountHost,
  me: fetchMe, loginUrl: loginUrl, signOut: signOut, forgetDevice: forgetDevice, claimDevice: claimDevice, claimStudentDevice: claimStudentDevice, forgetStudentWork: forgetStudentWork, studentMode: studentMode, setTheme: setTheme, readTheme: readTheme,
  setPath: function (items) { pathOverride = items; drawNav(meNow || (hasHint() ? {} : null)); },
  setHelp: function (href) { helpOverride = href; var a = D.getElementById('tsHelp'); if (a) a.href = href; },
  favorites: favorites, recents: function () { return homeData().recents.slice(); },
  sync: { now: function () { flushSync(false); } }, toast: toast
};
})();
