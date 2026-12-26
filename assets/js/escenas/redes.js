/* Escena «redes» (servicio 03 · Redes sociales profesionales): del calendario a la publicación y a la conversación.
   1 · Calendario de publicaciones: el mes se dibuja, caen las publicaciones y un borrador se arrastra hasta su día.
   2 · Diseño y redacción de contenidos: ese día se abre y es el editor: se compone la pieza, se prueba el color y se escribe el pie.
   3 · Seguimiento de la interacción: la misma pieza, ya publicada en el móvil, recibe reacciones y comentarios, y se responde.
   Estilos en assets/css/escenas/redes.css. Todo sale del reloj del motor (api): ni temporizadores ni estado propio. */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;
  var ico = E.ico;

  /* --- Calendario: cinco semanas. La casilla 18 (viernes de la tercera semana) es la que se elige --- */
  var META = 18, HOY = 9, PASO = [26, 25];        /* elegida · hoy · casillas que sobrevuela el borrador */
  var PUBLIS = { 2: ['noticia', ''], 4: ['redes', 'a'], 7: ['video', ''], 10: ['noticia', 'a'], 15: ['redes', ''], 21: ['megafono', 'a'], 24: ['video', ''], 30: ['noticia', ''], 32: ['redes', 'a'] };
  function calendario() {
    var h = '', orden = 0;
    for (var k = 0; k < 35; k++) {
      var r = Math.floor(k / 7), c = k % 7;
      var dia = k < 2 ? 29 + k : (k > 32 ? k - 32 : k - 1);
      var cls = 'er-d' + (k < 2 || k > 32 ? ' er-d--f' : '') + (c > 4 ? ' er-d--o' : '') + (k === META ? ' er-d--meta' : '') + (k === PASO[0] ? ' er-d--p1' : '') + (k === PASO[1] ? ' er-d--p2' : '') + (k === HOY ? ' er-d--hoy' : '');
      h += '<span class="' + cls + '" style="--r:' + r + ';--c:' + c + '"><b>' + dia + '</b>';
      if (PUBLIS[k]) h += '<span class="er-p' + (PUBLIS[k][1] ? ' er-p--' + PUBLIS[k][1] : '') + '" style="--j:' + (orden++) + '">' + ico(PUBLIS[k][0]) + '<i></i></span>';
      if (k === META) h += '<i class="er-hueco"></i><i class="er-aro"></i><span class="er-plan">' + ico('lapiz') + '<i></i></span>';
      h += '</span>';
    }
    return h;
  }
  function semana() {
    var d = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], h = '';
    for (var i = 0; i < 7; i++) h += '<b style="--c:' + i + '">' + d[i] + '</b>';
    return h;
  }
  function likes() {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<span class="er-like er-like--' + i + '">' + ico('like') + '</span>';
    return h;
  }
  function ondas() {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<i class="e-onda er-onda er-onda--' + i + '"></i>';
    return h;
  }

  var HTML =
    '<div class="er">' +
      /* 1 · El calendario del mes */
      '<div class="e-win er-cal">' +
        '<div class="e-win__bar"><i></i><i></i><i></i><b>Calendario</b><span class="er-cal__nav"><i></i><i></i></span></div>' +
        '<div class="er-sem">' + semana() + '</div>' +
        '<div class="er-dias">' + calendario() + '</div>' +
      '</div>' +
      /* El borrador que se arrastra hasta su día */
      '<div class="e-card er-bor"><span class="er-bor__ic">' + ico('lapiz') + '</span><b class="e-mini er-bor__t">Borrador</b><i class="e-sk er-bor__l"></i></div><i class="er-bor-hueco"></i>' +
      '<span class="e-tag er-tag er-tag--plan">' + ico('check') + 'Planificado</span>' +
      /* 2 · El editor de la publicación (crece desde la casilla elegida) */
      '<div class="e-win er-ed">' +
        '<div class="e-win__bar"><i></i><i></i><i></i><b>Publicación</b></div>' +
        '<div class="er-lienzo"></div>' +
        '<div class="er-tb"><i class="er-mu er-mu--1" style="--i:0"></i><i class="er-mu er-mu--2" style="--i:1"></i><i class="er-mu er-mu--3" style="--i:2"></i><i class="er-anillo"></i><i class="er-tb__raya"></i><b class="er-tb__aa">Aa</b></div>' +
        '<b class="e-mini er-col__t">Texto</b>' +
        '<div class="er-pie"><i class="er-l er-l--1"></i><i class="er-l er-l--2"></i><i class="er-l er-l--3"></i><i class="er-car"></i></div>' +
        '<b class="e-mini er-col__t er-col__t--f">Fecha</b>' +
        '<div class="er-fecha">' + ico('evento') + '<b>Vie · 10:00</b></div>' +
        '<span class="e-btn er-prog"><span class="er-prog__a">' + ico('evento') + 'Programar</span><span class="er-prog__b">' + E.ok + 'Programado</span></span>' +
      '</div>' +
      /* 3 · El móvil donde queda publicada */
      '<div class="er-tel">' +
        '<i class="er-tel__notch"></i>' +
        '<span class="er-tel__av">' + ico('timon') + '</span>' +
        '<i class="e-sk e-sk--o er-tel__l er-tel__l--1"></i><i class="e-sk er-tel__l er-tel__l--2"></i>' +
        '<span class="er-acc er-acc--like">' + ico('like') + '</span>' +
        '<span class="er-acc er-acc--com">' + ico('coment') + '<i class="er-dot"></i></span>' +
        '<span class="er-acc er-acc--env">' + ico('envio') + '</span>' +
        '<i class="e-sk e-sk--o er-tel__p er-tel__p--1"></i><i class="e-sk er-tel__p er-tel__p--2"></i><i class="e-sk er-tel__p er-tel__p--3"></i>' +
      '</div>' +
      /* La pieza: se compone en el editor y vuela al móvil */
      '<div class="er-pieza"><div class="er-pieza__in">' +
        '<img class="er-foto" src="assets/img/puerto-buque.webp" width="640" height="478" alt="" decoding="async">' +
        '<i class="er-velo"></i>' + likes() + '<i class="er-guia er-guia--v"></i><i class="er-guia er-guia--h"></i>' +
        '<i class="er-arco"></i>' +
        '<span class="er-sello">' + ico('timon') + '</span>' +
        '<div class="er-panel"><b class="er-lema"><span><i>Damos voz</i></span><span><i>a tu empresa.</i></span></b><b class="er-lema er-lema--o" aria-hidden="true"><span><i>Damos voz</i></span><span><i>a tu empresa.</i></span></b><i class="er-sel"><i></i><i></i><i></i><i></i></i></div>' +
      '</div></div>' +
      '<span class="e-tag er-tag er-tag--pub">' + ico('check') + 'Publicado</span>' +
      /* La conversación */
      '<div class="er-com er-com--a"><span class="er-com__av">' + ico('persona') + '</span><div class="er-com__b"><i class="e-sk e-sk--o" style="--w:36%"></i><i class="e-sk" style="--w:94%"></i><i class="e-sk" style="--w:62%"></i><span class="er-com__like">' + ico('like') + '</span></div></div>' +
      '<div class="er-com er-com--b"><span class="er-com__av">' + ico('persona') + '</span><div class="er-com__b"><i class="e-sk e-sk--o" style="--w:44%"></i><i class="e-sk" style="--w:82%"></i></div></div>' +
      '<b class="er-resp">Responder</b>' +
      '<i class="er-hilo"></i>' +
      '<div class="er-rep"><span class="er-rep__av">' + ico('timon') + '</span><div class="er-rep__b"><span class="er-rep__pts"><i></i><i></i><i></i></span><i class="er-rl er-rl--1"></i><i class="er-rl er-rl--2"></i><i class="er-rcar"></i><span class="er-rep__ok">' + E.ok + '</span></div></div>' +
      ondas() +
      E.cursor +
    '</div>';

  E.registrar('redes', {
    fases: [4200, 4800, 4800],
    pausa: 2600,
    html: HTML,
    entrar: function (f, api) {
      var cur = api.$('.e-cur'), raiz = api.$('.er');

      /* 1 · Calendario de publicaciones (el dibujo del mes y la caída de las publicaciones van por CSS, con .f1) */
      if (f === 1) {
        api.clase(cur, 'is-1', 1150);                       /* el cursor entra y va a por el borrador */
        api.clase(cur, 'is-agarra', 1960);
        api.clase('.er-bor', 'is-cogido', 2000);            /* lo levanta */
        api.clase(cur, 'is-2', 2200);                       /* y lo lleva al viernes */
        api.clase('.er-bor', 'is-viaje', 2200);
        api.clase('.er-d--p1', 'is-paso', 2470);            /* las casillas por las que pasa se encienden */
        api.clase('.er-d--p1', 'is-paso', 2700, true);
        api.clase('.er-d--p2', 'is-paso', 2640);
        api.clase('.er-d--p2', 'is-paso', 2880, true);
        api.clase('.er-d--meta', 'is-diana', 2760);         /* el día se ofrece */
        api.clase('.er-bor', 'is-suelto', 3120);            /* lo suelta: el borrador se hace pastilla */
        api.clase(cur, 'is-agarra', 3120, true);
        api.clase('.er-d--meta', 'is-dentro', 3160);
        api.clase('.er-onda--1', 'is-on', 3180);
        api.clase('.er-tag--plan', 'is-on', 3420);
        api.clase(cur, 'is-3', 3540);
      }

      /* 2 · Diseño y redacción (el editor crece desde la casilla y la pieza se compone por CSS, con .f2) */
      if (f === 2) {
        api.clase(cur, 'is-3b', 120);                       /* se aparta mientras el editor se abre */
        api.clase(cur, 'is-4', 1400);                       /* prueba el segundo color */
        api.clic(cur, 2030, '.er-onda--2');
        api.clase(raiz, 'is-c2', 2100);
        api.clase(cur, 'is-5', 2380);                       /* y se queda con el tercero */
        api.clic(cur, 2760, '.er-onda--3');
        api.clase(raiz, 'is-c3', 2830);
        api.clase(raiz, 'is-pie', 2950);                    /* se escribe el pie */
        api.clase(cur, 'is-6', 3150);
        api.clase(raiz, 'is-pie-fin', 4070);
        api.clase('.er-prog', 'is-sobre', 3860);            /* el botón reacciona al acercarse el cursor */
        api.clic(cur, 4060, '.er-onda--4');                 /* Programar */
        api.clase('.er-prog', 'is-pulsado', 4070);
        api.clase('.er-prog', 'is-pulsado', 4230, true);
        api.clase(raiz, 'is-prog', 4150);
        api.clase('.er-prog .e-ok', 'is-on', 4230);
      }

      /* 3 · Seguimiento de la comunidad (el paso del editor al móvil va por CSS, con .f3) */
      if (f === 3) {
        api.clase(cur, 'is-7', 60);
        api.clase('.er-tag--pub', 'is-on', 720);
        api.clase(raiz, 'is-likes', 960);                   /* reacciones */
        api.clase(raiz, 'is-act', 1120);
        api.clase('.er-acc--com', 'is-ping', 1140);         /* cada comentario que entra hace saltar el icono */
        api.clase('.er-acc--com', 'is-ping', 1560, true);
        api.clase('.er-acc--com', 'is-ping', 1590);
        api.clase('.er-com--a', 'is-on', 1160);             /* dos comentarios */
        api.clase('.er-com--b', 'is-on', 1600);
        api.clase('.er-resp', 'is-on', 1880);
        api.clase(cur, 'is-8', 2000);                       /* Responder */
        api.clase('.er-resp', 'is-sobre', 2480);            /* el enlace se subraya al acercarse el cursor */
        api.clic(cur, 2640, '.er-onda--5');
        api.clase(raiz, 'is-rep', 2720);
        api.clase(raiz, 'is-esc', 3300);                    /* la respuesta se escribe */
        api.clase(raiz, 'is-esc-fin', 4130);
        api.clase('.er-rep__ok .e-ok', 'is-on', 4160);
        api.texto('.er-resp', 'Respondido', 4160);
        api.clase('.er-resp', 'is-hecho', 4160);
        api.clase(cur, 'is-9', 4200);
        api.clase('.er-com--a', 'is-gusta', 4340);
      }
    }
  });
})();
