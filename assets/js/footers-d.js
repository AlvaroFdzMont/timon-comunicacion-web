/* Galeria de footers · parte D (16-20). Cada bloque busca sus .ftNN y no hace nada si no existen.
   El JS solo anade: sin el, los cinco footers quedan completos y quietos. */
(function () {
  'use strict';
  var FT = window.FT;
  if (!FT) return;
  var RM = FT.RM;
  function todos(sel) { return FT.lista(document.querySelectorAll(sel)); }
  function entre(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /* 0 cuando el borde superior asoma por abajo de la ventana; 1 cuando el elemento ya se ve entero (o llena la ventana). */
  function llegada(el, vh) { var r = el.getBoundingClientRect(); return entre((vh - r.top) / Math.min(r.height, vh), 0, 1); }

  /* ---------- 16 · Carta nautica: dibujo al entrar, rosa que sigue al cursor y reloj local ---------- */
  todos('.ft16').forEach(function (ft) {
    if (!RM) {
      ft.classList.add('ft16--js');
      FT.visible(ft, function (on) { if (on) ft.classList.add('is-in'); }, '0px 0px -18% 0px');
      var rosa = ft.querySelector('.ft16__rosa');
      if (rosa && window.matchMedia && matchMedia('(hover: hover)').matches) {
        ft.addEventListener('pointermove', function (e) {
          var r = rosa.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) / (ft.offsetWidth / 2), dy = (e.clientY - (r.top + r.height / 2)) / (ft.offsetHeight / 2);
          rosa.style.setProperty('--giro', (entre(dx * 8 + dy * 3, -10, 10)).toFixed(2) + 'deg');
        });
        ft.addEventListener('pointerleave', function () { rosa.style.setProperty('--giro', '0deg'); });
      }
    }
    var caja = ft.querySelector('.ft16__reloj'), hora = ft.querySelector('.ft16__hora'), fmt, reloj = 0;
    if (!caja || !hora || !window.Intl) return;
    try { fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: RM ? undefined : '2-digit', hour12: false }); } catch (e) { return; }
    function pinta() { var d = new Date(); hora.textContent = fmt.format(d); hora.setAttribute('datetime', d.toISOString()); }
    pinta(); caja.hidden = false;
    FT.visible(ft, function (on) {
      clearInterval(reloj); reloj = 0;
      if (on) { pinta(); reloj = setInterval(pinta, RM ? 30000 : 1000); }
    });
  });

  /* ---------- 17 · Mitad imagen: la imagen se desplaza despacio con el scroll ---------- */
  var f17 = todos('.ft17');
  if (f17.length && !RM) FT.alMedir(function (vh) {
    f17.forEach(function (ft) {
      var caja = ft.querySelector('.ft17__img'), m = ft.querySelector('.ft17__media');
      if (!caja || !m) return;
      var r = caja.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var p = entre((vh - r.top) / (vh + r.height), 0, 1);          /* 0 entra por abajo, 1 sale por arriba */
      m.style.setProperty('--y', ((p - .5) * -r.height * .15).toFixed(1) + 'px');
      m.style.setProperty('--z', (1.1 - llegada(caja, vh) * .1).toFixed(3));
    });
  });

  /* ---------- 18 · Horizonte: zoom suave de la imagen y la palabra que sube a su sitio ---------- */
  var f18 = todos('.ft18');
  if (f18.length && !RM) FT.alMedir(function (vh) {
    f18.forEach(function (ft) {
      var hz = ft.querySelector('.ft18__hz'), img = ft.querySelector('.ft18__media img'), pal = ft.querySelector('.ft18__pal');
      if (!hz) return;
      var r = hz.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var q = llegada(hz, vh);
      if (img) img.style.setProperty('--z', (1.16 - q * .14).toFixed(3));
      if (pal) pal.style.setProperty('--y', ((1 - q) * r.height * .16).toFixed(1) + 'px');
    });
  });

  /* ---------- 19 · Etiqueta de contenedor: las placas entran escalonadas ---------- */
  todos('.ft19').forEach(function (ft) {
    if (RM) return;
    ft.classList.add('ft19--js');
    FT.visible(ft.querySelector('.ft19__hoja--b') || ft, function (on) { if (on) ft.classList.add('is-in'); }, '0px 0px -12% 0px');
  });

  /* ---------- 20 · Perfil del puerto: capas con parallax; el agua y el buque solo se mueven a la vista ---------- */
  var f20 = todos('.ft20');
  f20.forEach(function (ft) {
    if (RM) return;
    ft.classList.add('ft20--js');
    FT.visible(ft.querySelector('.ft20__esc') || ft, function (on) { ft.classList.toggle('is-on', on); }, '80px');
  });
  if (f20.length && !RM) FT.alMedir(function (vh) {
    f20.forEach(function (ft) {
      var esc = ft.querySelector('.ft20__esc');
      if (!esc) return;
      var r = esc.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var d = 1 - llegada(esc, vh), capas = ft.querySelectorAll('.ft20__c'), k = [46, 18, -26];   /* px (en unidades del dibujo) que le faltan a cada capa */
      for (var i = 0; i < capas.length; i++) capas[i].style.setProperty('--x', (d * (k[i] || 0)).toFixed(1) + 'px');
    });
  });
})();
