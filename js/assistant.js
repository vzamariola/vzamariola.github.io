/* ==========================================================
   assistant.js — os assistentes: Tubo (um monitor de tubo) e
   Caramelo (um vira-lata caramelo, original deste site).
   Clique para conversar, arraste para mover, durma quando
   ninguém mexe. Para trocar falas, edite o objeto CHARS.
   ========================================================== */
(function () {
  'use strict';

  var VZ = window.VZ;
  if (!VZ) { return; }
  var reduce = VZ.reduceMotion;

  /* ---------- Desenhos (SVG em linha, traço grosso) ---------- */
  var TUBO_SVG =
    '<svg class="ch ch--tubo" viewBox="-4 -13 72 72" aria-hidden="true" focusable="false">' +
    '<defs><clipPath id="tb-clip"><rect x="11" y="9" width="42" height="29" rx="7"/></clipPath></defs>' +
    '<path class="tb-case" d="M24 46h16l3 6H21z"/><rect class="tb-case" x="13" y="52" width="38" height="6" rx="3"/>' +
    '<rect class="tb-case" x="4" y="2" width="56" height="44" rx="6"/>' +
    '<rect class="tb-bezel" x="9" y="7" width="46" height="33" rx="8"/>' +
    '<rect class="tb-screen" x="11" y="9" width="42" height="29" rx="7"/>' +
    '<g clip-path="url(#tb-clip)"><rect class="scan" x="11" y="5" width="42" height="4"/></g>' +
    '<path class="shine" d="M15.5 16q0-3 3-3h6"/>' +
    '<g class="face">' +
      '<g class="eyes"><ellipse class="eye" cx="24" cy="21" rx="2.3" ry="3"/><ellipse class="eye" cx="40" cy="21" rx="2.3" ry="3"/></g>' +
      '<g class="eyes-closed"><path class="line" d="M21 22q3 2.4 6 0M37 22q3 2.4 6 0"/></g>' +
      '<path class="line m-smile" d="M27 29q5 4 10 0"/><path class="m-open" d="M27 28.5q5 7 10 0z"/><path class="line m-worry" d="M27 32q5-4 10 0"/>' +
    '</g>' +
    '<rect class="tb-slot" x="12" y="41.6" width="14" height="2.4" rx="1"/><circle class="tb-knob" cx="46" cy="42.8" r="1.8"/><circle class="led" cx="52" cy="42.8" r="1.8"/>' +
    '<g class="hat"><path class="hat-dome" d="M20 3C20-9 44-9 44 3Z"/><path class="line" d="M32-6V3"/><rect class="hat-dome" x="15" y="1.5" width="34" height="4.5" rx="2.2"/></g>' +
    '<g class="camera"><rect class="cam-body" x="44" y="36" width="17" height="12" rx="2.4"/><rect class="cam-body" x="48" y="33.5" width="6" height="3.5" rx="1"/><circle class="cam-lens" cx="52.5" cy="42" r="3.8"/><circle class="cam-glint" cx="53.5" cy="41" r=".9"/></g>' +
    '</svg>';

  var CARAMELO_SVG =
    '<svg class="ch ch--caramelo" viewBox="-6 -2 76 68" aria-hidden="true" focusable="false">' +
    '<g class="tail"><path class="fur" d="M43 53c10 2 17-5 15-16-1-3-5-3-5 1 1 6-3 9-10 9z"/></g>' +
    '<path class="fur" d="M17 55c-2-14 4-19 15-19s17 5 15 19c-1 6-8 8-15 8s-14-2-15-8z"/>' +
    '<ellipse class="fur-light" cx="32" cy="52" rx="6.5" ry="8"/>' +
    '<ellipse class="fur" cx="24.5" cy="61" rx="5.5" ry="3.4"/><ellipse class="fur" cx="39.5" cy="61" rx="5.5" ry="3.4"/>' +
    '<ellipse class="fur" cx="32" cy="27" rx="17.5" ry="15.5"/>' +
    '<path class="fur-dark ear-l" d="M18 16C8 14 4 29 11 37c5-1 8-8 9-15z"/><path class="fur-dark ear-r" d="M46 16c10-2 14 13 7 21-5-1-8-8-9-15z"/>' +
    '<ellipse class="fur-light" cx="32" cy="33.5" rx="9.5" ry="6.8"/>' +
    '<ellipse class="cheek" cx="19.5" cy="32" rx="3" ry="1.8"/><ellipse class="cheek" cx="44.5" cy="32" rx="3" ry="1.8"/>' +
    '<g class="eyes"><ellipse class="eye" cx="25" cy="24.5" rx="1.9" ry="2.4"/><ellipse class="eye" cx="39" cy="24.5" rx="1.9" ry="2.4"/></g>' +
    '<g class="eyes-closed"><path class="line" d="M22.8 25q2.2 2 4.4 0M36.8 25q2.2 2 4.4 0"/></g>' +
    '<path class="nose" d="M28.4 29.4q3.6-2.6 7.2 0q-1 3.2-3.6 3.6q-2.6-.4-3.6-3.6z"/>' +
    '<path class="line m-smile" d="M32 33v2.6M32 35.6q-3 3-6 .6M32 35.6q3 3 6 .6"/>' +
    '<path class="m-open" d="M28 35.4q4 7 8 0z"/>' +
    '<path class="line m-worry" d="M32 33v2.4M32 38q-3-2.6-6-.4M32 38q3-2.6 6-.4"/>' +
    '<path class="tongue dog-tongue" d="M29.8 37.4q2.2 7 4.4 0z"/>' +
    '</svg>';

  /* ---------- Falas ---------- */
  var CHARS = {
    tubo: {
      name: 'Tubo', svg: TUBO_SVG, other: 'caramelo',
      label: 'o Tubo',
      greetFirst: 'Sou o Tubo, assistente desta página. Posso indicar uma seção.',
      greetBack: 'Qual seção você quer ver?',
      menu: 'Para onde vamos?',
      summon: 'Pois não.',
      swap: 'Tubo à disposição.',
      bye: 'Certo. Para me chamar de volta, use o botão Assistente na barra de status.',
      wake: ['Voltei.', 'Pronto.'],
      jokes: [
        'Fui feito para 1024×768. O resto é extra.',
        'Tenho 60 Hz de paciência.'
      ],
      pages: {
        inicio: ['As seções estão nas abas, no topo da página.'],
        projetos: ['Queen of Side Quests é o projeto feito sem IA.'],
        trajetoria: ['Os itens estão em ordem cronológica.'],
        curriculo: ['Este é o resumo. A trajetória mostra o mesmo percurso em lista.'],
        ferramentas: ['Cole os valores da planilha. O cálculo roda neste navegador.'],
        zamaz: ['Fotografia autoral, sob o nome zamaz.'],
        contato: ['O LinkedIn é o canal mais rápido.']
      },
      acc: { projetos: 'hat', zamaz: 'camera' }
    },
    caramelo: {
      name: 'Caramelo', svg: CARAMELO_SVG, other: 'tubo',
      label: 'o Caramelo',
      greetFirst: 'Sou o Caramelo, o assistente alternativo. Quer ver os projetos ou o currículo?',
      greetBack: 'Você voltou. O que vamos ver?',
      menu: 'O que você procura?',
      summon: 'Aqui.',
      swap: 'Caramelo à disposição.',
      bye: 'Certo. Para me chamar de volta, use o botão Assistente na barra de status.',
      wake: ['Voltei.', 'Pronto.'],
      jokes: [
        'Sou vira-lata caramelo: compatível com qualquer sistema, desde que tenha petisco.',
        'Cheirei o código: tem cheiro de café e de Python.'
      ],
      pages: {
        inicio: ['As seções estão nas abas, no topo da página.'],
        projetos: ['Um destes projetos o Vini constrói sem IA: Queen of Side Quests.'],
        trajetoria: ['Os itens estão em ordem cronológica.'],
        curriculo: ['Python, SQL e machine learning são o centro do currículo.'],
        ferramentas: ['Cole os valores da planilha. O cálculo roda neste navegador.'],
        zamaz: ['Fotografia autoral, sob o nome zamaz.'],
        contato: ['O LinkedIn é o canal mais rápido.']
      },
      acc: {}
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
  var charKey = CHARS[store('vz-char')] ? store('vz-char') : 'tubo';
  var root, bubble, titleEl, textEl, srEl, optsEl, charBtn, artEl;
  var typer = null, bubbleTimer = null, animTimer = null, finishNow = null;
  var asleep = false, lastActive = Date.now(), moved = false;
  var seen = {};

  function C() { return CHARS[charKey]; }

  function build() {
    root = document.createElement('div');
    root.className = 'assistant';
    root.id = 'assistant';
    root.hidden = true;
    root.setAttribute('data-state', 'idle');
    root.setAttribute('data-face', 'smile');
    root.innerHTML =
      '<div class="as-bubble" hidden>' +
        '<button type="button" class="as-x" aria-label="Fechar o balão">×</button>' +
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
    srEl = $('.sr', root); optsEl = $('.as-opts', root); charBtn = $('.as-char', root); artEl = $('.as-art', root);
    $('.as-x', root).addEventListener('click', hideBubble);
    textEl.addEventListener('click', function () { if (finishNow) { finishNow(); } });
    setChar(charKey);
    initDrag();
  }

  function setChar(key) {
    charKey = key;
    store('vz-char', key);
    root.setAttribute('data-char', key);
    artEl.innerHTML = CHARS[key].svg;
    charBtn.setAttribute('aria-label', 'Assistente: ' + CHARS[key].name + '. Clique para conversar, arraste para mover.');
    applyAccessory(VZ.current());
  }

  function applyAccessory(id) {
    var acc = C().acc[id];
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
    var list = [
      { label: 'Ver os projetos', run: function () { hideBubble(); VZ.go('projetos'); } },
      { label: 'Ver a trajetória', run: function () { hideBubble(); VZ.go('trajetoria'); } },
      { label: 'Ver o currículo', run: function () { hideBubble(); VZ.go('curriculo'); } },
      { label: 'Abrir as ferramentas estatísticas', run: function () { hideBubble(); VZ.go('ferramentas'); } },
      { label: 'Conhecer o zamaz (fotografia)', run: function () { hideBubble(); VZ.go('zamaz'); } },
      { label: 'Falar com o Vini', run: function () { hideBubble(); VZ.go('contato'); } }
    ];
    if (extra) {
      list.push({ label: 'Me conte uma dica', run: tip });
      list.push({ label: 'Animar!', run: cheer });
      list.push({ label: 'Trocar para ' + CHARS[C().other].label, run: swap });
      list.push({ label: 'Dispensar o assistente', run: dismiss });
    } else {
      list.push({ label: 'Só olhar, obrigado', run: hideBubble });
    }
    return list;
  }

  function showMenu() { say(C().menu, { options: navOptions(true) }); }
  function tip() { play('hop', 700); say(pick(C().jokes, 'jokes'), { ttl: 9000 }); }
  function cheer() { hideBubble(); play(Math.random() < .5 ? 'spin' : 'hop', 1000); }

  function swap() {
    hideBubble();
    setChar(C().other);
    play('arrive', 900);
    say(C().swap, { ttl: 6000 });
  }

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

  /* ---------- Eventos do "sistema" ---------- */
  document.addEventListener('vz:route', function (e) {
    if (!root || root.hidden) { return; }
    var id = e.detail.id;
    applyAccessory(id);
    play('hop', 700);
    var tips = C().pages[id];
    if (tips && !seen[charKey + id]) { seen[charKey + id] = true; say(pick(tips, 'page-' + id), { ttl: 9000 }); }
    else if (!optsEl.children.length) { hideBubble(); }
  });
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
        if (window.matchMedia("(max-width: 900px)").matches) { say(greet + " Toque em mim para abrir o menu.", { ttl: 9000 }); }
        else { say(greet, { options: navOptions(false), ttl: 20000 }); }
      }, 900);
    }, reduce ? 200 : 600);
  });
})();
