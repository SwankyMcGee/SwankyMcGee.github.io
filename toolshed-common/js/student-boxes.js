/* ============================================================
   student-boxes.js — the boxes on a student's own dashboard, drawn the
   same way on the student's page (/student/) and in the staff preview
   on the student's page in Classrooms, where teachers and paras arrange it.

   Saved layout (server):  { v: 1, boxes: [{ id, span, height, view? }], hidden: [ids] }
   widgets.js layout:      { order, hidden, spans, heights }
   Box ids: 'work', 'tool:<practice tool id>', 'ourday', 'firstthen'.
   Our Day and First-Then are optional: they start hidden until staff tick them.

   Live boxes (Our Day, First-Then) redraw when the page calls
   update(ctx, live) with { ourday: { blocks, checks }, first_then }.
   ============================================================ */
(function () {
'use strict';
var TOOLS = {
  'morning-work': { name: 'Morning Work', blurb: 'Start the day: date, weather, feelings.', href: '/morning-work/', color: '#b0811e', tint: '#fff1cf' },
  'math-playground': { name: 'Math Playground', blurb: 'Counters, number lines and facts.', href: '/math-playground/', color: '#6a5fb0', tint: '#ece8f8' },
  'word-workshop': { name: 'Word Workshop', blurb: 'Build words and sentences.', href: '/word-workshop/', color: '#b0506e', tint: '#f8e6ec' }
};
var OPTIONAL = ['ourday', 'next', 'firstthen', 'tokens'];
var VIEWS = { ourday: [['chart', 'The day as a line'], ['list', 'The day as a list']] };

/* The drawn picture cards for First-Then (ids match the server's list). */
var S = 'fill="none" stroke="#24323f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
var CARDS = {
  work: ['Work', '<rect x="14" y="10" width="30" height="42" rx="3" fill="#fff" ' + S + '/><path d="M20 22h18M20 30h18M20 38h10" ' + S + '/><path d="M50 14l-14 30-3 9 7-6 14-30z" fill="#f2c94c" ' + S + '/>'],
  break: ['Break', '<path d="M10 40c0-8 5-12 12-12h20c7 0 12 4 12 12v8H10z" fill="#9ccbe8" ' + S + '/><path d="M16 28v-8c0-4 3-6 6-6h20c3 0 6 2 6 6v8" fill="#cfe6f4" ' + S + '/><path d="M14 48v6M50 48v6" ' + S + '/>'],
  snack: ['Snack', '<path d="M32 20c-6-5-20-3-20 12 0 14 10 22 15 22 2 0 3-1 5-1s3 1 5 1c5 0 15-8 15-22 0-15-14-17-20-12z" fill="#ef6f6c" ' + S + '/><path d="M32 20c0-5 2-9 6-11" ' + S + '/><path d="M33 14c4-4 9-4 11-2-3 3-7 4-11 2z" fill="#6fbf73" ' + S + '/>'],
  ipad: ['iPad', '<rect x="14" y="8" width="36" height="48" rx="5" fill="#cfe6f4" ' + S + '/><rect x="19" y="14" width="26" height="32" rx="2" fill="#fff" ' + S + '/><circle cx="32" cy="51" r="1.8" fill="#24323f"/>'],
  music: ['Music', '<path d="M24 46V16l24-6v30" ' + S + '/><ellipse cx="19" cy="46" rx="6" ry="5" fill="#8f7ad6" ' + S + '/><ellipse cx="43" cy="40" rx="6" ry="5" fill="#8f7ad6" ' + S + '/><path d="M24 24l24-6" ' + S + '/>'],
  outside: ['Outside', '<circle cx="18" cy="18" r="7" fill="#f2c94c" ' + S + '/><path d="M44 54V40" ' + S + '/><circle cx="44" cy="30" r="12" fill="#6fbf73" ' + S + '/><path d="M8 54h48" ' + S + '/>'],
  bathroom: ['Bathroom', '<path d="M18 10h12v16H18z" fill="#fff" ' + S + '/><path d="M12 28h36c0 12-8 18-16 18s-20-6-20-18z" fill="#cfe6f4" ' + S + '/><path d="M24 46l-2 9h16l-2-9" fill="#fff" ' + S + '/>'],
  quiet: ['Quiet corner', '<path d="M8 50c2-10 10-14 24-14s22 4 24 14z" fill="#b9d8b5" ' + S + '/><path d="M40 10a10 10 0 1 0 10 14 8 8 0 0 1-10-14z" fill="#f2c94c" ' + S + '/><path d="M16 18h6l-6 7h6" ' + S + '/>'],
  reading: ['Reading', '<path d="M32 18c-6-4-14-5-22-4v34c8-1 16 0 22 4 6-4 14-5 22-4V14c-8-1-16 0-22 4z" fill="#fff" ' + S + '/><path d="M32 18v34" ' + S + '/><path d="M16 24h10M16 31h10M38 24h10M38 31h10" ' + S + '/>'],
  lunch: ['Lunch', '<circle cx="32" cy="32" r="16" fill="#fff" ' + S + '/><circle cx="32" cy="32" r="9" fill="#f6d9a8" ' + S + '/><path d="M8 14v12c0 3 2 4 3 4v22M11 14v10M14 14v12c0 3-2 4-3 4" ' + S + '/><path d="M54 52V14c-4 2-5 8-5 14 0 3 2 4 5 4" ' + S + '/>'],
  math: ['Math', '<rect x="10" y="10" width="20" height="20" rx="3" fill="#f2c94c" ' + S + '/><rect x="34" y="10" width="20" height="20" rx="3" fill="#9ccbe8" ' + S + '/><rect x="10" y="34" width="20" height="20" rx="3" fill="#ef6f6c" ' + S + '/><rect x="34" y="34" width="20" height="20" rx="3" fill="#6fbf73" ' + S + '/><path d="M20 15v10M15 20h10M39 20h10M15 44h10M41 39l6 10M47 39l-6 10" ' + S + '/>'],
  art: ['Art', '<path d="M32 8C18 8 8 18 8 30c0 10 8 16 14 14 4-1 4-6 8-6 5 0 4 8 10 8 10 0 16-8 16-18C56 16 46 8 32 8z" fill="#fff4dc" ' + S + '/><circle cx="22" cy="24" r="4" fill="#ef6f6c"/><circle cx="32" cy="18" r="4" fill="#f2c94c"/><circle cx="43" cy="22" r="4" fill="#6fbf73"/><circle cx="45" cy="34" r="4" fill="#8f7ad6"/>']
};
function cardSvg(id) {
  var c = CARDS[id]; if (!c) return null;
  var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'stu-card-pic');
  s.innerHTML = c[1];
  return s;
}

function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function toMin(t) { var p = String(t || '0:0').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function clock(t) {
  var m = toMin(t), h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
  return ((h + 11) % 12 + 1) + ':' + mm;
}
function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

function defaultLayout(choices) {
  return { v: 1, boxes: choices.filter(function (c) { return OPTIONAL.indexOf(c.id) < 0; })
    .map(function (c) { return { id: c.id, span: c.id === 'work' ? 2 : 1, height: 0 }; }),
    hidden: choices.filter(function (c) { return OPTIONAL.indexOf(c.id) >= 0; }).map(function (c) { return c.id; }) };
}
function toWidgetLayout(l) {
  var order = [], spans = {}, heights = {}, views = {};
  (l.boxes || []).forEach(function (b) { order.push(b.id); spans[b.id] = b.span || 1; if (b.height) heights[b.id] = b.height; if (b.view) views[b.id] = b.view; });
  (l.hidden || []).forEach(function (id) { if (order.indexOf(id) < 0) order.push(id); });
  return { order: order, hidden: (l.hidden || []).slice(), spans: spans, heights: heights, views: views };
}
/* A saved layout (or none) → widgets.js layout for these ids; optional boxes it never mentions stay hidden. */
function prepare(saved, ids, choices) {
  var l = toWidgetLayout(saved && Array.isArray(saved.boxes) ? saved : defaultLayout(choices || ids.map(function (id) { return { id: id }; })));
  OPTIONAL.forEach(function (id) {
    if (ids.indexOf(id) >= 0 && l.order.indexOf(id) < 0) { l.order.push(id); l.hidden.push(id); }
    if (ids.indexOf(id) >= 0 && !l.spans[id]) l.spans[id] = id === 'ourday' ? 2 : 1;
  });
  l.order = l.order.filter(function (id) { return ids.indexOf(id) >= 0; });
  return l;
}
function fromWidgetLayout(wl, views) {
  var hidden = wl.hidden || [];
  return { v: 1, hidden: hidden.slice(), boxes: wl.order.filter(function (id) { return hidden.indexOf(id) < 0; }).map(function (id) {
    var b = { id: id, span: wl.spans[id] || 1, height: wl.heights[id] || 0 };
    if (views && views[id]) b.view = views[id];
    return b;
  }) };
}

/* ---------- Our Day ---------- */
function drawOurday(body, ctx) {
  var live = ctx.live || {}, od = live.ourday || { blocks: [], checks: [] };
  var blocks = (od.blocks || []).slice().sort(function (a, b) { return toMin(a.start) - toMin(b.start); });
  var checks = od.checks || [];
  body.replaceChildren();
  if (!live.ourday) { body.append(el('p', 'stu-box-text', 'Loading the day…')); return; }
  if (!blocks.length) { body.append(el('p', 'stu-box-text', 'No schedule for today.')); return; }
  var t = nowMin(), now = null, next = null;
  blocks.forEach(function (b) {
    if (t >= toMin(b.start) && t < toMin(b.end)) now = b;
    else if (t < toMin(b.start) && !next) next = b;
  });
  var view = (ctx.views && ctx.views.ourday) || 'chart';
  if (view === 'list') {
    var ul = el('ul', 'stu-od-list');
    blocks.forEach(function (b) {
      var done = checks.indexOf(b.id) >= 0;
      var li = el('li', 'stu-od-row' + (done ? ' is-done' : '') + (b === now ? ' is-now' : ''));
      li.dataset.block = b.id;
      li.style.setProperty('--band', b.color || '#457695');
      li.append(el('span', 'stu-od-time', clock(b.start)), el('span', 'stu-od-name', b.subject),
        el('span', 'stu-od-mark', done ? '✓' : (b === now ? 'Now' : '')));
      ul.append(li);
    });
    body.append(ul);
    return;
  }
  var head = el('p', 'stu-od-now');
  head.append(el('span', 'stu-od-kicker', now ? 'Now' : (next ? 'Next' : 'Done for today')),
    el('strong', null, now ? now.subject : (next ? next.subject : 'Great day!')));
  var first = toMin(blocks[0].start), last = toMin(blocks[blocks.length - 1].end), span = Math.max(1, last - first);
  var line = el('div', 'stu-od-line');
  line.setAttribute('role', 'img');
  line.setAttribute('aria-label', blocks.map(function (b) { return b.subject + (checks.indexOf(b.id) >= 0 ? ', done' : ''); }).join('; '));
  blocks.forEach(function (b) {
    var seg = el('span', 'stu-od-seg' + (checks.indexOf(b.id) >= 0 ? ' is-done' : '') + (b === now ? ' is-now' : ''));
    seg.dataset.block = b.id;
    seg.style.left = ((toMin(b.start) - first) / span * 100) + '%';
    seg.style.width = ((toMin(b.end) - toMin(b.start)) / span * 100) + '%';
    seg.style.background = b.color || '#457695';
    seg.title = b.subject;
    line.append(seg);
  });
  if (t >= first && t <= last) {
    var mark = el('span', 'stu-od-tick'); mark.style.left = ((t - first) / span * 100) + '%'; line.append(mark);
  }
  var ends = el('div', 'stu-od-ends');
  ends.append(el('span', null, clock(blocks[0].start)), el('span', null, clock(blocks[blocks.length - 1].end)));
  body.append(head, line, ends);
}

/* ---------- What's next: a calm countdown to the next part of the day ---------- */
function minsWord(n) { return n <= 1 ? '1 minute' : n + ' minutes'; }
function drawNext(body, ctx) {
  var live = ctx.live || {}, od = live.ourday;
  body.replaceChildren();
  if (!od) { body.append(el('p', 'stu-box-text', 'Loading the day…')); return; }
  var blocks = (od.blocks || []).slice().sort(function (a, b) { return toMin(a.start) - toMin(b.start); });
  if (!blocks.length) { body.append(el('p', 'stu-box-text', 'No schedule for today.')); return; }
  var d = new Date(), t = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60, now = null, next = null;
  blocks.forEach(function (b) {
    if (t >= toMin(b.start) && t < toMin(b.end)) now = b;
    else if (t < toMin(b.start) && !next) next = b;
  });
  var wrap = el('div', 'stu-next');
  if (!now && !next) { wrap.append(el('p', 'stu-next-big', 'All done for today')); body.append(wrap); return; }
  if (!now) {
    wrap.append(el('span', 'stu-next-kicker', 'First'), el('p', 'stu-next-big', next.subject), el('p', 'stu-next-when', 'at ' + clock(next.start)));
    body.append(wrap); return;
  }
  var left = Math.max(0, Math.ceil(toMin(now.end) - t)), span = Math.max(1, toMin(now.end) - toMin(now.start));
  var soon = left <= (od.lead || 2);
  wrap.classList.toggle('is-soon', soon);
  wrap.style.setProperty('--band', now.color || '#457695');
  wrap.append(el('span', 'stu-next-kicker', 'Now'), el('p', 'stu-next-now', now.subject));
  var bar = el('div', 'stu-next-bar'); var fill = el('span'); fill.style.width = Math.max(0, Math.min(100, (toMin(now.end) - t) / span * 100)) + '%'; bar.append(fill);
  bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', minsWord(left) + ' left');
  var after = blocks[blocks.indexOf(now) + 1];
  var line = soon ? (after ? 'Almost time for ' + after.subject : 'Almost done for today')
    : (after ? 'Next: ' + after.subject + ' in ' + minsWord(left) : minsWord(left) + ' until the end of the day');
  wrap.append(bar, el('p', 'stu-next-big', line));
  body.append(wrap);
}

/* ---------- My stars (token board) ---------- */
function drawTokens(body, ctx) {
  var live = ctx.live || {}, tk = live.tokens;
  body.replaceChildren();
  if (!('tokens' in live)) { body.append(el('p', 'stu-box-text', 'Loading…')); return; }
  if (!tk) { body.append(el('p', 'stu-box-text', 'No stars yet today.')); return; }
  var wrap = el('div', 'stu-tok' + (tk.earned ? ' is-earned' : ''));
  var row = el('div', 'stu-tok-row');
  row.setAttribute('role', 'img'); row.setAttribute('aria-label', tk.count + ' of ' + tk.goal + ' stars');
  for (var i = 0; i < tk.goal; i++) {
    var c = el('span', 'stu-tok-dot' + (i < tk.count ? ' is-on' : ''));
    if (i < tk.count) c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1L3.2 9.3l6.1-.9z" fill="#f2c94c" stroke="#24323f" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    row.append(c);
  }
  var rw = el('div', 'stu-tok-reward'), name = '';
  if (tk.reward && tk.reward.kind === 'card' && CARDS[tk.reward.ref]) { rw.append(cardSvg(tk.reward.ref)); name = CARDS[tk.reward.ref][0]; }
  else if (tk.reward) name = tk.reward.text || '';
  rw.append(el('strong', null, tk.earned ? 'You earned it: ' + name + '!' : 'Working for: ' + name));
  wrap.append(row, rw);
  body.append(wrap);
}

/* ---------- First-Then ---------- */
function sidePanel(word, side, blocks) {
  var p = el('div', 'stu-ft-side');
  p.append(el('span', 'stu-ft-word', word));
  var pic = el('div', 'stu-ft-pic'), label = '';
  if (side.kind === 'card' && CARDS[side.ref]) { pic.append(cardSvg(side.ref)); label = CARDS[side.ref][0]; }
  else if (side.kind === 'block') {
    var b = (blocks || []).filter(function (x) { return x.id === side.ref; })[0];
    pic.classList.add('is-color'); pic.style.background = (b && b.color) || '#457695';
    label = side.text || (b && b.subject) || '';
  } else { pic.classList.add('is-words'); label = side.text || ''; }
  p.append(pic, el('strong', 'stu-ft-label', label));
  return p;
}
function drawFirstThen(body, ctx) {
  var live = ctx.live || {}, ft = live.first_then;
  body.replaceChildren();
  if (!('first_then' in live)) { body.append(el('p', 'stu-box-text', 'Loading…')); return; }
  if (!ft || !ft.first || !ft.then) { body.append(el('p', 'stu-box-text', 'Nothing set right now.')); return; }
  var blocks = live.ourday && live.ourday.blocks;
  var wrap = el('div', 'stu-ft' + (ft.first_done ? ' is-first-done' : ''));
  var f = sidePanel('First', ft.first, blocks), th = sidePanel('Then', ft.then, blocks);
  f.classList.add('is-first'); th.classList.add('is-then');
  if (ft.first_done) f.append(el('span', 'stu-ft-done', '✓ Done'));
  wrap.append(f, el('span', 'stu-ft-arrow', '→'), th);
  body.append(wrap);
}

/* ids → widgets.js widgets. ctx: { assignments: [], preview: bool, views: {}, live: {} } */
function widgets(ids, ctx) {
  ctx = ctx || {};
  ctx._live = ctx._live || [];
  return ids.map(function (id) {
    if (id === 'work') return { id: id, title: 'My work', color: '#b0811e', span: 2, render: function (body) {
      body.append(el('p', 'stu-box-text', (ctx.assignments && ctx.assignments.length) ? '' : 'Nothing assigned yet. Try some practice!'));
    } };
    if (id === 'ourday') return { id: id, title: 'Our Day', color: '#457695', span: 2, render: function (body) {
      ctx._live.push(function () { drawOurday(body, ctx); }); drawOurday(body, ctx);
    } };
    if (id === 'firstthen') return { id: id, title: 'First, then', color: '#327c77', span: 1, render: function (body) {
      ctx._live.push(function () { drawFirstThen(body, ctx); }); drawFirstThen(body, ctx);
    } };
    if (id === 'next') return { id: id, title: 'What’s next', color: '#2f6f96', span: 1, render: function (body) {
      ctx._live.push(function () { drawNext(body, ctx); }); drawNext(body, ctx);
      var tick = setInterval(function () { if (!body.isConnected) clearInterval(tick); else drawNext(body, ctx); }, 30000);
    } };
    if (id === 'tokens') return { id: id, title: 'My stars', color: '#b0811e', span: 1, render: function (body) {
      ctx._live.push(function () { drawTokens(body, ctx); }); drawTokens(body, ctx);
    } };
    var t = id.indexOf('tool:') === 0 ? TOOLS[id.slice(5)] : null;
    if (t) return { id: id, title: t.name, color: t.color, span: 1, render: function (body) {
      var a = el('a', 'stu-box-tool');
      a.href = ctx.preview ? '#' : t.href;
      if (ctx.preview) a.addEventListener('click', function (e) { e.preventDefault(); });
      a.style.setProperty('--tint', t.tint); a.style.setProperty('--edge', t.color);
      a.append(el('span', null, t.blurb), el('strong', null, 'Open'));
      body.append(a);
    } };
    return { id: id, title: id, span: 1, render: function (body) { body.append(el('p', 'stu-box-text', '')); } };
  });
}
/* New live data (or a new view choice): redraw the live boxes. */
function update(ctx, live) {
  if (live) ctx.live = live;
  (ctx._live || []).forEach(function (f) { try { f(); } catch (e) { /* keep the others */ } });
}

window.ToolshedStudentBoxes = { TOOLS: TOOLS, CARDS: CARDS, OPTIONAL: OPTIONAL, VIEWS: VIEWS, cardSvg: cardSvg, today: today,
  defaultLayout: defaultLayout, toWidgetLayout: toWidgetLayout, prepare: prepare, fromWidgetLayout: fromWidgetLayout, widgets: widgets, update: update };
})();
