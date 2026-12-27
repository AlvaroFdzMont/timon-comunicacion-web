/* Servicios (home): tarjetas con mini-interfaces animadas.
   Cada escena se registra con Escenas.registrar(nombre, def) y este archivo la monta en su
   .sx__stage[data-escena="nombre"].
   · Con ratón (hover de verdad): la escena descansa en su imagen final y solo se mueve mientras el cursor
     está sobre su tarjeta o la tarjeta tiene el foco del teclado. Al salir vuelve a la imagen final.
   · En pantallas táctiles: arranca cuando se ve, se para cuando deja de verse y hay un botón de pausa.
   · Con «reducir movimiento» no se mueve nunca: queda en su imagen final.

   Una escena dura tres fases (una por cada punto de «Qué incluye») más una pausa con todo terminado.
   Todo lo que pasa en ella sale de un único reloj de eventos, así que Escenas.ir(ms) puede pintar
   cualquier instante exacto (sirve para revisarla fotograma a fotograma). */
(function () {
  'use strict';
  if (window.Escenas) return;
  var doc = document;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mq && mq.matches);
  var DEF = {}, vivas = [], pausado = false, io = null;
  /* modo: 'auto' (hover si hay ratón; si no, al verse), 'hover' o 'visible' */
  var op = { escalon: 280, entrada: 140, salida: 460, modo: 'auto' };
  var mh = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  function conHover() { return !reduce && (op.modo === 'hover' || (op.modo !== 'visible' && !!(mh && mh.matches))); }

  function ico(n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  var CURSOR = '<svg class="e-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.2 19.4 11l-6.4 1.8-2.5 6.3z"/></svg>';
  var OK = '<span class="e-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
  function ahora() { return window.performance && performance.now ? performance.now() : Date.now(); }

  function Inst(stage, def, n) {
    this.stage = stage; this.def = def; this.n = n;
    this.tile = stage.closest ? (stage.closest('.sx__c') || stage.parentNode) : stage.parentNode;
    this.fases = def.fases || [4000, 4000, 4000];
    this.pausa = def.pausa == null ? 2600 : def.pausa;
    this.cola = []; this.orden = 0; this.base = 0; this.timer = null; this.t0 = 0;
    this.corre = false; this.visto = false; this.quieta = false; this.estrenada = false; this.congelada = false;
    this.hechos = [];                       /* lo que hay que deshacer al reiniciar */
    this.anims = null;                      /* animaciones selladas con su instante de nacimiento (solo al saltar) */
    var caps = this.tile.querySelector('.sx__inc');
    this.caps = caps ? [].slice.call(caps.children) : [];
    this.segs = [];                         /* sin línea de progreso: se quitó a petición (25/12/2026) */
    this.art = doc.createElement('div');
    this.art.className = 'sx__art';
    this.art.innerHTML = def.html || '';
    stage.appendChild(this.art);
    this.api = hacerApi(this);
    if (def.montar) def.montar(this.art, this.api);
    stage.classList.add('is-lista');
    this.tile.classList.add('is-viva');
    /* Cursor encima o foco de teclado dentro de la tarjeta */
    this.sobre = false; this.foco = false; this.tHover = null;
    var yo = this, tile = this.tile;
    tile.addEventListener('mouseenter', function () { yo.sobre = true; yo.activar(); });
    tile.addEventListener('mouseleave', function () { yo.sobre = false; yo.activar(); });
    tile.addEventListener('focusin', function (e) {
      var teclado = true;
      try { teclado = e.target.matches(':focus-visible'); } catch (x) {}
      if (teclado) { yo.foco = true; yo.activar(); }
    });
    tile.addEventListener('focusout', function () { yo.foco = false; yo.activar(); });
  }

  /* --- Modo hover: arranca al entrar (con un instante de margen, para no saltar al cruzar la tarjeta de pasada)
         y al salir vuelve a la imagen final con un fundido corto --- */
  Inst.prototype.activar = function () {
    var yo = this, dentro = this.sobre || this.foco;
    clearTimeout(this.tHover); this.tHover = null;
    if (this.congelada || pausado || !conHover()) return;
    if (dentro) {
      if (this.corre) return;
      this.tHover = setTimeout(function () {
        yo.stage.classList.add('is-out');
        yo.tHover = setTimeout(function () {
          yo.tHover = null;
          if (yo.sobre || yo.foco) yo.ciclo(); else yo.fijar();
        }, 170);
      }, 90);
    } else {
      if (this.quieta) { this.stage.classList.remove('is-out'); return; }
      this.parar();
      this.stage.classList.add('is-out');
      this.tHover = setTimeout(function () { yo.tHover = null; if (!(yo.sobre || yo.foco)) yo.fijar(); }, 220);
    }
  };

  /* --- Lo que una escena puede usar --- */
  function hacerApi(yo) {
    var api = {
      art: yo.art, stage: yo.stage, tile: yo.tile, ico: ico, cursor: CURSOR, ok: OK,
      $: function (s) { return yo.art.querySelector(s); },
      $$: function (s) { return [].slice.call(yo.art.querySelectorAll(s)); },
      /* fn se ejecuta ms milisegundos después del evento en curso (el comienzo de la fase, normalmente) */
      despues: function (ms, fn) { yo.cola.push({ t: yo.base + Math.max(0, ms || 0), o: yo.orden++, fn: fn }); },
      /* Pone (o quita, con quitar = true) una clase en el instante ms; se deshace sola al reiniciar */
      clase: function (el, nombre, ms, quitar) {
        if (typeof el === 'string') el = yo.art.querySelector(el);
        if (!el) return;
        api.despues(ms, function () {
          var tenia = el.classList.contains(nombre);
          if (quitar) el.classList.remove(nombre); else el.classList.add(nombre);
          yo.hechos.push(function () { el.classList.toggle(nombre, tenia); });
        });
      },
      /* Escribe texto letra a letra desde el instante o.en, una letra cada o.cada ms. Devuelve cuándo acaba */
      escribir: function (el, texto, o) {
        if (typeof el === 'string') el = yo.art.querySelector(el);
        o = o || {};
        var en = o.en || 0, cada = o.cada || 38, antes = el ? el.textContent : '';
        if (!el) return en;
        yo.hechos.push(function () { el.textContent = antes; el.classList.remove('is-escribiendo'); });
        api.despues(en, function () { el.textContent = o.suma ? antes : ''; el.classList.add('is-escribiendo'); });
        for (var i = 1; i <= texto.length; i++) (function (k) {
          api.despues(en + k * cada, function () { el.textContent = (o.suma ? antes : '') + texto.slice(0, k); });
        })(i);
        var fin = en + texto.length * cada;
        api.despues(fin + (o.reposo == null ? 500 : o.reposo), function () { el.classList.remove('is-escribiendo'); });
        return fin;
      },
      /* Cambia el texto de golpe en el instante ms */
      texto: function (el, txt, ms) {
        if (typeof el === 'string') el = yo.art.querySelector(el);
        if (!el) return;
        var antes = el.textContent;
        yo.hechos.push(function () { el.textContent = antes; });
        api.despues(ms, function () { el.textContent = txt; });
      },
      /* Clic del cursor en el instante ms: se encoge un momento y, si se pasa una onda (.e-onda), la dispara */
      clic: function (cur, ms, onda) {
        api.clase(cur, 'is-clic', ms); api.clase(cur, 'is-clic', ms + 340, true);
        if (onda) { api.clase(onda, 'is-on', ms + 60); api.clase(onda, 'is-on', ms + 720, true); }
      },
      /* Cuenta de un número a otro (o.en, o.dur, o.pre, o.suf, o.pasos) */
      contar: function (el, de, a, o) {
        if (typeof el === 'string') el = yo.art.querySelector(el);
        if (!el) return;
        o = o || {};
        var en = o.en || 0, dur = o.dur || 900, pasos = o.pasos || Math.max(1, Math.min(30, Math.abs(a - de))), antes = el.textContent;
        yo.hechos.push(function () { el.textContent = antes; });
        for (var i = 0; i <= pasos; i++) (function (k) {
          var p = k / pasos, e = 1 - Math.pow(1 - p, 3);
          api.despues(en + dur * p, function () { el.textContent = (o.pre || '') + Math.round(de + (a - de) * e) + (o.suf || ''); });
        })(i);
      }
    };
    return api;
  }

  /* --- Estado de la tarjeta: qué fase va y qué punto de «Qué incluye» se lee --- */
  Inst.prototype.pintar = function (f) {
    var st = this.stage;
    st.setAttribute('data-f', f);
    for (var i = 1; i <= 3; i++) st.classList.toggle('f' + i, f >= i);
    st.classList.toggle('fin', f >= 4);
    var act = Math.min(f, 3) - 1;
    for (var k = 0; k < 3; k++) {
      var c = this.caps[k], s = this.segs[k];
      if (c) { c.classList.toggle('is-ahora', k === act); c.classList.toggle('is-hecho', k < act); }
      if (s) {
        s.classList.toggle('is-ahora', k === act && f < 4);
        s.classList.toggle('is-hecho', k < act || f >= 4);
        if (k === act && f < 4) s.style.setProperty('--dur', this.fases[k] + 'ms');
      }
    }
  };

  /* --- Vuelta al punto de partida, sin transiciones --- */
  Inst.prototype.limpiar = function () {
    clearTimeout(this.timer); this.timer = null;
    this.cola = []; this.orden = 0; this.base = 0;
    this.stage.classList.add('is-reset');
    this.stage.classList.remove('is-out');
    this.tile.classList.remove('is-estatica');
    for (var i = this.hechos.length - 1; i >= 0; i--) { try { this.hechos[i](); } catch (e) {} }
    this.hechos = [];
    this.pintar(0);
    if (this.def.reiniciar) { try { this.def.reiniciar(this.api); } catch (e2) {} }
    void this.art.offsetWidth;
    this.stage.classList.remove('is-reset');
  };

  /* --- Guion de una vuelta: fases, final, salida y otra vez --- */
  Inst.prototype.guion = function () {
    var yo = this, t = op.entrada;
    function fase(n, cuando) {
      yo.cola.push({ t: cuando, o: yo.orden++, fn: function () {
        yo.pintar(n);
        if (yo.def.entrar) yo.def.entrar(n, yo.api);
      } });
    }
    for (var n = 1; n <= 3; n++) { fase(n, t); t += this.fases[n - 1]; }
    this.tFin = t;
    this.cola.push({ t: t, o: this.orden++, fn: function () { yo.pintar(4); if (yo.def.fin) yo.def.fin(yo.api); } });
    this.tSalida = t + this.pausa;
    this.tVuelta = this.tSalida + op.salida;
  };

  Inst.prototype.siguiente = function () {
    var q = this.cola, m = -1;
    for (var i = 0; i < q.length; i++) if (m < 0 || q[i].t < q[m].t || (q[i].t === q[m].t && q[i].o < q[m].o)) m = i;
    return m;
  };
  Inst.prototype.ejecutar = function (i) {
    var ev = this.cola.splice(i, 1)[0];
    this.base = ev.t;
    try { ev.fn(); } catch (e) { if (window.console) console.error('[escena ' + this.def.nombre + ']', e); }
    return ev;
  };

  /* --- Tiempo real --- */
  Inst.prototype.ciclo = function () {
    var yo = this;
    this.soltar();
    this.limpiar();
    this.guion();
    this.corre = true; this.quieta = false; this.congelada = false;
    this.t0 = ahora();
    (function tic() {
      if (!yo.corre) return;
      var pasado = ahora() - yo.t0, i;
      while ((i = yo.siguiente()) > -1 && yo.cola[i].t <= pasado) yo.ejecutar(i);
      if (pasado >= yo.tVuelta) { yo.ciclo(); return; }
      if (pasado >= yo.tSalida) yo.stage.classList.add('is-out');
      i = yo.siguiente();
      var prox = Math.min(i > -1 ? yo.cola[i].t : Infinity, pasado < yo.tSalida ? yo.tSalida : yo.tVuelta);
      yo.timer = setTimeout(tic, Math.max(16, prox - pasado));
    })();
  };
  Inst.prototype.parar = function () { this.corre = false; clearTimeout(this.timer); this.timer = null; };

  /* --- Salto a un instante exacto: se repasan los eventos en orden y cada animación se coloca donde le toca --- */
  Inst.prototype.todas = function () {
    try { return this.tile.getAnimations ? this.tile.getAnimations({ subtree: true }) : []; } catch (e) { return []; }
  };
  Inst.prototype.sellar = function (t) {
    var an = this.todas();
    for (var i = 0; i < an.length; i++) if (!this.anims.has(an[i])) { this.anims.set(an[i], t); try { an[i].pause(); } catch (e) {} }
  };
  Inst.prototype.colocar = function (t) {
    var an = this.todas();
    for (var i = 0; i < an.length; i++) {
      var nace = this.anims.get(an[i]);
      if (nace == null) continue;
      try { an[i].currentTime = Math.max(0, t - nace); } catch (e) {}
    }
  };
  Inst.prototype.soltar = function () {
    if (!this.anims) return;
    var an = this.todas();
    for (var i = 0; i < an.length; i++) { try { an[i].cancel(); } catch (e) {} }
    this.anims = null;
  };
  Inst.prototype.ir = function (ms) {
    clearTimeout(this.tHover); this.tHover = null;
    this.parar();
    this.soltar();
    this.limpiar();
    this.guion();
    this.quieta = false; this.congelada = true;
    this.anims = new Map();
    ms = Math.max(0, Math.min(ms, this.tSalida));
    this.sellar(0);
    var i;
    while ((i = this.siguiente()) > -1 && this.cola[i].t <= ms) {
      var t = this.cola[i].t;
      this.colocar(t);
      this.ejecutar(i);
      this.sellar(t);
    }
    this.colocar(ms);
  };

  /* --- Imagen fija: todo terminado, nada se mueve --- */
  Inst.prototype.fijar = function () {
    clearTimeout(this.tHover); this.tHover = null;
    this.parar();
    this.soltar();
    this.limpiar();
    this.guion();
    this.tile.classList.add('is-estatica');
    var i;
    while ((i = this.siguiente()) > -1 && this.cola[i].t <= this.tSalida) this.ejecutar(i);
    this.cola = [];
    this.quieta = true; this.congelada = false;
  };

  Inst.prototype.ver = function (visible) {
    this.visto = visible;
    this.tile.classList.toggle('is-fuera', !visible);
    if (reduce || pausado) { if (!this.quieta) this.fijar(); return; }
    if (this.congelada) return;
    if (conHover()) {
      /* Con ratón manda el cursor: aquí solo se recoge lo que quedara a medias */
      if (this.tHover) return;
      if (!visible) { if (!this.quieta) this.fijar(); }
      else if (!this.corre) { if (this.sobre || this.foco) this.activar(); else if (!this.quieta) this.fijar(); }
      return;
    }
    /* Táctil: fuera de pantalla la escena vuelve a su imagen final, para que al desplazar nunca llegue una caja vacía
       o a medio dibujar; cuando ya se ve (30 %), un fundido corto y empieza de cero */
    var yo = this;
    if (!visible) {
      this.parar();
      clearTimeout(this.tFija);
      this.tFija = setTimeout(function () { if (!yo.visto && !yo.corre && !yo.congelada) { yo.fijar(); yo.stage.classList.remove('is-out'); } }, 160);
      return;
    }
    clearTimeout(this.tFija);
    if (this.corre) return;
    var espera = this.estrenada ? 0 : this.n % 3 * op.escalon;
    this.estrenada = true;
    this.corre = true;
    this.timer = setTimeout(function () {
      if (!yo.quieta) { yo.ciclo(); return; }
      yo.stage.classList.add('is-out');
      yo.timer = setTimeout(function () { yo.ciclo(); }, 170);
    }, espera);
  };

  /* --- Montaje --- */
  function montar() {
    var st = doc.querySelectorAll('.sx__stage[data-escena]');
    for (var i = 0; i < st.length; i++) {
      var s = st[i], def = DEF[s.getAttribute('data-escena')];
      if (!def || s.__escena) continue;
      var inst = new Inst(s, def, i);
      s.__escena = inst;
      vivas.push(inst);
      if (reduce) inst.fijar();
      else {
        /* Imagen final desde el principio, con ratón o sin él: las escenas no se ven vacías antes de su primera vuelta */
        inst.fijar();
        if (io) io.observe(s); else inst.ver(true);
      }
    }
  }
  /* Cambia el modo (o lo vuelve a aplicar si el dispositivo cambia de ratón a táctil): Escenas.modo('visible') */
  function modo(nuevo) {
    if (nuevo) op.modo = nuevo;
    var h = conHover();
    doc.documentElement.classList.toggle('sx-hover', h);
    if (reduce) return;
    if (h && pausado) pausar(false);
    vivas.forEach(function (i) {
      if (i.congelada) return;
      clearTimeout(i.tHover); i.tHover = null;
      i.stage.classList.remove('is-out');
      if (h) { if (i.sobre || i.foco) { if (!i.corre) i.ciclo(); } else if (!i.quieta) i.fijar(); }
      else { i.parar(); i.quieta = false; if (i.visto || !io) i.ver(true); }
    });
  }
  if (mh) { if (mh.addEventListener) mh.addEventListener('change', function () { modo(); }); else if (mh.addListener) mh.addListener(function () { modo(); }); }
  if (!reduce && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var inst = e.target.__escena;
        if (!inst) return;
        if (e.isIntersecting && e.intersectionRatio >= 0.3) inst.ver(true);
        else if (!e.isIntersecting) inst.ver(false);
      });
    }, { threshold: [0, 0.3] });
  }
  doc.addEventListener('visibilitychange', function () {
    vivas.forEach(function (v) {
      if (doc.hidden) v.parar();
      else if (!v.corre && !v.quieta && !v.congelada) { if (conHover()) v.activar(); else if (v.visto) v.ver(true); }
    });
  });

  /* Botón «Pausar animaciones» */
  function pausar(v) {
    pausado = v;
    vivas.forEach(function (i) {
      if (v) i.fijar();
      else if (!reduce) { i.quieta = false; i.corre = false; if (i.visto || !io) i.ver(true); }
    });
    var b = doc.querySelectorAll('[data-escenas-pausa]');
    for (var k = 0; k < b.length; k++) {
      b[k].setAttribute('aria-pressed', v ? 'true' : 'false');
      var t = b[k].querySelector('[data-txt]');
      if (t) t.textContent = v ? 'Reanudar animaciones' : 'Pausar animaciones';
    }
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-escenas-pausa]') : null;
    if (b) pausar(!pausado);
  });
  if (reduce) doc.documentElement.classList.add('sx-quieto');
  modo();

  window.Escenas = {
    registrar: function (nombre, def) {
      def.nombre = nombre;
      DEF[nombre] = def;
      if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', montar); else montar();
    },
    montar: montar,
    ico: ico,
    cursor: CURSOR,
    ok: OK,
    opciones: op,
    modo: modo,
    pausar: pausar,
    /* Para revisar: salta todas las escenas montadas al instante ms (quedan congeladas) y devuelve su duración */
    ir: function (ms, nombre) {
      var d = 0;
      vivas.forEach(function (i) { if (!nombre || i.def.nombre === nombre) { i.ir(ms); d = Math.max(d, i.tSalida); } });
      return d;
    },
    fijar: function () { vivas.forEach(function (i) { i.fijar(); }); },
    reiniciar: function () { vivas.forEach(function (i) { i.quieta = false; i.estrenada = true; i.ciclo(); }); },
    duracion: function (nombre) {
      var d = 0;
      vivas.forEach(function (i) { if (!nombre || i.def.nombre === nombre) { if (i.tSalida == null) { i.guion(); i.cola = []; } d = Math.max(d, i.tSalida); } });
      return d;
    },
    vivas: vivas
  };
})();
/* Escena «noticias» (servicio 01 · Noticias y comunicados): un editor de notas de prensa.
   Fase 1 · Redacción: se escribe el titular, crecen entradilla, párrafo y cita; detrás asoma el comunicado.
   Fase 2 · Lenguaje adaptado: el conmutador «Medios / Tu público» aparta la versión para medios y reescribe la del editor.
   Fase 3 · Distribución: «Enviar» pliega la nota, la recoge a la izquierda y la reparte a Medios, Web y Redes.
   Estilos en assets/css/escenas/noticias.css (prefijo en-). Todos los tiempos, en ms desde el comienzo de cada fase. */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;

  var TITULAR = 'Damos voz a\ntu empresa.';

  /* Renglón del editor: «a» es su largo al redactar y «b» el que le queda al adaptarlo */
  function renglon(a, b) {
    return '<span class="en-l" style="--a:' + a + '%;--b:' + b + '%"><i class="en-l__m"></i><i class="en-l__a"></i><i class="en-l__b"></i></span>';
  }
  function raya(w, clase) { return '<i class="e-sk' + (clase ? ' ' + clase : '') + '" style="--w:' + w + '%"></i>'; }
  function icono(trazos) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + trazos + '</svg>'; }

  var I_CITA = icono('<path d="M10 7.500H6.500v5H10v1.300c0 1.500-1 2.700-2.600 2.700M18 7.500h-3.500v5H18v1.300c0 1.500-1 2.700-2.600 2.700"/>');
  var I_LISTA = icono('<path d="M9.500 7H19M9.500 12H19M9.500 17H19M5 7h.01M5 12h.01M5 17h.01"/>');
  var I_WEB = icono('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.300 3.800 5.100 3.800 8.500s-1.300 6.200-3.800 8.500c-2.500-2.300-3.800-5.100-3.800-8.500s1.300-6.200 3.800-8.500Z"/>');
  var FOTO = '<svg viewBox="0 0 64 44" preserveAspectRatio="none" aria-hidden="true"><circle cx="47" cy="13" r="5" fill="#fff" opacity=".9"/><path d="M0 44 19 21l13 14 9-8 23 17Z" fill="#1a6fd6" opacity=".34"/><path d="M26 44 45 26l19 15v3Z" fill="#1a6fd6" opacity=".3"/></svg>';

  /* Las tres líneas de reparto salen de debajo de la nota y acaban debajo de cada destino */
  var VIAS = ['M19.4 15C25.45 15 25.45 6.2 31.5 6.2', 'M19.4 15H31.5', 'M19.4 15C25.45 15 25.45 23.8 31.5 23.8'];
  function vias(clase) {
    return VIAS.map(function (d, i) { return '<path class="' + clase + ' ' + clase.split(' ')[0] + '--' + (i + 1) + '" pathLength="1" d="' + d + '"/>'; }).join('');
  }
  function destino(n, ico, rotulo) {
    return '<span class="en-nodo en-nodo--' + n + '"><i class="en-nodo__p"></i><span class="en-nodo__i">' + ico + '</span><b>' + rotulo + '</b>' + E.ok + '</span>';
  }

  var html =
    '<div class="en">' +
      '<svg class="en-red" viewBox="0 0 44 30" aria-hidden="true">' + vias('en-via') + vias('en-traza') + vias('en-pulso en-pulso--h') + vias('en-pulso') + '</svg>' +
      '<span class="en-tok en-tok--1"><i></i></span><span class="en-tok en-tok--2"><i></i></span><span class="en-tok en-tok--3"><i></i></span>' +

      '<div class="en-doc">' +
        '<div class="en-com"><b class="en-com__t">Comunicado</b><span class="en-com__l">' +
          raya(74, 'e-sk--o') + raya(100) + raya(90) + raya(97) + raya(72) + raya(100) + raya(86) +
        '</span></div>' +
        '<div class="en-ver"><span class="e-pill">Medios</span><p class="en-ver__t">' + TITULAR + '</p>' +
          '<span class="en-ver__l">' + raya(100, 'e-sk--o') + raya(72, 'e-sk--o') + '</span>' +
          '<span class="en-ver__l">' + raya(100) + raya(94) + raya(58) + '</span>' +
          '<span class="en-ver__c">' + raya(86) + raya(52) + '</span>' +
        '</div>' +
        '<i class="en-doc__tras"></i><i class="en-doc__s en-doc__s--1"></i><i class="en-doc__s en-doc__s--2"></i><i class="en-doc__s en-doc__s--3"></i>' +
        '<div class="en-solapa">' +
          '<div class="en-b2">' + renglon(100, 60) + renglon(94, 62) + renglon(58, 40) + '</div>' +
          '<span class="en-img">' + FOTO + '</span>' +
          '<div class="en-b3"><i class="en-b3__b"></i>' + renglon(86, 66) + renglon(52, 40) + '</div>' +
        '</div>' +
        '<div class="e-win en-hoja">' +
          '<div class="e-win__bar"><i></i><i></i><i></i><b>Nota de prensa</b></div>' +
          '<p class="en-tit"></p>' +
          '<div class="en-b1">' + renglon(100, 84) + renglon(72, 46) + '</div>' +
        '</div>' +
        '<span class="en-chip"><span class="en-chip__in">' +
          '<span class="en-chip__c en-chip__c--1"><i></i>Borrador</span>' +
          '<span class="en-chip__c en-chip__c--2"><i></i>Adaptado</span>' +
          '<span class="en-chip__c en-chip__c--3">' + E.ico('check') + 'Enviado</span>' +
        '</span></span>' +
      '</div>' +

      destino(1, E.ico('noticia'), 'Medios') + destino(2, I_WEB, 'Web') + destino(3, E.ico('redes'), 'Redes') +

      '<span class="en-fmt"><i class="en-fb en-fb--b"><b>B</b></i><i class="en-fb en-fb--i"><b>I</b></i><i class="en-fb en-fb--q">' + I_CITA + '</i><i class="en-fb en-fb--l">' + I_LISTA + '</i></span>' +
      '<span class="en-sw"><span class="en-sw__f"><b>Medios</b><b>Tu público</b></span><span class="en-sw__p"><span class="en-sw__f"><b>Medios</b><b>Tu público</b></span></span></span>' +
      '<span class="en-env"><span class="e-btn en-env__b"><span class="en-env__a">Enviar' + E.ico('envio') + '</span><span class="en-env__on">Enviar' + E.ico('envio') + '</span></span></span>' +

      '<i class="e-onda en-onda en-onda--1"></i><i class="e-onda en-onda en-onda--2"></i>' +
      '<span class="en-cx"><span class="en-cy">' + E.cursor + '</span></span>' +
    '</div>';

  E.registrar('noticias', {
    fases: [4400, 4600, 4700],
    pausa: 2600,
    html: html,
    entrar: function (f, api) {
      var c = api.clase;
      /* La misma clase a varios elementos, uno detrás de otro */
      function serie(sel, clase, en, paso) { api.$$(sel).forEach(function (el, i) { c(el, clase, en + i * paso); }); }

      if (f === 1) {
        /* Entra el editor (CSS, con .f1) y baja la barra flotante */
        c('.en-fmt', 'is-on', 140);
        c('.en-env', 'is-on', 240);
        c('.en-com', 'is-fuera', 430);
        c('.en-chip', 'is-on', 620);
        /* Titular en negrita, letra a letra */
        c('.en-fb--b', 'is-on', 680);
        api.escribir('.en-tit', TITULAR, { en: 760, cada: 46, reposo: 240 });
        c('.en-fb--b', 'is-on', 1900, true);
        /* Entradilla y párrafo */
        serie('.en-b1 .en-l', 'is-a', 1960, 170);
        serie('.en-b2 .en-l', 'is-a', 2360, 130);
        /* Cita: el botón de la barra se enciende y aparece el bloque */
        c('.en-fb--q', 'is-on', 2940);
        c('.en-b3', 'is-a', 3040);
        serie('.en-b3 .en-l', 'is-a', 3110, 140);
        c('.en-fb--q', 'is-on', 3700, true);
        /* El comunicado de detrás también se redacta */
        c('.en-com', 'is-escrita', 3260);
        c('.en-cx', 'is-1', 3500);
        c('.en-chip', 'is-guardado', 3880);
      }

      if (f === 2) {
        /* La barra de formato se convierte en el conmutador (CSS, con .f2) y el cursor va a «Tu público» */
        c('.en-sw', 'is-on', 0);
        c('.en-cx', 'is-2', 220);
        api.clic('.e-cur', 1040, '.en-onda--1');
        c('.en-sw', 'is-b', 1110);
        /* El documento se desdobla: el editor se va a la izquierda y la versión para medios sale por la derecha
           (tapa el comunicado, que se recoge detrás cuando ya no se ve) */
        c('.en-doc', 'is-izq', 1180);
        c('.en-ver', 'is-fuera', 1180);
        c('.en-doc', 'is-alza', 1180);
        c('.en-com', 'is-fuera', 2300, true);
        c('.en-cx', 'is-3', 1520);
        /* Se marcan los fragmentos… */
        serie('.en-b1 .en-l', 'is-m', 1640, 75);
        serie('.en-b2 .en-l', 'is-m', 1790, 75);
        serie('.en-b3 .en-l', 'is-m', 2015, 75);
        /* …y se reescriben, bloque a bloque */
        serie('.en-b1 .en-l', 'is-b', 2200, 110);
        serie('.en-b2 .en-l', 'is-b', 2460, 90);
        c('.en-img', 'is-on', 2620);
        c('.en-b3', 'is-b', 2860);
        serie('.en-b3 .en-l', 'is-b', 2900, 110);
        c('.en-chip', 'is-2', 3380);
        c('.en-env', 'is-lista', 3680);
        c('.en-cx', 'is-4', 4250);
      }

      if (f === 3) {
        api.clic('.e-cur', 430, '.en-onda--2');
        c('.en-env', 'is-pulsada', 440);
        c('.en-env', 'is-pulsada', 640, true);
        /* Se retira la barra, vuelve la versión de medios y la nota se pliega y se recoge */
        c('.en-sw', 'is-fuera', 580);
        c('.en-env', 'is-fuera', 700);
        c('.en-ver', 'is-fuera', 600, true);
        c('.en-doc', 'is-alza', 600, true);
        c('.en-cx', 'is-5', 720);
        c('.en-doc', 'is-plegada', 980);
        c('.en-doc', 'is-origen', 1280);
        /* Entran los destinos mientras la nota se recoge, y se tienden las líneas */
        serie('.en-nodo', 'is-on', 1120, 90);
        serie('.en-via', 'is-on', 1820, 100);
        /* Sale una copia hacia cada destino, que confirma al recibirla */
        [0, 1, 2].forEach(function (i) {
          var t = 2300 + i * 320;
          c('.en-doc', 'is-e' + (i + 1), t - 40);
          c('.en-tok--' + (i + 1), 'is-on', t);
          c('.en-traza--' + (i + 1), 'is-on', t);
          c('.en-nodo--' + (i + 1), 'is-ok', t + 620);
          c('.en-nodo--' + (i + 1) + ' .e-ok', 'is-on', t + 640);
        });
        c('.en-chip', 'is-3', 3800);
        c('.en-red', 'is-viva', 4100);
      }
    }
  });
})();
/* Escena «articulos» — servicio 02 · Artículos y entrevistas.
   Una pieza larga que se compone (fase 1), gana una entrevista (fase 2) y pasa la revisión (fase 3).
   El cursor es el hilo: trae la foto, pone a grabar, lleva la cita al artículo y repasa el texto.
   Todo el movimiento es CSS (assets/css/escenas/articulos.css); aquí solo se decide cuándo pasa cada cosa. */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;
  var ico = E.ico;

  /* Párrafo de líneas simuladas: cada línea crece desde la izquierda, una detrás de otra */
  function par(clase, anchos) {
    var h = '<div class="ea-par ' + clase + '">';
    for (var i = 0; i < anchos.length; i++) h += '<i class="e-sk" style="--w:' + anchos[i] + '%;--i:' + i + '"></i>';
    return h + '</div>';
  }
  /* Línea del primer párrafo: nace a todo el ancho de la página (--w0) y se recoge a su columna (--w1) cuando llega la foto */
  function ancha(i, w0, w1) { return '<i class="e-sk ea-ancha" style="--w0:' + w0 + 'em;--w1:' + w1 + 'em;--i:' + i + '"></i>'; }

  /* Forma de onda de la grabadora: alto máximo, compás y desfase de cada barra (fijos: nada al azar) */
  var ALTO = [.34, .58, .86, .46, 1, .66, .4, .9, .56, .78, .36, 1, .62, .84, .44, .7, .94, .5, .76, .38, .6, .3];
  var COMPAS = [.52, .7, .46, .62, .8, .5, .66, .58, .74, .48, .64, .56, .72, .6, .5, .68, .54, .76, .47, .63, .57, .71];
  function ondas() {
    var h = '';
    for (var i = 0; i < ALTO.length; i++) h += '<i style="--h:' + ALTO[i] + ';--t:' + COMPAS[i] + 's;--d:-' + (i * .13 % .9).toFixed(2) + 's"></i>';
    return h;
  }

  /* La cita destacada: la misma pieza viaja (suelta) y se queda (dentro del artículo) */
  var COMILLA = 'M0 11C0 4.5 4 1 10 0l.8 2.2C7.6 3.2 5.8 4.9 5.4 6.02A5 5 0 1 1 0 11Z';
  var CITA =
    '<svg class="ea-com" viewBox="0 0 24 16" aria-hidden="true"><path d="' + COMILLA + '"/><path transform="translate(13.2)" d="' + COMILLA + '"/></svg>' +
    '<p class="ea-frase">Damos voz a<br>tu empresa.</p>' +
    '<span class="ea-autor"><i></i><i class="e-sk"></i></span>';
  var FOTO = '<img src="assets/img/s-entrevista.jpg" width="960" height="640" alt="" style="object-position:62% 32%">';

  function punto(n, rotulo) {
    return '<div class="ea-chk ea-chk--' + n + '"><span class="ea-chk__c">' + E.ok + '</span><b class="e-txt">' + rotulo + '</b><i class="e-sk"></i></div>';
  }

  E.registrar('articulos', {
    fases: [4600, 4800, 4800],
    pausa: 2600,
    html:
      '<div class="ea">' +

        /* Plano del artículo: de cerca en la fase 1; en la 2 se aleja y se aparta para dejar sitio a la grabadora */
        '<div class="ea-plano">' +
          /* El artículo: una ventana con la página dentro (la página es más larga que la ventana y se desplaza) */
          '<div class="e-win ea-win">' +
            '<div class="e-win__bar ea-bar"><i></i><i></i><i></i>' +
              '<b class="ea-estado"><span class="ea-estado__r"><span><i></i>Borrador</span><span><i></i>Versión final</span></span></b>' +
              '<span class="ea-lee"></span>' +
            '</div>' +
            '<div class="ea-vista"><div class="ea-pag">' +
              '<i class="e-caret ea-cur0"></i>' +
              '<div class="ea-kick"><span class="e-pill">' + ico('noticia') + 'Artículo</span></div>' +
              '<div class="ea-tit"><i class="ea-tl ea-tl--1"></i><i class="ea-sub ea-sub--1"></i><i class="ea-tl ea-tl--2"></i><i class="ea-sub ea-sub--2"></i></div>' +
              '<div class="ea-firma"><i class="ea-av"></i><i class="e-sk e-sk--o" style="--w:5.2em"></i><i class="e-sk" style="--w:3em"></i></div>' +
              '<div class="ea-col ea-col--a">' +
                '<i class="ea-sitio"></i>' +
                '<div class="ea-cita"><i class="ea-visto"></i>' + CITA + '</div>' +
                '<div class="ea-flujo">' +
                  /* Primer párrafo: tres líneas a todo el ancho que se recogen en cinco de columna al llegar la foto.
                     La segunda es la que en la fase 3 se tacha y se reescribe. */
                  '<div class="ea-par ea-par--fin ea-p1">' +
                    ancha(0, 20.4, 9.6) +
                    '<span class="ea-edita">' + ancha(1, 19.2, 8.8) + '<i class="ea-raya"></i><i class="ea-nueva"></i></span>' +
                    ancha(2, 12.8, 9.6) +
                    '<i class="e-sk ea-cabe" style="--w:86%;--i:0"></i><i class="e-sk ea-cabe" style="--w:64%;--i:1"></i>' +
                  '</div>' +
                  par('ea-par--fin ea-p2', [100, 94, 88, 52]) +
                  '<i class="ea-lad ea-l1"></i>' +
                  par('ea-p3', [100, 90, 100, 95, 60]) +
                  par('ea-p4', [100, 88, 96]) +
                '</div>' +
              '</div>' +
              '<div class="ea-col ea-col--b">' +
                '<i class="ea-hueco"></i>' +
                '<div class="ea-foto">' + FOTO + '</div>' +
                '<div class="ea-flujo">' +
                  par('ea-par--fin ea-p5', [96, 100, 90, 100, 70]) +
                  par('ea-par--fin ea-p6', [100, 92, 100, 58]) +
                  '<i class="ea-lad ea-l2"></i>' +
                '</div>' +
              '</div>' +
            '</div></div>' +
          '</div>' +
          /* La foto de la entrevista, mientras el cursor la trae */
          '<div class="ea-vf"><div class="ea-vf__in">' + FOTO + '</div></div>' +
        '</div>' +

        /* La grabadora de la entrevista */
        '<div class="e-card ea-rec">' +
          '<span class="ea-tc"><i></i><b>00:00</b></span>' +
          '<div class="ea-rec__cab">' +
            '<span class="ea-mic">' + ico('micro') + '</span>' +
            '<span class="ea-ondas">' + ondas() + '</span>' +
          '</div>' +
          '<div class="ea-quien">' +
            '<span class="ea-quien__av">' + ico('persona') + ico('caja') + ico('grupo') + '</span>' +
            '<span class="ea-quien__n"><span class="ea-quien__r"><span>Directivos</span><span>Técnicos</span><span>Equipos</span></span></span>' +
            '<span class="ea-quien__p"><i></i><i></i><i></i></span>' +
          '</div>' +
          '<div class="ea-pr ea-pr--p"><b>P</b><span class="ea-pr__l"><i class="e-sk e-sk--o" style="--w:94%"></i><i class="e-sk e-sk--o" style="--w:58%"></i></span></div>' +
          '<div class="ea-pr ea-pr--r"><b>R</b><span class="ea-pr__c"><span class="ea-pr__l"><i class="e-sk" style="--w:82%"></i><i class="e-sk" style="--w:46%"></i></span><p class="e-txt ea-resp"></p></span></div>' +
        '</div>' +

        /* La cita, mientras el cursor la lleva de la grabadora al artículo */
        '<div class="ea-vc"><div class="ea-vc__in">' + CITA + '</div></div>' +

        /* La lista de revisión */
        '<div class="e-card ea-lista">' +
          '<p class="e-mini ea-lista__t">' + ico('lapiz') + 'Revisión</p>' +
          '<span class="ea-lista__b"><i></i></span>' +
          punto(1, 'Titular') + punto(2, 'Citas') + punto(3, 'Estilo') +
        '</div>' +

        /* El sello */
        '<i class="ea-impacto"></i>' +
        '<div class="ea-sello"><span class="ea-sello__in">' + ico('check') + 'Revisado</span></div>' +

        '<i class="e-onda ea-onda ea-onda--1"></i><i class="e-onda ea-onda ea-onda--2"></i>' +
        /* El cursor del kit va dentro de una «mano» que lo lleva: así el clic (scale) no arrastra la posición */
        '<span class="ea-mano"><span class="ea-mano__in">' + E.cursor + '</span></span>' +
      '</div>',

    entrar: function (f, api) {
      var ea = api.$('.ea'), cur = api.$('.e-cur');
      function pon(clase, ms) { api.clase(ea, clase, ms); }
      function quita(clase, ms) { api.clase(ea, clase, ms, true); }
      function visto(n, ms) { api.clase('.ea-chk--' + n, 'is-on', ms); api.clase('.ea-chk--' + n + ' .e-ok', 'is-on', ms); pon('is-v' + n, ms); }

      /* 1 · Artículos en profundidad: la página se compone, llega la foto y el texto sigue creciendo hacia abajo */
      if (f === 1) {
        api.clase('.ea-p1', 'is-on', 520);                 /* primer párrafo, a todo el ancho de la página */
        pon('is-trae', 1120);                              /* el cursor entra con la foto cogida */
        pon('is-sobre', 1250);                             /* el texto se recoge en una columna y le abre sitio */
        pon('is-foto', 2000);                              /* la suelta: encaja en su sitio */
        pon('is-c1', 2360);                                /* el cursor se retira */
        pon('is-foto-ok', 2500);
        api.clase('.ea-p2', 'is-on', 2320);
        api.clase('.ea-p5', 'is-on', 2410);
        pon('is-baja', 2560);                              /* la página se desplaza: es una pieza larga */
        api.clase('.ea-l1', 'is-on', 3080);
        api.clase('.ea-p6', 'is-on', 3180);
        api.clase('.ea-p3', 'is-on', 3340);
        api.clase('.ea-l2', 'is-on', 3780);
        api.clase('.ea-p4', 'is-on', 4020);
      }

      /* 2 · Entrevistas: se pregunta, se graba, se transcribe y la mejor respuesta viaja al artículo como cita destacada */
      if (f === 2) {
        var rec = api.$('.ea-rec'), quien = api.$('.ea-quien'), tc = api.$('.ea-tc b');
        pon('is-c2', 200);                                 /* el cursor va al micro */
        api.clase('.ea-pr--p', 'is-on', 540);              /* la pregunta, preparada */
        api.clase('.ea-pr--r', 'is-on', 680);              /* y el sitio de la respuesta */
        api.clic(cur, 980, '.ea-onda--1');
        api.clase(rec, 'is-rec', 1060);                    /* grabando */
        pon('is-c2b', 1260);
        api.clase('.ea-pr--r', 'is-voz', 1400);            /* la respuesta se transcribe */
        api.escribir('.ea-resp', 'Damos voz a tu empresa.', { en: 1500, cada: 40, reposo: 300 });
        api.clase(quien, 'is-2', 1700);                    /* Directivos → Técnicos → Equipos */
        api.clase(quien, 'is-3', 2760);
        api.texto(tc, '00:01', 2060);
        api.texto(tc, '00:02', 3060);
        api.texto(tc, '00:03', 4060);
        pon('is-c3', 2640);                                /* el cursor va a la respuesta */
        pon('is-elige', 2760);                             /* la respuesta queda señalada */
        api.clic(cur, 3300, '.ea-onda--2');
        pon('is-coge', 3360);                              /* se convierte en cita y se levanta */
        pon('is-abre', 3480);                              /* el artículo le abre sitio */
        pon('is-lleva', 3540);                             /* viaja con el cursor */
        pon('is-cita', 4380);                              /* encaja en la columna */
        pon('is-c4', 4620);
        pon('is-cita-ok', 4700);                           /* ya es parte de la página (antes de que esta vuelva arriba) */
      }

      /* 3 · Un mensaje periodístico de calidad: repaso del titular, de la cita y del estilo, y sello */
      if (f === 3) {
        quita('is-baja', 0);                               /* de vuelta al principio de la pieza */
        pon('is-c5', 320);
        pon('is-marca', 1080);                             /* el marcador subraya el titular */
        visto(1, 1640);
        pon('is-c6', 1780);                                /* la cita */
        pon('is-verifica', 2060);
        visto(2, 2420);
        pon('is-c7', 2480);                                /* una línea se tacha... */
        pon('is-tacha', 2900);
        pon('is-nueva', 3300);                             /* ...y se reescribe */
        visto(3, 3760);
        pon('is-c8', 3700);                                /* el cursor se va */
        pon('is-sello', 4000);                             /* cae el sello */
        pon('is-golpe', 4270);
        pon('is-final', 4320);                             /* «Borrador» → «Versión final» */
      }
    }
  });
})();
/* Escena «redes» (servicio 03 · Redes sociales profesionales): del calendario a la publicación y a la conversación.
   1 · Calendario de publicaciones: el mes se dibuja, caen las publicaciones y un borrador se arrastra hasta su día.
   2 · Diseño y redacción de contenidos: ese día se abre y es el editor: se compone la pieza, se prueba el color y se escribe el pie.
   3 · Seguimiento de la interacción: la misma pieza, ya publicada en el móvil, recibe reacciones y comentarios, y se responde.
   Estilos en assets/css/escenas/redes.css. Todo sale del reloj del motor (api): ni temporizadores ni estado propio. */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;
  var ico = E.ico;

  /* --- Calendario: cinco semanas. La casilla 18 (viernes de la tercera semana) es la que se elige --- */
  var META = 18, HOY = 9, PASO = [26, 25];        /* elegida · hoy · casillas que sobrevuela el borrador */
  var PUBLIS = { 2: ['noticia', ''], 4: ['redes', 'a'], 7: ['video', ''], 10: ['noticia', 'a'], 15: ['redes', ''], 21: ['megafono', 'a'], 24: ['video', ''], 30: ['noticia', ''], 32: ['redes', 'a'] };
  function calendario() {
    var h = '', orden = 0;
    for (var k = 0; k < 35; k++) {
      var r = Math.floor(k / 7), c = k % 7;
      var dia = k < 2 ? 29 + k : (k > 32 ? k - 32 : k - 1);
      var cls = 'er-d' + (k < 2 || k > 32 ? ' er-d--f' : '') + (c > 4 ? ' er-d--o' : '') + (k === META ? ' er-d--meta' : '') + (k === PASO[0] ? ' er-d--p1' : '') + (k === PASO[1] ? ' er-d--p2' : '') + (k === HOY ? ' er-d--hoy' : '');
      h += '<span class="' + cls + '" style="--r:' + r + ';--c:' + c + '"><b>' + dia + '</b>';
      if (PUBLIS[k]) h += '<span class="er-p' + (PUBLIS[k][1] ? ' er-p--' + PUBLIS[k][1] : '') + '" style="--j:' + (orden++) + '">' + ico(PUBLIS[k][0]) + '<i></i></span>';
      if (k === META) h += '<i class="er-hueco"></i><i class="er-aro"></i><span class="er-plan">' + ico('lapiz') + '<i></i></span>';
      h += '</span>';
    }
    return h;
  }
  function semana() {
    var d = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], h = '';
    for (var i = 0; i < 7; i++) h += '<b style="--c:' + i + '">' + d[i] + '</b>';
    return h;
  }
  function likes() {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<span class="er-like er-like--' + i + '">' + ico('like') + '</span>';
    return h;
  }
  function ondas() {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<i class="e-onda er-onda er-onda--' + i + '"></i>';
    return h;
  }

  var HTML =
    '<div class="er">' +
      /* 1 · El calendario del mes */
      '<div class="e-win er-cal">' +
        '<div class="e-win__bar"><i></i><i></i><i></i><b>Calendario</b><span class="er-cal__nav"><i></i><i></i></span></div>' +
        '<div class="er-sem">' + semana() + '</div>' +
        '<div class="er-dias">' + calendario() + '</div>' +
      '</div>' +
      /* El borrador que se arrastra hasta su día */
      '<div class="e-card er-bor"><span class="er-bor__ic">' + ico('lapiz') + '</span><b class="e-mini er-bor__t">Borrador</b><i class="e-sk er-bor__l"></i></div><i class="er-bor-hueco"></i>' +
      '<span class="e-tag er-tag er-tag--plan">' + ico('check') + 'Planificado</span>' +
      /* 2 · El editor de la publicación (crece desde la casilla elegida) */
      '<div class="e-win er-ed">' +
        '<div class="e-win__bar"><i></i><i></i><i></i><b>Publicación</b></div>' +
        '<div class="er-lienzo"></div>' +
        '<div class="er-tb"><i class="er-mu er-mu--1" style="--i:0"></i><i class="er-mu er-mu--2" style="--i:1"></i><i class="er-mu er-mu--3" style="--i:2"></i><i class="er-anillo"></i><i class="er-tb__raya"></i><b class="er-tb__aa">Aa</b></div>' +
        '<b class="e-mini er-col__t">Texto</b>' +
        '<div class="er-pie"><i class="er-l er-l--1"></i><i class="er-l er-l--2"></i><i class="er-l er-l--3"></i><i class="er-car"></i></div>' +
        '<b class="e-mini er-col__t er-col__t--f">Fecha</b>' +
        '<div class="er-fecha">' + ico('evento') + '<b>Vie · 10:00</b></div>' +
        '<span class="e-btn er-prog"><span class="er-prog__a">' + ico('evento') + 'Programar</span><span class="er-prog__b">' + E.ok + 'Programado</span></span>' +
      '</div>' +
      /* 3 · El móvil donde queda publicada */
      '<div class="er-tel">' +
        '<i class="er-tel__notch"></i>' +
        '<span class="er-tel__av">' + ico('timon') + '</span>' +
        '<i class="e-sk e-sk--o er-tel__l er-tel__l--1"></i><i class="e-sk er-tel__l er-tel__l--2"></i>' +
        '<span class="er-acc er-acc--like">' + ico('like') + '</span>' +
        '<span class="er-acc er-acc--com">' + ico('coment') + '<i class="er-dot"></i></span>' +
        '<span class="er-acc er-acc--env">' + ico('envio') + '</span>' +
        '<i class="e-sk e-sk--o er-tel__p er-tel__p--1"></i><i class="e-sk er-tel__p er-tel__p--2"></i><i class="e-sk er-tel__p er-tel__p--3"></i>' +
      '</div>' +
      /* La pieza: se compone en el editor y vuela al móvil */
      '<div class="er-pieza"><div class="er-pieza__in">' +
        '<img class="er-foto" src="assets/img/puerto-buque.webp" width="640" height="478" alt="" decoding="async">' +
        '<i class="er-velo"></i>' + likes() + '<i class="er-guia er-guia--v"></i><i class="er-guia er-guia--h"></i>' +
        '<i class="er-arco"></i>' +
        '<span class="er-sello">' + ico('timon') + '</span>' +
        '<div class="er-panel"><b class="er-lema"><span><i>Damos voz</i></span><span><i>a tu empresa.</i></span></b><b class="er-lema er-lema--o" aria-hidden="true"><span><i>Damos voz</i></span><span><i>a tu empresa.</i></span></b><i class="er-sel"><i></i><i></i><i></i><i></i></i></div>' +
      '</div></div>' +
      '<span class="e-tag er-tag er-tag--pub">' + ico('check') + 'Publicado</span>' +
      /* La conversación */
      '<div class="er-com er-com--a"><span class="er-com__av">' + ico('persona') + '</span><div class="er-com__b"><i class="e-sk e-sk--o" style="--w:36%"></i><i class="e-sk" style="--w:94%"></i><i class="e-sk" style="--w:62%"></i><span class="er-com__like">' + ico('like') + '</span></div></div>' +
      '<div class="er-com er-com--b"><span class="er-com__av">' + ico('persona') + '</span><div class="er-com__b"><i class="e-sk e-sk--o" style="--w:44%"></i><i class="e-sk" style="--w:82%"></i></div></div>' +
      '<b class="er-resp">Responder</b>' +
      '<i class="er-hilo"></i>' +
      '<div class="er-rep"><span class="er-rep__av">' + ico('timon') + '</span><div class="er-rep__b"><span class="er-rep__pts"><i></i><i></i><i></i></span><i class="er-rl er-rl--1"></i><i class="er-rl er-rl--2"></i><i class="er-rcar"></i><span class="er-rep__ok">' + E.ok + '</span></div></div>' +
      ondas() +
      E.cursor +
    '</div>';

  E.registrar('redes', {
    fases: [4200, 4800, 4800],
    pausa: 2600,
    html: HTML,
    entrar: function (f, api) {
      var cur = api.$('.e-cur'), raiz = api.$('.er');

      /* 1 · Calendario de publicaciones (el dibujo del mes y la caída de las publicaciones van por CSS, con .f1) */
      if (f === 1) {
        api.clase(cur, 'is-1', 1150);                       /* el cursor entra y va a por el borrador */
        api.clase(cur, 'is-agarra', 1960);
        api.clase('.er-bor', 'is-cogido', 2000);            /* lo levanta */
        api.clase(cur, 'is-2', 2200);                       /* y lo lleva al viernes */
        api.clase('.er-bor', 'is-viaje', 2200);
        api.clase('.er-d--p1', 'is-paso', 2470);            /* las casillas por las que pasa se encienden */
        api.clase('.er-d--p1', 'is-paso', 2700, true);
        api.clase('.er-d--p2', 'is-paso', 2640);
        api.clase('.er-d--p2', 'is-paso', 2880, true);
        api.clase('.er-d--meta', 'is-diana', 2760);         /* el día se ofrece */
        api.clase('.er-bor', 'is-suelto', 3120);            /* lo suelta: el borrador se hace pastilla */
        api.clase(cur, 'is-agarra', 3120, true);
        api.clase('.er-d--meta', 'is-dentro', 3160);
        api.clase('.er-onda--1', 'is-on', 3180);
        api.clase('.er-tag--plan', 'is-on', 3420);
        api.clase(cur, 'is-3', 3540);
      }

      /* 2 · Diseño y redacción (el editor crece desde la casilla y la pieza se compone por CSS, con .f2) */
      if (f === 2) {
        api.clase(cur, 'is-3b', 120);                       /* se aparta mientras el editor se abre */
        api.clase(cur, 'is-4', 1400);                       /* prueba el segundo color */
        api.clic(cur, 2030, '.er-onda--2');
        api.clase(raiz, 'is-c2', 2100);
        api.clase(cur, 'is-5', 2380);                       /* y se queda con el tercero */
        api.clic(cur, 2760, '.er-onda--3');
        api.clase(raiz, 'is-c3', 2830);
        api.clase(raiz, 'is-pie', 2950);                    /* se escribe el pie */
        api.clase(cur, 'is-6', 3150);
        api.clase(raiz, 'is-pie-fin', 4070);
        api.clase('.er-prog', 'is-sobre', 3860);            /* el botón reacciona al acercarse el cursor */
        api.clic(cur, 4060, '.er-onda--4');                 /* Programar */
        api.clase('.er-prog', 'is-pulsado', 4070);
        api.clase('.er-prog', 'is-pulsado', 4230, true);
        api.clase(raiz, 'is-prog', 4150);
        api.clase('.er-prog .e-ok', 'is-on', 4230);
      }

      /* 3 · Seguimiento de la comunidad (el paso del editor al móvil va por CSS, con .f3) */
      if (f === 3) {
        api.clase(cur, 'is-7', 60);
        api.clase('.er-tag--pub', 'is-on', 720);
        api.clase(raiz, 'is-likes', 960);                   /* reacciones */
        api.clase(raiz, 'is-act', 1120);
        api.clase('.er-acc--com', 'is-ping', 1140);         /* cada comentario que entra hace saltar el icono */
        api.clase('.er-acc--com', 'is-ping', 1560, true);
        api.clase('.er-acc--com', 'is-ping', 1590);
        api.clase('.er-com--a', 'is-on', 1160);             /* dos comentarios */
        api.clase('.er-com--b', 'is-on', 1600);
        api.clase('.er-resp', 'is-on', 1880);
        api.clase(cur, 'is-8', 2000);                       /* Responder */
        api.clase('.er-resp', 'is-sobre', 2480);            /* el enlace se subraya al acercarse el cursor */
        api.clic(cur, 2640, '.er-onda--5');
        api.clase(raiz, 'is-rep', 2720);
        api.clase(raiz, 'is-esc', 3300);                    /* la respuesta se escribe */
        api.clase(raiz, 'is-esc-fin', 4130);
        api.clase('.er-rep__ok .e-ok', 'is-on', 4160);
        api.texto('.er-resp', 'Respondido', 4160);
        api.clase('.er-resp', 'is-hecho', 4160);
        api.clase(cur, 'is-9', 4200);
        api.clase('.er-com--a', 'is-gusta', 4340);
      }
    }
  });
})();
/* Escena «video» (04 · Vídeo marketing): un editor de vídeo en plano fijo, monitor arriba y línea de tiempo abajo.
   Lo que se añade al montaje aparece siempre en la línea de tiempo a la altura del cabezal.
   F1 Presentación corporativa: reproducir, entra la mosca, se coloca el rótulo y se pone la transición en el corte.
   F2 Explicación de procesos: el cabezal cruza la transición (cortinilla) y el cursor dibuja el esquema 1 → 2 → 3;
      abajo crecen el bloque de gráficos y la locución.
   F3 Eventos y proyectos destacados: multicámara (cada cambio de plano deja un corte y un marcador) y exportación.
   Todo cuelga del reloj del motor (api.clase / api.texto): ningún temporizador propio. */
(function () {
  'use strict';
  if (!window.Escenas) return;
  var E = window.Escenas;

  /* Duraciones (ms). El cabezal recorre cada clip en lo que dura su fase (la primera, desde que se pulsa reproducir) */
  var F1 = 4600, F2 = 4500, F3 = 4800, PLAY = 600;
  /* Ancho de cada clip en la línea de tiempo (em): proporcional a lo que tarda el cabezal en cruzarlo */
  var C1 = 10.5, C2 = 11.81, C3 = 12.59;
  /* Instantes del guion que también fijan posiciones en la línea de tiempo */
  var ROTULO = 1620;                              /* F1: se coloca el rótulo */
  var N1 = 950, N2 = 1590, N3 = 2230, FIN_ESQ = 4250;   /* F2: pasos del esquema y su salida */
  var LLAMADA = 2840;                             /* F2: llamada sobre la grúa */
  var VOZ0 = 600, VOZ1 = 4300;                    /* F2: locución */
  var CAM2 = 800, CAM3 = 1420;                    /* F3: cambios de cámara */
  var DEST = CAM2 + 170;                          /* F3: entra la etiqueta «Destacado» */
  var EXPORTA = 2960, CARGA = 1360;               /* F3: arranca la exportación y lo que tarda */

  function img(n) { return '<img src="assets/img/' + n + '.webp" alt="" decoding="async" draggable="false">'; }
  function veces(s, n) { var r = ''; while (n--) r += s; return r; }
  function tira(foto, n) { return veces('<i class="ev-fot">' + img(foto) + '</i>', n); }
  function em(v) { return v.toFixed(2) + 'em'; }
  function dd(n) { return (n < 10 ? '0' : '') + n; }
  /* Código de tiempo mm:ss:ff (25 fotogramas por segundo) */
  function codigo(ms) { var s = Math.floor(ms / 1000); return '00:' + dd(s) + ':' + dd(Math.floor((ms - s * 1000) / 40)); }
  /* El código de tiempo corre de «desde» a «hasta» (ms de vídeo) a partir del instante «en» de la fase */
  function reloj(api, el, desde, hasta, en) {
    var dur = hasta - desde, paso = 120;
    for (var t = paso; t < dur; t += paso) api.texto(el, codigo(desde + t), en + t);
    api.texto(el, codigo(hasta), en + dur);
  }
  /* Tanto por ciento de la exportación: los mismos tramos que la barra (@keyframes ev-carga) */
  var TRAMOS = [[0, 0], [0.3, 44], [0.56, 61], [1, 100]];
  function carga(api, el, en, dur) {
    var pasos = 34;
    for (var k = 1; k <= pasos; k++) {
      var p = k / pasos, v = 100;
      for (var i = 1; i < TRAMOS.length; i++) {
        if (p <= TRAMOS[i][0]) { v = TRAMOS[i - 1][1] + (TRAMOS[i][1] - TRAMOS[i - 1][1]) * (p - TRAMOS[i - 1][0]) / (TRAMOS[i][0] - TRAMOS[i - 1][0]); break; }
      }
      api.texto(el, Math.round(v) + ' %', en + dur * p);
    }
  }

  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 5.2v13.6a.9.9 0 0 0 1.37.77l10.9-6.8a.9.9 0 0 0 0-1.54L9.57 4.43a.9.9 0 0 0-1.37.77Z"/></svg>';
  var PAUSA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.2" y="4.6" width="4.2" height="14.8" rx="1.1"/><rect x="13.6" y="4.6" width="4.2" height="14.8" rx="1.1"/></svg>';
  var TRANS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.2v11.6a.8.8 0 0 0 1.3.63L12 13.2v-2.4L5.8 5.57a.8.8 0 0 0-1.3.63ZM19.5 6.2v11.6a.8.8 0 0 1-1.3.63L12 13.2v-2.4l6.2-5.23a.8.8 0 0 1 1.3.63Z"/></svg>';
  /* Bloque de rótulo de la pista de gráficos: relleno que crece con el cabezal y la raya del texto */
  var ROT = '<i class="ev-blo__f"></i><i class="ev-blo__r"></i>';

  /* Un clip de la pista de vídeo: tira de fotogramas y rótulo */
  function clip(n, foto, rotulo, izq, ancho, extra) {
    return '<span class="ev-clip ev-c' + n + '" style="left:' + em(izq + 0.08) + ';width:' + em(ancho - 0.16) + '">' +
      '<span class="ev-clip__in">' + tira(foto, 3) + (extra || '') + '</span><b>' + rotulo + '</b></span>';
  }
  /* Paso del esquema: la ficha blanca y, encima, su versión encendida (azul) que se funde al explicarlo */
  function nodo(n) { return '<span class="ev-nodo ev-n' + n + '"><b>' + n + '</b><i><b>' + n + '</b></i></span>'; }
  function cam(n, foto) { return '<span class="ev-cam ev-cam' + n + '" style="--i:' + (n - 1) + '"><span class="ev-cam__c"><span class="ev-cam__f">' + img(foto) + '</span><b>' + n + '</b></span></span>'; }
  function seg(n, foto, izq, cuantas) { return '<span class="ev-seg ev-seg' + n + '" style="left:' + em(izq - 0.08) + '">' + tira(foto, cuantas) + '</span>'; }

  var HTML =
    '<div class="ev">' +
      /* --- Monitor --- */
      '<div class="e-card ev-mon">' +
        '<div class="ev-pic">' +
          '<div class="ev-shot ev-s1">' + img('equipo-1100') +
            '<i class="ev-guias"><i></i><i></i></i>' +
            '<div class="ev-lt">' +
              '<i class="ev-lt__b"></i>' +
              '<span class="ev-lt__m"><span class="ev-lt__p1"><b>Presentación corporativa</b></span></span>' +
              '<span class="ev-lt__m"><span class="ev-lt__p2"><i>Damos voz a tu empresa.</i></span></span>' +
              '<span class="ev-lt__sel"><i></i><i></i></span>' +
            '</div>' +
          '</div>' +
          '<div class="ev-shot ev-s2"><div class="ev-s2__in">' + img('terminal-1200') +
            '<div class="ev-esq">' +
              '<svg class="ev-dia" viewBox="0 0 280 148" aria-hidden="true">' +
                '<path class="ev-fl ev-fl1" pathLength="100" d="M64.5 86.5Q92 64 118.5 66.5"/>' +
                '<path class="ev-pt ev-pt1" d="M111.2 69.8l8.1-3.2-7.3-4.7"/>' +
                '<path class="ev-fl ev-fl2" pathLength="100" d="M153.5 69.5Q186 68 208 85.5"/>' +
                '<path class="ev-pt ev-pt2" d="M200.1 84.3l8.5 1.7-3.5-7.9"/>' +
                '<path class="ev-guia" pathLength="100" d="M110.5 30.5 131 26.5"/>' +
              '</svg>' +
              '<span class="ev-mira"></span>' +
              '<span class="ev-nota">' + E.ico('caja') + '<i class="e-sk" style="--w:4.6em"></i><i class="e-sk" style="--w:3em"></i></span>' +
              nodo(1) + nodo(2) + nodo(3) +
            '</div>' +
          '</div></div>' +
          '<div class="ev-shot ev-s3 ev-s3a">' + img('s-eventos') + '</div>' +
          '<div class="ev-shot ev-s3 ev-s3b">' + img('s-entrevistas') + '</div>' +
          '<div class="ev-shot ev-s3 ev-s3c">' + img('s-video') + '</div>' +
          '<i class="ev-flash"></i>' +
          '<i class="ev-corti"><i></i></i>' +
          '<i class="ev-dim"></i>' +
          '<span class="ev-dest">' + E.ico('chispa') + 'Destacado</span>' +
          '<span class="ev-bug">' + E.ico('timon') + '</span>' +
          '<span class="ev-play">' + PLAY_SVG + '</span>' +
        '</div>' +
        '<div class="ev-bar">' +
          '<span class="ev-pp"><span class="ev-pp__a">' + PLAY_SVG + '</span><span class="ev-pp__b">' + PAUSA_SVG + '</span></span>' +
          '<b class="ev-tc">00:00:00</b>' +
          '<span class="ev-exp"><span>Exportar</span><span class="ev-exp__si">Exportar</span></span>' +
        '</div>' +
      '</div>' +
      /* --- Cámaras del evento (entran en la fase 3) --- */
      cam(1, 's-eventos') + cam(2, 's-entrevistas') + cam(3, 's-video') +
      /* --- Línea de tiempo --- */
      '<div class="e-card ev-tl">' +
        '<div class="ev-cab">' +
          '<span class="ev-cab__v">' + E.ico('video') + '</span>' +
          '<span class="ev-cab__g">' + E.ico('lapiz') + '</span>' +
          '<span class="ev-cab__a">' + E.ico('micro') + '<i class="ev-rec"></i></span>' +
        '</div>' +
        '<div class="ev-lanes">' +
          '<i class="ev-regla"></i>' +
          '<div class="ev-pista ev-v">' +
            clip(1, 'equipo-1100', 'Presentación', 0, C1) +
            clip(2, 'terminal-1200', 'Procesos', C1, C2) +
            clip(3, 's-eventos', 'Eventos', C1 + C2, C3, seg(2, 's-entrevistas', C3 * CAM2 / F3, 6) + seg(3, 's-video', C3 * CAM3 / F3, 3)) +
            '<i class="ev-velo"><i></i></i>' +
            '<span class="ev-tr">' + TRANS_SVG + '<i class="ev-tr__on">' + TRANS_SVG + '</i></span>' +
          '</div>' +
          '<div class="ev-pista ev-g"><i class="ev-blo ev-g1">' + ROT + '</i><i class="ev-blo ev-g2"></i><i class="ev-blo ev-g3">' + ROT + '</i></div>' +
          '<div class="ev-pista ev-a"><span class="ev-voz"></span></div>' +
          '<span class="ev-marca ev-m1"><i>' + E.ico('chispa') + '</i></span>' +
          '<span class="ev-marca ev-m2"><i>' + E.ico('chispa') + '</i></span>' +
          '<i class="ev-ph"></i>' +
        '</div>' +
      '</div>' +
      /* --- Exportación --- */
      '<div class="e-card ev-out">' +
        '<span class="ev-out__ic">' + E.ico('video') + '<span class="ev-out__ok">' + E.ok + '</span></span>' +
        '<span class="ev-out__t">Exportando…</span>' +
        '<span class="ev-out__f"><i class="ev-out__bar"><i></i></i><b class="ev-out__n">0 %</b></span>' +
      '</div>' +
      /* --- Ondas de clic y cursor --- */
      '<i class="e-onda ev-o1"></i><i class="e-onda ev-o2"></i><i class="e-onda ev-o3"></i><i class="e-onda ev-o4"></i><i class="e-onda ev-o5"></i>' +
      '<i class="e-onda ev-o6"></i><i class="e-onda ev-o7"></i><i class="e-onda ev-o8"></i><i class="e-onda ev-o9"></i><i class="e-onda ev-o10"></i>' +
      '<span class="ev-cur">' + E.cursor + '</span>' +
    '</div>';

  E.registrar('video', {
    fases: [F1, F2, F3],
    pausa: 2600,
    html: HTML,
    montar: function (art) {
      /* Lo que depende de los instantes del guion se coloca aquí, para que guion y dibujo no se descuadren */
      var $ = function (s) { return art.querySelector(s); };
      var g1 = $('.ev-g1'), g2 = $('.ev-g2'), g3 = $('.ev-g3'), voz = $('.ev-voz');
      g1.style.left = em(C1 * (ROTULO - PLAY) / (F1 - PLAY));
      g1.style.width = em(C1 * (F1 - ROTULO) / (F1 - PLAY));
      g1.style.setProperty('--dur', (F1 - ROTULO) + 'ms');
      /* Esquema: un tramo por paso, cada uno crece mientras el cabezal lo recorre */
      var pasos = [N1, N2, N3, FIN_ESQ], total = FIN_ESQ - N1, h2 = '';
      for (var k = 0; k < 3; k++) {
        h2 += '<i class="ev-blo__f" style="left:' + ((pasos[k] - N1) / total * 100).toFixed(2) + '%;width:calc(' + ((pasos[k + 1] - pasos[k]) / total * 100).toFixed(2) + '% - ' + (k < 2 ? '.14em' : '0em') +
          ');--dur:' + (pasos[k + 1] - pasos[k]) + 'ms;--en:' + (pasos[k] - N1) + 'ms"></i>';
      }
      g2.style.left = em(C1 + C2 * N1 / F2);
      g2.style.width = em(C2 * total / F2);
      g2.innerHTML = h2;
      g3.style.left = em(C1 + C2 + C3 * DEST / F3);
      g3.style.width = em(C3 * (F3 - DEST) / F3 - 0.08);
      g3.style.setProperty('--dur', (F3 - DEST) + 'ms');
      /* Locución: un bloque que crece con el cabezal y, dentro, barras que brotan cuando pasa por ellas */
      var x0 = C1 + C2 * VOZ0 / F2, ancho = C2 * (VOZ1 - VOZ0) / F2, paso = 0.42, h = '<span class="ev-voz__f"></span>';
      voz.style.left = em(x0);
      voz.style.width = em(ancho);
      voz.style.setProperty('--dur', (VOZ1 - VOZ0) + 'ms');
      voz.style.setProperty('--en', VOZ0 + 'ms');
      for (var i = 0, x = 0.34; x < ancho - 0.3; i++, x += paso) {
        var a = 0.24 + 0.76 * Math.abs(Math.sin(i * 0.9 + 0.4) * Math.sin(i * 0.37 + 1.1)) + (i * 7 % 5) * 0.03;
        h += '<i style="left:' + em(x) + ';height:' + em(Math.min(1, a) * 1.3) + ';--d:' + Math.round(VOZ0 + x / C2 * F2) + 'ms"></i>';
      }
      voz.innerHTML = h;
      $('.ev-m1').style.left = em(C1 + C2 + C3 * CAM2 / F3);
      $('.ev-m2').style.left = em(C1 + C2 + C3 * CAM3 / F3);
      $('.ev-out').style.setProperty('--carga', CARGA + 'ms');
    },
    entrar: function (f, api) {
      /* «cur» es el envoltorio que se mueve; «punta», el cursor del kit, que es quien hace el clic */
      var ev = api.$('.ev'), cur = api.$('.ev-cur'), punta = api.$('.e-cur'), tc = api.$('.ev-tc');
      if (f === 1) {
        /* Reproducir */
        api.clase(cur, 'is-1', 0);
        api.clic(punta, PLAY - 60, '.ev-o1');
        api.clase(ev, 'is-on', PLAY);
        reloj(api, tc, 0, F1 - PLAY, PLAY);
        api.clase('.ev-bug', 'is-on', 1020);
        /* Rótulo: el cursor lo coloca (guías y marco de selección) y entra por capas */
        api.clase(cur, 'is-2', 1000);
        api.clic(punta, ROTULO - 60, '.ev-o2');
        api.clase('.ev-guias', 'is-on', ROTULO - 30);
        api.clase('.ev-lt__sel', 'is-on', ROTULO - 20);
        api.clase('.ev-lt', 'is-on', ROTULO);
        api.clase('.ev-g1', 'is-on', ROTULO);
        api.clase('.ev-cab__g', 'is-on', ROTULO);
        api.clase('.ev-guias', 'is-no', ROTULO + 800);
        api.clase('.ev-lt', 'is-brillo', 2900);
        /* Transición en el corte con el clip siguiente */
        api.clase(cur, 'is-3', 3020);
        api.clase('.ev-lt__sel', 'is-no', 3080);
        api.clic(punta, 3660, '.ev-o3');
        api.clase('.ev-tr', 'is-on', 3720);
        api.clase(cur, 'is-3b', 3980);
      }
      if (f === 2) {
        api.clase(ev, 'is-p2', 0);
        reloj(api, tc, F1 - PLAY, F1 - PLAY + F2, 0);
        api.clase('.ev-tr', 'is-va', 0);
        api.clase('.ev-tr', 'is-va', 760, true);
        api.clase('.ev-cab__a', 'is-on', VOZ0);
        api.clase('.ev-cab__a', 'is-on', VOZ1, true);
        /* El cursor dibuja el esquema: paso, flecha, paso, flecha, paso */
        api.clase(cur, 'is-4', 380);
        api.clic(punta, N1 - 50, '.ev-o4');
        api.clase('.ev-n1', 'is-on', N1);
        api.clase('.ev-g2', 'is-on', N1);
        api.clase(cur, 'is-5', N1 + 60);
        api.clase('.ev-fl1', 'is-on', N1 + 60);
        api.clase('.ev-pt1', 'is-on', N2 - 110);
        api.clic(punta, N2 - 50, '.ev-o5');
        api.clase('.ev-n2', 'is-on', N2);
        api.clase(cur, 'is-6', N2 + 60);
        api.clase('.ev-fl2', 'is-on', N2 + 60);
        api.clase('.ev-pt2', 'is-on', N3 - 110);
        api.clic(punta, N3 - 50, '.ev-o6');
        api.clase('.ev-n3', 'is-on', N3);
        /* Llamada sobre la grúa: el cursor la marca y de la mira sale la nota */
        api.clase(cur, 'is-7', N3 + 70);
        api.clase('.ev-s2', 'is-zoom', 2500);
        api.clic(punta, LLAMADA - 50, '.ev-o7');
        api.clase('.ev-mira', 'is-on', LLAMADA);
        api.clase('.ev-guia', 'is-on', LLAMADA + 140);
        api.clase('.ev-nota', 'is-on', LLAMADA + 300);
        api.clase(cur, 'is-7b', LLAMADA + 300);
        /* La explicación recorre los pasos */
        api.clase('.ev-n1', 'is-luz', 3500);
        api.clase('.ev-n2', 'is-luz', 3740);
        api.clase('.ev-n3', 'is-luz', 3980);
        api.clase('.ev-esq', 'is-sale', FIN_ESQ);
      }
      if (f === 3) {
        api.clase(ev, 'is-p3', 0);
        reloj(api, tc, F1 - PLAY + F2, F1 - PLAY + F2 + F3, 0);
        api.clase('.ev-cam1', 'is-directo', 420);
        /* Multicámara: cada cambio de plano deja un corte y un marcador de destacado */
        api.clase(cur, 'is-8', 240);
        api.clic(punta, CAM2 - 40, '.ev-o8');
        api.clase(ev, 'is-cam2', CAM2);
        api.clase('.ev-cam1', 'is-directo', CAM2, true);
        api.clase('.ev-cam2', 'is-directo', CAM2);
        api.clase('.ev-m1', 'is-on', CAM2 + 90);
        api.clase('.ev-dest', 'is-on', DEST);
        api.clase('.ev-g3', 'is-on', DEST);
        api.clase(cur, 'is-9', CAM2 + 160);
        api.clic(punta, CAM3 - 40, '.ev-o9');
        api.clase(ev, 'is-cam3', CAM3);
        api.clase('.ev-cam2', 'is-directo', CAM3, true);
        api.clase('.ev-cam3', 'is-directo', CAM3);
        api.clase('.ev-m2', 'is-on', CAM3 + 90);
        api.clase('.ev-dest', 'is-otra', CAM3 + 90);
        /* Exportación: el botón se arma, el cursor lo pulsa y de él sale el aviso con el progreso */
        api.clase('.ev-exp', 'is-armado', EXPORTA - 1060);
        api.clase(cur, 'is-10', EXPORTA - 1000);
        api.clic(punta, EXPORTA - 360, '.ev-o10');
        api.clase('.ev-exp', 'is-pulsa', EXPORTA - 360);
        api.clase('.ev-exp', 'is-armado', EXPORTA - 220, true);
        api.clase('.ev-out', 'is-on', EXPORTA - 290);
        api.clase('.ev-out', 'is-va', EXPORTA);
        carga(api, '.ev-out__n', EXPORTA, CARGA);
        api.clase(cur, 'is-11', EXPORTA + 80);
        api.texto('.ev-out__t', 'Exportado', EXPORTA + CARGA);
        api.clase('.ev-out', 'is-ok', EXPORTA + CARGA);
        api.clase('.ev-out .e-ok', 'is-on', EXPORTA + CARGA + 40);
      }
    }
  });
})();
/* Escena «eventos» (servicio 05, Cobertura de eventos sectoriales): de estar en el evento a tener tres piezas publicables.
   Plano: a la izquierda, el visor de una cámara sobre la foto del congreso; a la derecha, la bandeja con tres huecos.
   F1 disparo → la foto sale del visor y se compone la nota de prensa · F2 grabación → los fotogramas llenan el reportaje ·
   F3 foto y cita → el artículo; al acabar, el visor se convierte en megáfono y las tres piezas se abren en abanico.
   Estilos: assets/css/escenas/eventos.css (prefijo ee-). */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;

  var FOTO = '<img src="assets/img/s-eventos.webp" alt="">';
  var COMILLAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 17v-4.2c0-3.3 1.9-5.6 5-6.3l.7 1.9c-1.6.6-2.5 1.7-2.7 3.1H10V17zm9 0v-4.2c0-3.3 1.9-5.6 5-6.3l.7 1.9c-1.6.6-2.5 1.7-2.7 3.1H19V17z"/></svg>';

  /* Línea de texto simulada: crece desde la izquierda cuando su pieza recibe la clase del grupo (t titular, e texto, a cita) */
  function linea(tipo, y, w, d, x) {
    return '<i class="ee-l ee-l--' + tipo + '" style="--y:' + y + 'em;--w:' + w + 'em' + (d ? ';--d:' + d + 's' : '') + (x ? ';--x:' + x + 'em' : '') + '"></i>';
  }
  /* Pieza de la bandeja: tres capas (colocación · golpes y flotación · tarjeta) para que cada movimiento tenga su transform */
  function pieza(n, ico, rotulo, cuerpo) {
    return '<div class="ee-p ee-p' + n + '"><div class="ee-p__m"><div class="e-card ee-p__c">' +
      '<div class="ee-p__h"><span class="ee-p__i">' + E.ico(ico) + '</span><b class="ee-p__t">' + rotulo + '</b></div>' +
      cuerpo + E.ok + '</div></div></div>';
  }
  /* Cosa que sale del visor y vuela hasta su pieza: tres capas (x · y · escala y giro) para que el vuelo haga arco */
  function vuelo(clase, dentro) {
    return '<div class="ee-v ' + clase + '"><div class="ee-v__y"><div class="ee-v__z">' + dentro + '</div></div></div>';
  }
  function repetir(n, fn) { var s = ''; for (var i = 0; i < n; i++) s += fn(i); return s; }

  var camara =
    '<div class="ee-cam"><div class="ee-cam__c">' +
      '<div class="ee-vis">' +
        '<div class="ee-vivo">' + FOTO + '</div>' +
        '<i class="ee-reg"></i>' +
        '<span class="ee-enc"><i></i><i></i><i></i><i></i></span>' +
        '<span class="ee-foco"><i></i><i></i><i></i><i></i><b></b></span>' +
        '<i class="ee-marco"></i>' +
        '<span class="ee-rec"><i></i><b>REC</b></span>' +
        '<span class="ee-tc"><b>0</b><b>0</b><i>:</i><b>0</b><b>0</b><i>:</i><b>0</b><b>0</b></span>' +
        '<i class="ee-flash"></i>' +
      '</div>' +
      '<div class="ee-bar">' +
        '<span class="ee-modo"><i class="ee-modo__p"></i><span class="ee-seg ee-seg--f" data-t="Foto"><b>Foto</b></span><span class="ee-seg ee-seg--v" data-t="Vídeo"><b>Vídeo</b></span></span>' +
        '<span class="ee-disp"><i></i></span>' +
        '<span class="ee-vu">' + E.ico('micro') + '<span class="ee-vu__b">' + repetir(7, function () { return '<i></i>'; }) + '</span></span>' +
      '</div>' +
      '<i class="ee-cam__azul">' + E.ico('megafono') + '</i>' +
    '</div></div>';

  var nota = pieza(1, 'noticia', 'Nota de prensa',
    linea('t', 3.7, 11) + linea('t', 5.2, 7.4, 0.12) +
    '<i class="ee-hue"></i><span class="ee-crop">' + FOTO + '</span>' +
    linea('e', 13.4, 11) + linea('e', 14.6, 7.9, 0.11));

  var reportaje = pieza(2, 'video', 'Reportaje',
    '<div class="ee-vid">' + FOTO + '<i class="ee-vid__r"></i><i class="ee-play"></i><span class="ee-prog"><i></i></span></div>' +
    '<div class="ee-tira"><div class="ee-tira__p">' + repetir(5, function (k) { return '<span class="ee-ft" style="--p:' + (k * 0.22).toFixed(2) + '">' + FOTO + '</span>'; }) + '</div></div>' +
    linea('e', 13.4, 8.6) + linea('e', 14.6, 5.8, 0.11));

  var articulo = pieza(3, 'lapiz', 'Artículo',
    linea('t', 3.7, 10.4) + linea('t', 5.2, 6.6, 0.12) +
    '<i class="ee-hue"></i><span class="ee-mf">' + FOTO + '</span>' +
    linea('e', 7.1, 5.9, 0, 6.1) + linea('e', 8.5, 5.3, 0.09, 6.1) + linea('e', 9.9, 4.1, 0.18, 6.1) +
    '<div class="ee-q">' + linea('a', 0.75, 6.6, 0.1, 3.6) + linea('a', 1.85, 4.6, 0.21, 3.6) + '<span class="ee-com">' + COMILLAS + '</span></div>');

  var megafono =
    '<div class="ee-mega">' +
      '<svg class="ee-olas" viewBox="0 0 30 28" aria-hidden="true">' +
        '<path style="--o:.62;--d:0s" d="M6.85 11.2A5.6 5.6 0 0 1 6.85 16.8"/>' +
        '<path style="--o:.5;--d:.12s" d="M9.45 9.7A8.6 8.6 0 0 1 9.45 18.3"/>' +
        '<path style="--o:.39;--d:.24s" d="M12.05 8.2A11.6 11.6 0 0 1 12.05 19.8"/>' +
        '<path style="--o:.29;--d:.36s" d="M14.64 6.7A14.6 14.6 0 0 1 14.64 21.3"/>' +
        '<path style="--o:.2;--d:.48s" d="M17.24 5.2A17.6 17.6 0 0 1 17.24 22.8"/>' +
        '<path style="--o:.13;--d:.6s" d="M19.84 3.7A20.6 20.6 0 0 1 19.84 24.3"/>' +
        '<path style="--o:.08;--d:.72s" d="M22.44 2.2A23.6 23.6 0 0 1 22.44 25.8"/>' +
      '</svg>' +
      '<i class="ee-mega__h"></i>' +
      '<span class="ee-mega__b">' + E.ico('megafono') + '</span>' +
    '</div>';

  /* Código de tiempo (mm:ss:ff a 25 fotogramas por segundo) entre dos instantes de la fase: solo se toca la cifra que cambia */
  function reloj(api, desde, hasta) {
    var cifras = api.$$('.ee-tc b'), antes = '000000';
    function poner(ms) {
      var s = Math.floor(ms / 1000), f = Math.floor(ms % 1000 / 40);
      var txt = '00' + (s < 10 ? '0' : '') + s + (f < 10 ? '0' : '') + f;
      for (var i = 0; i < 6; i++) if (txt.charAt(i) !== antes.charAt(i)) api.texto(cifras[i], txt.charAt(i), desde + ms);
      antes = txt;
    }
    for (var t = 80; t < hasta - desde; t += 80) poner(t);
    poner(hasta - desde);
  }

  E.registrar('eventos', {
    fases: [4400, 4600, 4800],
    pausa: 2600,
    html:
      '<div class="ee">' +
        '<i class="ee-hueco ee-hueco--1">' + E.ico('noticia') + '</i><i class="ee-hueco ee-hueco--2">' + E.ico('video') + '</i><i class="ee-hueco ee-hueco--3">' + E.ico('lapiz') + '</i>' +
        megafono + camara + nota + reportaje + articulo +
        vuelo('ee-foto', '<span class="ee-crop">' + FOTO + '</span>') +
        repetir(4, function (k) { return vuelo('ee-fr ee-fr--' + (k + 1), '<span class="ee-ft" style="--p:' + (k * 0.22).toFixed(2) + '">' + FOTO + '</span>'); }) +
        vuelo('ee-foto2', '<span class="ee-mf">' + FOTO + '</span>') +
        vuelo('ee-cita', '<span class="ee-com">' + COMILLAS + '</span>') +
        '<i class="e-onda ee-on1"></i><i class="e-onda ee-on2"></i>' +
        E.cursor +
      '</div>',

    entrar: function (f, api) {
      var c = api.clase, k;

      /* F1 · Notas de prensa: enfoca, dispara, la foto sale del visor y cae en la hoja, que se compone a su alrededor */
      if (f === 1) {
        c('.e-cur', 'is-a', 250);
        c('.ee-foco', 'is-busca', 380);
        c('.ee-foco', 'is-fijo', 1090);
        api.clic('.e-cur', 1330, '.ee-on1');
        c('.ee-disp', 'is-pulsa', 1330); c('.ee-disp', 'is-pulsa', 1720, true);
        c('.ee-flash', 'is-on', 1400);
        c('.ee-foto', 'is-vuela', 1450);
        c('.ee-foco', 'is-off', 1500);
        c('.ee-p1', 'is-on', 1600);
        c('.ee-hueco--1', 'is-lleno', 1650);
        c('.ee-p1', 'is-t', 2060);
        c('.ee-p1 .ee-crop', 'is-ya', 2690);
        c('.ee-p1', 'is-golpe', 2700);
        c('.ee-foto', 'is-fin', 2700);
        c('.ee-p1', 'is-e', 2820);
        c('.ee-p1 .e-ok', 'is-on', 3460);
        c('.ee-p1', 'is-hecha', 3460);
        c('.e-cur', 'is-b', 3600);
      }

      /* F2 · Reportajes audiovisuales: pasa a vídeo, graba (REC, código de tiempo, niveles) y los fotogramas llenan la tira */
      if (f === 2) {
        api.clic('.e-cur', 120, '.ee-on2');
        c('.ee-cam', 'is-video', 190);
        c('.e-cur', 'is-c', 520);
        api.clic('.e-cur', 1150, '.ee-on1');
        c('.ee-disp', 'is-pulsa', 1150); c('.ee-disp', 'is-pulsa', 1540, true);
        c('.ee-cam', 'is-rec', 1220);
        c('.ee-cam', 'is-tc', 1220);
        reloj(api, 1220, 3120);
        c('.ee-p2', 'is-on', 1350);
        c('.ee-hueco--2', 'is-lleno', 1400);
        c('.ee-p2', 'is-graba', 1580);
        var fr = api.$$('.ee-fr'), ft = api.$$('.ee-p2 .ee-ft');
        /* el primero va al hueco del fondo y los demás hacen cola detrás */
        for (k = 0; k < 4; k++) {
          c(fr[3 - k], 'is-vuela', 1560 + k * 215);
          c(ft[3 - k], 'is-ya', 2310 + k * 215);
          c(fr[3 - k], 'is-fin', 2320 + k * 215);
        }
        api.clic('.e-cur', 3060, '.ee-on1');
        c('.ee-disp', 'is-pulsa', 3060); c('.ee-disp', 'is-pulsa', 3450, true);
        c('.ee-cam', 'is-rec', 3120, true);
        c('.ee-p2', 'is-play', 3240);
        c('.ee-p2', 'is-e', 3480);
        c('.ee-p2 .e-ok', 'is-on', 3800);
        c('.ee-p2', 'is-hecha', 3800);
        c('.e-cur', 'is-fuera', 3980);
      }

      /* F3 · Artículos sobre tu participación: la foto y una cita llegan al artículo; después, el visor se hace megáfono */
      if (f === 3) {
        c('.ee-p3', 'is-on', 40);
        c('.ee-hueco--3', 'is-lleno', 90);
        c('.ee-foco', 'is-otra', 300);
        c('.ee-p3', 'is-t', 380);
        c('.ee-foto2', 'is-vuela', 520);
        c('.ee-cam', 'is-voz', 980); c('.ee-cam', 'is-voz', 1560, true);
        c('.ee-cita', 'is-vuela', 1120);
        c('.ee-p3 .ee-mf', 'is-ya', 1380);
        c('.ee-p3', 'is-golpe', 1400);
        c('.ee-foto2', 'is-fin', 1420);
        c('.ee-p3', 'is-e', 1440);
        c('.ee-p3 .ee-com', 'is-ya', 1930);
        c('.ee-p3', 'is-q', 1960);
        c('.ee-cita', 'is-fin', 1970);
        c('.ee-p3 .e-ok', 'is-on', 2480);
        c('.ee-p3', 'is-hecha', 2480);
        /* Final: el visor se encoge hasta ser el megáfono, las piezas ocupan su sitio en abanico y el megáfono emite */
        c('.ee-cam', 'is-pre', 2800);
        c('.ee-cam', 'is-mega', 2980);
        c('.ee-p1', 'is-abre', 3080);
        c('.ee-p2', 'is-abre', 3170);
        c('.ee-p3', 'is-abre', 3260);
        c('.ee-mega', 'is-on', 3680);
        c('.ee-cam', 'is-ida', 3700);
        c('.ee-mega', 'is-emite', 4020);
        c('.ee-p1', 'is-ola', 4260);
        c('.ee-p2', 'is-ola', 4390);
        c('.ee-p3', 'is-ola', 4520);
      }
    }
  });
})();
/* Escena «web» · servicio 06 «Actualización web y newsletters».
   F1 Noticias y artículos para tu web: se redactan y publican dos piezas, que entran en la sección «Noticias» de la web.
   F2 Boletines corporativos periódicos: las piezas de la web montan el boletín, con sus ediciones anteriores detrás.
   F3 Newsletters a clientes, colaboradores o proveedores: el boletín se ensobra y sale hacia los tres.
   Estilos: assets/css/escenas/web.css (prefijo ew-). */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;

  function foto(nombre, pos) {
    return '<img src="assets/img/' + nombre + '.webp" alt="" decoding="async"' + (pos ? ' style="object-position:' + pos + '"' : '') + '>';
  }
  /* Tarjeta de noticia: foto, antetítulo y dos líneas. ante: texto, '' (se escribe después) o null (hueco).
     Las nuevas llevan la etiqueta «Nuevo» */
  function tarjeta(img, ante, nuevo) {
    return '<div class="ew-t">' +
      '<span class="ew-t__f">' + img + '</span>' +
      (ante == null ? '<i class="e-sk e-sk--a ew-t__k0"></i>' : '<b class="ew-t__k">' + ante + '</b>') +
      '<i class="e-sk e-sk--o" style="--w:90%"></i><i class="e-sk" style="--w:56%"></i>' +
      (nuevo ? '<b class="ew-t__n">Nuevo</b>' : '') +
    '</div>';
  }
  /* Copia de la foto de una tarjeta: se levanta de la web y vuela a su hueco del boletín */
  function copia(n, img) {
    return '<div class="ew-v ew-v--' + n + '"><div class="ew-v__y"><div class="ew-v__in">' +
      '<span class="ew-v__f"><i class="ew-v__s"></i><span class="ew-v__c">' + img + '</span></span>' +
    '</div></div></div>';
  }
  function destino(n, icono, rotulo) {
    return '<div class="e-card ew-d ew-d--' + n + '">' +
      '<span class="ew-d__ic">' + E.ico(icono) + '<i class="ew-d__on">' + E.ico(icono) + '</i></span>' +
      '<b class="ew-d__t">' + rotulo + '</b>' + E.ok +
    '</div>';
  }
  function ruta(n, d) {
    return '<svg class="ew-ruta ew-ruta--' + n + '" viewBox="0 0 9.8 19.2" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  var F = {
    buque: foto('puerto-buque', '58% 42%'),
    bahia: foto('bahia-700', '50% 66%'),
    web: foto('terminal-1200', '50% 50%'),
    micro: foto('s-entrevistas', '60% 55%'),
    redaccion: foto('ancla-900', '38% 55%')
  };
  var CICLO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v4.6h-4.6M4 19v-4.6h4.6M19.2 9.6A7.6 7.6 0 0 0 5.4 8.2M4.8 14.4a7.6 7.6 0 0 0 13.8 1.4"/></svg>';
  var SOBRE = '<svg viewBox="0 0 36 25" aria-hidden="true"><rect x=".5" y=".5" width="35" height="24" rx="4.5" fill="#fff" stroke="#d0dcee"/><path d="M4 5.5l12 8.8q2 1.4 4 0l12-8.8" fill="none" stroke="#1a6fd6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var HTML =
    '<div class="ew">' +
      /* Trayectorias hacia los destinatarios (F3) */
      ruta(1, 'M0 8.7C5.2 8.7 4.6 1 9.8 1') +
      ruta(2, 'M0 9.6C5.2 9.6 4.6 9.6 9.8 9.6') +
      ruta(3, 'M0 10.5C5.2 10.5 4.6 18.2 9.8 18.2') +

      /* La web */
      '<div class="ew-sitio">' +
        '<div class="e-win ew-web">' +
          '<div class="e-win__bar"><i></i><i></i><i></i><span class="ew-url"><i class="ew-url__p"></i><i class="e-sk e-sk--o"></i></span></div>' +
          '<div class="ew-cab"><i class="ew-logo"></i><i class="e-sk e-sk--o ew-cab__m"></i><span class="ew-nav"><i class="e-sk"></i><i class="e-sk e-sk--a"></i><i class="e-sk"></i></span></div>' +
          '<div class="ew-tit"><b class="ew-tit__t">Noticias</b><span class="ew-est"><i class="ew-est__p"></i>Actualizado</span></div>' +
          '<div class="ew-rej">' +
            '<div class="ew-o" style="--i:0">' + tarjeta(F.web, null) + '</div>' +
            '<div class="ew-o" style="--i:1">' + tarjeta(F.micro, null) + '</div>' +
            '<div class="ew-o" style="--i:2">' + tarjeta(F.redaccion, null) + '</div>' +
          '</div>' +
          '<div class="ew-mas"><i></i><i></i><i></i></div>' +
        '</div>' +
        '<div class="ew-n ew-n--2"><div class="ew-n__y">' + tarjeta(F.buque, '', true) + '</div></div>' +
        '<div class="ew-n ew-n--1"><div class="ew-n__y">' + tarjeta(F.bahia, '', true) + '</div></div>' +
      '</div>' +

      /* El boletín: ediciones anteriores, sobre y edición nueva */
      '<i class="ew-ed ew-ed--2"></i><i class="ew-ed ew-ed--1"></i>' +
      '<div class="ew-correo">' +
        '<svg class="ew-sb ew-sb--fondo" viewBox="0 0 104 72" aria-hidden="true"><rect x=".5" y=".5" width="103" height="71" rx="8"/></svg>' +
        '<svg class="ew-sb ew-sb--in" viewBox="0 0 104 42" aria-hidden="true"><path d="M8.5 41.5h87q8 0 8-7.5L57.6 3.1q-5.6-3.7-11.2 0L.5 34q0 7.5 8 7.5z"/></svg>' +
        '<div class="ew-bol">' +
          '<div class="ew-bol__cab"><i class="ew-logo"></i><b class="ew-bol__t"></b><i class="e-sk e-sk--o ew-bol__tk"></i></div>' +
          '<span class="ew-ciclo">' + CICLO + '</span>' +
          '<i class="ew-hueco ew-hueco--1"></i><i class="e-sk e-sk--o ew-l ew-l--1a"></i><i class="e-sk ew-l ew-l--1b"></i>' +
          '<i class="ew-hueco ew-hueco--2"></i><i class="e-sk e-sk--o ew-l ew-l--2a"></i><i class="e-sk ew-l ew-l--2b"></i>' +
          '<i class="ew-hueco ew-hueco--3"></i><i class="e-sk e-sk--o ew-l ew-l--3a"></i><i class="e-sk ew-l ew-l--3b"></i>' +
          '<i class="e-sk ew-pie"></i>' +
          copia(1, F.buque) + copia(2, F.bahia) + copia(3, F.web) +
        '</div>' +
        '<svg class="ew-sb ew-sb--frente" viewBox="0 0 104 72" aria-hidden="true"><path d="M.5 7l46 30.8q5.5 3.7 11 0l46-30.8v56.5q0 8-8 8h-87q-8 0-8-8z"/><path class="ew-sb__c" d="M3.2 68.6L40.5 43.5Q52 37.5 63.5 43.5L100.8 68.6Q99 71 95.5 71H8.5Q5 71 3.2 68.6z"/><path class="ew-sb__p" d="M3 69l37.5-25.5M101 69L63.5 43.5"/></svg>' +
        '<svg class="ew-sb ew-sb--out" viewBox="0 0 104 42" aria-hidden="true"><path class="ew-sb__s" d="M.5 8L46.4 41.5q5.6 3.7 11.2 0L103.5 8z"/><path d="M8.5.5h87q8 0 8 7.5L57.6 38.9q-5.6 3.7-11.2 0L.5 8q0-7.5 8-7.5z"/></svg>' +
        '<i class="ew-sello"></i>' +
      '</div>' +

      /* Destinatarios y los sobres que les llegan */
      destino(1, 'persona', 'Clientes') + destino(2, 'grupo', 'Colaboradores') + destino(3, 'caja', 'Proveedores') +
      '<span class="ew-m ew-m--1">' + SOBRE + '</span><span class="ew-m ew-m--2">' + SOBRE + '</span><span class="ew-m ew-m--3">' + SOBRE + '</span>' +

      /* Acción de la columna izquierda (Publicar → Enviar → Enviado) y, aparte, la confirmación «Publicado» */
      '<div class="ew-acc">' +
        '<span class="e-btn ew-b ew-b--pub">Publicar</span>' +
        '<span class="e-btn ew-b ew-b--env">' + E.ico('envio') + 'Enviar</span>' +
        '<span class="e-tag ew-g ew-g--env">' + E.ico('check') + 'Enviado</span>' +
      '</div>' +
      '<span class="e-tag ew-g ew-g--pub">' + E.ico('check') + 'Publicado</span>' +
      '<i class="e-onda ew-onda ew-onda--1"></i><i class="e-onda ew-onda ew-onda--2"></i><i class="e-onda ew-onda ew-onda--3"></i>' +
      E.cursor +
    '</div>';

  E.registrar('web', {
    fases: [4700, 4700, 4400],
    pausa: 2500,
    html: HTML,
    entrar: function (f, api) {
      var c = api.clase, $ = api.$;
      var raiz = $('.ew'), cur = $('.e-cur');

      /* F1 · Noticias y artículos para tu web */
      if (f === 1) {
        var n1 = $('.ew-n--1'), n2 = $('.ew-n--2'), pub = $('.ew-b--pub'), est = $('.ew-est'), o1 = $('.ew-onda--1');
        c(n1, 'is-borr', 360); c(n2, 'is-atras', 480);           /* llegan los dos borradores */
        api.escribir(n1.querySelector('.ew-t__k'), 'Noticia', { en: 560, cada: 50, reposo: 250 });
        c(cur, 'is-c1', 640); c(pub, 'is-on', 700);
        /* se publica la noticia: vuela a la rejilla y las demás le hacen sitio */
        api.clic(cur, 1480, o1); c(pub, 'is-pres', 1480); c(pub, 'is-pres', 1660, true);
        c(n1, 'is-alza', 1480); c(n1, 'is-pub', 1610);
        c(raiz, 'is-p1', 1740);
        c(n2, 'is-borr', 1800);                                  /* el artículo pasa al frente y se termina de escribir */
        c(cur, 'is-c2', 1880);
        api.escribir(n2.querySelector('.ew-t__k'), 'Artículo', { en: 2050, cada: 50, reposo: 250 });
        c(n1, 'is-nuevo', 2380); c(est, 'is-ping', 2400); c(est, 'is-ping', 3300, true);
        c(cur, 'is-c3', 2720);
        /* se publica el artículo */
        api.clic(cur, 3260, o1); c(pub, 'is-pres', 3260); c(pub, 'is-pres', 3440, true);
        c(n2, 'is-alza', 3260); c(n2, 'is-pub', 3390);
        c(raiz, 'is-p2', 3520); c(n1, 'is-emp', 3520);
        c(pub, 'is-on', 3490, true); c('.ew-g--pub', 'is-on', 3800);    /* ya no queda nada por publicar */
        c(cur, 'is-c4', 3820);
        c(n2, 'is-nuevo', 4160); c(est, 'is-ping', 4180);
      }

      /* F2 · Boletines corporativos periódicos */
      if (f === 2) {
        var bol = $('.ew-bol'), ed1 = $('.ew-ed--1'), ed2 = $('.ew-ed--2'), env = $('.ew-b--env');
        var v1 = $('.ew-v--1'), v2 = $('.ew-v--2'), v3 = $('.ew-v--3');
        c('.ew-g--pub', 'is-on', 0, true);
        c(cur, 'is-c5', 0);                                      /* sigue a la tarjeta mientras la web se encoge */
        c(bol, 'is-on', 100);                                    /* llega la edición nueva… */
        c(ed1, 'is-on', 430); c(ed2, 'is-on', 560);              /* …y por detrás asoman las anteriores */
        api.escribir('.ew-bol__t', 'Boletín', { en: 760, cada: 55, reposo: 350 });
        c('.ew-ciclo', 'is-on', 950);
        /* el cursor coge la última pieza de la web y la suelta en la cabecera del boletín */
        api.clic(cur, 900, '.ew-onda--2');
        c(v1, 'is-coge', 930); c(cur, 'is-arrastra', 930);
        c(v1, 'is-va', 1080); c(cur, 'is-c6', 1080);
        c(v1, 'is-suelta', 1930); c(bol, 'is-b1', 1930); c(cur, 'is-arrastra', 1930, true);
        c(cur, 'is-c7', 2060);
        /* las otras dos la siguen solas */
        c(v2, 'is-coge', 2140); c(v2, 'is-va', 2260); c(v2, 'is-suelta', 3060); c(bol, 'is-b2', 3060);
        c(v3, 'is-coge', 2400); c(v3, 'is-va', 2520); c(v3, 'is-suelta', 3320); c(bol, 'is-b3', 3320);
        /* edición lista: las anteriores se asoman y aparece «Enviar» */
        c(ed2, 'is-eco', 3480); c(ed1, 'is-eco', 3480);
        c(cur, 'is-c8', 3640); c(env, 'is-on', 3700);
        c(env, 'is-sobre', 4450);
      }

      /* F3 · Newsletters a clientes, colaboradores o proveedores */
      if (f === 3) {
        var correo = $('.ew-correo'), carta = $('.ew-bol'), enviar = $('.ew-b--env');
        var dest = api.$$('.ew-d'), oks = api.$$('.ew-d .e-ok'), rutas = api.$$('.ew-ruta'), sobres = api.$$('.ew-m');
        api.clic(cur, 260, '.ew-onda--3'); c(enviar, 'is-pres', 260); c(enviar, 'is-pres', 430, true);
        c(raiz, 'is-envia', 420);                                /* la web se retira y las ediciones anteriores se recogen */
        c(enviar, 'is-on', 450, true);
        c(cur, 'is-c9', 520);
        c(carta, 'is-p1', 460);                                  /* el boletín se encoge sobre la boca del sobre… */
        c(correo, 'is-sobre', 640);
        dest.forEach(function (d, i) { c(d, 'is-on', 840 + i * 110); });
        c(carta, 'is-p2', 1030);                                 /* …entra… */
        c(correo, 'is-cierra', 1380);                            /* …y la solapa se cierra y se sella */
        c('.ew-sello', 'is-on', 1740); c(correo, 'is-asienta', 1800);
        rutas.forEach(function (r, i) { c(r, 'is-on', 1900 + i * 90); });
        /* salen tres sobres, uno por trayectoria; cada destinatario lo recibe y lo confirma */
        c(correo, 'is-lanza', 2200);
        sobres.forEach(function (s, i) {
          var t = 2200 + i * 160;
          c(s, 'is-va', t);
          c(dest[i], 'is-ok', t + 760);
          c(oks[i], 'is-on', t + 840);
        });
        c('.ew-g--env', 'is-on', 3560);
      }
    }
  });
})();
/* Escena «gabinete» (Gabinete de prensa: el plan completo): el mes entero de un gabinete externo.
   Fase 1 · Plan y calendario: se abre el plan del mes y las ocho piezas caen en sus semanas.
   Fase 2 · Cada pieza pasa por ti: la primera se abre en grande (foto, titular, «¿Lo apruebas?»), el cursor pulsa
            «Aprobar» y las piezas se publican una a una; cada una viaja a su canal (Prensa, Redes, Web, Boletín).
   Fase 3 · Seguimiento: el informe dibuja la evolución, anota los ajustes y el mes siguiente queda en cola.
   El lienzo mide 44 x 30 em en la tarjeta normal y 92 x 30 em en la tarjeta a todo el ancho (.sx__c--wide, desde 640 px).
   En la tarjeta normal el informe entra en la fase 3 y no hay viajes: no cabrían.
   Estilos en assets/css/escenas/gabinete.css (prefijo eg-). Todos los tiempos, en ms desde el comienzo de cada fase. */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;

  function icono(trazos) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + trazos + '</svg>'; }
  var I_WEB = icono('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.300 3.800 5.100 3.800 8.500s-1.300 6.200-3.800 8.500c-2.500-2.300-3.800-5.100-3.800-8.500s1.300-6.200 3.800-8.500Z"/>');
  var I_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  function raya(w, clase) { return '<i class="e-sk' + (clase ? ' ' + clase : '') + '" style="--w:' + w + '%"></i>'; }

  /* Los cuatro canales del informe: [rótulo, icono] */
  var CANALES = [['Prensa', E.ico('noticia')], ['Redes', E.ico('redes')], ['Web', I_WEB], ['Boletín', E.ico('mail')]];
  /* Las ocho piezas del mes, dos por semana: [rótulo, icono, canal al que va] */
  var PIEZAS = [
    ['Nota', E.ico('noticia'), 0], ['Redes', E.ico('redes'), 1],
    ['Artículo', E.ico('lapiz'), 0], ['Vídeo', E.ico('video'), 1],
    ['Evento', E.ico('evento'), 0], ['Web', I_WEB, 2],
    ['Boletín', E.ico('mail'), 3], ['Redes', E.ico('redes'), 1]
  ];

  function pieza(i) {
    var p = PIEZAS[i];
    return '<span class="eg-pz eg-pz--' + (i + 1) + '">' +
      '<span class="eg-pz__c"><span class="eg-pz__i">' + p[1] + '</span><b>' + p[0] + '</b></span>' +
      '<i class="eg-pz__l"></i>' +
      '<span class="eg-pz__e"><i>Planificada</i><i>Publicada</i></span>' +
      '<i class="eg-pz__ok">' + I_OK + '</i></span>';
  }
  function semana(n) {
    return '<span class="eg-col"><b>Semana ' + n + '</b>' + pieza((n - 1) * 2) + pieza((n - 1) * 2 + 1) + '</span>';
  }
  function viaje(i) { return '<span class="eg-tok eg-tok--' + (i + 1) + '"><i>' + PIEZAS[i][1] + '</i></span>'; }
  function canal(i) {
    var k = CANALES[i];
    return '<span class="eg-row eg-row--' + (i + 1) + '"><span class="eg-row__i">' + k[1] + '</span><b>' + k[0] + '</b>' +
      '<span class="eg-row__t"><i></i></span><em class="eg-row__n">0</em></span>';
  }
  function todos(fn, n) { var s = '', i; for (i = 0; i < n; i++) s += fn(i); return s; }

  var EVOLUCION = 'M2 13C8 13 8 8.500 14 8.500S20 10.500 26 10.500 32 3 38 3';

  var html =
    '<div class="eg">' +
      /* El mes siguiente, en cola detrás del plan */
      '<i class="eg-hoja eg-hoja--2"></i><i class="eg-hoja eg-hoja--1"></i>' +
      '<span class="e-tag eg-sig">' + E.ico('check') + 'Mes siguiente</span>' +

      '<div class="e-win eg-plan">' +
        '<div class="e-win__bar"><i></i><i></i><i></i><b>Plan del mes</b>' +
          '<span class="eg-cnt"><b class="eg-cnt__n">0</b>/8 publicadas</span></div>' +
        '<div class="eg-cols">' + semana(1) + semana(2) + semana(3) + semana(4) + '</div>' +
      '</div>' +

      todos(viaje, 8) +

      '<div class="e-card eg-inf">' +
        '<p class="eg-inf__h"><b>Informe del mes</b><span class="e-pill">Seguimiento</span></p>' +
        '<div class="eg-kpi"><b class="eg-kpi__n">0</b><span>piezas<br>publicadas</span>' +
          '<svg class="eg-spark" viewBox="0 0 40 16" aria-hidden="true">' +
            '<path class="eg-spark__a" d="' + EVOLUCION + 'V16H2Z"/>' +
            '<path class="eg-spark__l" pathLength="1" d="' + EVOLUCION + '"/>' +
            '<circle class="eg-spark__p" cx="38" cy="3" r="1.700"/></svg></div>' +
        '<div class="eg-rows">' + todos(canal, 4) + '</div>' +
        '<p class="eg-aj">' + E.ok + '<span>Ajustes del mes siguiente</span></p>' +
      '</div>' +

      /* La pieza, en grande, esperando el visto bueno */
      '<div class="e-card eg-pre">' +
        '<p class="eg-pre__h"><span class="e-pill">' + E.ico('noticia') + 'Nota de prensa</span><b>Semana 1</b></p>' +
        '<div class="eg-pre__c">' +
          '<span class="eg-pre__f"><img src="assets/img/f/prensa-declaraciones-700.webp" width="700" height="467" alt="" decoding="async"></span>' +
          '<span class="eg-pre__t"><b>Damos voz a<br>tu empresa.</b>' + raya(100, 'e-sk--o') + raya(68) + '</span>' +
        '</div>' +
        '<span class="eg-pre__l">' + raya(100) + raya(84) + '</span>' +
        '<p class="eg-pre__p"><b>¿Lo apruebas?</b><span class="eg-pre__no">Cambios</span>' +
          '<span class="e-btn eg-pre__si">Aprobar<span class="eg-pre__ok">' + E.ico('check') + 'Aprobada</span></span></p>' +
        '<i class="e-onda eg-onda"></i>' +
        '<span class="eg-cx">' + E.cursor + '</span>' +
      '</div>' +
    '</div>';

  /* Posición de un elemento dentro del lienzo, en px y sin contar transformaciones */
  function sitio(el, raiz) {
    var x = 0, y = 0, n = el;
    while (n && n !== raiz) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return n === raiz ? { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 } : null;
  }
  /* Cada viaje sale del centro de su pieza y acaba en el icono de su canal: se mide, porque el lienzo cambia de forma */
  function medir(api) {
    var raiz = api.$('.eg');
    if (!raiz) return;
    var em = parseFloat(window.getComputedStyle(raiz).fontSize) || 0;
    if (!em) return;
    for (var i = 0; i < 8; i++) {
      var tok = api.$('.eg-tok--' + (i + 1));
      var a = sitio(api.$('.eg-pz--' + (i + 1)), raiz);
      var b = sitio(api.$('.eg-row--' + (PIEZAS[i][2] + 1) + ' .eg-row__i'), raiz);
      if (!tok || !a || !b) continue;
      tok.style.setProperty('--x0', (a.x / em).toFixed(2) + 'em');
      tok.style.setProperty('--y0', (a.y / em).toFixed(2) + 'em');
      tok.style.setProperty('--x1', (b.x / em).toFixed(2) + 'em');
      tok.style.setProperty('--y1', (b.y / em).toFixed(2) + 'em');
    }
  }

  E.registrar('gabinete', {
    fases: [4200, 5600, 4400],
    pausa: 2600,
    html: html,
    montar: function (art, api) { medir(api); },
    reiniciar: function (api) { medir(api); },
    entrar: function (f, api) {
      var c = api.clase, i;

      if (f === 1) {
        /* Entra el plan (CSS, con .f1) y las piezas caen en su semana, de dos en dos */
        for (i = 0; i < 8; i++) c('.eg-pz--' + (i + 1), 'is-on', 620 + i * 330 + (i % 2 ? -110 : 0));
        c('.eg-cnt', 'is-on', 3300);
      }

      if (f === 2) {
        /* La primera pieza se destaca y se abre en grande */
        c('.eg-pz--1', 'is-foco', 60);
        c('.eg-pre', 'is-on', 300);
        /* El cursor va a «Aprobar» y lo pulsa */
        c('.eg-cx', 'is-1', 950);
        api.clic('.eg-cx .e-cur', 1780, '.eg-onda');
        c('.eg-pre', 'is-ok', 1830);
        c('.eg-cx', 'is-2', 2200);
        /* La pieza vuelve a su sitio en el calendario */
        c('.eg-pre', 'is-ida', 2450);
        c('.eg-pz--1', 'is-foco', 2600, true);
        /* Se publican una a una: cada pieza sale hacia su canal, que la suma al recibirla */
        var van = [0, 0, 0, 0];
        for (i = 0; i < 8; i++) {
          var t = 2750 + i * 290, llega = t + 680, k = PIEZAS[i][2];
          van[k]++;
          c('.eg-pz--' + (i + 1), 'is-ok', t);
          api.texto('.eg-cnt__n', String(i + 1), t + 120);
          c('.eg-tok--' + (i + 1), 'is-on', t + 40);
          c('.eg-row--' + (k + 1), 'is-n' + van[k], llega);
          api.texto('.eg-row--' + (k + 1) + ' .eg-row__n', String(van[k]), llega);
          api.texto('.eg-kpi__n', String(i + 1), llega);
        }
        c('.eg-cnt', 'is-ok', 2750 + 8 * 290);
      }

      if (f === 3) {
        /* El informe (en la tarjeta normal entra ahora, con .f3): la cifra, la evolución y los ajustes */
        c('.eg-kpi__n', 'is-pum', 520);
        c('.eg-spark', 'is-on', 700);
        c('.eg-aj', 'is-on', 1900);
        c('.eg-aj .e-ok', 'is-on', 2100);
        /* El mes siguiente se pone en cola detrás del plan */
        c('.eg-hoja--1', 'is-on', 2600);
        c('.eg-hoja--2', 'is-on', 2740);
        c('.eg-sig', 'is-on', 3150);
      }
    }
  });
})();
