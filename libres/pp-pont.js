/* Pixel Pause : pont entre le site et un jeu libre ouvert dans le cadre (iframe).
   À charger en tout premier dans la page du jeu. Si la page est ouverte seule, il ne fait rien.
   - la pause du site (bouton Pause, Échap, Start de la manette) gèle aussi le jeu : animations et sons ;
   - Échap dans le jeu met le site en pause, comme pour les autres jeux. */
(function () {
  'use strict';
  var P = null;
  try { if (window.parent !== window && window.parent.PP && window.parent.PP.isPaused) P = window.parent; } catch (e) { return; }
  if (!P) return;
  document.documentElement.classList.add('pp-dans-site');

  /* boucles d'animation : en pause, on garde les rappels de côté et on les relance à la reprise */
  var raf = window.requestAnimationFrame.bind(window), file = [];
  var paused = function () { try { return P.PP.isPaused(); } catch (e) { return false; } };
  window.requestAnimationFrame = function (cb) {
    if (paused()) { file.push(cb); return -1; }
    return raf(cb);
  };
  window.webkitRequestAnimationFrame = window.requestAnimationFrame;

  /* sons : on suit les AudioContext et les balises <audio> pour les couper pendant la pause */
  var ctxs = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (n) {
    var C = window[n];
    if (!C) return;
    var W = function () { var c = new (Function.prototype.bind.apply(C, [null].concat([].slice.call(arguments))))(); ctxs.push(c); return c; };
    W.prototype = C.prototype;
    window[n] = W;
  });
  var muets = [], etait = false;
  setInterval(function () {
    var p = paused();
    if (p && !etait) {
      ctxs.forEach(function (c) { if (c.state === 'running') c.suspend().catch(function () {}); });
      muets = [].slice.call(document.querySelectorAll('audio,video')).filter(function (a) { return !a.paused; });
      muets.forEach(function (a) { a.pause(); });
    } else if (!p && etait) {
      ctxs.forEach(function (c) { if (c.state === 'suspended') c.resume().catch(function () {}); });
      muets.forEach(function (a) { var r = a.play(); if (r && r.catch) r.catch(function () {}); });
      muets = [];
    }
    if (!p && file.length) { var q = file; file = []; q.forEach(function (cb) { raf(cb); }); }
    etait = p;
  }, 60);

  /* Échap : pause du site */
  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    try { P.document.dispatchEvent(new P.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })); } catch (x) {}
  }, true);
})();
