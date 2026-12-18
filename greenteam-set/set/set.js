/* ===== CAPA "SET DE FILMACIÓN" (prueba 2026-12-18) =====
   Las animaciones de producción audiovisual de la web de Renata, como capa aparte para la plantilla
   de armar-sitio-web. No usa librerías ni cambia el HTML que llega del servidor: todo lo que agrega es
   decorativo (aria-hidden, sin texto indexable).
   1. Arranque: la portada entra desde negro, como cuando se prende la cámara.
   2. Video de portada armado con fotos del cliente (cortes secos, empuje de cámara, flash, grano).
   3. Visor: marcas en las esquinas de la portada, punto REC y contador "FRAME 01/14" que sigue al video.
   4. Disparo: las fotos entran con un destello y pasan de desenfocadas a nítidas.
   5. Marcas de corte en las esquinas de las fotos al pasar el mouse.
   6. Zoom lento atado al scroll en las fotos grandes (CSS, donde el navegador lo soporta).
   7. Hoja de contactos: la tira de trabajos toma perforaciones y números de cuadro (CSS).
   8. Obturador (dos cortinas) al cambiar de página.
   Nada de esto corre con "menos movimiento". El H1 nunca se oculta. */
(function () {
  "use strict";
  var BASE = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, "")) || "";
  var CFG = {
    inicio: ".hero.home",
    fondo: ".hero-bg",
    cuadros: 14, // tomas del video
    dur: 16.28, // segundos del video de compu (el del celular dura 15,8)
    durM: 15.8,
    fotos: ".about .photo, .zcard, .gal > button, .tira-in > button",
    marcas: ".about .photo, .zcard, .gal > button, .srv-p, .tira-in > button",
  };
  var doc = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  doc.classList.add("set");
  var c = navigator.connection || {};
  var ahorro = !!c.saveData || /2g$/.test(c.effectiveType || "");
  var movil = matchMedia("(max-width: 760px)").matches;

  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // ---- 2 y 3. video y visor en la portada del inicio ----
  function portada(app) {
    var h = app.querySelector(CFG.inicio);
    if (!h || h.querySelector(".set-visor")) return;
    var v = document.createElement("div");
    v.className = "set-visor";
    v.setAttribute("aria-hidden", "true");
    v.innerHTML = "<i></i><i></i><i></i><i></i><span class=\"set-rec\">REC</span>" +
      "<span class=\"set-frame\">FRAME <b>01</b>/" + String(CFG.cuadros).padStart(2, "0") + "</span>";
    h.appendChild(v);
    // la portada pasa por debajo del encabezado: el visor arranca donde termina el menú
    var acomodar = function () {
      var hd = document.querySelector("header.top"), top = 0;
      if (hd) top = Math.max(0, hd.getBoundingClientRect().bottom + scrollY - (h.getBoundingClientRect().top + scrollY));
      v.style.top = top ? top + 14 + "px" : "";
    };
    acomodar();
    addEventListener("resize", acomodar);
    if (ahorro) return;
    var fondo = h.querySelector(CFG.fondo);
    var vid = document.createElement("video");
    vid.className = "set-video";
    vid.setAttribute("aria-hidden", "true");
    vid.muted = true; vid.loop = true; vid.playsInline = true;
    vid.setAttribute("muted", ""); vid.setAttribute("playsinline", ""); vid.preload = "none";
    var k = movil ? "m" : "d";
    vid.innerHTML = '<source src="' + BASE + "portada-" + k + '.webm" type="video/webm">' +
      '<source src="' + BASE + "portada-" + k + '.mp4" type="video/mp4">';
    vid.addEventListener("playing", function () { vid.classList.add("on"); h.classList.add("set-rodando"); });
    var dur = movil ? CFG.durM : CFG.dur, b = v.querySelector(".set-frame b");
    vid.addEventListener("timeupdate", function () {
      var i = Math.min(CFG.cuadros, Math.floor((vid.currentTime / dur) * CFG.cuadros) + 1);
      b.textContent = (i < 10 ? "0" : "") + i;
    });
    if (fondo) fondo.after(vid); else h.prepend(vid);
    // el video baja recién con la página cargada: no compite con el H1 ni con la foto de portada
    var go = function () { vid.load(); var p = vid.play(); if (p && p.catch) p.catch(function () {}); };
    document.readyState === "complete" ? setTimeout(go, 200) : addEventListener("load", function () { setTimeout(go, 200); });
  }

  // ---- 4. disparo ----
  var ob = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("set-disparo");
      ob.unobserve(e.target);
    });
  }, { threshold: 0.12 }) : null;
  function disparos(app) {
    if (!ob) return;
    $$(CFG.fotos, app).forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight * 0.9) { el.classList.add("set-espera"); ob.observe(el); }
    });
  }

  // ---- 5. marcas de corte ----
  function marcas(app) {
    $$(CFG.marcas, app).forEach(function (el) {
      if (el.querySelector(".set-m")) return;
      var m = document.createElement("span");
      m.className = "set-m"; m.setAttribute("aria-hidden", "true");
      el.classList.add("set-marcas"); el.appendChild(m);
    });
  }

  // ---- 8. obturador ----
  function obturador() {
    var o = document.getElementById("setObt");
    if (!o) {
      o = document.createElement("div");
      o.id = "setObt"; o.setAttribute("aria-hidden", "true"); o.innerHTML = "<i></i><i></i>";
      document.body.appendChild(o);
    }
    o.classList.remove("go"); void o.offsetWidth; o.classList.add("go");
  }

  function pagina() {
    var app = document.getElementById("app");
    if (!app) return;
    portada(app); disparos(app); marcas(app);
  }

  function arrancar() {
    pagina();
    // la web cambia de página sin recargar: al cambiar la URL, obturador y volver a armar
    var ruta = location.pathname;
    function cambio() {
      if (location.pathname === ruta) return;
      ruta = location.pathname;
      obturador();
      var viejo = document.getElementById("app"), h0 = viejo && viejo.firstElementChild, n = 0;
      (function esperar() {
        var app = document.getElementById("app");
        if (app !== viejo || (app && app.firstElementChild !== h0) || ++n > 40) { pagina(); return; }
        setTimeout(esperar, 50);
      })();
    }
    ["pushState", "replaceState"].forEach(function (k) {
      var orig = history[k];
      history[k] = function () { var r = orig.apply(this, arguments); setTimeout(cambio, 0); return r; };
    });
    addEventListener("popstate", function () { setTimeout(cambio, 0); });
  }
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", arrancar) : arrancar();
})();
