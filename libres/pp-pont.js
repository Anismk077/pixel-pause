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
  /* même langue que le site */
  try { if (P.PP_LANGUE) P.PP_LANGUE.brancher(window); } catch (e) { console.warn(e); }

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

  /* événements pause / reprise pour les jeux qui ont leur propre chrono */
  var avant = false;
  setInterval(function () { var p = paused(); if (p !== avant) { avant = p; try { window.dispatchEvent(new CustomEvent(p ? 'ppb-pause' : 'ppb-resume')); } catch (e) {} } }, 80);

  /* ton perso (couleurs) et envoi au site : score en direct, records, zgegcoins */
  var id = (P.document.querySelector('.view.libre.on') || {}).id;
  id = id ? id.slice(2) : '';
  var DEF = { top: '#e2361b', top2: '#17120e', bot: '#2a3a5a', skin: '#e4b48e', hair: '#2b1b12', acc: '#d4a32a', shoe: '#f1ece2' };
  function call(n, a) { try { var L = P.PP_libres; if (L && L[n]) return L[n].apply(null, [id].concat(a)); } catch (e) { console.warn(e); } }
  window.PPB = {
    on: true, id: id, paused: paused,
    skin: function () {
      var o = {}; for (var k in DEF) o[k] = DEF[k];
      try { var q = P.PP.perso.get(); if (q) { o.top = q.topCol || o.top; o.top2 = q.topCol2 || o.top2; o.bot = q.botCol || o.bot; o.skin = q.skin || o.skin; o.hair = q.hairCol || o.hair; o.acc = q.accCol || o.acc; o.shoe = q.shoeCol || o.shoe; } } catch (e) {}
      return o;
    },
    score: function (h) { call('score', [h]); },
    record: function (o) { call('record', [o || {}]); },
    end: function (o) { call('end', [o || {}]); },
    coins: function (n, why) { call('coins', [n, why]); }
  };

  /* Échap : pause du site */
  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    try { P.document.dispatchEvent(new P.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })); } catch (x) {}
  }, true);
})();
