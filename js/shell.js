/* ==========================================================
   shell.js — o "navegador": rotas por #hash, idioma (PT/EN),
   barra de endereço, status e botões. Sem dependências.
   O assistente (assistant.js) e as ferramentas (tools.js) usam
   window.VZ e os eventos vz:route e vz:lang no document.
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ROUTES = ['inicio', 'projetos', 'trajetoria', 'curriculo', 'ferramentas', 'livros', 'zamaz', 'contato'];
  var SITE = 'vzamariola';
  var TEXT = {
    pt: { loading: 'Abrindo página…', done: 'Concluído', suffix: 'Portfólio e Currículo' },
    en: { loading: 'Opening page…', done: 'Done', suffix: 'Portfolio and Résumé' }
  };

  var root = document.documentElement;
  var viewport = $('#viewport');
  var statusEl = $('#status');
  var throbber = $('#throbber');
  var current = null;
  var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'pt';

  /* ---------- Pronto? (o assistente espera por isso) ---------- */
  var readyQueue = [];
  var isReady = false;
  function whenReady(fn) { if (isReady) { fn(); } else { readyQueue.push(fn); } }
  function setReady() { isReady = true; readyQueue.splice(0).forEach(function (fn) { fn(); }); }

  /* ---------- Idioma ---------- */
  function applyAttrs() {
    // data-en-<atributo>="..." troca o atributo quando o idioma é inglês.
    $$('*').forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        var m = /^data-en-(.+)$/.exec(a.name);
        if (!m) { return; }
        var ptKey = 'data-pt-' + m[1];
        if (!el.hasAttribute(ptKey)) { el.setAttribute(ptKey, el.getAttribute(m[1]) || ''); }
        el.setAttribute(m[1], lang === 'en' ? a.value : el.getAttribute(ptKey));
      });
    });
    $$('button[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
  }

  function setLang(l, silent) {
    lang = l === 'en' ? 'en' : 'pt';
    root.setAttribute('data-lang', lang);
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    try { localStorage.setItem('vz-lang', lang); } catch (e) {}
    applyAttrs();
    if (current) { show(current); }
    statusEl.textContent = TEXT[lang].done;
    if (!silent) { document.dispatchEvent(new CustomEvent('vz:lang', { detail: { lang: lang } })); }
  }

  /* ---------- Rotas (a rota é o #hash: dá para compartilhar o link) ---------- */
  function routeFromHash() {
    var id = location.hash.replace('#', '');
    return ROUTES.indexOf(id) > -1 ? id : 'inicio';
  }

  function show(id) {
    $$('.page').forEach(function (p) { p.hidden = p.id !== id; });
    var page = $('#' + id);
    var label = page.getAttribute(lang === 'en' ? 'data-title-en' : 'data-title') || page.getAttribute('data-title');
    $$('[href^="#"]', $('#navlist')).forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });
    var title = SITE + ' · ' + label;
    document.title = id === 'inicio' ? SITE + ' · ' + TEXT[lang].suffix : title;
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
    statusEl.textContent = TEXT[lang].loading;
    clearTimeout(loading.t);
    loading.t = setTimeout(function () {
      throbber.classList.remove('is-loading');
      statusEl.textContent = TEXT[lang].done;
    }, reduceMotion ? 0 : 650);
  }

  function go(id) {
    if (location.hash !== '#' + id) { location.hash = id; } else { show(id); }
  }

  window.addEventListener('hashchange', function () { show(routeFromHash()); });

  /* ---------- Ações (data-action) e idioma ---------- */
  var actions = {
    back: function () { history.back(); },
    forward: function () { history.forward(); },
    home: function () { go('inicio'); },
    'toggle-assistant': function () { if (window.VZ.assistant) { window.VZ.assistant.toggle(); } }
  };

  document.addEventListener('click', function (e) {
    var lb = e.target.closest('button[data-lang]');
    if (lb) { setLang(lb.getAttribute('data-lang')); return; }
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
    if (e.target.closest('a[href]')) { statusEl.textContent = TEXT[lang].done; }
  });

  function init() {
    applyAttrs();
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    show(routeFromHash());
    setReady();
  }

  window.VZ = {
    go: go,
    whenReady: whenReady,
    reduceMotion: reduceMotion,
    current: function () { return current; },
    lang: function () { return lang; },
    routes: ROUTES
  };

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
