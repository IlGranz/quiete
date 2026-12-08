/* Quiete — web behaviors for the components in bundle.css. No dependencies.
   Load it after bundle.css; everything lives on window.Quiete.
   Quiete.mount(root) wires every component it finds inside root (default: document).
   Each helper can also be called on its own and returns a small controller. */
(function () {
  'use strict';
  var doc = document;

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  // Reads a duration token (e.g. "--dur-slow") in ms, with a fallback.
  function ms(name, fallback) {
    var v = getComputedStyle(doc.documentElement).getPropertyValue(name).trim();
    if (!v) return fallback;
    return parseFloat(v) * (v.indexOf('ms') > -1 ? 1 : 1000);
  }
  function each(root, sel, fn) {
    Array.prototype.forEach.call((root || doc).querySelectorAll(sel), fn);
  }
  // One hidden SVG holds the shared filters (gooey join, vertical motion blur levels).
  var BLUR_LEVELS = 10;
  function filters() {
    if (doc.getElementById('q-filters')) return;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('id', 'q-filters');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    var html = '<filter id="q-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/>' +
      '<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g"/>' +
      '<feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>';
    for (var i = 1; i <= BLUR_LEVELS; i++) {
      html += '<filter id="q-vblur-' + i + '" x="-10%" y="-60%" width="120%" height="220%">' +
        '<feGaussianBlur stdDeviation="0 ' + (i * 1.4).toFixed(1) + '"/></filter>';
    }
    svg.innerHTML = html;
    (doc.body || doc.documentElement).appendChild(svg);
  }

  /* ---------- Field: label rising letter by letter ---------- */
  function field(label) {
    var lab = label.querySelector('.q-field__label');
    var input = label.querySelector('.q-field__input');
    if (!lab || !input || lab.classList.contains('is-split')) return;
    if (lab.previousElementSibling !== input) input.after(lab);
    if (!input.getAttribute('placeholder')) input.setAttribute('placeholder', ' ');
    var text = lab.textContent.trim();
    lab.setAttribute('aria-hidden', 'true');
    if (!input.getAttribute('aria-label')) input.setAttribute('aria-label', text);
    lab.textContent = '';
    Array.prototype.forEach.call(text, function (c, i) {
      var s = doc.createElement('span');
      s.className = 'q-field__chr';
      s.style.setProperty('--i', i);
      s.textContent = c;
      lab.appendChild(s);
    });
    // Letters start one after another: 35ms apart at most, the whole word within dur-letter.
    lab.style.setProperty('--q-step', Math.min(35, ms('--dur-letter', 260) / Math.max(text.length, 1)) + 'ms');
    lab.classList.add('is-split');
  }

  /* ---------- Morph: loading button ----------
     Quiete.morph(button).run(task) — task returns a Promise (or a value); resolved = done,
     rejected = error. opts: {done: 'Saved', error: 'Could not save', hold: 1500}. */
  function morph(btn, opts) {
    opts = opts || {};
    var status = opts.status || (btn.nextElementSibling && btn.nextElementSibling.classList.contains('q-morph-status') ? btn.nextElementSibling : null);
    if (!btn.dataset.state) btn.dataset.state = 'idle';
    function set(state, msg, isError) {
      if (state !== 'idle' && btn.dataset.state === 'idle') {
        btn.style.width = btn.offsetWidth + 'px';
        void btn.offsetWidth;
        btn.style.width = btn.offsetHeight + 'px';
      }
      if (state === 'idle') {
        var from = btn.offsetWidth;
        // measure the resting width on a hidden copy: the real one is still mid-transition
        var ghost = btn.cloneNode(true);
        ghost.removeAttribute('id');
        ghost.dataset.state = 'idle';
        ghost.style.cssText = 'position:absolute;visibility:hidden;transition:none;width:auto';
        btn.parentNode.insertBefore(ghost, btn);
        var to = ghost.offsetWidth;
        ghost.remove();
        btn.style.width = from + 'px';
        void btn.offsetWidth;
        btn.style.width = to + 'px';
        setTimeout(function () { if (btn.dataset.state === 'idle') btn.style.width = ''; }, ms('--dur-slow', 520) + 50);
      }
      btn.dataset.state = state;
      btn.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
      if (status) {
        status.textContent = msg || '';
        status.classList.toggle('is-on', !!msg);
        status.classList.toggle('is-error', !!isError);
      }
    }
    function run(task) {
      if (btn.dataset.state !== 'idle') return Promise.resolve();
      set('loading', opts.loading || '');
      var hold = opts.hold || 1500;
      return Promise.resolve().then(task).then(function () {
        set('done', opts.done || '');
      }, function (e) {
        set('error', (e && e.message) || opts.error || '', true);
      }).then(function () {
        return new Promise(function (r) { setTimeout(r, hold); });
      }).then(function () { set('idle', ''); });
    }
    return { run: run, set: set };
  }

  /* ---------- Melt: delete with confirmation ----------
     Quiete.melt(el, onConfirm). First tap arms it, "Confirm" calls onConfirm and fires a
     "q-confirm" event on el, the X (or Escape) disarms. */
  function melt(el, onConfirm) {
    filters();
    var main = el.querySelector('.q-melt__main');
    var close = el.querySelector('.q-melt__close');
    var faces = main.children;
    var w = 0;
    for (var i = 0; i < faces.length; i++) w = Math.max(w, faces[i].scrollWidth);
    el.style.setProperty('--q-melt-w', Math.max(120, Math.ceil(w) + 48) + 'px');
    function arm(on) {
      el.classList.toggle('is-armed', on);
      main.setAttribute('aria-label', on ? faces[faces.length - 1].textContent : faces[0].textContent);
      if (on) close.focus({ preventScroll: true });
    }
    main.addEventListener('click', function () {
      if (!el.classList.contains('is-armed')) return arm(true);
      if (typeof onConfirm === 'function') onConfirm(el);
      el.dispatchEvent(new CustomEvent('q-confirm', { bubbles: true }));
    });
    close.addEventListener('click', function () { arm(false); main.focus({ preventScroll: true }); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') arm(false); });
    return { arm: arm };
  }

  /* ---------- Segment: fluid segmented control ---------- */
  function segment(el, onChange) {
    var items = Array.prototype.slice.call(el.querySelectorAll('.q-segment__item'));
    var ink = el.querySelector('.q-segment__ink');
    if (!ink) {
      ink = doc.createElement('div');
      ink.className = 'q-segment__ink';
      ink.setAttribute('aria-hidden', 'true');
      items.forEach(function (b) { var s = doc.createElement('span'); s.textContent = b.textContent.trim(); ink.appendChild(s); });
      el.appendChild(ink);
    }
    if (!el.querySelector('.q-segment__pill')) {
      var p = doc.createElement('span');
      p.className = 'q-segment__pill';
      p.setAttribute('aria-hidden', 'true');
      el.insertBefore(p, el.firstChild);
    }
    function place(b, instant) {
      if (instant) el.classList.add('q-no-anim');
      el.style.setProperty('--x', (b.offsetLeft - 4) + 'px');
      el.style.setProperty('--w', b.offsetWidth + 'px');
      if (instant) { void el.offsetWidth; el.classList.remove('q-no-anim'); }
    }
    function select(i) {
      items.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
      place(items[i]);
      if (onChange) onChange(i);
    }
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { select(i); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = (i + d + items.length) % items.length;
        select(n); items[n].focus();
      });
    });
    var start = Math.max(0, items.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; }));
    items.forEach(function (b, j) { b.setAttribute('aria-selected', j === start ? 'true' : 'false'); b.tabIndex = j === start ? 0 : -1; });
    place(items[start], true);
    if (window.ResizeObserver) new ResizeObserver(function () {
      var cur = items.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
      place(items[Math.max(0, cur)], true);
    }).observe(el);
    return { select: select };
  }

  /* ---------- Sheet: bottom sheet ---------- */
  function sheet(el) {
    var panel = el.querySelector('.q-sheet__panel');
    var scrim = el.querySelector('.q-sheet__scrim');
    var track = el.querySelector('.q-sheet__track');
    var pages = track ? Array.prototype.slice.call(track.children) : [];
    var dots = el.querySelector('.q-sheet__dots');
    var page = 0, lastFocus = null;
    if (dots && !dots.children.length && pages.length > 1) pages.forEach(function () { dots.appendChild(doc.createElement('i')); });

    // grip above the pages + dots below them
    function chrome() { return (track ? track.offsetTop : 0) + (dots ? dots.offsetHeight : 0); }
    function fit() {
      if (!pages.length) return;
      panel.style.height = (chrome() + pages[page].offsetHeight) + 'px';
    }
    function go(i) {
      if (!pages.length) return;
      page = Math.max(0, Math.min(pages.length - 1, i));
      var from = panel.offsetHeight, extra = chrome();
      track.style.transform = 'translateX(' + (-100 * page) + '%)';
      panel.style.height = from + 'px';
      void panel.offsetHeight;
      panel.style.height = (extra + pages[page].offsetHeight) + 'px';
      if (dots) Array.prototype.forEach.call(dots.children, function (d, j) { d.classList.toggle('is-on', j === page); });
      pages.forEach(function (p, j) { p.inert = j !== page; });
    }
    function open() {
      lastFocus = doc.activeElement;
      panel.style.height = '';
      el.classList.add('is-open');
      go(0);
      panel.setAttribute('tabindex', '-1');
      setTimeout(function () { panel.focus({ preventScroll: true }); }, 50);
    }
    function close() {
      el.classList.remove('is-open');
      panel.style.transform = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    scrim.addEventListener('click', close);
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    each(el, '[data-q-close]', function (b) { b.addEventListener('click', close); });
    each(el, '[data-q-next]', function (b) { b.addEventListener('click', function () { go(page + 1); }); });
    each(el, '[data-q-prev]', function (b) { b.addEventListener('click', function () { go(page - 1); }); });

    // Drag: vertical moves the sheet, horizontal turns the page.
    var sx = 0, sy = 0, axis = null, t0 = 0, dy = 0, dx = 0, id = null;
    panel.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('input, textarea, select, button, a')) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; axis = null; dy = dx = 0; t0 = performance.now();
    });
    panel.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      if (!axis && Math.abs(dx) + Math.abs(dy) > 8) {
        axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
        panel.setPointerCapture(id);
        el.classList.add('is-dragging');
      }
      if (axis === 'y') {
        var y = dy > 0 ? dy : dy / 4; // a little give when pulled up
        panel.style.transform = 'translateY(' + y + 'px)';
        scrim.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / panel.offsetHeight));
      } else if (axis === 'x' && track) {
        var edge = (page === 0 && dx > 0) || (page === pages.length - 1 && dx < 0);
        track.style.transition = 'none';
        track.style.transform = 'translateX(calc(' + (-100 * page) + '% + ' + (edge ? dx / 3 : dx) + 'px))';
      }
    });
    function end(e) {
      if (e.pointerId !== id) return;
      id = null;
      el.classList.remove('is-dragging');
      scrim.style.opacity = '';
      var v = dy / Math.max(1, performance.now() - t0);
      if (axis === 'y') {
        panel.style.transform = '';
        if (dy > panel.offsetHeight * 0.3 || v > 0.6) close();
      } else if (axis === 'x' && track) {
        track.style.transition = '';
        if (dx < -50) go(page + 1); else if (dx > 50) go(page - 1); else go(page);
      }
      axis = null;
    }
    panel.addEventListener('pointerup', end);
    panel.addEventListener('pointercancel', end);
    return { open: open, close: close, go: go, fit: fit };
  }

  /* ---------- Blur stack: motion-blurred list ----------
     Quiete.blurStack(el, {make: function () { return node; }, max: 3}).add() */
  function blurStack(el, opts) {
    opts = opts || {};
    filters();
    var max = opts.max || parseInt(getComputedStyle(el).getPropertyValue('--q-rows'), 10) || 3;
    var add = el.querySelector('.q-blurstack__add');
    var items = [];
    function rowH() { return parseFloat(getComputedStyle(el).getPropertyValue('--q-row')) || 76; }
    // Moves a card with the Web Animations API and blurs it along its speed, frame by frame.
    function fly(node, frames, dur, easing) {
      var a = node.animate(frames, { duration: dur, easing: easing, fill: 'forwards' });
      if (reduced()) return a;
      var lastY = null, lastT = 0;
      (function tick(t) {
        var y = node.getBoundingClientRect().top;
        if (lastY !== null) {
          var v = Math.abs(y - lastY) / Math.max(1, t - lastT); // px per ms
          var lvl = Math.min(BLUR_LEVELS, Math.round(v * 6));
          node.style.filter = lvl > 0 ? 'url(#q-vblur-' + lvl + ')' : '';
        }
        lastY = y; lastT = t;
        if (a.playState === 'running' || a.playState === 'pending') requestAnimationFrame(tick);
        else node.style.filter = '';
      })(performance.now());
      return a;
    }
    function push() {
      var node = opts.make ? opts.make(items.length) : doc.createElement('div');
      node.classList.add('q-blurstack__item');
      el.insertBefore(node, add);
      var h = rowH();
      var slot = Math.min(items.length, max - 1);
      var ab = add.getBoundingClientRect(), eb = el.getBoundingClientRect();
      var startY = ab.top - eb.top + ab.height / 2 - (h - 12) / 2;
      var startX = (ab.left + ab.width / 2) - (eb.left + eb.width / 2);
      var slow = reduced() ? 1 : 1;
      if (items.length >= max) {
        var old = items.shift();
        fly(old, [{ transform: 'translateY(0px)', opacity: 1 }, { transform: 'translateY(' + (-h * 0.8) + 'px) scale(0.94)', opacity: 0 }], ms('--dur-slow', 520) * slow, 'cubic-bezier(0.55, 0, 0.75, 0.2)')
          .finished.then(function () { old.remove(); });
        items.forEach(function (n, i) {
          fly(n, [{ transform: 'translateY(' + ((i + 1) * h) + 'px)' }, { transform: 'translateY(' + (i * h) + 'px)' }], ms('--dur-slow', 520), 'cubic-bezier(0.34, 1.4, 0.64, 1)');
        });
      }
      items.push(node);
      return fly(node, [
        { transform: 'translate(' + startX + 'px,' + startY + 'px) scale(0.2)', opacity: 0, borderRadius: '999px' },
        { transform: 'translate(' + (startX * 0.4) + 'px,' + (startY * 0.7 + slot * h * 0.3) + 'px) scale(0.7)', opacity: 1, offset: 0.35 },
        { transform: 'translate(0px,' + (slot * h) + 'px) scale(1)', opacity: 1, borderRadius: '24px' }
      ], ms('--dur-gentle', 900) * 0.8, 'cubic-bezier(0.22, 1, 0.36, 1)');
    }
    if (add) add.addEventListener('click', function () { push(); });
    return { add: push };
  }

  /* ---------- Glass wave: sweep into haze ---------- */
  function glassWave(el) {
    var tiles = el.querySelectorAll('.q-glass__tile');
    if (!el.querySelector('.q-glass__wave')) {
      var w = doc.createElement('div');
      w.className = 'q-glass__wave';
      w.setAttribute('aria-hidden', 'true');
      el.appendChild(w);
    }
    function delays() {
      var eb = el.getBoundingClientRect(), dur = ms('--dur-gentle', 900) * 1.4;
      Array.prototype.forEach.call(tiles, function (t) {
        var b = t.getBoundingClientRect();
        // when the slanted edge of the wave reaches the tile's centre
        var x = (b.left - eb.left + b.width / 2 + (b.top - eb.top) * 0.18) / (eb.width * 1.2);
        t.style.setProperty('--d', Math.round(Math.max(0, x) * dur * 0.75) + 'ms');
      });
    }
    function sweep() {
      el.classList.remove('is-resetting');
      delays();
      void el.offsetWidth;
      el.classList.add('is-swept');
    }
    function reset() {
      el.classList.add('is-resetting');
      setTimeout(function () { el.classList.remove('is-swept', 'is-resetting'); }, ms('--dur-slow', 520));
    }
    each(el, '[data-q-sweep]', function (b) { b.addEventListener('click', sweep); });
    each(el, '[data-q-reset]', function (b) { b.addEventListener('click', reset); });
    return { sweep: sweep, reset: reset };
  }

  /* ---------- mount ---------- */
  function once(node, key) {
    if (node['_q' + key]) return false;
    node['_q' + key] = true;
    return true;
  }
  function mount(root) {
    each(root, '.q-field', function (n) { if (once(n, 'f')) field(n); });
    each(root, '.q-melt', function (n) { if (once(n, 'm')) melt(n); });
    each(root, '.q-segment', function (n) { if (once(n, 's')) segment(n); });
    each(root, '.q-glass', function (n) { if (once(n, 'g')) glassWave(n); });
  }

  window.Quiete = {
    mount: mount,
    field: field,
    morph: morph,
    melt: melt,
    segment: segment,
    sheet: sheet,
    blurStack: blurStack,
    glassWave: glassWave,
    reducedMotion: reduced
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { mount(doc); });
  else mount(doc);
})();
