/* Pixel Pause : échecs contre l'ordinateur, ou entre joueurs d'un salon.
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

  /* ---------- salon : le chef arbitre, les deux premiers jouent, les autres regardent, le gagnant reste ----------
     duel = { w: {id, n}, b: {id, n}, pgn, fin: texte ou '', gagnant: id ou null, v: {nom: victoires} } */
  var PONT = null, duel = null, file = [], moi = null, chef = false;
  try { if (window.parent !== window && window.parent.PP_libres && window.parent.PP_libres.salon) PONT = window.parent.PP_libres.salon; } catch (e) {}
  /* victoire comptée dans le classement du site (scores.js) */
  function victoire() { try { window.parent.PP.stat('chess', 'win'); } catch (e) {} }
  function gens() { var i = PONT && JSON.parse(PONT.info()); if (!i) { moi = null; return []; } moi = i.me; chef = i.host; return i.l; }
  function envoyer(m) { PONT.envoyer(JSON.stringify(m)); }
  function couleur() { return !duel ? 'w' : duel.w.id === moi ? 'w' : duel.b.id === moi ? 'b' : null; }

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
  var retourne = false;
  function construire() {
   plateau.innerHTML = '';
   for (var i = 0; i < 64; i++) {
      var r = retourne ? 1 + (i >> 3) : 8 - (i >> 3), c = retourne ? 7 - i % 8 : i % 8, sq = COLS[c] + r;
      var d = document.createElement('div');
      d.className = 'case ' + ((r + c) % 2 ? 'c' : 'f');
      d.dataset.sq = sq;
      if (i % 8 === 0) d.insertAdjacentHTML('beforeend', '<span class="coord l">' + r + '</span>');
      if (i >= 56) d.insertAdjacentHTML('beforeend', '<span class="coord n">' + COLS[c] + '</span>');
      plateau.appendChild(d);
      cases[sq] = d;
   }
  }
  construire();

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
    if (duel) { statutDuel(s); return; }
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
    var adv = couleur() === 'b' ? 'w' : 'b';
    ['q', 'r', 'b', 'n', 'p'].forEach(function (t) {
      for (var i = 0; i < Math.max(0, nb[adv][t]); i++) html += '<img src="img/pieces/' + adv + t.toUpperCase() + '.png" alt="">';
    });
    el('pris').innerHTML = html;
  }

  /* ---------- coups du joueur ---------- */
  function choisir(sq) {
    var co = couleur();
    if (pense || game.game_over() || game.turn() !== co || (duel && duel.fin)) return;
    var m = cibles.filter(function (x) { return x.to === sq; });
    if (sel && m.length) {
      if (m[0].flags.indexOf('p') >= 0) return promotion(sel, sq);
      return jouer({ from: sel, to: sq });
    }
    var p = game.get(sq);
    if (p && p.color === co) {
      sel = sq === sel ? null : sq;
      cibles = sel ? game.moves({ square: sel, verbose: true }) : [];
    } else {
      sel = null; cibles = [];
    }
    dessiner();
  }

  function jouer(coup) {
    if (duel) { jouerDuel(coup); return; }
    var m = game.move(coup);
    sel = null; cibles = [];
    if (!m) { dessiner(); return; }
    dernier = m;
    sauver();
    dessiner();
    if (game.in_checkmate()) victoire();
    if (!game.game_over()) {
      pense = true; statut();
      setTimeout(ordi, 280);
    }
  }

  function promotion(from, to) {
    var box = document.createElement('div');
    box.className = 'promo';
    box.innerHTML = '<div>' + ['q', 'r', 'b', 'n'].map(function (t) {
      return '<button type="button" data-t="' + t + '"><img src="img/pieces/' + couleur() + t.toUpperCase() + '.png" alt=""></button>';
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
    if (duel) { pense = false; return; }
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
  function sauver() { if (duel) return; try { localStorage.setItem('pp-echecs-partie', game.pgn()); } catch (e) {} }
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
    if (duel) { suivante(); return; }
    game.reset(); sel = null; cibles = []; dernier = null; pense = false;
    try { localStorage.removeItem('pp-echecs-partie'); } catch (e) {}
    dessiner();
  }
  function annuler() {
    if (duel) { abandonner(); return; }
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
    if (!curseur) curseur = sel || (retourne ? 'e7' : 'e2');
    if (retourne) { dx = -dx; dy = -dy; }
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

  /* ---------- parties entre joueurs du salon ---------- */
  function statutDuel(s) {
    var co = couleur(), t = game.turn(), cls = '', txt;
    if (duel.fin) { txt = duel.fin; cls = 'fin'; }
    else if (t === co) txt = game.in_check() ? 'Échec ! À toi de jouer' : 'À toi de jouer';
    else { txt = 'Au tour de ' + duel[t].n; cls = 'ordi'; }
    s.textContent = txt; s.className = 'statut ' + cls;
    el('qui').textContent = duel.w.n + ' contre ' + duel.b.n;
    el('niveaux').style.display = 'none';
    el('nouvelle').textContent = duel.fin ? 'Partie suivante' : co ? 'Partie en cours' : 'Tu regardes';
    el('nouvelle').disabled = !duel.fin;
    el('annuler').textContent = 'Abandonner';
    el('annuler').style.display = co && !duel.fin ? '' : 'none';
    var v = Object.keys(duel.v || {});
    document.querySelector('.aide').textContent = v.length ? 'Victoires : ' + v.map(function (n) { return n + ' ' + duel.v[n]; }).join(', ') : 'Le gagnant reste sur l\'échiquier, le suivant du salon prend la place du perdant.';
  }
  function contreOrdi() {
    duel = null; retourne = false; sel = null; cibles = []; pense = false; construire();
    el('qui').textContent = 'Toi contre l\'ordi'; el('niveaux').style.display = '';
    el('nouvelle').textContent = 'Nouvelle partie'; el('nouvelle').disabled = false;
    el('annuler').textContent = 'Annuler mon coup'; el('annuler').style.display = '';
    document.querySelector('.aide').textContent = AIDE;
    game.reset(); dernier = null; charger(); dessiner();
  }
  function montrer(d) {
    if (!chef && d.fin && d.gagnant === moi && duel && !duel.fin) victoire();
    var avant = game.history().length;
    duel = d;
    if (d.pgn) game.load_pgn(d.pgn); else game.reset();
    var h = game.history({ verbose: true }); dernier = h[h.length - 1] || null;
    if (h.length !== avant) { sel = null; cibles = []; var bx = document.querySelector('.promo'); if (bx) bx.remove(); }
    pense = false;
    var rt = couleur() === 'b';
    if (rt !== retourne) { retourne = rt; curseur = null; construire(); }
    dessiner();
  }
  function diffuser() { duel.pgn = game.pgn(); envoyer({ t: 'ch-s', d: duel }); montrer(duel); }
  function rang() { var l = gens(); file = file.filter(function (i) { return l.some(function (p) { return p.id === i; }); }); l.forEach(function (p) { if (file.indexOf(p.id) < 0) file.push(p.id); }); return l; }
  function lancer() {
    var l = rang(); if (l.length < 2) { envoyer({ t: 'ch-s', d: null }); contreOrdi(); return; }
    var j = file.slice(0, 2).map(function (i) { return l.filter(function (p) { return p.id === i; })[0]; });
    /* celui qui arrive prend les blancs */
    game.reset();
    duel = { w: { id: j[1].id, n: j[1].n }, b: { id: j[0].id, n: j[0].n }, fin: '', gagnant: null, v: duel && duel.v || {} };
    diffuser();
  }
  function terminer(gagnant, texte) {
    if (duel.fin) return;
    duel.fin = texte; duel.gagnant = gagnant ? gagnant.id : null;
    if (gagnant) { duel.v[gagnant.n] = (duel.v[gagnant.n] || 0) + 1; PONT.points(gagnant.n); if (gagnant.id === moi) victoire(); }
    var perdants = [duel.w.id, duel.b.id].filter(function (i) { return !gagnant || i !== gagnant.id; });
    file = file.filter(function (i) { return perdants.indexOf(i) < 0; }).concat(perdants);
    diffuser();
  }
  function coupDuel(id, coup) {
    if (!duel || duel.fin || duel[game.turn()].id !== id) return;
    if (!game.move(coup)) { diffuser(); return; }
    if (game.in_checkmate()) { var g = duel[game.turn() === 'w' ? 'b' : 'w']; terminer(g, 'Échec et mat : ' + g.n + ' gagne !'); }
    else if (game.game_over()) terminer(null, 'Match nul');
    else diffuser();
  }
  function jouerDuel(coup) {
    sel = null; cibles = [];
    if (chef) { coupDuel(moi, coup); return; }
    var m = game.move(coup); if (m) { dernier = m; envoyer({ t: 'ch-m', c: { from: coup.from, to: coup.to, promotion: coup.promotion } }); }
    dessiner();
  }
  function perd(id) { if (!duel || duel.fin) return; var g = duel.w.id === id ? duel.b : duel.b.id === id ? duel.w : null; if (g) terminer(g, (g === duel.w ? duel.b : duel.w).n + ' abandonne : ' + g.n + ' gagne !'); }
  function abandonner() { if (!couleur() || duel.fin) return; if (chef) perd(moi); else envoyer({ t: 'ch-ab' }); }
  function suivante() { if (!duel.fin) return; if (chef) lancer(); else envoyer({ t: 'ch-next' }); }
  var AIDE = document.querySelector('.aide').textContent;
  window.PPCH = function (json, de) {
    var m = JSON.parse(json);
    if (m.t === 'players') {
      var l = rang();
      if (!l.length) { if (duel) contreOrdi(); return; }
      if (!chef) return;
      if (l.length < 2) { if (duel) contreOrdi(); return; }
      if (!duel) { lancer(); return; }
      var parti = ['w', 'b'].filter(function (c) { return !l.some(function (p) { return p.id === duel[c].id; }); })[0];
      if (parti && !duel.fin) perd(duel[parti].id);
      return;
    }
    if (chef) {
      if (m.t === 'ch-hi') { rang(); if (duel) diffuser(); else lancer(); }
      if (m.t === 'ch-m') coupDuel(de, m.c);
      if (m.t === 'ch-ab') perd(de);
      if (m.t === 'ch-next' && duel && duel.fin) lancer();
    } else if (m.t === 'ch-s') { gens(); if (m.d) montrer(m.d); else contreOrdi(); }
  };

  niveaux();
  charger();
  if (rang().length > 1) { if (chef) lancer(); else envoyer({ t: 'ch-hi' }); }
  dessiner();
})();
