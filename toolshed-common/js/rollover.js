/* ============================================================
   rollover.js — "Start the new school year", shared by the school page
   (dashboard, school admins) and Classroom settings (a teacher whose
   classrooms aren't in a school).

   ToolshedRollover.mount(el, {
     intro, classrooms: [{ id, name, school_year, students: [{ id, name, last_initial, grade }] }],
     api(method, path, body) → Promise, done() })

   Each student moves one request at a time (their records are re-sealed for
   the new classroom on the server), so the progress bar is honest and the run
   can be stopped and started again: anyone already moved stays moved.
   ============================================================ */
(function () {
'use strict';
function el(tag, attrs, kids) {
  var e = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (k === 'text') e.textContent = attrs[k];
    else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] === true) e.setAttribute(k, '');
    else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]);
  });
  (kids || []).forEach(function (c) { if (c != null) e.append(c); });
  return e;
}
var GRADE_NAME = { '': 'No grade', PK: 'Pre-K', K: 'K', UG: 'Ungraded' };
function gradeName(g) { return GRADE_NAME[g] !== undefined ? GRADE_NAME[g] : 'Grade ' + g; }
function nextGrade(g) { if (g === 'PK') return 'K'; if (g === 'K') return '1'; if (/^\d+$/.test(g) && +g < 12) return String(+g + 1); return g; }
function nextYear(labels) {
  var best = labels.filter(Boolean).sort().pop() || '';
  var m = best.match(/^(\d{4})(\D+)(\d{2}|\d{4})$/);
  if (m) { var a = +m[1] + 1, b = m[3].length === 2 ? String((a + 1) % 100).padStart(2, '0') : String(a + 1); return a + m[2] + b; }
  var y = new Date().getMonth() >= 5 ? new Date().getFullYear() : new Date().getFullYear() - 1;
  return y + '-' + String((y + 1) % 100).padStart(2, '0');
}
function who(s) { return s.name + (s.last_initial ? ' ' + s.last_initial + '.' : ''); }

function mount(root, o) {
  var rooms = o.classrooms;
  var plan = {};                     // student id → destination classroom id, or 'leave'
  rooms.forEach(function (c) { c.students.forEach(function (s) { plan[s.id] = c.id; }); });
  var year = el('input', { type: 'text', id: 'roYear', value: nextYear(rooms.map(function (c) { return c.school_year; })), maxlength: '20', 'aria-label': 'New school year' });
  var up = el('input', { type: 'checkbox', id: 'roUp', checked: true });
  var table = el('div', { class: 'ro-rooms' });
  var review = el('div', { class: 'ro-review', role: 'status' });
  var bar = el('div', { class: 'ro-bar', hidden: true }, [el('span')]);
  var log = el('p', { class: 'ts-hint ro-log', role: 'status' });
  var stopped = false, running = false;
  var start = el('button', { type: 'button', class: 'ts-btn', text: 'Start the new year', onclick: run });
  var stop = el('button', { type: 'button', class: 'ts-btn--quiet', text: 'Stop', hidden: true, onclick: function () { stopped = true; stop.disabled = true; log.textContent = 'Stopping after this student…'; } });

  function options(cur) {
    return rooms.map(function (c) { return [c.id, c.id === cur ? c.name + ' (stays)' : c.name]; }).concat([['leave', 'Leaving']]);
  }
  function select(value, cur, label, onchange) {
    var s = el('select', { 'aria-label': label, onchange: onchange });
    options(cur).forEach(function (op) { var x = el('option', { value: op[0], text: op[1] }); if (op[0] === value) x.selected = true; s.append(x); });
    return s;
  }
  function drawTable() {
    table.replaceChildren();
    rooms.forEach(function (c) {
      var all = select('', c.id, 'Move everyone in ' + c.name + ' to', function (e) {
        if (!e.target.value) return;
        c.students.forEach(function (s) { plan[s.id] = e.target.value; });
        drawTable(); drawReview();
      });
      all.prepend(el('option', { value: '', text: 'Move everyone to…' })); all.value = '';
      var list = el('ul', { class: 'ro-list' });
      c.students.forEach(function (s) {
        var newG = up.checked && plan[s.id] !== 'leave' ? nextGrade(s.grade || '') : (s.grade || '');
        list.append(el('li', { class: 'ro-row' + (plan[s.id] === 'leave' ? ' is-leaving' : plan[s.id] !== c.id ? ' is-moving' : '') }, [
          el('span', { class: 'ro-name', text: who(s) }),
          el('span', { class: 'ro-grade', text: gradeName(s.grade || '') + (newG !== (s.grade || '') ? ' → ' + gradeName(newG) : '') }),
          select(plan[s.id], c.id, who(s) + ': next year', function (e) { plan[s.id] = e.target.value; drawTable(); drawReview(); })
        ]));
      });
      table.append(el('section', { class: 'ro-room' }, [
        el('div', { class: 'ro-room-head' }, [el('h3', { text: c.name + ' · ' + c.students.length + (c.students.length === 1 ? ' student' : ' students') }), all]),
        c.students.length ? list : el('p', { class: 'ts-hint', text: 'No students.' })
      ]));
    });
  }
  function counts() {
    var n = { move: 0, stay: 0, leave: 0 };
    rooms.forEach(function (c) { c.students.forEach(function (s) { var d = plan[s.id]; n[d === 'leave' ? 'leave' : d === c.id ? 'stay' : 'move']++; }); });
    return n;
  }
  function drawReview() {
    var n = counts();
    review.textContent = n.move + ' moving to another classroom · ' + n.stay + ' staying · ' + n.leave + ' leaving' +
      (up.checked ? ' · everyone staying or moving goes up a grade' : '') + '. Every classroom’s label becomes ' + (year.value.trim() || '…') + '.';
  }
  up.addEventListener('change', function () { drawTable(); drawReview(); });
  year.addEventListener('input', drawReview);

  async function run() {
    var label = year.value.trim();
    if (!label) { log.textContent = 'Name the new school year first.'; year.focus(); return; }
    var n = counts();
    if (!confirm('Start ' + label + '? ' + n.move + ' students move, ' + n.leave + ' leave' + (up.checked ? ', and everyone else goes up a grade' : '') +
      '. Records go with each student. Students who leave are hidden and deleted in a year (you can undo that until then).')) return;
    running = true; stopped = false; start.disabled = true; stop.hidden = false; stop.disabled = false; bar.hidden = false;
    var jobs = [];
    rooms.forEach(function (c) { c.students.forEach(function (s) { jobs.push({ s: s, from: c }); }); });
    var done = 0, problems = [];
    for (var i = 0; i < jobs.length && !stopped; i++) {
      var j = jobs[i], dest = plan[j.s.id], g = up.checked ? nextGrade(j.s.grade || '') : null;
      log.textContent = 'Working on ' + who(j.s) + ' (' + (i + 1) + ' of ' + jobs.length + ')…';
      try {
        if (dest === 'leave') await o.api('POST', '/students/' + j.s.id + '/leave');
        else if (dest !== j.from.id) await o.api('POST', '/students/' + j.s.id + '/move', g != null ? { to: dest, grade: g } : { to: dest });
        else if (g != null && g !== (j.s.grade || '')) await o.api('POST', '/students/' + j.s.id + '/move', { to: dest, grade: g });
        j.from.students = j.from.students.filter(function (x) { return x.id !== j.s.id; });     // done: not done twice if run again
        if (dest !== 'leave' && dest !== j.from.id) { var to = rooms.filter(function (c) { return c.id === dest; })[0]; if (to) { j.s.grade = g != null ? g : j.s.grade; to.moved = (to.moved || 0) + 1; } }
      } catch (err) { problems.push(who(j.s) + ': ' + (err.message || err)); }
      done++;
      bar.firstChild.style.width = Math.round(done / jobs.length * 100) + '%';
    }
    if (!stopped) {
      for (var k = 0; k < rooms.length; k++) {
        try { await o.api('POST', '/classrooms/' + rooms[k].id + '/year', { school_year: label }); }
        catch (err) { problems.push(rooms[k].name + ': ' + (err.message || err)); }
      }
    }
    running = false; stop.hidden = true; start.disabled = false;
    log.replaceChildren(el('strong', { text: stopped ? 'Stopped. Students already moved stay moved; press Start again to finish.' : 'The new school year has started.' }));
    if (problems.length) log.append(el('span', { text: ' Couldn’t finish: ' + problems.join('; ') }));
    if (!stopped && !problems.length && o.done) o.done(label);
  }
  window.addEventListener('beforeunload', function (e) { if (running) { e.preventDefault(); e.returnValue = ''; } });

  drawTable(); drawReview();
  root.replaceChildren();
  if (o.intro) root.append(el('p', { class: 'ts-hint', text: o.intro }));
  root.append(
    el('div', { class: 'ro-step' }, [el('h2', { text: '1. Name the new year' }),
      el('label', { class: 'ro-field', for: 'roYear' }, [el('span', { text: 'School year' })]), year,
      el('label', { class: 'ro-check' }, [up, el('span', { text: ' Move everyone up a grade (Pre-K → K, K → 1 … 12 stays 12)' })])]),
    el('div', { class: 'ro-step' }, [el('h2', { text: '2. Where each student goes' }),
      el('p', { class: 'ts-hint', text: 'Everyone stays in their classroom unless you pick another, or Leaving. Their behaviors, records, notes, login code, dashboard, First-Then and stars go with them.' }), table]),
    el('div', { class: 'ro-step' }, [el('h2', { text: '3. Review and start' }), review, el('div', { class: 'ro-actions' }, [start, stop]), bar, log])
  );
}
window.ToolshedRollover = { mount: mount, nextGrade: nextGrade, nextYear: nextYear };
})();
