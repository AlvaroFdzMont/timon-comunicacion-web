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
