/* Escena «eventos» (servicio 05, Cobertura de eventos sectoriales): de estar en el evento a tener tres piezas publicables.
   Plano: a la izquierda, el visor de una cámara sobre la foto del congreso; a la derecha, la bandeja con tres huecos.
   F1 disparo → la foto sale del visor y se compone la nota de prensa · F2 grabación → los fotogramas llenan el reportaje ·
   F3 foto y cita → el artículo; al acabar, el visor se convierte en megáfono y las tres piezas se abren en abanico.
   Estilos: assets/css/escenas/eventos.css (prefijo ee-). */
(function () {
  'use strict';
  var E = window.Escenas;
  if (!E) return;

  var FOTO = '<img src="assets/img/s-eventos.webp" alt="">';
  var COMILLAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 17v-4.2c0-3.3 1.9-5.6 5-6.3l.7 1.9c-1.6.6-2.5 1.7-2.7 3.1H10V17zm9 0v-4.2c0-3.3 1.9-5.6 5-6.3l.7 1.9c-1.6.6-2.5 1.7-2.7 3.1H19V17z"/></svg>';

  /* Línea de texto simulada: crece desde la izquierda cuando su pieza recibe la clase del grupo (t titular, e texto, a cita) */
  function linea(tipo, y, w, d, x) {
    return '<i class="ee-l ee-l--' + tipo + '" style="--y:' + y + 'em;--w:' + w + 'em' + (d ? ';--d:' + d + 's' : '') + (x ? ';--x:' + x + 'em' : '') + '"></i>';
  }
  /* Pieza de la bandeja: tres capas (colocación · golpes y flotación · tarjeta) para que cada movimiento tenga su transform */
  function pieza(n, ico, rotulo, cuerpo) {
    return '<div class="ee-p ee-p' + n + '"><div class="ee-p__m"><div class="e-card ee-p__c">' +
      '<div class="ee-p__h"><span class="ee-p__i">' + E.ico(ico) + '</span><b class="ee-p__t">' + rotulo + '</b></div>' +
      cuerpo + E.ok + '</div></div></div>';
  }
  /* Cosa que sale del visor y vuela hasta su pieza: tres capas (x · y · escala y giro) para que el vuelo haga arco */
  function vuelo(clase, dentro) {
    return '<div class="ee-v ' + clase + '"><div class="ee-v__y"><div class="ee-v__z">' + dentro + '</div></div></div>';
  }
  function repetir(n, fn) { var s = ''; for (var i = 0; i < n; i++) s += fn(i); return s; }

  var camara =
    '<div class="ee-cam"><div class="ee-cam__c">' +
      '<div class="ee-vis">' +
        '<div class="ee-vivo">' + FOTO + '</div>' +
        '<i class="ee-reg"></i>' +
        '<span class="ee-enc"><i></i><i></i><i></i><i></i></span>' +
        '<span class="ee-foco"><i></i><i></i><i></i><i></i><b></b></span>' +
        '<i class="ee-marco"></i>' +
        '<span class="ee-rec"><i></i><b>REC</b></span>' +
        '<span class="ee-tc"><b>0</b><b>0</b><i>:</i><b>0</b><b>0</b><i>:</i><b>0</b><b>0</b></span>' +
        '<i class="ee-flash"></i>' +
      '</div>' +
      '<div class="ee-bar">' +
        '<span class="ee-modo"><i class="ee-modo__p"></i><span class="ee-seg ee-seg--f" data-t="Foto"><b>Foto</b></span><span class="ee-seg ee-seg--v" data-t="Vídeo"><b>Vídeo</b></span></span>' +
        '<span class="ee-disp"><i></i></span>' +
        '<span class="ee-vu">' + E.ico('micro') + '<span class="ee-vu__b">' + repetir(7, function () { return '<i></i>'; }) + '</span></span>' +
      '</div>' +
      '<i class="ee-cam__azul">' + E.ico('megafono') + '</i>' +
    '</div></div>';

  var nota = pieza(1, 'noticia', 'Nota de prensa',
    linea('t', 3.7, 11) + linea('t', 5.2, 7.4, 0.12) +
    '<i class="ee-hue"></i><span class="ee-crop">' + FOTO + '</span>' +
    linea('e', 13.4, 11) + linea('e', 14.6, 7.9, 0.11));

  var reportaje = pieza(2, 'video', 'Reportaje',
    '<div class="ee-vid">' + FOTO + '<i class="ee-vid__r"></i><i class="ee-play"></i><span class="ee-prog"><i></i></span></div>' +
    '<div class="ee-tira"><div class="ee-tira__p">' + repetir(5, function (k) { return '<span class="ee-ft" style="--p:' + (k * 0.22).toFixed(2) + '">' + FOTO + '</span>'; }) + '</div></div>' +
    linea('e', 13.4, 8.6) + linea('e', 14.6, 5.8, 0.11));

  var articulo = pieza(3, 'lapiz', 'Artículo',
    linea('t', 3.7, 10.4) + linea('t', 5.2, 6.6, 0.12) +
    '<i class="ee-hue"></i><span class="ee-mf">' + FOTO + '</span>' +
    linea('e', 7.1, 5.9, 0, 6.1) + linea('e', 8.5, 5.3, 0.09, 6.1) + linea('e', 9.9, 4.1, 0.18, 6.1) +
    '<div class="ee-q">' + linea('a', 0.75, 6.6, 0.1, 3.6) + linea('a', 1.85, 4.6, 0.21, 3.6) + '<span class="ee-com">' + COMILLAS + '</span></div>');

  var megafono =
    '<div class="ee-mega">' +
      '<svg class="ee-olas" viewBox="0 0 30 28" aria-hidden="true">' +
        '<path style="--o:.62;--d:0s" d="M6.85 11.2A5.6 5.6 0 0 1 6.85 16.8"/>' +
        '<path style="--o:.5;--d:.12s" d="M9.45 9.7A8.6 8.6 0 0 1 9.45 18.3"/>' +
        '<path style="--o:.39;--d:.24s" d="M12.05 8.2A11.6 11.6 0 0 1 12.05 19.8"/>' +
        '<path style="--o:.29;--d:.36s" d="M14.64 6.7A14.6 14.6 0 0 1 14.64 21.3"/>' +
        '<path style="--o:.2;--d:.48s" d="M17.24 5.2A17.6 17.6 0 0 1 17.24 22.8"/>' +
        '<path style="--o:.13;--d:.6s" d="M19.84 3.7A20.6 20.6 0 0 1 19.84 24.3"/>' +
        '<path style="--o:.08;--d:.72s" d="M22.44 2.2A23.6 23.6 0 0 1 22.44 25.8"/>' +
      '</svg>' +
      '<i class="ee-mega__h"></i>' +
      '<span class="ee-mega__b">' + E.ico('megafono') + '</span>' +
    '</div>';

  /* Código de tiempo (mm:ss:ff a 25 fotogramas por segundo) entre dos instantes de la fase: solo se toca la cifra que cambia */
  function reloj(api, desde, hasta) {
    var cifras = api.$$('.ee-tc b'), antes = '000000';
    function poner(ms) {
      var s = Math.floor(ms / 1000), f = Math.floor(ms % 1000 / 40);
      var txt = '00' + (s < 10 ? '0' : '') + s + (f < 10 ? '0' : '') + f;
      for (var i = 0; i < 6; i++) if (txt.charAt(i) !== antes.charAt(i)) api.texto(cifras[i], txt.charAt(i), desde + ms);
      antes = txt;
    }
    for (var t = 80; t < hasta - desde; t += 80) poner(t);
    poner(hasta - desde);
  }

  E.registrar('eventos', {
    fases: [4400, 4600, 4800],
    pausa: 2600,
    html:
      '<div class="ee">' +
        '<i class="ee-hueco ee-hueco--1">' + E.ico('noticia') + '</i><i class="ee-hueco ee-hueco--2">' + E.ico('video') + '</i><i class="ee-hueco ee-hueco--3">' + E.ico('lapiz') + '</i>' +
        megafono + camara + nota + reportaje + articulo +
        vuelo('ee-foto', '<span class="ee-crop">' + FOTO + '</span>') +
        repetir(4, function (k) { return vuelo('ee-fr ee-fr--' + (k + 1), '<span class="ee-ft" style="--p:' + (k * 0.22).toFixed(2) + '">' + FOTO + '</span>'); }) +
        vuelo('ee-foto2', '<span class="ee-mf">' + FOTO + '</span>') +
        vuelo('ee-cita', '<span class="ee-com">' + COMILLAS + '</span>') +
        '<i class="e-onda ee-on1"></i><i class="e-onda ee-on2"></i>' +
        E.cursor +
      '</div>',

    entrar: function (f, api) {
      var c = api.clase, k;

      /* F1 · Notas de prensa: enfoca, dispara, la foto sale del visor y cae en la hoja, que se compone a su alrededor */
      if (f === 1) {
        c('.e-cur', 'is-a', 250);
        c('.ee-foco', 'is-busca', 380);
        c('.ee-foco', 'is-fijo', 1090);
        api.clic('.e-cur', 1330, '.ee-on1');
        c('.ee-disp', 'is-pulsa', 1330); c('.ee-disp', 'is-pulsa', 1720, true);
        c('.ee-flash', 'is-on', 1400);
        c('.ee-foto', 'is-vuela', 1450);
        c('.ee-foco', 'is-off', 1500);
        c('.ee-p1', 'is-on', 1600);
        c('.ee-hueco--1', 'is-lleno', 1650);
        c('.ee-p1', 'is-t', 2060);
        c('.ee-p1 .ee-crop', 'is-ya', 2690);
        c('.ee-p1', 'is-golpe', 2700);
        c('.ee-foto', 'is-fin', 2700);
        c('.ee-p1', 'is-e', 2820);
        c('.ee-p1 .e-ok', 'is-on', 3460);
        c('.ee-p1', 'is-hecha', 3460);
        c('.e-cur', 'is-b', 3600);
      }

      /* F2 · Reportajes audiovisuales: pasa a vídeo, graba (REC, código de tiempo, niveles) y los fotogramas llenan la tira */
      if (f === 2) {
        api.clic('.e-cur', 120, '.ee-on2');
        c('.ee-cam', 'is-video', 190);
        c('.e-cur', 'is-c', 520);
        api.clic('.e-cur', 1150, '.ee-on1');
        c('.ee-disp', 'is-pulsa', 1150); c('.ee-disp', 'is-pulsa', 1540, true);
        c('.ee-cam', 'is-rec', 1220);
        c('.ee-cam', 'is-tc', 1220);
        reloj(api, 1220, 3120);
        c('.ee-p2', 'is-on', 1350);
        c('.ee-hueco--2', 'is-lleno', 1400);
        c('.ee-p2', 'is-graba', 1580);
        var fr = api.$$('.ee-fr'), ft = api.$$('.ee-p2 .ee-ft');
        /* el primero va al hueco del fondo y los demás hacen cola detrás */
        for (k = 0; k < 4; k++) {
          c(fr[3 - k], 'is-vuela', 1560 + k * 215);
          c(ft[3 - k], 'is-ya', 2310 + k * 215);
          c(fr[3 - k], 'is-fin', 2320 + k * 215);
        }
        api.clic('.e-cur', 3060, '.ee-on1');
        c('.ee-disp', 'is-pulsa', 3060); c('.ee-disp', 'is-pulsa', 3450, true);
        c('.ee-cam', 'is-rec', 3120, true);
        c('.ee-p2', 'is-play', 3240);
        c('.ee-p2', 'is-e', 3480);
        c('.ee-p2 .e-ok', 'is-on', 3800);
        c('.ee-p2', 'is-hecha', 3800);
        c('.e-cur', 'is-fuera', 3980);
      }

      /* F3 · Artículos sobre tu participación: la foto y una cita llegan al artículo; después, el visor se hace megáfono */
      if (f === 3) {
        c('.ee-p3', 'is-on', 40);
        c('.ee-hueco--3', 'is-lleno', 90);
        c('.ee-foco', 'is-otra', 300);
        c('.ee-p3', 'is-t', 380);
        c('.ee-foto2', 'is-vuela', 520);
        c('.ee-cam', 'is-voz', 980); c('.ee-cam', 'is-voz', 1560, true);
        c('.ee-cita', 'is-vuela', 1120);
        c('.ee-p3 .ee-mf', 'is-ya', 1380);
        c('.ee-p3', 'is-golpe', 1400);
        c('.ee-foto2', 'is-fin', 1420);
        c('.ee-p3', 'is-e', 1440);
        c('.ee-p3 .ee-com', 'is-ya', 1930);
        c('.ee-p3', 'is-q', 1960);
        c('.ee-cita', 'is-fin', 1970);
        c('.ee-p3 .e-ok', 'is-on', 2480);
        c('.ee-p3', 'is-hecha', 2480);
        /* Final: el visor se encoge hasta ser el megáfono, las piezas ocupan su sitio en abanico y el megáfono emite */
        c('.ee-cam', 'is-pre', 2800);
        c('.ee-cam', 'is-mega', 2980);
        c('.ee-p1', 'is-abre', 3080);
        c('.ee-p2', 'is-abre', 3170);
        c('.ee-p3', 'is-abre', 3260);
        c('.ee-mega', 'is-on', 3680);
        c('.ee-cam', 'is-ida', 3700);
        c('.ee-mega', 'is-emite', 4020);
        c('.ee-p1', 'is-ola', 4260);
        c('.ee-p2', 'is-ola', 4390);
        c('.ee-p3', 'is-ola', 4520);
      }
    }
  });
})();
