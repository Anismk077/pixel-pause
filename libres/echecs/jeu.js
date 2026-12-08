/* Pixel Pause : échecs contre l'ordinateur.
   Plateau à toucher (une pièce, puis sa case), utilisable à la souris, au doigt et à la manette.
   L'ordinateur utilise l'IA de « simple-chess-ai » (ia.js). */
(function () {
  'use strict';
  var game = new Chess();
  var el = function (id) { return document.getElementById(id); };
  var plateau = el('plateau');
  var cases = {};
  var sel = null, cibles = [], dernier = null, pense = false, curseur = null;
  var COLS = 'abcdefgh';
  var NIV = { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' };
  var niveau = +(localStorage.getItem('pp-echecs-niveau') || 2);
  if (!NIV[niveau]) niveau = 2;
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };

  function img(p) { return 'img/pieces/' + p.color + p.type.toUpperCase() + '.png'; }

  /* ---------- taille du plateau ---------- */
  function taille() {
    var w = window.innerWidth - 28, h = window.innerHeight - 28;
    var t = w >= h ? Math.min(h - 10, w - 300) : Math.min(w - 10, h - 230);
    t = Math.max(240, Math.floor(t / 8) * 8);
    document.documentElement.style.setProperty('--t', t + 'px');
  }
  window.addEventListener('resize', taille);
  taille();

  /* ---------- construction ---------- */
  for (var r = 8; r >= 1; r--) {
    for (var c = 0; c < 8; c++) {
      var sq = COLS[c] + r;
      var d = document.createElement('div');
      d.className = 'case ' + ((r + c) % 2 ? 'c' : 'f');
      d.dataset.sq = sq;
      if (c === 0) d.insertAdjacentHTML('beforeend', '<span class="coord l">' + r + '</span>');
      if (r === 1) d.insertAdjacentHTML('beforeend', '<span class="coord n">' + COLS[c] + '</span>');
      plateau.appendChild(d);
      cases[sq] = d;
    }
  }

  function dessiner() {
    Object.keys(cases).forEach(function (sq) {
      var d = cases[sq], p = game.get(sq), im = d.querySelector('img');
      if (p) {
        if (!im) { im = document.createElement('img'); im.alt = ''; d.appendChild(im); }
        var src = img(p);
        if (im.getAttribute('src') !== src) im.setAttribute('src', src);
      } else if (im) { im.remove(); }
      d.classList.toggle('sel', sq === sel);
      d.classList.toggle('cible', cibles.some(function (m) { return m.to === sq; }));
      d.classList.toggle('prise', cibles.some(function (m) { return m.to === sq && (m.captured || m.flags.indexOf('e') >= 0); }));
      d.classList.toggle('der', !!dernier && (sq === dernier.from || sq === dernier.to));
      d.classList.toggle('echec', game.in_check() && p && p.type === 'k' && p.color === game.turn());
      d.classList.toggle('curseur', sq === curseur);
    });
    statut();
    historique();
    pris();
  }

  function statut() {
    var s = el('statut'), txt, cls = '';
    if (game.in_checkmate()) { txt = game.turn() === 'w' ? 'Échec et mat : l\'ordi gagne' : 'Échec et mat : tu gagnes !'; cls = 'fin'; }
    else if (game.in_stalemate()) { txt = 'Pat : match nul'; cls = 'fin'; }
    else if (game.in_threefold_repetition()) { txt = 'Répétition : match nul'; cls = 'fin'; }
    else if (game.insufficient_material()) { txt = 'Plus assez de pièces : nul'; cls = 'fin'; }
    else if (game.in_draw()) { txt = 'Match nul'; cls = 'fin'; }
    else if (pense) { txt = 'L\'ordi réfléchit…'; cls = 'ordi'; }
    else txt = game.in_check() ? 'Échec ! À toi de jouer' : 'À toi de jouer';
    s.textContent = txt;
    s.className = 'statut ' + cls;
  }

  function historique() {
    var h = game.history(), out = '';
    for (var i = 0; i < h.length; i += 2) out += '<b>' + (i / 2 + 1) + '.</b> ' + h[i] + ' ' + (h[i + 1] || '') + '<br>';
    var c = el('coups');
    c.innerHTML = out || 'Les coups s\'afficheront ici.';
    c.scrollTop = c.scrollHeight;
  }

  function pris() {
    var nb = { w: { p: 8, n: 2, b: 2, r: 2, q: 1 }, b: { p: 8, n: 2, b: 2, r: 2, q: 1 } };
    game.board().forEach(function (row) { row.forEach(function (p) { if (p && nb[p.color][p.type] !== undefined) nb[p.color][p.type]--; }); });
    var html = '';
    ['q', 'r', 'b', 'n', 'p'].forEach(function (t) {
      for (var i = 0; i < Math.max(0, nb.b[t]); i++) html += '<img src="img/pieces/b' + t.toUpperCase() + '.png" alt="">';
    });
    el('pris').innerHTML = html;
  }

  /* ---------- coups du joueur ---------- */
  function choisir(sq) {
    if (pense || game.game_over() || game.turn() !== 'w') return;
    var m = cibles.filter(function (x) { return x.to === sq; });
    if (sel && m.length) {
      if (m[0].flags.indexOf('p') >= 0) return promotion(sel, sq);
      return jouer({ from: sel, to: sq });
    }
    var p = game.get(sq);
    if (p && p.color === 'w') {
      sel = sq === sel ? null : sq;
      cibles = sel ? game.moves({ square: sel, verbose: true }) : [];
    } else {
      sel = null; cibles = [];
    }
    dessiner();
  }

  function jouer(coup) {
    var m = game.move(coup);
    sel = null; cibles = [];
    if (!m) { dessiner(); return; }
    dernier = m;
    sauver();
    dessiner();
    if (!game.game_over()) {
      pense = true; statut();
      setTimeout(ordi, 280);
    }
  }

  function promotion(from, to) {
    var box = document.createElement('div');
    box.className = 'promo';
    box.innerHTML = '<div>' + ['q', 'r', 'b', 'n'].map(function (t) {
      return '<button type="button" data-t="' + t + '"><img src="img/pieces/w' + t.toUpperCase() + '.png" alt=""></button>';
    }).join('') + '</div>';
    document.querySelector('.plateau-cadre').appendChild(box);
    box.querySelector('button').focus();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) { box.remove(); sel = null; cibles = []; dessiner(); return; }
      box.remove();
      jouer({ from: from, to: to, promotion: b.dataset.t });
    });
  }

  /* ---------- coup de l'ordinateur ---------- */
  function ordi() {
    if (game.game_over()) { pense = false; dessiner(); return; }
    var mv;
    if (niveau === 1 && Math.random() < 0.25) {
      var all = game.ugly_moves();
      mv = all[Math.floor(Math.random() * all.length)];
    } else {
      mv = minimaxRoot(niveau, game, true);
    }
    var san = game.ugly_move(mv);
    var h = game.history({ verbose: true });
    dernier = h[h.length - 1] || null;
    pense = false;
    sauver();
    dessiner();
  }

  /* ---------- sauvegarde de la partie en cours ---------- */
  function sauver() { try { localStorage.setItem('pp-echecs-partie', game.pgn()); } catch (e) {} }
  function charger() {
    try {
      var pgn = localStorage.getItem('pp-echecs-partie');
      if (pgn && game.load_pgn(pgn)) {
        var h = game.history({ verbose: true }); dernier = h[h.length - 1] || null;
        if (game.turn() === 'b' && !game.game_over()) { pense = true; setTimeout(ordi, 400); }
      }
    } catch (e) { game.reset(); }
  }

  function nouvelle() {
    game.reset(); sel = null; cibles = []; dernier = null; pense = false;
    try { localStorage.removeItem('pp-echecs-partie'); } catch (e) {}
    dessiner();
  }
  function annuler() {
    if (pense) return;
    game.undo();
    if (game.turn() === 'b') game.undo();
    var h = game.history({ verbose: true }); dernier = h[h.length - 1] || null;
    sel = null; cibles = []; sauver(); dessiner();
  }

  function niveaux() {
    document.querySelectorAll('#niveaux button').forEach(function (b) { b.classList.toggle('on', +b.dataset.n === niveau); });
  }
  el('niveaux').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    niveau = +b.dataset.n;
    try { localStorage.setItem('pp-echecs-niveau', niveau); } catch (x) {}
    niveaux();
  });
  plateau.addEventListener('click', function (e) {
    var d = e.target.closest('.case'); if (!d) return;
    curseur = null;
    choisir(d.dataset.sq);
  });
  el('nouvelle').addEventListener('click', nouvelle);
  el('annuler').addEventListener('click', annuler);

  /* ---------- clavier et manette : un cadre rouge se promène sur le plateau ---------- */
  function bouger(dx, dy) {
    if (!curseur) curseur = sel || 'e2';
    var c = COLS.indexOf(curseur[0]) + dx, r = +curseur[1] + dy;
    c = Math.max(0, Math.min(7, c)); r = Math.max(1, Math.min(8, r));
    curseur = COLS[c] + r;
    dessiner();
  }
  function valider() {
    var pr = document.querySelector('.promo button:focus');
    if (pr) { pr.click(); return; }
    if (curseur) choisir(curseur); else bouger(0, 0);
  }
  function retour() {
    var box = document.querySelector('.promo');
    if (box) { box.remove(); sel = null; cibles = []; dessiner(); return; }
    sel = null; cibles = []; dessiner();
  }
  document.addEventListener('keydown', function (e) {
    if (document.querySelector('.promo')) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var bs = [].slice.call(document.querySelectorAll('.promo button')), i = bs.indexOf(document.activeElement);
        bs[(i + (e.key === 'ArrowRight' ? 1 : 3)) % 4].focus(); e.preventDefault();
      }
      if (e.key === 'Escape') retour();
      return;
    }
    var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (k) { e.preventDefault(); bouger(k[0], k[1]); return; }
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target && /BUTTON/.test(e.target.tagName) && !curseur) return;
      e.preventDefault(); valider();
    }
    if (e.key === 'Escape') retour();
  });
  var prev = {}, rep = 0;
  (function manette() {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [], p = null;
    for (var i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected) { p = pads[i]; break; }
    if (p) {
      var b = function (i) { return !!(p.buttons[i] && p.buttons[i].pressed); };
      var x = p.axes[0] || 0, y = p.axes[1] || 0, now = Date.now();
      var g = { l: b(14) || x < -0.5, r: b(15) || x > 0.5, u: b(12) || y < -0.5, d: b(13) || y > 0.5, a: b(0), bb: b(1), y: b(3), x: b(2) };
      ['l', 'r', 'u', 'd'].forEach(function (k) {
        if (g[k] && (!prev[k] || now > rep)) {
          if (document.querySelector('.promo')) {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: k === 'l' || k === 'u' ? 'ArrowLeft' : 'ArrowRight' }));
          } else bouger(k === 'l' ? -1 : k === 'r' ? 1 : 0, k === 'u' ? 1 : k === 'd' ? -1 : 0);
          rep = now + (prev[k] ? 140 : 360);
        }
      });
      if (g.a && !prev.a) valider();
      if (g.bb && !prev.bb) retour();
      if (g.y && !prev.y) annuler();
      if (g.x && !prev.x) nouvelle();
      prev = g;
    }
    requestAnimationFrame(manette);
  })();

  niveaux();
  charger();
  dessiner();
})();
