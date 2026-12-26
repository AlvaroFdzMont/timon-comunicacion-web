/* Galeria de footers · parte C (f11 a f15): movimiento e interaccion. Solo anade: sin este archivo los cinco footers
   quedan completos y quietos. Usa window.FT (footers-base.js). */
(function () {
  'use strict';
  var FT = window.FT;
  if (!FT) return;
  var RM = FT.RM;
  var fino = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  function entre(v, a, b) { return v < a ? a : v > b ? b : v; }
  function todos(sel) { return FT.lista(document.querySelectorAll(sel)); }

  /* ---------- f11 · Cortina: cuanto footer ha descubierto ya la seccion anterior (--p de 0 a 1) ---------- */
  todos('.ft11').forEach(function (ft) {
    var pre = ft.previousElementSibling;
    FT.alMedir(function (vh) {
      var h = ft.offsetHeight;
      ft.classList.toggle('is-plano', h > vh);            /* no cabe en la ventana: footer normal */
      if (!pre || getComputedStyle(ft).position !== 'sticky') { ft.style.removeProperty('--p'); return; }
      var p = entre((vh - pre.getBoundingClientRect().bottom) / h, 0, 1);
      ft.style.setProperty('--p', (1 - (1 - p) * (1 - p)).toFixed(3));
    });
  });

  /* ---------- f12 · Timon: gira con el scroll y se inclina hacia el cursor, siempre amortiguado ---------- */
  todos('.ft12').forEach(function (ft) {
    var g = ft.querySelector('.ft12__giro');
    if (!g || RM) return;
    var sc = -12, cur = 0, act = -12, vis = false, raf = 0;
    function tick() {
      raf = 0;
      var obj = sc + cur;
      act += (obj - act) * .085;
      if (Math.abs(obj - act) < .02) act = obj;
      g.style.transform = 'rotate(' + act.toFixed(2) + 'deg)';
      if (vis && act !== obj) raf = requestAnimationFrame(tick);
    }
    function pide() { if (!raf && vis) raf = requestAnimationFrame(tick); }
    FT.visible(ft, function (on) { vis = on; pide(); });
    FT.alMedir(function (vh) {
      var r = ft.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      sc = entre((vh - r.top) / (vh + r.height), 0, 1) * 170 - 70;
      pide();
    });
    if (fino) {
      ft.addEventListener('pointermove', function (e) {
        var r = ft.getBoundingClientRect();
        cur = ((e.clientX - r.left) / r.width - .5) * 26 + ((e.clientY - r.top) / r.height - .5) * 14;
        pide();
      });
      ft.addEventListener('pointerleave', function () { cur = 0; pide(); });
    }
  });

  /* ---------- f13 · Foco: --mx/--my siguen al cursor; sin cursor, la luz pasea sola muy despacio ---------- */
  todos('.ft13').forEach(function (ft) {
    var cs = FT.lista(ft.querySelectorAll('.ft13__c')), w = 0, h = 0, x = 0, y = 0, tx = 0, ty = 0, solo = !RM, vis = false, raf = 0, listo = false;
    function pinta() { ft.style.setProperty('--mx', x.toFixed(1) + 'px'); ft.style.setProperty('--my', y.toFixed(1) + 'px'); }
    function mide() {
      var r = ft.getBoundingClientRect();
      if (r.width === w && r.height === h) return;
      w = r.width; h = r.height;
      cs.forEach(function (c) {
        var b = c.getBoundingClientRect();
        c.style.setProperty('--cx', (b.left - r.left).toFixed(1) + 'px');
        c.style.setProperty('--cy', (b.top - r.top).toFixed(1) + 'px');
      });
      if (!listo || RM) { listo = true; x = tx = w * .3; y = ty = Math.min(170, h * .3); pinta(); }
    }
    function tick(t) {
      raf = 0;
      if (!vis) return;
      if (solo) { tx = w * (.5 + .36 * Math.sin(t * .00016)); ty = h * (.44 + .3 * Math.sin(t * .00023 + 1.2)); }
      var k = solo ? .03 : .16;
      x += (tx - x) * k; y += (ty - y) * k;
      pinta();
      if (solo || Math.abs(tx - x) + Math.abs(ty - y) > .4) raf = requestAnimationFrame(tick);
    }
    function pide() { if (!raf && vis) raf = requestAnimationFrame(tick); }
    FT.alMedir(mide);
    FT.visible(ft, function (on) { vis = on; if (on) { mide(); pide(); } });
    ft.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = ft.getBoundingClientRect();
      solo = false; tx = e.clientX - r.left; ty = e.clientY - r.top;
      pide();
    });
    ft.addEventListener('pointerleave', function () { if (!RM) { solo = true; pide(); } });

    /* Hora local de Algeciras */
    var caja = ft.querySelector('.ft13__reloj'), hora = ft.querySelector('.ft13__hora');
    if (caja && hora && window.Intl && Intl.DateTimeFormat) {
      try {
        var fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' });
        var pon = function () { hora.textContent = fmt.format(new Date()); };
        pon(); caja.hidden = false; setInterval(pon, 20000);
      } catch (err) { /* sin zona horaria: se queda oculto */ }
    }
  });

  /* ---------- f14 · Onda de voz: barras en un solo trazo SVG; late sola, crece junto al cursor ---------- */
  todos('.ft14').forEach(function (ft) {
    var caja = ft.querySelector('.ft14__onda'), svg = caja && caja.querySelector('svg'), tr = ft.querySelector('.ft14__barras'), gr = ft.querySelector('linearGradient');
    if (!svg || !tr || RM) return;                           /* con movimiento reducido se queda la onda dibujada en el HTML */
    var N = 144, cx = 720, tcx = 720, e = .6, dentro = false, vis = false, raf = 0, fase = 0, ult = 0;
    function forma(i, t) { return entre(.5 + .28 * Math.sin(i * .42 + t * 1.1) + .22 * Math.sin(i * .17 - t * .7 + 1.3) + .14 * Math.sin(i * .91 + t * 1.9 + .5), .06, 1); }
    function tick(t) {
      raf = 0;
      if (!vis) return;
      var dt = ult ? Math.min(50, t - ult) : 16; ult = t;
      fase += dt * .001;
      if (!dentro) tcx = 720 + 430 * Math.sin(fase * .21);   /* en reposo, un pulso suave recorre la onda */
      e += ((dentro ? 1 : .3) - e) * .05;
      cx += (tcx - cx) * (dentro ? .14 : .03);
      var d = '', i, x, v, g, a;
      for (i = 0; i < N; i++) {
        x = 5 + i * 10; v = forma(i, fase); g = Math.exp(-Math.pow((x - cx) / 150, 2));
        a = 3 + v * (26 + 8 * e) + g * e * 62 * (.45 + .55 * v);
        d += 'M' + x + ' ' + (110 - a).toFixed(1) + 'V' + (110 + a).toFixed(1);
      }
      tr.setAttribute('d', d);
      if (gr) { gr.setAttribute('x1', (cx - 340).toFixed(0)); gr.setAttribute('x2', (cx + 340).toFixed(0)); }
      raf = requestAnimationFrame(tick);
    }
    FT.visible(caja, function (on) { vis = on; ult = 0; if (on && !raf) raf = requestAnimationFrame(tick); });
    ft.addEventListener('pointermove', function (ev) {
      var r = svg.getBoundingClientRect(), s = Math.max(r.width / 1440, r.height / 220);
      tcx = 720 + (ev.clientX - r.left - r.width / 2) / s;
      dentro = true;
    });
    function fuera() { dentro = false; }
    ft.addEventListener('pointerleave', fuera);
    ft.addEventListener('pointercancel', fuera);
  });

  /* ---------- f15 · Cierre: entrada del texto y botones magneticos ---------- */
  todos('.ft15').forEach(function (ft) {
    var zona = ft.querySelector('.ft15__hero');
    if (!zona || RM) return;
    ft.classList.add('is-anim');
    FT.visible(zona, function (on) { if (on) ft.classList.add('is-in'); }, '-12% 0px');
    if (!fino) return;
    var ims = FT.lista(ft.querySelectorAll('.ft15__iman')).map(function (el) { return { el: el, x: 0, y: 0, tx: 0, ty: 0 }; }), raf = 0;
    function tick() {
      raf = 0;
      var vivo = false;
      ims.forEach(function (m) {
        m.x += (m.tx - m.x) * .16; m.y += (m.ty - m.y) * .16;
        if (Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > .05) vivo = true; else { m.x = m.tx; m.y = m.ty; }
        m.el.style.transform = (m.x || m.y) ? 'translate(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px)' : '';
      });
      if (vivo) raf = requestAnimationFrame(tick);
    }
    function pide() { if (!raf) raf = requestAnimationFrame(tick); }
    zona.addEventListener('pointermove', function (e) {
      ims.forEach(function (m) {
        var r = m.el.getBoundingClientRect(), dx = e.clientX - (r.left - m.x + r.width / 2), dy = e.clientY - (r.top - m.y + r.height / 2);
        var cerca = Math.abs(dx) < r.width / 2 + 56 && Math.abs(dy) < r.height / 2 + 56;
        m.tx = cerca ? entre(dx * .2, -18, 18) : 0;
        m.ty = cerca ? entre(dy * .32, -12, 12) : 0;
      });
      pide();
    });
    zona.addEventListener('pointerleave', function () { ims.forEach(function (m) { m.tx = m.ty = 0; }); pide(); });
  });
})();
