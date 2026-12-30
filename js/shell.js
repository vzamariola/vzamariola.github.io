/* ==========================================================
   shell.js — o "navegador": rotas por #hash, barra de
   endereço, status e botões. Sem dependências.
   O assistente (assistant.js) usa window.VZ e o evento
   vz:route no document.
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ROUTES = ['inicio', 'projetos', 'trajetoria', 'curriculo', 'ferramentas', 'zamaz', 'contato'];
  var SITE = 'Vini Zamariola';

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

  function show(id) {
    $$('.page').forEach(function (p) { p.hidden = p.id !== id; });
    var label = $('#' + id).getAttribute('data-title');
    $$('[href^="#"]', $('#navlist')).forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });
    var title = SITE + ' · ' + label;
    document.title = id === 'inicio' ? SITE + ' · Portfólio e Currículo' : title;
    $('#title-text').textContent = title;
    $('#address').value = location.href.split('#')[0] + (id === 'inicio' ? '' : '#' + id);
    viewport.scrollTop = 0;
    loading();
    var changed = current !== id;
    current = id;
    if (changed) { document.dispatchEvent(new CustomEvent('vz:route', { detail: { id: id, label: label } })); }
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
    if (location.hash !== '#' + id) { location.hash = id; } else { show(id); }
  }

  window.addEventListener('hashchange', function () { show(routeFromHash()); });

  /* ---------- Ações (data-action) ---------- */
  var actions = {
    back: function () { history.back(); },
    forward: function () { history.forward(); },
    home: function () { go('inicio'); },
    'toggle-assistant': function () { if (window.VZ.assistant) { window.VZ.assistant.toggle(); } }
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

  function init() {
    show(routeFromHash());
    setReady();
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
