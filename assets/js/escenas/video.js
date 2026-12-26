/* Escena «video» (04 · Vídeo marketing): un editor de vídeo en plano fijo, monitor arriba y línea de tiempo abajo.
   Lo que se añade al montaje aparece siempre en la línea de tiempo a la altura del cabezal.
   F1 Presentación corporativa: reproducir, entra la mosca, se coloca el rótulo y se pone la transición en el corte.
   F2 Explicación de procesos: el cabezal cruza la transición (cortinilla) y el cursor dibuja el esquema 1 → 2 → 3;
      abajo crecen el bloque de gráficos y la locución.
   F3 Eventos y proyectos destacados: multicámara (cada cambio de plano deja un corte y un marcador) y exportación.
   Todo cuelga del reloj del motor (api.clase / api.texto): ningún temporizador propio. */
(function () {
  'use strict';
  if (!window.Escenas) return;
  var E = window.Escenas;

  /* Duraciones (ms). El cabezal recorre cada clip en lo que dura su fase (la primera, desde que se pulsa reproducir) */
  var F1 = 4600, F2 = 4500, F3 = 4800, PLAY = 600;
  /* Ancho de cada clip en la línea de tiempo (em): proporcional a lo que tarda el cabezal en cruzarlo */
  var C1 = 10.5, C2 = 11.81, C3 = 12.59;
  /* Instantes del guion que también fijan posiciones en la línea de tiempo */
  var ROTULO = 1620;                              /* F1: se coloca el rótulo */
  var N1 = 950, N2 = 1590, N3 = 2230, FIN_ESQ = 4250;   /* F2: pasos del esquema y su salida */
  var LLAMADA = 2840;                             /* F2: llamada sobre la grúa */
  var VOZ0 = 600, VOZ1 = 4300;                    /* F2: locución */
  var CAM2 = 800, CAM3 = 1420;                    /* F3: cambios de cámara */
  var DEST = CAM2 + 170;                          /* F3: entra la etiqueta «Destacado» */
  var EXPORTA = 2960, CARGA = 1360;               /* F3: arranca la exportación y lo que tarda */

  function img(n) { return '<img src="assets/img/' + n + '.webp" alt="" decoding="async" draggable="false">'; }
  function veces(s, n) { var r = ''; while (n--) r += s; return r; }
  function tira(foto, n) { return veces('<i class="ev-fot">' + img(foto) + '</i>', n); }
  function em(v) { return v.toFixed(2) + 'em'; }
  function dd(n) { return (n < 10 ? '0' : '') + n; }
  /* Código de tiempo mm:ss:ff (25 fotogramas por segundo) */
  function codigo(ms) { var s = Math.floor(ms / 1000); return '00:' + dd(s) + ':' + dd(Math.floor((ms - s * 1000) / 40)); }
  /* El código de tiempo corre de «desde» a «hasta» (ms de vídeo) a partir del instante «en» de la fase */
  function reloj(api, el, desde, hasta, en) {
    var dur = hasta - desde, paso = 120;
    for (var t = paso; t < dur; t += paso) api.texto(el, codigo(desde + t), en + t);
    api.texto(el, codigo(hasta), en + dur);
  }
  /* Tanto por ciento de la exportación: los mismos tramos que la barra (@keyframes ev-carga) */
  var TRAMOS = [[0, 0], [0.3, 44], [0.56, 61], [1, 100]];
  function carga(api, el, en, dur) {
    var pasos = 34;
    for (var k = 1; k <= pasos; k++) {
      var p = k / pasos, v = 100;
      for (var i = 1; i < TRAMOS.length; i++) {
        if (p <= TRAMOS[i][0]) { v = TRAMOS[i - 1][1] + (TRAMOS[i][1] - TRAMOS[i - 1][1]) * (p - TRAMOS[i - 1][0]) / (TRAMOS[i][0] - TRAMOS[i - 1][0]); break; }
      }
      api.texto(el, Math.round(v) + ' %', en + dur * p);
    }
  }

  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 5.2v13.6a.9.9 0 0 0 1.37.77l10.9-6.8a.9.9 0 0 0 0-1.54L9.57 4.43a.9.9 0 0 0-1.37.77Z"/></svg>';
  var PAUSA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.2" y="4.6" width="4.2" height="14.8" rx="1.1"/><rect x="13.6" y="4.6" width="4.2" height="14.8" rx="1.1"/></svg>';
  var TRANS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.2v11.6a.8.8 0 0 0 1.3.63L12 13.2v-2.4L5.8 5.57a.8.8 0 0 0-1.3.63ZM19.5 6.2v11.6a.8.8 0 0 1-1.3.63L12 13.2v-2.4l6.2-5.23a.8.8 0 0 1 1.3.63Z"/></svg>';
  /* Bloque de rótulo de la pista de gráficos: relleno que crece con el cabezal y la raya del texto */
  var ROT = '<i class="ev-blo__f"></i><i class="ev-blo__r"></i>';

  /* Un clip de la pista de vídeo: tira de fotogramas y rótulo */
  function clip(n, foto, rotulo, izq, ancho, extra) {
    return '<span class="ev-clip ev-c' + n + '" style="left:' + em(izq + 0.08) + ';width:' + em(ancho - 0.16) + '">' +
      '<span class="ev-clip__in">' + tira(foto, 3) + (extra || '') + '</span><b>' + rotulo + '</b></span>';
  }
  /* Paso del esquema: la ficha blanca y, encima, su versión encendida (azul) que se funde al explicarlo */
  function nodo(n) { return '<span class="ev-nodo ev-n' + n + '"><b>' + n + '</b><i><b>' + n + '</b></i></span>'; }
  function cam(n, foto) { return '<span class="ev-cam ev-cam' + n + '" style="--i:' + (n - 1) + '"><span class="ev-cam__c"><span class="ev-cam__f">' + img(foto) + '</span><b>' + n + '</b></span></span>'; }
  function seg(n, foto, izq, cuantas) { return '<span class="ev-seg ev-seg' + n + '" style="left:' + em(izq - 0.08) + '">' + tira(foto, cuantas) + '</span>'; }

  var HTML =
    '<div class="ev">' +
      /* --- Monitor --- */
      '<div class="e-card ev-mon">' +
        '<div class="ev-pic">' +
          '<div class="ev-shot ev-s1">' + img('equipo-1100') +
            '<i class="ev-guias"><i></i><i></i></i>' +
            '<div class="ev-lt">' +
              '<i class="ev-lt__b"></i>' +
              '<span class="ev-lt__m"><span class="ev-lt__p1"><b>Presentación corporativa</b></span></span>' +
              '<span class="ev-lt__m"><span class="ev-lt__p2"><i>Damos voz a tu empresa.</i></span></span>' +
              '<span class="ev-lt__sel"><i></i><i></i></span>' +
            '</div>' +
          '</div>' +
          '<div class="ev-shot ev-s2"><div class="ev-s2__in">' + img('terminal-1200') +
            '<div class="ev-esq">' +
              '<svg class="ev-dia" viewBox="0 0 280 148" aria-hidden="true">' +
                '<path class="ev-fl ev-fl1" pathLength="100" d="M64.5 86.5Q92 64 118.5 66.5"/>' +
                '<path class="ev-pt ev-pt1" d="M111.2 69.8l8.1-3.2-7.3-4.7"/>' +
                '<path class="ev-fl ev-fl2" pathLength="100" d="M153.5 69.5Q186 68 208 85.5"/>' +
                '<path class="ev-pt ev-pt2" d="M200.1 84.3l8.5 1.7-3.5-7.9"/>' +
                '<path class="ev-guia" pathLength="100" d="M110.5 30.5 131 26.5"/>' +
              '</svg>' +
              '<span class="ev-mira"></span>' +
              '<span class="ev-nota">' + E.ico('caja') + '<i class="e-sk" style="--w:4.6em"></i><i class="e-sk" style="--w:3em"></i></span>' +
              nodo(1) + nodo(2) + nodo(3) +
            '</div>' +
          '</div></div>' +
          '<div class="ev-shot ev-s3 ev-s3a">' + img('s-eventos') + '</div>' +
          '<div class="ev-shot ev-s3 ev-s3b">' + img('s-entrevistas') + '</div>' +
          '<div class="ev-shot ev-s3 ev-s3c">' + img('s-video') + '</div>' +
          '<i class="ev-flash"></i>' +
          '<i class="ev-corti"><i></i></i>' +
          '<i class="ev-dim"></i>' +
          '<span class="ev-dest">' + E.ico('chispa') + 'Destacado</span>' +
          '<span class="ev-bug">' + E.ico('timon') + '</span>' +
          '<span class="ev-play">' + PLAY_SVG + '</span>' +
        '</div>' +
        '<div class="ev-bar">' +
          '<span class="ev-pp"><span class="ev-pp__a">' + PLAY_SVG + '</span><span class="ev-pp__b">' + PAUSA_SVG + '</span></span>' +
          '<b class="ev-tc">00:00:00</b>' +
          '<span class="ev-exp"><span>Exportar</span><span class="ev-exp__si">Exportar</span></span>' +
        '</div>' +
      '</div>' +
      /* --- Cámaras del evento (entran en la fase 3) --- */
      cam(1, 's-eventos') + cam(2, 's-entrevistas') + cam(3, 's-video') +
      /* --- Línea de tiempo --- */
      '<div class="e-card ev-tl">' +
        '<div class="ev-cab">' +
          '<span class="ev-cab__v">' + E.ico('video') + '</span>' +
          '<span class="ev-cab__g">' + E.ico('lapiz') + '</span>' +
          '<span class="ev-cab__a">' + E.ico('micro') + '<i class="ev-rec"></i></span>' +
        '</div>' +
        '<div class="ev-lanes">' +
          '<i class="ev-regla"></i>' +
          '<div class="ev-pista ev-v">' +
            clip(1, 'equipo-1100', 'Presentación', 0, C1) +
            clip(2, 'terminal-1200', 'Procesos', C1, C2) +
            clip(3, 's-eventos', 'Eventos', C1 + C2, C3, seg(2, 's-entrevistas', C3 * CAM2 / F3, 6) + seg(3, 's-video', C3 * CAM3 / F3, 3)) +
            '<i class="ev-velo"><i></i></i>' +
            '<span class="ev-tr">' + TRANS_SVG + '<i class="ev-tr__on">' + TRANS_SVG + '</i></span>' +
          '</div>' +
          '<div class="ev-pista ev-g"><i class="ev-blo ev-g1">' + ROT + '</i><i class="ev-blo ev-g2"></i><i class="ev-blo ev-g3">' + ROT + '</i></div>' +
          '<div class="ev-pista ev-a"><span class="ev-voz"></span></div>' +
          '<span class="ev-marca ev-m1"><i>' + E.ico('chispa') + '</i></span>' +
          '<span class="ev-marca ev-m2"><i>' + E.ico('chispa') + '</i></span>' +
          '<i class="ev-ph"></i>' +
        '</div>' +
      '</div>' +
      /* --- Exportación --- */
      '<div class="e-card ev-out">' +
        '<span class="ev-out__ic">' + E.ico('video') + '<span class="ev-out__ok">' + E.ok + '</span></span>' +
        '<span class="ev-out__t">Exportando…</span>' +
        '<span class="ev-out__f"><i class="ev-out__bar"><i></i></i><b class="ev-out__n">0 %</b></span>' +
      '</div>' +
      /* --- Ondas de clic y cursor --- */
      '<i class="e-onda ev-o1"></i><i class="e-onda ev-o2"></i><i class="e-onda ev-o3"></i><i class="e-onda ev-o4"></i><i class="e-onda ev-o5"></i>' +
      '<i class="e-onda ev-o6"></i><i class="e-onda ev-o7"></i><i class="e-onda ev-o8"></i><i class="e-onda ev-o9"></i><i class="e-onda ev-o10"></i>' +
      '<span class="ev-cur">' + E.cursor + '</span>' +
    '</div>';

  E.registrar('video', {
    fases: [F1, F2, F3],
    pausa: 2600,
    html: HTML,
    montar: function (art) {
      /* Lo que depende de los instantes del guion se coloca aquí, para que guion y dibujo no se descuadren */
      var $ = function (s) { return art.querySelector(s); };
      var g1 = $('.ev-g1'), g2 = $('.ev-g2'), g3 = $('.ev-g3'), voz = $('.ev-voz');
      g1.style.left = em(C1 * (ROTULO - PLAY) / (F1 - PLAY));
      g1.style.width = em(C1 * (F1 - ROTULO) / (F1 - PLAY));
      g1.style.setProperty('--dur', (F1 - ROTULO) + 'ms');
      /* Esquema: un tramo por paso, cada uno crece mientras el cabezal lo recorre */
      var pasos = [N1, N2, N3, FIN_ESQ], total = FIN_ESQ - N1, h2 = '';
      for (var k = 0; k < 3; k++) {
        h2 += '<i class="ev-blo__f" style="left:' + ((pasos[k] - N1) / total * 100).toFixed(2) + '%;width:calc(' + ((pasos[k + 1] - pasos[k]) / total * 100).toFixed(2) + '% - ' + (k < 2 ? '.14em' : '0em') +
          ');--dur:' + (pasos[k + 1] - pasos[k]) + 'ms;--en:' + (pasos[k] - N1) + 'ms"></i>';
      }
      g2.style.left = em(C1 + C2 * N1 / F2);
      g2.style.width = em(C2 * total / F2);
      g2.innerHTML = h2;
      g3.style.left = em(C1 + C2 + C3 * DEST / F3);
      g3.style.width = em(C3 * (F3 - DEST) / F3 - 0.08);
      g3.style.setProperty('--dur', (F3 - DEST) + 'ms');
      /* Locución: un bloque que crece con el cabezal y, dentro, barras que brotan cuando pasa por ellas */
      var x0 = C1 + C2 * VOZ0 / F2, ancho = C2 * (VOZ1 - VOZ0) / F2, paso = 0.42, h = '<span class="ev-voz__f"></span>';
      voz.style.left = em(x0);
      voz.style.width = em(ancho);
      voz.style.setProperty('--dur', (VOZ1 - VOZ0) + 'ms');
      voz.style.setProperty('--en', VOZ0 + 'ms');
      for (var i = 0, x = 0.34; x < ancho - 0.3; i++, x += paso) {
        var a = 0.24 + 0.76 * Math.abs(Math.sin(i * 0.9 + 0.4) * Math.sin(i * 0.37 + 1.1)) + (i * 7 % 5) * 0.03;
        h += '<i style="left:' + em(x) + ';height:' + em(Math.min(1, a) * 1.3) + ';--d:' + Math.round(VOZ0 + x / C2 * F2) + 'ms"></i>';
      }
      voz.innerHTML = h;
      $('.ev-m1').style.left = em(C1 + C2 + C3 * CAM2 / F3);
      $('.ev-m2').style.left = em(C1 + C2 + C3 * CAM3 / F3);
      $('.ev-out').style.setProperty('--carga', CARGA + 'ms');
    },
    entrar: function (f, api) {
      /* «cur» es el envoltorio que se mueve; «punta», el cursor del kit, que es quien hace el clic */
      var ev = api.$('.ev'), cur = api.$('.ev-cur'), punta = api.$('.e-cur'), tc = api.$('.ev-tc');
      if (f === 1) {
        /* Reproducir */
        api.clase(cur, 'is-1', 0);
        api.clic(punta, PLAY - 60, '.ev-o1');
        api.clase(ev, 'is-on', PLAY);
        reloj(api, tc, 0, F1 - PLAY, PLAY);
        api.clase('.ev-bug', 'is-on', 1020);
        /* Rótulo: el cursor lo coloca (guías y marco de selección) y entra por capas */
        api.clase(cur, 'is-2', 1000);
        api.clic(punta, ROTULO - 60, '.ev-o2');
        api.clase('.ev-guias', 'is-on', ROTULO - 30);
        api.clase('.ev-lt__sel', 'is-on', ROTULO - 20);
        api.clase('.ev-lt', 'is-on', ROTULO);
        api.clase('.ev-g1', 'is-on', ROTULO);
        api.clase('.ev-cab__g', 'is-on', ROTULO);
        api.clase('.ev-guias', 'is-no', ROTULO + 800);
        api.clase('.ev-lt', 'is-brillo', 2900);
        /* Transición en el corte con el clip siguiente */
        api.clase(cur, 'is-3', 3020);
        api.clase('.ev-lt__sel', 'is-no', 3080);
        api.clic(punta, 3660, '.ev-o3');
        api.clase('.ev-tr', 'is-on', 3720);
        api.clase(cur, 'is-3b', 3980);
      }
      if (f === 2) {
        api.clase(ev, 'is-p2', 0);
        reloj(api, tc, F1 - PLAY, F1 - PLAY + F2, 0);
        api.clase('.ev-tr', 'is-va', 0);
        api.clase('.ev-tr', 'is-va', 760, true);
        api.clase('.ev-cab__a', 'is-on', VOZ0);
        api.clase('.ev-cab__a', 'is-on', VOZ1, true);
        /* El cursor dibuja el esquema: paso, flecha, paso, flecha, paso */
        api.clase(cur, 'is-4', 380);
        api.clic(punta, N1 - 50, '.ev-o4');
        api.clase('.ev-n1', 'is-on', N1);
        api.clase('.ev-g2', 'is-on', N1);
        api.clase(cur, 'is-5', N1 + 60);
        api.clase('.ev-fl1', 'is-on', N1 + 60);
        api.clase('.ev-pt1', 'is-on', N2 - 110);
        api.clic(punta, N2 - 50, '.ev-o5');
        api.clase('.ev-n2', 'is-on', N2);
        api.clase(cur, 'is-6', N2 + 60);
        api.clase('.ev-fl2', 'is-on', N2 + 60);
        api.clase('.ev-pt2', 'is-on', N3 - 110);
        api.clic(punta, N3 - 50, '.ev-o6');
        api.clase('.ev-n3', 'is-on', N3);
        /* Llamada sobre la grúa: el cursor la marca y de la mira sale la nota */
        api.clase(cur, 'is-7', N3 + 70);
        api.clase('.ev-s2', 'is-zoom', 2500);
        api.clic(punta, LLAMADA - 50, '.ev-o7');
        api.clase('.ev-mira', 'is-on', LLAMADA);
        api.clase('.ev-guia', 'is-on', LLAMADA + 140);
        api.clase('.ev-nota', 'is-on', LLAMADA + 300);
        api.clase(cur, 'is-7b', LLAMADA + 300);
        /* La explicación recorre los pasos */
        api.clase('.ev-n1', 'is-luz', 3500);
        api.clase('.ev-n2', 'is-luz', 3740);
        api.clase('.ev-n3', 'is-luz', 3980);
        api.clase('.ev-esq', 'is-sale', FIN_ESQ);
      }
      if (f === 3) {
        api.clase(ev, 'is-p3', 0);
        reloj(api, tc, F1 - PLAY + F2, F1 - PLAY + F2 + F3, 0);
        api.clase('.ev-cam1', 'is-directo', 420);
        /* Multicámara: cada cambio de plano deja un corte y un marcador de destacado */
        api.clase(cur, 'is-8', 240);
        api.clic(punta, CAM2 - 40, '.ev-o8');
        api.clase(ev, 'is-cam2', CAM2);
        api.clase('.ev-cam1', 'is-directo', CAM2, true);
        api.clase('.ev-cam2', 'is-directo', CAM2);
        api.clase('.ev-m1', 'is-on', CAM2 + 90);
        api.clase('.ev-dest', 'is-on', DEST);
        api.clase('.ev-g3', 'is-on', DEST);
        api.clase(cur, 'is-9', CAM2 + 160);
        api.clic(punta, CAM3 - 40, '.ev-o9');
        api.clase(ev, 'is-cam3', CAM3);
        api.clase('.ev-cam2', 'is-directo', CAM3, true);
        api.clase('.ev-cam3', 'is-directo', CAM3);
        api.clase('.ev-m2', 'is-on', CAM3 + 90);
        api.clase('.ev-dest', 'is-otra', CAM3 + 90);
        /* Exportación: el botón se arma, el cursor lo pulsa y de él sale el aviso con el progreso */
        api.clase('.ev-exp', 'is-armado', EXPORTA - 1060);
        api.clase(cur, 'is-10', EXPORTA - 1000);
        api.clic(punta, EXPORTA - 360, '.ev-o10');
        api.clase('.ev-exp', 'is-pulsa', EXPORTA - 360);
        api.clase('.ev-exp', 'is-armado', EXPORTA - 220, true);
        api.clase('.ev-out', 'is-on', EXPORTA - 290);
        api.clase('.ev-out', 'is-va', EXPORTA);
        carga(api, '.ev-out__n', EXPORTA, CARGA);
        api.clase(cur, 'is-11', EXPORTA + 80);
        api.texto('.ev-out__t', 'Exportado', EXPORTA + CARGA);
        api.clase('.ev-out', 'is-ok', EXPORTA + CARGA);
        api.clase('.ev-out .e-ok', 'is-on', EXPORTA + CARGA + 40);
      }
    }
  });
})();
