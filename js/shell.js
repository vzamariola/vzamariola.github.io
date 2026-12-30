/* ==========================================================
   shell.js — o "sistema operacional": rotas, janela, menus,
   relógio, contador, inicialização. Sem dependências.
   O assistente (assistant.js) conversa com este arquivo via
   window.VZ e eventos no document: vz:route, vz:close-attempt,
   vz:trash, vz:about.
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = function () { return window.matchMedia('(max-width: 900px)').matches; };

  var ROUTES = ['inicio', 'curriculo', 'projetos', 'zamaz', 'contato'];
  var SITE = 'Vini Zamariola';

  var win = $('#win');
  var viewport = $('#viewport');
  var statusEl = $('#status');
  var throbber = $('#throbber');
  var current = null;

  /* ---------- Pronto? (o assistente espera por isso) ---------- */
  var readyQueue = [];
  var isReady = false;
  function whenReady(fn) { if (isReady) { fn(); } else { readyQueue.push(fn); } }
  function setReady() { isReady = true; readyQueue.splice(0).forEach(function (fn) { fn(); }); }

  /* ---------- Rotas (a rota é o #hash: dá para compartilhar o link) ---------- */
  function routeFromHash() {
    var id = location.hash.replace('#', '');
    return ROUTES.indexOf(id) > -1 ? id : 'inicio';
  }

  function show(id, opts) {
    opts = opts || {};
    $$('.page').forEach(function (p) { p.hidden = p.id !== id; });
    var page = $('#' + id);
    var label = page.getAttribute('data-title');
    $$('[href^="#"]', $('#navlist')).forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });
    var title = SITE + ' — ' + label;
    document.title = id === 'inicio' ? SITE + ' — Portfólio e Currículo' : title;
    $('#title-text').textContent = title;
    $('#task-text').textContent = title;
    $('#address').value = location.href.split('#')[0] + (id === 'inicio' ? '' : '#' + id);
    viewport.scrollTop = 0;
    loading();
    var changed = current !== id;
    current = id;
    if (changed || opts.force) {
      document.dispatchEvent(new CustomEvent('vz:route', { detail: { id: id, label: label } }));
    }
  }

  function loading() {
    throbber.classList.add('is-loading');
    statusEl.textContent = 'Abrindo página…';
    clearTimeout(loading.t);
    loading.t = setTimeout(function () {
      throbber.classList.remove('is-loading');
      statusEl.textContent = 'Concluído';
    }, reduceMotion ? 0 : 650);
  }

  function go(id) {
    if (location.hash !== '#' + id) { location.hash = id; } else { show(id, { force: false }); }
  }

  window.addEventListener('hashchange', function () { show(routeFromHash()); restoreWindow(); });

  /* ---------- Janela: minimizar, maximizar, fechar, arrastar ---------- */
  function restoreWindow() { win.classList.remove('is-min'); $('#task-btn').classList.add('is-active'); }

  function toggleMax() { win.classList.toggle('is-max'); }

  function toggleMin() {
    var hidden = win.classList.toggle('is-min');
    $('#task-btn').classList.toggle('is-active', !hidden);
  }

  function initDrag() {
    var bar = $('#titlebar');
    var startX, startY, baseL, baseT, dragging = false;
    bar.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || narrow() || win.classList.contains('is-max')) { return; }
      dragging = true;
      var r = win.getBoundingClientRect();
      var parent = win.offsetParent.getBoundingClientRect();
      baseL = r.left - parent.left; baseT = r.top - parent.top;
      startX = e.clientX; startY = e.clientY;
      win.style.marginLeft = '0'; win.style.left = baseL + 'px'; win.style.top = baseT + 'px';
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', function (e) {
      if (!dragging) { return; }
      var maxT = win.offsetParent.clientHeight - 30;
      win.style.left = (baseL + e.clientX - startX) + 'px';
      win.style.top = Math.max(0, Math.min(maxT, baseT + e.clientY - startY)) + 'px';
    });
    function stop() { dragging = false; }
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);
    bar.addEventListener('dblclick', function (e) { if (!e.target.closest('button') && !narrow()) { toggleMax(); } });
  }

  /* ---------- Menus (menubar e iniciar) ---------- */
  function closePopovers() {
    $$('.popover.is-open').forEach(function (p) { p.classList.remove('is-open'); });
    $$('[data-popover][aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-popover]');
    if (trigger) {
      var pop = document.getElementById(trigger.getAttribute('data-popover'));
      var wasOpen = pop.classList.contains('is-open');
      closePopovers();
      if (!wasOpen) { pop.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); }
      return;
    }
    if (!e.target.closest('.popover') || e.target.closest('.popover a, .popover [data-action]')) { closePopovers(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closePopovers(); } });

  /* ---------- Ações (data-action) ---------- */
  var actions = {
    print: function () { go('curriculo'); setTimeout(function () { window.print(); }, 250); },
    maximize: toggleMax,
    minimize: toggleMin,
    'toggle-window': toggleMin,
    close: function () {
      win.classList.remove('is-shake'); void win.offsetWidth; win.classList.add('is-shake');
      document.dispatchEvent(new CustomEvent('vz:close-attempt'));
    },
    reload: function () { show(current, { force: false }); },
    back: function () { history.back(); },
    forward: function () { history.forward(); },
    home: function () { go('inicio'); },
    trash: function () { document.dispatchEvent(new CustomEvent('vz:trash')); },
    about: function () { document.dispatchEvent(new CustomEvent('vz:about')); },
    summon: function () { if (window.VZ.assistant) { window.VZ.assistant.summon(); } },
    'toggle-assistant': function () { if (window.VZ.assistant) { window.VZ.assistant.toggle(); } },
    shutdown: function () {
      var s = $('#shutdown'); s.hidden = false;
      var wake = function () { s.hidden = true; s.removeEventListener('click', wake); document.removeEventListener('keydown', wake); };
      setTimeout(function () { s.addEventListener('click', wake); document.addEventListener('keydown', wake); }, 50);
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) { return; }
    var fn = actions[el.getAttribute('data-action')];
    if (fn) { fn(el); }
  });

  /* ---------- Barra de status: mostra o destino do link ao passar o mouse ---------- */
  viewport.addEventListener('mouseover', function (e) {
    var a = e.target.closest('a[href]');
    if (a) { statusEl.textContent = a.href; }
  });
  viewport.addEventListener('mouseout', function (e) {
    if (e.target.closest('a[href]')) { statusEl.textContent = 'Concluído'; }
  });

  /* ---------- Relógio ---------- */
  function tick() {
    var d = new Date();
    var c = $('#clock');
    c.textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    c.setAttribute('datetime', d.toISOString());
    c.title = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* ---------- Contador local (honesto: só conta o seu navegador) ---------- */
  function counter() {
    var n = 1;
    try {
      n = parseInt(localStorage.getItem('vz-visits') || '0', 10) || 0;
      if (!sessionStorage.getItem('vz-counted')) { n += 1; localStorage.setItem('vz-visits', String(n)); sessionStorage.setItem('vz-counted', '1'); }
      if (n < 1) { n = 1; }
    } catch (e) {}
    $('#counter').textContent = String(n).padStart(4, '0');
  }

  /* ---------- Inicialização ---------- */
  function boot() {
    var root = document.documentElement;
    if (!root.classList.contains('booting')) { setReady(); return; }
    var done = false;
    function finish() {
      if (done) { return; }
      done = true;
      root.classList.remove('booting');
      try { sessionStorage.setItem('vz-boot', '1'); } catch (e) {}
      setReady();
    }
    $('#boot').addEventListener('click', finish);
    document.addEventListener('keydown', finish, { once: true });
    setTimeout(finish, 1900);
  }

  function init() {
    show(routeFromHash(), { force: false });
    initDrag();
    tick(); setInterval(tick, 15000);
    counter();
    boot();
  }

  window.VZ = {
    go: go,
    whenReady: whenReady,
    reduceMotion: reduceMotion,
    current: function () { return current; },
    routes: ROUTES
  };

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
