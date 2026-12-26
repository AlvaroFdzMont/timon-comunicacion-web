/* Galeria de footers · parte A (f01-f05): la tipografia como protagonista. Cada bloque busca su .ftNN y no hace nada si no existe.
   Sin JS (o con movimiento reducido) todos los footers quedan completos y quietos: aqui solo se anade. */
(function () {
  'use strict';
  var FT = window.FT;
  if (!FT) return;
  function q(s, r) { return FT.lista((r || document).querySelectorAll(s)); }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function alCambiarAncho(el, fn) {
    var w = -1;
    function ver() { var n = el.clientWidth; if (n !== w) { w = n; fn(n); } }
    if ('ResizeObserver' in window) new ResizeObserver(function () { requestAnimationFrame(ver); }).observe(el); else window.addEventListener('resize', ver);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { w = -1; ver(); });
    ver();
  }

  /* 01 · Rotulo gigante: la palabra se ajusta de borde a borde y sus letras suben una a una al entrar en pantalla. */
  q('.ft01').forEach(function (ft) {
    var rot = ft.querySelector('.ft01__rot'), w = ft.querySelector('.ft01__w');
    if (!rot || !w) return;
    alCambiarAncho(rot, function (ancho) {
      var fs = parseFloat(getComputedStyle(rot).fontSize), nat = w.offsetWidth;
      if (!fs || !nat || !ancho) return;
      rot.style.setProperty('--fs', (fs * (ancho * .972) / nat).toFixed(2) + 'px');
    });
    if (FT.RM) return;
    ft.classList.add('is-prep');
    FT.visible(rot, function (on) { ft.classList.toggle('is-in', on); }, '0px 0px -8% 0px');
  });

  /* 02 · Marquesina: avanza sola; el scroll la acelera y le cambia el sentido; se frena con el cursor, el foco o el boton. */
  q('.ft02').forEach(function (ft) {
    var cinta = ft.querySelector('.ft02__cinta'), pista = ft.querySelector('.ft02__pista'), g = ft.querySelector('.ft02__g'), btn = ft.querySelector('.ft02__pausa');
    if (!cinta || !pista || !g || FT.RM) return;
    var x = 0, ancho = 0, v = 0, dir = 1, impulso = 0, visible = false, fija = false, encima = false, foco = false, raf = 0, antes = 0, y0 = window.pageYOffset;
    ft.classList.add('is-js');
    alCambiarAncho(cinta, function () { ancho = g.getBoundingClientRect().width; });
    function quieta() { return fija || encima || foco; }
    function paso(t) {
      raf = 0;
      var dt = Math.min((t - antes) / 1000, .05); antes = t;
      var base = ancho / 26, meta = quieta() ? 0 : dir * (base + impulso);
      v += (meta - v) * Math.min(1, dt * 5);
      impulso *= Math.pow(.04, dt);
      if (ancho) { x = ((x + v * dt) % ancho + ancho) % ancho; pista.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)'; }
      if (visible && (!quieta() || Math.abs(v) > .5)) pedir();
    }
    function pedir() { if (!raf && visible) { antes = performance.now(); raf = requestAnimationFrame(paso); } }
    function estado() { ft.classList.toggle('is-quieta', quieta() || !visible); pedir(); }
    FT.alMedir(function () {
      var y = window.pageYOffset, d = y - y0; y0 = y;
      if (!d || !visible) return;
      dir = d > 0 ? 1 : -1;
      impulso = lim(impulso + Math.abs(d) * 14, 0, ancho * .9);
    });
    FT.visible(cinta, function (on) { visible = on; estado(); }, '80px');
    cinta.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { encima = true; estado(); } });
    cinta.addEventListener('pointerleave', function () { encima = false; estado(); });
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('focus', function () { foco = btn.matches(':focus-visible'); estado(); });
      btn.addEventListener('blur', function () { foco = false; estado(); });
      btn.addEventListener('click', function () {
        fija = !fija;
        btn.setAttribute('aria-pressed', fija);
        btn.querySelector('.ft02__ptx').textContent = fija ? 'Reanudar la cinta' : 'Pausar la cinta';
        estado();
      });
    }
  });

  /* 03 · Tipografia viva: cada letra ocupa un ancho fijo (el de su grosor maximo) y solo cambia su peso, asi las lineas no saltan.
     Con raton el peso sigue la cercania del cursor; sin el, una onda lenta recorre el lema. */
  q('.ft03').forEach(function (ft) {
    var vis = ft.querySelector('.ft03__vis');
    if (!vis || FT.RM) return;
    var MIN = 220, MAX = 820, ANCHO = 780, letras = [];
    q('.ft03__ln', vis).forEach(function (ln) {
      var txt = ln.textContent; ln.textContent = '';
      txt.split('').forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'ft03__c' + (ch === '.' ? ' ft03__pt' : '');
        s.textContent = ch === ' ' ? '\u00a0' : ch;
        ln.appendChild(s);
        letras.push({ el: s, w: 560, puesto: 0, cx: 0, cy: 0 });
      });
    });
    function fijarAnchos() {
      var fs = parseFloat(getComputedStyle(vis).fontSize);
      if (!fs) return;
      letras.forEach(function (l) { l.el.style.width = ''; l.el.style.fontWeight = ANCHO; });
      var anchos = letras.map(function (l) { return l.el.getBoundingClientRect().width / fs; });
      letras.forEach(function (l, i) { l.el.style.width = anchos[i].toFixed(4) + 'em'; l.el.style.fontWeight = Math.round(l.w); l.puesto = Math.round(l.w); });
      ft.classList.add('is-viva');
    }
    function centros() {
      var r = vis.getBoundingClientRect();
      letras.forEach(function (l) { var b = l.el.getBoundingClientRect(); l.cx = b.left - r.left + b.width / 2; l.cy = b.top - r.top + b.height / 2; });
    }
    fijarAnchos();
    alCambiarAncho(vis, function () { fijarAnchos(); centros(); });
    var visible = false, raf = 0, px = 0, py = 0, raton = false, mezcla = 0, t0 = performance.now();
    function paso(t) {
      raf = 0;
      var r = vis.getBoundingClientRect(), radio = parseFloat(getComputedStyle(vis).fontSize) * 2.1, s = (t - t0) / 1000;
      mezcla += ((raton ? 1 : 0) - mezcla) * .06;
      letras.forEach(function (l, i) {
        var onda = MIN + 80 + (MAX - MIN - 120) * Math.pow(.5 + .5 * Math.sin(s * 1.15 - i * .42), 1.6);
        var d = Math.hypot(px - r.left - l.cx, py - r.top - l.cy), k = lim(1 - d / radio, 0, 1);
        var cerca = MIN + (MAX - MIN) * k * k * (3 - 2 * k);
        var meta = onda * (1 - mezcla) + cerca * mezcla;
        l.w += (meta - l.w) * .14;
        var n = Math.round(l.w / 4) * 4;
        if (n !== l.puesto) { l.puesto = n; l.el.style.fontWeight = n; }
      });
      if (visible) raf = requestAnimationFrame(paso);
    }
    FT.visible(vis, function (on) { visible = on; if (on && !raf) { centros(); raf = requestAnimationFrame(paso); } }, '60px');
    ft.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; raton = true; });
    ft.addEventListener('pointerleave', function () { raton = false; });
  });

  /* 04 · El telefono manda: boton que copia el correo y lo confirma, y reloj con la hora real de Algeciras. */
  q('.ft04').forEach(function (ft) {
    q('.ft04__copiar', ft).forEach(function (btn) {
      var txt = btn.querySelector('.ft04__ctx'), aviso = btn.parentNode.querySelector('[role="status"]'), dato = btn.getAttribute('data-copia'), tm = 0;
      if (!txt || !dato) return;
      function aMano() {
        var ta = document.createElement('textarea'), ok = false;
        ta.value = dato; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:absolute;left:-9999px;top:0;opacity:0';
        btn.parentNode.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (e) {}
        ta.remove(); btn.focus();
        return ok;
      }
      function hecho(ok) {
        btn.classList.toggle('is-ok', ok);
        txt.textContent = ok ? 'Copiado' : 'No se pudo';
        if (aviso) aviso.textContent = ok ? 'Correo copiado al portapapeles' : 'No se pudo copiar el correo';
        clearTimeout(tm);
        tm = setTimeout(function () { btn.classList.remove('is-ok'); txt.textContent = 'Copiar'; if (aviso) aviso.textContent = ''; }, 2400);
      }
      btn.hidden = false;
      btn.addEventListener('click', function () {
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(dato).then(function () { hecho(true); }, function () { hecho(aMano()); });
        else hecho(aMano());
      });
    });
    var reloj = ft.querySelector('.ft04__reloj'), sin = ft.querySelector('.ft04__sinreloj'), fmt = null, iv = 0;
    try { fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) {}
    if (!reloj || !fmt) return;
    function hora() { var d = new Date(); reloj.textContent = fmt.format(d); reloj.setAttribute('datetime', d.toISOString()); }
    hora(); reloj.hidden = false; if (sin) sin.hidden = true;
    FT.visible(reloj, function (on) { clearInterval(iv); if (on) { hora(); iv = setInterval(hora, 1000); } });
  });

  /* 05 · Indice editorial: con raton, la foto de la fila sigue al cursor con inercia (las fotos estan dentro de cada fila). */
  q('.ft05').forEach(function (ft) {
    var lista = ft.querySelector('.ft05__lista');
    var mm = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)');
    if (!lista || !mm || !mm.matches) return;
    var x = 0, y = 0, tx = 0, ty = 0, raf = 0, dentro = false, nuevo = true;
    ft.classList.add('is-cursor');
    function pintar(giro) {
      lista.style.setProperty('--mx', x.toFixed(1) + 'px');
      lista.style.setProperty('--my', y.toFixed(1) + 'px');
      lista.style.setProperty('--rot', giro.toFixed(2) + 'deg');
    }
    function paso() {
      raf = 0;
      var dx = tx - x, dy = ty - y, k = FT.RM ? 1 : .13;
      x += dx * k; y += dy * k;
      pintar(FT.RM ? 0 : lim(dx * .05, -7, 7));
      if (dentro && Math.abs(dx) + Math.abs(dy) > .3) raf = requestAnimationFrame(paso);
    }
    function ir(px, py, salto) {
      var img = lista.querySelector('.ft05__img'), tope = ft.clientWidth - (img ? img.offsetWidth : 300) - 56;
      var r = lista.getBoundingClientRect(), f = ft.getBoundingClientRect();
      tx = Math.min(px, tope - (r.left - f.left)); ty = py;
      if (salto) { x = tx; y = ty; }
      if (!raf) raf = requestAnimationFrame(paso);
    }
    lista.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = lista.getBoundingClientRect();
      dentro = true; ir(e.clientX - r.left, e.clientY - r.top, nuevo); nuevo = false;
    });
    lista.addEventListener('pointerleave', function () { dentro = false; nuevo = true; });
    lista.addEventListener('focusin', function (e) {
      var a = e.target.closest && e.target.closest('.ft05__fila');
      if (!a || !a.matches(':focus-visible')) return;
      var r = lista.getBoundingClientRect(), b = a.getBoundingClientRect();
      dentro = true; ir(r.width * .56, b.top - r.top + b.height / 2, true); nuevo = true;
    });
  });
})();
