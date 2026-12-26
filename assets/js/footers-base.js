/* Galeria de footers · Timon Comunicacion · maqueta local. Armazon: cabecera de cada version, indice, "Ver en movil" y
   utilidades comunes (window.FT). REFS y PICKS (referencias y recomendados) se definen en la pagina, encima de este archivo. */
(function () {
  'use strict';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var REFS = window.REFS || {}, PICKS = window.PICKS || [];
  var idx = document.getElementById('idx'), pendiente = false, medidores = [];
  function lista(n) { return [].slice.call(n); }
  function medir() { pendiente = false; var vh = window.innerHeight; medidores.forEach(function (f) { f(vh); }); }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }

  /* FT.alMedir(fn): fn(altoVentana) se llama en cada scroll/resize (un requestAnimationFrame para todos).
     FT.visible(el, fn): fn(true|false) cuando el elemento entra o sale de la pantalla. FT.RM: movimiento reducido. */
  window.FT = {
    RM: RM, lista: lista,
    alMedir: function (f) { medidores.push(f); pedir(); },
    visible: function (el, f, margen) {
      if (!('IntersectionObserver' in window)) { f(true); return; }
      new IntersectionObserver(function (es) { es.forEach(function (e) { f(e.isIntersecting); }); }, { rootMargin: margen || '0px' }).observe(el);
    }
  };

  lista(document.querySelectorAll('.fx')).forEach(function (s) {
    var id = s.id, nn = id.replace(/\D/g, ''), pick = PICKS.indexOf(id) > -1;
    var h = document.createElement('header'); h.className = 'fx__h';
    h.innerHTML = '<span class="fx__n">' + nn + '</span><div><h2>' + s.dataset.n + (pick ? '<small>Recomendado</small>' : '') + '</h2><p>' + s.dataset.d + '</p></div><button class="fx__mv" type="button" aria-pressed="false">Ver en móvil</button>';
    s.insertBefore(h, s.firstChild);
    var refs = (REFS[id] || []).map(function (r) { return '<a href="' + r[1] + '" target="_blank" rel="noopener">' + r[0] + '</a>' + (r[2] ? ' <span>(' + r[2] + ')</span>' : ''); }).join(' · ');
    var ft = document.createElement('div'); ft.className = 'fx__f';
    ft.innerHTML = '<p><b>A favor</b>' + (s.dataset.si || '') + '</p><p><b>Ojo</b>' + (s.dataset.ojo || '') + '</p><p><b>Referencias</b>' + (refs || '<span>Idea propia, sin referencia directa.</span>') + '</p>';
    s.appendChild(ft);
    var f = s.querySelector('.f'), mv = h.querySelector('.fx__mv');
    mv.addEventListener('click', function () {
      var on = f.classList.toggle('is-movil');
      mv.setAttribute('aria-pressed', on); mv.textContent = on ? 'Ver en escritorio' : 'Ver en móvil';
      setTimeout(pedir, 500);
    });
    if (idx) { var a = document.createElement('a'); a.href = '#' + id; a.textContent = nn; a.title = s.dataset.n; if (pick) a.className = 'is-pick'; idx.appendChild(a); }
  });

  /* Videos de los footers: solo se reproducen a la vista (y nunca con movimiento reducido). */
  lista(document.querySelectorAll('.f video[data-auto]')).forEach(function (v) {
    v.muted = true; v.playsInline = true; v.loop = true;
    if (RM) return;
    window.FT.visible(v, function (on) { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }, '120px');
  });

  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  medir();
})();
