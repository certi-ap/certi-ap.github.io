// Las viñetas de la pantalla principal: la siguiente crece hasta llenar la pantalla.
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var hero = $('hero'), hueco = $('hueco'), fichas = $('fichas');
  var lam = [].slice.call(hero.querySelectorAll('.lamina')), txt = [].slice.call($('textos').children), n = lam.length;
  var menos = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var DURA = 9000, MUEVE = menos ? 0 : 950;
  var act = 0, moviendo = false, parado = menos, fuera = false, reloj = null, teclas = [];

  lam.forEach(function (l) {
    var r = document.createElement('div');
    r.className = 'rotulo'; r.textContent = l.dataset.n; r.setAttribute('aria-hidden', 'true');
    l.appendChild(r);
  });
  for (var k = 0; k < n - 1; k++) {
    var b = document.createElement('button');
    b.className = 'ficha'; b.type = 'button'; b.dataset.k = k;
    fichas.appendChild(b);
  }
  var botones = [].slice.call(fichas.children);

  function caja(e) {
    var a = e.getBoundingClientRect(), h = hero.getBoundingClientRect();
    return { x: a.left - h.left, y: a.top - h.top, w: a.width, h: a.height };
  }

  // La lámina activa llena la pantalla; las demás se recortan al tamaño de su viñeta.
  function coloca(i) {
    var l = lam[i], d = l.firstElementChild, r = l.lastElementChild, rel = (i - act + n) % n;
    var W = hero.clientWidth, H = hero.clientHeight, pie = innerWidth < 900 ? 46 : 56;
    if (rel === 0) {
      var s = caja(hueco), e = Math.min(s.w / 640, s.h / 440);
      l.style.clipPath = 'inset(0px 0px 0px 0px round 0px)';
      d.style.transform = 'translate(' + (s.x + (s.w - 640 * e) / 2) + 'px,' + (s.y + (s.h - 440 * e) / 2) + 'px) scale(' + e + ')';
    } else {
      var f = caja(botones[rel - 1]), z = l.dataset.z * f.w / 160, vy = (f.h - pie) / 2;
      l.style.clipPath = 'inset(' + f.y + 'px ' + (W - f.x - f.w) + 'px ' + (H - f.y - f.h) + 'px ' + f.x + 'px round 14px)';
      d.style.transform = 'translate(' + (f.x + f.w / 2 - l.dataset.x * z) + 'px,' + (f.y + vy - l.dataset.y * z) + 'px) scale(' + z + ')';
      r.style.width = f.w + 4 + 'px'; r.style.height = pie + 2 + 'px';
      r.style.transform = 'translate(' + (f.x - 2) + 'px,' + (f.y + f.h - pie) + 'px)';
      botones[rel - 1].setAttribute('aria-label', 'Ver: ' + l.dataset.n);
    }
  }

  function todas() {
    lam.forEach(function (l, i) {
      l.classList.add('quieta');
      l.classList.remove('abre', 'debajo', 'cierra');
      l.classList.toggle('debajo', i === act);
      coloca(i);
    });
    void hero.offsetWidth;
    lam.forEach(function (l) { l.classList.remove('quieta'); });
  }

  function ir(nuevo, atras) {
    if (moviendo || nuevo === act) return;
    moviendo = true;
    var viejo = act; act = nuevo;
    lam.forEach(function (l, i) {
      var antes = (i - viejo + n) % n, ahora = (i - act + n) % n;
      l.classList.remove('abre', 'debajo', 'cierra', 'activa');
      if (i === act) {
        l.classList.add(atras ? 'debajo' : 'abre', 'activa');
        if (atras) l.classList.add('quieta');
        coloca(i);
      } else if (i === viejo) {
        // Hacia delante se queda de fondo hasta que la nueva la tapa; hacia atrás, encoge a su viñeta
        if (atras) { l.classList.add('cierra'); coloca(i); } else l.classList.add('debajo');
      } else {
        if (!atras && ahora > antes) l.classList.add('quieta');
        coloca(i);
      }
    });
    txt.forEach(function (t, i) { t.classList.toggle('ve', i === act); });
    $('cuenta').textContent = (act + 1) + ' / ' + n;
    $('riel').style.transform = 'scaleX(' + (act + 1) / n + ')';
    if (act === 0) teclea();
    setTimeout(function () { moviendo = false; todas(); }, MUEVE + 40);
    arranca();
  }
  function sig() { ir((act + 1) % n, false); }
  function ant() { ir((act - 1 + n) % n, true); }

  // La primera lámina enseña cómo se escribe y la lista se queda en uno.
  function teclea() {
    teclas.forEach(clearTimeout); teclas = [];
    if (menos) return;
    var t = $('tecleo'), f = [].slice.call($('filas').children);
    t.textContent = '';
    f.forEach(function (x) { x.classList.remove('no', 'el'); });
    'panad'.split('').forEach(function (c, i) {
      teclas.push(setTimeout(function () {
        t.textContent += c;
        if (i === 1) f.forEach(function (x, j) { x.classList.toggle('no', j !== 1); x.classList.toggle('el', j === 1); });
      }, 1700 + i * 260));
    });
  }

  // Barra de tiempo: al llenarse, pasa a la siguiente.
  function arranca() {
    if (reloj) { reloj.onfinish = null; reloj.cancel(); reloj = null; }
    if (!$('barra').animate) return;
    reloj = $('barra').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DURA, fill: 'forwards' });
    reloj.onfinish = sig;
    revisa();
  }
  function revisa() {
    if (!reloj) return;
    if (parado || fuera || document.hidden) reloj.pause(); else reloj.play();
  }
  function pinta() {
    $('pausa').setAttribute('aria-label', parado ? 'Seguir pasando solo' : 'Parar el movimiento');
    $('dibpausa').setAttribute('d', parado ? 'M8.5 6l10 6-10 6z' : 'M9 6v12M15 6v12');
  }

  $('luego').onclick = sig;
  $('antes').onclick = ant;
  $('pausa').onclick = function () { parado = !parado; pinta(); revisa(); };
  fichas.onclick = function (e) {
    var b = e.target.closest('.ficha');
    if (b) ir((act + 1 + Number(b.dataset.k)) % n, false);
  };
  hero.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') sig(); else if (e.key === 'ArrowLeft') ant();
  });
  var x0 = null, y0 = 0;
  hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) { if (dx < 0) sig(); else ant(); }
  }, { passive: true });
  document.addEventListener('visibilitychange', revisa);
  if ('IntersectionObserver' in window)
    new IntersectionObserver(function (e) { fuera = e[0].intersectionRatio < .35; revisa(); }, { threshold: [0, .35, .6] }).observe(hero);
  var ajusta = function () { if (!moviendo) todas(); };
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(ajusta); ro.observe(hero); ro.observe(hueco); }
  else addEventListener('resize', ajusta);

  pinta(); todas(); teclea(); arranca();
})();
