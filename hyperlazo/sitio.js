/* Hyper Lazo · interacciones de la página */
(function () {
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Barra de navegación sólida al bajar
  var nav = document.getElementById('nav');
  function alBajar() { nav.classList.toggle('solida', window.scrollY > 40); }
  alBajar();
  window.addEventListener('scroll', alBajar, { passive: true });

  // Aparición de bloques al entrar en pantalla
  var bloques = document.querySelectorAll('.revela');
  if ('IntersectionObserver' in window && !reducido) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    bloques.forEach(function (b) { obs.observe(b); });
  } else {
    bloques.forEach(function (b) { b.classList.add('visible'); });
  }

  // Parallax suave de la foto principal
  var foto = document.querySelector('[data-parallax]');
  if (foto && !reducido) {
    var pendiente = false;
    window.addEventListener('scroll', function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        foto.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
        pendiente = false;
      });
    }, { passive: true });
  }

  // Pestañas de funciones
  var pestanas = Array.prototype.slice.call(document.querySelectorAll('.pestanas [role="tab"]'));
  function activar(tab, enfocar) {
    pestanas.forEach(function (t) {
      var sel = t === tab;
      t.setAttribute('aria-selected', sel ? 'true' : 'false');
      t.tabIndex = sel ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !sel;
      panel.classList.toggle('activo', sel);
    });
    if (enfocar) tab.focus();
  }
  pestanas.forEach(function (t, i) {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', function () { activar(t); detenerRotacion(); });
    t.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % pestanas.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + pestanas.length) % pestanas.length;
      if (j !== null) { e.preventDefault(); activar(pestanas[j], true); detenerRotacion(); }
    });
  });

  // Rotación automática de pestañas mientras la sección se ve, hasta que la persona toque una
  var rotacion = null;
  function detenerRotacion() { if (rotacion) { clearInterval(rotacion); rotacion = null; } }
  var seccionFunciones = document.getElementById('funciones');
  if (seccionFunciones && !reducido && 'IntersectionObserver' in window) {
    var tocada = false;
    pestanas.forEach(function (t) { t.addEventListener('click', function () { tocada = true; }); });
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !tocada && !rotacion) {
          rotacion = setInterval(function () {
            var actual = pestanas.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
            activar(pestanas[(actual + 1) % pestanas.length]);
          }, 5200);
        } else if (!e.isIntersecting) { detenerRotacion(); }
      });
    }, { threshold: 0.35 }).observe(seccionFunciones);
  }

  // Alertas del teléfono que llegan una por una
  var lista = document.getElementById('alertas');
  if (lista) {
    var alertas = lista.querySelectorAll('.alerta');
    var mostrar = function () {
      alertas.forEach(function (a, k) { setTimeout(function () { a.classList.add('ver'); }, reducido ? 0 : 350 + k * 700); });
    };
    if ('IntersectionObserver' in window && !reducido) {
      var o2 = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { mostrar(); o2.disconnect(); }
      }, { threshold: 0.3 });
      o2.observe(lista);
    } else { mostrar(); }
  }
})();
