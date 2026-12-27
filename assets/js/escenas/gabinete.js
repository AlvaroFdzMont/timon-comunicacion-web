/* Escena «gabinete» (Gabinete de prensa: el plan completo): el tablero del mes de un gabinete externo.
   Fase 1 · Plan y calendario: se abre el plan del mes y las piezas van cayendo en sus semanas.
   Fase 2 · Cada pieza pasa por ti: llega el aviso «¿Lo apruebas?», el cursor pulsa «Aprobar» y las piezas se publican una a una.
   Fase 3 · Seguimiento: el informe del mes cuenta lo publicado, crecen las barras por semana y queda listo el plan siguiente.
   El lienzo mide 44 x 30 em en la tarjeta normal y 92 x 30 em en la tarjeta a todo el ancho (.sx__c--wide, desde 640 px).
   Estilos en assets/css/escenas/gabinete.css (prefijo eg-). Todos los tiempos, en ms desde el comienzo de cada fase. */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;

  function icono(trazos) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + trazos + '</svg>'; }
  var I_WEB = icono('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.300 3.800 5.100 3.800 8.500s-1.300 6.200-3.800 8.500c-2.500-2.300-3.800-5.100-3.800-8.500s1.300-6.200 3.800-8.500Z"/>');
  var I_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  /* Las ocho piezas del mes, dos por semana: [rótulo, icono] */
  var PIEZAS = [
    ['Nota', E.ico('noticia')], ['Redes', E.ico('redes')],
    ['Artículo', E.ico('lapiz')], ['Vídeo', E.ico('video')],
    ['Evento', E.ico('evento')], ['Web', I_WEB],
    ['Boletín', E.ico('mail')], ['Redes', E.ico('redes')]
  ];
  function pieza(i) {
    var p = PIEZAS[i];
    return '<span class="eg-pz eg-pz--' + (i + 1) + '"><span class="eg-pz__i">' + p[1] + '</span><b>' + p[0] + '</b><i class="eg-pz__ok">' + I_OK + '</i></span>';
  }
  function semana(n) {
    return '<span class="eg-col"><b>Semana ' + n + '</b>' + pieza((n - 1) * 2) + pieza((n - 1) * 2 + 1) + '</span>';
  }
  function barra(n, h) { return '<i class="eg-bar eg-bar--' + n + '" style="--h:' + h + '%"><b>S' + n + '</b></i>'; }

  var html =
    '<div class="eg">' +
      '<div class="e-win eg-plan">' +
        '<div class="e-win__bar"><i></i><i></i><i></i><b>Plan del mes</b>' +
          '<span class="eg-cnt"><b class="eg-cnt__n">0</b>/8 publicadas</span></div>' +
        '<div class="eg-cols">' + semana(1) + semana(2) + semana(3) + semana(4) + '</div>' +
        '<span class="eg-rev"><b>¿Lo apruebas?</b><span class="e-btn eg-rev__b">Aprobar</span></span>' +
        '<i class="e-onda eg-onda"></i>' +
        '<span class="eg-cx">' + E.cursor + '</span>' +
      '</div>' +
      '<div class="e-card eg-inf">' +
        '<p class="eg-inf__h"><b>Informe del mes</b><span class="e-pill">Seguimiento</span></p>' +
        '<p class="eg-kpi"><b class="eg-kpi__n">0</b><span>piezas<br>publicadas</span></p>' +
        '<div class="eg-bars">' + barra(1, 52) + barra(2, 70) + barra(3, 62) + barra(4, 100) + '</div>' +
        '<p class="eg-sig">' + E.ok + '<span>Plan del mes siguiente</span></p>' +
      '</div>' +
    '</div>';

  E.registrar('gabinete', {
    fases: [4200, 4600, 4400],
    pausa: 2600,
    html: html,
    entrar: function (f, api) {
      var c = api.clase, i;

      if (f === 1) {
        /* Entra el tablero (CSS, con .f1) y las piezas caen en su semana, de dos en dos */
        for (i = 0; i < 8; i++) c('.eg-pz--' + (i + 1), 'is-on', 620 + i * 330 + (i % 2 ? -110 : 0));
        c('.eg-cnt', 'is-on', 3300);
      }

      if (f === 2) {
        /* Llega el aviso, el cursor va al botón y lo pulsa */
        c('.eg-rev', 'is-on', 80);
        c('.eg-cx', 'is-1', 320);
        api.clic('.eg-cx .e-cur', 1260, '.eg-onda');
        c('.eg-rev', 'is-ok', 1300);
        c('.eg-rev', 'is-on', 1760, true);
        c('.eg-cx', 'is-2', 1760);
        /* Las piezas se publican una a una y el contador las va sumando */
        for (i = 0; i < 8; i++) {
          c('.eg-pz--' + (i + 1), 'is-ok', 1900 + i * 290);
          api.texto('.eg-cnt__n', String(i + 1), 1900 + i * 290 + 120);
        }
        c('.eg-cnt', 'is-ok', 1900 + 8 * 290);
      }

      if (f === 3) {
        /* El informe: cifra, barras por semana y el plan siguiente */
        c('.eg-inf', 'is-on', 0);
        api.contar('.eg-kpi__n', 0, 8, { en: 620, dur: 900, pasos: 8 });
        for (i = 1; i <= 4; i++) c('.eg-bar--' + i, 'is-on', 1200 + i * 180);
        c('.eg-sig', 'is-on', 2700);
        c('.eg-sig .e-ok', 'is-on', 2900);
      }
    }
  });
})();
