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
