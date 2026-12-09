/* ============================================================
   Our Day — a calm daily class schedule for autistic classrooms.

   Setup page builds the week (Homebase-style day columns with
   time blocks). The Today board follows it: now / next, a
   gentle countdown, check-offs, and quiet reminders before each
   switch (and before leaving for another room or lunch).

   Rules this tool keeps:
   - nothing ever flashes, buzzes or counts down loudly;
   - checks are gentle (dimmed, never removed or marked wrong);
   - every detail is the teacher's to set: times, colors, rooms,
     reminder lead time, chime, browser notifications;
   - on its own, the schedule lives in this browser's localStorage;
     opened from a classroom (?classroom=<id>) it belongs to that
     classroom: the teacher sets it, any staff member checks it off,
     and every screen in the class sees the same day.
   ============================================================ */

'use strict';

/* Right-click menu off: holding a hold button is read as a long-press by
   some touchscreens, which pops the context menu over the button. */
document.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- Storage ---------- */

const DEVICE_KEY = 'workCycleTimer.ourday.v1';
const CLASSROOM_ID = (function () {
  const q = new URLSearchParams(location.search).get('classroom') || '';
  return /^[A-Za-z0-9_-]{1,64}$/.test(q) ? q : '';
})();
const Q = CLASSROOM_ID ? '?classroom=' + encodeURIComponent(CLASSROOM_ID) : '';
/* In a classroom, this browser keeps only a copy (so the board opens instantly). */
const OURDAY_KEY = CLASSROOM_ID ? 'toolshed.ourday.class.' + CLASSROOM_ID : DEVICE_KEY;
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_LABEL = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday'
};
const DATE_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']; // Date#getDay() index

/* Subject colors: calm, distinguishable, readable as bands and chips. */
const SUBJECT_COLORS = [
  { hex: '#457695', name: 'Sky blue' },
  { hex: '#2a7a93', name: 'Aqua' },
  { hex: '#327c77', name: 'Teal' },
  { hex: '#5f9a6a', name: 'Green' },
  { hex: '#628f5d', name: 'Leaf' },
  { hex: '#7a9a5a', name: 'Sage' },
  { hex: '#c2a13c', name: 'Mustard' },
  { hex: '#d9a05f', name: 'Amber' },
  { hex: '#ab5d35', name: 'Apricot' },
  { hex: '#d9825f', name: 'Coral' },
  { hex: '#ba4b6e', name: 'Rose' },
  { hex: '#9a5b8a', name: 'Plum' },
  { hex: '#7064bb', name: 'Purple' },
  { hex: '#5f7cb8', name: 'Indigo' },
  { hex: '#94b4c3', name: 'Steel' },
  { hex: '#816e5f', name: 'Brown' }
];

/* A gentle example week — Mon-Fri, with real gaps (snack, recess, lunch). */
const SAMPLE = [
  ['Morning Meeting', '08:15', '08:45', '#7064bb', 'Carpet'],
  ['Literacy',        '08:45', '09:30', '#457695', 'Reading corner'],
  ['Snack',           '09:30', '09:45', '#d9a05f', 'Classroom'],
  ['Math',            '09:45', '10:30', '#327c77', 'Classroom'],
  ['Recess',          '10:30', '10:45', '#628f5d', 'Playground'],
  ['Science',         '10:45', '11:30', '#5f9a6a', 'Science room'],
  ['Lunch',           '11:30', '12:15', '#ab5d35', 'Cafeteria'],
  ['Art',             '12:15', '13:00', '#ba4b6e', 'Craft room'],
  ['Social Studies',  '13:00', '13:45', '#5f7cb8', 'Classroom'],
  ['Wrap-up',         '13:45', '14:15', '#816e5f', 'Carpet']
];

function defaultData() {
  const days = {};
  for (const d of DAYS) days[d] = { on: d !== 'sat' && d !== 'sun', blocks: [] };
  return {
    version: 1,
    days,
    settings: {
      reminderLead: 2,      // minutes before a block starts; -1 = off; 0 = at the time
      chime: true,
      notifications: false,
      autoCheck: false,
      showNext: true
    },
    checks: {}             // 'YYYY-MM-DD': [blockId, ...]
  };
}

function newId() {
  return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function normalizeBlock(b) {
  return {
    id: b.id || newId(),
    subject: String(b.subject || '').slice(0, 60),
    start: b.start,
    end: b.end,
    color: b.color || SUBJECT_COLORS[0].hex,
    location: String(b.location || '').slice(0, 60),
    note: String(b.note || '').slice(0, 120)
  };
}

function coerceDays(raw, days) {
  if (!raw || typeof raw !== 'object') return;
  for (const d of DAYS) {
    const day = raw[d];
    if (day && Array.isArray(day.blocks)) {
      days[d] = {
        on: day.on !== false,
        blocks: day.blocks
          .filter((b) => b && b.subject && b.start && b.end)
          .map(normalizeBlock)
      };
    }
  }
}

function loadData(key) {
  const data = defaultData();
  try {
    const raw = localStorage.getItem(key || OURDAY_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        coerceDays(s.days, data.days);
        if (s.settings && typeof s.settings === 'object') {
          Object.assign(data.settings, s.settings);
        }
        if (s.checks && typeof s.checks === 'object') data.checks = s.checks;
      }
    }
  } catch (err) { /* storage blocked — defaults */ }
  return data;
}

function pruneChecks() {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 60);
  const cutoffKey = dateKey(cutoff);
  for (const k of Object.keys(data.checks)) {
    if (k < cutoffKey) delete data.checks[k];
  }
}

function saveData() {
  pruneChecks();
  try { localStorage.setItem(OURDAY_KEY, JSON.stringify(data)); }
  catch (err) { /* storage blocked — session-only */ }
  if (CLASSROOM_ID) roomScheduleChanged();
}

let data = loadData();

/* ---------- Time / date helpers ---------- */

function toMin(hhmm) {
  const parts = String(hhmm || '0:0').split(':');
  return (Number(parts[0]) || 0) * 60 + (Number(parts[1]) || 0);
}

function minToHhmm(m) {
  m = Math.max(0, Math.min(23 * 60 + 59, Math.round(m)));
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

function fmt12(hhmm) {
  const parts = String(hhmm || '0:0').split(':');
  let h = Number(parts[0]) || 0;
  const m = Number(parts[1]) || 0;
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return h + ':' + String(m).padStart(2, '0') + ' ' + ap;
}

function fmtRange(b) { return fmt12(b.start) + ' \u2013 ' + fmt12(b.end); }

function nowMin() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60;
}

function dateKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
    '-' + String(d.getDate()).padStart(2, '0');
}

function dayKeyOf(d) {
  d = d || new Date();
  return DATE_KEYS[d.getDay()];
}

function durText(mins) {
  mins = Math.max(0, Math.round(mins));
  if (mins < 1) return 'less than a minute';
  if (mins === 1) return '1 minute';
  if (mins < 60) return mins + ' minutes';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h + ' hour' + (h > 1 ? 's' : '') + (m ? ' ' + m + ' min' : '');
}

function sortBlocks(blocks) {
  return blocks.slice().sort((a, b) => toMin(a.start) - toMin(b.start) ||
    toMin(a.end) - toMin(b.end));
}

/* ---------- Gentle chime (WebAudio, no files) ---------- */

let audioCtx = null;
let audioReady = false;   // chime waits for a real touch/key (browser autoplay rule)

function primeAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  } catch (err) { /* audio unavailable — reminders stay visual */ }
}
document.addEventListener('pointerdown', () => { audioReady = true; primeAudio(); });
document.addEventListener('keydown', () => { audioReady = true; primeAudio(); });

function playChime() {
  if (!data.settings.chime || !audioReady) return;   // banner still shows
  primeAudio();
  if (!audioCtx) return;
  try {
    const t0 = audioCtx.currentTime + 0.03;
    const notes = [[659.25, 0], [830.61, 0.30]];   // two soft rising notes
    for (const [freq, off] of notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0 + off);
      gain.gain.exponentialRampToValueAtTime(0.11, t0 + off + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + off + 0.75);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t0 + off);
      osc.stop(t0 + off + 0.8);
    }
  } catch (err) { /* ignore */ }
}

/* Browser Notification API — off for now: no permission prompts, ever.
   Reminders use the banner plus the in-site toasts from ourday-notify.js.
   Restore these functions later if the browser API comes back.
function notify(text) {
  if (!data.settings.notifications) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try { new Notification('Our Day', { body: text, tag: 'ourday-reminder' }); }
  catch (err) { // blocked — banner and chime still work }
}
*/

/* ---------- Shared chrome (header / footer / theme) ---------- */

function initChrome(page) {
  ToolshedCommon.initCommon({
    title: 'Our Day',
    subtitle: 'The Learning Toolshed',
    brandHref: 'index.html' + Q,
    tools: [
      { id: 'today', name: 'Today', href: 'index.html' + Q },
      { id: 'setup', name: 'Setup', href: 'setup.html' + Q }
    ],
    activeTool: page,
    showSoundBtn: true,
    onSoundToggle: toggleChime,
    showFullscreenBtn: true,
    showSettingsBtn: true,
    onSettingsOpen: () => {
      if (page === 'setup') {
        const el = document.getElementById('settings');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.location.href = 'setup.html' + Q + '#settings';
      }
    },
    showHomeBtn: true
  }, {});
  syncSoundBtn();
  holdifyNav();
}

/* Every other header control needs a deliberate hold — so the nav links
   (Today / Setup) become hold buttons too: a stray tap mustn't yank the
   class off the board. (The site's own nav stays plain links.) */
function holdifyNav() {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  for (const a of nav.querySelectorAll('a')) {
    if (a.dataset.holdify) continue;
    a.dataset.holdify = '1';
    const href = a.getAttribute('href');
    const text = a.textContent;
    a.textContent = '';
    const label = document.createElement('span');
    label.className = 'hold-label';
    label.textContent = text;
    const track = document.createElement('span');
    track.className = 'hold-track';
    track.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('span');
    fill.className = 'hold-fill';
    track.appendChild(fill);
    a.append(label, track);
    a.classList.add('hold-btn');
    a.title = 'Hold for 1 second to open ' + text;
    a.setAttribute('aria-label', text + ' \u2014 hold 1s');
    // The hold's action navigates; a plain click must not.
    a.addEventListener('click', (e) => e.preventDefault());
    ToolshedCommon.makeHoldable(a, 1000, () => { window.location.href = href; });
  }
}

function toggleChime() {
  data.settings.chime = !data.settings.chime;
  saveData();
  syncSoundBtn();
  const cb = document.getElementById('setChime');
  if (cb) cb.checked = data.settings.chime;
  if (data.settings.chime) playChime();
}

function syncSoundBtn() {
  const btn = document.querySelector('.sound-btn');
  if (!btn) return;
  const on = data.settings.chime;
  const state = on ? 'Chime: on' : 'Chime: off';
  const text = state + ' \u2014 hold 1 second to turn it ' + (on ? 'off' : 'on');
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.setAttribute('aria-label', text);
  btn.title = text;
  const label = btn.querySelector('.hold-label');
  if (label) label.textContent = state;   // the button always says its state out loud
}

/* ============================================================
   Today board
   ============================================================ */

let fired = new Set();            // reminders fired this session
let lastDateKey = null;
let listSignature = '';
let bannerState = null;           // { block, startMs, phase, expires }
let ctx = null;                   // current { active, next, t }

const el = {};                    // cached elements

/* Encouraging notes rotate in the Now card once the day is over, so the
   board never sits on one sentence all evening. */
const ENCOURAGE = [
  'All done for today',
  'What a great day of learning!',
  'You did so much today \u2014 well done!',
  'Great work today, everyone',
  'You learned so much today',
  'Time to pack up and rest',
  'See you tomorrow \u2014 you did great today'
];
const ENCOURAGE_MS = 15000;
let encIdx = 0;
let encNext = 0;                  // when the note rotates (0 = not in after mode)
let trackSpan = null;             // minutes covered by the day tracker {start, end}

function todayDay() {
  const day = data.days[dayKeyOf()];
  return day && day.on ? day : null;
}

function todayBlocks() {
  const day = todayDay();
  return day && day.blocks.length ? sortBlocks(day.blocks) : null;
}

function checkedIds() {
  const k = dateKey();
  return data.checks[k] || (data.checks[k] = []);
}

function isChecked(id) { return checkedIds().indexOf(id) !== -1; }

function computeCtx(blocks, t) {
  if (!blocks) return null;
  let active = null;
  let next = null;
  for (const b of blocks) {
    const s = toMin(b.start);
    const e = toMin(b.end);
    if (t >= s && t < e) active = b;
    else if (t < s && !next) next = b;
  }
  return { active, next, t, first: blocks[0], last: blocks[blocks.length - 1] };
}

function rowState(b) {
  if (isChecked(b.id)) return 'done';
  if (ctx && ctx.active && ctx.active.id === b.id) return 'now';
  if (ctx && ctx.next && ctx.next.id === b.id) return 'next';
  if (toMin(b.end) <= (ctx ? ctx.t : nowMin())) return 'past';
  return 'later';
}

const STATE_PILL = { done: 'Done', now: 'Now', next: 'Next', past: '', later: '' };

function buildList(blocks) {
  const list = el.list;
  list.textContent = '';
  if (!blocks) {
    const li = document.createElement('li');
    li.className = 'block-row';
    li.style.justifyContent = 'center';
    const p = document.createElement('span');
    p.className = 'block-meta';
    p.textContent = todayDay()
      ? 'No blocks for today \u2014 add the week in Setup.'
      : 'This is a day off. Change it in Setup if that\u2019s wrong.';
    li.appendChild(p);
    list.appendChild(li);
    listSignature = signature(blocks);
    return;
  }
  for (const b of blocks) {
    const li = document.createElement('li');
    li.className = 'block-row';
    li.dataset.rowId = b.id;

    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'check-btn';
    check.dataset.checkId = b.id;
    check.textContent = '\u2713';
    check.setAttribute('aria-label', `Mark ${b.subject} done`);
    check.setAttribute('aria-pressed', 'false');

    const chip = document.createElement('span');
    chip.className = 'color-chip';
    chip.style.background = b.color;
    chip.setAttribute('aria-hidden', 'true');

    const main = document.createElement('span');
    main.className = 'block-main';
    const subject = document.createElement('span');
    subject.className = 'block-subject';
    subject.textContent = b.subject;
    const meta = document.createElement('span');
    meta.className = 'block-meta';
    meta.textContent = fmtRange(b) + (b.location ? ' \u00b7 ' + b.location : '');
    main.append(subject, meta);

    const state = document.createElement('span');
    state.className = 'block-state';

    li.append(check, chip, main, state);
    list.appendChild(li);
  }
  listSignature = signature(blocks);
}

function signature(blocks) {
  return dateKey() + '|' + JSON.stringify(blocks || null);
}

function updateRows(blocks) {
  if (!blocks) return;
  for (const li of el.list.querySelectorAll('.block-row[data-row-id]')) {
    const b = blocks.find((x) => x.id === li.dataset.rowId);
    if (!b) continue;
    const st = rowState(b);
    if (li.dataset.state !== st) {
      li.dataset.state = st;
      li.style.setProperty('--band', b.color);
      const pill = li.querySelector('.block-state');
      if (pill) pill.textContent = STATE_PILL[st];
      const check = li.querySelector('.check-btn');
      if (check) check.setAttribute('aria-pressed', st === 'done' ? 'true' : 'false');
    }
  }
}

function updateDayHead() {
  const now = new Date();
  el.dayDate.textContent = now.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });
  const day = data.days[dayKeyOf()];
  const on = day && day.on;
  el.dayPill.textContent = on ? 'School day' : 'Day off';
  el.dayPill.classList.toggle('on', !!on);
}

function updateNowCard(blocks) {
  const t = nowMin();
  ctx = computeCtx(blocks, t);
  const card = el.nowCard;
  const set = (id, text) => { if (el[id] && el[id].textContent !== text) el[id].textContent = text; };
  const wasAfter = card.dataset.mode === 'after';

  if (!blocks) {
    const off = !todayDay();
    card.dataset.mode = off ? 'off' : 'empty';
    set('nowKicker', DAY_LABEL[dayKeyOf()]);
    set('nowSubject', off ? 'No school scheduled today' : 'No schedule for today');
    set('nowWhere', '');
    set('nowRange', '');
    set('nowLeft', '');
    set('nowNote', '');
    el.nowFill.style.width = '0%';
    card.style.setProperty('--band', 'var(--accent)');
    el.nowCta.innerHTML = CLASSROOM_ID && !room.can.setup
      ? 'The classroom’s teacher builds the week in Setup.'
      : 'Build the week in <a href="setup.html' + Q + '">Setup</a>.';
    updateNextCard(null, t);
    return;
  }

  if (ctx.active) {
    const b = ctx.active;
    card.dataset.mode = 'now';
    card.style.setProperty('--band', b.color);
    set('nowKicker', 'Now');
    set('nowSubject', b.subject);
    set('nowWhere', b.location || '');
    set('nowRange', fmtRange(b));
    const left = toMin(b.end) - t;
    set('nowLeft', left < 1 ? 'Finishing up \u2014 less than a minute left'
      : durText(left) + ' left');
    set('nowNote', b.note || '');
    set('nowCta', '');
    const pct = Math.max(0, Math.min(100,
      ((t - toMin(b.start)) / Math.max(1, toMin(b.end) - toMin(b.start))) * 100));
    el.nowFill.style.width = pct.toFixed(2) + '%';
  } else if (t < toMin(ctx.first.start)) {
    const b = ctx.first;
    card.dataset.mode = 'before';
    card.style.setProperty('--band', b.color);
    set('nowKicker', 'Before school');
    set('nowSubject', 'School starts at ' + fmt12(b.start));
    set('nowWhere', 'First up: ' + b.subject + (b.location ? ' \u2014 ' + b.location : ''));
    set('nowRange', '');
    set('nowLeft', 'Starts in ' + durText(toMin(b.start) - t));
    set('nowNote', '');
    set('nowCta', '');
    el.nowFill.style.width = '0%';
  } else if (ctx.next) {
    const b = ctx.next;
    card.dataset.mode = 'break';
    card.style.setProperty('--band', b.color);
    set('nowKicker', 'Break time');
    set('nowSubject', 'Next: ' + b.subject);
    set('nowWhere', fmt12(b.start) + (b.location ? ' \u2014 ' + b.location : ''));
    set('nowRange', '');
    set('nowLeft', 'Starts in ' + durText(toMin(b.start) - t));
    set('nowNote', '');
    set('nowCta', '');
    el.nowFill.style.width = '0%';
  } else {
    const done = blocks.filter((b) => isChecked(b.id)).length;
    card.dataset.mode = 'after';
    card.style.setProperty('--band', 'var(--accent2)');
    set('nowKicker', 'Today');
    set('nowWhere', done + ' of ' + blocks.length + ' checked');
    set('nowRange', '');
    set('nowLeft', '');
    set('nowNote', '');
    set('nowCta', '');
    el.nowFill.style.width = '100%';
  }

  /* After the last block the card cycles through encouraging notes
     instead of resting on "All done for today" all evening. */
  if (card.dataset.mode === 'after') {
    const nowMs = Date.now();
    if (!wasAfter) {
      encIdx = 0;
      encNext = nowMs + ENCOURAGE_MS;
    } else if (nowMs >= encNext) {
      encIdx = (encIdx + 1) % ENCOURAGE.length;
      encNext = nowMs + ENCOURAGE_MS;
      el.nowSubject.classList.remove('enc-fade');
      void el.nowSubject.offsetWidth;          // restart the fade
      el.nowSubject.classList.add('enc-fade');
    }
    set('nowSubject', ENCOURAGE[encIdx]);
  } else {
    encNext = 0;
  }

  updateNextCard(blocks, t);
}

function updateNextCard(blocks, t) {
  const show = data.settings.showNext && ctx && ctx.next;
  el.nextCard.hidden = !show;
  if (!show) return;
  const b = ctx.next;
  el.nextChip.style.background = b.color;
  if (el.nextSubject.textContent !== b.subject) el.nextSubject.textContent = b.subject;
  const timeText = fmt12(b.start) + (toMin(b.start) > t
    ? ' \u00b7 in ' + durText(toMin(b.start) - t) : '');
  if (el.nextTime.textContent !== timeText) el.nextTime.textContent = timeText;
  const where = b.location || '';
  if (el.nextWhere.textContent !== where) el.nextWhere.textContent = where;
}

/* ---------- Gentle reminders ---------- */

function showBanner(text, color, block, startMs) {
  bannerState = { block, startMs, phase: startMs <= Date.now() ? 'at' : 'before', expires: 0 };
  if (bannerState.phase === 'at') bannerState.expires = Date.now() + 20000;
  el.bannerBand.style.background = color;
  el.bannerText.textContent = text;
  el.banner.hidden = false;
}

function hideBanner() {
  el.banner.hidden = true;
  bannerState = null;
}

function tickBanner() {
  if (!bannerState || el.banner.hidden) return;
  const now = Date.now();
  if (bannerState.phase === 'before' && now >= bannerState.startMs) {
    bannerState.phase = 'at';
    bannerState.expires = now + 20000;
    const b = bannerState.block;
    el.bannerText.textContent = 'It\u2019s time for ' + b.subject +
      (b.location ? ' \u2014 ' + b.location : '');
    if (document.visibilityState === 'visible' && window.OurDayNotify) {
      OurDayNotify.claim(dateKey() + '#' + b.id + '@at');
    }
  }
  if (bannerState.expires && now >= bannerState.expires) hideBanner();
}

function fireReminder(b, delta, startMs) {
  const mins = Math.ceil(delta / 60000);
  const where = b.location ? ' \u2014 ' + b.location : '';
  const text = delta <= 0
    ? 'It\u2019s time for ' + b.subject + where
    : 'In ' + mins + ' minute' + (mins === 1 ? '' : 's') + ': ' + b.subject + where;
  showBanner(text, b.color, b, startMs);
  playChime();
  /* Browser notification — off for now (no permission prompts):
     notify(text); */
  // Record the notice for other open Toolshed pages — but only while this
  // page is the one being looked at; a background tab mustn't swallow the
  // notice meant for whichever page is in front.
  if (document.visibilityState === 'visible' && window.OurDayNotify) {
    OurDayNotify.claim(dateKey() + '#' + b.id + (delta <= 0 ? '@at' : ''));
  }
}

function checkReminders(blocks) {
  const lead = Number(data.settings.reminderLead);
  if (!blocks || lead < 0) return;
  const now = Date.now();
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const base = midnight.getTime();
  for (const b of blocks) {
    const startMs = base + toMin(b.start) * 60000;
    const id = dateKey() + '#' + b.id;
    if (fired.has(id)) continue;
    const delta = startMs - now;
    // Another Toolshed page may have already told whoever is looking at
    // it — the fired-store in ourday-notify.js is shared across pages.
    const seenKey = delta > 0 ? id : id + '@at';
    if (window.OurDayNotify && OurDayNotify.claimed(seenKey)) {
      fired.add(id);
      continue;
    }
    // Inside the lead window; a 15s grace lets "at the time" reminders fire.
    if (delta <= lead * 60000 && delta > -15000) {
      fired.add(id);
      fireReminder(b, delta, startMs);
    }
  }
}

function autoCheckPass(blocks) {
  if (!data.settings.autoCheck || !blocks) return;
  const t = nowMin();
  let changed = false;
  const arr = checkedIds();
  for (const b of blocks) {
    if (toMin(b.end) <= t && arr.indexOf(b.id) === -1) {
      if (CLASSROOM_ID && !room.can.check) continue;
      arr.push(b.id);
      changed = true;
      if (CLASSROOM_ID) roomCheck(b.id, true);
    }
  }
  if (changed) {
    saveData();
    buildList(blocks);
    updateRows(blocks);
    updateNowCard(blocks);
    updateCount(blocks);
  }
}

function updateCount(blocks) {
  if (!blocks) { el.listCount.textContent = ''; return; }
  const done = blocks.filter((b) => isChecked(b.id)).length;
  el.listCount.textContent = done + ' of ' + blocks.length + ' checked';
}

/* ---------- Day tracker: a smooth clock running down the school day ---------- */

function buildTracker(blocks) {
  if (!el.trackRail) return;
  // Remove only the segments — the marker lives inside the rail too.
  for (const s of el.trackRail.querySelectorAll('.track-seg')) s.remove();
  trackSpan = null;
  if (!blocks || !blocks.length) {
    el.trackMarker.hidden = true;
    if (el.trackStart) el.trackStart.textContent = '';
    if (el.trackEnd) el.trackEnd.textContent = '';
    return;
  }
  el.trackMarker.hidden = false;

  const first = toMin(blocks[0].start);
  const last = Math.max(...blocks.map((b) => toMin(b.end)));
  const span = Math.max(last - first, 1);
  trackSpan = { start: first, end: last, span };

  for (const b of blocks) {
    const seg = document.createElement('span');
    seg.className = 'track-seg';
    seg.dataset.segId = b.id;
    const top = ((toMin(b.start) - first) / span) * 100;
    const h = ((toMin(b.end) - toMin(b.start)) / span) * 100;
    seg.style.top = top.toFixed(3) + '%';
    seg.style.height = Math.max(h, 1.5).toFixed(3) + '%';
    seg.style.setProperty('--band', b.color || 'var(--accent)');
    seg.title = fmtRange(b) + ' \u00b7 ' + b.subject;
    // A short label only when the segment is tall enough to hold one.
    const lab = document.createElement('span');
    lab.className = 'track-label';
    lab.textContent = b.subject;
    seg.appendChild(lab);
    el.trackRail.appendChild(seg);
  }
  // Hide labels in segments too short to hold one (measured after layout).
  requestAnimationFrame(() => {
    for (const s of el.trackRail.querySelectorAll('.track-seg')) {
      const lab = s.querySelector('.track-label');
      if (lab) lab.hidden = s.offsetHeight < 24;
    }
  });
  if (el.trackStart) el.trackStart.textContent = fmt12(blocks[0].start);
  if (el.trackEnd) el.trackEnd.textContent = fmt12(blocks[blocks.length - 1].end);
  updateTracker(todayBlocks());
}

function updateTracker(blocks) {
  if (!el.trackRail || !trackSpan) return;
  const t = nowMin();
  const pct = ((t - trackSpan.start) / trackSpan.span) * 100;
  const clamped = Math.min(100, Math.max(0, pct));
  // Outside the school-day span the marker parks just above/below the rail
  // instead of sliding off it.
  el.trackMarker.style.top = clamped.toFixed(3) + '%';
  el.trackMarker.classList.toggle('parked', pct < 0 || pct > 100);
  if (el.trackClock) {
    const d = new Date();
    el.trackClock.textContent = fmt12(
      String(d.getHours()) + ':' + String(d.getMinutes()).padStart(2, '0'));
  }
  if (!blocks) return;
  for (const seg of el.trackRail.querySelectorAll('.track-seg')) {
    const b = blocks.find((x) => x.id === seg.dataset.segId);
    if (!b) continue;
    const st = rowState(b);
    seg.classList.toggle('is-done', st === 'done');
    seg.classList.toggle('is-now', st === 'now');
  }
}

function fullRender() {
  const blocks = todayBlocks();
  updateDayHead();
  buildList(blocks);
  buildTracker(blocks);
  updateNowCard(blocks);
  updateRows(blocks);
  updateCount(blocks);
}

function tick() {
  const dk = dateKey();
  if (dk !== lastDateKey) {
    lastDateKey = dk;
    fired.clear();
    hideBanner();
    fullRender();
  }
  const blocks = todayBlocks();
  const sig = signature(blocks);
  if (sig !== listSignature) fullRender();
  updateNowCard(blocks);
  updateRows(blocks);
  updateCount(blocks);
  updateTracker(blocks);
  checkReminders(blocks);
  autoCheckPass(blocks);
  tickBanner();
}

function toggleCheck(id) {
  if (CLASSROOM_ID && !room.can.check) return;      // administrators look, staff check
  const arr = checkedIds();
  const i = arr.indexOf(id);
  if (i >= 0) arr.splice(i, 1);
  else arr.push(id);
  saveData();
  if (CLASSROOM_ID) roomCheck(id, i < 0);
  const blocks = todayBlocks();
  const li = el.list.querySelector('.block-row[data-row-id="' + id + '"]');
  const b = blocks && blocks.find((x) => x.id === id);
  if (li && b) {
    const st = rowState(b);
    li.dataset.state = st;
    li.style.setProperty('--band', b.color);
    li.querySelector('.block-state').textContent = STATE_PILL[st];
    li.querySelector('.check-btn')
      .setAttribute('aria-pressed', st === 'done' ? 'true' : 'false');
  }
  updateCount(blocks);
  updateTracker(blocks);
  if (data.settings.autoCheck) return;  // auto mode keeps the board itself
  updateNowCard(blocks);
}

function initToday() {
  el.dayDate = document.getElementById('dayDate');
  el.dayPill = document.getElementById('dayPill');
  el.banner = document.getElementById('reminderBanner');
  el.bannerBand = document.getElementById('bannerBand');
  el.bannerText = document.getElementById('bannerText');
  el.nowCard = document.getElementById('nowCard');
  el.nowKicker = document.getElementById('nowKicker');
  el.nowSubject = document.getElementById('nowSubject');
  el.nowWhere = document.getElementById('nowWhere');
  el.nowRange = document.getElementById('nowRange');
  el.nowLeft = document.getElementById('nowLeft');
  el.nowFill = document.getElementById('nowFill');
  el.nowNote = document.getElementById('nowNote');
  el.nowCta = document.getElementById('nowCta');
  el.nextCard = document.getElementById('nextCard');
  el.nextChip = document.getElementById('nextChip');
  el.nextSubject = document.getElementById('nextSubject');
  el.nextTime = document.getElementById('nextTime');
  el.nextWhere = document.getElementById('nextWhere');
  el.list = document.getElementById('blockList');
  el.listCount = document.getElementById('listCount');
  el.trackRail = document.getElementById('dayTrack');
  el.trackMarker = document.getElementById('trackMarker');
  el.trackClock = document.getElementById('trackClock');
  el.trackStart = document.getElementById('trackStart');
  el.trackEnd = document.getElementById('trackEnd');

  el.list.addEventListener('click', (e) => {
    const btn = e.target.closest('.check-btn');
    if (btn) toggleCheck(btn.dataset.checkId);
  });
  document.getElementById('bannerX').addEventListener('click', hideBanner);

  lastDateKey = dateKey();
  fullRender();
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
}

/* ============================================================
   Setup page — Homebase-style week builder
   ============================================================ */

let editing = null;   // { day, id } | { day, id: null } (new)
let copySource = null;

const dlg = {};
const form = {};

function openDialog(d) {
  if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
  else d.setAttribute('open', '');
}
function closeDialog(d) {
  if (typeof d.close === 'function' && d.open) d.close();
  else d.removeAttribute('open');
}

function renderWeek() {
  const grid = document.getElementById('weekGrid');
  grid.textContent = '';
  for (const d of DAYS) {
    const day = data.days[d];
    const blocks = sortBlocks(day.blocks);

    const col = document.createElement('div');
    col.className = 'day-col' + (day.on ? '' : ' day-off');
    col.dataset.day = d;

    const head = document.createElement('div');
    head.className = 'day-col-head';
    const h3 = document.createElement('h3');
    h3.textContent = DAY_LABEL[d];
    const label = document.createElement('label');
    label.className = 'day-on';
    const on = document.createElement('input');
    on.type = 'checkbox';
    on.checked = day.on;
    on.dataset.dayOn = d;
    label.append(on, document.createTextNode(' School day'));
    head.append(h3, label);

    const ul = document.createElement('ul');
    ul.className = 'day-blocks';
    if (!blocks.length) {
      const li = document.createElement('li');
      li.className = 'bcard-empty';
      li.textContent = 'No blocks yet';
      ul.appendChild(li);
    }
    for (const b of blocks) {
      const li = document.createElement('li');
      li.className = 'bcard';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bcard-open';
      btn.dataset.edit = d + '|' + b.id;
      btn.style.setProperty('--c', b.color);
      const time = document.createElement('span');
      time.className = 'bcard-time';
      time.textContent = fmtRange(b);
      const subject = document.createElement('span');
      subject.className = 'bcard-subject';
      subject.textContent = b.subject;
      btn.append(time, subject);
      if (b.location) {
        const loc = document.createElement('span');
        loc.className = 'bcard-loc';
        loc.textContent = b.location;
        btn.appendChild(loc);
      }
      li.appendChild(btn);
      ul.appendChild(li);
    }

    const actions = document.createElement('div');
    actions.className = 'day-actions';
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'ghost-btn small';
    add.dataset.add = d;
    add.textContent = '+ Add';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'ghost-btn small';
    copy.dataset.copy = d;
    copy.textContent = 'Copy\u2026';
    copy.disabled = !blocks.length;
    actions.append(add, copy);

    col.append(head, ul, actions);
    grid.appendChild(col);
  }
}

function buildSwatches() {
  const box = document.getElementById('fSwatches');
  box.textContent = '';
  for (const c of SUBJECT_COLORS) {
    const s = document.createElement('button');
    s.type = 'button';
    s.className = 'swatch';
    s.dataset.color = c.hex;
    s.style.background = c.hex;
    s.title = c.name;
    s.setAttribute('aria-label', c.name);
    box.appendChild(s);
  }
}

function activeColor() {
  const active = document.getElementById('fSwatches').querySelector('.swatch.active');
  return active ? active.dataset.color : document.getElementById('fCustom').value;
}

function setColor(hex) {
  const box = document.getElementById('fSwatches');
  let matched = false;
  for (const s of box.querySelectorAll('.swatch')) {
    const on = s.dataset.color.toLowerCase() === String(hex).toLowerCase();
    s.classList.toggle('active', on);
    if (on) matched = true;
  }
  if (!matched) document.getElementById('fCustom').value = hex;
}

function defaultTimes(day) {
  const blocks = sortBlocks(day.blocks);
  if (!blocks.length) return ['08:00', '08:45'];
  const last = blocks[blocks.length - 1];
  const s = toMin(last.end);
  return [minToHhmm(s), minToHhmm(Math.min(s + 45, 23 * 60 + 59))];
}

function openBlockDialog(dayId, blockId) {
  const day = data.days[dayId];
  const blocks = sortBlocks(day.blocks);
  editing = { day: dayId, id: blockId || null };

  const warn = document.getElementById('fWarn');
  warn.hidden = true;
  dlg.block.classList.toggle('editing', !!blockId);

  if (blockId) {
    const b = blocks.find((x) => x.id === blockId);
    if (!b) return;
    document.getElementById('blockDlgTitle').textContent = 'Edit block';
    document.getElementById('fSubject').value = b.subject;
    document.getElementById('fStart').value = b.start;
    document.getElementById('fEnd').value = b.end;
    document.getElementById('fLoc').value = b.location;
    document.getElementById('fNote').value = b.note;
    setColor(b.color);
    document.getElementById('fCustom').value = b.color;
  } else {
    const [start, end] = defaultTimes(day);
    const color = SUBJECT_COLORS[blocks.length % SUBJECT_COLORS.length].hex;
    document.getElementById('blockDlgTitle').textContent =
      'Add block \u2014 ' + DAY_LABEL[dayId];
    document.getElementById('fSubject').value = '';
    document.getElementById('fStart').value = start;
    document.getElementById('fEnd').value = end;
    document.getElementById('fLoc').value = '';
    document.getElementById('fNote').value = '';
    setColor(color);
    document.getElementById('fCustom').value = color;
  }

  openDialog(dlg.block);
  document.getElementById('fSubject').focus();
}

function showWarn(msg) {
  const warn = document.getElementById('fWarn');
  warn.textContent = msg;
  warn.hidden = false;
}

function saveBlockFromForm() {
  const subject = document.getElementById('fSubject').value.trim();
  const start = document.getElementById('fStart').value;
  const end = document.getElementById('fEnd').value;
  if (!subject) { showWarn('Give the block a subject name.'); return false; }
  if (!start || !end) { showWarn('Set both a start and an end time.'); return false; }
  if (toMin(end) <= toMin(start)) {
    showWarn('The end time must be after the start time.'); return false;
  }
  const day = data.days[editing.day];
  const color = activeColor();
  const fields = {
    subject,
    start,
    end,
    color,
    location: document.getElementById('fLoc').value.trim(),
    note: document.getElementById('fNote').value.trim()
  };
  if (editing.id) {
    const b = day.blocks.find((x) => x.id === editing.id);
    if (b) Object.assign(b, fields);
  } else {
    day.blocks.push(Object.assign({ id: newId() }, fields));
  }
  saveData();
  renderWeek();
  return true;
}

function duplicateToNextDay() {
  const day = data.days[editing.day];
  const b = day.blocks.find((x) => x.id === editing.id);
  if (!b) return;
  const i = DAYS.indexOf(editing.day);
  const targetId = DAYS[(i + 1) % DAYS.length];
  data.days[targetId].blocks.push(Object.assign({}, b, { id: newId() }));
  saveData();
  renderWeek();
  closeDialog(dlg.block);
}

function deleteBlock() {
  const day = data.days[editing.day];
  day.blocks = day.blocks.filter((x) => x.id !== editing.id);
  saveData();
  renderWeek();
  closeDialog(dlg.block);
}

function openCopyDialog(dayId) {
  copySource = dayId;
  const source = data.days[dayId];
  const select = document.getElementById('copyTarget');
  select.textContent = '';
  for (const d of DAYS) {
    if (d === dayId) continue;
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = DAY_LABEL[d];
    select.appendChild(opt);
  }
  updateCopyInfo();
  openDialog(dlg.copy);
}

function updateCopyInfo() {
  const targetId = document.getElementById('copyTarget').value;
  if (!targetId || !copySource) return;
  const n = data.days[copySource].blocks.length;
  const m = data.days[targetId].blocks.length;
  document.getElementById('copyInfo').textContent =
    'Copy ' + n + ' block' + (n === 1 ? '' : 's') + ' from ' + DAY_LABEL[copySource] +
    ' to ' + DAY_LABEL[targetId] + (m ? ' \u2014 this replaces its ' + m +
      ' existing block' + (m === 1 ? '' : 's') + '.' : '.');
}

function copyDayTo(targetId) {
  const source = data.days[copySource];
  data.days[targetId].blocks = sortBlocks(source.blocks).map((b) =>
    Object.assign({}, b, { id: newId() }));
  saveData();
  renderWeek();
  closeDialog(dlg.copy);
}

/* ---------- Settings ---------- */

/* Browser notifications — off for now (no permission prompts).
   Reminders use the banner + the in-site toasts (ourday-notify.js).
function notifyStatus() {
  const elStatus = document.getElementById('notifyStatus');
  if (!elStatus) return;
  if (!('Notification' in window)) {
    elStatus.textContent = 'This browser can\u2019t show notifications \u2014 the banner and chime still work.';
  } else if (Notification.permission === 'granted') {
    elStatus.textContent = 'Browser reminders: ' +
      (data.settings.notifications ? 'on' : 'off');
  } else if (Notification.permission === 'denied') {
    elStatus.textContent = 'Notifications are blocked in this browser \u2014 the banner and chime still work.';
  } else {
    elStatus.textContent = 'You\u2019ll be asked to allow notifications the first time you turn this on.';
  }
}

async function toggleNotifications(on) {
  const box = document.getElementById('setNotify');
  if (on) {
    if (!('Notification' in window)) {
      box.checked = false;
      notifyStatus();
      return;
    }
    let p = Notification.permission;
    if (p === 'default') {
      try { p = await Notification.requestPermission(); } catch (err) { p = 'denied'; }
    }
    data.settings.notifications = p === 'granted';
    box.checked = p === 'granted';
    saveData();
    notifyStatus();
  } else {
    data.settings.notifications = false;
    saveData();
    notifyStatus();
  }
}
*/

function syncSettingsControls() {
  const s = data.settings;
  const lead = document.getElementById('setLead');
  if (lead) lead.value = String(s.reminderLead);
  const chime = document.getElementById('setChime');
  if (chime) chime.checked = !!s.chime;
  /* const notifyBox = document.getElementById('setNotify');
  if (notifyBox) notifyBox.checked = !!s.notifications; */
  const auto = document.getElementById('setAuto');
  if (auto) auto.checked = !!s.autoCheck;
  const next = document.getElementById('setNext');
  if (next) next.checked = !!s.showNext;
  syncSoundBtn();
}

function buildThemePanel() {
  const panel = document.getElementById('themePanel');
  if (!panel) return;
  panel.textContent = '';
  for (const t of ToolshedCommon.THEMES) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'theme-opt';
    row.dataset.theme = t.id;
    const chips = document.createElement('span');
    chips.className = 'theme-chips';
    for (const c of t.chips) {
      const chip = document.createElement('span');
      chip.className = 'theme-chip';
      chip.style.background = c;
      chips.appendChild(chip);
    }
    const name = document.createElement('span');
    name.className = 'theme-name';
    name.textContent = t.name;
    row.append(chips, name);
    panel.appendChild(row);
  }
  ToolshedCommon.syncPicker(ToolshedCommon.readTheme());
  syncThemeLabel();
}

function syncThemeLabel() {
  const lbl = document.getElementById('themeLabel');
  if (!lbl) return;
  const id = ToolshedCommon.readTheme();
  const t = ToolshedCommon.THEMES.find((x) => x.id === id);
  lbl.textContent = t ? t.name : id;
}

function setupSample() {
  const hasAny = DAYS.some((d) => data.days[d].blocks.length);
  if (hasAny && !window.confirm(
    'Replace the whole schedule with the sample week?')) return;
  for (const d of DAYS) data.days[d].blocks = [];
  for (const d of ['mon', 'tue', 'wed', 'thu', 'fri']) {
    data.days[d].on = true;
    data.days[d].blocks = SAMPLE.map(([subject, start, end, color, location]) =>
      ({ id: newId(), subject, start, end, color, location, note: '' }));
  }
  saveData();
  renderWeek();
}

function clearAll() {
  if (!window.confirm('Clear every block in the whole week?')) return;
  for (const d of DAYS) data.days[d].blocks = [];
  saveData();
  renderWeek();
}

function exportSchedule() {
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'our-day-schedule.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } catch (err) { /* ignore */ }
}

function importSchedule(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let s = null;
    try { s = JSON.parse(String(reader.result)); } catch (err) { s = null; }
    if (!s || typeof s !== 'object' || !s.days) {
      window.alert('That file doesn\u2019t look like an Our Day schedule.');
      return;
    }
    if (!window.confirm('Replace this browser\u2019s schedule with the imported one?')) return;
    const fresh = defaultData();
    coerceDays(s.days, fresh.days);
    if (s.settings && typeof s.settings === 'object') {
      Object.assign(fresh.settings, s.settings);
    }
    if (s.checks && typeof s.checks === 'object') fresh.checks = s.checks;
    data = fresh;
    saveData();
    renderWeek();
    syncSettingsControls();
    // notifyStatus();   — browser notifications are off for now
  };
  reader.readAsText(file);
}

function initSetup() {
  dlg.block = document.getElementById('blockDialog');
  dlg.copy = document.getElementById('copyDialog');
  buildSwatches();
  renderWeek();
  buildThemePanel();
  syncSettingsControls();
  // notifyStatus();   — browser notifications are off for now

  /* Week grid interactions (delegated) */
  const grid = document.getElementById('weekGrid');
  grid.addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit]');
    if (edit) {
      const [dayId, id] = edit.dataset.edit.split('|');
      openBlockDialog(dayId, id);
      return;
    }
    const add = e.target.closest('[data-add]');
    if (add) { openBlockDialog(add.dataset.add, null); return; }
    const copy = e.target.closest('[data-copy]');
    if (copy) openCopyDialog(copy.dataset.copy);
  });
  grid.addEventListener('change', (e) => {
    const on = e.target.closest('[data-day-on]');
    if (!on) return;
    data.days[on.dataset.dayOn].on = on.checked;
    saveData();
    renderWeek();
  });

  /* Block dialog */
  document.getElementById('blockForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (saveBlockFromForm()) closeDialog(dlg.block);
  });
  document.getElementById('fCancel').addEventListener('click', () => closeDialog(dlg.block));
  document.getElementById('fDel').addEventListener('click', deleteBlock);
  document.getElementById('fDup').addEventListener('click', duplicateToNextDay);
  document.getElementById('fSwatches').addEventListener('click', (e) => {
    const s = e.target.closest('.swatch');
    if (s) setColor(s.dataset.color);
  });
  document.getElementById('fCustom').addEventListener('input', () => {
    for (const s of document.querySelectorAll('#fSwatches .swatch')) {
      s.classList.remove('active');
    }
  });

  /* Copy dialog */
  document.getElementById('copyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const target = document.getElementById('copyTarget').value;
    if (target) copyDayTo(target);
  });
  document.getElementById('copyCancel').addEventListener('click', () => closeDialog(dlg.copy));
  document.getElementById('copyTarget').addEventListener('change', updateCopyInfo);

  /* Settings */
  document.getElementById('setLead').addEventListener('change', (e) => {
    data.settings.reminderLead = Number(e.target.value);
    saveData();
  });
  document.getElementById('setChime').addEventListener('change', (e) => {
    data.settings.chime = e.target.checked;
    saveData();
    syncSoundBtn();
    if (data.settings.chime) playChime();
  });
  /* document.getElementById('setNotify').addEventListener('change', (e) => {
    toggleNotifications(e.target.checked);
  }); */
  document.getElementById('setAuto').addEventListener('change', (e) => {
    data.settings.autoCheck = e.target.checked;
    saveData();
  });
  document.getElementById('setNext').addEventListener('change', (e) => {
    data.settings.showNext = e.target.checked;
    saveData();
  });

  /* Palette picker */
  const themeBtn = document.getElementById('themeBtn');
  const themePanel = document.getElementById('themePanel');
  themeBtn.addEventListener('click', () => { themePanel.hidden = !themePanel.hidden; });
  themePanel.addEventListener('click', () => { syncThemeLabel(); });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#themeWrap')) themePanel.hidden = true;
  });

  /* Intro actions */
  document.getElementById('sampleBtn').addEventListener('click', setupSample);
  document.getElementById('clearBtn').addEventListener('click', clearAll);
  document.getElementById('exportBtn').addEventListener('click', exportSchedule);
  document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) importSchedule(file);
    e.target.value = '';
  });

  if (window.location.hash === '#settings') {
    const s = document.getElementById('settings');
    if (s) s.scrollIntoView({ block: 'start' });
  }
}

/* ============================================================
   Fit the Today page to the screen
   The class needs the whole day visible at once, so Today never
   scrolls: the page measures itself and scales <body> down to
   the viewport (never up). The fit re-runs whenever the content
   or the window changes size — new blocks, the reminder banner,
   a rotated note, a resize. Setup keeps its normal layout.
   ============================================================ */

let fitPending = false;

function fitTodayToScreen() {
  if (document.body.dataset.page !== 'today') return;
  const body = document.body;
  body.style.transform = 'none';                 // measure at natural size
  const natural = document.documentElement.scrollHeight;
  const avail = window.innerHeight;
  const scale = natural > avail ? avail / natural : 1;
  body.style.transform = scale < 1 ? 'scale(' + scale + ')' : '';
}

function requestFit() {
  if (fitPending) return;
  fitPending = true;
  requestAnimationFrame(() => {
    fitPending = false;
    fitTodayToScreen();
  });
}

function startFit() {
  document.documentElement.style.overflow = 'hidden';   // no page scroll on Today
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(requestFit).observe(document.body);
  }
  window.addEventListener('resize', requestFit);
  window.addEventListener('load', requestFit);          // late fonts/layout
  requestFit();
}

/* ============================================================
   Classroom mode: the schedule belongs to a classroom
   ============================================================ */

const room = { name: '', can: { setup: false, check: false }, sent: '', pushTimer: null, page: 'today', ready: false };

async function roomApi(method, path, body) {
  const opts = { method, credentials: 'same-origin', headers: {} };
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  const r = await fetch('/api' + path, opts);
  let d = null;
  try { d = await r.json(); } catch (e) { /* empty */ }
  if (r.status === 401 && window.ToolshedCommon && ToolshedCommon.account) {
    location.replace(ToolshedCommon.account.loginUrl(location.pathname + location.search));
  }
  if (!r.ok) throw new Error((d && d.error && d.error.message) || 'Something went wrong (' + r.status + ').');
  return d;
}

function scheduleSnapshot() { return JSON.stringify({ days: data.days, settings: data.settings }); }

function roomRender() {
  if (room.page === 'setup') { renderWeek(); syncSettingsControls(); }
  else fullRender();
}

/* A note at the top of the page: whose schedule this is, and anything to do about it. */
function roomNote(html, actions) {
  let n = document.getElementById('roomNote');
  if (!n) {
    n = document.createElement('div');
    n.id = 'roomNote';
    n.className = 'room-note';
    n.setAttribute('role', 'status');
    const main = document.querySelector('main');
    main.insertBefore(n, main.firstChild);
  }
  n.innerHTML = html;
  for (const a of actions || []) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'room-note-btn';
    b.textContent = a.label;
    b.addEventListener('click', a.run);
    n.appendChild(b);
  }
}
function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

/* Pull the classroom's schedule and today's check-offs. Returns true when something changed. */
async function roomPull() {
  const d = await roomApi('GET', '/classrooms/' + encodeURIComponent(CLASSROOM_ID) + '/ourday?date=' + dateKey());
  room.can = d.can || room.can;
  room.name = (d.classroom && d.classroom.name) || room.name;
  room.empty = !d.days;
  const before = scheduleSnapshot() + JSON.stringify(data.checks[dateKey()] || []);
  if (d.days) {
    const fresh = defaultData();
    coerceDays(d.days, fresh.days);
    data.days = fresh.days;
    if (d.settings) Object.assign(data.settings, d.settings);
    room.sent = scheduleSnapshot();
  }
  data.checks[dateKey()] = Array.isArray(d.checks) ? d.checks.slice() : [];
  const changed = before !== scheduleSnapshot() + JSON.stringify(data.checks[dateKey()]);
  try { localStorage.setItem(OURDAY_KEY, JSON.stringify(data)); } catch (e) { /* session only */ }
  return changed;
}

/* The teacher changed the week or a setting: save it to the classroom (a moment later, once). */
function roomScheduleChanged() {
  if (!room.ready || !room.can.setup) return;
  clearTimeout(room.pushTimer);
  room.pushTimer = setTimeout(roomPush, 600);
}
async function roomPush() {
  const snap = scheduleSnapshot();
  if (snap === room.sent) return;
  try {
    await roomApi('PUT', '/classrooms/' + encodeURIComponent(CLASSROOM_ID) + '/ourday', { days: data.days, settings: data.settings });
    room.sent = snap;
    roomNoteDefault();
  } catch (e) {
    roomNote('<strong>Not saved to ' + esc(room.name || 'the classroom') + ' yet.</strong> ' + esc(e.message), [{ label: 'Try again', run: roomPush }]);
  }
}

async function roomCheck(blockId, done) {
  try {
    const d = await roomApi('POST', '/classrooms/' + encodeURIComponent(CLASSROOM_ID) + '/ourday/checks', { date: dateKey(), block_id: blockId, done });
    data.checks[dateKey()] = d.checks;
  } catch (e) {
    roomNote('<strong>That check-off didn’t reach the class.</strong> ' + esc(e.message));
  }
}

function deviceHasSchedule() {
  const mine = loadData(DEVICE_KEY);
  return DAYS.some((d) => mine.days[d].blocks.length) ? mine : null;
}

function roomNoteDefault() {
  const name = esc(room.name || 'this classroom');
  if (room.page === 'setup' && !room.can.setup) {
    roomNote('This is <strong>' + name + '</strong>’s day. Only its teacher changes the schedule; you can check parts off on <a href="index.html' + Q + '">Today</a>.');
    document.body.classList.add('room-readonly');
    return;
  }
  const mine = room.empty && room.can.setup ? deviceHasSchedule() : null;
  if (mine) {
    roomNote('<strong>' + name + '</strong> has no Our Day yet. This device already has a schedule.', [{
      label: 'Use this device’s schedule for ' + (room.name || 'this classroom'),
      run: async () => {
        data.days = mine.days;
        Object.assign(data.settings, mine.settings);
        room.empty = false;
        await roomPush();
        roomRender();
      }
    }]);
    return;
  }
  roomNote('Our Day for <strong>' + name + '</strong> — everyone in the class sees the same day' +
    (room.can.check ? ', and your check-offs show on every screen.' : '.'));
}

function roomStart(page) {
  room.page = page;
  const go = () => roomPull().then((changed) => {
    if (!room.ready) {
      room.ready = true;
      roomNoteDefault();
      if (window.ToolshedShell && ToolshedShell.setPath) {
        ToolshedShell.setPath([{ label: 'Home', href: '/home/' },
          { label: room.name || 'Classroom', href: '/classrooms/#/c/' + encodeURIComponent(CLASSROOM_ID) },
          { label: 'Our Day' }]);
      }
      roomRender();
    } else if (changed) roomRender();
  }).catch((e) => roomNote('<strong>Can’t reach the classroom right now.</strong> ' + esc(e.message) + ' The board shows the last copy on this device.'));
  go();
  /* Today: other staff check parts off; follow along every 10 seconds while the page is open. */
  if (page !== 'setup') {
    setInterval(() => { if (!document.hidden) go(); }, 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  }
}

/* ============================================================
   Boot
   ============================================================ */

function boot() {
  const page = document.body.dataset.page || 'today';
  initChrome(page);

  /* Another tab (e.g. Setup next to Today) changed the schedule. */
  window.addEventListener('storage', (e) => {
    if (e.key !== OURDAY_KEY) return;
    data = loadData();
    if (page === 'setup') {
      renderWeek();
      syncSettingsControls();
      // notifyStatus();   — browser notifications are off for now
    } else {
      fullRender();
    }
  });

  if (page === 'setup') initSetup();
  else { initToday(); startFit(); }
  if (CLASSROOM_ID) roomStart(page);
}

boot();
