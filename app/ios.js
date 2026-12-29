// =====================================================================
// iPHONE / iPAD (29 déc. 2026) — pour que le site marche sur iPhone
// exactement comme sur Android. Chargé en premier dans app/index.html.
//  1. Repère l'iPhone et l'ouverture depuis l'icône de l'écran d'accueil.
//  2. Plein écran : l'iPhone n'a pas le plein écran des pages ; on agrandit
//     la vidéo sur tout l'écran à la place (même bouton, même redessin).
//  3. Voix : l'iPhone ne parle et ne joue un son qu'après un premier toucher.
//     Au premier toucher, on « débloque » la voix et le son pour la suite.
// Sur Android et sur ordinateur, ce fichier ne change rien.
// =====================================================================
(function () {
  "use strict";
  var nav = window.navigator || {};
  var IOS = /iPhone|iPad|iPod/.test(nav.userAgent || "") || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
  var APPLI = nav.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  window.SUR_IOS = IOS;
  window.IOS_APPLI = IOS && APPLI;           // ouvert depuis l'icône de l'écran d'accueil
  var html = document.documentElement;
  if (IOS) html.classList.add("ios");
  if (IOS && APPLI) html.classList.add("ios-appli");

  // ---------------- 2. plein écran ----------------
  var P = Element.prototype, D = Document.prototype;
  var natif = !!(P.requestFullscreen || P.webkitRequestFullscreen);
  if (!natif) html.classList.add("sans-plein-ecran");
  var annonce = function () {
    try { if (typeof document.onfullscreenchange === "function") document.onfullscreenchange(new Event("fullscreenchange")); } catch (e) {}
    try { document.dispatchEvent(new Event("fullscreenchange")); } catch (e) {}
  };
  if (!P.requestFullscreen) {
    if (P.webkitRequestFullscreen) {
      // iPad et vieux Safari : nom avec « webkit »
      P.requestFullscreen = function () { try { this.webkitRequestFullscreen(); return Promise.resolve(); } catch (e) { return Promise.reject(e); } };
      if (!D.exitFullscreen && D.webkitExitFullscreen) D.exitFullscreen = function () { try { this.webkitExitFullscreen(); return Promise.resolve(); } catch (e) { return Promise.reject(e); } };
      if (!("fullscreenElement" in document)) Object.defineProperty(D, "fullscreenElement", { configurable: true, get: function () { return this.webkitFullscreenElement || null; } });
      document.addEventListener("webkitfullscreenchange", annonce);
    } else {
      // iPhone : la vidéo prend tout l'écran (comme le plein écran)
      var actuel = null;
      P.requestFullscreen = function () {
        if (actuel && actuel !== this) actuel.classList.remove("pe-ios");
        actuel = this; this.classList.add("pe-ios"); html.classList.add("pe-ios-ouvert");
        setTimeout(annonce, 30); return Promise.resolve();
      };
      D.exitFullscreen = function () {
        if (actuel) actuel.classList.remove("pe-ios");
        actuel = null; html.classList.remove("pe-ios-ouvert");
        setTimeout(annonce, 30); return Promise.resolve();
      };
      Object.defineProperty(D, "fullscreenElement", { configurable: true, get: function () { return actuel && actuel.isConnected ? actuel : null; } });
      // une vidéo fermée ne laisse pas l'écran bloqué
      var verifier = function () { if (actuel && !actuel.isConnected) { actuel = null; html.classList.remove("pe-ios-ouvert"); } };
      document.addEventListener("click", function () { setTimeout(verifier, 0); setTimeout(verifier, 400); }, true);
    }
  }

  // ---------------- 3. voix et son débloqués au premier toucher ----------------
  if (!IOS) return;
  // un petit son vide (WAV, 0,05 s) pour débloquer le lecteur de son
  var silence = (function () {
    var n = 1100, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    var ecrire = function (o, s) { for (var i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
    ecrire(0, "RIFF"); v.setUint32(4, 36 + n, true); ecrire(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 22050, true); v.setUint32(28, 22050, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); ecrire(36, "data"); v.setUint32(40, n, true);
    for (var i = 44; i < b.length; i++) b[i] = 128;
    var s = ""; for (var j = 0; j < b.length; j++) s += String.fromCharCode(b[j]);
    return "data:audio/wav;base64," + btoa(s);
  })();
  var fait = false;
  var debloquer = function () {
    if (fait) return; fait = true;
    try {
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        var u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "fr-FR";
        window.speechSynthesis.speak(u);
        try { window.speechSynthesis.getVoices(); } catch (e) {}
      }
    } catch (e) {}
    try {
      // ce lecteur de son, débloqué ici, sert ensuite aux voix enregistrées (bambara…)
      var a = new Audio(); a.src = silence; a.volume = 0;
      var p = a.play(); if (p && p.then) p.then(function () { a.pause(); a.volume = 1; }, function () { a.volume = 1; });
      window.AUDIO_DEBLOQUE = a;
    } catch (e) {}
    ["touchend", "click", "keydown"].forEach(function (t) { document.removeEventListener(t, debloquer, true); });
  };
  ["touchend", "click", "keydown"].forEach(function (t) { document.addEventListener(t, debloquer, true); });
})();
