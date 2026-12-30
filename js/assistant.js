/* ==========================================================
   assistant.js — os assistentes: Béquer (um frasco de laboratório) e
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
  var BEQUER_SVG =
    '<svg class="ch ch--bequer" viewBox="-4 -12 72 72" aria-hidden="true" focusable="false">' +
    '<defs><clipPath id="bq-clip"><path d="M25 8V25L9 52Q6 59 14 59H50Q58 59 55 52L39 25V8Z"/></clipPath></defs>' +
    '<path class="glass" d="M25 8V25L9 52Q6 59 14 59H50Q58 59 55 52L39 25V8Z"/>' +
    '<g clip-path="url(#bq-clip)"><g class="liquid"><path class="liquid-fill" d="M-32 40q8-5 16 0t16 0t16 0t16 0t16 0t16 0t16 0V64H-32Z"/></g></g>' +
    '<path class="glass-line" d="M25 8V25L9 52Q6 59 14 59H50Q58 59 55 52L39 25V8Z"/>' +
    '<rect class="glass" x="22" y="4" width="20" height="6" rx="2.5"/>' +
    '<path class="shine" d="M28.5 12V22"/>' +
    '<circle class="bub b1" cx="31" cy="36" r="2.2"/><circle class="bub b2" cx="35" cy="36" r="1.6"/><circle class="bub b3" cx="32" cy="36" r="1.2"/>' +
    '<ellipse class="cheek" cx="19.5" cy="51" rx="3" ry="1.8"/><ellipse class="cheek" cx="44.5" cy="51" rx="3" ry="1.8"/>' +
    '<g class="eyes"><ellipse class="eye" cx="26" cy="47" rx="1.9" ry="2.4"/><ellipse class="eye" cx="38" cy="47" rx="1.9" ry="2.4"/></g>' +
    '<g class="eyes-closed"><path class="line" d="M23.8 47.5q2.2 2 4.4 0M35.8 47.5q2.2 2 4.4 0"/></g>' +
    '<path class="line m-smile" d="M29 51.5q3 3 6 0"/><path class="m-open" d="M29 51.2q3 6 6 0z"/><path class="line m-worry" d="M29 54q3-3 6 0"/>' +
    '<g class="hat"><path class="hat-dome" d="M22 5C22-8 42-8 42 5Z"/><path class="line" d="M32-4.5V5"/><rect class="hat-dome" x="17" y="3.5" width="30" height="4.5" rx="2.2"/></g>' +
    '<g class="camera"><rect class="cam-body" x="42" y="44" width="16" height="11" rx="2.4"/><rect class="cam-body" x="46" y="41.5" width="6" height="3.5" rx="1"/><circle class="cam-lens" cx="50" cy="49.5" r="3.6"/><circle class="cam-glint" cx="51" cy="48.5" r=".9"/></g>' +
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
    bequer: {
      name: 'Béquer', svg: BEQUER_SVG, other: 'caramelo',
      label: 'o Béquer',
      greetFirst: 'Olá! Eu sou o Béquer, o assistente desta página. Posso te guiar pelo portfólio do Vini?',
      greetBack: 'Oi de novo! O que vamos ver hoje?',
      menu: 'O que você gostaria de fazer?',
      summon: 'Chamou? Eu já estava borbulhando de curiosidade.',
      swap: 'Agora sou eu, o Béquer. Cuidado: frágil, mas simpático.',
      bye: 'Tudo bem! Me chame no iniciar quando precisar.',
      trash: ['A lixeira está vazia. Descarte feito com responsabilidade.', 'Vazia! Aqui o lixo é reciclado.'],
      close: ['Fechar a internet? Isso não está no protocolo.', 'Essa janela não fecha. Já testei em laboratório.', 'Se fechar, eu fico sozinho no frasco.'],
      wake: ['Hm? Eu estava decantando.', 'Voltou! Eu estava sonhando com uma reação perfeita.', 'Opa! Cochilei. Estava em repouso.'],
      jokes: [
        'Correlação não é causalidade. Mas café e código andam juntos.',
        'Na dúvida, dilua o problema. Em partes, fica mais fácil.',
        'Hipótese: todo mundo trabalha melhor depois de um café. Ainda estou coletando dados.',
        'Eu sou quase 100% vidro e 0% erro. Quase.',
        'Só esquento quando a página demora a carregar.'
      ],
      pages: {
        inicio: ['Dica: o botão “iniciar” lá embaixo leva a qualquer parte do site.', 'O menu da esquerda funciona igualzinho a 2006: clicou, a página mudou.'],
        trajetoria: ['Passa o mouse nos post-its. Eles gostam de atenção.', 'Uma década em post-its.'],
        curriculo: ['Este é o resumo. A história completa está na Trajetória, em post-its.'],
        projetos: ['Alguns projetos estão em obras. Capacete é item de segurança.', 'Um deles foi feito sem IA. Adivinha qual.'],
        zamaz: ['Fotos! Eu trouxe a câmera. O foco está ótimo.'],
        contato: ['O LinkedIn é o caminho mais rápido. Eu fico aqui de plantão.']
      },
      acc: { projetos: 'hat', zamaz: 'camera' }
    },
    caramelo: {
      name: 'Caramelo', svg: CARAMELO_SVG, other: 'bequer',
      label: 'o Caramelo',
      greetFirst: 'Au! Eu sou o Caramelo, o vira-lata oficial desta página. Farejei um visitante! Quer ver o currículo, os projetos ou o contato do Vini?',
      greetBack: 'Au au! Você voltou! Já sentei, já levantei, já sentei de novo.',
      menu: 'Au? O que vamos farejar?',
      summon: 'Au! Alguém me chamou? Eu estava só cheirando um poste.',
      swap: 'Au! Agora sou eu, o Caramelo. Prometo não enterrar o currículo.',
      bye: 'Tá bom, tá bom. Vou dar uma volta. Me chama no iniciar!',
      trash: ['Au! Tinha um osso aqui. Agora não tem mais.', 'Lixeira vazia. Eu já mexi em tudo.'],
      close: ['Au! Não fecha! Quem vai brincar comigo?', 'Essa janela não fecha. Eu tentei morder, não deu.', 'Fechar? Só se for para sair para passear.'],
      wake: ['Au? Cochilei com a língua de fora.', 'Voltou! Eu estava sonhando com um pombo.', 'Acordei! Quem falou “passear”?'],
      jokes: [
        'Vira-lata caramelo: o único tipo de dog que roda em qualquer ambiente.',
        'Au = “Ctrl+Z” para qualquer tarefa chata: ignorar e correr atrás da bola.',
        'Já cheirei o código inteiro: cheira a café e a Python.',
        'Fun fact: eu não tenho bugs, só tenho pulgas.',
        'Se tá difícil, dá uma volta. O código espera. Eu espero. A bola também.'
      ],
      pages: {
        inicio: ['Seja bem-vindo! Posso sentar? Já sentei.', 'O botão “iniciar” leva a todo lugar. Menos ao quintal.'],
        trajetoria: ['Au! Post-its! Não posso comer, né?', 'Esse aqui cheira a 2024. Tem R$10M de estoque.'],
        curriculo: ['Cheirei o currículo todo. Tem Python, SQL e Vue. Cheiro bom.'],
        projetos: ['Enterrei alguns projetos no quintal. Estes aqui eu desenterrei para você.', 'Um destes foi feito sem IA. Eu cheirei: dá para sentir o esforço.'],
        zamaz: ['Fotos! Eu saio bem em todas. Principalmente de rabo balançando.'],
        contato: ['Manda mensagem! Eu mesmo entregaria, mas me distraio com pombo.']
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
  var charKey = CHARS[store('vz-char')] ? store('vz-char') : 'bequer';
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
      { label: 'Ver a trajetória (post-its)', run: function () { hideBubble(); VZ.go('trajetoria'); } },
      { label: 'Ver o currículo', run: function () { hideBubble(); VZ.go('curriculo'); } },
      { label: 'Ver os projetos', run: function () { hideBubble(); VZ.go('projetos'); } },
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
    var tb = $('#taskbar').offsetHeight;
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
  document.addEventListener('vz:close-attempt', function () {
    if (root.hidden) { return; }
    play('tilt', 1000);
    say(pick(C().close, 'close'), { ttl: 6000, face: 'worry' });
    setTimeout(function () { setFace('smile'); }, 4000);
  });
  document.addEventListener('vz:trash', function () { if (!root.hidden) { say(pick(C().trash, 'trash'), { ttl: 6000 }); } });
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
