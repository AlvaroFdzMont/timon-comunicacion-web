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
