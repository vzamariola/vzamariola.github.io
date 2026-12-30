/* ==========================================================
   assistant.js — o assistente Tubo, um monitor de tubo em
   estilo de ícone 3D. Clique para conversar, arraste para mover,
   ele dorme quando ninguém mexe. As falas ficam em TUBO.pt e
   TUBO.en. Para trocar falas, edite essas duas listas.
   ========================================================== */
(function () {
  'use strict';

  var VZ = window.VZ;
  if (!VZ) { return; }
  var reduce = VZ.reduceMotion;
  var lang = function () { return VZ.lang ? VZ.lang() : 'pt'; };

  /* ---------- Desenho (SVG em linha, ícone 3D) ---------- */
  var TUBO_SVG =
    '<svg class="ch ch--tubo" viewBox="-4 -13 72 72" aria-hidden="true" focusable="false">' +
    '<defs>' +
      '<linearGradient id="tb-front" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf8ee"/><stop offset=".55" stop-color="#ded8c6"/><stop offset="1" stop-color="#b3ac96"/></linearGradient>' +
      '<linearGradient id="tb-back" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d2cbb7"/><stop offset="1" stop-color="#857e69"/></linearGradient>' +
      '<linearGradient id="tb-bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262521"/><stop offset="1" stop-color="#5d5b52"/></linearGradient>' +
      '<radialGradient id="tb-glow" cx=".4" cy=".32" r=".85"><stop offset="0" stop-color="#46b784"/><stop offset=".65" stop-color="#14573d"/><stop offset="1" stop-color="#082a1d"/></radialGradient>' +
      '<linearGradient id="tb-glare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="tb-stand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a39c87"/><stop offset=".45" stop-color="#ebe6d6"/><stop offset="1" stop-color="#948d78"/></linearGradient>' +
      '<linearGradient id="tb-hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe685"/><stop offset="1" stop-color="#eba115"/></linearGradient>' +
      '<linearGradient id="tb-cam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7080"/><stop offset="1" stop-color="#2d303b"/></linearGradient>' +
      '<radialGradient id="tb-lens" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d8f0ff"/><stop offset=".6" stop-color="#4a8fcf"/><stop offset="1" stop-color="#1c3f6e"/></radialGradient>' +
      '<clipPath id="tb-clip"><rect x="10" y="9" width="39" height="29" rx="4.5"/></clipPath>' +
    '</defs>' +
    '<path class="edge" fill="url(#tb-stand)" d="M21 45h18l4 8H17z"/><ellipse class="edge" fill="url(#tb-stand)" cx="30" cy="55" rx="19" ry="4.6"/>' +
    '<path class="edge" fill="url(#tb-back)" d="M11 3L17-3H53Q60-3 61 4V33L55 43H11Z"/>' +
    '<rect class="edge" fill="url(#tb-front)" x="3" y="2" width="53" height="44" rx="5"/>' +
    '<path class="hilite" d="M7.5 4.6H51.5"/>' +
    '<rect class="edge" fill="url(#tb-bezel)" x="8" y="7" width="43" height="33" rx="5.5"/>' +
    '<rect class="tb-screen" fill="url(#tb-glow)" x="10" y="9" width="39" height="29" rx="4.5"/>' +
    '<g clip-path="url(#tb-clip)"><rect class="scan" x="10" y="5" width="39" height="4"/></g>' +
    '<path class="glare" fill="url(#tb-glare)" d="M12 14Q12 10.5 15.5 10.5H29Q19 13.5 12 25Z"/>' +
    '<g class="face">' +
      '<g class="eyes"><ellipse class="eye" cx="23" cy="21" rx="2.3" ry="3"/><ellipse class="eye" cx="36" cy="21" rx="2.3" ry="3"/></g>' +
      '<g class="eyes-closed"><path class="line" d="M20.5 22q2.5 2.4 5 0M33.5 22q2.5 2.4 5 0"/></g>' +
      '<path class="line m-smile" d="M25 29q4.5 4 9 0"/><path class="m-open" d="M25 28.5q4.5 7 9 0z"/><path class="line m-worry" d="M25 32q4.5-4 9 0"/>' +
    '</g>' +
    '<rect class="tb-slot" x="9" y="42" width="13" height="2.4" rx="1"/><circle class="tb-knob" cx="41" cy="43.2" r="1.7"/><circle class="led" cx="47" cy="43.2" r="1.7"/>' +
    '<g class="hat"><path class="edge" fill="url(#tb-hat)" d="M16 3C16-9 44-9 44 3Z"/><path class="hat-line" d="M30-6V3"/><rect class="edge" fill="url(#tb-hat)" x="11" y="1.5" width="38" height="4.5" rx="2.2"/></g>' +
    '<g class="camera"><rect class="edge" fill="url(#tb-cam)" x="38" y="35" width="19" height="12" rx="2.6"/><rect class="edge" fill="url(#tb-cam)" x="43" y="32.5" width="7" height="3.5" rx="1"/><circle class="edge" fill="url(#tb-lens)" cx="47.5" cy="41" r="4"/><circle class="cam-glint" cx="48.6" cy="39.8" r=".9"/></g>' +
    '</svg>';

  /* ---------- Falas ---------- */
  var TUBO = {
    name: 'Tubo', svg: TUBO_SVG,
    acc: { projetos: 'hat', zamaz: 'camera' },
    pt: {
      greetFirst: 'Sou o Tubo, assistente desta página. Posso indicar uma seção.',
      greetBack: 'Qual seção você quer ver?',
      menu: 'Para onde vamos?',
      summon: 'Pois não.',
      bye: 'Certo. Para me chamar de volta, use o botão Assistente na barra de status.',
      wake: ['Voltei.', 'Pronto.'],
      jokes: ['Fui feito para 1024×768. O resto é extra.', 'Tenho 60 Hz de paciência.'],
      pages: {
        inicio: ['As seções estão nas abas, no topo da página.'],
        projetos: ['Queen of Side Quests é o projeto feito sem IA.'],
        trajetoria: ['Os itens estão em ordem cronológica.'],
        curriculo: ['Este é o resumo. A trajetória mostra o mesmo percurso em lista.'],
        ferramentas: ['Cole os valores da planilha. O cálculo roda neste navegador.'],
        livros: ['Esta página ainda está em obras.'],
        zamaz: ['Fotografia autoral, sob o nome zamaz.'],
        contato: ['O LinkedIn é o canal mais rápido.']
      }
    },
    en: {
      greetFirst: 'I’m Tubo, this page’s assistant. I can point you to a section.',
      greetBack: 'Which section do you want to see?',
      menu: 'Where to?',
      summon: 'Yes?',
      bye: 'OK. To call me back, use the Assistant button in the status bar.',
      wake: ['I’m back.', 'Ready.'],
      jokes: ['Built for 1024×768. The rest is extra.', 'I have 60 Hz of patience.'],
      pages: {
        inicio: ['The sections are in the tabs at the top of the page.'],
        projetos: ['Queen of Side Quests is the project built without AI.'],
        trajetoria: ['Entries are in chronological order.'],
        curriculo: ['This is the summary. The career page shows the same path as a list.'],
        ferramentas: ['Paste your spreadsheet values. The math runs in this browser.'],
        livros: ['This page is still under construction.'],
        zamaz: ['Personal photography under the name zamaz.'],
        contato: ['LinkedIn is the fastest way to reach him.']
      }
    }
  };

  var UI = {
    pt: {
      projetos: 'Ver os projetos', trajetoria: 'Ver a trajetória', curriculo: 'Ver o currículo', ferramentas: 'Abrir as ferramentas estatísticas',
      livros: 'Ver a página de livros (em obras)', zamaz: 'Conhecer o zamaz (fotografia)', contato: 'Falar com o Vini', tip: 'Me conte uma dica', cheer: 'Animar!',
      dismiss: 'Dispensar o assistente', look: 'Só olhar, obrigado', close: 'Fechar o balão', touch: ' Toque em mim para abrir o menu.',
      aria: 'Assistente: Tubo. Clique para conversar, arraste para mover.'
    },
    en: {
      projetos: 'See the projects', trajetoria: 'See the career', curriculo: 'See the résumé', ferramentas: 'Open the statistics tools',
      livros: 'See the books page (under construction)', zamaz: 'Meet zamaz (photography)', contato: 'Contact Vini', tip: 'Tell me a tip', cheer: 'Cheer!',
      dismiss: 'Dismiss the assistant', look: 'Just looking, thanks', close: 'Close the bubble', touch: ' Tap me to open the menu.',
      aria: 'Assistant: Tubo. Click to chat, drag to move.'
    }
  };

  /* ---------- Utilidades ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function store(k, v) {
    try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  var lastPick = {};
  function pick(arr, key) {
    if (!arr || !arr.length) { return ''; }
    var i = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && lastPick[key] === i) { i = (i + 1) % arr.length; }
    lastPick[key] = i;
    return arr[i];
  }

  /* ---------- Estado e DOM ---------- */
  var root, bubble, titleEl, textEl, srEl, optsEl, charBtn, artEl, closeBtn;
  var typer = null, bubbleTimer = null, animTimer = null, finishNow = null;
  var asleep = false, lastActive = Date.now(), moved = false;
  var seen = {};

  function C() { return TUBO[lang()] || TUBO.pt; }
  function U() { return UI[lang()] || UI.pt; }

  function build() {
    root = document.createElement('div');
    root.className = 'assistant';
    root.id = 'assistant';
    root.hidden = true;
    root.setAttribute('data-state', 'idle');
    root.setAttribute('data-face', 'smile');
    root.innerHTML =
      '<div class="as-bubble" hidden>' +
        '<button type="button" class="as-x">×</button>' +
        '<p class="as-title" hidden></p>' +
        '<p class="as-text" aria-hidden="true"></p>' +
        '<p class="sr" aria-live="polite"></p>' +
        '<ul class="as-opts"></ul>' +
      '</div>' +
      '<button type="button" class="as-char">' +
        '<span class="zzz" aria-hidden="true">z<i>z</i><b>Z</b></span>' +
        '<span class="as-shadow"></span><span class="as-art"></span>' +
      '</button>';
    document.body.appendChild(root);
    bubble = $('.as-bubble', root); titleEl = $('.as-title', root); textEl = $('.as-text', root);
    srEl = $('.sr', root); optsEl = $('.as-opts', root); charBtn = $('.as-char', root); artEl = $('.as-art', root); closeBtn = $('.as-x', root);
    closeBtn.addEventListener('click', hideBubble);
    textEl.addEventListener('click', function () { if (finishNow) { finishNow(); } });
    artEl.innerHTML = TUBO.svg;
    labels();
    applyAccessory(VZ.current());
    initDrag();
  }

  function labels() {
    closeBtn.setAttribute('aria-label', U().close);
    charBtn.setAttribute('aria-label', U().aria);
  }

  function applyAccessory(id) {
    var acc = TUBO.acc[id];
    if (acc) { root.setAttribute('data-acc', acc); } else { root.removeAttribute('data-acc'); }
  }

  function setFace(f) { if (!asleep) { root.setAttribute('data-face', f); } }

  function play(name, ms) {
    root.removeAttribute('data-anim');
    void root.offsetWidth;
    root.setAttribute('data-anim', name);
    clearTimeout(animTimer);
    animTimer = setTimeout(function () { root.removeAttribute('data-anim'); }, ms || 900);
  }

  /* ---------- Balão ---------- */
  function placeBubble() {
    bubble.classList.remove('is-below', 'is-left');
    var r = root.getBoundingClientRect();
    if (r.top < bubble.offsetHeight + 24) { bubble.classList.add('is-below'); }
    if (r.right < 290) { bubble.classList.add('is-left'); }
  }

  function hideBubble() {
    clearTimeout(bubbleTimer); clearInterval(typer); finishNow = null;
    if (bubble) { bubble.hidden = true; }
    setFace('smile');
  }

  function say(text, o) {
    o = o || {};
    if (root.hidden) { return; }
    clearTimeout(bubbleTimer); clearInterval(typer);
    titleEl.textContent = o.title || ''; titleEl.hidden = !o.title;
    srEl.textContent = text;
    optsEl.innerHTML = '';
    bubble.hidden = false;
    textEl.textContent = '';

    function finish() {
      clearInterval(typer); finishNow = null;
      textEl.textContent = text;
      setFace(o.face || 'smile');
      if (o.options) {
        o.options.forEach(function (opt) {
          var li = document.createElement('li');
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = opt.label;
          b.addEventListener('click', function () { opt.run(); });
          li.appendChild(b); optsEl.appendChild(li);
        });
      }
      var ttl = o.ttl === undefined ? (o.options ? 40000 : 8000) : o.ttl;
      if (ttl) { bubbleTimer = setTimeout(hideBubble, ttl); }
      placeBubble();
    }

    placeBubble();
    if (reduce) { finish(); return; }
    finishNow = finish;
    setFace('talk');
    var i = 0;
    typer = setInterval(function () {
      i += 1;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) { finish(); }
    }, 17);
  }

  /* ---------- Opções ---------- */
  function navOptions(extra) {
    var u = U();
    var go = function (id) { return function () { hideBubble(); VZ.go(id); }; };
    var list = [
      { label: u.projetos, run: go('projetos') },
      { label: u.trajetoria, run: go('trajetoria') },
      { label: u.curriculo, run: go('curriculo') },
      { label: u.ferramentas, run: go('ferramentas') },
      { label: u.livros, run: go('livros') },
      { label: u.zamaz, run: go('zamaz') },
      { label: u.contato, run: go('contato') }
    ];
    if (extra) {
      list.push({ label: u.tip, run: tip });
      list.push({ label: u.cheer, run: cheer });
      list.push({ label: u.dismiss, run: dismiss });
    } else {
      list.push({ label: u.look, run: hideBubble });
    }
    return list;
  }

  function showMenu() { say(C().menu, { options: navOptions(true) }); }
  function tip() { play('hop', 700); say(pick(C().jokes, 'jokes'), { ttl: 9000 }); }
  function cheer() { hideBubble(); play(Math.random() < .5 ? 'spin' : 'hop', 1000); }

  /* ---------- Aparecer, sumir, dormir ---------- */
  function summon() {
    store('vz-assistant', 'on');
    root.hidden = false;
    asleep = false; lastActive = Date.now();
    root.setAttribute('data-state', 'idle'); setFace('smile');
    play('arrive', 900);
    setTimeout(function () { say(C().summon, { ttl: 6000 }); }, 700);
  }

  function dismiss() {
    store('vz-assistant', 'off');
    say(C().bye, { ttl: 0 });
    setTimeout(function () { hideBubble(); root.hidden = true; }, reduce ? 300 : 2200);
  }

  function toggle() {
    if (root.hidden) { summon(); } else { store('vz-assistant', 'off'); hideBubble(); root.hidden = true; }
  }

  function sleep() {
    if (asleep || root.hidden) { return; }
    hideBubble();
    asleep = true;
    root.setAttribute('data-state', 'sleep');
    root.setAttribute('data-face', 'sleep');
  }

  function wake() {
    if (!asleep) { return; }
    asleep = false;
    root.setAttribute('data-state', 'idle');
    setFace('smile');
    play('hop', 700);
    say(pick(C().wake, 'wake'), { ttl: 5000 });
  }

  function activity() { lastActive = Date.now(); if (asleep) { wake(); } }

  /* ---------- Arrastar ---------- */
  function clamp() {
    if (!root.style.left) { return; }
    var tb = $('#status-bar').offsetHeight;
    root.style.left = Math.max(0, Math.min(window.innerWidth - root.offsetWidth, parseFloat(root.style.left))) + 'px';
    root.style.top = Math.max(0, Math.min(window.innerHeight - tb - root.offsetHeight, parseFloat(root.style.top))) + 'px';
  }

  function initDrag() {
    var down = false, sx, sy, ox, oy;
    charBtn.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) { return; }
      down = true; moved = false;
      var r = root.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      charBtn.setPointerCapture(e.pointerId);
    });
    charBtn.addEventListener('pointermove', function (e) {
      if (!down) { return; }
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 6) { return; }
      moved = true;
      root.style.right = 'auto'; root.style.bottom = 'auto';
      root.style.left = (ox + dx) + 'px'; root.style.top = (oy + dy) + 'px';
      clamp();
      if (!bubble.hidden) { placeBubble(); }
    });
    function up() { down = false; }
    charBtn.addEventListener('pointerup', up);
    charBtn.addEventListener('pointercancel', up);
    charBtn.addEventListener('click', function () {
      if (moved) { moved = false; return; }
      if (asleep) { wake(); return; }
      if (!bubble.hidden && optsEl.children.length) { hideBubble(); } else { play('hop', 600); showMenu(); }
    });
    window.addEventListener('resize', clamp);
  }

  /* ---------- Eventos do navegador ---------- */
  document.addEventListener('vz:route', function (e) {
    if (!root || root.hidden) { return; }
    var id = e.detail.id;
    applyAccessory(id);
    play('hop', 700);
    var tips = C().pages[id];
    if (tips && !seen[id]) { seen[id] = true; say(pick(tips, 'page-' + id), { ttl: 9000 }); }
    else if (!optsEl.children.length) { hideBubble(); }
  });
  document.addEventListener('vz:lang', function () { if (root) { labels(); hideBubble(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !bubble.hidden) { hideBubble(); } });

  ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, activity, { passive: true, capture: true });
  });

  /* ---------- Início ---------- */
  VZ.whenReady(function () {
    build();
    VZ.assistant = { summon: summon, toggle: toggle, dismiss: dismiss };

    setInterval(function () {
      if (!root.hidden && !asleep && Date.now() - lastActive > 55000) { sleep(); }
    }, 5000);
    setInterval(function () {
      if (!root.hidden && !asleep && bubble.hidden && document.visibilityState === 'visible') {
        play(pick(['hop', 'tilt', 'look'], 'idle'), 1100);
      }
    }, 17000);

    if (store('vz-assistant') === 'off') { return; }
    var first = !store('vz-seen');
    store('vz-seen', '1');
    setTimeout(function () {
      root.hidden = false;
      applyAccessory(VZ.current());
      play('arrive', 900);
      setTimeout(function () {
        var greet = first ? C().greetFirst : C().greetBack;
        if (window.matchMedia('(max-width: 900px)').matches) { say(greet + U().touch, { ttl: 9000 }); }
        else { say(greet, { options: navOptions(false), ttl: 20000 }); }
      }, 900);
    }, reduce ? 200 : 600);
  });
})();
