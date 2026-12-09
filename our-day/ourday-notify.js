/* ============================================================
   ourday-notify — Our Day reminder notices on every Toolshed page.

   The browser Notification API is commented out in ourday.js (we don't
   want a permission prompt), so reminders show up here instead: a small
   toast in the top-right corner, deliberately styled unlike Work Cycle
   Timer's centered banner so you can tell the two apart at a glance.

   Who loads this file:
     - Our Day's own pages   (relative <script> in the HTML)
     - the site + WCT        (injected by toolshed-common)
     - Morning Work / Math   (guarded loader in their scripts; skipped
                              when a page is opened from disk, so those
                              tools stay fully offline)

   Rules it keeps:
     - never asks for permission, ever;
     - stays dormant until a schedule exists (initial setup done);
     - only the page you are actually looking at notifies;
     - the Today board shows its own banner, so it opts out;
     - fired notices are recorded in localStorage so two open windows
       never double-notify.
   ============================================================ */

(function () {
  'use strict';
  if (window.OurDayNotify) return;              // loaded twice? run once

  var SCHEDULE_KEY = 'workCycleTimer.ourday.v1';
  var FIRED_KEY = 'workCycleTimer.ourday.fired.v1';
  var DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  var TOAST_MS = 9000;
  var stack = null;

  /* ---------- shared fired-store (cross-page, cross-window) ---------- */

  function firedMap() {
    try {
      var m = JSON.parse(localStorage.getItem(FIRED_KEY)) || {};
      var cutoff = Date.now() - 48 * 3600e3;      // keep two days, then drop
      for (var k in m) { if (!(m[k] > cutoff)) delete m[k]; }
      return m;
    } catch (e) { return {}; }
  }

  function claimed(id) {
    try { return !!firedMap()[id]; } catch (e) { return false; }
  }

  function claim(id) {
    try {
      var m = firedMap();
      if (m[id]) return false;
      m[id] = Date.now();
      localStorage.setItem(FIRED_KEY, JSON.stringify(m));
      return true;
    } catch (e) { return true; }   // storage blocked — never double-suppress
  }

  /* ---------- small helpers ---------- */

  function toMin(hhmm) {
    var p = String(hhmm || '0:0').split(':');
    return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
  }

  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
      '-' + String(d.getDate()).padStart(2, '0');
  }

  function readSchedule() {
    try {
      var s = JSON.parse(localStorage.getItem(SCHEDULE_KEY));
      return s && s.days ? s : null;
    } catch (e) { return null; }
  }

  function anyBlocks(s) {
    for (var d in s.days) {
      var day = s.days[d];
      if (day && day.blocks && day.blocks.length) return true;
    }
    return false;
  }

  /* ---------- the toast (top-right card; WCT's banner is centered) ---------- */

  function ensureStyle() {
    if (document.getElementById('ourday-notify-style')) return;
    var st = document.createElement('style');
    st.id = 'ourday-notify-style';
    st.textContent = [
      '.od-toasts { position: fixed; top: .9rem; right: .9rem; z-index: 950;',
      '  display: flex; flex-direction: column; gap: .55rem;',
      '  width: min(330px, calc(100vw - 1.8rem)); pointer-events: none; }',
      '.od-toast { pointer-events: auto; display: flex; align-items: stretch;',
      '  background: var(--surface, #ffffff); color: var(--text, #33414d);',
      '  border: 1.5px solid var(--border, #d5dfe6); border-radius: 14px;',
      '  overflow: hidden; cursor: pointer;',
      '  box-shadow: 0 10px 30px rgba(15, 25, 35, .18);',
      '  opacity: 0; transform: translateX(20px);',
      '  transition: opacity .35s ease, transform .35s ease; }',
      '.od-toast.show { opacity: 1; transform: none; }',
      '.od-toast.out { opacity: 0; transform: translateX(20px); }',
      '.od-toast-band { flex: 0 0 9px; background: var(--accent, #457695); }',
      '.od-toast-body { display: flex; flex-direction: column; gap: .1rem;',
      '  padding: .55rem .8rem .65rem; min-width: 0; }',
      '.od-toast-kicker { font-size: .68rem; font-weight: 800;',
      '  letter-spacing: .07em; text-transform: uppercase;',
      '  color: var(--dim, #62727f); }',
      '.od-toast-msg { font-size: .95rem; font-weight: 700; line-height: 1.35;',
      '  overflow-wrap: anywhere; }',
      '@media (prefers-reduced-motion: reduce) {',
      '  .od-toast { transition: opacity .3s ease; transform: none; }',
      '  .od-toast.out { transform: none; } }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureStack() {
    if (stack && stack.isConnected) return stack;
    stack = document.createElement('div');
    stack.className = 'od-toasts';
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
    return stack;
  }

  function dismiss(t) {
    if (!t || t.dataset.going) return;
    t.dataset.going = '1';
    t.classList.remove('show');
    t.classList.add('out');
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 450);
  }

  function toast(text, color) {
    if (!document.body) return;
    ensureStyle();
    var box = ensureStack();
    var t = document.createElement('div');
    t.className = 'od-toast';
    t.setAttribute('role', 'status');
    var band = document.createElement('span');
    band.className = 'od-toast-band';
    band.setAttribute('aria-hidden', 'true');
    if (color) band.style.background = color;
    var body = document.createElement('div');
    body.className = 'od-toast-body';
    var kicker = document.createElement('span');
    kicker.className = 'od-toast-kicker';
    kicker.textContent = 'Our Day';
    var msg = document.createElement('span');
    msg.className = 'od-toast-msg';
    msg.textContent = text;
    body.appendChild(kicker);
    body.appendChild(msg);
    t.appendChild(band);
    t.appendChild(body);
    t.addEventListener('click', function () { dismiss(t); });
    box.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { dismiss(t); }, TOAST_MS);
    while (box.children.length > 3) {            // never let the stack pile up
      var old = box.firstChild;
      if (old.dataset.going) old.parentNode.removeChild(old);
      else dismiss(old);
    }
  }

  /* ---------- ticker ---------- */

  function tick() {
    try {
      if (document.hidden) return;               // only the visible page notifies
      var body = document.body;
      if (!body) return;
      // The Today board has its own gentle banner — don't double up on it.
      if (body.dataset && body.dataset.page === 'today') return;

      var s = readSchedule();
      if (!s) return;
      var lead = 2;
      if (s.settings && s.settings.reminderLead !== undefined &&
          s.settings.reminderLead !== null) {
        lead = Number(s.settings.reminderLead);
      }
      if (!(lead >= 0)) return;                  // reminders switched off
      if (!anyBlocks(s)) return;                 // setup not done yet — stay dormant

      var day = s.days[DAY_KEYS[new Date().getDay()]];
      if (!day || !day.on || !day.blocks || !day.blocks.length) return;

      var midnight = new Date();
      midnight.setHours(0, 0, 0, 0);
      var base = midnight.getTime();
      var now = Date.now();
      var blocks = day.blocks.slice().sort(function (a, b) {
        return toMin(a.start) - toMin(b.start);
      });

      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        var startMs = base + toMin(b.start) * 60000;
        var delta = startMs - now;
        var id = dateKey() + '#' + b.id;
        var where = b.location ? ' \u2014 ' + b.location : '';
        // "It's time" — same 15s grace the board's banner uses.
        if (delta <= 0 && delta > -15000) {
          if (claim(id + '@at')) toast('It\u2019s time for ' + b.subject + where, b.color);
        }
        // The lead warning ("In 2 minutes: …").
        if (lead > 0 && delta <= lead * 60000 && delta > 0) {
          if (claim(id)) {
            var mins = Math.ceil(delta / 60000);
            toast('In ' + mins + ' minute' + (mins === 1 ? '' : 's') +
              ': ' + b.subject + where, b.color);
          }
        }
      }
    } catch (e) { /* never break the host page */ }
  }

  /* ---------- boot ---------- */

  window.OurDayNotify = { claim: claim, claimed: claimed, toast: toast, tick: tick };
  ensureStyle();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) tick();                // catch up when they come back
  });
  tick();
})();
