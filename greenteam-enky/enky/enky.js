/* ===== CAPA "ESTILO ENKY" (prueba 2026-12-18, versión general) =====
   Cinco animaciones de Enky Web Studio, adaptadas sin tocar el HTML que llega del servidor:
   1. contador de carga (su preloader, pero sin tapar la página)
   2. texto partido: las líneas de los H2 suben desde una máscara (GSAP SplitText + ScrollTrigger)
   3. película por scroll: secuencia de cuadros en un canvas fijo que avanza con el scroll
   4. cursor propio con imán en los botones
   5. fotos que se revelan con máscara (clip-path) y un zoom que se asienta
   + scroll suave con Lenis.
   GSAP y Lenis se bajan recién con la página cargada y el navegador libre: no compiten con el
   H1 ni con la foto de portada. Nada corre con "menos movimiento". El H1 nunca se anima. */
(function () {
  "use strict";
  var BASE = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || "";
  // Selectores de la plantilla (armar-sitio-web) y del módulo premium (ed-*). Cambian por sitio solo si
  // la plantilla cambia: el resto del archivo es igual para todos.
  var CFG = {
    portada: ".hero, .ed-hero", // los H2 de la portada no se parten
    inicio: ".hero.home, .ed-hero.home", // la película va solo en el inicio
    ancla: ".clientes, .ed-cinta", // la película va después de esto (si no está, después de la portada)
    fotos: ".about .photo img, .zcard img, .mosaic img, .gal > button img, .ed-cam figure img, .ed-trab-g button img, .ed-mos button img, .ed-galg > button img, .ed-sobre figure img",
    fotoCursor: ".gal > button, .mosaic a, .mosaic button, .zcard, .ed-trab-g button, .ed-galg > button, .ed-mos button, .ed-cam",
    iman: ".btn, .ed-pill, .ed-hv-a",
  };
  var doc = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var movil = matchMedia("(max-width: 760px)").matches;
  var c = navigator.connection || {};
  var ahorro = !!c.saveData || /2g$/.test(c.effectiveType || "");

  // ---- 1. contador de carga (no depende de librerías) ----
  (function contador() {
    var el = document.createElement("div");
    el.className = "ek-carga";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = "<i></i><b>000</b>";
    var put = function () { (document.body || doc).appendChild(el); };
    document.body ? put() : addEventListener("DOMContentLoaded", put);
    var shown = 0, target = 0, done = false;
    function medir() {
      var imgs = Array.prototype.filter.call(document.images, function (i) {
        var r = i.getBoundingClientRect();
        return r.top < innerHeight && r.bottom > 0;
      });
      var ok = imgs.filter(function (i) { return i.complete; }).length;
      var base = imgs.length ? ok / imgs.length : 1;
      target = Math.max(target, Math.min(done ? 1 : 0.92, 0.15 + base * 0.8));
    }
    function tick() {
      medir();
      shown += (target - shown) * 0.18;
      if (done && target - shown < 0.004) shown = 1;
      var n = Math.round(shown * 100);
      el.style.setProperty("--p", shown.toFixed(3));
      el.lastChild.textContent = (n < 10 ? "00" : n < 100 ? "0" : "") + n;
      if (shown >= 1) { el.classList.add("fin"); setTimeout(function () { el.remove(); }, 1200); return; }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    var fin = function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { done = true; }); };
    document.readyState === "complete" ? fin() : addEventListener("load", fin);
  })();

  // ---- carga diferida de GSAP + ScrollTrigger + SplitText + Lenis ----
  function cargar(src) {
    return new Promise(function (ok, mal) {
      var s = document.createElement("script");
      s.src = BASE + src; s.async = false; s.onload = ok; s.onerror = mal;
      document.head.appendChild(s);
    });
  }
  function libre(fn) { ("requestIdleCallback" in window) ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300); }
  function arrancar() {
    Promise.all(["gsap.min.js", "ScrollTrigger.min.js", "SplitText.min.js", "lenis.min.js"].map(cargar))
      .then(iniciar)
      .catch(function () { /* sin librerías la página queda como siempre */ });
  }
  document.readyState === "complete" ? libre(arrancar) : addEventListener("load", function () { libre(arrancar); });

  var gsap, ST, lenis, ctx, splits = [];

  function iniciar() {
    gsap = window.gsap; ST = window.ScrollTrigger;
    gsap.registerPlugin(ST, window.SplitText);
    doc.classList.add("ek-anim");

    // ---- scroll suave (Lenis) ----
    lenis = new window.Lenis({
      lerp: 0.1,
      anchors: true,
      prevent: function (n) { return !!(n.closest && n.closest("#drawer, dialog, [role=dialog], .lb, [data-lenis-prevent]")); },
    });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);

    if (fino) cursor();
    pagina();

    // La web cambia de página sin recargar (router del sitio): al cambiar la URL se vuelve a
    // armar todo cuando el contenido nuevo ya está en #app.
    var ruta = location.pathname, t;
    function cambio() {
      if (location.pathname === ruta) return;
      ruta = location.pathname;
      var viejo = document.getElementById("app"), html0 = viejo && viejo.firstElementChild, n = 0;
      clearTimeout(t);
      (function esperar() {
        var app = document.getElementById("app");
        if ((app !== viejo || (app && app.firstElementChild !== html0)) || ++n > 40) { if (!location.hash) lenis.scrollTo(0, { immediate: true }); pagina(); return; }
        t = setTimeout(esperar, 50);
      })();
    }
    ["pushState", "replaceState"].forEach(function (k) {
      var orig = history[k];
      history[k] = function () { var r = orig.apply(this, arguments); setTimeout(cambio, 0); return r; };
    });
    addEventListener("popstate", function () { setTimeout(cambio, 0); });
  }

  function pagina() {
    if (ctx) ctx.revert();
    splits.forEach(function (s) { s.revert(); }); splits = [];
    var app = document.getElementById("app");
    if (!app) return;
    ctx = gsap.context(function () {
      textoPartido(app);
      fotosMascara(app);
      pelicula(app);
    }, app);
    ST.refresh();
  }

  function abajo(el) { return el.getBoundingClientRect().top > innerHeight * 0.92; }

  // ---- 2. texto partido ----
  function textoPartido(app) {
    app.querySelectorAll("h2").forEach(function (h) {
      if (h.closest(CFG.portada) || !abajo(h)) return;
      var s = window.SplitText.create(h, { type: "lines", mask: "lines", linesClass: "ek-linea", aria: "auto" });
      splits.push(s);
      gsap.from(s.lines, {
        yPercent: 110, duration: 1.05, ease: "expo.out", stagger: 0.09,
        scrollTrigger: { trigger: h, start: "top 88%", once: true },
      });
    });
  }

  // ---- 5. fotos que se revelan con máscara ----
  function fotosMascara(app) {
    app.querySelectorAll(CFG.fotos).forEach(function (img, i) {
      var caja = img.parentElement;
      if (!abajo(caja)) return;
      img.classList.add("ek-mask");
      gsap.fromTo(img,
        { clipPath: "inset(100% 0% 0% 0%)", scale: 1.18 },
        { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.3, ease: "expo.out", delay: (i % 4) * 0.06,
          scrollTrigger: { trigger: caja, start: "top 90%", once: true } });
    });
  }

  // ---- 3. película por scroll (solo en el inicio) ----
  var N = 72;
  function pelicula(app) {
    var inicio = app.querySelector(CFG.inicio);
    if (!inicio || ahorro) return;
    var ancla = app.querySelector(CFG.ancla) || inicio;
    if (!ancla || app.querySelector(".ek-film")) return;
    var sec = document.createElement("section");
    sec.className = "ek-film";
    sec.setAttribute("aria-hidden", "true");
    sec.innerHTML = '<div class="ek-film-s"><canvas></canvas><span class="ek-film-v"></span>' +
      '<p class="ek-film-n"><b>001</b>/' + String(N).padStart(3, "0") + '</p><span class="ek-film-b"><i></i></span></div>';
    ancla.after(sec);
    var cv = sec.querySelector("canvas"), g = cv.getContext("2d"), num = sec.querySelector("b"), barra = sec.querySelector(".ek-film-b i");
    var dir = BASE + (movil ? "cuadros-m/" : "cuadros-d/");
    var fr = new Array(N), cur = 0, pedido = false;
    function tam() {
      var d = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d);
      dibujar(cur);
    }
    function mejor(i) { // el cuadro más cercano que ya bajó
      for (var k = 0; k < N; k++) {
        if (fr[i - k] && fr[i - k].ok) return fr[i - k];
        if (fr[i + k] && fr[i + k].ok) return fr[i + k];
      }
      return null;
    }
    function dibujar(i) {
      var im = mejor(i);
      if (!im || !cv.width) return;
      var s = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight);
      var w = im.naturalWidth * s, h = im.naturalHeight * s;
      g.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    }
    function bajar() { // primero 1 de cada 8, después 1 de cada 2, después el resto
      if (pedido) return; pedido = true;
      [8, 4, 2, 1].forEach(function (paso) {
        for (var i = 0; i < N; i += paso) if (!fr[i]) {
          (function (i) {
            var im = new Image(); im.decoding = "async";
            im.onload = function () { im.ok = true; if (Math.abs(i - cur) < 4) dibujar(cur); };
            im.src = dir + String(i + 1).padStart(3, "0") + ".webp";
            fr[i] = im;
          })(i);
        }
      });
    }
    ST.create({ trigger: sec, start: "top bottom+=100%", once: true, onEnter: bajar });
    ST.create({
      trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.4,
      onUpdate: function (st) {
        var i = Math.min(N - 1, Math.round(st.progress * (N - 1)));
        barra.style.transform = "scaleX(" + st.progress.toFixed(3) + ")";
        if (i === cur) return;
        cur = i; dibujar(i);
        num.textContent = String(i + 1).padStart(3, "0");
      },
    });
    addEventListener("resize", tam);
    requestAnimationFrame(tam);
  }

  // ---- 4. cursor propio con imán ----
  function cursor() {
    doc.classList.add("ek-cursor");
    var p = document.createElement("div"), a = document.createElement("div");
    p.className = "ek-cur oculto"; a.className = "ek-aro oculto";
    p.setAttribute("aria-hidden", "true"); a.setAttribute("aria-hidden", "true");
    a.innerHTML = "<span>↗</span>";
    document.body.append(p, a);
    var px = gsap.quickTo(p, "x", { duration: 0.08 }), py = gsap.quickTo(p, "y", { duration: 0.08 });
    var ax = gsap.quickTo(a, "x", { duration: 0.45, ease: "power3" }), ay = gsap.quickTo(a, "y", { duration: 0.45, ease: "power3" });
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      p.classList.remove("oculto"); a.classList.remove("oculto");
      px(e.clientX); py(e.clientY); ax(e.clientX); ay(e.clientY);
      var t = e.target.closest ? e.target : null;
      var foto = t && t.closest(CFG.fotoCursor);
      var link = !foto && t && t.closest("a, button, summary, [role=button]");
      a.classList.toggle("foto", !!foto);
      a.classList.toggle("link", !!link);
    }, { passive: true });
    document.addEventListener("pointerleave", function () { p.classList.add("oculto"); a.classList.add("oculto"); });
    // imán: los botones principales se corren unos píxeles hacia el mouse
    document.addEventListener("pointermove", function (e) {
      var b = e.target.closest && e.target.closest(CFG.iman);
      document.querySelectorAll(".ek-iman").forEach(function (x) {
        if (x !== b) { x.classList.remove("ek-iman"); gsap.to(x, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1,0.4)" }); }
      });
      if (!b) return;
      b.classList.add("ek-iman");
      var r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: "power3" });
    }, { passive: true });
  }
})();
