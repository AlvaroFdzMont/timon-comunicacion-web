/* Escena «web» · servicio 06 «Actualización web y newsletters».
   F1 Noticias y artículos para tu web: se redactan y publican dos piezas, que entran en la sección «Noticias» de la web.
   F2 Boletines corporativos periódicos: las piezas de la web montan el boletín, con sus ediciones anteriores detrás.
   F3 Newsletters a clientes, colaboradores o proveedores: el boletín se ensobra y sale hacia los tres.
   Estilos: assets/css/escenas/web.css (prefijo ew-). */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;

  function foto(nombre, pos) {
    return '<img src="assets/img/' + nombre + '.webp" alt="" decoding="async"' + (pos ? ' style="object-position:' + pos + '"' : '') + '>';
  }
  /* Tarjeta de noticia: foto, antetítulo y dos líneas. ante: texto, '' (se escribe después) o null (hueco).
     Las nuevas llevan la etiqueta «Nuevo» */
  function tarjeta(img, ante, nuevo) {
    return '<div class="ew-t">' +
      '<span class="ew-t__f">' + img + '</span>' +
      (ante == null ? '<i class="e-sk e-sk--a ew-t__k0"></i>' : '<b class="ew-t__k">' + ante + '</b>') +
      '<i class="e-sk e-sk--o" style="--w:90%"></i><i class="e-sk" style="--w:56%"></i>' +
      (nuevo ? '<b class="ew-t__n">Nuevo</b>' : '') +
    '</div>';
  }
  /* Copia de la foto de una tarjeta: se levanta de la web y vuela a su hueco del boletín */
  function copia(n, img) {
    return '<div class="ew-v ew-v--' + n + '"><div class="ew-v__y"><div class="ew-v__in">' +
      '<span class="ew-v__f"><i class="ew-v__s"></i><span class="ew-v__c">' + img + '</span></span>' +
    '</div></div></div>';
  }
  function destino(n, icono, rotulo) {
    return '<div class="e-card ew-d ew-d--' + n + '">' +
      '<span class="ew-d__ic">' + E.ico(icono) + '<i class="ew-d__on">' + E.ico(icono) + '</i></span>' +
      '<b class="ew-d__t">' + rotulo + '</b>' + E.ok +
    '</div>';
  }
  function ruta(n, d) {
    return '<svg class="ew-ruta ew-ruta--' + n + '" viewBox="0 0 9.8 19.2" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  var F = {
    buque: foto('puerto-buque', '58% 42%'),
    bahia: foto('bahia-700', '50% 66%'),
    web: foto('terminal-1200', '50% 50%'),
    micro: foto('s-entrevistas', '60% 55%'),
    redaccion: foto('ancla-900', '38% 55%')
  };
  var CICLO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v4.6h-4.6M4 19v-4.6h4.6M19.2 9.6A7.6 7.6 0 0 0 5.4 8.2M4.8 14.4a7.6 7.6 0 0 0 13.8 1.4"/></svg>';
  var SOBRE = '<svg viewBox="0 0 36 25" aria-hidden="true"><rect x=".5" y=".5" width="35" height="24" rx="4.5" fill="#fff" stroke="#d0dcee"/><path d="M4 5.5l12 8.8q2 1.4 4 0l12-8.8" fill="none" stroke="#1a6fd6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var HTML =
    '<div class="ew">' +
      /* Trayectorias hacia los destinatarios (F3) */
      ruta(1, 'M0 8.7C5.2 8.7 4.6 1 9.8 1') +
      ruta(2, 'M0 9.6C5.2 9.6 4.6 9.6 9.8 9.6') +
      ruta(3, 'M0 10.5C5.2 10.5 4.6 18.2 9.8 18.2') +

      /* La web */
      '<div class="ew-sitio">' +
        '<div class="e-win ew-web">' +
          '<div class="e-win__bar"><i></i><i></i><i></i><span class="ew-url"><i class="ew-url__p"></i><i class="e-sk e-sk--o"></i></span></div>' +
          '<div class="ew-cab"><i class="ew-logo"></i><i class="e-sk e-sk--o ew-cab__m"></i><span class="ew-nav"><i class="e-sk"></i><i class="e-sk e-sk--a"></i><i class="e-sk"></i></span></div>' +
          '<div class="ew-tit"><b class="ew-tit__t">Noticias</b><span class="ew-est"><i class="ew-est__p"></i>Actualizado</span></div>' +
          '<div class="ew-rej">' +
            '<div class="ew-o" style="--i:0">' + tarjeta(F.web, null) + '</div>' +
            '<div class="ew-o" style="--i:1">' + tarjeta(F.micro, null) + '</div>' +
            '<div class="ew-o" style="--i:2">' + tarjeta(F.redaccion, null) + '</div>' +
          '</div>' +
          '<div class="ew-mas"><i></i><i></i><i></i></div>' +
        '</div>' +
        '<div class="ew-n ew-n--2"><div class="ew-n__y">' + tarjeta(F.buque, '', true) + '</div></div>' +
        '<div class="ew-n ew-n--1"><div class="ew-n__y">' + tarjeta(F.bahia, '', true) + '</div></div>' +
      '</div>' +

      /* El boletín: ediciones anteriores, sobre y edición nueva */
      '<i class="ew-ed ew-ed--2"></i><i class="ew-ed ew-ed--1"></i>' +
      '<div class="ew-correo">' +
        '<svg class="ew-sb ew-sb--fondo" viewBox="0 0 104 72" aria-hidden="true"><rect x=".5" y=".5" width="103" height="71" rx="8"/></svg>' +
        '<svg class="ew-sb ew-sb--in" viewBox="0 0 104 42" aria-hidden="true"><path d="M8.5 41.5h87q8 0 8-7.5L57.6 3.1q-5.6-3.7-11.2 0L.5 34q0 7.5 8 7.5z"/></svg>' +
        '<div class="ew-bol">' +
          '<div class="ew-bol__cab"><i class="ew-logo"></i><b class="ew-bol__t"></b><i class="e-sk e-sk--o ew-bol__tk"></i></div>' +
          '<span class="ew-ciclo">' + CICLO + '</span>' +
          '<i class="ew-hueco ew-hueco--1"></i><i class="e-sk e-sk--o ew-l ew-l--1a"></i><i class="e-sk ew-l ew-l--1b"></i>' +
          '<i class="ew-hueco ew-hueco--2"></i><i class="e-sk e-sk--o ew-l ew-l--2a"></i><i class="e-sk ew-l ew-l--2b"></i>' +
          '<i class="ew-hueco ew-hueco--3"></i><i class="e-sk e-sk--o ew-l ew-l--3a"></i><i class="e-sk ew-l ew-l--3b"></i>' +
          '<i class="e-sk ew-pie"></i>' +
          copia(1, F.buque) + copia(2, F.bahia) + copia(3, F.web) +
        '</div>' +
        '<svg class="ew-sb ew-sb--frente" viewBox="0 0 104 72" aria-hidden="true"><path d="M.5 7l46 30.8q5.5 3.7 11 0l46-30.8v56.5q0 8-8 8h-87q-8 0-8-8z"/><path class="ew-sb__c" d="M3.2 68.6L40.5 43.5Q52 37.5 63.5 43.5L100.8 68.6Q99 71 95.5 71H8.5Q5 71 3.2 68.6z"/><path class="ew-sb__p" d="M3 69l37.5-25.5M101 69L63.5 43.5"/></svg>' +
        '<svg class="ew-sb ew-sb--out" viewBox="0 0 104 42" aria-hidden="true"><path class="ew-sb__s" d="M.5 8L46.4 41.5q5.6 3.7 11.2 0L103.5 8z"/><path d="M8.5.5h87q8 0 8 7.5L57.6 38.9q-5.6 3.7-11.2 0L.5 8q0-7.5 8-7.5z"/></svg>' +
        '<i class="ew-sello"></i>' +
      '</div>' +

      /* Destinatarios y los sobres que les llegan */
      destino(1, 'persona', 'Clientes') + destino(2, 'grupo', 'Colaboradores') + destino(3, 'caja', 'Proveedores') +
      '<span class="ew-m ew-m--1">' + SOBRE + '</span><span class="ew-m ew-m--2">' + SOBRE + '</span><span class="ew-m ew-m--3">' + SOBRE + '</span>' +

      /* Acción de la columna izquierda (Publicar → Enviar → Enviado) y, aparte, la confirmación «Publicado» */
      '<div class="ew-acc">' +
        '<span class="e-btn ew-b ew-b--pub">Publicar</span>' +
        '<span class="e-btn ew-b ew-b--env">' + E.ico('envio') + 'Enviar</span>' +
        '<span class="e-tag ew-g ew-g--env">' + E.ico('check') + 'Enviado</span>' +
      '</div>' +
      '<span class="e-tag ew-g ew-g--pub">' + E.ico('check') + 'Publicado</span>' +
      '<i class="e-onda ew-onda ew-onda--1"></i><i class="e-onda ew-onda ew-onda--2"></i><i class="e-onda ew-onda ew-onda--3"></i>' +
      E.cursor +
    '</div>';

  E.registrar('web', {
    fases: [4700, 4700, 4400],
    pausa: 2500,
    html: HTML,
    entrar: function (f, api) {
      var c = api.clase, $ = api.$;
      var raiz = $('.ew'), cur = $('.e-cur');

      /* F1 · Noticias y artículos para tu web */
      if (f === 1) {
        var n1 = $('.ew-n--1'), n2 = $('.ew-n--2'), pub = $('.ew-b--pub'), est = $('.ew-est'), o1 = $('.ew-onda--1');
        c(n1, 'is-borr', 360); c(n2, 'is-atras', 480);           /* llegan los dos borradores */
        api.escribir(n1.querySelector('.ew-t__k'), 'Noticia', { en: 560, cada: 50, reposo: 250 });
        c(cur, 'is-c1', 640); c(pub, 'is-on', 700);
        /* se publica la noticia: vuela a la rejilla y las demás le hacen sitio */
        api.clic(cur, 1480, o1); c(pub, 'is-pres', 1480); c(pub, 'is-pres', 1660, true);
        c(n1, 'is-alza', 1480); c(n1, 'is-pub', 1610);
        c(raiz, 'is-p1', 1740);
        c(n2, 'is-borr', 1800);                                  /* el artículo pasa al frente y se termina de escribir */
        c(cur, 'is-c2', 1880);
        api.escribir(n2.querySelector('.ew-t__k'), 'Artículo', { en: 2050, cada: 50, reposo: 250 });
        c(n1, 'is-nuevo', 2380); c(est, 'is-ping', 2400); c(est, 'is-ping', 3300, true);
        c(cur, 'is-c3', 2720);
        /* se publica el artículo */
        api.clic(cur, 3260, o1); c(pub, 'is-pres', 3260); c(pub, 'is-pres', 3440, true);
        c(n2, 'is-alza', 3260); c(n2, 'is-pub', 3390);
        c(raiz, 'is-p2', 3520); c(n1, 'is-emp', 3520);
        c(pub, 'is-on', 3490, true); c('.ew-g--pub', 'is-on', 3800);    /* ya no queda nada por publicar */
        c(cur, 'is-c4', 3820);
        c(n2, 'is-nuevo', 4160); c(est, 'is-ping', 4180);
      }

      /* F2 · Boletines corporativos periódicos */
      if (f === 2) {
        var bol = $('.ew-bol'), ed1 = $('.ew-ed--1'), ed2 = $('.ew-ed--2'), env = $('.ew-b--env');
        var v1 = $('.ew-v--1'), v2 = $('.ew-v--2'), v3 = $('.ew-v--3');
        c('.ew-g--pub', 'is-on', 0, true);
        c(cur, 'is-c5', 0);                                      /* sigue a la tarjeta mientras la web se encoge */
        c(bol, 'is-on', 100);                                    /* llega la edición nueva… */
        c(ed1, 'is-on', 430); c(ed2, 'is-on', 560);              /* …y por detrás asoman las anteriores */
        api.escribir('.ew-bol__t', 'Boletín', { en: 760, cada: 55, reposo: 350 });
        c('.ew-ciclo', 'is-on', 950);
        /* el cursor coge la última pieza de la web y la suelta en la cabecera del boletín */
        api.clic(cur, 900, '.ew-onda--2');
        c(v1, 'is-coge', 930); c(cur, 'is-arrastra', 930);
        c(v1, 'is-va', 1080); c(cur, 'is-c6', 1080);
        c(v1, 'is-suelta', 1930); c(bol, 'is-b1', 1930); c(cur, 'is-arrastra', 1930, true);
        c(cur, 'is-c7', 2060);
        /* las otras dos la siguen solas */
        c(v2, 'is-coge', 2140); c(v2, 'is-va', 2260); c(v2, 'is-suelta', 3060); c(bol, 'is-b2', 3060);
        c(v3, 'is-coge', 2400); c(v3, 'is-va', 2520); c(v3, 'is-suelta', 3320); c(bol, 'is-b3', 3320);
        /* edición lista: las anteriores se asoman y aparece «Enviar» */
        c(ed2, 'is-eco', 3480); c(ed1, 'is-eco', 3480);
        c(cur, 'is-c8', 3640); c(env, 'is-on', 3700);
        c(env, 'is-sobre', 4450);
      }

      /* F3 · Newsletters a clientes, colaboradores o proveedores */
      if (f === 3) {
        var correo = $('.ew-correo'), carta = $('.ew-bol'), enviar = $('.ew-b--env');
        var dest = api.$$('.ew-d'), oks = api.$$('.ew-d .e-ok'), rutas = api.$$('.ew-ruta'), sobres = api.$$('.ew-m');
        api.clic(cur, 260, '.ew-onda--3'); c(enviar, 'is-pres', 260); c(enviar, 'is-pres', 430, true);
        c(raiz, 'is-envia', 420);                                /* la web se retira y las ediciones anteriores se recogen */
        c(enviar, 'is-on', 450, true);
        c(cur, 'is-c9', 520);
        c(carta, 'is-p1', 460);                                  /* el boletín se encoge sobre la boca del sobre… */
        c(correo, 'is-sobre', 640);
        dest.forEach(function (d, i) { c(d, 'is-on', 840 + i * 110); });
        c(carta, 'is-p2', 1030);                                 /* …entra… */
        c(correo, 'is-cierra', 1380);                            /* …y la solapa se cierra y se sella */
        c('.ew-sello', 'is-on', 1740); c(correo, 'is-asienta', 1800);
        rutas.forEach(function (r, i) { c(r, 'is-on', 1900 + i * 90); });
        /* salen tres sobres, uno por trayectoria; cada destinatario lo recibe y lo confirma */
        c(correo, 'is-lanza', 2200);
        sobres.forEach(function (s, i) {
          var t = 2200 + i * 160;
          c(s, 'is-va', t);
          c(dest[i], 'is-ok', t + 760);
          c(oks[i], 'is-on', t + 840);
        });
        c('.ew-g--env', 'is-on', 3560);
      }
    }
  });
})();
