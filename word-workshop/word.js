/* ============================================================
   Word Workshop — shared chrome, palettes, grade/focus
   settings, the read-aloud engine, and the round runner for
   the four games.

   Palettes: the same 11 as the Work Cycle Timer and the
   Toolshed site. This script applies the shared theme
   (localStorage["workCycleTimer.settings.v1"].theme) before
   first paint and injects the header picker. Keep THEMES in
   sync with app.js (timer) and site.js (site).

   Play settings (grade, focus, sound, last game) live in
   localStorage["workCycleTimer.word.v1"] — a separate key so
   the timer and site never see fields they don't know.

   Read-aloud (speak()) is the heart of every game: a tap
   speaks the student's choice FIRST, then the game judges it,
   then the feedback is spoken too — the studied word gets its
   pronunciation either way. Karaoke word highlighting rides
   along via speech boundary events with a proportional-
   timing fallback (and a silent-highlight fallback when no
   voice exists).

   Design rules (from the research on autistic learners):
   no timers, no failure states, no score that can ever go down;
   gentle feedback; one action at a time; player-paced; visible.
   ============================================================ */

'use strict';

/* Right-click menu off: holding a hold button is read as a long-press by
   some touchscreens, which pops the context menu over the button. */
document.addEventListener('contextmenu', (e) => e.preventDefault());

const STORAGE_KEY = 'workCycleTimer.settings.v1';   // shared: theme + motifs
const WORD_KEY = 'workCycleTimer.word.v1';          // ours: grade, focus, sound, last

/* Same 11 palettes as the timer's Settings → Display (app.js THEMES).
   chips = [page background, surface, text, accent, second accent]. */
const THEMES = [
  { id: 'calm',     name: 'Calm (soft blue & green)',   chips: ['#f2f6f8', '#ffffff', '#33414d', '#4d84a6', '#628f5d'] },
  { id: 'lavender', name: 'Lavender (soft purple)',     chips: ['#f5f3fb', '#ffffff', '#3d3a52', '#7a6fc0', '#6a9a76'] },
  { id: 'mint',     name: 'Mint (fresh green)',         chips: ['#eef8f3', '#ffffff', '#2f4640', '#35837e', '#6f9a58'] },
  { id: 'peach',    name: 'Peach (warm apricot)',       chips: ['#fdf6ef', '#fffdfb', '#4d3f34', '#c26a3c', '#7a9a5a'] },
  { id: 'rose',     name: 'Rose (soft pink)',           chips: ['#fdf4f6', '#ffffff', '#4f3540', '#c25f7e', '#6f9466'] },
  { id: 'ocean',    name: 'Ocean (aqua blue)',          chips: ['#eef8fa', '#ffffff', '#2c4750', '#2f87a3', '#5f9a6a'] },
  { id: 'low',      name: 'Low contrast (very gentle)', chips: ['#eef1f3', '#f6f8f9', '#5b6570', '#94b4c3', '#a9c5a5'] },
  { id: 'high',     name: 'High contrast',              chips: ['#000000', '#0b0d10', '#ffffff', '#56e0ff', '#b7ff5e'] },
  { id: 'dark',     name: 'Dark (slate)',               chips: ['#151a20', '#1e242b', '#e7edf2', '#6fa9c7', '#8fbf88'] },
  { id: 'midnight', name: 'Midnight (deep blue)',       chips: ['#0a0f1e', '#121a30', '#e3e9f7', '#6fa8ff', '#67d6a5'] },
  { id: 'warm',     name: 'Warm dark (sepia)',          chips: ['#211a14', '#2b221a', '#f0e6da', '#d9a05f', '#93b877'] }
];

/* ---------- Grade bands ----------
   tier = vocabulary/difficulty band the content banks filter on:
   0 = picture words (K–1), 1 = early elementary (2–3),
   2 = upper elementary (4–5), 3 = middle (6–8), 4 = high (9–12). */
const GRADES = [
  { id: 'k',   name: 'K',     tier: 0 },
  { id: '1',   name: '1',     tier: 0 },
  { id: '2',   name: '2',     tier: 1 },
  { id: '3',   name: '3',     tier: 1 },
  { id: '4',   name: '4',     tier: 2 },
  { id: '5',   name: '5',     tier: 2 },
  { id: '6',   name: '6',     tier: 3 },
  { id: '7',   name: '7',     tier: 3 },
  { id: '8',   name: '8',     tier: 3 },
  { id: '9-12', name: '9–12', tier: 4 }
];

/* The second setup row, per game. Math used operations here; words
   use the choices that actually shape each game's content. */
const FOCUS = {
  /* Word Match — vocabulary groups (each word also carries a tier). */
  match: [
    { id: 'animals', name: 'Animals' },
    { id: 'food',    name: 'Food' },
    { id: 'feelings', name: 'Feelings' },
    { id: 'actions', name: 'Actions' },
    { id: 'school',  name: 'School' },
    { id: 'nature',  name: 'Nature' }
  ],
  /* Story Time — comprehension question kinds. */
  story: [
    { id: 'who',    name: 'Who & what' },
    { id: 'where',  name: 'Where' },
    { id: 'why',    name: 'Why' },
    { id: 'order',  name: 'Order of events' }
  ],
  /* Sentence Sense — the rules that can hide the mistake. */
  sentence: [
    { id: 'cap',   name: 'Capital letters' },
    { id: 'punct', name: 'Punctuation' },
    { id: 'space', name: 'Spaces' },
    { id: 'spell', name: 'Spelling' },
    { id: 'verb',  name: 'Word tense' }
  ],
  /* Word Builder — spelling patterns the tiles practice. */
  builder: [
    { id: 'cvc',     name: 'Short vowels' },
    { id: 'longv',   name: 'Long vowels' },
    { id: 'blend',   name: 'Blends' },
    { id: 'digraph', name: 'Digraphs' },
    { id: 'sight',   name: 'Sight words' }
  ]
};

/* ---------- Shared settings (theme + motifs) ---------- */

function readTheme() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && THEMES.some((t) => t.id === s.theme)) return s.theme;
    }
  } catch (err) { /* storage blocked — fall through */ }
  return 'calm';
}

/* Patch single fields of the shared setting, never overwrite the
   rest (the timer's durations, music, etc.). */
function patchSettings(fields) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const s = raw ? JSON.parse(raw) : {};
    if (!s || typeof s !== 'object') return false;
    Object.assign(s, fields);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    return true;
  } catch (err) {
    return false;
  }
}

function writeTheme(id) { return patchSettings({ theme: id }); }

function motifsOn() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.homeMotifs === false) return false;
    }
  } catch (err) { /* default on */ }
  return true;
}

function syncMotifs() {
  const on = motifsOn();
  document.documentElement.classList.toggle('motifs-off', !on);
  const btn = document.getElementById('motifBtn');
  if (btn) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const state = document.getElementById('motifState');
    if (state) state.textContent = on ? 'On' : 'Off';
  }
}

function applyTheme(id) {
  document.documentElement.dataset.theme = id;
  syncPicker(id);
}

function syncPicker(id) {
  const panel = document.getElementById('themePanel');
  if (!panel) return;
  for (const row of panel.querySelectorAll('.theme-opt')) {
    const on = row.dataset.theme === id;
    row.classList.toggle('active', on);
    row.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
}

function closePanel() {
  const panel = document.getElementById('themePanel');
  const btn = document.getElementById('themeBtn');
  if (panel) panel.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function togglePanel() {
  const panel = document.getElementById('themePanel');
  const btn = document.getElementById('themeBtn');
  if (!panel) return;
  const opening = panel.hidden;
  panel.hidden = !opening;
  if (btn) btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
}

/* Build the header 🎨 button + panel once the header exists. */
function injectPicker() {
  const head = document.querySelector('.site-head');
  if (!head || document.getElementById('themeWrap')) return;

  const wrap = document.createElement('div');
  wrap.className = 'theme-wrap';
  wrap.id = 'themeWrap';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-btn';
  btn.id = 'themeBtn';
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-expanded', 'false');
  btn.title = 'Change the color palette';
  btn.setAttribute('aria-label', 'Change the color palette');
  btn.innerHTML = '<span aria-hidden="true">\uD83C\uDFA8</span><span>Palette</span>';

  const panel = document.createElement('div');
  panel.className = 'theme-panel';
  panel.id = 'themePanel';
  panel.hidden = true;
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Color palettes');

  for (const t of THEMES) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'theme-opt';
    row.dataset.theme = t.id;
    row.setAttribute('aria-pressed', 'false');

    const name = document.createElement('span');
    name.className = 'theme-name';
    name.textContent = t.name;

    const chips = document.createElement('span');
    chips.className = 'theme-chips';
    chips.setAttribute('aria-hidden', 'true');
    for (const hex of t.chips) {
      const chip = document.createElement('span');
      chip.className = 'theme-chip';
      chip.style.background = hex;
      chips.appendChild(chip);
    }

    row.append(name, chips);
    row.addEventListener('click', () => {
      writeTheme(t.id);
      applyTheme(t.id);
      closePanel();
    });
    panel.appendChild(row);
  }

  /* Background patterns switch — same homeMotifs setting as the
     site's home page, so one switch runs both. */
  const motifBtn = document.createElement('button');
  motifBtn.type = 'button';
  motifBtn.className = 'motif-btn';
  motifBtn.id = 'motifBtn';
  motifBtn.setAttribute('aria-pressed', 'true');
  motifBtn.title = 'Gentle background patterns on the home page';
  const motifLabel = document.createElement('span');
  motifLabel.textContent = 'Background patterns';
  const motifState = document.createElement('span');
  motifState.className = 'motif-state';
  motifState.id = 'motifState';
  motifState.textContent = 'On';
  motifBtn.append(motifLabel, motifState);
  motifBtn.addEventListener('click', () => {
    patchSettings({ homeMotifs: !motifsOn() });
    syncMotifs();
  });
  panel.appendChild(motifBtn);

  btn.addEventListener('click', togglePanel);
  wrap.append(btn, panel);
  head.appendChild(wrap);

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) closePanel();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePanel();
  });

  syncPicker(readTheme());
  syncMotifs();
}

/* ---------- Play settings (grade, focus, sound, last) ---------- */

function defaultPlay() {
  return {
    grade: '2',
    focus: { match: ['animals'], story: ['who'], sentence: ['cap'], builder: ['cvc'] },
    sound: true, last: '', score: 0
  };
}

function gradeTier(id) {
  const g = GRADES.find((x) => x.id === id);
  return g ? g.tier : 1;
}

/* The focus ids a game plays: kept ones that still exist, never
   empty (a game with no focus chips would have nothing to draw). */
function validFocus(gameId, ids) {
  const all = (FOCUS[gameId] || []).map((f) => f.id);
  const kept = (Array.isArray(ids) ? ids : []).filter((id) => all.includes(id));
  return kept.length ? kept : all.slice(0, 1);
}

function readPlay() {
  let p = defaultPlay();
  try {
    const raw = localStorage.getItem(WORD_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && typeof s === 'object') p = Object.assign(p, s);
    }
  } catch (err) { /* storage blocked — defaults */ }

  if (!GRADES.some((g) => g.id === p.grade)) p.grade = '2';
  if (!p.focus || typeof p.focus !== 'object') p.focus = {};
  for (const id of Object.keys(FOCUS)) {
    p.focus[id] = validFocus(id, p.focus[id]);
  }
  p.sound = p.sound !== false;
  if (typeof p.last !== 'string') p.last = '';
  if (typeof p.score !== 'number' || !isFinite(p.score) || p.score < 0) p.score = 0;
  p.score = Math.round(p.score);
  return p;
}

function patchPlay(fields) {
  const p = Object.assign(readPlay(), fields);
  if (fields.focus) {
    /* Re-validate after the merge (per-game lists may be partial). */
    const merged = Object.assign({}, readPlay().focus, fields.focus);
    for (const id of Object.keys(FOCUS)) merged[id] = validFocus(id, merged[id]);
    p.focus = merged;
  }
  try { localStorage.setItem(WORD_KEY, JSON.stringify(p)); } catch (err) { /* private mode */ }
  return p;
}

/* Score: successes only. A skip or a reveal never adds to it. */
function bumpScore() {
  const score = readPlay().score + 1;
  patchPlay({ score });
  return score;
}

function gradeInfo(id) {
  return GRADES.find((g) => g.id === id) || GRADES[2];
}

function focusInfo(gameId, id) {
  return (FOCUS[gameId] || []).find((f) => f.id === id) || null;
}

/* ---------- Gentle sound (Web Audio — never starts on load) ---------- */

let actx = null;

function soundOn() { return readPlay().sound; }

function ensureAudio() {
  if (!soundOn()) return null;
  try {
    if (!actx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      actx = new Ctx();
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  } catch (err) {
    return null;
  }
}

function tone(ctx, freq, at, dur, vol) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.02);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + at + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.05);
}

/* correct = soft two-note rise; done = small arpeggio; wrong is
   deliberately silent (no failure sound — ever). */
function chime(kind) {
  const ctx = ensureAudio();
  if (!ctx) return;
  if (kind === 'correct') {
    tone(ctx, 660, 0, 0.14, 0.07);
    tone(ctx, 880, 0.12, 0.18, 0.06);
  } else if (kind === 'done') {
    tone(ctx, 523, 0, 0.14, 0.07);
    tone(ctx, 659, 0.13, 0.14, 0.07);
    tone(ctx, 784, 0.26, 0.24, 0.06);
  } else if (kind === 'reveal') {
    tone(ctx, 523, 0, 0.16, 0.05);
    tone(ctx, 659, 0.14, 0.2, 0.045);
  }
}

/* ---------- Hold-to-activate (kid-safe buttons) ----------
   Same helper as the timer: a continuous press for `ms`
   milliseconds; releasing early does nothing. Works with mouse,
   touch and keyboard (Enter / Space held down). */

function makeHoldable(el, ms, action) {
  let timeout = null;
  let busy = false;   // stays true after firing until release

  function start(e) {
    if (busy) return;
    if (e.type === 'pointerdown' && typeof e.button === 'number' && e.button !== 0) return;
    busy = true;
    el.classList.add('holding');
    timeout = setTimeout(() => {
      timeout = null;
      el.classList.remove('holding');
      action();
    }, ms);
  }

  function cancel() {
    if (timeout) { clearTimeout(timeout); timeout = null; }
    busy = false;
    el.classList.remove('holding');
  }

  el.addEventListener('pointerdown', start);
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('pointerleave', cancel);
  el.addEventListener('blur', cancel);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(e); }
  });
  el.addEventListener('keyup', cancel);
  el.addEventListener('click', (e) => e.preventDefault());   // hold fires only
}

/* Monochrome SVG icons for the standard header cluster — the same set
   every Toolshed tool uses, so the buttons stay recognisable as a
   teacher moves between tools. */
const ICONS = {
  bell: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',
  expand: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm16 0v6h-6v-2h4v-4z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M19.43 12.98c.04-.32.07-.65.07-.98s-.03-.66-.07-.98l2.11-1.65a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.3 7.3 0 0 0-1.69-.98l-.38-2.65A.5.5 0 0 0 14 2h-4a.5.5 0 0 0-.49.42l-.38 2.65c-.61.25-1.17.58-1.69.98l-2.49-1a.5.5 0 0 0-.61.22l-2 3.46a.5.5 0 0 0 .12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65a.5.5 0 0 0-.12.64l2 3.46c.13.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.05.24.26.42.49.42h4c.24 0 .45-.18.49-.42l.38-2.65c.61-.25 1.17-.58 1.69-.98l2.49 1c.22.08.48 0 .61-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.11-1.65zM12 15.5A3.5 3.5 0 1 1 12 8a3.5 3.5 0 0 1 0 7.5z"/></svg>',
  home: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 3.2 2.6 11.5V21h6.6v-6.2h5.6V21h6.6v-9.5z"/></svg>'
};

const HUB_URL = 'https://swankymcgee.github.io/';

/* Build a header hold button. kind: 'home' | 'skip' | 'sound' | 'fs'
   | 'settings'. Pass `icon` (SVG) for the standard header cluster. */
function makeHoldBtn(kind, label, ms, action, icon) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hold-btn';
  btn.id = kind + 'Btn';
  btn.style.setProperty('--hold-dur', (ms / 1000) + 's');
  btn.title = label + ' (hold ' + (ms / 1000) + ' second' + (ms === 1000 ? '' : 's') + ')';
  btn.setAttribute('aria-label', btn.title);

  const span = document.createElement('span');
  span.setAttribute('aria-hidden', 'true');
  if (icon) {
    span.className = 'hold-icon';
    span.innerHTML = icon;
  } else {
    span.className = 'hold-emoji';
    span.textContent = kind === 'home' ? '\uD83C\uDFE0' : kind === 'skip' ? '➡️' : '⚙️';
  }
  const text = document.createElement('span');
  text.className = 'hold-label';
  text.textContent = label;

  const track = document.createElement('span');
  track.className = 'hold-track';
  track.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('span');
  fill.className = 'hold-fill';
  track.appendChild(fill);

  btn.append(span, text, track);
  makeHoldable(btn, ms, action);
  return btn;
}

/* ---------- Read aloud (Web Speech API) ----------
   Every game speaks through here. The contract:
     speak(text, opts) — speaks `text`, canceling anything already
     speaking (tap fast and the voice always matches the screen).
     opts.words  = array of word spans to highlight karaoke-style
     opts.onEnd  = called when this utterance finishes (or the
                   silent fallback finishes), so a game can chain
                   "speak the choice → then judge → speak feedback".
     opts.rate   = words per second-ish pace (default 0.85).

   Highlight order: speech boundary events when the voice sends
   them → proportional-timing fallback while a voice exists →
   silent visual walk when there is no voice at all (or speech is
   blocked). Reduced motion only changes the highlight transition;
   the walk itself still runs, because it is information. */

let currentUtter = null;
let currentFallback = null;
let currentGrace = null;
let activeWords = null;
/* The onEnd of the utterance currently in flight — consumed by the
   next speak() (a tap during speech resolves the old sequence
   first, so nothing is ever left hanging), and dropped entirely by
   cancelSpeech() when the page is moving to a fresh question. */
let pendingEnd = null;
/* Incremented by every speak(): an utterance that was superseded
   sees a stale generation and stays silent (no double judging,
   no leaked timers touching the new utterance's state). */
let speakGen = 0;

function speechSupported() {
  return typeof window !== 'undefined' &&
    'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function cancelSpeech() {
  if (currentFallback) { clearTimeout(currentFallback); currentFallback = null; }
  if (currentGrace) { clearTimeout(currentGrace); currentGrace = null; }
  if (activeWords) { clearWordMarks(activeWords); activeWords = null; }
  if (speechSupported()) {
    try { window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
  }
  currentUtter = null;
  pendingEnd = null;
}

function clearWordMarks(words) {
  if (!words) return;
  for (const w of words) w.classList.remove('kw-now', 'kw-done');
}

function markWord(words, i) {
  if (!words) return;
  for (let j = 0; j < words.length; j++) {
    words[j].classList.toggle('kw-now', j === i);
    words[j].classList.toggle('kw-done', j < i);
  }
}

/* Walk the highlight without a voice (no TTS, or TTS errored).
   ~280ms per word keeps it close to natural speech. */
function silentWalk(words, ms, done) {
  if (!words || !words.length || (ms || 0) <= 0) {
    if (done) done();
    return;
  }
  const step = ms / words.length;
  let i = 0;
  const tick = () => {
    markWord(words, i);
    i += 1;
    if (i < words.length) currentFallback = window.setTimeout(tick, step);
    else {
      currentFallback = window.setTimeout(() => {
        currentFallback = null;
        clearWordMarks(words);
        if (done) done();
      }, Math.min(500, step));
    }
  };
  currentFallback = window.setTimeout(tick, step);
}

/* Best available voice, best-first:
     1. an installed natural voice (Windows 11 / Edge exposes these)
     2. an online natural voice (Edge's cloud voices)
     3. Google's soft online voice (what Chrome offers on Windows)
     4. the SAPI voices, gentlest first: Zira → Mark → David
   Chrome on Windows only ever lists SAPI + Google, Edge adds the
   natural ones — the ladder picks each browser's best automatically.
   Pass wantLocal=true to stay on the machine; used to retry after
   a cloud voice fails, so the retry can't fail the same way. */
function pickVoice(wantLocal) {
  try {
    const all = window.speechSynthesis.getVoices() || [];
    const en = all.filter((v) => /^en[-_]/i.test(v.lang || ''));
    if (!en.length) return null;
    const named = (re) => en.find((v) => re.test(v.name));
    const natural = (local) => en.find(
      (v) => /natural/i.test(v.name) && !!v.localService === local);
    const installedNatural = natural(true);
    if (installedNatural) return installedNatural;
    if (!wantLocal) {
      const cloudNatural = natural(false);
      if (cloudNatural) return cloudNatural;
      const google = named(/^Google US English$/i);
      if (google) return google;
    }
    return named(/\bZira\b/i) || named(/\bMark\b/i) || named(/\bDavid\b/i) ||
      en.find((v) => v.localService) || en[0];
  } catch (err) { return null; }
}

/* speak("the cat sat", { words: spans, onEnd: fn })
   Returns true if speech (or a silent walk) was started. */
function speak(text, opts) {
  opts = opts || {};
  const words = opts.words || null;
  const onEnd = opts.onEnd || null;
  const spoken = String(text == null ? '' : text).trim();
  if (!spoken) { if (onEnd) onEnd(); return false; }

  const gen = ++speakGen;
  /* Resolve the previous sequence BEFORE replacing it: if the old
     utterance was mid-flight, its judge must still run (exactly
     once — the runner's `done` flag makes this idempotent). */
  const prev = pendingEnd;
  pendingEnd = null;
  cancelSpeech();
  clearWordMarks(words);
  if (prev) prev();
  /* prev() may have spoken (the feedback voice chains through it),
     which supersedes us — let the nested flow own the voice. */
  if (gen !== speakGen) return true;

  /* runEnd only fires if we still own the slot: cancelSpeech()
     (a fresh question) nulls it, so a canceled utterance's late
     onend can never judge the next question. A feedback voice
     started from inside onEnd re-owns the slot afterwards. */
  const runEnd = () => {
    if (pendingEnd !== onEnd) return;
    pendingEnd = null;
    if (onEnd) onEnd();
  };

  const finish = () => {
    if (gen !== speakGen) return;   // superseded — cleanup already done
    if (currentFallback) { clearTimeout(currentFallback); currentFallback = null; }
    if (currentGrace) { clearTimeout(currentGrace); currentGrace = null; }
    if (activeWords === words) activeWords = null;
    clearWordMarks(words);
    currentUtter = null;
    runEnd();
  };

  /* No voice available — walk the highlight silently so the game
     flow (choice → judge → feedback) still sequences correctly. */
  if (!speechSupported() || !window.speechSynthesis) {
    activeWords = words;
    pendingEnd = onEnd;
    silentWalk(words, Math.max(700, spoken.split(/\s+/).length * 300), finish);
    return true;
  }

  let utter = null;
  try {
    utter = new SpeechSynthesisUtterance(spoken);
  } catch (err) {
    activeWords = words;
    pendingEnd = onEnd;
    silentWalk(words, Math.max(700, spoken.split(/\s+/).length * 300), finish);
    return true;
  }

  utter.rate = opts.rate || 0.85;
  utter.pitch = 1;
  utter.volume = 1;
  /* Best available voice (natural → Google → gentlest SAPI). */
  let chosenVoice = null;
  try {
    chosenVoice = opts.voice || pickVoice(false);
    if (chosenVoice) utter.voice = chosenVoice;
  } catch (err) { chosenVoice = null; }

  const totalMs = Math.max(700, spoken.split(/\s+/).length * 300);

  /* Some engines (especially cloud voices) need a moment before
     audio actually starts — the karaoke walk waits for onstart so
     it never outruns speech that hasn't begun yet. */
  let speechStarted = false;
  utter.onstart = () => { speechStarted = true; };

  /* Karaoke: boundary events when the engine sends them. */
  let sawBoundary = false;
  utter.onboundary = (e) => {
    if (gen !== speakGen || !words || typeof e.charIndex !== 'number') return;
    sawBoundary = true;
    if (currentFallback) { clearTimeout(currentFallback); currentFallback = null; }
    /* Which word contains this character? */
    let idx = 0;
    for (let i = 0; i < words.length; i++) {
      if (words[i]._start !== undefined && words[i]._start <= e.charIndex) idx = i;
      else break;
    }
    markWord(words, idx);
  };

  let ended = false;
  const safeEnd = () => {
    if (ended) return;
    ended = true;
    finish();
  };
  utter.onend = safeEnd;
  utter.onerror = (e) => {
    if (gen !== speakGen || ended) return;
    const code = e && e.error;
    /* A cloud voice can drop mid-sentence (network hiccup). We
       still own the slot (pendingEnd === onEnd) and this utterance
       hasn't been retried yet — say the same words once more on a
       local voice so the game still hears the choice before judging. */
    if (chosenVoice && !chosenVoice.localService && !opts.voice &&
        pendingEnd === onEnd && code !== 'interrupted' && code !== 'canceled') {
      const local = pickVoice(true);
      if (local && local !== chosenVoice) {
        ended = true;
        pendingEnd = null;   /* speak() would otherwise fire our own
                                onEnd as "the previous sequence" */
        speak(spoken, Object.assign({}, opts, { voice: local }));
        return;
      }
    }
    /* Engine failed mid-flight — finish the sequence silently. */
    ended = true;
    if (currentFallback) { clearTimeout(currentFallback); currentFallback = null; }
    silentWalk(words, words ? Math.min(900, totalMs) : 0, () => {
      if (gen !== speakGen) return;
      if (activeWords === words) activeWords = null;
      clearWordMarks(words);
      currentUtter = null;
      runEnd();
    });
  };

  currentUtter = utter;
  activeWords = words;
  pendingEnd = onEnd;
  try {
    window.speechSynthesis.speak(utter);
  } catch (err) {
    pendingEnd = null;
    silentWalk(words, totalMs, finish);
    return true;
  }

  /* Fallback highlight if the engine never sends boundaries:
     start a proportional walk shortly after speech begins. The
     walk only paints — ending waits for onend (with a grace
     period), so a slow voice is never cut off by the estimate. */
  if (words && words.length) {
    let tries = 0;
    const armWalk = () => {
      currentFallback = window.setTimeout(() => {
        if (gen !== speakGen) return;    // superseded — leave state alone
        currentFallback = null;
        if (sawBoundary || ended) return;
        /* Voice hasn't started yet (cloud voices fetch first) —
           re-arm briefly so the walk doesn't outrun it. ~2.5s max,
           then walk anyway in case onstart never fires. */
        if (!speechStarted && tries < 7) { tries += 1; armWalk(); return; }
        silentWalk(words, totalMs, () => {
          if (gen !== speakGen || ended) return;
          currentGrace = window.setTimeout(() => {
            currentGrace = null;
            if (gen === speakGen && !ended) safeEnd();
          }, 900);
        });
      }, 350);
    };
    armWalk();
  }

  /* Watchdog: some engines never fire onend (mobile quirk). */
  window.setTimeout(() => {
    if (gen === speakGen && !ended) safeEnd();
  }, totalMs + 6000);
  return true;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* Split a text into word spans inside `el`, remembering each
   span's start offset for boundary mapping. Returns the spans. */
function wordSpans(el, text) {
  el.textContent = '';
  const parts = String(text).trim().split(/(\s+)/);
  const spans = [];
  let pos = 0;
  for (const part of parts) {
    if (/^\s+$/.test(part)) {
      el.appendChild(document.createTextNode(part));
      pos += part.length;
      continue;
    }
    const s = document.createElement('span');
    s.className = 'kw';
    s.textContent = part;
    s._start = pos;
    el.appendChild(s);
    spans.push(s);
    pos += part.length;
  }
  return spans;
}

/* Speak into an element: rebuild it as karaoke word spans and
   speak them. Convenience wrapper for tap-to-read lines. */
function speakInto(el, text, onEnd) {
  if (!el) { speak(text, { onEnd }); return; }
  const spans = wordSpans(el, text);
  speak(text, { words: spans, onEnd });
}

/* ---------- Shared page wiring ---------- */

/* Build the header brand + game nav + sound/home holds + (picker). */
function injectHeader(activeId) {
  const head = document.querySelector('.site-head');
  if (!head || head.dataset.ready) return;
  head.dataset.ready = '1';

  const brand = document.createElement('a');
  brand.className = 'brand';
  brand.href = 'index.html';
  brand.innerHTML =
    '<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24">' +
    '<rect x="2" y="2" width="20" height="20" rx="6" fill="var(--accent)"/>' +
    '<path d="M7 8h10M7 12h10M7 16h6" stroke="var(--surface)" stroke-width="2.6" stroke-linecap="round"/>' +
    '</svg></span>' +
    'Word Workshop <span class="brand-sub">\u00B7 Toolshed</span>';
  head.appendChild(brand);

  /* Lift the sticky header with a shadow once the page scrolls. */
  const syncHeadShadow = function () {
    head.classList.toggle('scrolled', window.scrollY > 4);
  };
  window.addEventListener('scroll', syncHeadShadow, { passive: true });
  syncHeadShadow();

  const nav = document.createElement('nav');
  nav.className = 'site-nav';
  nav.setAttribute('aria-label', 'Games');
  const games = [
    ['match.html', 'Word Match'],
    ['story.html', 'Story Time'],
    ['sentence.html', 'Sentence Sense'],
    ['builder.html', 'Word Builder']
  ];
  for (const [href, name] of games) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = name;
    if (href === activeId) a.setAttribute('aria-current', 'page');
    nav.appendChild(a);
  }
  head.appendChild(nav);

  const tools = document.createElement('div');
  tools.className = 'head-tools';

  /* The standard Toolshed cluster — same buttons, same order, same
     holds on every tool and every page: Chime (1s) · Fullscreen (1s)
     · Settings (3s) · Home (1s, back to the hub), right-aligned. */
  const controls = document.createElement('div');
  controls.className = 'header-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Tool controls');

  /* Chime on/off — a deliberate hold, like every other control. */
  controls.appendChild(makeHoldBtn('sound', 'Chime: on', 1000, () => {
    patchPlay({ sound: !soundOn() });
    syncSoundBtn();
    if (soundOn()) chime('correct');   // confirm you turned it on
  }, ICONS.bell));

  /* Fullscreen — fill the board/tablet screen for the whole class. */
  controls.appendChild(makeHoldBtn('fs', 'Fullscreen', 1000, toggleFs, ICONS.expand));

  /* Settings — jump back to the practice setup (grade + focus). */
  controls.appendChild(makeHoldBtn('settings', 'Settings', 3000, () => {
    const bar = document.getElementById('setupBar');
    if (bar) bar.scrollIntoView({ block: 'center' });
    else location.href = 'index.html';
  }, ICONS.gear));

  controls.appendChild(makeHoldBtn('home', 'Home', 1000, () => { location.href = HUB_URL; }, ICONS.home));

  document.addEventListener('fullscreenchange', syncFsBtn);
  document.addEventListener('webkitfullscreenchange', syncFsBtn);

  tools.appendChild(controls);
  head.appendChild(tools);
  syncFsBtn();
  syncSoundBtn();   // only once the button is in the document
}

/* ---------- Fullscreen (standard cluster button) ---------- */

function fsOn() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

function toggleFs() {
  if (!fsOn()) {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) return;
    try {
      const p = req.call(el);
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (err) { /* denied */ }
  } else {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    try { if (exit) exit.call(document); } catch (err) { /* ignore */ }
  }
}

function syncFsBtn() {
  const b = document.getElementById('fsBtn');
  if (!b) return;
  const on = fsOn();
  const label = b.querySelector('.hold-label');
  if (label) label.textContent = on ? 'Exit fullscreen' : 'Fullscreen';
  b.title = on ? 'Hold for 1 second to leave fullscreen'
               : 'Hold for 1 second to fill the screen';
  b.setAttribute('aria-label', b.title);
}

function syncSoundBtn() {
  const b = document.getElementById('soundBtn');
  if (!b) return;
  const on = soundOn();
  const state = on ? 'Chime: on' : 'Chime: off';
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.title = state + ' \u2014 hold 1 second to turn it ' + (on ? 'off' : 'on');
  b.setAttribute('aria-label', b.title);
  const label = b.querySelector('.hold-label');
  if (label) label.textContent = state;   // the button always says its state out loud
}

/* ---------- Shared footer: panorama + shed wisdom ----------
   The same closing view every Toolshed page shows: one generated
   panorama per palette (word.css paints it from --foot-img), with
   inline twinkles overlaid for life. The phrase stays fixed; one
   line of shed wisdom rotates every 20s (instant swap when the
   visitor prefers reduced motion). */
const FOOTER_SCENE = [
  '<svg viewBox="0 0 1100 160" xmlns="http://www.w3.org/2000/svg" focusable="false">',
  '<g fill="var(--accent)" stroke-linecap="round" stroke-linejoin="round">',
  '<path class="glow" style="animation-delay:-1s" d="M556 16l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" opacity=".65"/>',
  '<path class="glow" style="animation-delay:-3s" d="M678 28l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="var(--accent2)" opacity=".7"/>',
  '<path class="glow" style="animation-delay:-2s" d="M300 24l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5z" fill="var(--accent2)" opacity=".6"/>',
  '<path class="glow" style="animation-delay:-4s" d="M880 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" opacity=".55"/>',
  '</g></svg>'
].join('');

const SHED_WISDOM = [
  'Measure twice, click once.',
  'Built in the shed \u2014 no sawdust in the keyboard.',
  'Take your time; good work never hurries.',
  'Small steps build strong shelves.',
  'Every expert started with a wobbly first nail.',
  'A tidy bench makes room for big ideas.',
  'Sharpen the pencil, then begin.',
  'Slow hands make neat work.',
  'You\u2019re plane amazing.',
  'Sawdust settles, good ideas rise.'
];

function startWisdom(foot) {
  const el = foot.querySelector('.foot-wisdom');
  if (!el || el.dataset.on === '1') return;
  el.dataset.on = '1';
  let i = Math.floor(Math.random() * SHED_WISDOM.length);
  const quote = () => '\u201C' + SHED_WISDOM[i] + '\u201D';
  el.textContent = quote();
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  window.setInterval(() => {
    i = (i + 1) % SHED_WISDOM.length;
    if (reduce) { el.textContent = quote(); return; }
    el.classList.add('fading');
    window.setTimeout(() => {
      el.textContent = quote();
      el.classList.remove('fading');
    }, 650);
  }, 20000);
}

/* Footer phrase — same wording as the site's ten pages. */
function injectFooter() {
  const foot = document.querySelector('.site-foot');
  if (!foot || foot.dataset.ready) return;
  foot.dataset.ready = '1';
  foot.innerHTML =
    '<div class="foot-scene" aria-hidden="true">' + FOOTER_SCENE + '</div>' +
    '<p class="foot-phrase">Staff resources for ' +
    '<a href="https://swankymcgee.github.io/">The Learning Toolshed</a></p>' +
    '<p class="foot-wisdom"></p>' +
    '<p class="foot-meta">App state: November 2026</p>';
  startWisdom(foot);
}

/* The setup bar: grade chips + focus chips (the second row is the
   game's own: word groups, question kinds, rules, patterns) + a
   note. Present on every page so selections follow the student
   everywhere. opts.game names which FOCUS list to show; the home
   page omits focusRow and shows grades only.
   Returns a refresh function. */
function renderSetup(opts) {
  opts = opts || {};
  const gradeRow = document.getElementById('gradeRow');
  const focusRow = document.getElementById('focusRow');
  const note = document.getElementById('setupNote');
  if (!gradeRow) return function () {};
  const gameId = opts.game || 'match';
  const focusList = focusRow ? (FOCUS[gameId] || []) : [];

  function refresh() {
    const play = readPlay();
    const grade = gradeInfo(play.grade);
    const mine = (play.focus && play.focus[gameId]) || [];

    gradeRow.textContent = '';
    for (const g of GRADES) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = g.name;
      chip.setAttribute('aria-pressed', g.id === play.grade ? 'true' : 'false');
      chip.addEventListener('click', () => {
        patchPlay({ grade: g.id });
        refresh();
        if (opts.onChange) opts.onChange();
      });
      gradeRow.appendChild(chip);
    }

    if (focusRow) {
      focusRow.textContent = '';
      for (const f of focusList) {
        const on = mine.includes(f.id);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip';
        chip.textContent = f.name;
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
        chip.setAttribute('aria-label', f.name + ' \u2014 ' + (on ? 'on' : 'off'));
        chip.addEventListener('click', () => {
          const cur = readPlay();
          let ids = (cur.focus && cur.focus[gameId]) || [];
          if (ids.includes(f.id)) {
            ids = ids.filter((x) => x !== f.id);
            if (!ids.length) ids = [f.id];   /* never empty */
          } else {
            ids = ids.concat([f.id]);
          }
          patchPlay({ focus: Object.assign({}, cur.focus, { [gameId]: ids }) });
          refresh();
          if (opts.onChange) opts.onChange();
        });
        focusRow.appendChild(chip);
      }
    }

    if (note) {
      if (opts.note) {
        note.textContent = typeof opts.note === 'function'
          ? opts.note(grade, play) : opts.note;
      } else if (focusRow) {
        const names = mine
          .map((id) => (focusInfo(gameId, id) || {}).name)
          .filter(Boolean);
        note.textContent = 'Grade ' + grade.name + ' \u00B7 practicing: ' +
          (names.join(', ') || 'everything') + '.';
      } else {
        note.textContent = 'Grade ' + grade.name +
          ' \u00B7 every game uses this grade.';
      }
    }
  }

  refresh();
  return refresh;
}

/* The note a game page shows under its setup bar: what this game
   plays at this grade, and which word band it draws from. */
const BAND_NAMES = ['picture words', 'early words', 'upper-elementary words',
                    'middle-school words', 'advanced words'];

function gameNote(gameId) {
  return function (grade, play) {
    const ids = (play.focus && play.focus[gameId]) || [];
    const names = ids.map((id) => (focusInfo(gameId, id) || {}).name)
      .filter(Boolean);
    return 'Grade ' + grade.name + ' \u2014 ' +
      (names.join(', ') || 'everything') + ', using ' +
      BAND_NAMES[gradeTier(grade.id)] + '.';
  };
}

/* Round progress dots: `done` filled, `current` outlined. */
function renderProgress(el, done, total) {
  el.textContent = '';
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('span');
    dot.className = 'pdot' + (i < done ? ' done' : i === done ? ' now' : '');
    el.appendChild(dot);
  }
}

/* ---------- Shared game runner ----------
   One round = five questions, then a gentle "Nice work" pause.
   The core loop of EVERY game:

     student taps → the thing they chose is SPOKEN FIRST
                  → only then does the game judge it
                  → the feedback is spoken too

   so the studied word is heard on a miss as well as a hit.
   Wrong answers stay gentle: neutral text, choices stay put,
   and after two tries the answer is shown kindly (never a fail
   screen, never a buzzer). Player-paced, no timer. Score counts
   successes only: a skip or a reveal never adds to it.

   cfg = {
     id: 'match', page: 'match.html',
     prompt        -> instruction line (string or fn(q))
     make()        -> q, the question for this round step
     render(q, box, api)  -> draw the stage (optional)
     choices(q)    -> [{ text|html, speak, correct }] (optional;
                      without it the page drives taps via api.choose)
     hintFor(q)    -> hint text (optional)
     yesFor(q)     -> the spoken/printed correct feedback (optional)
     onCorrect(q) / onWrong(q) / onReveal(q) -> page hooks
   }
   Returns api: { choose, correct, wrong, reveal, hint, skip,
                  refresh, readPrompt, problem }. */

function initGame(cfg) {
  patchPlay({ last: cfg.page });   // jump-back remembers the game

  const els = {
    prompt:  document.getElementById('prompt'),
    visual:  document.getElementById('visual'),
    problem: document.getElementById('problem'),
    choices: document.getElementById('choices'),
    feedback: document.getElementById('feedback'),
    actions: document.getElementById('actions'),
    progress: document.getElementById('progress'),
    label:   document.getElementById('progressLabel'),
    hint:    document.getElementById('hint')
  };

  const TOTAL = 5;
  const st = { idx: 0, q: null, wrong: 0, solved: false, earned: 0, busy: false, gen: 0 };

  /* Score pill, top of the stage. Successes only (see bumpScore). */
  const pill = document.createElement('p');
  pill.className = 'score-pill';
  function syncScore() { pill.textContent = '\u2B50 Score: ' + readPlay().score; }
  syncScore();
  if (els.progress && els.progress.parentElement) {
    const stage = els.progress.parentElement;
    stage.insertBefore(pill, stage.firstElementChild);
  }

  function mkBtn(text, kind, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn' + (kind ? ' ' + kind : '');
    b.textContent = text;
    b.addEventListener('click', fn);
    return b;
  }

  function setActions(list) {
    els.actions.textContent = '';
    for (const b of list) els.actions.appendChild(b);
  }

  /* Before an answer: Hint + a hold-to-skip (never a give-up tap). */
  function idleActions() {
    const list = [];
    if (cfg.hintFor) list.push(mkBtn('Hint', '', showHint));
    list.push(makeHoldBtn('skip', 'Skip', 1000, skip));
    setActions(list);
  }

  function solvedActions() {
    setActions([mkBtn('Next \u2192', 'primary', advance)]);
  }

  function showHint() {
    if (st.solved || !cfg.hintFor) return;
    els.hint.hidden = false;
    els.hint.textContent = cfg.hintFor(st.q);
    chime('reveal');
  }

  function sayFeedback(text, neutral) {
    els.feedback.className = 'feedback' + (neutral ? ' neutral' : '');
    els.feedback.textContent = text;
    /* Feedback is spoken too — but never over the choice itself. */
    speak(text, {});
  }

  /* THE core sequence: speak what the student picked, then judge. */
  function choose(speakText, judge) {
    if (st.solved || st.busy) return;
    st.busy = true;
    const gen = st.gen;      // a load() during speech invalidates us
    let done = false;
    const go = () => {
      if (done || gen !== st.gen) return;
      done = true;
      st.busy = false;
      if (!st.solved) judge();
    };
    speak(speakText, { onEnd: go });
    /* Hard cap: a stuck voice can never freeze the game. */
    window.setTimeout(go, 12000);
  }

  function paintChoices(chosen) {
    for (const c of els.choices.children) {
      c.classList.remove('pending');
      c.setAttribute('aria-disabled', 'true');
      if (c._choice && c._choice.correct) c.classList.add('correct');
      else if (c !== chosen) c.classList.add('soft');
    }
  }

  function yesText() {
    if (cfg.yesFor) return cfg.yesFor(st.q);
    return 'Yes \u2014 ' + (st.q && (st.q.answerSpeak || st.q.answer) || '') + '.';
  }

  function solve(chosen) {
    if (st.solved) return;
    st.solved = true;
    st.earned += 1;
    bumpScore();
    syncScore();
    if (chosen && els.choices) paintChoices(chosen);
    const line = yesText();
    els.feedback.className = 'feedback';
    els.feedback.textContent = line;
    if (cfg.onCorrect) cfg.onCorrect(st.q);
    chime('correct');
    solvedActions();
    speak(line, {});   // the win is read aloud as well
  }

  function miss() {
    if (st.solved) return;
    st.wrong += 1;
    if (cfg.onWrong) cfg.onWrong(st.q);
    if (st.wrong >= 2) { reveal(); return; }   // no frustration loops
    sayFeedback('Almost \u2014 try a different one.', true);
  }

  function reveal() {
    if (st.solved) return;
    st.solved = true;
    if (els.choices) paintChoices(null);
    const line = 'Here it is: ' +
      (st.q && (st.q.answerSpeak || st.q.answer) || '') + '.';
    els.feedback.className = 'feedback neutral';
    els.feedback.textContent = line;
    if (cfg.onReveal) cfg.onReveal(st.q);
    else if (cfg.onCorrect) cfg.onCorrect(st.q);
    chime('reveal');
    solvedActions();
    speak(line, {});   // the revealed word is read aloud too
  }

  /* Skip = a fresh question at the same spot, gently worded. */
  function skip() {
    if (st.solved) return;
    load('No problem \u2014 here is a new one.');   // gentle skip wording
  }

  function advance() {
    st.idx += 1;
    if (st.idx >= TOTAL) { finish(); return; }
    load();
  }

  function finish() {
    st.solved = true;
    cancelSpeech();
    renderProgress(els.progress, TOTAL, TOTAL);
    els.label.textContent = 'Round complete';
    if (els.prompt) els.prompt.textContent = '';
    if (els.problem) { els.problem.hidden = true; els.problem.textContent = ''; }
    if (els.choices) els.choices.textContent = '';
    if (els.hint) { els.hint.hidden = true; els.hint.textContent = ''; }
    els.feedback.className = 'feedback';
    els.feedback.textContent = '';

    /* Congratulatory screen: round result + saved score + "again?" */
    const earned = st.earned;
    const total = readPlay().score;
    els.visual.textContent = '';
    const panel = document.createElement('div');
    panel.className = 'round-done';
    panel.innerHTML =
      '<div class="rd-emoji" aria-hidden="true">\uD83C\uDF89</div>' +
      '<h2 class="rd-title">Nice work!</h2>' +
      '<p class="rd-line">You got <strong>' + earned + ' of ' + TOTAL +
      '</strong> right this round.</p>' +
      '<p class="rd-total">Total score: <strong>' + total + '</strong></p>' +
      '<p class="rd-ask">Play again?</p>';
    els.visual.appendChild(panel);
    chime('done');
    setActions([
      mkBtn('Yes \u2014 play again', 'primary', () => { st.idx = 0; load(); }),
      mkBtn('Change practice', '', () => {
        const bar = document.getElementById('setupBar');
        if (bar) bar.scrollIntoView({ block: 'center' });
      })
    ]);
    speak('Nice work!', {});
  }

  /* The instruction line doubles as a tap-to-read button. */
  function setPrompt(text, speakText) {
    if (!els.prompt) return;
    els.prompt.textContent = '';
    if (!text) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tap-read';
    b.title = 'Tap to hear this';
    const ico = document.createElement('span');
    ico.className = 'tr-ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = '\uD83D\uDD0A';
    const t = document.createElement('span');
    t.className = 'tr-text';
    t.textContent = text;
    b.append(ico, t);
    b.addEventListener('click', () => speakInto(t, speakText || text));
    els.prompt.appendChild(b);
  }

  function readPrompt() {
    if (!st.q) return;
    const target = els.prompt && els.prompt.querySelector('.tr-text');
    const text = st.q.speak || (st.q.prompt || '');
    if (target) speakInto(target, text);
    else speak(text, {});
  }

  function buildChoices() {
    const list = (cfg.choices && cfg.choices(st.q)) || st.q.choices || [];
    if (!els.choices) return;
    els.choices.textContent = '';
    for (const ch of list) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice' +
        (cfg.choiceClass ? ' ' + cfg.choiceClass : '') +
        (ch.cls ? ' ' + ch.cls : '');
      if (ch.html) b.innerHTML = ch.html;
      else b.textContent = String(ch.text);
      b._choice = ch;
      b.addEventListener('click', () => {
        if (st.solved || st.busy) return;
        b.classList.add('pending');   // the tap registered — now we listen
        /* Speak the CHOICE FIRST, then judge it. */
        choose(ch.speak || String(ch.text || ''), () => {
          b.classList.remove('pending');
          if (ch.correct) solve(b);
          else { b.classList.add('tried'); miss(); }
        });
      });
      els.choices.appendChild(b);
    }
  }

  function setPromptText(text) { setPrompt(text); }

  function load(note) {
    cancelSpeech();          // a lingering voice must not follow us
    st.gen += 1;             // …nor its pending judge
    if (st.idx >= TOTAL) st.idx = 0;   // finished round -> a fresh one
    st.wrong = 0;
    st.solved = false;
    st.busy = false;
    if (st.idx === 0) st.earned = 0;   // a fresh round
    st.q = cfg.make ? cfg.make() : {};

    if (els.problem) { els.problem.hidden = true; els.problem.textContent = ''; }
    if (els.choices) els.choices.textContent = '';
    const promptText = typeof cfg.prompt === 'function'
      ? cfg.prompt(st.q) : (cfg.prompt || '');
    setPrompt(promptText, cfg.promptSpeak ? cfg.promptSpeak(st.q) : undefined);
    els.feedback.className = 'feedback' + (note ? ' neutral' : '');
    els.feedback.textContent = note || '';
    if (els.hint) { els.hint.hidden = true; els.hint.textContent = ''; }
    els.visual.textContent = '';
    if (cfg.render) cfg.render(st.q, els.visual, api);
    buildChoices();
    idleActions();
    renderProgress(els.progress, st.idx, TOTAL);
    els.label.textContent = 'Question ' + (st.idx + 1) + ' of ' + TOTAL;
  }

  const api = {
    choose: choose,
    correct: solve,
    wrong: miss,
    reveal: reveal,
    hint: showHint,
    skip: skip,
    refresh: load,
    readPrompt: readPrompt,
    setPrompt: setPromptText,
    index: () => st.idx,
    syncScore: syncScore,
    get problem() { return st.q; },
    get busy() { return st.busy; },
    get solved() { return st.solved; }
  };

  load();
  return api;
}

/* Apply theme before first paint; wire header/footer/picker once
   the DOM exists. */
applyTheme(readTheme());
if (!motifsOn()) document.documentElement.classList.add('motifs-off');

function initChrome() {
  const active = (location.pathname.split('/').pop() || 'index.html');
  injectHeader(active);
  injectPicker();
  injectFooter();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChrome);
} else {
  initChrome();
}

/* Our Day's reminder notices: one small same-origin script, loaded only
   when this page is served from the Toolshed hub. Opened from disk the
   tool stays fully offline — no network request is ever made. */
(function loadOurDayNotify() {
  try {
    if (location.protocol === 'file:') return;
    if (location.hostname !== 'swankymcgee.github.io') return;
    if (document.querySelector('script[data-ourday-notify]')) return;
    const s = document.createElement('script');
    s.src = 'https://swankymcgee.github.io/our-day/ourday-notify.js';
    s.dataset.ourdayNotify = '1';
    s.defer = true;
    document.head.appendChild(s);
  } catch (err) { /* never break this tool */ }
})();

/* Another tab changed the shared palette or patterns — follow it. */
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) {
    applyTheme(readTheme());
    syncMotifs();
  }
});
