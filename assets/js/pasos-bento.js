/* Galería «20 versiones del bento» (el estilo 06 de pasos.html, con más volumen) · Timón Comunicación · maqueta local.
   El texto es el de la home y vive aquí una sola vez (T y P): cada versión es una plantilla que lo pinta en su .b[data-w].
   Las fotos y los vídeos son los que ya hay en assets/img y assets/video. PICKS (recomendados) está en pasos-bento.html. */
(function () {
  'use strict';

  /* ---- Contenido real del bloque (index.html, #metodo) ---- */
  var T = {
    ey: 'Cómo trabajamos',
    h: 'Del diagnóstico al seguimiento, en cuatro pasos',
    p: 'Nuestro método garantiza una comunicación clara, coherente y constante: nos aseguramos de que tu mensaje llegue y genere impacto.',
    cta: 'Pide tu plan',
    url: 'contacto.html'
  };
  /* c: palabras sacadas de la propia descripción de cada paso (no hay texto nuevo) */
  var P = [
    { t: 'Diagnóstico', d: 'Revisión y análisis de tu comunicación actual.', i: 'lupa', c: ['Revisión', 'Análisis'] },
    { t: 'Plan de acción', d: 'Diseño de estrategia y calendario de publicaciones.', i: 'plan', c: ['Estrategia', 'Calendario'] },
    { t: 'Producción', d: 'Redacción, diseño, grabación y publicación de contenidos.', i: 'lapiz', c: ['Redacción', 'Diseño', 'Grabación', 'Publicación'] },
    { t: 'Seguimiento', d: 'Evaluamos resultados y ajustamos para mejorar.', i: 'grafica', c: ['Resultados', 'Ajustes'] }
  ];
  var IMG = 'assets/img/', VID = 'assets/video/';
  /* Una foto por paso (entrevista, equipo, grabación, redes) y cuatro del puerto */
  var FOTOS = [IMG + 's-entrevistas.webp', IMG + 'equipo-1100.webp', IMG + 's-video.webp', IMG + 's-redes.webp'];
  var PUERTO = [IMG + 'gruas-1600.webp', IMG + 'terminal-1200.webp', IMG + 'puerto-1400.webp', IMG + 'ancla-900.webp'];

  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function z(n) { return (n < 10 ? '0' : '') + n; }
  function lista(n) { return [].slice.call(n); }
  function ico(n, c) { return '<svg class="ic' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function timon(c) { return '<svg' + (c ? ' class="' + c + '"' : '') + ' viewBox="0 0 32 32" aria-hidden="true"><use href="#i-timon"/></svg>'; }
  function on(i) { return i ? '' : ' is-on'; }
  function each(f) { return P.map(f).join(''); }
  function pn(i, conIcono) { return '<span class="pn num">' + (conIcono ? ico(P[i].i) : '') + 'Paso ' + z(i + 1) + '</span>'; }
  function chips(p) { return '<span class="ch">' + p.c.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</span>'; }
  function hd(mod) {
    return '<header class="hd' + (mod ? ' hd--' + mod : '') + '"><div><p class="ey">' + T.ey + '</p><h3 class="tt">' + T.h + '</h3></div><p class="tx">' + T.p + '</p></header>';
  }
  function cta() { return '<a class="cta" href="' + T.url + '">' + T.cta + ico('flecha') + '</a>'; }

  /* ---- Piezas del bento ---- */
  function foto(src, pos) { return '<img class="t__m" src="' + src + '" alt="" loading="lazy" decoding="async"' + (pos ? ' style="object-position:' + pos + '"' : '') + '>'; }
  function velo() { return '<span class="t__v"></span>'; }
  /* Vídeo en bucle que arranca solo cuando el bloque asoma (data-auto) */
  function video(src, poster, pos, cls) {
    return '<video class="' + (cls || 't__m') + '" data-auto muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" poster="' + poster + '" data-src="' + src + '"' + (pos ? ' style="object-position:' + pos + '"' : '') + '></video>';
  }
  function pausa(cls) { return '<button class="t__pp' + (cls ? ' ' + cls : '') + '" type="button" data-pp aria-label="Pausar el vídeo" aria-pressed="false">' + ico('pausa') + '</button>'; }
  function cab(pre) { return '<div class="t t--h">' + (pre || '') + '<p class="ey">' + T.ey + '</p><h3 class="tt">' + T.h + '</h3><p class="tx">' + T.p + '</p></div>'; }
  function boton(attr) { return '<a class="t t--cta" href="' + T.url + '"' + (attr || '') + '><b>' + T.cta + '</b>' + ico('flecha') + '</a>'; }
  /* Celda de un paso. o: cls, attr, pre (fondo), izq (en vez de «Paso 01»), der (en vez del icono), chips, post */
  function paso(i, o) {
    o = o || {};
    var p = P[i];
    return '<div class="t t--s t--' + (i + 1) + ' st' + (o.cls || '') + '"' + (o.attr || '') + '>' + (o.pre || '') +
      '<div class="t__top">' + (o.izq || pn(i)) + (o.der != null ? o.der : '<span class="t__ic">' + ico(p.i) + '</span>') + '</div>' +
      '<div class="t__tx"><h4>' + p.t + '</h4><p>' + p.d + '</p>' + (o.chips ? chips(p) : '') + '</div>' + (o.post || '') + '</div>';
  }
  function bento(f, attr) { return '<div class="bg"' + (attr || '') + '>' + cab() + boton() + each(f) + '</div>'; }
  var GRAF = '<svg class="t__gr" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110 60 82l50 12 60-42 50 12L300 8v112H0Z" fill="currentColor" opacity=".08"/><path d="M0 110 60 82l50 12 60-42 50 12L300 8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';

  /* ---- Plantillas: una por versión ---- */
  var W = {};

  W[1] = function () {
    return bento(function (p, i) {
      return paso(i, i ? { post: i === 3 ? GRAF : '' } : { cls: ' t--foto', pre: foto(PUERTO[0]) + velo() });
    });
  };

  W[2] = function () {
    return bento(function (p, i) {
      return paso(i, i ? {} : { cls: ' t--foto', pre: video(VID + 'sectores/navieras.mp4', IMG + 'puerto-buque.webp', '50% 60%') + velo(), der: pausa() });
    });
  };

  W[3] = function () {
    return video(VID + 'puerto-720.mp4', IMG + 'hero-inicio-1280.webp', '', 'w3__bg') + pausa('w3__pp') + bento(function (p, i) { return paso(i); });
  };

  W[4] = function () {
    return bento(function (p, i) {
      return paso(i, { cls: ' t--foto', pre: foto(FOTOS[i]) + velo(), izq: '<span class="t__n num">' + z(i + 1) + '</span>', chips: true });
    });
  };

  W[5] = function () {
    /* foto en reposo + vídeo que arranca al pasar el cursor (o al tocar) */
    var M = [
      [FOTOS[0], VID + 'sectores/sindicatos.mp4', ''],
      [FOTOS[1], VID + 'sectores/pymes.mp4', ''],
      [PUERTO[1], VID + 'puerto-v720.mp4', ''],
      [PUERTO[2], VID + 'sectores/navieras.mp4', '50% 62%']
    ];
    return bento(function (p, i) {
      var m = M[i];
      return paso(i, {
        cls: ' t--foto', attr: ' data-hv',
        pre: foto(m[0]) + '<video class="t__m" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="' + m[1] + '"' + (m[2] ? ' style="object-position:' + m[2] + '"' : '') + '></video>' + velo(),
        der: '<span class="w5__h">' + ico('play') + 'Pasa el cursor</span>'
      });
    });
  };

  W[6] = function () {
    function sk(w, x) { return '<i class="sk" style="' + (w ? 'width:' + w + '%;' : '') + (x || '') + '"></i>'; }
    function tag(t, m) { return '<span class="mi__tag mi__tag--' + m + '">' + ico('check') + t + '</span>'; }
    var dias = '', act = [2, 4, 8, 11, 13, 17, 19], j = 0, k, barras = '', H = [26, 38, 34, 52, 48, 68, 62, 88];
    for (k = 0; k < 21; k++) { if (act.indexOf(k) > -1) { dias += '<i class="on" style="--j:' + j + '"></i>'; j++; } else dias += '<i></i>'; }
    for (k = 0; k < H.length; k++) barras += '<i style="--h:' + H[k] + '%;--j:' + k + '"></i>';
    var MI = [
      '<div class="mi__c mi__doc">' + sk(55) + sk() + sk(88) + sk(70) + sk() + sk(40) + '</div><span class="mi__lupa">' + ico('lupa') + '</span>' + tag(P[0].c[0], 'a') + tag(P[0].c[1], 'b'),
      '<div class="mi__c mi__cal"><div class="mi__calh">' + sk() + '<span class="mi__pill">' + P[1].c[1] + '</span></div><div class="mi__days">' + dias + '</div></div>' + tag(P[1].c[0], 'b'),
      '<div class="mi__st"><div class="mi__c mi__k mi__k--a">' + sk(60, 'height:10px;background:#cfd8e4') + sk() + sk(85) + sk() + sk(50) + sk(75) + '</div>' +
        '<div class="mi__c mi__k mi__k--b"><img src="' + FOTOS[2] + '" alt="" loading="lazy" decoding="async"><span class="mi__play">' + ico('play') + '</span>' + sk(70) + sk(45) + '</div>' +
        '<div class="mi__c mi__k mi__k--c"><img src="' + FOTOS[3] + '" alt="" loading="lazy" decoding="async">' + sk(80) + sk(55) + '</div></div>',
      '<div class="mi__c mi__gr"><div class="mi__bars">' + barras + '</div><svg class="mi__ln" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" d="M0 88 14 72 28 77 43 54 57 60 71 36 86 42 100 10"/></svg><span class="mi__up">' + ico('grafica') + '</span></div>'
    ];
    return bento(function (p, i) {
      return '<div class="t t--s t--' + (i + 1) + ' st"><div class="mi" aria-hidden="true">' + MI[i] + '</div><div class="t__tx">' + pn(i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></div></div>';
    });
  };

  W[7] = function () {
    return bento(function (p, i) { return paso(i, i ? {} : { post: '<span class="w7__orb"></span>' }); }, ' data-luz');
  };

  W[8] = function () { return bento(function (p, i) { return paso(i); }); };

  W[9] = function () { return bento(function (p, i) { return paso(i); }, ' data-tilt'); };

  W[10] = function () { return bento(function (p, i) { return paso(i); }); };

  W[11] = function () {
    var im = '<span class="t__m w11__im"></span>' + velo();
    return '<div class="bg" data-ventanas>' + cab(im) + boton() + each(function (p, i) { return paso(i, { cls: ' t--foto', pre: im }); }) + '</div>';
  };

  W[12] = function () {
    var B = [[14, 78], [38, 40], [62, 62], [86, 24]];
    var mapa = '<div class="t w12__map" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
      '<path class="cv" d="M-5 30C15 22 30 34 50 26s35-14 60-6M-5 52c22-10 38 6 58-2s32-16 52-8M-5 92c20-12 40-2 60-10s30-8 50-4M-5 12c25-6 45 6 70-2s25-4 40-2"/>' +
      '<path class="rt" d="M14 78C22 58 30 42 38 40s16 20 24 22 18-22 24-38"/></svg>' +
      B.map(function (b, i) { return '<span class="w12__b num' + on(i) + '" style="left:' + b[0] + '%;top:' + b[1] + '%">' + z(i + 1) + '</span>'; }).join('') +
      '<span class="w12__s" style="left:' + B[0][0] + '%;top:' + B[0][1] + '%">' + timon() + '</span>' +
      '<span class="w12__co">Bahía de Algeciras<br>36° 08′ N · 5° 26′ O</span></div>';
    return '<div class="bg" data-mapa>' + cab() + boton() + mapa + each(function (p, i) { return paso(i, { cls: on(i), attr: ' data-b' }); }) + '</div>';
  };

  W[13] = function () {
    var F = [FOTOS[0], IMG + 'equipo.webp', FOTOS[2], FOTOS[3]];
    return '<div class="bg" data-tabs data-auto="5000">' + cab() + boton() + '<div class="t w13__big">' + each(function (p, i) {
      return '<div class="w13__p st' + on(i) + '" role="tabpanel" data-p>' + foto(F[i]) + velo() + '<span class="w13__n num" aria-hidden="true">' + z(i + 1) + '</span>' + pn(i, true) + '<h4>' + p.t + '</h4><p>' + p.d + '</p>' + chips(p) + '</div>';
    }) + '</div>' + each(function (p, i) {
      return '<button class="w13__t' + on(i) + '" type="button" role="tab" aria-selected="' + (!i) + '" data-t><span class="num">' + z(i + 1) + '</span><b>' + p.t + '</b>' + ico(p.i) + '<i></i></button>';
    }) + '</div>';
  };

  W[14] = function () {
    return hd() + '<ol class="w14__g">' + each(function (p, i) {
      return '<li class="w14__c c' + (i + 1) + ' st">' + foto(PUERTO[i]) + velo() + '<span class="w14__n num" aria-hidden="true">' + z(i + 1) + '</span><h4>' + p.t + '</h4><p>' + p.d + '</p>' + chips(p) + '</li>';
    }) + '</ol><p class="pie">' + cta() + '</p>';
  };

  W[15] = function () {
    return hd('c') + '<div class="w15__g"><div class="w15__v">' + video(VID + 'puerto-v720.mp4', IMG + 'terminal-movil.webp') + velo() + pausa() + cta() + '</div>' + each(function (p, i) { return paso(i); }) + '</div>';
  };

  W[16] = function () {
    var R = [-1.4, 1.2, -.9, 1.1], FR = [4, -5, 6, -4];
    return '<div class="bg">' + cab() + boton(' style="--rot:1.6deg"') + each(function (p, i) {
      return '<div class="t t--s t--' + (i + 1) + ' st" style="--rot:' + R[i] + 'deg;--fr:' + FR[i] + 'deg"><div class="t__tx">' + pn(i, true) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></div><figure class="w16__f"><img src="' + FOTOS[i] + '" alt="" loading="lazy" decoding="async"></figure></div>';
    }) + '</div>';
  };

  W[17] = function () {
    return '<div class="bg">' + cab() + boton() + each(function (p, i) {
      return '<div class="t t--s t--' + (i + 1) + '"><span class="w17__id">' + ico(p.i) + 'TMN · Paso ' + z(i + 1) + '</span><div><h4>' + p.t + '</h4><p>' + p.d + '</p></div></div>';
    }) + '</div>';
  };

  W[18] = function () {
    return bento(function (p, i) {
      return paso(i, { izq: '<span class="w18__n" aria-hidden="true" style="background-image:url(' + PUERTO[i] + ')">' + (i + 1) + '</span>' });
    });
  };

  W[19] = function () {
    var F = [PUERTO[0], IMG + 'terminal-movil.webp', PUERTO[2], PUERTO[3]], K = [0, 2, 1, 3], V = [-34, 22, -14, 40];
    return hd() + '<ol class="w19__g" data-par>' + each(function (p, i) {
      return '<li class="w19__c st" style="--k:' + K[i] + ';--v:' + V[i] + '"><div class="w19__f"><img src="' + F[i] + '" alt="" loading="lazy" decoding="async"><span class="w19__n num">' + z(i + 1) + '</span></div><div><h4>' + p.t + '</h4><p>' + p.d + '</p></div></li>';
    }) + '</ol><a class="w19__cta" href="' + T.url + '">' + T.cta + ico('flecha') + '</a>';
  };

  W[20] = function () {
    return bento(function (p, i) { return paso(i, { post: (i === 0 || i === 3) ? timon('ic w20__w') : '' }); });
  };

  lista(document.querySelectorAll('.b[data-w]')).forEach(function (b) {
    var f = W[+b.getAttribute('data-w')];
    if (f) b.innerHTML = f();
  });

  /* ---- Página: cabecera y pie de cada versión, índice y «Ver en móvil» ---- */
  var PICKS = window.PICKS || [];
  var idx = document.getElementById('idx'), pendiente = false, medidores = [], alCambiar = [];
  function medir() { pendiente = false; var vh = window.innerHeight; medidores.forEach(function (f) { f(vh); }); }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }

  lista(document.querySelectorAll('.fx')).forEach(function (s, k) {
    var n = k + 1, nn = z(n), pick = PICKS.indexOf(n) > -1, f = s.querySelector('.f');
    var h = document.createElement('header'); h.className = 'fx__h';
    h.innerHTML = '<span class="fx__n">' + nn + '</span><div><h2>' + s.dataset.n + (pick ? '<small>Recomendado</small>' : '') + '</h2><p>' + s.dataset.d + '</p></div><button class="fx__mv" type="button" aria-pressed="false">Ver en móvil</button>';
    s.insertBefore(h, s.firstChild);
    var ft = document.createElement('footer'); ft.className = 'fx__f';
    ft.innerHTML = '<p><b>Qué gana frente al 06</b>' + s.dataset.si + '</p><p><b>Ojo con</b>' + s.dataset.ojo + '</p><p><b>Qué lleva</b>' + s.dataset.usa + '</p>';
    s.appendChild(ft);
    var a = document.createElement('a'); a.href = '#' + s.id; a.textContent = nn; a.title = s.dataset.n; if (pick) a.className = 'is-pick'; idx.appendChild(a);
    var mv = h.querySelector('.fx__mv');
    mv.addEventListener('click', function () {
      var act = f.classList.toggle('is-movil');
      mv.setAttribute('aria-pressed', act); mv.textContent = act ? 'Ver en escritorio' : 'Ver en móvil';
      setTimeout(function () { pedir(); alCambiar.forEach(function (g) { g(); }); }, 520);
    });
  });

  /* ---- Animaciones de entrada: .is-in cuando el bloque asoma ---- */
  var entran = lista(document.querySelectorAll('.w6'));
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -12% 0px' });
    entran.forEach(function (e) { io.observe(e); });
  } else entran.forEach(function (e) { e.classList.add('is-in'); });

  /* ---- Vídeos en bucle: se cargan y arrancan cuando el bloque asoma, y se paran al salir o con su botón ---- */
  function carga(v) { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); }
  function dale(v) { carga(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var autos = lista(document.querySelectorAll('video[data-auto]'));
  autos.forEach(function (v) { v._off = RM; });
  if ('IntersectionObserver' in window) {
    var iv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var v = e.target; v._visto = e.isIntersecting; if (v._visto && !v._off) dale(v); else v.pause(); });
    }, { threshold: .2 });
    autos.forEach(function (v) { iv.observe(v); });
  }
  lista(document.querySelectorAll('[data-pp]')).forEach(function (b) {
    var v = b.closest('.b').querySelector('video[data-auto]');
    if (!v) return;
    function pinta() { b.setAttribute('aria-pressed', !!v._off); b.setAttribute('aria-label', v._off ? 'Reproducir el vídeo' : 'Pausar el vídeo'); b.innerHTML = ico(v._off ? 'play' : 'pausa'); }
    b.addEventListener('click', function () { v._off = !v._off; if (v._off) v.pause(); else dale(v); pinta(); });
    pinta();
  });

  /* ---- 05 · Vídeo al pasar el cursor (con ratón) o al tocar (sin él) ---- */
  lista(document.querySelectorAll('[data-hv]')).forEach(function (t) {
    var v = t.querySelector('video');
    function quita() { v.pause(); t.classList.remove('is-vid'); }
    v.addEventListener('playing', function () { if (!v.paused) t.classList.add('is-vid'); });
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') dale(v); });
    t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') quita(); });
    t.addEventListener('click', function () { if (v.paused) dale(v); else quita(); });
  });

  /* ---- 07 · El borde de luz sigue al cursor ---- */
  lista(document.querySelectorAll('[data-luz]')).forEach(function (g) {
    var ts = lista(g.querySelectorAll('.t:not(.t--h)'));
    g.addEventListener('pointermove', function (e) {
      ts.forEach(function (t) { var r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); t.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px'); });
    });
  });

  /* ---- 09 · Las celdas se inclinan hacia el cursor ---- */
  if (!RM) lista(document.querySelectorAll('[data-tilt] .t:not(.t--h)')).forEach(function (t) {
    t.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var w = t.offsetWidth, h = t.offsetHeight, r = t.getBoundingClientRect();
      var x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      var max = w > 600 ? 5 : 10;
      t.classList.add('is-tilt');
      t.style.setProperty('--ry', ((x - .5) * max).toFixed(2)); t.style.setProperty('--rx', ((.5 - y) * (h > 300 ? 8 : 10)).toFixed(2));
      t.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    t.addEventListener('pointerleave', function () { t.classList.remove('is-tilt'); t.style.setProperty('--rx', 0); t.style.setProperty('--ry', 0); });
  });

  /* ---- 11 · Todas las celdas enseñan la misma foto: se calcula qué trozo le toca a cada una ---- */
  lista(document.querySelectorAll('[data-ventanas]')).forEach(function (g) {
    var ims = lista(g.querySelectorAll('.w11__im')), R = 1.6, sobra = 1.06, mx = 0, my = 0;
    function calc() {
      var gr = g.getBoundingClientRect(); if (!gr.width) return;
      var sw, sh;
      if (gr.width / gr.height > R) { sw = gr.width; sh = gr.width / R; } else { sh = gr.height; sw = gr.height * R; }
      sw *= sobra; sh *= sobra;
      mx = (sw - Math.max(gr.width, sw / sobra)) / 2; my = (sh - Math.max(gr.height, sh / sobra)) / 2;
      ims.forEach(function (im) {
        var r = im.getBoundingClientRect();
        im.style.setProperty('--sw', sw.toFixed(1) + 'px'); im.style.setProperty('--sh', sh.toFixed(1) + 'px');
        im.style.setProperty('--ox', (-(r.left - gr.left) - (sw - gr.width) / 2).toFixed(1) + 'px');
        im.style.setProperty('--oy', (-(r.top - gr.top) - (sh - gr.height) / 2).toFixed(1) + 'px');
      });
    }
    var im0 = new Image(); im0.onload = function () { if (im0.naturalHeight) { R = im0.naturalWidth / im0.naturalHeight; calc(); } }; im0.src = IMG + 'terminal-2000.webp';
    if ('ResizeObserver' in window) new ResizeObserver(calc).observe(g);
    window.addEventListener('resize', calc); alCambiar.push(calc); calc();
    if (!RM) {
      g.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var gr = g.getBoundingClientRect(), x = (e.clientX - gr.left) / gr.width, y = (e.clientY - gr.top) / gr.height;
        g.style.setProperty('--px', ((.5 - x) * 2 * mx).toFixed(1) + 'px'); g.style.setProperty('--py', ((.5 - y) * 2 * my).toFixed(1) + 'px');
      });
      g.addEventListener('pointerleave', function () { g.style.setProperty('--px', '0px'); g.style.setProperty('--py', '0px'); });
    }
  });

  /* ---- 12 · El timón navega hasta la boya del paso que se señala ---- */
  lista(document.querySelectorAll('[data-mapa]')).forEach(function (g) {
    var ts = lista(g.querySelectorAll('[data-b]')), bs = lista(g.querySelectorAll('.w12__b')), s = g.querySelector('.w12__s');
    function set(k) {
      ts.forEach(function (t, i) { t.classList.toggle('is-on', i === k); });
      bs.forEach(function (b, i) { b.classList.toggle('is-on', i === k); });
      s.style.left = bs[k].style.left; s.style.top = bs[k].style.top;
    }
    ts.forEach(function (t, i) {
      t.addEventListener('pointerenter', function () { set(i); });
      t.addEventListener('click', function () { set(i); });
    });
  });

  /* ---- 13 · Pestañas: el botón cambia el panel; avanza solo mientras se ve y nadie lo toca ---- */
  lista(document.querySelectorAll('[data-tabs]')).forEach(function (r) {
    var ts = lista(r.querySelectorAll('[data-t]')), ps = lista(r.querySelectorAll('[data-p]')), k = 0, auto = RM ? 0 : (+r.getAttribute('data-auto') || 0), id = 0, visto = false;
    function set(n) {
      k = n;
      ts.forEach(function (t, i) { t.classList.toggle('is-on', i === n); t.setAttribute('aria-selected', i === n); });
      ps.forEach(function (p, i) { p.classList.toggle('is-on', i === n); });
    }
    function sigue() {
      clearInterval(id); id = 0;
      if (!auto || !visto) { r.classList.remove('is-auto'); return; }
      r.classList.add('is-auto');
      id = setInterval(function () { set((k + 1) % ts.length); }, auto);
    }
    ts.forEach(function (t, i) { t.addEventListener('click', function () { auto = 0; sigue(); set(i); }); });
    if (auto && 'IntersectionObserver' in window) {
      r.style.setProperty('--dur', auto + 'ms');
      new IntersectionObserver(function (es) { visto = es[0].isIntersecting; sigue(); }, { threshold: .4 }).observe(r);
    }
  });

  /* ---- 19 · Paralaje: --s va de 1 (el bloque entra por abajo) a -1 (sale por arriba) ---- */
  if (!RM) lista(document.querySelectorAll('[data-par]')).forEach(function (g) {
    medidores.push(function (vh) {
      var r = g.getBoundingClientRect(), s = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      g.style.setProperty('--s', Math.max(-1, Math.min(1, s)).toFixed(3));
    });
  });

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  pedir();
})();
