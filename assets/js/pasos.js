/* Galería de estilos del bloque «Cómo trabajamos» · Timón Comunicación · maqueta local.
   El texto es el de la home y vive aquí una sola vez (T y P): cada estilo es una plantilla que lo pinta en su .b[data-v].
   REFS y PICKS (referencias y recomendados) están en pasos.html, encima de este archivo. */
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
  /* c: palabras sacadas de la propia descripción de cada paso (no hay texto nuevo) · b: lo mismo, en una línea */
  var P = [
    { t: 'Diagnóstico', d: 'Revisión y análisis de tu comunicación actual.', i: 'lupa', c: ['Revisión', 'Análisis'], b: 'Revisión y análisis' },
    { t: 'Plan de acción', d: 'Diseño de estrategia y calendario de publicaciones.', i: 'plan', c: ['Estrategia', 'Calendario'], b: 'Estrategia y calendario' },
    { t: 'Producción', d: 'Redacción, diseño, grabación y publicación de contenidos.', i: 'lapiz', c: ['Redacción', 'Diseño', 'Grabación', 'Publicación'], b: 'Redacción, diseño, grabación y publicación' },
    { t: 'Seguimiento', d: 'Evaluamos resultados y ajustamos para mejorar.', i: 'grafica', c: ['Resultados', 'Ajustes'], b: 'Resultados y ajustes' }
  ];
  /* Fotos de la propia web para el estilo 18 */
  var FOTOS = ['assets/img/s-entrevistas.webp', 'assets/img/equipo-1100.webp', 'assets/img/s-video.webp', 'assets/img/s-redes.webp'];

  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function z(n) { return (n < 10 ? '0' : '') + n; }
  function lista(n) { return [].slice.call(n); }
  function ico(n, c) { return '<svg class="ic' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function timon() { return '<svg viewBox="0 0 32 32" aria-hidden="true"><use href="#i-timon"/></svg>'; }
  function on(i) { return i ? '' : ' is-on'; }
  function each(f) { return P.map(f).join(''); }
  function pn(i, conIcono) { return '<span class="pn num">' + (conIcono ? ico(P[i].i) : '') + 'Paso ' + z(i + 1) + '</span>'; }
  function chips(p) { return '<span class="ch">' + p.c.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</span>'; }
  /* Cabecera común: antetítulo, título y entradilla. mod: 'c' centrada · 's' título pequeño */
  function hd(mod) {
    return '<header class="hd' + (mod ? ' hd--' + mod : '') + '"><div><p class="ey">' + T.ey + '</p><h3 class="tt">' + T.h + '</h3></div><p class="tx">' + T.p + '</p></header>';
  }
  function cta() { return '<a class="cta" href="' + T.url + '">' + T.cta + ico('flecha') + '</a>'; }

  /* ---- Plantillas: una por estilo ---- */
  var V = {};

  V[1] = function () {
    return hd() + '<ol class="v1__s">' + each(function (p, i) {
      return '<li class="st"><span class="v1__ic">' + ico(p.i) + '</span>' + pn(i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[2] = function () {
    return hd() + '<ol class="v2__g">' + each(function (p, i) {
      return '<li class="st"><span class="v2__n num">' + z(i + 1) + '</span>' + ico(p.i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[3] = function () {
    return hd() + '<ol class="v3__s">' + each(function (p, i) {
      return '<li class="v3__c v3__c--' + (i + 1) + ' st" style="--i:' + i + '"><span class="v3__n num">' + z(i + 1) + '</span><div><h4>' + p.t + '</h4><p>' + p.d + '</p>' + chips(p) + '</div><span class="v3__ic">' + ico(p.i) + '</span></li>';
    }) + '</ol>';
  };

  V[4] = function () {
    return hd() + '<div class="v4__g" data-acc>' + each(function (p, i) {
      return '<button class="v4__p' + on(i) + '" type="button" aria-expanded="' + (!i) + '"><span class="v4__n num">' + z(i + 1) + '</span><span class="v4__v" aria-hidden="true">' + p.t + '</span><span class="v4__in"><span class="v4__ic">' + ico(p.i) + '</span><b>' + p.t + '</b><span class="v4__d">' + p.d + '</span>' + chips(p) + '</span></button>';
    }) + '</div>';
  };

  V[5] = function () {
    return hd() + '<div class="v5__g" data-tabs data-auto="5000"><div class="v5__l" role="tablist" aria-label="Los cuatro pasos">' + each(function (p, i) {
      return '<button class="v5__t' + on(i) + '" type="button" role="tab" aria-selected="' + (!i) + '" data-t><span class="num">' + z(i + 1) + '</span><b>' + p.t + '</b><i></i></button>';
    }) + '</div><div class="v5__r">' + each(function (p, i) {
      return '<div class="v5__p st' + on(i) + '" role="tabpanel" data-p><span class="v5__w num" aria-hidden="true">' + z(i + 1) + '</span><span class="v5__ic">' + ico(p.i) + '</span><h4>' + p.t + '</h4><p>' + p.d + '</p>' + chips(p) + '</div>';
    }) + '</div></div>';
  };

  V[6] = function () {
    var graf = '<svg class="v6__gr" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110 60 82l50 12 60-42 50 12L300 8v112H0Z" fill="currentColor" opacity=".08"/><path d="M0 110 60 82l50 12 60-42 50 12L300 8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
    return '<div class="v6__g"><div class="v6__t v6__t--h"><p class="ey">' + T.ey + '</p><h3 class="tt">' + T.h + '</h3><p class="tx">' + T.p + '</p></div>' +
      '<a class="v6__t v6__t--cta" href="' + T.url + '"><b>' + T.cta + '</b>' + ico('flecha') + '</a>' + each(function (p, i) {
        return '<div class="v6__t v6__t--' + (i + 1) + ' st"><div class="v6__top">' + pn(i) + '<span class="v6__ic">' + ico(p.i) + '</span></div><div><h4>' + p.t + '</h4><p>' + p.d + '</p></div>' + (i === 3 ? graf : '') + '</div>';
      }) + '</div>';
  };

  V[7] = function () {
    var y = [130, 60, 140, 50];
    return hd() + '<div class="v7__map" aria-hidden="true"><svg viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 150C50 150 75 130 125 130c85 0 165-70 250-70s165 80 250 80 165-90 250-90c55 0 85 20 125 12"/></svg>' + each(function (p, i) {
      return '<span class="v7__b num" style="--i:' + i + ';--y:' + y[i] + 'px">' + z(i + 1) + '</span>';
    }) + '<div class="v7__c">' + timon() + '<span>Bahía de Algeciras<br>36° 08′ N · 5° 26′ O</span></div></div><ol class="v7__s">' + each(function (p, i) {
      return '<li class="st"><span class="v7__b num" aria-hidden="true">' + z(i + 1) + '</span>' + pn(i, true) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[8] = function () {
    var pos = ['left:50%;top:10%', 'left:90%;top:50%', 'left:50%;top:90%', 'left:10%;top:50%'];
    var rueda = '<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="160" stroke-width="12"/><circle cx="200" cy="200" r="116" stroke-width="2" opacity=".22"/>' +
      '<g stroke-width="5"><path d="M200 40v108M200 252v108M40 200h108M252 200h108M236.800 236.800l76.300 76.300M163.200 163.200l-76.300-76.300M236.800 163.200l76.300-76.300M163.200 236.800l-76.300 76.300"/></g>' +
      '<g stroke-width="15"><path d="M319.500 319.500l18 18M80.500 80.500l-18-18M319.500 80.500l18-18M80.500 319.500l-18 18"/></g></svg>';
    return '<div class="v8__g" data-rueda><div class="v8__wr"><div class="v8__w">' + rueda + each(function (p, i) {
      return '<button class="v8__nd' + on(i) + '" type="button" style="' + pos[i] + '" aria-pressed="' + (!i) + '" aria-label="Paso ' + z(i + 1) + ': ' + p.t + '">' + z(i + 1) + '</button>';
    }) + '</div><span class="v8__hub">' + ico(P[0].i) + '</span></div><div class="v8__tx"><p class="ey">' + T.ey + '</p><h3 class="tt">' + T.h + '</h3><p class="tx">' + T.p + '</p><div class="v8__r" aria-live="polite">' + each(function (p, i) {
      return '<div class="v8__p' + on(i) + '">' + pn(i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p>' + chips(p) + '</div>';
    }) + '</div><button class="v8__nx" type="button">Siguiente paso' + ico('flecha') + '</button></div></div>';
  };

  V[9] = function () {
    return hd() + '<ol class="v9__l">' + each(function (p, i) {
      return '<li class="v9__r"><span class="num">' + z(i + 1) + '</span><h4>' + p.t + '</h4><p>' + p.d + '</p><span class="v9__ic">' + ico(p.i) + '</span></li>';
    }) + '</ol>';
  };

  V[10] = function () {
    var tira = each(function (p) { return '<span>' + p.t + timon() + '</span>'; });
    return hd() + '<div class="v10__m" aria-hidden="true">' + tira + tira + '</div><ol class="v10__g">' + each(function (p, i) {
      return '<li class="st">' + pn(i, true) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[11] = function () {
    return hd() + '<ol class="v11__tr" tabindex="0" aria-label="Los cuatro pasos, en carrusel">' + each(function (p, i) {
      return '<li class="v11__c st"><div class="v11__top"><span class="v11__n num">' + z(i + 1) + '</span><span class="v11__ic">' + ico(p.i) + '</span></div><h4>' + p.t + '</h4><div><p>' + p.d + '</p>' + chips(p) + '</div></li>';
    }) + '<li class="v11__c v11__c--cta"><a href="' + T.url + '"><b>¿Empezamos por el diagnóstico?</b><span>' + T.cta + ico('flecha') + '</span></a></li></ol>' +
      '<div class="v11__f"><span class="v11__cnt num">01 / 04</span><span class="v11__bar"><i></i></span><button class="v11__bt" type="button" data-car-prev aria-label="Paso anterior">' + ico('flecha') + '</button><button class="v11__bt" type="button" data-car-next aria-label="Paso siguiente">' + ico('flecha') + '</button></div>';
  };

  V[12] = function () {
    return '<div class="v12__g"><div class="v12__l"><p class="ey">' + T.ey + '</p><h3 class="tt">' + T.h + '</h3><p class="tx">' + T.p + '</p>' + cta() + '</div><ol class="v12__s" data-prog>' + each(function (p, i) {
      return '<li class="st"><span class="v12__d">' + ico(p.i) + '</span>' + pn(i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p>' + chips(p) + '</li>';
    }) + '</ol></div>';
  };

  V[13] = function () {
    return hd() + '<ol class="v13__g">' + each(function (p, i) {
      return '<li class="v13__c v13__c--' + (i + 1) + ' st" style="--i:' + i + '"><span class="v13__ic">' + ico(p.i) + '</span>' + pn(i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[14] = function () {
    var j = 0;
    return hd() + '<ol class="v14__g">' + each(function (p, i) {
      return '<li class="v14__c"><div class="v14__h"><span class="num">' + z(i + 1) + '</span><h4>' + p.t + '</h4>' + ico(p.i) + '</div>' + p.c.map(function (c) {
        return '<div class="v14__k" style="--j:' + (j++) + '"><i>' + ico('check') + '</i>' + c + '</div>';
      }).join('') + '<p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[15] = function () {
    return hd() + '<div class="v15__g">' + each(function (p, i) {
      return '<button class="v15__c" type="button" aria-pressed="false"><span class="v15__in"><span class="v15__f"><span class="v15__top"><span class="num">' + z(i + 1) + '</span>' + ico(p.i) + '</span><span><b>' + p.t + '</b><small>' + ico('giro') + 'Ver el paso</small></span></span><span class="v15__k">' + pn(i) + '<span class="v15__d">' + p.d + '</span>' + chips(p) + '</span></span></button>';
    }) + '</div>';
  };

  V[16] = function () {
    /* El punto va pegado a su palabra (v16__w) para que nunca se quede solo en una línea */
    var antes = ['Primero, ', ' Después, ', ' Luego, ', ' Y siempre, '];
    return hd('s') + '<p class="v16__t" data-tabs data-hover>' + each(function (p, i) {
      return antes[i] + '<span class="v16__w"><button class="' + (i ? '' : 'is-on') + '" type="button" aria-pressed="' + (!i) + '" data-t>' + p.t.toLowerCase() + '<sup>' + z(i + 1) + '</sup></button>.</span>';
    }) + '</p><div class="v16__d" aria-live="polite">' + each(function (p, i) {
      return '<div class="v16__p' + on(i) + '" data-p><span class="v16__ic">' + ico(p.i) + '</span><span class="num">Paso ' + z(i + 1) + ' · ' + p.t + '</span><p>' + p.d + '</p>' + chips(p) + '</div>';
    }) + '</div>';
  };

  V[17] = function () {
    return hd() + '<ol class="v17__g" data-foco>' + each(function (p, i) {
      return '<li class="v17__c st"><span class="v17__ic">' + ico(p.i) + '</span>' + pn(i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[18] = function () {
    return hd() + '<ol class="v18__g">' + each(function (p, i) {
      return '<li class="v18__c st"><img src="' + FOTOS[i] + '" alt="" loading="lazy" decoding="async"><span class="v18__n num">' + z(i + 1) + '</span><h4>' + p.t + '</h4><p>' + p.d + '</p></li>';
    }) + '</ol>';
  };

  V[19] = function () {
    var rot = [-1.2, .8, -.6, 1.1];
    return hd() + '<ol class="v19__g">' + each(function (p, i) {
      return '<li class="v19__c" style="--rot:' + rot[i] + 'deg"><div class="v19__hd"><span>Timón Comunicación</span><span>' + (i + 1) + ' / 4</span></div><div class="v19__bd"><span class="num">' + z(i + 1) + '</span><h4>' + p.t + '</h4></div>' +
        '<div class="v19__r"><b>Contenido</b><span>' + p.d + '</span></div><div class="v19__r"><b>Siguiente</b><span>' + (P[i + 1] ? P[i + 1].t : 'Ajustar y mejorar') + '</span></div><div class="v19__bc" aria-hidden="true"></div></li>';
    }) + '</ol>';
  };

  V[20] = function () {
    var b = [[0, 25], [25, 25], [37.5, 62.5], [50, 50]];
    return hd() + '<div class="v20__g"><div class="v20__ax" aria-hidden="true"><span>Fase</span><div><span>Al empezar</span><span>Después</span><span>De forma continua</span></div></div>' + each(function (p, i) {
      return '<div class="v20__r"><div class="v20__lb"><span class="num">' + z(i + 1) + '</span><h4>' + p.t + '</h4></div><div class="v20__tk"><div class="v20__bar v20__bar--' + (i + 1) + '" style="--l:' + b[i][0] + '%;--w:' + b[i][1] + '%;--i:' + i + '">' + ico(p.i) + '<span>' + p.b + '</span></div></div><p>' + p.d + '</p></div>';
    }) + '</div>';
  };

  V[21] = function () {
    return '<div class="v21__g" data-cnt><div class="v21__l"><p class="ey">' + T.ey + '</p><h3 class="tt">' + T.h + '</h3><p class="tx">' + T.p + '</p><div class="v21__n num" aria-hidden="true">' + each(function (p, i) {
      return '<span>' + z(i + 1) + '</span>';
    }) + '</div></div><ol class="v21__s">' + each(function (p, i) {
      return '<li class="st' + on(i) + '"><span class="v21__ic">' + ico(p.i) + '</span>' + pn(i) + '<h4>' + p.t + '</h4><p>' + p.d + '</p>' + chips(p) + '</li>';
    }) + '</ol></div>';
  };

  V[22] = function () {
    return '<div class="v22__g" data-tabs data-hover data-vuelve><div class="v22__hh"><p class="ey">' + T.ey + '</p><h3 class="v22__tt">' + T.h + '</h3></div><ol class="v22__l">' + each(function (p, i) {
      return (i ? '<li aria-hidden="true">' + ico('flecha', 'v22__ar') + '</li>' : '') + '<li><button class="v22__t" type="button" aria-pressed="false" data-t><span class="num">' + z(i + 1) + '</span>' + p.t + '</button></li>';
    }) + '</ol><div class="v22__d" aria-live="polite"><p class="v22__p is-on" data-p0>' + T.p + '</p>' + each(function (p) {
      return '<p class="v22__p" data-p>' + p.d + '</p>';
    }) + '</div></div>';
  };

  V[23] = function () {
    return hd('c') + '<div class="v23__g">' + each(function (p, i) {
      return '<div class="v23__c v23__c--' + (i + 1) + ' st"><span class="num">' + z(i + 1) + '</span><h4>' + p.t + '</h4><p>' + p.d + '</p>' + ico(p.i, 'v23__i') + ico('flecha', 'v23__a') + '</div>';
    }) + '<a class="v23__o" href="' + T.url + '"><span>' + T.cta + '</span>' + timon() + '</a></div>';
  };

  V[24] = function () {
    return hd() + '<ol class="v24__g">' + each(function (p, i) {
      return '<li class="v24__c v24__c--' + (i + 1) + '"><span class="v24__id">' + ico(p.i) + 'TMN · Paso ' + z(i + 1) + '</span><div><h4>' + p.t + '</h4><p>' + p.d + '</p></div></li>';
    }) + '</ol>';
  };

  lista(document.querySelectorAll('.b[data-v]')).forEach(function (b) {
    var f = V[+b.getAttribute('data-v')];
    if (f) b.innerHTML = f();
  });

  /* ---- Página: cabecera y pie de cada estilo, índice y «Ver en móvil» ---- */
  var REFS = window.REFS || {}, PICKS = window.PICKS || [];
  var idx = document.getElementById('idx'), pendiente = false, medidores = [];
  function medir() { pendiente = false; var vh = window.innerHeight; medidores.forEach(function (f) { f(vh); }); }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }

  lista(document.querySelectorAll('.fx')).forEach(function (s, k) {
    var n = k + 1, nn = z(n), pick = PICKS.indexOf(n) > -1, f = s.querySelector('.f');
    var h = document.createElement('header'); h.className = 'fx__h';
    h.innerHTML = '<span class="fx__n">' + nn + '</span><div><h2>' + s.dataset.n + (pick ? '<small>Recomendado</small>' : '') + '</h2><p>' + s.dataset.d + '</p></div><button class="fx__mv" type="button" aria-pressed="false">Ver en móvil</button>';
    s.insertBefore(h, s.firstChild);
    var refs = (REFS[n] || []).map(function (r) { return '<a href="' + r[1] + '" target="_blank" rel="noopener">' + r[0] + '</a>' + (r[2] ? ' <span>(' + r[2] + ')</span>' : ''); }).join(' · ');
    var ft = document.createElement('footer'); ft.className = 'fx__f';
    ft.innerHTML = '<p><b>Por qué encaja</b>' + s.dataset.si + '</p><p><b>Ojo con</b>' + s.dataset.ojo + '</p><p><b>Referencias premiadas</b>' + (refs || '<span>Sin referencia fiable encontrada.</span>') + '</p>';
    s.appendChild(ft);
    var a = document.createElement('a'); a.href = '#' + s.id; a.textContent = nn; a.title = s.dataset.n; if (pick) a.className = 'is-pick'; idx.appendChild(a);
    var mv = h.querySelector('.fx__mv');
    mv.addEventListener('click', function () {
      var act = f.classList.toggle('is-movil');
      mv.setAttribute('aria-pressed', act); mv.textContent = act ? 'Ver en escritorio' : 'Ver en móvil';
      setTimeout(pedir, 520);
    });
  });

  /* ---- Animaciones de entrada: .is-in cuando el bloque asoma ---- */
  var entran = lista(document.querySelectorAll('.v7, .v13, .v14, .v20'));
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -12% 0px' });
    entran.forEach(function (e) { io.observe(e); });
  } else entran.forEach(function (e) { e.classList.add('is-in'); });

  /* ---- 04 · Acordeón horizontal: se abre al pasar el cursor, al enfocar o al pulsar ---- */
  lista(document.querySelectorAll('[data-acc]')).forEach(function (g) {
    var bs = lista(g.children);
    function set(k) { bs.forEach(function (b, i) { b.classList.toggle('is-on', i === k); b.setAttribute('aria-expanded', i === k); }); }
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () { set(i); });
      b.addEventListener('focus', function () { set(i); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(i); });
    });
  });

  /* ---- Pestañas (05, 16 y 22): [data-t] activa su [data-p]. data-hover: también con el cursor ·
          data-auto: avanza solo hasta que se pulsa · data-vuelve: sin nada elegido enseña [data-p0] ---- */
  lista(document.querySelectorAll('[data-tabs]')).forEach(function (r) {
    var caja = r.closest('.b'), ts = lista(r.querySelectorAll('[data-t]')), ps = lista(caja.querySelectorAll('[data-p]')), p0 = caja.querySelector('[data-p0]');
    var vuelve = r.hasAttribute('data-vuelve'), auto = RM ? 0 : +r.getAttribute('data-auto') || 0, cur = vuelve ? -1 : 0, fijo = -1, tm = 0, visto = false;
    function set(k) {
      cur = k;
      ts.forEach(function (t, i) { var o = i === k; t.classList.toggle('is-on', o); t.setAttribute(t.hasAttribute('aria-selected') ? 'aria-selected' : 'aria-pressed', o); });
      ps.forEach(function (p, i) { p.classList.toggle('is-on', i === k); });
      if (p0) p0.classList.toggle('is-on', k < 0);
    }
    function sigue() {
      clearTimeout(tm); r.classList.toggle('is-auto', !!auto && visto);
      if (auto && visto) tm = setTimeout(function () { set((cur + 1) % ts.length); sigue(); }, auto);
    }
    ts.forEach(function (t, i) {
      t.addEventListener('click', function () {
        auto = 0; sigue();
        if (vuelve) { fijo = fijo === i ? -1 : i; set(fijo); } else set(i);
      });
      if (r.hasAttribute('data-hover')) {
        t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(i); });
        t.addEventListener('focus', function () { set(i); });
      }
    });
    if (vuelve) r.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') set(fijo); });
    if (auto) {
      r.style.setProperty('--dur', auto + 'ms');
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visto = es[0].isIntersecting; sigue(); }, { threshold: .4 }).observe(r);
    }
  });

  /* ---- 08 · Rueda de timón: gira siempre por el camino corto y trae arriba el paso elegido ---- */
  lista(document.querySelectorAll('[data-rueda]')).forEach(function (g) {
    var nd = lista(g.querySelectorAll('.v8__nd')), ps = lista(g.querySelectorAll('.v8__p')), use = g.querySelector('.v8__hub use'), a = 0;
    function k() { return ((a % 4) + 4) % 4; }
    function set(n) {
      a = n; var c = k();
      g.style.setProperty('--a', a);
      nd.forEach(function (b, i) { b.classList.toggle('is-on', i === c); b.setAttribute('aria-pressed', i === c); });
      ps.forEach(function (p, i) { p.classList.toggle('is-on', i === c); });
      use.setAttribute('href', '#i-' + P[c].i);
    }
    nd.forEach(function (b, i) { b.addEventListener('click', function () { var d = i - k(); if (d > 2) d -= 4; if (d < -1) d += 4; set(a + d); }); });
    g.querySelector('.v8__nx').addEventListener('click', function () { set(a + 1); });
  });

  /* ---- 11 · Carrusel: flechas, contador, barra de avance y arrastre con el ratón ---- */
  lista(document.querySelectorAll('.v11')).forEach(function (b) {
    var tr = b.querySelector('.v11__tr'), bar = b.querySelector('.v11__bar i'), cnt = b.querySelector('.v11__cnt'), pv = b.querySelector('[data-car-prev]'), nx = b.querySelector('[data-car-next]');
    function paso() { return tr.children[0].offsetWidth + 16; }
    function upd() {
      var max = tr.scrollWidth - tr.clientWidth, x = tr.scrollLeft, k = Math.min(P.length - 1, Math.round(x / paso()));
      bar.style.setProperty('--p', (max > 0 ? .2 + .8 * Math.min(1, x / max) : 1).toFixed(3));
      cnt.textContent = z(k + 1) + ' / ' + z(P.length);
      pv.disabled = x < 4; nx.disabled = x > max - 4;
    }
    pv.addEventListener('click', function () { tr.scrollBy({ left: -paso(), behavior: RM ? 'auto' : 'smooth' }); });
    nx.addEventListener('click', function () { tr.scrollBy({ left: paso(), behavior: RM ? 'auto' : 'smooth' }); });
    tr.addEventListener('scroll', upd, { passive: true });
    medidores.push(upd);
    var baja = false, movido = false, x0 = 0, s0 = 0;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; baja = true; movido = false; x0 = e.clientX; s0 = tr.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!baja) return;
      var dx = e.clientX - x0;
      if (!movido && Math.abs(dx) > 5) { movido = true; tr.classList.add('is-drag'); }
      if (movido) tr.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', function () { if (!baja) return; baja = false; tr.classList.remove('is-drag'); });
    tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
    tr.addEventListener('click', function (e) { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  });

  /* ---- 12 · Línea vertical que se rellena al bajar ---- */
  lista(document.querySelectorAll('[data-prog]')).forEach(function (ol) {
    var li = lista(ol.children);
    medidores.push(function (vh) {
      var r = ol.getBoundingClientRect(), m = vh * .6;
      ol.style.setProperty('--p', Math.max(0, Math.min(1, (m - r.top) / r.height)).toFixed(3));
      li.forEach(function (l, i) { l.classList.toggle('is-on', !i || l.getBoundingClientRect().top < m); });
    });
  });

  /* ---- 21 · Número fijo que cambia con el paso que cruza el centro de la pantalla ---- */
  lista(document.querySelectorAll('[data-cnt]')).forEach(function (g) {
    var li = lista(g.querySelectorAll('.v21__s > li'));
    medidores.push(function (vh) {
      var m = vh * .55, k = 0;
      li.forEach(function (l, i) { if (l.getBoundingClientRect().top < m) k = i; });
      g.style.setProperty('--a', k);
      li.forEach(function (l, i) { l.classList.toggle('is-on', i === k); });
    });
  });

  /* ---- 15 · Tarjetas que giran: con el cursor giran solas; al pulsar se quedan giradas ---- */
  lista(document.querySelectorAll('.v15__c')).forEach(function (c) {
    c.addEventListener('click', function () { c.setAttribute('aria-pressed', c.classList.toggle('is-on')); });
  });

  /* ---- 17 · Foco: el brillo de cada tarjeta mira hacia el cursor ---- */
  lista(document.querySelectorAll('[data-foco]')).forEach(function (g) {
    var cs = lista(g.children);
    g.addEventListener('pointermove', function (e) {
      cs.forEach(function (c) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); c.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      });
    });
  });

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  medir();
})();
