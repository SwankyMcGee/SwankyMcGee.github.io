/* ============================================================
   widgets.js — the Toolshed's customizable boxes (every dashboard
   but the student's own; staff arrange students' dashboards).

   ToolshedWidgets.mount(board, {
     page:     'classroom:<id>'   key for this page's layout
     widgets:  [{ id, title, color, span (1–3), render(bodyEl) }]
     toolbar:  element for the Customize / Done buttons (optional)
     editable: true               false = display only (a student's view)
     layout:   { … }              start from this layout (server-saved ones)
     onSave:   fn(layout)         given: an editor with a Save button instead
                                  of saving to this person's account
     saveLabel:'Save'
   }) → { layout(), setLayout(l), editing(on), refresh() }

   Customize: drag a box to move it; ← → move it without dragging; drag
   the dotted outline's right edge, bottom edge or corner to resize
   (width snaps to 3 columns, height to 20 px, at least 160 px; the
   corner takes arrow keys); Hide, then "Add a box back".
   Below 760 px wide the boxes stack and can't be changed, and nothing
   is saved, so a phone never overwrites a layout made on a computer.
   Layouts are saved in localStorage 'toolshed.layout.v1' (one entry per
   page), which the shell syncs to the person's account.
   ============================================================ */
(function () {
'use strict';
var KEY = 'toolshed.layout.v1';
var NARROW = 760;

function readAll() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function writeAll(all) { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} }
function h(tag, attrs, kids) {
  var e = document.createElement(tag);
  for (var k in attrs || {}) {
    if (k === 'text') e.textContent = attrs[k];
    else if (k === 'class') e.className = attrs[k];
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
  }
  (kids || []).forEach(function (c) { if (c) e.append(c); });
  return e;
}
function narrow() { return window.innerWidth < NARROW; }
function clean(layout, ids) {
  var l = layout && typeof layout === 'object' ? layout : {};
  var order = (Array.isArray(l.order) ? l.order : []).filter(function (id) { return ids.indexOf(id) >= 0; });
  ids.forEach(function (id) { if (order.indexOf(id) < 0) order.push(id); });          // new boxes join at the end
  var hidden = (Array.isArray(l.hidden) ? l.hidden : []).filter(function (id) { return ids.indexOf(id) >= 0; });
  var spans = {}, heights = {};
  for (var id in (l.spans || {})) if (ids.indexOf(id) >= 0) spans[id] = Math.max(1, Math.min(3, l.spans[id] | 0));
  for (var id2 in (l.heights || {})) if (ids.indexOf(id2) >= 0 && l.heights[id2] >= 160) heights[id2] = Math.min(1200, l.heights[id2] | 0);
  return { order: order, hidden: hidden, spans: spans, heights: heights };
}

function mount(board, opts) {
  var widgets = opts.widgets || [];
  var byId = {}; widgets.forEach(function (w) { byId[w.id] = w; });
  var ids = widgets.map(function (w) { return w.id; });
  var editable = opts.editable !== false;
  var server = typeof opts.onSave === 'function';
  var layout = clean(opts.layout || (server ? null : readAll()[opts.page]), ids);
  var editing = false, dirty = false, dragging = null, resizing = null;

  board.classList.add('ts-wboard');
  var boxes = {};
  widgets.forEach(function (w) {
    var body = h('div', { class: 'ts-wbody' });
    var title = h('h2', { text: w.title });
    var head = h('div', { class: 'ts-whead' }, [h('span', { class: 'ts-wdot', 'aria-hidden': 'true', style: 'background:' + (w.color || 'var(--ts-action)') }), title]);
    var box = h('section', { class: 'ts-wbox', 'data-id': w.id, 'aria-label': w.title }, [head, body]);
    boxes[w.id] = { el: box, head: head, body: body };
    try { if (w.render) w.render(body); } catch (e) { body.textContent = 'This box couldn’t load.'; }
  });
  var addTile = h('section', { class: 'ts-wadd', 'aria-label': 'Add a box back' });

  /* toolbar */
  var bar = opts.toolbar || null;
  var customizeBtn = h('button', { type: 'button', class: 'ts-btn--quiet ts-wcustom', onclick: function () { setEditing(true); } }, [
    svgGrid(), document.createTextNode(' Customize this page')]);
  var doneRow = h('div', { class: 'ts-wdone', hidden: true }, [
    h('span', { text: 'Drag a box to move it. Drag its dotted edge to resize it.' }),
    h('button', { type: 'button', class: 'ts-wlink', text: 'Start over', onclick: function () { layout = clean({}, ids); changed(); } }),
    h('button', { type: 'button', class: 'ts-btn', text: server ? (opts.saveLabel || 'Save') : 'Done',
      onclick: function () { if (server) { opts.onSave(api.layout()); dirty = false; } else setEditing(false); } })
  ]);
  if (bar && editable) { bar.classList.add('ts-wbar'); bar.append(customizeBtn, doneRow); }

  function svgGrid() {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('width', '20'); s.setAttribute('height', '20'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<rect x="2" y="2" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11" y="2" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2" y="11" width="16" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>';
    return s;
  }

  function save() {
    if (server || !editable || narrow() || !opts.page) return;
    var all = readAll(); all[opts.page] = layout; writeAll(all);
  }
  function changed(keepFocus) { dirty = true; save(); draw(keepFocus); if (opts.onChange) opts.onChange(api.layout()); }

  function move(id, d) {
    var vis = layout.order.filter(function (x) { return layout.hidden.indexOf(x) < 0; });
    var i = vis.indexOf(id), j = i + d;
    if (i < 0 || j < 0 || j >= vis.length) return;
    var a = layout.order.indexOf(id), b = layout.order.indexOf(vis[j]);
    layout.order[a] = vis[j]; layout.order[b] = id;
    changed(true);
  }

  function controls(w) {
    var box = boxes[w.id];
    var old = box.head.querySelector('.ts-wctl'); if (old) old.remove();
    box.el.querySelectorAll('.ts-grip').forEach(function (g) { g.remove(); });
    if (!editing) return;
    box.head.append(h('span', { class: 'ts-wctl' }, [
      h('button', { type: 'button', class: 'ts-wsq', 'aria-label': 'Move ' + w.title + ' earlier', text: '←', onclick: function (e) { var lbl = e.currentTarget.getAttribute('aria-label'); move(w.id, -1); refocus(lbl); } }),
      h('button', { type: 'button', class: 'ts-wsq', 'aria-label': 'Move ' + w.title + ' later', text: '→', onclick: function (e) { var lbl = e.currentTarget.getAttribute('aria-label'); move(w.id, 1); refocus(lbl); } }),
      h('button', { type: 'button', class: 'ts-wpill ts-wpill--hide', text: 'Hide', onclick: function () { layout.hidden.push(w.id); changed(); } })
    ]));
    ['x', 'y', 'xy'].forEach(function (axis) {
      var g = h(axis === 'xy' ? 'button' : 'span', axis === 'xy'
        ? { type: 'button', class: 'ts-grip ts-grip--xy', 'aria-label': 'Resize ' + w.title + ': arrow keys change its width and height' }
        : { class: 'ts-grip ts-grip--' + axis, 'aria-hidden': 'true' });
      g.addEventListener('pointerdown', function (e) { startResize(e, w.id, axis); });
      g.addEventListener('pointermove', moveResize);
      g.addEventListener('pointerup', function () { if (resizing) { resizing = null; changed(); } });
      g.addEventListener('pointercancel', function () { resizing = null; });
      if (axis === 'xy') g.addEventListener('keydown', function (e) { keyResize(e, w.id); });
      box.el.append(g);
    });
  }
  function refocus(label) {
    var b = board.querySelector('button[aria-label="' + label.replace(/"/g, '\\"') + '"]');
    if (b) b.focus();
  }
  function spanOf(id) { return layout.spans[id] || byId[id].span || 1; }
  function startResize(e, id, axis) {
    e.preventDefault(); e.stopPropagation();
    var r = boxes[id].el.getBoundingClientRect();
    var gap = parseFloat(getComputedStyle(board).columnGap) || 20;
    resizing = { id: id, axis: axis, x: e.clientX, y: e.clientY, span: spanOf(id), height: r.height,
      col: (board.getBoundingClientRect().width + gap) / 3 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function moveResize(e) {
    var r = resizing; if (!r) return;
    if (r.axis !== 'y') {
      var s = Math.max(1, Math.min(3, Math.round(r.span + (e.clientX - r.x) / r.col)));
      if (s !== spanOf(r.id)) { layout.spans[r.id] = s; place(r.id); }
    }
    if (r.axis !== 'x') {
      var hgt = Math.max(160, Math.round((r.height + e.clientY - r.y) / 20) * 20);
      if (hgt !== layout.heights[r.id]) { layout.heights[r.id] = hgt; place(r.id); }
    }
  }
  function keyResize(e, id) {
    var k = e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(k) < 0) return;
    e.preventDefault();
    if (k === 'ArrowLeft' || k === 'ArrowRight') layout.spans[id] = Math.max(1, Math.min(3, spanOf(id) + (k === 'ArrowRight' ? 1 : -1)));
    else {
      var base = layout.heights[id] || Math.round(boxes[id].el.getBoundingClientRect().height / 20) * 20;
      layout.heights[id] = Math.max(160, base + (k === 'ArrowDown' ? 40 : -40));
    }
    changed(true);
  }
  function place(id) {
    var el = boxes[id].el;
    el.style.gridColumn = 'span ' + spanOf(id);
    el.style.minHeight = layout.heights[id] ? layout.heights[id] + 'px' : '';
  }

  function draw() {
    var vis = layout.order.filter(function (id) { return layout.hidden.indexOf(id) < 0; });
    board.classList.toggle('ts-wediting', editing);
    vis.forEach(function (id) {
      var b = boxes[id];
      place(id);
      b.el.draggable = editing;
      board.append(b.el);                         // re-appending keeps each box's own content and state
      controls(byId[id]);
    });
    layout.hidden.forEach(function (id) { if (boxes[id].el.parentNode) boxes[id].el.remove(); });
    addTile.replaceChildren();
    if (editing && layout.hidden.length) {
      addTile.append(h('h2', { text: 'Add a box back' }), h('div', { class: 'ts-waddrow' }, layout.hidden.map(function (id) {
        return h('button', { type: 'button', class: 'ts-wpill', text: '+ ' + byId[id].title,
          onclick: function () { layout.hidden = layout.hidden.filter(function (x) { return x !== id; }); changed(); } });
      })));
      board.append(addTile);
    } else if (addTile.parentNode) addTile.remove();
    if (bar && editable) {
      customizeBtn.hidden = editing || narrow() || !!opts.alwaysEditing;
      doneRow.hidden = !editing;
    }
  }

  /* moving by dragging the box */
  board.addEventListener('dragstart', function (e) {
    var box = e.target.closest && e.target.closest('.ts-wbox');
    if (!editing || resizing || !box) { e.preventDefault(); return; }
    dragging = box.dataset.id;
    try { e.dataTransfer.setData('text/plain', dragging); e.dataTransfer.effectAllowed = 'move'; } catch (err) {}
    box.classList.add('ts-wlifted');
  });
  board.addEventListener('dragover', function (e) { if (editing && dragging) e.preventDefault(); });
  board.addEventListener('drop', function (e) {
    var box = e.target.closest && e.target.closest('.ts-wbox');
    e.preventDefault();
    if (!dragging || !box || box.dataset.id === dragging) return;
    var from = dragging; dragging = null;
    layout.order = layout.order.filter(function (x) { return x !== from; });
    layout.order.splice(layout.order.indexOf(box.dataset.id), 0, from);
    changed();
  });
  board.addEventListener('dragend', function () { dragging = null; board.querySelectorAll('.ts-wlifted').forEach(function (b) { b.classList.remove('ts-wlifted'); }); });

  function setEditing(on) {
    if (!editable || (on && narrow())) on = false;
    editing = !!on; draw();
  }
  var lastNarrow = narrow();
  window.addEventListener('resize', function () { var n = narrow(); if (n !== lastNarrow) { lastNarrow = n; if (n) editing = false; draw(); } });

  var api = {
    layout: function () { return JSON.parse(JSON.stringify(layout)); },
    setLayout: function (l) { layout = clean(l, ids); dirty = false; draw(); },
    editing: setEditing,
    refresh: draw,
    isDirty: function () { return dirty; }
  };
  draw();
  if (opts.alwaysEditing) setEditing(true);
  return api;
}

window.ToolshedWidgets = { mount: mount, KEY: KEY };
})();
