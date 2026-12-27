/* Galería lab-mega.html: 24 versiones del mega menú de «Servicios» de la cabecera (escritorio) · maqueta local.
   Cada ventana (.vn) es una maqueta de 1240 px de ancho que se escala al hueco (--s). Abierto = .vn.on.
   El contenido es el de la web: los seis servicios y los textos del mega menú real (_partes/cabecera.html). */
(function () {
  'use strict';
  var ANCHO = 1240;
  /* icono, nombre, foto, descripción (la del mega menú real), página */
  var S = [
    ['noticia', 'Noticias y comunicados', 's-noticias.webp', 'Notas de prensa que ponen en valor tus logros.', 'noticias-y-comunicados.html'],
    ['micro', 'Artículos y entrevistas', 's-entrevistas.webp', 'Contenido en profundidad que da voz a tu equipo.', 'articulos-y-entrevistas.html'],
    ['redes', 'Redes sociales', 's-redes.webp', 'Perfiles gestionados con calendario y seguimiento.', 'redes-sociales.html'],
    ['video', 'Vídeo marketing', 's-video.webp', 'Vídeos corporativos, de procesos y de eventos.', 'video-marketing.html'],
    ['evento', 'Cobertura de eventos', 's-eventos.webp', 'Ferias, congresos y misiones comerciales.', 'cobertura-de-eventos.html'],
    ['envio', 'Web y newsletters', 's-web.webp', 'Tu web al día y boletines para tus clientes.', 'web-y-newsletters.html']
  ];
  /* Los cuatro artículos del blog (títulos de blog.html) */
  var B = [
    ['Qué puede ser noticia en tu empresa: 12 ideas para empezar a comunicar', 'blog-que-puede-ser-noticia-en-tu-empresa.html'],
    ['Cómo escribir una nota de prensa que los medios quieran publicar', 'blog-como-escribir-una-nota-de-prensa.html'],
    ['Plan de comunicación para una empresa logística: los cuatro pasos', 'blog-plan-de-comunicacion-empresa-logistica.html'],
    ['Redes sociales para empresas del sector portuario: qué publicar', 'blog-redes-sociales-empresas-sector-portuario.html']
  ];
  var TEL = 'tel:+34615872349', WA = 'https://wa.me/34615872349', MAIL = 'mailto:hola@timoncomunicacion.com';

  function ic(n, c) { return '<svg class="ic' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function img(f, extra) { return '<img src="assets/img/' + f + '" alt="" loading="lazy" decoding="async"' + (extra || '') + '>'; }
  function k(i) { return ' style="--k:' + i + '"'; }
  function kk(t) { return '<p class="kk">' + t + '</p>'; }
  /* Servicio con icono, nombre y descripción (la pieza del mega menú real) */
  function it(s, i) { return '<a class="it st"' + k(i) + ' href="' + s[4] + '"><span class="ici">' + ic(s[0]) + '</span><span><b>' + s[1] + '</b><small>' + s[3] + '</small></span></a>'; }
  function its() { return S.map(it).join(''); }
  function serv(f) { return S.map(f).join(''); }
  function all(i, txt, href) { return '<a class="all st"' + k(i == null ? 6 : i) + ' href="' + (href || 'que-hacemos.html') + '">' + (txt || 'Ver todos los servicios') + ic('flecha') + '</a>'; }
  function cta(cl, txt) { return '<a class="btn ' + (cl || 'btn--cta') + ' btn--s" href="contacto.html">' + (txt || 'Pide tu plan a medida') + '<span class="btn__ic">' + ic('flecha') + '</span></a>'; }
  function tel() { return '<a class="lk" href="' + TEL + '">' + ic('tel') + '615 87 23 49</a>'; }
  function wa() { return '<a class="lk" href="' + WA + '">' + ic('wa') + 'WhatsApp</a>'; }
  function pie(izq, der) { return '<div class="ft">' + izq + (der || '<span class="nt">Plan adaptado a tu empresa</span>') + '</div>'; }
  var NOTA = '<span class="nt">Plan adaptado a tu empresa</span>';
  var PROMO = '<a class="promo st"' + k(3) + ' href="que-ofrecemos.html#precios">' + img('terminal-1200.webp') + '<span class="promo__k">Plan a medida</span><span class="promo__t">Desde 550 € al mes</span><span class="promo__d">O empieza con la prueba de un mes, sin compromiso.</span><span class="promo__c">Ver método y precios' + ic('flecha') + '</span></a>';
  var CASO = '<a class="pp st"' + k(3) + ' href="contacto.html"><span class="promo__k">Plan a medida</span><b>Cuéntanos tu caso</b><p>Diseñamos una estrategia de comunicación a medida para tu empresa. Sin compromiso.</p><span class="pp__c">Pide tu plan' + ic('flecha') + '</span></a>';
  var CONTACTO = [['tel', 'Llamar', '615 87 23 49', TEL], ['wa', 'WhatsApp', 'Escríbenos ahora', WA], ['mail', 'Email', 'hola@timoncomunicacion.com', MAIL], ['pin', 'Oficina en Algeciras', 'Calle Torre del Rocadillo, 9', 'contacto.html#donde']];

  var V = [
    { n: 'Panel con promoción', d: 'El de ahora, como referencia: panel oscuro flotante, los seis servicios en dos columnas con icono y, a la derecha, la ficha del plan con foto.',
      h: function () { return '<div class="cd g2p"><div class="mn">' + kk('Servicios de comunicación') + '<div class="gr2">' + its() + '</div>' + pie(all()) + '</div>' + PROMO + '</div>'; } },
    { n: 'Tres columnas de fichas', d: 'Sin promoción: seis fichas iguales en tres columnas, con el icono arriba. Abajo, ver todos y las dos vías de contacto.', w: 1040,
      h: function () { return '<div class="cd"><div class="mn">' + kk('Servicios de comunicación') + '<div class="gr3">' + its() + '</div>' + pie(all(), '<span class="lks">' + tel() + wa() + '</span>') + '</div></div>'; } },
    { n: 'Fichas con foto', d: 'Panel claro con los seis servicios en fila, cada uno con su foto. El más visual; se entiende de un vistazo qué es cada cosa.', w: 1150,
      h: function () { return '<div class="cd cd--cl"><div class="fr6">' + serv(function (s, i) { return '<a class="fc st"' + k(i) + ' href="' + s[4] + '"><span class="fc__i">' + img(s[2]) + '</span><b>' + s[1] + '</b><small>' + s[3] + '</small></a>'; }) + '</div>' + pie(all()) + '</div>'; } },
    { n: 'A todo el ancho', d: 'La cabecera se vuelve una barra sólida y el menú baja como una cortina de lado a lado: presentación a la izquierda, servicios en el centro y el plan a la derecha.', cab: 'f', cl: 'sc', alto: 620,
      h: function () { return '<div class="fw"><div class="fw__l st"' + k(0) + '>' + kk('Qué hacemos') + '<b class="fw__t">Servicios de comunicación</b><p>Creamos y gestionamos contenidos que refuerzan la reputación de tu empresa o tu colectivo.</p>' + all(1).replace(' st"', '"') + '</div><div class="gr2">' + its() + '</div>' + PROMO + '</div>'; } },
    { n: 'Cristal flotante', d: 'Panel de cristal esmerilado que deja ver la portada detrás, con iconos redondos y una franja final con teléfono, WhatsApp y el botón del plan.', w: 900,
      h: function () { return '<div class="gl">' + kk('Servicios de comunicación') + '<div class="gr2">' + its() + '</div><div class="gl__f st"' + k(6) + '>' + tel() + wa() + cta() + '</div></div>'; } },
    { n: 'Lista y vista previa', d: 'A la izquierda la lista; a la derecha una vista grande con la foto y la descripción del servicio por el que pasas el cursor.', w: 1020,
      h: function () { return '<div class="cd lp"><div class="lp__l">' + kk('Servicios de comunicación') + serv(function (s, i) { return '<a class="lp__r st" data-pv="' + i + '"' + k(i) + ' href="' + s[4] + '"><span class="ici">' + ic(s[0]) + '</span><b>' + s[1] + '</b>' + ic('flecha') + '</a>'; }) + all() + '</div><div class="lp__v st"' + k(2) + '>' + serv(function (s, i) { return '<div class="pvw" data-pw="' + i + '">' + img(s[2]) + '<div class="pvw__t"><b>' + s[1] + '</b><p>' + s[3] + '</p><span class="pvw__c">Ver servicio' + ic('flecha') + '</span></div></div>'; }) + '</div></div>'; } },
    { n: 'Bento', d: 'Mosaico de piezas de distinto tamaño: dos servicios con foto, cuatro con icono y una pieza azul con el plan. Rompe la rejilla sin perder orden.', w: 1060,
      h: function () {
        function foto(i, cl) { var s = S[i]; return '<a class="bt__f ' + cl + ' st"' + k(i) + ' href="' + s[4] + '">' + img(s[2]) + '<span class="ici">' + ic(s[0]) + '</span><b>' + s[1] + '</b><small>' + s[3] + '</small></a>'; }
        function icono(i, cl) { var s = S[i]; return '<a class="bt__i ' + cl + ' st"' + k(i) + ' href="' + s[4] + '"><span class="ici">' + ic(s[0]) + '</span><span><b>' + s[1] + '</b><small>' + s[3] + '</small></span></a>'; }
        return '<div class="cd bt">' + foto(0, 'bt--a') + icono(1, 'bt--b') + foto(2, 'bt--c') + icono(3, 'bt--d') + icono(4, 'bt--e') + icono(5, 'bt--f')
          + '<a class="bt__p st"' + k(6) + ' href="que-ofrecemos.html#precios"><span><span class="promo__k">Plan a medida</span><b>Desde 550 € al mes</b></span><span class="bt__go">Ver método y precios' + ic('flecha') + '</span></a></div>';
      } },
    { n: 'Editorial', d: 'Panel claro y solo tipografía: los servicios como titulares entre filetes, en dos columnas, y el plan en una columna estrecha. Sobrio y muy legible.', w: 1192,
      h: function () { return '<div class="ed"><div class="ed__l">' + serv(function (s, i) { return '<a class="ed__a st"' + k(i) + ' href="' + s[4] + '"><b>' + s[1] + '</b><small>' + s[3] + '</small>' + ic('flecha') + '</a>'; }) + '</div><aside class="ed__s st"' + k(6) + '>' + kk('Plan a medida') + '<b>Desde 550 € al mes</b><p>O empieza con la prueba de un mes, sin compromiso.</p>' + cta() + '<a class="all" href="que-hacemos.html">Ver todos los servicios' + ic('flecha') + '</a></aside></div>'; } },
    { n: 'Lateral con el plan', d: 'Panel blanco con una columna azul a la izquierda que vende el plan (precio, botón y teléfono) y los servicios a la derecha.', w: 1010,
      h: function () { return '<div class="cd cd--cl lt"><div class="lt__p st"' + k(0) + '><span class="promo__k">Plan a medida</span><b>Desde 550 € al mes</b><p>O empieza con la prueba de un mes, sin compromiso.</p>' + cta('btn--light') + '<a class="lt__tel" href="' + TEL + '">' + ic('tel') + '615 87 23 49</a></div><div class="mn">' + kk('Servicios de comunicación') + '<div class="gr2">' + its() + '</div>' + pie(all()) + '</div></div>'; } },
    { n: 'Foto de fondo', d: 'El panel entero es una foto del puerto oscurecida; encima, los servicios en tres columnas separadas por filetes finos.', w: 1192,
      h: function () { return '<div class="ph">' + img('gruas-1600.webp') + '<div class="ph__h">' + kk('Servicios de comunicación') + all(0) + '</div><div class="ph__g">' + serv(function (s, i) { return '<a class="ph__a st"' + k(i) + ' href="' + s[4] + '">' + ic(s[0]) + '<b>' + s[1] + '</b><small>' + s[3] + '</small></a>'; }) + '</div></div>'; } },
    { n: 'Vídeo de fondo', d: 'El vídeo del puerto corre dentro del panel y los servicios son botones de cristal en el centro. El más llamativo (y el que más pesa).', w: 1000,
      h: function () { return '<div class="vd"><video muted loop playsinline preload="none" poster="assets/img/hero-inicio-1280.webp" data-src="assets/video/puerto-720.mp4" aria-hidden="true" tabindex="-1"></video><div class="vd__c">' + kk('Servicios de comunicación') + '<div class="vd__ch">' + serv(function (s, i) { return '<a class="vd__a st"' + k(i) + ' href="' + s[4] + '">' + ic(s[0]) + s[1] + '</a>'; }) + '</div><div class="vd__f st"' + k(6) + '>' + NOTA + '<a class="all" href="que-hacemos.html">Ver todos los servicios' + ic('flecha') + '</a></div></div></div>'; } },
    { n: 'Azul Timón', d: 'Panel en el azul de la marca, con iconos y textos en blanco y el botón del plan en claro. Imposible no verlo.', w: 990,
      h: function () { return '<div class="az">' + kk('Servicios de comunicación') + '<div class="gr3">' + its() + '</div><div class="az__f st"' + k(6) + '><a class="all" href="que-hacemos.html">Ver todos los servicios' + ic('flecha') + '</a>' + cta('btn--light') + '</div></div>'; } },
    { n: 'Desplegable compacto', d: 'Lo mínimo: una lista blanca y estrecha que cuelga justo debajo de «Servicios», con icono y nombre. Rápida y sin distracciones.', ancla: 1,
      h: function () { return '<div class="dp">' + serv(function (s, i) { return '<a class="dp__a st"' + k(i) + ' href="' + s[4] + '">' + ic(s[0]) + '<span>' + s[1] + '</span></a>'; }) + '<a class="dp__t st"' + k(6) + ' href="que-hacemos.html">Ver todos los servicios' + ic('flecha') + '</a></div>'; } },
    { n: 'Pestañas', d: 'Un solo panel para todo el menú: pestañas a la izquierda (Servicios, Método y precios, Contacto) y su contenido a la derecha, que cambia al pasar.', w: 1040,
      h: function () {
        var T = [['megafono', 'Servicios'], ['plan', 'Método y precios'], ['tel', 'Contacto']];
        var pics = '<div class="gr2 gr2--p"><a class="pc" href="que-ofrecemos.html#metodo"><span>' + img('equipo-1100.webp') + '</span><b>El método</b><small>Diagnóstico, plan, producción y seguimiento.</small></a><a class="pc" href="que-ofrecemos.html#precios"><span>' + img('gruas-1600.webp') + '</span><b>Precios</b><small>Prueba de un mes o plan anual.</small></a></div>';
        var con = '<div class="gr2">' + CONTACTO.map(function (c) { return '<a class="it" href="' + c[3] + '"><span class="ici">' + ic(c[0]) + '</span><span><b>' + c[1] + '</b><small>' + c[2] + '</small></span></a>'; }).join('') + '</div>';
        return '<div class="cd tb"><div class="tb__t">' + T.map(function (t, i) { return '<button class="tb__b st" type="button" data-pv="' + i + '"' + k(i) + '>' + ic(t[0]) + t[1] + '</button>'; }).join('') + '</div><div class="tb__p">'
          + '<div class="tb__pn" data-pw="0"><div class="gr2">' + its() + '</div>' + pie(all()) + '</div>'
          + '<div class="tb__pn" data-pw="1">' + pics + pie('<a class="all" href="que-ofrecemos.html">Ver método y precios' + ic('flecha') + '</a>', '<span class="nt">Desde 550 € al mes</span>') + '</div>'
          + '<div class="tb__pn" data-pw="2">' + con + pie('<a class="all" href="contacto.html">Ir a contacto' + ic('flecha') + '</a>', cta()) + '</div></div></div>';
      } },
    { n: 'Carrusel', d: 'Tarjetas altas con la foto de cada servicio que se deslizan de lado con las flechas; la última lleva a todos los servicios.', w: 1192,
      h: function () { return '<div class="cd cr"><div class="cr__h">' + kk('Servicios de comunicación') + '<span class="cr__n"><button type="button" data-car="-1" aria-label="Servicios anteriores">' + ic('flecha') + '</button><button type="button" data-car="1" aria-label="Servicios siguientes">' + ic('flecha') + '</button></span></div><div class="cr__t" data-track>' + serv(function (s, i) { return '<a class="cr__c st"' + k(i) + ' href="' + s[4] + '">' + img(s[2]) + '<span class="ici">' + ic(s[0]) + '</span><b>' + s[1] + '</b><small>' + s[3] + '</small></a>'; }) + '<a class="cr__c cr__c--t st"' + k(6) + ' href="que-hacemos.html"><span class="ici">' + ic('flecha') + '</span><b>Ver todos los servicios</b><small>Plan adaptado a tu empresa</small></a></div></div>'; } },
    { n: 'Todo en uno', d: 'Mapa completo de la web en un solo desplegable de lado a lado: servicios, método y precios, los artículos del blog y el contacto, con el botón del plan abajo.', cab: 'f', cl: 'sc', alto: 640,
      h: function () {
        return '<div class="sm"><div class="sm__c st"' + k(0) + '>' + kk('Servicios') + serv(function (s) { return '<a class="sm__a" href="' + s[4] + '">' + ic(s[0]) + s[1] + '</a>'; }) + '</div>'
          + '<div class="sm__c st"' + k(1) + '>' + kk('Método y precios') + '<a class="sm__d" href="que-ofrecemos.html#metodo"><b>El método</b><small>Diagnóstico, plan, producción y seguimiento.</small></a><a class="sm__d" href="que-ofrecemos.html#precios"><b>Precios</b><small>Prueba de un mes o plan anual.</small></a><span class="nt">Desde 550 € al mes</span></div>'
          + '<div class="sm__c st"' + k(2) + '>' + kk('Blog') + B.map(function (b) { return '<a class="sm__b" href="' + b[1] + '">' + b[0] + '</a>'; }).join('') + '</div>'
          + '<div class="sm__c st"' + k(3) + '>' + kk('Contacto') + CONTACTO.map(function (c) { return '<a class="sm__a" href="' + c[3] + '">' + ic(c[0]) + c[2] + '</a>'; }).join('') + '</div>'
          + '<div class="sm__f st"' + k(4) + '><a class="all" href="que-hacemos.html">Ver todos los servicios' + ic('flecha') + '</a>' + NOTA + cta() + '</div></div>';
      } },
    { n: 'Con el blog al lado', d: 'Los servicios a la izquierda y, a la derecha, una columna «Del blog» con el último artículo destacado y dos más. Da vida al menú y reparte visitas.', w: 1090,
      h: function () { return '<div class="cd g2b"><div class="mn">' + kk('Servicios de comunicación') + '<div class="gr2">' + its() + '</div>' + pie(all()) + '</div><div class="bl st"' + k(3) + '>' + kk('Del blog') + '<a class="bl__f" href="' + B[0][1] + '">' + img('gruas-1600.webp') + '<b>' + B[0][0] + '</b></a><a class="bl__a" href="' + B[1][1] + '">' + B[1][0] + '</a><a class="bl__a" href="' + B[2][1] + '">' + B[2][0] + '</a><a class="all" href="blog.html">Ir al blog' + ic('flecha') + '</a></div></div>'; } },
    { n: 'La barra crece', d: 'No aparece ningún panel aparte: la propia barra de la cabecera se estira hacia abajo y los servicios quedan dentro de ella, como una isla que se abre.', alto: 600,
      h: function () { return '<div class="gw"><div class="gr3">' + its() + '</div>' + pie(all(), '<span class="lks">' + NOTA + tel() + '</span>') + '</div>'; } },
    { n: 'Acordeón de fotos', d: 'Seis franjas con foto, una por servicio: la que tocas con el cursor se ensancha y enseña su nombre, su descripción y el enlace.', w: 1192,
      h: function () { return '<div class="cd ac">' + serv(function (s, i) { return '<a class="ac__s st" data-pv="' + i + '"' + k(i) + ' href="' + s[4] + '">' + img(s[2]) + '<span class="ac__v">' + ic(s[0]) + '<span>' + s[1] + '</span></span><span class="ac__x"><b>' + s[1] + '</b><small>' + s[3] + '</small><span class="pvw__c">Ver servicio' + ic('flecha') + '</span></span></a>'; }) + '</div>'; } },
    { n: 'Lista con miniaturas', d: 'A juego con el menú del móvil: cada servicio con la miniatura de su foto, entre filetes, y a la derecha la ficha «Cuéntanos tu caso».', w: 990,
      h: function () { return '<div class="cd g2p"><div class="mn">' + kk('Servicios de comunicación') + '<div class="gr2 tm">' + serv(function (s, i) { return '<a class="tm__a st"' + k(i) + ' href="' + s[4] + '">' + img(s[2]) + '<span><b>' + s[1] + '</b><small>' + s[3] + '</small></span>' + ic('flecha') + '</a>'; }) + '</div>' + pie(all()) + '</div>' + CASO + '</div>'; } },
    { n: 'Cortina completa', d: 'El menú ocupa toda la pantalla: baja una cortina oscura y los servicios aparecen como titulares gigantes, con el contacto y el botón del plan al pie.', alto: 680,
      h: function () { return '<div class="ct"><div class="ct__g">' + serv(function (s, i) { return '<a class="ct__a st"' + k(i) + ' href="' + s[4] + '"><b>' + s[1] + '</b><small>' + s[3] + '</small></a>'; }) + '</div><div class="ct__f st"' + k(7) + '>' + tel() + wa() + '<a class="lk" href="' + MAIL + '">' + ic('mail') + 'hola@timoncomunicacion.com</a><button class="ct__x" type="button" data-c>Cerrar' + ic('x') + '</button>' + cta() + '</div></div>'; } },
    { n: 'Panel lateral', d: 'Los servicios entran desde la derecha en un panel claro, con miniatura y descripción, y el botón del plan fijo abajo. La página se oscurece.', cl: 'sc', alto: 690,
      h: function () { return '<div class="dw"><div class="dw__h"><b>Servicios</b><button type="button" data-c aria-label="Cerrar los servicios">' + ic('x') + '</button></div><div class="dw__l">' + serv(function (s, i) { return '<a class="dw__a st"' + k(i) + ' href="' + s[4] + '">' + img(s[2]) + '<span><b>' + s[1] + '</b><small>' + s[3] + '</small></span>' + ic('flecha') + '</a>'; }) + '</div><div class="dw__f st"' + k(6) + '>' + cta('btn--cta btn--full') + '<a class="lk" href="' + TEL + '">' + ic('tel') + '615 87 23 49</a></div></div>'; } },
    { n: 'Fila de seis', d: 'Una sola fila de iconos grandes, como un muelle de aplicaciones. Debajo, una línea que explica el servicio por el que pasas.', w: 960, alto: 520,
      h: function () { return '<div class="cd rw"><div class="rw__r">' + serv(function (s, i) { return '<a class="rw__a st" data-pv="' + i + '"' + k(i) + ' href="' + s[4] + '"><span class="ici">' + ic(s[0]) + '</span><b>' + s[1] + '</b></a>'; }) + '</div><div class="rw__f"><div class="rw__d">' + serv(function (s, i) { return '<p data-pw="' + i + '">' + s[3] + '</p>'; }) + '</div>' + all() + '</div></div>'; } },
    { n: 'Foto que sigue al cursor', d: 'Lista clara de titulares con su descripción al lado; al pasar por cada servicio aparece su foto, ligeramente girada, y te acompaña de fila en fila.', w: 1192, sigue: 1,
      h: function () { return '<div class="hv">' + kk('Servicios de comunicación') + '<div class="hv__l">' + serv(function (s, i) { return '<a class="hv__a st" data-pv="' + i + '"' + k(i) + ' href="' + s[4] + '"><b>' + s[1] + '</b><small>' + s[3] + '</small>' + ic('flecha') + '</a>'; }) + '</div><div class="hv__f">' + serv(function (s, i) { return img(s[2], ' data-pw="' + i + '"'); }) + '</div><div class="hv__ft"><a class="all" href="que-hacemos.html">Ver todos los servicios' + ic('flecha') + '</a>' + NOTA + '</div></div>'; } }
  ];

  var LOGO = '<a class="logo" href="index.html" aria-label="Timón Comunicación, inicio"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><use href="#i-timon"/></svg><span>Timón<small>Comunicación</small></span></a>';
  var PAG = '<div class="pgm">' + img('hero-inicio-1280.webp') + '<div class="pgm__t"><small>Agencia de comunicación en Algeciras</small><b>Agencia de comunicación para el sector <em>logístico y portuario</em></b><p>Convertimos lo que hace tu empresa en noticias, artículos, redes sociales, vídeo y newsletters, y nos ocupamos de publicarlos con constancia.</p></div></div>';
  function cabecera(v) {
    return '<header class="hd' + (v.cab ? ' hd--' + v.cab : '') + '"><div class="hd__bar">' + LOGO
      + '<nav class="hd__nav" aria-label="Principal (maqueta)"><button class="hd__s" type="button" data-t aria-expanded="false">Servicios <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><a href="que-ofrecemos.html">Método y precios</a><a href="blog.html">Blog</a><a href="contacto.html">Contacto</a></nav>'
      + '<div class="hd__side"><a class="hd__tel" href="' + TEL + '">' + ic('tel') + '615 87 23 49</a>' + cta() + '</div></div></header>';
  }

  var gg = document.getElementById('gg'), idx = document.getElementById('idx'), html = '', nav = '';
  V.forEach(function (v, i) {
    var num = ('0' + (i + 1)).slice(-2), id = 'm' + num;
    nav += '<a href="#' + id + '">' + num + '</a>';
    html += '<section class="gx" id="' + id + '"><header class="gx__h"><span class="gx__n">' + num + '</span><div><h2>' + v.n + '</h2><p>' + v.d + '</p></div><button class="gx__b" type="button" data-rep>Repetir la apertura</button></header>'
      + '<div class="vn g' + num + (v.cl ? ' ' + v.cl : '') + '" data-vn' + (v.ancla ? ' data-ancla' : '') + (v.sigue ? ' data-sigue' : '') + ' style="--alto:' + (v.alto || 640) + (v.w ? ';--w:' + v.w + 'px' : '') + '"><div class="vn__in">'
      + PAG + cabecera(v) + '<div class="mg">' + v.h() + '</div></div></div></section>';
  });
  idx.innerHTML = nav;
  gg.innerHTML = html;

  var vns = Array.prototype.slice.call(document.querySelectorAll('[data-vn]'));
  function todos(c, s) { return Array.prototype.slice.call(c.querySelectorAll(s)); }

  /* Escala de cada ventana: la maqueta mide 1240 px; por debajo de la mitad ya no encoge más y se desplaza de lado */
  function escala(vn) { vn.style.setProperty('--s', Math.max(.5, Math.min(1, vn.clientWidth / ANCHO)).toFixed(4)); }
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function (es) { requestAnimationFrame(function () { es.forEach(function (x) { escala(x.target); }); }); }); vns.forEach(function (vn) { escala(vn); ro.observe(vn); }); }
  else { vns.forEach(escala); window.addEventListener('resize', function () { vns.forEach(escala); }); }

  /* Elemento activo de las versiones con vista previa, pestañas, acordeón o foto que sigue (data-pv = quién manda, data-pw = qué se ve) */
  function activar(vn, i) {
    todos(vn, '[data-pv], [data-pw]').forEach(function (el) { el.classList.toggle('is-on', (el.getAttribute('data-pv') || el.getAttribute('data-pw')) === String(i)); });
    if (vn.hasAttribute('data-sigue')) {
      var fila = vn.querySelector('[data-pv="' + i + '"]'), foto = vn.querySelector('.hv__f');
      if (fila && foto) foto.style.setProperty('--fy', (fila.offsetTop + fila.offsetHeight / 2 - foto.offsetHeight / 2) + 'px');
    }
  }
  /* El desplegable compacto cuelga de «Servicios»: --ax es dónde empieza ese botón dentro de la maqueta */
  function anclar(vn) {
    var b = vn.querySelector('[data-t]'), r = vn.querySelector('.vn__in').getBoundingClientRect(), s = r.width / ANCHO || 1;
    vn.style.setProperty('--ax', ((b.getBoundingClientRect().left - r.left) / s).toFixed(1) + 'px');
  }
  function abrir(vn, si) {
    if (si && vn.hasAttribute('data-ancla')) anclar(vn);
    vn.classList.toggle('on', si);
    vn.querySelector('[data-t]').setAttribute('aria-expanded', si ? 'true' : 'false');
    var v = vn.querySelector('video');
    if (v) {
      if (si) { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    }
  }
  vns.forEach(function (vn) {
    if (vn.querySelector('[data-pv]')) activar(vn, 0);
    /* Con ratón, pasar por «Servicios» abre; cerrar es con clic (así no se cierran solas al recorrer la galería) */
    vn.querySelector('[data-t]').addEventListener('mouseenter', function () { if (!vn.classList.contains('on')) { abrir(vn, true); vn._h = Date.now(); } });
    todos(vn, '[data-pv]').forEach(function (el) {
      var i = el.getAttribute('data-pv');
      el.addEventListener('mouseenter', function () { activar(vn, i); });
      el.addEventListener('focus', function () { activar(vn, i); });
    });
  });
  gg.addEventListener('click', function (ev) {
    var rep = ev.target.closest('[data-rep]');
    if (rep) { var w = rep.closest('.gx').querySelector('[data-vn]'); abrir(w, false); setTimeout(function () { abrir(w, true); }, 650); return; }
    var vn = ev.target.closest('[data-vn]');
    if (!vn) return;
    if (ev.target.closest('a')) ev.preventDefault();   /* laboratorio: los enlaces no navegan */
    var pv = ev.target.closest('[data-pv]');
    if (pv) activar(vn, pv.getAttribute('data-pv'));
    var car = ev.target.closest('[data-car]');
    if (car) { var tr = vn.querySelector('[data-track]'); tr.scrollBy({ left: 520 * car.getAttribute('data-car'), behavior: 'smooth' }); return; }
    if (ev.target.closest('[data-t]')) {
      /* si el ratón lo acaba de abrir al pasar, el clic que llega justo después no lo cierra */
      if (vn.classList.contains('on') && Date.now() - (vn._h || 0) < 500) return;
      abrir(vn, !vn.classList.contains('on')); return;
    }
    if (ev.target.closest('[data-c]')) { abrir(vn, false); return; }
    if (vn.classList.contains('on') && !ev.target.closest('.mg') && !ev.target.closest('.hd')) abrir(vn, false);
  });
  gg.addEventListener('keydown', function (ev) {
    var vn = ev.target.closest && ev.target.closest('[data-vn]');
    if (vn && ev.key === 'Escape' && vn.classList.contains('on')) { abrir(vn, false); vn.querySelector('[data-t]').focus(); }
  });

  /* Cada ventana se abre sola la primera vez que entra en pantalla */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); setTimeout(function () { abrir(x.target, true); }, 350); } });
    }, { threshold: .3 });
    vns.forEach(function (vn) { io.observe(vn); });
  } else vns.forEach(function (vn) { abrir(vn, true); });

  /* El vídeo de la 11 solo corre mientras su ventana está en pantalla */
  var vid = gg.querySelector('video');
  if (vid && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) { vid.pause(); return; }
      if (vid.closest('[data-vn]').classList.contains('on') && vid.getAttribute('src')) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    }).observe(vid);
  }
})();
