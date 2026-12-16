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

  /* ---------- Haptics ----------
     Quiete.haptic(kind): selection, light, medium, heavy, success, warning, error. The web only has
     navigator.vibrate: Android browsers vibrate, iOS Safari and desktops stay still. Set
     Quiete.haptics = false to turn them all off (for an in-app setting). Plain controls get theirs
     from one click listener below; a data-q-haptic attribute picks another kind, or "none". */
  var VIBRATE = { selection: 6, light: 10, medium: 18, heavy: 30, success: [12, 60, 20], warning: [20, 80, 20], error: [24, 50, 24, 50, 24] };
  function haptic(kind) {
    if (!kind || !VIBRATE[kind] || (window.Quiete && window.Quiete.haptics === false)) return;
    try { if (navigator.vibrate) navigator.vibrate(VIBRATE[kind]); } catch (e) { /* not allowed here */ }
  }
  // A click, not a pointerdown: a touch that turns into a scroll never clicks, so scrolling stays silent.
  doc.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('[data-q-haptic], .q-btn, .q-chip, .q-switch, .q-check, .q-checkrow__main, .q-iconbtn, .q-topbar__back, .q-card--tap, .q-press');
    if (!n || n.disabled || n.getAttribute('aria-disabled') === 'true') return;
    if (n.hasAttribute('data-q-haptic')) return haptic(n.getAttribute('data-q-haptic'));
    // these play their own haptics, which depend on their state
    if (n.closest('.q-morph, .q-melt, .q-segment, .q-tabbar, .q-themeswitch, [data-q-finish], [data-q-next], [data-q-prev]')) return;
    haptic(n.matches('.q-btn--primary, .q-btn--danger') ? 'medium' : 'light');
  });
  // The Drop: a chip's accent-soft opens from where the finger touched. Without coordinates it starts from the center.
  doc.addEventListener('pointerdown', function (e) {
    var c = e.target.closest && e.target.closest('.q-chip');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--x', (e.clientX - r.left) + 'px');
    c.style.setProperty('--y', (e.clientY - r.top) + 'px');
  });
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
    // q-goo: blur + a steep alpha threshold make the bridge between shapes (about a 1px edge);
    // the crisp shapes are then laid back on top, so their outline never goes soft or grey.
    var html = '<filter id="q-goo" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/>' +
      '<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12" result="g"/>' +
      '<feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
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
    // The loading look is a small Breathe cloud; an old spinner svg is swapped for it.
    var icon = btn.querySelector('.q-morph__icon');
    var cloud = btn.querySelector('.q-morph__breathe');
    if (icon && !cloud) {
      cloud = doc.createElement('span');
      cloud.className = 'q-morph__breathe';
      var old = icon.querySelector('.q-morph__spin');
      if (old) icon.replaceChild(cloud, old); else icon.insertBefore(cloud, icon.firstChild);
    }
    var breath = cloud ? breathe(cloud, { manual: true, count: 150, spin: 4.5 }) : null;
    function set(state, msg, isError) {
      if (breath) {
        if (state === 'loading') breath.start();
        else setTimeout(function () { if (btn.dataset.state !== 'loading') breath.stop(); }, ms('--dur-base', 320));
      }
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
      haptic(btn.classList.contains('q-btn--soft') ? 'light' : 'medium');
      set('loading', opts.loading || '');
      var hold = opts.hold || 1500;
      return Promise.resolve().then(task).then(function () {
        haptic('success');
        set('done', opts.done || '');
      }, function (e) {
        haptic('error');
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
    el.style.setProperty('--q-melt-w', Math.max(140, Math.ceil(w) + 56) + 'px');
    function arm(on) {
      el.classList.toggle('is-armed', on);
      main.setAttribute('aria-label', on ? faces[faces.length - 1].textContent : faces[0].textContent);
      if (on) close.focus({ preventScroll: true });
    }
    main.addEventListener('click', function () {
      if (!el.classList.contains('is-armed')) { haptic('medium'); return arm(true); }
      haptic('warning');
      if (typeof onConfirm === 'function') onConfirm(el);
      el.dispatchEvent(new CustomEvent('q-confirm', { bubbles: true }));
    });
    close.addEventListener('click', function () { haptic('light'); arm(false); main.focus({ preventScroll: true }); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') arm(false); });
    return { arm: arm };
  }

  /* ---------- Fluid pill: segmented control and tab bar ----------
     The pill sets off slowly, speeds up and lands softly; on the way it blurs a little and comes
     back sharp as it lands (the "blur out"), together with the two labels involved. */
  function fluid(el, cls, onChange) {
    var items = Array.prototype.slice.call(el.querySelectorAll('.' + cls + '__' + (cls === 'q-tabbar' ? 'tab' : 'item')));
    if (!items.length) return { select: function () {} };
    var ink = el.querySelector('.' + cls + '__ink');
    if (!ink) {
      ink = doc.createElement('div');
      ink.className = cls + '__ink';
      ink.setAttribute('aria-hidden', 'true');
      items.forEach(function (b) { var s = doc.createElement('span'); s.innerHTML = b.innerHTML; ink.appendChild(s); });
      el.appendChild(ink);
    }
    var pill = el.querySelector('.' + cls + '__pill');
    if (!pill) {
      pill = doc.createElement('span');
      pill.className = cls + '__pill';
      pill.setAttribute('aria-hidden', 'true');
      el.insertBefore(pill, el.firstChild);
    }
    var copies = ink.children;
    function current() { return Math.max(0, items.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; })); }
    function place(b, instant) {
      if (instant) el.classList.add('q-no-anim');
      var pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      el.style.setProperty('--x', (b.offsetLeft - pad) + 'px');
      el.style.setProperty('--w', b.offsetWidth + 'px');
      if (instant) { void el.offsetWidth; el.classList.remove('q-no-anim'); }
    }
    function pulse(node, px, dur) {
      if (!node || !node.animate) return;
      node.animate([{ filter: 'blur(0px)' }, { filter: 'blur(' + px + 'px)', offset: 0.42 }, { filter: 'blur(0px)' }],
        { duration: dur, easing: 'ease-in-out' });
    }
    function select(i) {
      var prev = current();
      items.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
      if (i === prev) return;
      haptic('selection');
      place(items[i]);
      if (!reduced()) {
        var dur = ms('--dur-gentle', 900);
        pulse(pill, 5, dur);
        if (pill.animate) pill.animate([{ scale: '1' }, { scale: '1.05 0.9', offset: 0.42 }, { scale: '1' }], { duration: dur, easing: 'ease-in-out' });
        [prev, i].forEach(function (k) { pulse(items[k], 2.5, dur); pulse(copies[k], 2.5, dur); });
      }
      if (onChange) onChange(i);
      el.dispatchEvent(new CustomEvent('q-change', { bubbles: true, detail: { index: i } }));
    }
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { select(i); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = (i + d + items.length) % items.length;
        select(n); items[n].focus();
      });
      // held: the cell (and its colored copy) sinks to 0.96
      function hold(on) { b.classList.toggle('is-held', on); if (copies[i]) copies[i].classList.toggle('is-held', on); }
      b.addEventListener('pointerdown', function () { hold(true); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { b.addEventListener(t, function () { hold(false); }); });
    });
    var start = current();
    items.forEach(function (b, j) { b.setAttribute('aria-selected', j === start ? 'true' : 'false'); b.tabIndex = j === start ? 0 : -1; });
    place(items[start], true);
    if (window.ResizeObserver) new ResizeObserver(function () { place(items[current()], true); }).observe(el);
    return { select: select };
  }
  function segment(el, onChange) { return fluid(el, 'q-segment', onChange); }
  function tabbar(el, onChange) { return fluid(el, 'q-tabbar', onChange); }

  /* ---------- Sheet: bottom sheet ---------- */
  function sheet(el) {
    var panel = el.querySelector('.q-sheet__panel');
    var scrim = el.querySelector('.q-sheet__scrim');
    var track = el.querySelector('.q-sheet__track');
    var pages = track ? Array.prototype.slice.call(track.children) : [];
    var dots = el.querySelector('.q-sheet__dots');
    var page = 0, lastFocus = null, homeTimer = 0;
    var CLOSE_AT = 100; // px dragged down to close on release
    if (dots && !dots.children.length && pages.length > 1) pages.forEach(function () { dots.appendChild(doc.createElement('i')); });

    // grip above the pages + dots below them
    function chrome() { return (track ? track.offsetTop : 0) + (dots ? dots.offsetHeight : 0); }
    function heightAt(pos) { // pos: page position, may be fractional while swiping
      var i = Math.max(0, Math.min(pages.length - 1, Math.floor(pos))), j = Math.min(pages.length - 1, i + 1), f = pos - i;
      return chrome() + pages[i].offsetHeight * (1 - f) + pages[j].offsetHeight * f;
    }
    function mark(i) {
      if (i === page && dots && dots.querySelector('.is-on')) return;
      // a swipe plays the selection haptic; go() (a button, or the end of a mouse drag) stays quiet here
      if (i !== page && el.classList.contains('is-open') && performance.now() > quietUntil) haptic('selection');
      page = i;
      if (dots) Array.prototype.forEach.call(dots.children, function (d, j) { d.classList.toggle('is-on', j === i); });
      el.dispatchEvent(new CustomEvent('q-page', { bubbles: true, detail: { index: i } }));
    }
    function fit() { if (pages.length) panel.style.height = heightAt(page) + 'px'; }
    var quietUntil = 0;
    function go(i, instant) {
      quietUntil = performance.now() + ms('--dur-slow', 520) + 300;
      if (!pages.length) return;
      i = Math.max(0, Math.min(pages.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: instant || reduced() ? 'auto' : 'smooth' });
      mark(i);
      panel.style.height = heightAt(i) + 'px';
    }
    // The height follows the swipe: it chases the blend of the two pages in view.
    if (track) track.addEventListener('scroll', function () {
      var pos = track.scrollLeft / Math.max(1, track.clientWidth);
      if (el.classList.contains('is-open')) panel.style.height = heightAt(pos) + 'px';
      mark(Math.round(pos));
    }, { passive: true });
    function open() {
      clearTimeout(homeTimer);
      lastFocus = doc.activeElement;
      el.classList.add('is-open');
      go(page, true);
      panel.setAttribute('tabindex', '-1');
      setTimeout(function () { panel.focus({ preventScroll: true }); }, 50);
    }
    function close() {
      el.classList.remove('is-open');
      panel.style.transform = '';
      scrim.style.opacity = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      // back to the first page once the sheet is out of sight
      homeTimer = setTimeout(function () { if (!el.classList.contains('is-open')) go(0, true); }, ms('--dur-slow', 520) + 80);
    }
    scrim.addEventListener('click', function () { haptic('light'); close(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    each(el, '[data-q-close]', function (b) { b.addEventListener('click', close); });
    each(el, '[data-q-next]', function (b) { b.addEventListener('click', function () { haptic('light'); go(page + 1); }); });
    each(el, '[data-q-prev]', function (b) { b.addEventListener('click', function () { haptic('light'); go(page - 1); }); });

    // Drag. The first 10px decide: down/up moves the sheet 1:1, sideways turns the pages.
    // Touch scrolls the pages natively (touch-action: pan-x on the track); a mouse drags them here.
    var sx = 0, sy = 0, axis = null, dy = 0, dx = 0, id = null, startLeft = 0, samples = [];
    panel.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('input, textarea, select, button, a, label')) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; axis = null; dy = dx = 0;
      startLeft = track ? track.scrollLeft : 0; samples = [];
    });
    panel.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      samples.push([performance.now(), dy, dx]);
      if (samples.length > 6) samples.shift();
      if (!axis && Math.hypot(dx, dy) > 10) {
        axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
        if (axis === 'x' && (e.pointerType !== 'mouse' || !track)) { id = null; axis = null; return; }
        try { panel.setPointerCapture(id); } catch (err) { /* synthetic pointer */ }
        el.classList.add('is-dragging');
        if (axis === 'x') track.classList.add('is-grabbed');
      }
      if (axis === 'y') {
        var y = dy > 0 ? dy : -Math.sqrt(-dy) * 2; // 1:1 down, a little give up
        panel.style.transform = 'translateY(' + y + 'px)';
        scrim.style.opacity = String(Math.max(0, 1 - Math.max(0, dy) / Math.max(1, panel.offsetHeight)));
      } else if (axis === 'x') {
        track.scrollLeft = startLeft - dx;
      }
    });
    function velocity(k) { // px per ms over the last few moves
      if (samples.length < 2) return 0;
      var a = samples[0], b = samples[samples.length - 1];
      return (b[k] - a[k]) / Math.max(1, b[0] - a[0]);
    }
    function end(e) {
      if (e.pointerId !== id) return;
      id = null;
      el.classList.remove('is-dragging');
      if (axis === 'y') {
        scrim.style.opacity = '';
        panel.style.transform = '';
        if (dy > CLOSE_AT || velocity(1) > 0.8) { haptic('light'); close(); }
      } else if (axis === 'x') {
        var v = velocity(2), pos = track.scrollLeft / Math.max(1, track.clientWidth);
        var to = v < -0.4 ? Math.ceil(pos) : v > 0.4 ? Math.floor(pos) : Math.round(pos);
        if (to !== page) haptic('selection');
        go(to);
        // snapping comes back once the smooth scroll has landed, so it cannot cut it short
        setTimeout(function () { track.classList.remove('is-grabbed'); }, ms('--dur-slow', 520) + 250);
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

  /* ---------- Finish wave: the moment a big task ends ----------
     Quiete.finish(el).play(fromElement) — the wave starts at fromElement's centre (the button
     that was pressed). [data-q-finish] buttons inside el play it, [data-q-finish-back] closes it.
     Fires "q-finish" on el when the summary appears. */
  function finish(el, opts) {
    opts = opts || {};
    var fx = el.querySelector('.q-finish__fx');
    if (!fx) {
      fx = doc.createElement('div');
      fx.className = 'q-finish__fx';
      fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<div class="q-finish__haze"></div><div class="q-finish__ring"></div><div class="q-finish__aura"></div>';
      el.appendChild(fx);
    }
    var summary = el.querySelector('.q-finish__summary');
    if (summary) Array.prototype.forEach.call(summary.children, function (c, i) { c.style.setProperty('--i', i); });
    var raf = 0, busy = false, lastFocus = null;
    function set(r, band, a) {
      fx.style.setProperty('--r', r.toFixed(1) + 'px');
      fx.style.setProperty('--band', band.toFixed(1) + 'px');
      fx.style.setProperty('--a', a.toFixed(1) + 'deg');
    }
    function showSummary() {
      if (el.classList.contains('is-summary')) return;
      el.classList.add('is-summary');
      el.dispatchEvent(new CustomEvent('q-finish', { bubbles: true }));
      if (summary) {
        var target = summary.querySelector('[autofocus], button');
        setTimeout(function () { if (target) target.focus({ preventScroll: true }); }, ms('--dur-slow', 520));
      }
    }
    function play(from) {
      if (busy) return;
      busy = true;
      lastFocus = doc.activeElement;
      var eb = el.getBoundingClientRect(), ox = eb.width / 2, oy = eb.height / 2;
      if (from && from.getBoundingClientRect) {
        var b = from.getBoundingClientRect();
        ox = b.left - eb.left + b.width / 2; oy = b.top - eb.top + b.height / 2;
      }
      fx.style.setProperty('--ox', ox + 'px');
      fx.style.setProperty('--oy', oy + 'px');
      var far = Math.max(Math.hypot(ox, oy), Math.hypot(eb.width - ox, oy), Math.hypot(ox, eb.height - oy), Math.hypot(eb.width - ox, eb.height - oy));
      el.classList.remove('is-leaving');
      set(0, 20, 0);
      el.classList.add('is-finishing');
      // the one loud moment: the strongest outcome haptic, as the wave sets off
      setTimeout(function () { haptic('success'); }, reduced() ? 0 : ms('--dur-instant', 100));
      if (reduced()) { set(far + 400, 40, 0); return showSummary(); }
      var lead = ms('--dur-instant', 100);           // the aura lights up a beat before
      var dur = opts.duration || ms('--dur-gentle', 900) * 1.9;
      var end = far + 260, t0 = performance.now() + lead;
      cancelAnimationFrame(raf);
      (function tick(now) {
        var p = Math.max(0, Math.min(1, (now - t0) / dur));
        var e = 0.22 * p + 0.78 * p * p;               // sets off at once, then gathers speed
        var r = 16 + (end - 16) * e;
        set(r, 22 + r * 0.14, (now / 14) % 360);
        if (p > 0.62) showSummary();
        if (p < 1) raf = requestAnimationFrame(tick);
      })(performance.now());
    }
    function reset() {
      if (!busy) return;
      el.classList.add('is-leaving');
      setTimeout(function () {
        cancelAnimationFrame(raf);
        el.classList.remove('is-finishing', 'is-summary', 'is-leaving');
        set(0, 20, 0);
        busy = false;
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      }, 380);
    }
    each(el, '[data-q-finish]', function (b) { b.addEventListener('click', function () { play(b); }); });
    each(el, '[data-q-finish-back]', function (b) { b.addEventListener('click', reset); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el.classList.contains('is-summary')) reset(); });
    return { play: play, reset: reset };
  }

  /* ---------- Breathe: particle loader ----------
     Quiete.breathe(el, {count, manual, spin}) draws into a canvas inside el; returns {start, stop,
     destroy}. With manual: true it waits for start() (the loading button does this). Points sit on a
     Fibonacci sphere; each frame they are pushed along their normal by a slow breath plus two
     travelling ripples, turned, put in perspective and drawn in depth layers (far = faint, small). */
  function breathe(el, opts) {
    opts = opts || {};
    var canvas = el.querySelector('canvas');
    if (!canvas) { canvas = doc.createElement('canvas'); el.appendChild(canvas); }
    canvas.setAttribute('aria-hidden', 'true');
    var ctx = canvas.getContext('2d');
    if (!ctx) return { stop: function () {} };
    var LAYERS = 9, W = 1, H = 1, dpr = 1, raf = 0, running = false, onScreen = true, color = '', frames = 0;
    var wanted = !opts.manual, spin = opts.spin || 1; // spin: turning speed, x the calm default
    var px = new Float32Array(0), py = new Float32Array(0), size = new Float32Array(0), layer = new Uint8Array(0);
    var base = [];
    var t0 = performance.now();
    function build(n) {
      base = [];
      var golden = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < n; i++) {
        var y = 1 - (i + 0.5) / n * 2, rr = Math.sqrt(1 - y * y), th = golden * i;
        var h = Math.sin(i * 12.9898) * 43758.5453; h -= Math.floor(h);
        var j = Math.sin(i * 78.233) * 12543.31; j -= Math.floor(j);
        // a little jitter so the points never read as a grid
        var x = Math.cos(th) * rr + (h - 0.5) * 0.03, z = Math.sin(th) * rr + (j - 0.5) * 0.03;
        base.push(x, y + (j - h) * 0.02, z, 0.5 + h * 0.8);
      }
      px = new Float32Array(n); py = new Float32Array(n); size = new Float32Array(n); layer = new Uint8Array(n);
    }
    function resize() {
      // layout size, not the on-screen box: a parent may be scaling it in or out
      var b = el.getBoundingClientRect();
      W = Math.max(1, el.offsetWidth || b.width); H = Math.max(1, el.offsetHeight || b.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var n = opts.count || Math.max(90, Math.min(6000, Math.round(W * H * 0.085)));
      if (n * 4 !== base.length) build(n);
      color = getComputedStyle(el).color;
      draw(performance.now());
    }
    function draw(now) {
      var t = (now - t0) / 1000, n = base.length / 4;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (++frames % 60 === 0) color = getComputedStyle(el).color;
      ctx.fillStyle = color;
      // small clouds (inside a button) get bigger, brighter points so they still read
      var small = Math.min(W, H) < 80, floor = small ? 0.35 : 0.1;
      var R = Math.min(W, H) * 0.33, dot = Math.max(small ? 0.9 : 0.55, R / 120);
      var inhale = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 4.2);   // one breath every 4.2 s
      var swell = 1 + 0.09 * inhale, ripple = 0.06 + 0.09 * inhale, twist = 0.55 * Math.sin(t * 0.45);
      var ay = t * 0.32 * spin, ax = 0.42 + 0.1 * Math.sin(t * 0.27);
      var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      for (var i = 0; i < n; i++) {
        var k = i * 4, x = base[k], y = base[k + 1], z = base[k + 2];
        var d = swell + ripple * Math.sin(2.6 * x + 1.5 * t) * Math.cos(2.2 * y - 1.2 * t) + 0.035 * Math.sin(4.4 * z + 3.1 * y + 2.1 * t);
        x *= d * 1.08; y *= d * 0.9; z *= d;
        // twist: the top and the bottom turn a little against each other
        var tw = twist * y, ct = Math.cos(tw), st = Math.sin(tw), xt = x * ct + z * st;
        z = z * ct - x * st; x = xt;
        var x1 = x * cy + z * sy, z1 = z * cy - x * sy;
        var y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        var f = 3 / (3 - z2);
        px[i] = W / 2 + x1 * R * f; py[i] = H / 2 + y1 * R * f;
        var l = Math.floor((z2 + 1.2) / 2.4 * LAYERS);
        layer[i] = l < 0 ? 0 : l >= LAYERS ? LAYERS - 1 : l;
        size[i] = dot * base[k + 3] * f;
      }
      for (var L = 0; L < LAYERS; L++) {
        ctx.globalAlpha = floor + (0.9 - floor) * L / (LAYERS - 1);
        ctx.beginPath();
        for (var j = 0; j < n; j++) {
          if (layer[j] !== L) continue;
          var s = size[j] * (0.75 + 0.35 * L / (LAYERS - 1));
          ctx.moveTo(px[j] + s, py[j]);
          ctx.arc(px[j], py[j], s, 0, 6.2832);
        }
        ctx.fill();
      }
      // a few motes drifting on a wide orbit
      for (var m = 0; m < 14; m++) {
        var ang = m * 2.39996 + t * 0.12, orb = R * (1.32 + 0.08 * Math.sin(t * 0.3 + m));
        ctx.globalAlpha = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.6 + m * 1.7));
        ctx.beginPath();
        ctx.arc(W / 2 + Math.cos(ang) * orb * 1.06, H / 2 + Math.sin(ang) * orb * 0.86, dot * 0.9, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function loop(now) { draw(now); raf = requestAnimationFrame(loop); }
    function update() {
      var should = wanted && onScreen && !doc.hidden && !reduced();
      if (should && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!should && running) { running = false; cancelAnimationFrame(raf); }
    }
    resize();
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(el);
    var io = window.IntersectionObserver ? new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; update(); }) : null;
    if (io) io.observe(el);
    doc.addEventListener('visibilitychange', update);
    update();
    return {
      start: function () { wanted = true; t0 = performance.now(); resize(); update(); },
      stop: function () { wanted = false; update(); },
      destroy: function () {
        wanted = false; update();
        if (ro) ro.disconnect(); if (io) io.disconnect();
        doc.removeEventListener('visibilitychange', update);
      }
    };
  }

  /* ---------- Theme switch: circular reveal ----------
     Quiete.theme(name, fromElement) sets data-theme on <html>; the new theme grows as a circle
     out of fromElement. Buttons with data-q-theme="name" switch to that theme; a .q-themeswitch
     button cycles through its data-q-themes list (default "recipes gym-yellow"). */
  function theme(name, from) {
    var root = doc.documentElement;
    if (!name || root.getAttribute('data-theme') === name) return Promise.resolve();
    function apply() {
      root.setAttribute('data-theme', name);
      root.dispatchEvent(new CustomEvent('q-theme', { bubbles: true, detail: { theme: name } }));
    }
    if (!doc.startViewTransition || reduced()) { apply(); return Promise.resolve(); }
    var vw = window.innerWidth, vh = window.innerHeight, x = vw / 2, y = vh / 2;
    if (from && from.getBoundingClientRect) {
      var b = from.getBoundingClientRect();
      x = b.left + b.width / 2; y = b.top + b.height / 2;
    }
    var r = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
    root.classList.add('q-theming');
    var vt = doc.startViewTransition(apply);
    vt.ready.then(function () {
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: ms('--dur-gentle', 900) * 0.8, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' });
    }, function () {});
    return vt.finished.then(function () { root.classList.remove('q-theming'); }, function () { root.classList.remove('q-theming'); });
  }
  function themeSwitch(btn) {
    btn.addEventListener('click', function () {
      haptic('medium');
      var list = (btn.getAttribute('data-q-themes') || 'recipes gym-yellow').split(/\s+/);
      var cur = list.indexOf(doc.documentElement.getAttribute('data-theme'));
      theme(list[(cur + 1) % list.length], btn);
    });
  }

  /* ---------- Page: changing page ----------
     Quiete.page(update): runs update() (render the new page) as a view transition, so the old
     page sinks and fades and the new one rises in (the keyframes are in bundle.css; with reduced
     motion only a short fade). Without the View Transitions API the page just changes. Links
     between pages of a multi-page site need nothing: bundle.css opts them in. */
  function page(update) {
    if (!doc.startViewTransition) { update(); return Promise.resolve(); }
    // resolves once the new page is in place; rejects if update() throws
    return doc.startViewTransition(update).updateCallbackDone;
  }

  /* ---------- halo ---------- */
  // A card already complete when mounted shows the settled halo, without the breath.
  function halo(el) {
    if (el.classList.contains('is-on')) el.classList.add('q-halo--settled');
    return {
      set: function (on) {
        el.classList.remove('q-halo--settled');
        el.classList.toggle('is-on', !!on);
      }
    };
  }

  /* ---------- mount ---------- */
  function once(node, key) {
    if (node['_q' + key]) return false;
    node['_q' + key] = true;
    return true;
  }
  /* ---------- Top bar ----------
     Quiete.topbar(el): gives both side columns the width of the wider side block (back circle or
     action), so the title oval stays at the center and never runs under a wide action. */
  function topbar(el) {
    function fit() {
      var w = 44;
      each(el, '.q-topbar__back, .q-topbar__action', function (n) { w = Math.max(w, n.offsetWidth); });
      el.style.setProperty('--side', w + 'px');
    }
    fit();
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(fit);
      each(el, '.q-topbar__back, .q-topbar__action', function (n) { ro.observe(n); });
    }
    return { fit: fit };
  }

  /* ---------- Stepper: [-] value [+] ----------
     The state lives in the element: data-q-value, data-q-min (default 0), data-q-max (none = no
     limit), data-q-increment (default 1), data-q-collapse. Buttons carry data-q-step="-1|1".
     A click on a button (any .q-stepper, also ones added later) moves the value, clamps it, updates
     the disabled buttons and dispatches q-change with detail.value. The haptic comes from the
     click listener above; a button at its limit is disabled, so it stays silent. */
  function stepper(el) {
    var out = el.querySelector('.q-stepper__value');
    function num(a, d) { var v = parseFloat(el.getAttribute(a)); return isNaN(v) ? d : v; }
    function limits() {
      return { min: num('data-q-min', 0), max: el.hasAttribute('data-q-max') ? num('data-q-max', Infinity) : Infinity, inc: num('data-q-increment', 1) || 1 };
    }
    function clamp(v, l) { return Math.round(Math.min(l.max, Math.max(l.min, v)) * 1e6) / 1e6; }
    // data-q-roll: the changed characters roll like a Number (up when the value grows, down when it
    // shrinks), the others stay still. Without it, or with reduced motion, the text just changes.
    var shown = null, last = null;
    function show(text, v) {
      var roll = el.hasAttribute('data-q-roll') && !reduced() && shown !== null && shown !== text;
      if (!el.hasAttribute('data-q-roll')) { out.textContent = text; shown = text; last = v; return; }
      out.classList.add('q-number');
      var dir = last !== null && v < last ? 'down' : 'up', old = shown || '';
      out.textContent = '';
      for (var i = 0; i < text.length; i++) {
        var d = doc.createElement('span');
        d.className = 'q-number__digit';
        d.textContent = text.charAt(i);
        // compare from the right, so 9 -> 10 moves both digits and 10 -> 11 only the last
        if (roll && text.charAt(i) !== old.charAt(old.length - (text.length - i))) d.classList.add('q-number__digit--' + dir);
        out.appendChild(d);
      }
      shown = text; last = v;
    }
    function sync() {
      var l = limits(), v = clamp(num('data-q-value', l.min), l);
      el.setAttribute('data-q-value', String(v));
      if (out) show(String(v), v);
      each(el, 'button[data-q-step]', function (b) {
        b.disabled = parseFloat(b.getAttribute('data-q-step')) < 0 ? v <= l.min : v >= l.max;
      });
      var collapsed = el.hasAttribute('data-q-collapse') && v <= l.min;
      // keep the focus on the + button when the - button disappears under it
      if (collapsed && !el.classList.contains('is-collapsed') && doc.activeElement && el.contains(doc.activeElement)) {
        var plus = el.querySelector('[data-q-step="1"]');
        if (plus) plus.focus();
      }
      el.classList.toggle('is-collapsed', collapsed);
      return v;
    }
    function set(v) {
      var l = limits(), prev = num('data-q-value', l.min), next = clamp(v, l);
      el.setAttribute('data-q-value', String(next));
      sync();
      if (next !== prev) el.dispatchEvent(new CustomEvent('q-change', { bubbles: true, detail: { value: next } }));
      return next;
    }
    sync();
    return { value: function () { return num('data-q-value', limits().min); }, set: set, step: function (dir) { return set(num('data-q-value', limits().min) + dir * limits().inc); } };
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.q-stepper button[data-q-step]');
    if (!b || b.disabled) return;
    stepper(b.closest('.q-stepper')).step(parseFloat(b.getAttribute('data-q-step')) < 0 ? -1 : 1);
  });

  /* ---------- Badge: a count on an icon ----------
     Quiete.badge(el, n) writes the count: hidden at 0, "99+" above 99. Badges that start with
     data-q-count="n" are filled by mount(). */
  function badge(el, n) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    el.textContent = n > 99 ? '99+' : n ? String(n) : '';
    el.hidden = n === 0;
    el.setAttribute('data-q-count', String(n));
    return n;
  }

  function mount(root) {
    each(root, '.q-stepper', function (n) { if (once(n, 'p')) stepper(n); });
    each(root, '.q-badge[data-q-count]', function (n) { badge(n, n.getAttribute('data-q-count')); });
    each(root, '.q-topbar', function (n) { if (once(n, 'o')) topbar(n); });
    each(root, '.q-field', function (n) { if (once(n, 'f')) field(n); });
    each(root, '.q-melt', function (n) { if (once(n, 'm')) melt(n); });
    each(root, '.q-segment', function (n) { if (once(n, 's')) segment(n); });
    each(root, '.q-tabbar', function (n) { if (once(n, 't')) tabbar(n); });
    each(root, '.q-finish', function (n) { if (once(n, 'w')) finish(n); });
    each(root, '.q-breathe', function (n) { if (once(n, 'b')) breathe(n); });
    each(root, '.q-halo', function (n) { if (once(n, 'h')) n._qHalo = halo(n); });
    each(root, '.q-themeswitch', function (n) { if (once(n, 'x')) themeSwitch(n); });
    each(root, '[data-q-theme]', function (n) { if (once(n, 'y')) n.addEventListener('click', function () { theme(n.getAttribute('data-q-theme'), n); }); });
  }

  window.Quiete = {
    mount: mount,
    field: field,
    morph: morph,
    melt: melt,
    segment: segment,
    tabbar: tabbar,
    topbar: topbar,
    stepper: stepper,
    badge: badge,
    sheet: sheet,
    blurStack: blurStack,
    finish: finish,
    breathe: breathe,
    halo: function (el) { return el._qHalo || (el._qHalo = halo(el)); },
    theme: theme,
    page: page,
    haptic: haptic,
    haptics: true,
    reducedMotion: reduced
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { mount(doc); });
  else mount(doc);
})();
