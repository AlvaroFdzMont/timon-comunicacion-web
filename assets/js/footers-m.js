/* Galeria de mezclas (14 + 15 + 18). Solo anade movimiento: sin este archivo los footers quedan completos y quietos.
   Usa window.FT (footers-base.js). */
(function () {
  'use strict';
  var FT = window.FT;
  if (!FT) return;
  var RM = FT.RM;
  var fino = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  function entre(v, a, b) { return v < a ? a : v > b ? b : v; }
  function todos(sel, raiz) { return FT.lista((raiz || document).querySelectorAll(sel)); }

  /* ---------- Onda de voz: barras en un solo trazo; late sola y crece junto al cursor ----------
     data-h es el alto del viewBox. La amplitud se ajusta sola a lo que de verdad se ve de la onda. */
  todos('.fm__onda').forEach(function (caja, n) {
    var ft = caja.closest('.fm'), svg = caja.querySelector('svg'), tr = caja.querySelector('.fm__barras'), gr = caja.querySelector('linearGradient');
    if (!ft || !svg || !tr || RM) return;                  /* con movimiento reducido se queda la onda dibujada en el HTML */
    var H = +caja.dataset.h || 220, mid = H / 2, k = 1, s = 1;
    var N = 144, cx = 720, tcx = 720, e = .6, dentro = false, vis = false, raf = 0, fase = n * 3.7, ult = 0;
    function escala() {
      var r = svg.getBoundingClientRect();
      if (!r.width || !r.height) return;
      s = Math.max(r.width / 1440, r.height / H);
      k = entre(Math.min(mid, r.height / s / 2) / 110 * .95, .3, 2.4);
    }
    function forma(i, t) { return entre(.5 + .28 * Math.sin(i * .42 + t * 1.1) + .22 * Math.sin(i * .17 - t * .7 + 1.3) + .14 * Math.sin(i * .91 + t * 1.9 + .5), .06, 1); }
    function tick(t) {
      raf = 0;
      if (!vis) return;
      var dt = ult ? Math.min(50, t - ult) : 16; ult = t;
      fase += dt * .001;
      if (!dentro) tcx = 720 + 430 * Math.sin(fase * .21);
      e += ((dentro ? 1 : .3) - e) * .05;
      cx += (tcx - cx) * (dentro ? .14 : .03);
      var d = '', i, x, v, g, a;
      for (i = 0; i < N; i++) {
        x = 5 + i * 10; v = forma(i, fase); g = Math.exp(-Math.pow((x - cx) / 150, 2));
        a = (3 + v * (26 + 8 * e) + g * e * 62 * (.45 + .55 * v)) * k;
        d += 'M' + x + ' ' + (mid - a).toFixed(1) + 'V' + (mid + a).toFixed(1);
      }
      tr.setAttribute('d', d);
      if (gr) { gr.setAttribute('x1', (cx - 340).toFixed(0)); gr.setAttribute('x2', (cx + 340).toFixed(0)); }
      raf = requestAnimationFrame(tick);
    }
    tr.removeAttribute('transform');
    FT.alMedir(escala);
    FT.visible(caja, function (on) { vis = on; ult = 0; if (on) { escala(); if (!raf) raf = requestAnimationFrame(tick); } });
    ft.addEventListener('pointermove', function (ev) {
      var r = svg.getBoundingClientRect();
      tcx = 720 + (ev.clientX - r.left - r.width / 2) / s;
      dentro = true;
    });
    function fuera() { dentro = false; }
    ft.addEventListener('pointerleave', fuera);
    ft.addEventListener('pointercancel', fuera);
  });

  /* ---------- Entrada escalonada del tramo principal ---------- */
  if (!RM) todos('.fm__ent').forEach(function (el) {
    el.classList.add('is-anim');
    FT.visible(el, function (on) { if (on) el.classList.add('is-in'); }, '-12% 0px');
  });

  /* ---------- Botones que se dejan atraer por el cursor ---------- */
  if (fino && !RM) todos('[data-iman]').forEach(function (zona) {
    var ims = todos('.fm__iman', zona).map(function (el) { return { el: el, x: 0, y: 0, tx: 0, ty: 0 }; }), raf = 0;
    if (!ims.length) return;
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

  /* ---------- Horizonte: zoom suave de la imagen y la palabra que sube a su sitio ---------- */
  var hzs = todos('.fm__hz');
  if (hzs.length && !RM) FT.alMedir(function (vh) {
    hzs.forEach(function (hz) {
      var m = hz.querySelector('.fm__media > *'), pal = hz.querySelector('.fm__pal'), r = hz.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var q = entre((vh - r.top) / Math.max(1, Math.min(r.height, vh * .9)), 0, 1);
      if (m) m.style.setProperty('--z', (1.16 - q * .14).toFixed(3));
      if (pal) pal.style.setProperty('--y', ((1 - q) * r.height * .16).toFixed(1) + 'px');
    });
  });
})();
