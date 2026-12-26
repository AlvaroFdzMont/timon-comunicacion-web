/* Galeria de footers · parte B (f06 a f10). Cada bloque busca su .ftNN y no hace nada si no existe.
   Todo es anadido: sin este archivo los footers quedan completos (reloj oculto, desplegables abiertos). */
(function () {
  'use strict';
  var FT = window.FT || {
    RM: false,
    lista: function (n) { return [].slice.call(n); },
    alMedir: function () {},
    visible: function (el, f) { f(true); }
  };
  function q(s, r) { return FT.lista((r || document).querySelectorAll(s)); }
  var SVG_MAS = '<i aria-hidden="true"><svg class="ic" aria-hidden="true"><use href="#i-mas"/></svg></i>';

  /* ---------- 06 · Bento: borde que mira al cursor y reloj de Algeciras ---------- */
  q('.ft06').forEach(function (ft) {
    var fino = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
    if (fino) {
      q('.ft06__c', ft).forEach(function (c) {
        c.addEventListener('pointermove', function (e) {
          var r = c.getBoundingClientRect();
          c.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
          c.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
        });
      });
    }
    var p = ft.querySelector('[data-ft-hora]'), t = p && p.querySelector('time'), fmt = null, reloj = 0;
    if (!t) return;
    try { fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { fmt = null; }
    if (!fmt || !fmt.formatToParts) return;
    function pinta() {
      var o = {};
      fmt.formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
      if (!o.hour || !o.minute) return false;
      var hm = o.hour + ':' + o.minute;
      t.setAttribute('datetime', hm);
      t.innerHTML = FT.RM ? hm : hm + '<span aria-hidden="true">:' + o.second + '</span>';
      return true;
    }
    if (!pinta()) return;
    p.hidden = false;
    FT.visible(ft, function (on) {
      clearInterval(reloj);
      if (on) { pinta(); reloj = setInterval(pinta, FT.RM ? 15000 : 1000); }
    });
  });

  /* ---------- 07 · Tarjeta flotante: la tarjeta de cierre sube un poco al llegar ---------- */
  q('.ft07').forEach(function (ft) {
    var c = ft.querySelector('.ft07__cta');
    if (!c || FT.RM) return;
    FT.alMedir(function (vh) {
      var r = ft.getBoundingClientRect();
      if (r.top > vh + 200 || r.bottom < -200) return;
      var k = 1 - Math.max(0, Math.min(1, (vh - r.top) / Math.min(r.height, vh * .8)));
      c.style.setProperty('--ty', (k * 26).toFixed(1) + 'px');
    });
  });

  /* ---------- 08 · Minimo: los seis servicios en un desplegable ---------- */
  q('.ft08').forEach(function (ft) {
    var marca = ft.querySelector('[data-ft08-sv]'), panel = ft.querySelector('.ft08__panel'), cierre = 0;
    if (!marca || !panel) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ft08__sv';
    b.setAttribute('aria-controls', panel.id);
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span>' + marca.textContent + '</span>' + SVG_MAS;
    marca.parentNode.replaceChild(b, marca);
    panel.hidden = true;
    function abrir(on) {
      clearTimeout(cierre);
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
      panel.classList.remove('is-out');
      if (on) {
        panel.hidden = false;
        panel.classList.remove('is-in'); void panel.offsetWidth; panel.classList.add('is-in');
      } else if (FT.RM) {
        panel.hidden = true;
      } else {
        panel.classList.add('is-out');
        cierre = setTimeout(function () { panel.hidden = true; panel.classList.remove('is-out', 'is-in'); }, 200);
      }
    }
    b.addEventListener('click', function () { abrir(b.getAttribute('aria-expanded') !== 'true'); });
    ft.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true' && (panel.contains(document.activeElement) || document.activeElement === b)) { abrir(false); b.focus(); }
    });
  });

  /* ---------- 09 · Mapa del sitio: en estrecho, cada columna es un acordeon ---------- */
  q('.ft09').forEach(function (ft) {
    if (!('ResizeObserver' in window)) return;
    var cols = q('.ft09__col', ft).map(function (col) {
      var t = col.querySelector('.ft09__t'), pn = col.querySelector('.ft09__pn');
      return t && pn ? { col: col, t: t, pn: pn, txt: t.textContent } : null;
    }).filter(Boolean);
    var modo = null;
    function poner(acc) {
      if (acc === modo) return;
      modo = acc;
      ft.classList.toggle('is-acc', acc);
      cols.forEach(function (c) {
        c.pn.classList.remove('is-in');
        if (!acc) { c.t.textContent = c.txt; c.pn.hidden = false; return; }
        var abierto = c.col.hasAttribute('data-abierto');
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'ft09__tb';
        b.setAttribute('aria-controls', c.pn.id);
        b.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        b.innerHTML = '<span>' + c.txt + '</span>' + SVG_MAS;
        b.addEventListener('click', function () {
          var on = b.getAttribute('aria-expanded') !== 'true';
          b.setAttribute('aria-expanded', on ? 'true' : 'false');
          c.pn.hidden = !on;
          c.pn.classList.toggle('is-in', on);
        });
        c.t.textContent = ''; c.t.appendChild(b);
        c.pn.hidden = !abierto;
      });
    }
    new ResizeObserver(function (es) {
      var w = es[0].contentRect.width;
      if (w) requestAnimationFrame(function () { poner(w <= 720); });
    }).observe(ft);
  });

  /* ---------- 10 · Claro: el timon del bloque azul gira con el scroll ---------- */
  q('.ft10').forEach(function (ft) {
    var c = ft.querySelector('.ft10__cta'), rueda = ft.querySelector('.ft10__rueda');
    if (!c || !rueda || FT.RM) return;
    FT.alMedir(function (vh) {
      var r = c.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) return;
      rueda.style.transform = 'rotate(' + (((vh - r.top) / (vh + r.height)) * 120).toFixed(1) + 'deg)';
    });
  });
})();
