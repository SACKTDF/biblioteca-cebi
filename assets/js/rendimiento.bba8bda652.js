/* Biblioteca CEBI · Calidad 3D automática.
   Se carga después de three.js y antes de app.js. Mide los cuadros por segundo y ajusta, en este orden,
   el brillo (bloom), las sombras, la resolución y las luces, para que el 3D vaya fluido en un computador
   sencillo y luzca al máximo en uno potente. Si la persona elige la calidad a mano en Accesibilidad,
   se respeta su elección hasta que pulse «Restablecer». */
(function () {
  'use strict';
  if (!window.THREE || !THREE.WebGLRenderer) return;

  var MANUAL = 'cebi-fx-manual';
  // Peldaños, de más a menos exigente: nivel de la app (high/mid/low), escala de resolución y luces.
  var LADDER = [
    { q: 'high', s: 1 },
    { q: 'mid', s: 1 },
    { q: 'low', s: 1 },
    { q: 'low', s: 0.85 },
    { q: 'low', s: 0.7 },
    { q: 'low', s: 0.6, dim: true }
  ];
  var renderer = null, scene = null, scale = 1, step = -1, ceiling = 0, hidden = [];

  // Guardar el renderizador y la escena que crea app.js, sin cambiar su código.
  var Orig = THREE.WebGLRenderer;
  function Wrapped(params) {
    var r = new Orig(params);
    renderer = r;
    var setPR = r.setPixelRatio.bind(r);
    r.setPixelRatio = function (v) { setPR(Math.max(0.5, v * scale)); };
    var render = r.render.bind(r);
    r.render = function (s, c) { if (s && s.isScene) scene = s; return render(s, c); };
    return r;
  }
  Wrapped.prototype = Orig.prototype;
  THREE.WebGLRenderer = Wrapped;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  function manual() { return lsGet(MANUAL) === '1'; }
  function a11y() { try { return typeof A11Y !== 'undefined' ? A11Y : null; } catch (e) { return null; } }
  function active() {
    var b = document.body;
    return renderer && window.W3 && W3.setQuality && !document.hidden &&
      !b.classList.contains('no3d') && !b.classList.contains('a-simple');
  }

  // Primer peldaño según el equipo: tarjeta gráfica, núcleos y memoria.
  function firstStep() {
    var gpu = '';
    try {
      var gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    } catch (e) {}
    var cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 4;
    if (cores <= 4 || mem <= 4 || innerWidth < 900) return 2;
    if (/intel|uhd|hd graphics|iris|mali|adreno|powervr|videocore/i.test(gpu)) return 2;
    return 0;
  }

  function dimLights(on) {
    if (!scene) return;
    if (on && !hidden.length) {
      // Apaga las cuatro lámparas de pared; quedan la luz general, la central y los ojos de Draco.
      scene.traverse(function (o) { if (o.isPointLight && o.distance === 26 && o.visible) { o.visible = false; hidden.push(o); } });
    } else if (!on && hidden.length) {
      hidden.forEach(function (o) { o.visible = true; });
      hidden = [];
    }
  }

  function apply(i) {
    i = Math.max(0, Math.min(LADDER.length - 1, i));
    if (i === step) return;
    step = i;
    var p = LADDER[i];
    scale = p.s;
    dimLights(!!p.dim);
    var A = a11y();
    if (A) A.fx = p.q;
    W3.setQuality(p.q);
    document.querySelectorAll('#aFx button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.v === p.q);
    });
    document.documentElement.dataset.calidad3d = p.q + (p.s < 1 ? '-' + p.s : '');
  }

  // Si la persona elige la calidad a mano, se deja de ajustar; «Restablecer» vuelve a lo automático.
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    if (t.closest('#aFx [data-v]')) { lsSet(MANUAL, '1'); scale = 1; dimLights(false); step = -1; }
    if (t.closest('#aReset')) { lsSet(MANUAL, null); setTimeout(function () { if (active()) { step = -1; apply(firstStep()); } }, 0); }
  }, true);

  // Medición: mediana del tiempo entre cuadros en ventanas de 3 segundos.
  var frames = [], last = 0, waitUntil = 0, slow = 0, fast = 0, warned = false;
  function settle(ms) { frames = []; waitUntil = performance.now() + ms; }
  function tick(t) {
    requestAnimationFrame(tick);
    if (!active()) { last = 0; return; }
    if (manual()) { last = 0; return; }
    if (step < 0) { apply(firstStep()); settle(5000); }
    if (last) {
      var dt = t - last;
      if (dt > 250) settle(1500);
      else if (t > waitUntil) frames.push(dt);
    }
    last = t;
    if (frames.length && t - waitUntil > 3000) {
      var s = frames.slice().sort(function (a, b) { return a - b; });
      var med = s[s.length >> 1];
      frames = [];
      waitUntil = t;
      if (med > 26) { slow++; fast = 0; } else if (med < 18.5) { fast++; slow = 0; } else { slow = 0; fast = 0; }
      if (slow >= 1 && step < LADDER.length - 1) {
        ceiling = Math.max(ceiling, step + 1);   // no volver a subir a un peldaño que ya fue lento
        apply(step + 1); slow = 0; settle(2000);
      } else if (slow >= 2 && !warned) {
        warned = true;
        if (window.toast) toast('Este equipo va justo con el 3D. Si lo notas lento, prueba el modo rápido.');
      } else if (fast >= 3 && step > 0 && step - 1 >= ceiling) {
        apply(step - 1); fast = 0; settle(2000);
      }
    }
  }
  requestAnimationFrame(tick);
})();
