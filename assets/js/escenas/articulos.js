/* Escena «articulos» — servicio 02 · Artículos y entrevistas.
   Una pieza larga que se compone (fase 1), gana una entrevista (fase 2) y pasa la revisión (fase 3).
   El cursor es el hilo: trae la foto, pone a grabar, lleva la cita al artículo y repasa el texto.
   Todo el movimiento es CSS (assets/css/escenas/articulos.css); aquí solo se decide cuándo pasa cada cosa. */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;
  var ico = E.ico;

  /* Párrafo de líneas simuladas: cada línea crece desde la izquierda, una detrás de otra */
  function par(clase, anchos) {
    var h = '<div class="ea-par ' + clase + '">';
    for (var i = 0; i < anchos.length; i++) h += '<i class="e-sk" style="--w:' + anchos[i] + '%;--i:' + i + '"></i>';
    return h + '</div>';
  }
  /* Línea del primer párrafo: nace a todo el ancho de la página (--w0) y se recoge a su columna (--w1) cuando llega la foto */
  function ancha(i, w0, w1) { return '<i class="e-sk ea-ancha" style="--w0:' + w0 + 'em;--w1:' + w1 + 'em;--i:' + i + '"></i>'; }

  /* Forma de onda de la grabadora: alto máximo, compás y desfase de cada barra (fijos: nada al azar) */
  var ALTO = [.34, .58, .86, .46, 1, .66, .4, .9, .56, .78, .36, 1, .62, .84, .44, .7, .94, .5, .76, .38, .6, .3];
  var COMPAS = [.52, .7, .46, .62, .8, .5, .66, .58, .74, .48, .64, .56, .72, .6, .5, .68, .54, .76, .47, .63, .57, .71];
  function ondas() {
    var h = '';
    for (var i = 0; i < ALTO.length; i++) h += '<i style="--h:' + ALTO[i] + ';--t:' + COMPAS[i] + 's;--d:-' + (i * .13 % .9).toFixed(2) + 's"></i>';
    return h;
  }

  /* La cita destacada: la misma pieza viaja (suelta) y se queda (dentro del artículo) */
  var COMILLA = 'M0 11C0 4.5 4 1 10 0l.8 2.2C7.6 3.2 5.8 4.9 5.4 6.02A5 5 0 1 1 0 11Z';
  var CITA =
    '<svg class="ea-com" viewBox="0 0 24 16" aria-hidden="true"><path d="' + COMILLA + '"/><path transform="translate(13.2)" d="' + COMILLA + '"/></svg>' +
    '<p class="ea-frase">Damos voz a<br>tu empresa.</p>' +
    '<span class="ea-autor"><i></i><i class="e-sk"></i></span>';
  var FOTO = '<img src="assets/img/s-entrevista.jpg" width="960" height="640" alt="" style="object-position:62% 32%">';

  function punto(n, rotulo) {
    return '<div class="ea-chk ea-chk--' + n + '"><span class="ea-chk__c">' + E.ok + '</span><b class="e-txt">' + rotulo + '</b><i class="e-sk"></i></div>';
  }

  E.registrar('articulos', {
    fases: [4600, 4800, 4800],
    pausa: 2600,
    html:
      '<div class="ea">' +

        /* Plano del artículo: de cerca en la fase 1; en la 2 se aleja y se aparta para dejar sitio a la grabadora */
        '<div class="ea-plano">' +
          /* El artículo: una ventana con la página dentro (la página es más larga que la ventana y se desplaza) */
          '<div class="e-win ea-win">' +
            '<div class="e-win__bar ea-bar"><i></i><i></i><i></i>' +
              '<b class="ea-estado"><span class="ea-estado__r"><span><i></i>Borrador</span><span><i></i>Versión final</span></span></b>' +
              '<span class="ea-lee"></span>' +
            '</div>' +
            '<div class="ea-vista"><div class="ea-pag">' +
              '<i class="e-caret ea-cur0"></i>' +
              '<div class="ea-kick"><span class="e-pill">' + ico('noticia') + 'Artículo</span></div>' +
              '<div class="ea-tit"><i class="ea-tl ea-tl--1"></i><i class="ea-sub ea-sub--1"></i><i class="ea-tl ea-tl--2"></i><i class="ea-sub ea-sub--2"></i></div>' +
              '<div class="ea-firma"><i class="ea-av"></i><i class="e-sk e-sk--o" style="--w:5.2em"></i><i class="e-sk" style="--w:3em"></i></div>' +
              '<div class="ea-col ea-col--a">' +
                '<i class="ea-sitio"></i>' +
                '<div class="ea-cita"><i class="ea-visto"></i>' + CITA + '</div>' +
                '<div class="ea-flujo">' +
                  /* Primer párrafo: tres líneas a todo el ancho que se recogen en cinco de columna al llegar la foto.
                     La segunda es la que en la fase 3 se tacha y se reescribe. */
                  '<div class="ea-par ea-par--fin ea-p1">' +
                    ancha(0, 20.4, 9.6) +
                    '<span class="ea-edita">' + ancha(1, 19.2, 8.8) + '<i class="ea-raya"></i><i class="ea-nueva"></i></span>' +
                    ancha(2, 12.8, 9.6) +
                    '<i class="e-sk ea-cabe" style="--w:86%;--i:0"></i><i class="e-sk ea-cabe" style="--w:64%;--i:1"></i>' +
                  '</div>' +
                  par('ea-par--fin ea-p2', [100, 94, 88, 52]) +
                  '<i class="ea-lad ea-l1"></i>' +
                  par('ea-p3', [100, 90, 100, 95, 60]) +
                  par('ea-p4', [100, 88, 96]) +
                '</div>' +
              '</div>' +
              '<div class="ea-col ea-col--b">' +
                '<i class="ea-hueco"></i>' +
                '<div class="ea-foto">' + FOTO + '</div>' +
                '<div class="ea-flujo">' +
                  par('ea-par--fin ea-p5', [96, 100, 90, 100, 70]) +
                  par('ea-par--fin ea-p6', [100, 92, 100, 58]) +
                  '<i class="ea-lad ea-l2"></i>' +
                '</div>' +
              '</div>' +
            '</div></div>' +
          '</div>' +
          /* La foto de la entrevista, mientras el cursor la trae */
          '<div class="ea-vf"><div class="ea-vf__in">' + FOTO + '</div></div>' +
        '</div>' +

        /* La grabadora de la entrevista */
        '<div class="e-card ea-rec">' +
          '<span class="ea-tc"><i></i><b>00:00</b></span>' +
          '<div class="ea-rec__cab">' +
            '<span class="ea-mic">' + ico('micro') + '</span>' +
            '<span class="ea-ondas">' + ondas() + '</span>' +
          '</div>' +
          '<div class="ea-quien">' +
            '<span class="ea-quien__av">' + ico('persona') + ico('caja') + ico('grupo') + '</span>' +
            '<span class="ea-quien__n"><span class="ea-quien__r"><span>Directivos</span><span>Técnicos</span><span>Equipos</span></span></span>' +
            '<span class="ea-quien__p"><i></i><i></i><i></i></span>' +
          '</div>' +
          '<div class="ea-pr ea-pr--p"><b>P</b><span class="ea-pr__l"><i class="e-sk e-sk--o" style="--w:94%"></i><i class="e-sk e-sk--o" style="--w:58%"></i></span></div>' +
          '<div class="ea-pr ea-pr--r"><b>R</b><span class="ea-pr__c"><span class="ea-pr__l"><i class="e-sk" style="--w:82%"></i><i class="e-sk" style="--w:46%"></i></span><p class="e-txt ea-resp"></p></span></div>' +
        '</div>' +

        /* La cita, mientras el cursor la lleva de la grabadora al artículo */
        '<div class="ea-vc"><div class="ea-vc__in">' + CITA + '</div></div>' +

        /* La lista de revisión */
        '<div class="e-card ea-lista">' +
          '<p class="e-mini ea-lista__t">' + ico('lapiz') + 'Revisión</p>' +
          '<span class="ea-lista__b"><i></i></span>' +
          punto(1, 'Titular') + punto(2, 'Citas') + punto(3, 'Estilo') +
        '</div>' +

        /* El sello */
        '<i class="ea-impacto"></i>' +
        '<div class="ea-sello"><span class="ea-sello__in">' + ico('check') + 'Revisado</span></div>' +

        '<i class="e-onda ea-onda ea-onda--1"></i><i class="e-onda ea-onda ea-onda--2"></i>' +
        /* El cursor del kit va dentro de una «mano» que lo lleva: así el clic (scale) no arrastra la posición */
        '<span class="ea-mano"><span class="ea-mano__in">' + E.cursor + '</span></span>' +
      '</div>',

    entrar: function (f, api) {
      var ea = api.$('.ea'), cur = api.$('.e-cur');
      function pon(clase, ms) { api.clase(ea, clase, ms); }
      function quita(clase, ms) { api.clase(ea, clase, ms, true); }
      function visto(n, ms) { api.clase('.ea-chk--' + n, 'is-on', ms); api.clase('.ea-chk--' + n + ' .e-ok', 'is-on', ms); pon('is-v' + n, ms); }

      /* 1 · Artículos en profundidad: la página se compone, llega la foto y el texto sigue creciendo hacia abajo */
      if (f === 1) {
        api.clase('.ea-p1', 'is-on', 520);                 /* primer párrafo, a todo el ancho de la página */
        pon('is-trae', 1120);                              /* el cursor entra con la foto cogida */
        pon('is-sobre', 1250);                             /* el texto se recoge en una columna y le abre sitio */
        pon('is-foto', 2000);                              /* la suelta: encaja en su sitio */
        pon('is-c1', 2360);                                /* el cursor se retira */
        pon('is-foto-ok', 2500);
        api.clase('.ea-p2', 'is-on', 2320);
        api.clase('.ea-p5', 'is-on', 2410);
        pon('is-baja', 2560);                              /* la página se desplaza: es una pieza larga */
        api.clase('.ea-l1', 'is-on', 3080);
        api.clase('.ea-p6', 'is-on', 3180);
        api.clase('.ea-p3', 'is-on', 3340);
        api.clase('.ea-l2', 'is-on', 3780);
        api.clase('.ea-p4', 'is-on', 4020);
      }

      /* 2 · Entrevistas: se pregunta, se graba, se transcribe y la mejor respuesta viaja al artículo como cita destacada */
      if (f === 2) {
        var rec = api.$('.ea-rec'), quien = api.$('.ea-quien'), tc = api.$('.ea-tc b');
        pon('is-c2', 200);                                 /* el cursor va al micro */
        api.clase('.ea-pr--p', 'is-on', 540);              /* la pregunta, preparada */
        api.clase('.ea-pr--r', 'is-on', 680);              /* y el sitio de la respuesta */
        api.clic(cur, 980, '.ea-onda--1');
        api.clase(rec, 'is-rec', 1060);                    /* grabando */
        pon('is-c2b', 1260);
        api.clase('.ea-pr--r', 'is-voz', 1400);            /* la respuesta se transcribe */
        api.escribir('.ea-resp', 'Damos voz a tu empresa.', { en: 1500, cada: 40, reposo: 300 });
        api.clase(quien, 'is-2', 1700);                    /* Directivos → Técnicos → Equipos */
        api.clase(quien, 'is-3', 2760);
        api.texto(tc, '00:01', 2060);
        api.texto(tc, '00:02', 3060);
        api.texto(tc, '00:03', 4060);
        pon('is-c3', 2640);                                /* el cursor va a la respuesta */
        pon('is-elige', 2760);                             /* la respuesta queda señalada */
        api.clic(cur, 3300, '.ea-onda--2');
        pon('is-coge', 3360);                              /* se convierte en cita y se levanta */
        pon('is-abre', 3480);                              /* el artículo le abre sitio */
        pon('is-lleva', 3540);                             /* viaja con el cursor */
        pon('is-cita', 4380);                              /* encaja en la columna */
        pon('is-c4', 4620);
        pon('is-cita-ok', 4700);                           /* ya es parte de la página (antes de que esta vuelva arriba) */
      }

      /* 3 · Un mensaje periodístico de calidad: repaso del titular, de la cita y del estilo, y sello */
      if (f === 3) {
        quita('is-baja', 0);                               /* de vuelta al principio de la pieza */
        pon('is-c5', 320);
        pon('is-marca', 1080);                             /* el marcador subraya el titular */
        visto(1, 1640);
        pon('is-c6', 1780);                                /* la cita */
        pon('is-verifica', 2060);
        visto(2, 2420);
        pon('is-c7', 2480);                                /* una línea se tacha... */
        pon('is-tacha', 2900);
        pon('is-nueva', 3300);                             /* ...y se reescribe */
        visto(3, 3760);
        pon('is-c8', 3700);                                /* el cursor se va */
        pon('is-sello', 4000);                             /* cae el sello */
        pon('is-golpe', 4270);
        pon('is-final', 4320);                             /* «Borrador» → «Versión final» */
      }
    }
  });
})();
