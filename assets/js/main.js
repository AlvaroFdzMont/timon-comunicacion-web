(function () {
  var doc = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = $('#nav'), burger = $('#burger'), mbar = $('#mbar');

  /* Página actual marcada en los menús */
  var aqui = location.pathname.split('/').pop() || 'index.html', ruta = location.pathname.replace(/index\.html$/, '');
  $$('.nav__links a, .mm__a, .mm__s a').forEach(function (a) {
    var h = a.getAttribute('href') || '';
    /* Vale para la maqueta (archivos sueltos: precios.html) y para el sitio exportado (carpetas: /precios/) */
    if (h === aqui || (h.charAt(0) === '/' && h === ruta)) a.setAttribute('aria-current', 'page');
  });

  /* Menú móvil: la página (#pag) se recorta a lo que se ve, gira y se aparta, y el menú queda detrás (estilo.css, «Menú móvil»).
     Las miniaturas de los servicios no se piden hasta que se abre (o se toca el botón) por primera vez */
  var mmFotos = false, mmT = 0, pag = $('#pag'), mmBtns = $$('.mm__b');
  function fotosMenu() {
    if (mmFotos) return;
    mmFotos = true;
    $$('#mm img[data-src]').forEach(function (i) { i.src = i.getAttribute('data-src'); });
  }
  /* Dónde cae la pantalla dentro de la página: de ahí salen el recorte y el centro del giro */
  function medidasMenu() {
    if (!pag) return;
    var r = pag.getBoundingClientRect(), h = window.innerHeight, y = Math.max(0, -r.top);
    doc.style.setProperty('--my', y + 'px');
    doc.style.setProperty('--mh', h + 'px');
    doc.style.setProperty('--mb', Math.max(0, r.height - y - h) + 'px');
  }
  /* Desplegables del menú móvil (Servicios, Sectores): solo uno abierto a la vez. Sin botón, se cierran todos */
  function subMenu(b) {
    var abre = !!b && b.getAttribute('aria-expanded') !== 'true';
    mmBtns.forEach(function (x) {
      var si = abre && x === b;
      x.setAttribute('aria-expanded', si ? 'true' : 'false');
      x.parentNode.classList.toggle('is-sub', si);
    });
    doc.classList.toggle('menu-sub', abre);
  }
  function menu(abrir) {
    if (abrir === doc.classList.contains('menu-open')) return;
    clearTimeout(mmT);
    if (abrir) {
      fotosMenu();
      medidasMenu();
      doc.classList.add('menu-vivo');
      if (pag) { void pag.offsetWidth; pag.setAttribute('inert', ''); }
      var col = $('.mm__col');
      if (col) col.scrollTop = 0;
    } else {
      subMenu(null);
      if (pag) pag.removeAttribute('inert');
      /* .menu-vivo se queda hasta que la página ha vuelto a su sitio */
      mmT = setTimeout(function () { doc.classList.remove('menu-vivo'); }, reduce ? 0 : 700);
    }
    doc.classList.toggle('menu-open', abrir);
    burger.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    burger.setAttribute('aria-label', abrir ? 'Cerrar el menú' : 'Abrir el menú');
  }
  if (burger) {
    burger.addEventListener('click', function () { menu(!doc.classList.contains('menu-open')); });
    burger.addEventListener('pointerdown', fotosMenu);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('menu-open')) { menu(false); burger.focus(); } });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) menu(false);
      else if (doc.classList.contains('menu-open')) medidasMenu();
    });
    $$('.mm a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    mmBtns.forEach(function (b) { b.addEventListener('click', function () { subMenu(b); }); });
    var mmPag = $('.mm__pag');
    if (mmPag) mmPag.addEventListener('click', function () { menu(false); });
  }

  /* Vídeo de fondo de la portada: la portada empieza en negro; el vídeo se pide cuando la página ya ha cargado y
     aparece desenfocado y se va enfocando (lo hace el CSS al ponerle .is-on). La foto solo queda de reserva.
     No se carga con «reducir movimiento» ni con ahorro de datos, y se para fuera de pantalla. */
  var vid = $('.hero__vid');
  var ahorro = navigator.connection && navigator.connection.saveData;
  if (vid && ahorro) doc.classList.add('sin-video');   /* sin vídeo se enseña la foto de reserva */
  if (vid && !reduce && !ahorro) {
    /* Qué archivo toca: vertical si la portada es más alta que ancha (móvil, tableta de pie) y la versión grande
       solo donde se nota (pantallas anchas o de mucha densidad). Se mira la caja de la portada, no la ventana. */
    var actual = '';
    function elegir() {
      var w = vid.clientWidth || window.innerWidth, h = vid.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var vert = w / h < 1;
      vid.classList.toggle('is-v', vert);
      if (vert) return vid.getAttribute(w > 600 ? 'data-v-xl' : 'data-v');
      return vid.getAttribute(w > 1000 && w * dpr > 1400 ? 'data-h-xl' : 'data-h');
    }
    function reproducir() { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    function poner(src, desde) {
      actual = src;
      vid.classList.remove('is-on');
      /* Solo al cambiar de versión a mitad de vídeo (giro del móvil) entra con un fundido corto */
      vid.classList.toggle('is-suave', !!desde);
      vid.src = src;
      vid.addEventListener('loadedmetadata', function () { if (desde && isFinite(vid.duration)) vid.currentTime = desde % vid.duration; }, { once: true });
      var ver = function () { vid.classList.add('is-on'); };
      vid.addEventListener('playing', ver, { once: true });
      if (vid.requestVideoFrameCallback) vid.requestVideoFrameCallback(ver);
      reproducir();
    }
    function arrancar() {
      vid.addEventListener('error', function () { doc.classList.add('sin-video'); });
      poner(elegir(), 0);
      /* Al girar el dispositivo o cambiar mucho la ventana se pasa a la versión que toca, por donde iba */
      var espera = null;
      window.addEventListener('resize', function () {
        clearTimeout(espera);
        espera = setTimeout(function () { var s = elegir(); if (s && s !== actual) poner(s, vid.currentTime || 0); }, 400);
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) reproducir(); else vid.pause();
        }, { threshold: 0.05 }).observe(vid);
      }
    }
    if (document.readyState === 'complete') setTimeout(arrancar, 300);
    else window.addEventListener('load', function () { setTimeout(arrancar, 300); });
  }

  /* Tarjeta «Empresas»: el mismo vídeo, muy de fondo. Se pide al acercarse la tarjeta (reutiliza el archivo que ya
     bajó la portada), empieza por otro punto y solo corre mientras se ve. Sin vídeo queda la foto. */
  var fvid = $('.fact__vid');
  /* En móvil no se pone: es un segundo vídeo decodificándose a la vez y ahí apenas se aprecia */
  var pantallaChica = !!(window.matchMedia && window.matchMedia('(max-width: 999px)').matches);
  if (fvid && !reduce && !ahorro && !pantallaChica && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) { fvid.pause(); return; }
      if (!fvid.src) {
        fvid.src = (vid && vid.currentSrc) || fvid.getAttribute('data-src');
        fvid.addEventListener('loadedmetadata', function () { if (isFinite(fvid.duration)) fvid.currentTime = fvid.duration * 0.45; }, { once: true });
        fvid.addEventListener('playing', function () { fvid.classList.add('is-on'); }, { once: true });
      }
      var p = fvid.play(); if (p && p.catch) p.catch(function () {});
    }, { rootMargin: '200px' }).observe(fvid);
  }

  /* Megamenú: se abre al pasar el cursor (con un pequeño margen al salir), con el teclado y al tocar */
  var megas = $$('[data-mega]');
  megas.forEach(function (m) {
    var btn = $('.mega__btn', m), t = null;
    function abrir(v) {
      clearTimeout(t);
      /* Las miniaturas del panel se piden la primera vez que se abre */
      if (v) $$('img[data-src]', m).forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); });
      if (v) megas.forEach(function (o) { if (o !== m) { o.classList.remove('is-open'); $('.mega__btn', o).setAttribute('aria-expanded', 'false'); } });
      m.classList.toggle('is-open', v);
      btn.setAttribute('aria-expanded', v ? 'true' : 'false');
    }
    m.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') abrir(true); });
    m.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') t = setTimeout(function () { abrir(false); }, 160); });
    /* En táctil, el primer toque abre el panel y el segundo va a la página */
    btn.addEventListener('click', function (e) { if (!m.classList.contains('is-open')) { e.preventDefault(); abrir(true); } });
    m.addEventListener('focusin', function () { abrir(true); });
    m.addEventListener('focusout', function (e) { if (!m.contains(e.relatedTarget)) abrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('is-open')) { abrir(false); btn.blur(); } });
    document.addEventListener('pointerdown', function (e) { if (!m.contains(e.target)) abrir(false); });
  });

  /* Entradas al hacer scroll + contadores */
  var rv = $$('.rv');
  function contar(el) {
    var fin = parseInt(el.getAttribute('data-count'), 10), pre = el.getAttribute('data-pre') || '';
    if (reduce || !fin) { el.textContent = pre + fin; return; }
    var t0 = null;
    (function paso(t) {
      if (!t0) t0 = t || performance.now();
      var p = Math.min(1, ((t || t0) - t0) / 900);
      el.textContent = pre + Math.round(fin * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(paso);
    })();
  }
  function ver(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    $$('[data-count]', el).forEach(contar);
  }
  var io = null;
  if ('IntersectionObserver' in window) {
    /* El margen de arriba llega hasta el principio de la página: lo que queda por encima de la pantalla también cuenta como
       visto (saltos con enlaces, recargas a media página) sin tener que medir nada en cada scroll. Cada pieza entra en
       cuanto asoma por abajo (umbral 0, sin margen): con el 6 % de antes, las piezas altas (una lista entera, una rejilla)
       seguían en blanco hasta llevar un buen trozo dentro de la pantalla.
       Y se adelanta: en móvil y tableta la entrada empieza cuando a la pieza aún le falta el 70 % de una pantalla para
       asomar (al desplazar con el dedo llegaba en blanco y aparecía tarde); en escritorio, un 10 % */
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        /* Si la pieza ya está bien dentro de la pantalla o por encima (recarga a media página, salto con un enlace,
           desplazamiento muy rápido) se pone sin animación: verla llegar tarde es peor que no verla entrar.
           .rv--sin se queda (anula las cascadas de dentro); .rv--ya solo dura dos fotogramas (anula las transiciones) */
        var el = e.target;
        if (e.boundingClientRect.top < window.innerHeight * .72) {
          el.classList.add('rv--ya', 'rv--sin');
          requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('rv--ya'); }); });
        }
        ver(el);
        io.unobserve(el);
      });
    }, { rootMargin: '100000px 0px ' + (window.matchMedia('(max-width: 999px)').matches ? '70%' : '10%') + ' 0px', threshold: 0 });
    rv.forEach(function (el) { io.observe(el); });
    /* Las animaciones sin fin se paran fuera de pantalla */
    var ioOff = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-off', !e.isIntersecting); });
    }, { rootMargin: '120px' });
    $$('[data-anim]').forEach(function (el) { ioOff.observe(el); });
  } else {
    rv.forEach(ver);
  }

  /* Manifiesto: las palabras se encienden con el scroll */
  var mf = $('[data-mf]'), palabras = [];
  if (mf && !reduce) {
    var clave = (mf.getAttribute('data-mf') || '').split('|');
    mf.innerHTML = mf.textContent.trim().split(/\s+/).map(function (w) {
      var limpia = w.replace(/[.,;:]/g, '').toLowerCase();
      return '<span class="w' + (clave.indexOf(limpia) > -1 ? ' k' : '') + '">' + w + '</span>';
    }).join(' ');
    palabras = $$('.w', mf);
  }

  /* Todo lo que depende del scroll, en un solo fotograma */
  /* En cada fotograma de scroll NO se mide nada (medir obliga a recalcular toda la página y en móvil se nota): la
     posición del manifiesto se guarda al cargar y al cambiar de tamaño, y lo que esconde la barra flotante (formulario,
     chat y pie) lo avisan observadores de intersección */
  var form = $('main [data-pf]'), megas = $$('[data-mega]'), pend = false, yAntes = window.scrollY, navFuera = false;
  var mfTop = 0, mfAlto = 0, nAntes = -1, tapa = { form: false, chat: false, pie: false };
  function medirMf() {
    if (!palabras.length) return;
    var r = mf.getBoundingClientRect();
    mfTop = r.top + window.scrollY; mfAlto = r.height;
  }
  function vigilar(el, clave, margen) {
    if (!el || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { tapa[clave] = es[es.length - 1].isIntersecting; pedir(); }, { rootMargin: margen }).observe(el);
  }
  function frame() {
    pend = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (nav) {
      nav.classList.toggle('is-solid', y > 24);
      /* La cabecera se esconde al bajar y vuelve al subir: cuenta el sentido desde el último cambio de más de 8 px.
         Arriba del todo, con el menú móvil abierto o con un desplegable abierto, se queda siempre a la vista */
      if (y < 120 || doc.classList.contains('menu-open') || megas.some(function (m) { return m.classList.contains('is-open'); })) { navFuera = false; yAntes = y; }
      else if (Math.abs(y - yAntes) > 8) { navFuera = y > yAntes; yAntes = y; }
      nav.classList.toggle('is-off', navFuera);
    }
    if (palabras.length) {
      var p = (vh * 0.86 - (mfTop - y)) / (mfAlto + vh * 0.3);
      var n = Math.round(Math.max(0, Math.min(1, p)) * palabras.length * 1.08);
      if (n !== nAntes) { for (var i = 0; i < palabras.length; i++) palabras[i].classList.toggle('on', i < n); nAntes = n; }
    }
    if (mbar) {
      /* No sale junto al formulario ni, en móvil, mientras el chat de preguntas ocupa la pantalla (taparía su campo de
         escribir). Como en Dodox, se retira en cuanto asoma el pie, que ya trae su propia llamada */
      var on = y > Math.min(520, vh * 0.7) && !tapa.form && !tapa.pie && !(tapa.chat && window.innerWidth < 1000);
      mbar.classList.toggle('is-on', on);
    }
  }
  function pedir() { if (!pend) { pend = true; requestAnimationFrame(frame); } }
  function alMedir() { medirMf(); nAntes = -1; pedir(); }
  var chat = $('[data-chat]'), foot = $('.foot'), tQuieta = 0;
  vigilar(form, 'form', '-80px 0px -20% 0px');
  vigilar(chat, 'chat', '-50% 0px -40% 0px');
  vigilar(foot, 'pie', '0px 0px -90px 0px');
  /* Con la página ya quieta, una medida de verdad: si algún aviso se hubiera perdido, la barra queda como debe */
  function comprobar() {
    var vh = window.innerHeight, r;
    if (form) { r = form.getBoundingClientRect(); tapa.form = r.top < vh * 0.8 && r.bottom > 80; }
    if (chat) { r = chat.getBoundingClientRect(); tapa.chat = r.top < vh * 0.6 && r.bottom > vh * 0.5; }
    if (foot) tapa.pie = foot.getBoundingClientRect().top < vh - 90;
    pedir();
  }
  function alScroll() { pedir(); clearTimeout(tQuieta); tQuieta = setTimeout(comprobar, 160); }
  if (palabras.length && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) alMedir(); }, { rootMargin: '50% 0px' }).observe(mf);
  window.addEventListener('scroll', alScroll, { passive: true });
  window.addEventListener('resize', alMedir);
  window.addEventListener('load', function () { alMedir(); comprobar(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alMedir);
  medirMf();
  frame();

  /* Servicios: la fila activa cambia la pieza de la derecha */
  var filas = $$('.svc__row'), vistas = $$('.svc__view'), tocado = false, turno = 0, svc = $('.svc');
  function activar(i) {
    filas.forEach(function (f, k) { f.classList.toggle('is-on', k === i); });
    vistas.forEach(function (v, k) { v.classList.toggle('is-on', k === i); });
    turno = i;
  }
  filas.forEach(function (f, i) {
    f.addEventListener('mouseenter', function () { tocado = true; activar(i); });
    f.addEventListener('focus', function () { tocado = true; activar(i); });
  });
  if (svc && filas.length && !reduce) {
    setInterval(function () {
      if (tocado || window.innerWidth < 1000) return;
      var r = svc.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.35) activar((turno + 1) % filas.length);
    }, 3600);
  }

  /* Con quién trabajamos: las flechas pasan las tarjetas de dos en dos, se apagan al llegar a cada extremo y el
     contador y la barra dicen por dónde va */
  var wc = $('[data-wc-track]'), wcb = $$('[data-wc]');
  if (wc && wcb.length) {
    var wcN = $('[data-wc-n]'), wcBar = $('[data-wc-bar]'), wcTotal = wc.children.length;
    var wcPaso = function () { var c = $('.wc__c', wc); return c ? c.getBoundingClientRect().width + 8 : 310; };
    var wcPintar = function () {
      var max = wc.scrollWidth - wc.clientWidth - 2;
      /* Si caben todas las tarjetas, las flechas sobran */
      if (wcb[0].parentNode) wcb[0].parentNode.classList.toggle('is-quieta', max <= 0);
      wcb.forEach(function (b) { b.disabled = b.getAttribute('data-wc') < 0 ? wc.scrollLeft <= 2 : wc.scrollLeft >= max; });
      /* Última tarjeta que se ve entera */
      var ult = Math.max(1, Math.min(wcTotal, Math.floor((wc.scrollLeft + wc.clientWidth - parseFloat(getComputedStyle(wc).paddingLeft) + 8) / wcPaso())));
      if (wc.scrollLeft >= max) ult = wcTotal;
      if (wcN) wcN.textContent = ('0' + ult).slice(-2);
      if (wcBar) wcBar.style.transform = 'scaleX(' + (ult / wcTotal) + ')';
    };
    wcb.forEach(function (b) {
      b.addEventListener('click', function () { wc.scrollBy({ left: wcPaso() * 2 * b.getAttribute('data-wc'), behavior: reduce ? 'auto' : 'smooth' }); });
    });
    /* El carrusel llega a los dos bordes de la pantalla, pero la primera tarjeta empieza alineada con el titular */
    var wcMedir = function () {
      var p = wc.parentNode;
      wc.style.setProperty('--wci', (p.getBoundingClientRect().left + parseFloat(getComputedStyle(p).paddingLeft)) + 'px');
      wcPintar();
    };
    wc.addEventListener('scroll', wcPintar, { passive: true });
    window.addEventListener('resize', wcMedir);
    wcMedir();
  }

  /* Tarjetas de sector con vídeo (data-vid): al pasar el cursor, la foto cobra vida. El vídeo no existe hasta la
     primera vez que se entra en la tarjeta; aparece con un fundido cuando ya corre y se para al salir. Solo con
     ratón: en pantallas táctiles, con «reducir movimiento» o con ahorro de datos queda la foto. */
  var wcVid = [];   /* una entrada por tarjeta con vídeo: { c, entrar, salir, dentro } */
  if (!reduce && !ahorro) $$('.wc__c[data-vid]').forEach(function (c) {
    var v = null, dentro = false, parar = null;
    /* El vídeo se enseña en cuanto corre. No basta con esperar a «playing»: si se vuelve a entrar antes de que se pare
       (medio segundo tras salir) ya está corriendo y ese aviso no se repite, y la tarjeta se quedaba con la foto */
    var mostrar = function () { if (dentro && v && !v.paused && v.readyState > 2) c.classList.add('is-vid'); };
    var entrar = function (e) {
      if (e.pointerType !== 'mouse' || dentro) return;
      dentro = true;
      clearTimeout(parar);
      if (!v) {
        v = document.createElement('video');
        v.className = 'wc__v';
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
        v.disablePictureInPicture = true;
        v.tabIndex = -1;
        v.setAttribute('muted', '');
        v.setAttribute('playsinline', '');
        v.setAttribute('aria-hidden', 'true');
        v.addEventListener('playing', mostrar);
        v.addEventListener('timeupdate', mostrar);
        v.src = c.getAttribute('data-vid');
        /* data-vid-pos (opcional): qué parte del vídeo se ve cuando no tiene la forma de la tarjeta */
        if (c.getAttribute('data-vid-pos')) v.style.objectPosition = c.getAttribute('data-vid-pos');
        var foto = $('img', c);
        c.insertBefore(v, foto ? foto.nextSibling : c.firstChild);
      }
      var p = v.play(); if (p && p.then) p.then(mostrar, function () {});
      mostrar();
    };
    c.addEventListener('pointerenter', entrar);
    /* Si la tarjeta llega bajo un cursor quieto (al cargar o al mover el carrusel) no hay «pointerenter»: vale el primer movimiento */
    c.addEventListener('pointermove', entrar);
    var salir = function () {
      if (!dentro) return;
      dentro = false;
      c.classList.remove('is-vid');
      /* Se para cuando el fundido ya ha terminado, para que no se vea congelarse */
      parar = setTimeout(function () { if (v && !dentro) v.pause(); }, 500);
    };
    c.addEventListener('pointerleave', salir);
    wcVid.push({ c: c, entrar: entrar, salir: salir, dentro: function () { return dentro; } });
  });
  /* Al mover el carrusel (flechas, rueda, trackpad) o la página con el cursor quieto, no todos los navegadores avisan de
     que la tarjeta ha cambiado bajo el cursor: la que se iba se quedaba con el vídeo puesto y la que llegaba, con la foto.
     Al parar el desplazamiento se mira qué tarjeta hay de verdad bajo el cursor y se corrige */
  if (wcVid.length) {
    var wcX = null, wcY = null, wcT = null;
    document.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { wcX = e.clientX; wcY = e.clientY; } }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { wcX = wcY = null; });
    var wcRepasar = function () {
      var el = wcX === null ? null : document.elementFromPoint(wcX, wcY), act = el && el.closest ? el.closest('.wc__c') : null;
      wcVid.forEach(function (o) {
        if (o.c !== act && o.dentro()) o.salir();
        else if (o.c === act && !o.dentro()) o.entrar({ pointerType: 'mouse' });
      });
    };
    var wcAviso = function () { clearTimeout(wcT); wcT = setTimeout(wcRepasar, 140); };
    if (wc) wc.addEventListener('scroll', wcAviso, { passive: true });
    window.addEventListener('scroll', wcAviso, { passive: true });
  }

  /* Preguntas frecuentes como conversación: las preguntas son botones dentro del chat. Al tocar una sale tu burbuja,
     se marca como leída, aparece «escribiendo…» y llega la respuesta; después se vuelven a ofrecer las que quedan.
     Sin JavaScript la conversación entera queda a la vista. */
  var chat = $('[data-chat]');
  if (chat) (function () {
    var zona = chat.closest('.waq') || chat, log = $('.wa__log', chat), lista = $('[data-wa-lista]', zona), tel = $('.wa__phone', chat);
    var est = $('[data-wa-st]', chat), base = est.textContent, envio = $('.wa__send', chat), campo = envio.elements.text;
    var qs = $$('[data-wa-q]', chat), as = $$('[data-wa-a]', chat), hola = $('[data-wa-hola]', chat), fin = $('[data-wa-fin]', chat), tip = $('[data-wa-typing]', chat);
    var menu = $('[data-wa-menu]', chat), menuT = $('[data-wa-menu-t]', chat), ops = $('[data-wa-ops]', chat), pista = $('[data-wa-hint]', chat), pistaBase = pista ? pista.textContent : '';
    var cola = [], ocupado = false, hechas = 0, saludado = false, K = reduce ? 0 : 1;
    /* En móvil (menos de 700 px) el teléfono se cambia por un bloque sencillo (estilo.css, «FAQ en móvil»): las mismas
       preguntas y respuestas del chat, en fichas que se abren al tocarlas, y al final las dos formas de seguir hablando.
       Se monta a partir de la conversación, así el texto está escrito una sola vez */
    (function () {
      if (!qs.length || qs.length !== as.length || !zona.classList.contains('waq')) return;
      var caja = document.createElement('div'), fichas = [];
      caja.className = 'fq';
      /* «a<br>• b<br>• c<br><br>d» pasa a párrafo, lista y párrafo */
      function formato(html) {
        var out = '', lista = '', tipo = '';
        function cierra() { if (lista) { out += '<' + tipo + '>' + lista + '</' + tipo + '>'; lista = ''; } }
        html.split(/<br\s*\/?>/i).forEach(function (l) {
          l = l.replace(/^\s+|\s+$/g, '');
          var m = /^(?:•|\d+\.)\s*/.exec(l);
          if (!l) { cierra(); return; }
          if (m) {
            var t = l.charAt(0) === '•' ? 'ul' : 'ol';
            if (lista && t !== tipo) cierra();
            tipo = t;
            lista += '<li>' + l.slice(m[0].length) + '</li>';
          } else { cierra(); out += '<p>' + l + '</p>'; }
        });
        cierra();
        return out;
      }
      function abrir(i) {
        fichas.forEach(function (f, k) {
          f.it.classList.toggle('is-ab', k === i);
          f.b.setAttribute('aria-expanded', k === i ? 'true' : 'false');
        });
        /* Si al cerrarse la de arriba la pregunta tocada se ha ido bajo la cabecera, se trae a la vista */
        if (i >= 0) setTimeout(function () {
          if (fichas[i].b.getBoundingClientRect().top < 76) fichas[i].it.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
        }, reduce ? 0 : 520);
      }
      qs.forEach(function (q, i) {
        var it = document.createElement('div'), r = $('p', as[i]).cloneNode(true), hora = $('.wa__t', r);
        if (hora) r.removeChild(hora);
        it.className = 'fq__i';
        it.innerHTML = '<h3 class="fq__h"><button class="fq__b" type="button" id="fq-b' + i + '" aria-controls="fq-p' + i + '" aria-expanded="false"><span></span><i class="fq__x" aria-hidden="true"><svg class="ic"><use href="#i-mas"/></svg></i></button></h3>' +
          '<div class="fq__p" id="fq-p' + i + '" role="region" aria-labelledby="fq-b' + i + '"><div class="fq__in"><div class="fq__r">' + formato(r.innerHTML) + '</div></div></div>';
        $('.fq__b span', it).textContent = $('p', q).textContent;
        var b = $('.fq__b', it);
        b.addEventListener('click', function () { abrir(it.classList.contains('is-ab') ? -1 : i); });
        fichas.push({ it: it, b: b });
        caja.appendChild(it);
      });
      if (fin) {
        var cierre = document.createElement('div'), acts = $('.wa__acts', fin);
        cierre.className = 'fq__fin';
        cierre.innerHTML = '<p class="fq__ft">' + $('p', fin).innerHTML + '</p>' + (acts ? '<div class="fq__acts">' + acts.innerHTML + '</div>' : '');
        caja.appendChild(cierre);
      }
      abrir(0);
      zona.insertBefore(caja, chat);
      zona.classList.add('waq--fq');
    })();

    var TICK = '<svg viewBox="0 0 20 13" aria-hidden="true"><path d="M1 7l4 4.500L13.500 1.500M8.500 10.200l1.300 1.300L18.500 1.500"/></svg>';
    function hora() { var d = new Date(); return d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2); }
    /* Baja la conversación; con «ancla», deja a la vista el principio de ese mensaje (para leer la respuesta desde arriba) */
    function mover(ancla) { log.scrollTo({ top: ancla ? Math.max(0, ancla.offsetTop - 10) : log.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); }
    /* Saca un mensaje al final, con su hora (y las dos marcas si es de quien pregunta) */
    function sacar(li, mio, ancla) {
      if (!$('.wa__t', li) && li !== menu) {
        var t = document.createElement('span');
        t.className = 'wa__t';
        t.innerHTML = hora() + (mio ? TICK : '');
        ($('p', li) || li).appendChild(t);
      }
      li.hidden = false;
      li.classList.remove('is-new');
      void li.offsetWidth;
      li.classList.add('is-new');
      log.appendChild(li);
      log.appendChild(tip);
      mover(ancla);
    }
    function escribir(ms, hecho) {
      tip.hidden = false;
      log.appendChild(tip);
      est.textContent = 'escribiendo…';
      chat.classList.add('is-typing');
      mover();
      setTimeout(function () { tip.hidden = true; est.textContent = base; chat.classList.remove('is-typing'); hecho(); }, ms * K);
    }
    function ofrecer(texto, ancla) {
      if (!$('button:not(.is-done)', ops)) return;
      menuT.textContent = texto;
      sacar(menu, false, ancla);
      /* Otra vez al acabar la entrada de los botones, por si el alto ha cambiado mientras bajaba */
      if (!ancla) setTimeout(function () { if (!menu.hidden) mover(); }, 420 * K);
    }
    function saludar() {
      if (saludado) return;
      saludado = true;
      sacar(hola);
      setTimeout(function () { if (!hechas && !ocupado && !cola.length) ofrecer('Toca la pregunta que quieras 👇'); }, 450 * K);
    }
    function seguir() {
      if (ocupado || !cola.length) return;
      ocupado = true;
      var i = cola.shift(), q = qs[i], a = as[i];
      menu.hidden = true;
      sacar(q, true);
      setTimeout(function () { q.classList.add('is-read'); }, 180 * K);
      setTimeout(function () {
        /* Respuesta ágil: «escribiendo…» dura entre 0,35 y 0,7 s según lo larga que sea la respuesta */
        escribir(Math.max(350, Math.min(700, a.textContent.length * 3)), function () {
          sacar(a, false, q);
          hechas++;
          ocupado = false;
          if (cola.length) { seguir(); return; }
          setTimeout(function () {
            if (ocupado) return;
            if (hechas === qs.length) escribir(450, function () { sacar(fin, false, fin); });
            /* Las preguntas que quedan salen con la conversación bajada del todo, para que se vean todas */
            else ofrecer('¿Algo más? Toca otra pregunta 👇');
          }, 450 * K);
        });
      }, 200 * K);
    }
    function preguntar(i) {
      var antes = saludado;
      saludado = true;
      if (!antes) sacar(hola);
      chat.classList.remove('is-nuevo');
      $$('[data-wa-ask="' + i + '"]', zona).forEach(function (b) {
        b.disabled = true;
        b.classList.add('is-done');
        var u = b.parentNode === lista ? $('use', b) : null;
        if (u) u.setAttribute('href', '#i-check');
      });
      cola.push(i);
      seguir();
    }

    /* Las dudas: botones dentro del chat y, en escritorio, también la lista de la izquierda */
    qs.forEach(function (q, i) {
      var txt = q.textContent.trim();
      [ops, lista].forEach(function (c) {
        if (!c) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-wa-ask', i);
        b.textContent = txt;
        b.insertAdjacentHTML('beforeend', '<svg class="ic" aria-hidden="true"><use href="#i-' + (c === lista ? 'flecha' : 'envio') + '"/></svg>');
        if (c === ops) b.style.setProperty('--i', i);
        c.appendChild(b);
      });
      q.hidden = true;
      as[i].hidden = true;
    });
    fin.hidden = true;
    hola.hidden = true;
    chat.classList.add('is-nuevo');
    var h = $('[data-wa-hora]', chat);
    if (h) h.textContent = hora();
    zona.addEventListener('click', function (e) {
      var b = e.target.closest('[data-wa-ask]');
      if (b && !b.disabled) preguntar(+b.getAttribute('data-wa-ask'));
    });

    /* El saludo y las preguntas estan puestos desde el principio: al llegar al bloque, el movil ya esta listo */
    saludar();

    /* Campo de escribir: al entrar en él se explica qué pasa al enviar. El propio formulario abre WhatsApp con ese texto */
    campo.addEventListener('focus', function () {
      chat.classList.add('is-escribiendo');
      if (pista) pista.textContent = 'Escribe tu duda y pulsa el botón verde: se abre WhatsApp';
    });
    campo.addEventListener('blur', function () {
      if (campo.value.trim()) return;
      chat.classList.remove('is-escribiendo');
      if (pista) pista.textContent = pistaBase;
    });
    envio.addEventListener('submit', function (e) {
      var v = campo.value.trim();
      if (!v) { e.preventDefault(); campo.focus(); return; }
      if (!saludado) { saludado = true; sacar(hola); }
      chat.classList.remove('is-nuevo', 'is-escribiendo');
      if (pista) pista.textContent = pistaBase;
      menu.hidden = true;
      var li = document.createElement('li'), p = document.createElement('p');
      li.className = 'wa__m wa__m--out';
      p.textContent = v;
      li.appendChild(p);
      sacar(li, true);
      setTimeout(function () { campo.value = ''; }, 60);
      setTimeout(function () {
        escribir(450, function () {
          var r = document.createElement('li');
          r.className = 'wa__m wa__m--in';
          r.innerHTML = '<p>Te hemos abierto <b>WhatsApp</b> con tu mensaje para seguir la conversación allí.</p>';
          sacar(r);
        });
      }, 250 * K);
    });

    /* Volumen: tras la entrada, el móvil queda algo girado hacia las preguntas, acompaña un poco al cursor y se
       endereza al entrar en él o al usarlo con el teclado (así el texto se lee recto) */
    if (tel) {
      chat.addEventListener('animationend', function (e) { if (e.target === tel) chat.classList.add('is-lista'); });
      var fino = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1000px)');
      if (!reduce) {
        var mx = 0, my = 0, dentro = false, pide = false;
        var girar = function () {
          pide = false;
          var plano = dentro || !fino.matches;
          tel.style.setProperty('--ry', (plano ? 0 : -10 + mx * 6).toFixed(2) + 'deg');
          tel.style.setProperty('--rx', (plano ? 0 : 3 - my * 5).toFixed(2) + 'deg');
        };
        var pedir2 = function () { if (!pide) { pide = true; requestAnimationFrame(girar); } };
        zona.addEventListener('pointermove', function (e) {
          if (e.pointerType !== 'mouse') return;
          var r = chat.getBoundingClientRect();
          mx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
          my = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
          pedir2();
        });
        zona.addEventListener('pointerleave', function () { mx = 0; my = 0; pedir2(); });
        tel.addEventListener('pointerenter', function () { dentro = true; pedir2(); });
        tel.addEventListener('pointerleave', function () { dentro = chat.contains(document.activeElement); pedir2(); });
        chat.addEventListener('focusin', function () { dentro = true; pedir2(); });
        chat.addEventListener('focusout', function () { dentro = tel.matches(':hover'); pedir2(); });
        window.addEventListener('resize', pedir2);
      }
    }
  })();

  /* Formulario por pasos: empresa, servicios, plan y contacto. Sirve igual para el de la página y el de la ventana. */
  var CLAVES = ['notas', 'entrevistas', 'redes', 'deo', 'eventos', 'newsletters'];
  function montarPf(pf) {
    var pasos = $$('.pf__step', pf), segs = $$('.pf__seg li', pf), barra = $('.pf__bar i', pf), num = $('[data-pf-n]', pf);
    var err = $('.form__err', pf), sum = $('[data-pf-sum]', pf), i = 0, N = 4, saltaPlan = false;
    function valor(n) { return $$('[name="' + n + '"]:checked', pf).map(function (c) { return c.value; }); }
    function paso(k) { return pasos[k] ? pasos[k].getAttribute('data-step') : ''; }
    function aviso(t) { err.hidden = !t; err.textContent = t || ''; if (t) err.scrollIntoView({ behavior: 'auto', block: 'nearest' }); }
    function resumen() {
      sum.innerHTML = '';
      [['tipo', 0], ['servicios', 1], ['interes', 2]].forEach(function (p) {
        var v = valor(p[0]);
        if (!v.length) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = v.length > 2 ? v.length + ' servicios' : v.join(', ');
        b.setAttribute('aria-label', 'Cambiar: ' + v.join(', '));
        b.addEventListener('click', function () { ir(p[1], true); });
        sum.appendChild(b);
      });
      sum.hidden = !sum.children.length;
    }
    function ir(k, foco) {
      k = Math.max(0, Math.min(pasos.length - 1, k));
      var fin = k >= N;
      pf.classList.toggle('is-back', k < i);
      i = k;
      aviso('');
      pasos.forEach(function (p, j) { p.classList.toggle('is-on', j === k); });
      segs.forEach(function (s, j) { s.classList.toggle('is-on', j === k); s.classList.toggle('is-done', j < k && !fin); });
      pf.classList.toggle('is-ok', fin);
      barra.style.width = (fin ? 100 : (k + 1) * 100 / N) + '%';
      if (!fin) num.textContent = k + 1;
      if (k === N - 1) resumen();
      if (!foco) return;
      /* La ventana vuelve arriba; en la página, el formulario vuelve a la vista si se había quedado fuera */
      var caja = pf.closest('.pop__main'), tarjeta = pf.closest('.pop__card');
      if (caja) { caja.scrollTop = 0; if (tarjeta.scrollTop > pf.offsetTop) tarjeta.scrollTop = pf.offsetTop; }
      else { var r = pf.getBoundingClientRect(); if (r.top < 0) pf.scrollIntoView({ behavior: 'auto', block: 'start' }); }
      /* El foco pasa al paso nuevo; en táctil no se abre el teclado hasta que la persona toca un campo */
      var d = fin ? pasos[k] : $('input:checked', pasos[k]) || (paso(k) !== 'contacto' || window.matchMedia('(hover: hover)').matches ? $('input', pasos[k]) : null);
      if (d) d.focus({ preventScroll: true });
    }
    function completo() {
      var n = paso(i);
      if ((n === 'tipo' || n === 'interes') && !valor(n).length) { aviso('Elige una opción para continuar.'); return false; }
      if (n === 'servicios' && !valor(n).length) { aviso('Marca al menos una opción, aunque sea «Aún no lo sé».'); return false; }
      return true;
    }
    /* Si el plan ya venía elegido desde un botón de precios, ese paso se salta */
    function sig() { if (completo()) ir(i + (saltaPlan && paso(i + 1) === 'interes' ? 2 : 1), true); }
    function ant() { ir(i - (saltaPlan && paso(i - 1) === 'interes' ? 2 : 1), true); }

    pf.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-pf-next]')) { sig(); return; }
      if (t.closest('[data-pf-back]')) { ant(); return; }
      var s = t.closest('.pf__seg li');
      if (s && s.classList.contains('is-done')) { ir(segs.indexOf(s), true); return; }
      /* Opción única elegida con el ratón o con el dedo: pasa sola al paso siguiente (con teclado, «Continuar») */
      if (t.matches('input[type="radio"]') && (t.name === 'tipo' || t.name === 'interes') && e.detail > 0 && pasos[i].contains(t)) { aviso(''); if (t.name === 'interes') saltaPlan = false; setTimeout(sig, 280); }
    });
    pf.addEventListener('change', function (e) {
      var t = e.target;
      aviso('');
      if (t.name === 'interes') saltaPlan = false;
      if (t.name !== 'servicios' || !t.checked) return;
      /* «Aún no lo sé» quita el resto, y marcar un servicio quita «Aún no lo sé» */
      $$('[name="servicios"]', pf).forEach(function (c) { if (c !== t && (t.hasAttribute('data-solo') || c.hasAttribute('data-solo'))) c.checked = false; });
    });
    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (i < N - 1) { sig(); return; }
      var malo = null;
      $$('[required]', pf).forEach(function (c) {
        var ok = c.type === 'checkbox' ? c.checked : (c.value.trim() !== '' && c.checkValidity());
        c.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !malo) malo = c;
      });
      if (malo) {
        aviso(malo.name === 'privacidad' ? 'Marca la casilla de la política de privacidad para poder enviarlo.'
          : malo.name === 'email' ? 'Escribe un email válido para que podamos responderte.'
          : 'Indícanos tu nombre.');
        malo.focus();
        return;
      }
      var d = new FormData(pf);
      var cuerpo = 'Nombre: ' + d.get('nombre') + '\nTipo de empresa: ' + (d.get('tipo') || '-') + '\nServicios: ' + (d.getAll('servicios').join(', ') || '-') +
        '\nPlan: ' + (d.get('interes') || '-') + '\nEmail: ' + d.get('email') + '\nTeléfono: ' + (d.get('telefono') || '-') + (d.get('horario') ? '\nMejor momento para llamar: ' + d.get('horario') : '') + '\n\n' + (d.get('mensaje') || '');
      /* Maqueta sin servidor: se prepara el correo en el programa del visitante */
      location.href = 'mailto:hola@timoncomunicacion.com?subject=' + encodeURIComponent('Plan de comunicación · ' + (d.get('interes') || 'a medida')) + '&body=' + encodeURIComponent(cuerpo);
      ir(N, true);
    });
    /* Lo que ya se sabe por el botón pulsado: el plan (precios) o el servicio (páginas de servicio) */
    pf._pre = function (o) {
      if (o.tipo) $$('[name="tipo"]', pf).forEach(function (r) { r.checked = r.value === o.tipo; });
      if (o.plan) { $$('[name="interes"]', pf).forEach(function (r) { r.checked = r.value === o.plan; }); saltaPlan = valor('interes').length > 0; }
      if (o.servicio) {
        var s = o.servicio.toLowerCase();
        $$('[name="servicios"]', pf).forEach(function (c, k) { if (CLAVES[k] && s.indexOf(CLAVES[k]) > -1) c.checked = true; else if (c.hasAttribute('data-solo')) c.checked = false; });
      }
    };
  }
  $$('[data-pf]').forEach(montarPf);

  /* Botones «Pide tu plan», «Me interesa»…: abren la ventana del formulario. En la página de contacto, que ya lo
     tiene arriba, bajan hasta él. Sin JavaScript (o sin <dialog>) siguen yendo a contacto.html. */
  var pop = $('#pop'), popPf = pop ? $('[data-pf]', pop) : null, enContacto = $('.contact--page');
  function pedirPlan(o) {
    if (enContacto && form) {
      form._pre(o);
      form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      /* Red de seguridad si el desplazamiento suave no llega */
      setTimeout(function () { var r = form.getBoundingClientRect(); if (r.top > window.innerHeight * 0.6 || r.top < -200) form.scrollIntoView({ behavior: 'instant', block: 'start' }); }, 800);
      return true;
    }
    if (!popPf || !pop.showModal) return false;
    popPf._pre(o);
    if (doc.classList.contains('menu-open')) menu(false);
    megas.forEach(function (m) { m.classList.remove('is-open'); });
    if (!pop.open) pop.showModal();
    return true;
  }
  $$('a[data-al-form], a[data-plan], a[data-servicio], a.btn[href^="contacto.html"], a.mega__promo[href^="contacto.html"], a.btn[href^="/contacto/"], a.mega__promo[href^="/contacto/"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      if (pedirPlan({ plan: a.getAttribute('data-plan'), servicio: a.getAttribute('data-servicio') || a.getAttribute('data-servicio-auto'), tipo: a.getAttribute('data-tipo') })) e.preventDefault();
    });
  });
  if (pop) {
    /* Se cierra con la X, con Escape (lo trae <dialog>) y al pulsar fuera de la tarjeta */
    pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('[data-pop-x]')) pop.close(); });
  }

  /* Enlaces antiguos con el plan o el servicio en la dirección: contacto.html?plan=1-mes */
  if (form) {
    var q = new URLSearchParams(location.search), mapa = { '1-mes': 'Prueba 1 mes', '1-ano': 'Plan 1 año' };
    form._pre({ plan: mapa[q.get('plan')], servicio: (q.get('servicio') || '').replace(/-/g, ' ') });
  }
})();

/* Cómo trabajamos · «Rumbo» (bloque #metodo de la home).
   La ruta se traza a medida que el bloque sube por la pantalla: el timón avanza por la línea hasta la parada que
   toca y cada parada se enciende (.is-on) cuando llega. Solo lee el scroll, no lo toca. Sin este archivo, o con
   «reducir movimiento», queda la ruta completa, que es el estado por defecto del CSS. */
(function () {
  var ruta = document.querySelector('[data-met]');
  if (!ruta || !window.requestAnimationFrame || !window.matchMedia) return;
  var $$ = function (s) { return Array.prototype.slice.call(ruta.querySelectorAll(s)); };
  var paradas = $$('.met__p'), puntos = $$('.met__pt'), trazos = $$('.met__tz');
  var timon = ruta.querySelector('.met__timon'), rueda = timon && timon.querySelector('.met__casco');
  var carril = ruta.querySelector('.met__carril'), nave = carril && carril.querySelector('.met__nave');   /* ruta vertical (móvil): el barco visto desde arriba; lo lleva el propio scroll (position: sticky) */
  if (paradas.length < 2 || puntos.length !== paradas.length || trazos.length !== paradas.length - 1 || !rueda) return;

  var ENTRA = 0.86, LLEGA = 0.52;   /* ruta horizontal: arranca con la línea al 86 % del alto de la ventana y llega al final al 52 % */
  var FOCO = 0.62;                   /* ruta vertical: el timón se queda a esa altura de la ventana mientras pasan las paradas */
  var TAU = 150;                     /* ms: suavidad con la que el timón sigue al scroll */
  var VIAJE = 1000;                  /* ms: lo mínimo que tarda en recorrer la ruta entera (tope de velocidad) */
  var FRENO = 0.75;                  /* 0–1: cuánto frena al llegar a cada parada */
  var TOCA = 12;                     /* px: a esa distancia de una parada el timón ya la toca y la enciende */
  var rumbo = 1, mAntes = null;     /* hacia dónde mira el barco (1 = avanza) y dónde estaba en el fotograma anterior */

  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var viva = false, vert = false, pos = [], largo = 0, enc = [], fin = null;
  var x = 0, obj = 0;               /* hasta dónde está trazada la ruta y hasta dónde toca (px desde la primera parada) */
  var cerca = !('IntersectionObserver' in window), listo = false, sucio = true, pend = false, tAntes = 0;

  /* Dónde cae cada parada a lo largo de la ruta y si la ruta va en vertical */
  function medir() {
    var r0 = puntos[0].getBoundingClientRect(), r1 = puntos[1].getBoundingClientRect();
    vert = Math.abs(r1.left - r0.left) < Math.abs(r1.top - r0.top);
    pos = puntos.map(function (p) { var r = p.getBoundingClientRect(); return vert ? r.top - r0.top : r.left - r0.left; });
    largo = pos[pos.length - 1];
    if (vert) ruta.style.setProperty('--met-largo', largo.toFixed(1) + 'px');   /* alto del carril por el que baja el barco */
    sucio = false;
  }
  /* Si cambia la ruta (otra anchura, otra orientación), lo recorrido se conserva en proporción */
  function remedir() {
    var antes = largo || 1;
    medir();
    x *= largo / antes;
  }

  /* Tramo en el que cae un punto de la ruta y cuánto lleva recorrido de él (0–1) */
  function tramo(px) {
    var i = 0;
    while (i < pos.length - 2 && px > pos[i + 1]) i++;
    return i;
  }
  function parte(px, i) { return Math.max(0, Math.min(1, (px - pos[i]) / (pos[i + 1] - pos[i] || 1))); }

  /* Entre parada y parada el avance no es lineal: el timón sale despacio y frena al llegar */
  function suave(px) {
    if (vert) return px;   /* en vertical el avance es el del scroll, sin frenazos */
    var i = tramo(px), u = parte(px, i);
    return pos[i] + (pos[i + 1] - pos[i]) * (u + FRENO * (u * u * (3 - 2 * u) - u));
  }

  /* Hasta dónde toca llegar según por dónde va el bloque en la ventana. Se calcula en posiciones de scroll (dónde
     arranca y dónde acaba) para que, si la página no da para bajar tanto, la ruta se complete igualmente al llegar abajo */
  function objetivo() {
    if (!listo) return 0;
    if (vert && nave && nave.offsetHeight) {   /* la línea llega justo hasta donde el scroll tiene el barco */
      return Math.max(0, Math.min(largo, nave.getBoundingClientRect().top - carril.getBoundingClientRect().top));
    }
    var vh = window.innerHeight, sy = window.pageYOffset, r = puntos[0].getBoundingClientRect();
    var y = r.top + r.height / 2 + sy;
    var s0 = y - vh * (vert ? FOCO : ENTRA);
    var s1 = Math.min(vert ? s0 + largo : y - vh * LLEGA, Math.max(0, document.documentElement.scrollHeight - vh - 2));
    var p = s1 > s0 ? (sy - s0) / (s1 - s0) : (sy >= s1 ? 1 : 0);
    return suave(Math.max(0, Math.min(1, p)) * largo);
  }

  /* Acerca un valor a su objetivo: con suavidad y sin pasar de una velocidad */
  function hacia(v, a, dt, viaje) {
    var tope = largo * dt / viaje;
    v += Math.max(-tope, Math.min(tope, (a - v) * (1 - Math.exp(-dt / TAU))));
    return Math.abs(a - v) < 0.3 ? a : v;
  }

  function pintar() {
    var n = paradas.length, m = x - largo, i, on;
    for (i = 0; i < n; i++) {
      on = listo && x >= pos[i] - TOCA;   /* la primera también se enciende: en cuanto se ve el bloque */
      if (on !== enc[i]) { enc[i] = on; paradas[i].classList.toggle('is-on', on); }
      if (i < n - 1) trazos[i].style.transform = (vert ? 'scaleY(' : 'scaleX(') + parte(x, i).toFixed(4) + ')';
    }
    timon.style.transform = 'translate3d(' + (vert ? '0,' + m.toFixed(2) + 'px' : m.toFixed(2) + 'px,0') + ',0)';
    /* El barco mira hacia donde va: si retrocede (scroll hacia arriba), vira */
    i = mAntes === null ? 0 : m - mAntes; mAntes = m;
    if (Math.abs(i) > 0.4 && (i < 0 ? -1 : 1) !== rumbo) { rumbo = i < 0 ? -1 : 1; timon.classList.toggle('is-popa', rumbo < 0); ruta.classList.toggle('is-sube', rumbo < 0); }
    on = largo - x < 0.5;
    if (on !== fin) { fin = on; ruta.classList.toggle('is-fin', on); }
  }

  /* Un fotograma: la ruta se acerca a su objetivo. Al barco solo lo mueve el scroll: pasar el cursor por una parada no lo desplaza */
  function frame(t) {
    pend = false;
    if (!viva) return;
    var dt = tAntes ? Math.min(64, t - tAntes) : 16;
    if (sucio) remedir();
    obj = objetivo();
    x = cerca && !vert ? hacia(x, obj, dt, VIAJE) : obj;   /* fuera de pantalla no hay nada que animar */
    pintar();
    if (x !== obj) { tAntes = t; pedir(); } else tAntes = 0;
  }
  function pedir() { if (viva && !pend) { pend = true; requestAnimationFrame(frame); } }
  function alScroll() { if (cerca) pedir(); }
  function alCambiar() { sucio = true; pedir(); }

  function encender() {
    if (viva) return;
    viva = true; x = 0; enc = []; fin = null; tAntes = 0;
    ruta.classList.add('met--viva');
    medir(); pintar(); pedir();
  }
  function apagar() {
    if (!viva) return;
    viva = false;
    ruta.classList.remove('met--viva', 'is-fin');
    paradas.forEach(function (p) { p.classList.remove('is-on'); });
    trazos.forEach(function (tz) { tz.style.transform = ''; });
    timon.style.transform = ''; timon.classList.remove('is-popa'); ruta.classList.remove('is-sube'); rumbo = 1; mAntes = null;
  }
  function modo() { if (mq.matches) apagar(); else encender(); }

  /* Si el bloque entra con .rv, el viaje espera a que se vea (si esa entrada no está activa, ya se ve: arranca sin esperar) */
  function visto() {
    return !ruta.classList.contains('rv') || ruta.classList.contains('in') || getComputedStyle(ruta).opacity !== '0';
  }
  if (visto() || !window.MutationObserver) listo = true;
  else {
    var mo = new MutationObserver(function () {
      if (!visto()) return;
      mo.disconnect();
      setTimeout(function () { listo = true; pedir(); }, 250);
    });
    mo.observe(ruta, { attributes: true, attributeFilter: ['class'] });
  }

  window.addEventListener('scroll', alScroll, { passive: true });
  window.addEventListener('resize', alCambiar);
  window.addEventListener('load', alCambiar);
  if ('ResizeObserver' in window) new ResizeObserver(alCambiar).observe(ruta);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { cerca = es[es.length - 1].isIntersecting; pedir(); }, { rootMargin: '30% 0px' }).observe(ruta);
  }
  if (mq.addEventListener) mq.addEventListener('change', modo); else if (mq.addListener) mq.addListener(modo);
  modo();
})();

/* ¿Por qué elegirnos?: lista de razones + escenario (foto y panel de cristal).
   Desde 1000 px hay una razón activa: pasar el cursor por una fila, enfocarla o tocarla la activa y cambia la vista
   del escenario. Si nadie toca y el escenario está en pantalla, rota sola: la línea de progreso de la fila activa es
   el reloj (al terminar su animación pasa a la siguiente) y se detiene para siempre en cuanto alguien interviene.
   Por debajo de 1000 px no hay nada que activar: cada tarjeta hace su entrada cuando llega a la pantalla.
   Sin JavaScript todo queda a la vista. */
(function () {
  var pq = document.querySelector('.pq');
  if (!pq) return;
  var $$ = function (s) { return Array.prototype.slice.call(pq.querySelectorAll(s)); };
  var items = $$('.pq__item'), filas = $$('.pq__row'), btns = $$('.pq__btn'), vistas = $$('.pq__view'), piezas = $$('.pq__stage'), paneles = $$('.pq__panel');
  var n = items.length;
  if (!n || [filas, btns, vistas, piezas, paneles].some(function (l) { return l.length !== n; })) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ancho = window.matchMedia('(min-width: 1000px)');
  /* Por debajo de 720 px cada razón es un desplegable: se ve su título y, al tocarlo, su texto y su vista (.pq--m, .is-ab) */
  var chico = window.matchMedia('(max-width: 719px)'), abierto = 0;
  var SALIDA = 700;   /* ms que la vista anterior sigue entera debajo de la nueva (el fundido dura 600) */
  var vivo = false, tocado = false, visto = false, turno = 0, relojes = [];

  /* La vista k deja de mostrarse: al momento o, si hay fundido, cuando la nueva ya la ha tapado */
  function retirar(k, ya) {
    clearTimeout(relojes[k]);
    if (!vistas[k].classList.contains('is-on')) return;
    if (ya || reduce) vistas[k].classList.remove('is-on');
    else relojes[k] = setTimeout(function () { vistas[k].classList.remove('is-on'); }, SALIDA);
  }

  /* La fila i pasa a ser la activa; su vista solo hace la entrada si el escenario ya se ha visto */
  function activar(i) {
    turno = i;
    items.forEach(function (it, k) {
      var on = k === i;
      it.classList.toggle('is-on', on);
      if (on) btns[k].setAttribute('aria-current', 'true');
      else btns[k].removeAttribute('aria-current');
      if (!on) retirar(k);
      else { clearTimeout(relojes[k]); if (visto) vistas[k].classList.add('is-on'); }
    });
  }

  /* Móvil: se abre la razón i y se cierran las demás; tocar la abierta la cierra */
  function abrirM(i) {
    abierto = i;
    var m = chico.matches;
    items.forEach(function (it, k) {
      it.classList.toggle('is-ab', m && k === i);
      if (m) btns[k].setAttribute('aria-expanded', k === i ? 'true' : 'false');
      else btns[k].removeAttribute('aria-expanded');
    });
  }

  /* Alguien interviene: se acaba la rotación automática */
  function tocar(i) {
    if (!vivo) return;
    tocado = true;
    pq.classList.remove('pq--auto');
    if (i !== turno) activar(i);
  }

  /* Escritorio (lista interactiva) o flujo (todo abierto). Los títulos solo son botones mientras hay algo que activar.
     El cambio de modo se hace sin transiciones (.pq--mov vuelve dos fotogramas después) */
  function modo() {
    vivo = ancho.matches;
    pq.classList.remove('pq--mov');
    btns.forEach(function (b) {
      if (vivo) { b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); }
      else {
        b.removeAttribute('aria-current');
        if (chico.matches) { b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); }
        else { b.removeAttribute('role'); b.removeAttribute('tabindex'); }
      }
    });
    pq.classList.toggle('pq--m', chico.matches);
    abrirM(abierto);
    pq.classList.toggle('pq--en', vivo && vistas[0].classList.contains('is-en'));
    vistas.forEach(function (v, k) {
      if (vivo && k !== turno) retirar(k, true);
      else { clearTimeout(relojes[k]); if (v.classList.contains('is-en')) v.classList.add('is-on'); }
    });
    if (vivo) activar(turno);
    requestAnimationFrame(function () { requestAnimationFrame(function () { pq.classList.add('pq--mov'); }); });
  }

  /* El panel i entra o sale de la pantalla: al entrar, su vista hace la entrada (en escritorio, solo la de la fila
     activa) y la rotación puede correr */
  function ver(i, dentro) {
    vistas[i].classList.toggle('is-en', dentro);
    if (vivo && i === 0) pq.classList.toggle('pq--en', dentro);
    if (!dentro) return;
    visto = true;
    if (!vivo || i === turno) vistas[i].classList.add('is-on');
  }

  function tocarM(i) {
    abrirM(abierto === i ? -1 : i);
    /* Si al cerrarse la de arriba el título tocado se ha ido bajo la cabecera, se trae a la vista */
    if (abierto === i) setTimeout(function () {
      if (filas[i].getBoundingClientRect().top < 76) items[i].scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 0 : 560);
  }
  filas.forEach(function (f, i) {
    f.addEventListener('mouseenter', function () { tocar(i); });
    f.addEventListener('click', function () { if (chico.matches) tocarM(i); else tocar(i); });
    btns[i].addEventListener('focus', function () { tocar(i); });
    btns[i].addEventListener('keydown', function (e) {
      if ((!vivo && !chico.matches) || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      if (chico.matches) tocarM(i); else tocar(i);
    });
  });

  /* Con el cursor sobre el escenario la rotación espera (se está leyendo el panel) */
  piezas.forEach(function (p) {
    p.addEventListener('mouseenter', function () { pq.classList.add('pq--pausa'); });
    p.addEventListener('mouseleave', function () { pq.classList.remove('pq--pausa'); });
  });

  /* El reloj de la rotación es la animación de la línea de progreso */
  pq.addEventListener('animationend', function (e) {
    if (e.animationName === 'pq-prog' && vivo && !tocado) activar((turno + 1) % n);
  });

  pq.classList.add('pq--js');
  if (!reduce) pq.classList.add('pq--auto');
  modo();
  if (ancho.addEventListener) ancho.addEventListener('change', modo);
  if (chico.addEventListener) chico.addEventListener('change', modo);
  else if (chico.addListener) chico.addListener(modo);
  else if (ancho.addListener) ancho.addListener(modo);

  /* Se mira el panel (no el escenario entero): su entrada tiene que verse, no ocurrir bajo el borde de la pantalla */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { ver(paneles.indexOf(e.target), e.intersectionRatio >= 0.25); });
    /* Por debajo de 1000 px se adelanta media pantalla: al desplazar con el dedo el panel ya está puesto cuando asoma */
    }, { threshold: 0.25, rootMargin: ancho.matches ? '0px' : '0px 0px 50% 0px' });
    paneles.forEach(function (p) { io.observe(p); });
  } else {
    paneles.forEach(function (p, i) { ver(i, true); });
  }
})();

/* Pie: el vídeo solo se pide y corre a la vista; la onda de voz late sola y crece junto al cursor; el texto entra
   escalonado y los botones se dejan atraer. Con «reducir movimiento» queda todo quieto, con el póster y la onda dibujada. */
(function () {
  var foot = document.querySelector('.foot');
  if (!foot) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ahorro = navigator.connection && navigator.connection.saveData;
  var hayIO = 'IntersectionObserver' in window;
  function entre(v, a, b) { return v < a ? a : v > b ? b : v; }
  function visible(el, fn, margen) {
    if (!hayIO) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, { rootMargin: margen || '0px' }).observe(el);
  }
  if (reduce) return;

  var v = foot.querySelector('.foot__v');
  if (v && !ahorro && hayIO) {
    v.muted = true;
    visible(v, function (on) {
      if (!on) { v.pause(); return; }
      if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }, '200px');
  }

  var dentroTexto = foot.querySelector('.foot__in');
  if (dentroTexto && hayIO) {
    dentroTexto.classList.add('is-anim');
    visible(dentroTexto, function (on) { if (on) dentroTexto.classList.add('is-in'); }, '-12% 0px');
  }

  /* Onda: 144 barras en un solo trazo SVG. La amplitud se ajusta a lo que de verdad se ve del dibujo */
  var caja = foot.querySelector('.foot__onda'), svg = caja && caja.querySelector('svg'), tr = caja && caja.querySelector('.foot__barras'), gr = caja && caja.querySelector('linearGradient');
  var zona = foot.querySelector('.foot__hero') || foot;
  if (svg && tr) {
    var H = 220, mid = H / 2, k = 1, s = 1, N = 144, cx = 720, tcx = 720, e = .6, dentro = false, vis = false, raf = 0, fase = 0, ult = 0;
    var escala = function () {
      var r = svg.getBoundingClientRect();
      if (!r.width || !r.height) return;
      s = Math.max(r.width / 1440, r.height / H);
      k = entre(Math.min(mid, r.height / s / 2) / 110 * .95, .3, 2.4);
    };
    var forma = function (i, t) { return entre(.5 + .28 * Math.sin(i * .42 + t * 1.1) + .22 * Math.sin(i * .17 - t * .7 + 1.3) + .14 * Math.sin(i * .91 + t * 1.9 + .5), .06, 1); };
    var tick = function (t) {
      raf = 0;
      if (!vis) return;
      var dt = ult ? Math.min(50, t - ult) : 16; ult = t;
      fase += dt * .001;
      if (!dentro) tcx = 720 + 430 * Math.sin(fase * .21);
      e += ((dentro ? 1 : .3) - e) * .05;
      cx += (tcx - cx) * (dentro ? .14 : .03);
      var d = '', i, x, f, g, a;
      for (i = 0; i < N; i++) {
        x = 5 + i * 10; f = forma(i, fase); g = Math.exp(-Math.pow((x - cx) / 150, 2));
        a = (3 + f * (26 + 8 * e) + g * e * 62 * (.45 + .55 * f)) * k;
        d += 'M' + x + ' ' + (mid - a).toFixed(1) + 'V' + (mid + a).toFixed(1);
      }
      tr.setAttribute('d', d);
      if (gr) { gr.setAttribute('x1', (cx - 340).toFixed(0)); gr.setAttribute('x2', (cx + 340).toFixed(0)); }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('resize', escala);
    visible(caja, function (on) { vis = on; ult = 0; if (on) { escala(); if (!raf) raf = requestAnimationFrame(tick); } }, '60px');
    zona.addEventListener('pointermove', function (ev) {
      if (ev.pointerType && ev.pointerType !== 'mouse') return;
      var r = svg.getBoundingClientRect();
      tcx = 720 + (ev.clientX - r.left - r.width / 2) / s;
      dentro = true;
    });
    zona.addEventListener('pointerleave', function () { dentro = false; });
  }

  /* Botones que se dejan atraer: solo con ratón */
  var ims = fino ? Array.prototype.slice.call(foot.querySelectorAll('.foot__iman')).map(function (el) { return { el: el, x: 0, y: 0, tx: 0, ty: 0 }; }) : [];
  if (ims.length) {
    var rafI = 0;
    var mover = function () {
      rafI = 0;
      var vivo = false;
      ims.forEach(function (m) {
        m.x += (m.tx - m.x) * .16; m.y += (m.ty - m.y) * .16;
        if (Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > .05) vivo = true; else { m.x = m.tx; m.y = m.ty; }
        m.el.style.transform = (m.x || m.y) ? 'translate(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px)' : '';
      });
      if (vivo) rafI = requestAnimationFrame(mover);
    };
    var pide = function () { if (!rafI) rafI = requestAnimationFrame(mover); };
    /* Solo se deja atraer el botón más cercano al cursor, y como mucho la mitad del hueco entre botones (5 de 10 px):
       antes, con el cursor entre dos, se atraían los dos y se montaban uno sobre otro */
    var soltar = function () { ims.forEach(function (m) { m.tx = m.ty = 0; }); pide(); };
    zona.addEventListener('pointermove', function (ev) {
      var mejor = null, dMejor = 1e9;
      ims.forEach(function (m) {
        var r = m.el.getBoundingClientRect(), dx = ev.clientX - (r.left - m.x + r.width / 2), dy = ev.clientY - (r.top - m.y + r.height / 2);
        var fx = Math.max(0, Math.abs(dx) - r.width / 2), fy = Math.max(0, Math.abs(dy) - r.height / 2), d = fx + fy;
        m.tx = m.ty = 0;
        if (fx < 56 && fy < 56 && d < dMejor) { dMejor = d; mejor = { m: m, dx: dx, dy: dy }; }
      });
      if (mejor) { mejor.m.tx = entre(mejor.dx * .1, -5, 5); mejor.m.ty = entre(mejor.dy * .32, -10, 10); }
      pide();
    });
    zona.addEventListener('pointerleave', soltar);
    /* Al desplazar la página con la rueda o al salir de la ventana no hay pointerleave: se sueltan igualmente */
    window.addEventListener('scroll', soltar, { passive: true });
    window.addEventListener('blur', soltar);
    document.addEventListener('pointerleave', soltar);
  }
})();

/* Animaciones de la home: cifras que cuentan. El resto es CSS (bloque «Animaciones de la home»),
   que se activa con la clase .anima. Con movimiento reducido no se hace nada: la página queda como estaba. */
(function () {
  'use strict';
  var doc = document, raiz = doc.documentElement;
  if (!doc.querySelector('main > .hero')) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  raiz.classList.add('anima');

  /* Los titulares ya no se parten en palabras: entran enteros, como el resto de piezas (.rv) */

  /* Cifras: cuentan desde cero al entrar en pantalla. El número real está en el HTML; aquí solo se anima */
  var cifras = [].slice.call(doc.querySelectorAll('[data-cuenta]'));
  if (!cifras.length || !('IntersectionObserver' in window) || !window.requestAnimationFrame) return;
  function pinta(el, v) { el.textContent = (el.getAttribute('data-pre') || '') + v; }
  function cuenta(el) {
    var fin = parseInt(el.getAttribute('data-cuenta'), 10), dur = fin > 100 ? 1500 : 1200, t0 = 0;
    var espera = el.closest('.hero') && window.pageYOffset < 40 ? 700 : 0;
    /* Se reserva el ancho final para que lo de al lado no se mueva mientras cuenta */
    el.style.display = 'inline-block';
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    pinta(el, 0);
    setTimeout(function () {
      requestAnimationFrame(function paso(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        pinta(el, Math.round(fin * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(paso);
        else { el.style.minWidth = ''; el.style.display = ''; }
      });
    }, espera);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      cuenta(e.target);
    });
  }, { threshold: .6 });
  cifras.forEach(function (el) {
    if (!(parseInt(el.getAttribute('data-cuenta'), 10) > 0)) return;
    io.observe(el);
  });
})();

/* Portada: los sectores («Más de una década trabajando con») pasan en carrusel en móvil. Aquí solo se prepara el
   marcado (una envoltura que recorta y los sectores duplicados para que la vuelta no tenga costura); que se mueva,
   y solo por debajo de 760 px, lo decide la hoja de estilos. Las copias no se leen ni cuentan como contenido. */
(function () {
  var lista = document.querySelector('.hero .hbar__s');
  if (!lista || lista.parentNode.classList.contains('hbar__car')) return;
  var car = document.createElement('div');
  car.className = 'hbar__car';
  lista.parentNode.insertBefore(car, lista);
  car.appendChild(lista);
  Array.prototype.slice.call(lista.children).forEach(function (li) {
    var copia = li.cloneNode(true);
    copia.classList.add('is-copia');
    copia.setAttribute('aria-hidden', 'true');
    lista.appendChild(copia);
  });
})();

/* Plantillas (bloque .tpl): el botón «Copiar» lleva al portapapeles el texto de la plantilla que tiene debajo */
(function () {
  Array.prototype.slice.call(document.querySelectorAll('[data-copiar]')).forEach(function (b) {
    b.addEventListener('click', function () {
      var caja = b.closest('.tpl'), txt = caja && caja.querySelector('.tpl__txt');
      if (!txt) return;
      var fin = function () {
        var s = b.querySelector('span'), antes = s ? s.textContent : '';
        b.classList.add('is-ok');
        if (s) s.textContent = 'Copiado';
        setTimeout(function () { b.classList.remove('is-ok'); if (s) s.textContent = antes; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt.textContent).then(fin, function () {});
      else {
        var r = document.createRange(), sel = window.getSelection();
        r.selectNodeContents(txt); sel.removeAllRanges(); sel.addRange(r);
        try { document.execCommand('copy'); fin(); } catch (e) {}
        sel.removeAllRanges();
      }
    });
  });
})();
