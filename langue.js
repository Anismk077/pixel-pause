/* Pixel Pause — langue du site : choix de la langue au premier passage, et moteur de traduction (français → anglais et autres).
   Chargé avant tout le reste, pour que la page s'affiche directement dans la bonne langue. core.js n'existe pas encore ici :
   settings.js relie ensuite PP.lang et PP.t à window.PP_LANGUE.
   Règle : 1) le choix fait dans les Paramètres (pp-lang) passe toujours en premier ; 2) sinon français si le navigateur
   connaît le français, anglais pour tous les autres. Les robots des moteurs de recherche gardent le français (référencement).
   Les phrases : EN ci-dessous (le site), i18n-jeux.js (les jeux), langs.js (les autres langues). */
(function(){
  'use strict';
  var LANG=window.PP_LANG||'fr';
  var EN={
    "Ton nom ici :":"Your name here:",
    "Fais un score et tu es premier.":"Set a score and you are first.",
    "Tu n'as pas encore de record ici.":"You have no record here yet.",
    "Changer":"Change",
    "pour apparaître ici.":"to appear here.",
    /* accueil, barre du haut, classement et amis (31/12/2026) */
    "À quoi on joue ?":"What shall we play?",
    "Créer un salon":"Create a room",
    "Au hasard":"Random",
    "Accueil":"Home",
    "Tous les jeux":"All games",
    "Action":"Action",
    "Course":"Racing",
    "Sport":"Sports",
    "Aventure":"Adventure",
    "Arcade":"Arcade",
    "Réflexion":"Puzzle",
    "Plateau":"Board games",
    "Casino":"Casino",
    "Lettres":"Words",
    "Culture":"Knowledge",
    "Tes favoris":"Your favourites",
    "Les mieux notés":"Top rated",
    "Derniers jeux":"Recent games",
    "Seul":"Solo",
    "Même écran":"Same screen",
    "En 3D":"In 3D",
    "Tous":"All",
    "jeux":"games",
    "jeu":"game",
    "Résultats pour":"Results for",
    "Effacer la recherche":"Clear search",
    "Voir les":"See all",
    "Boutique":"Shop",
    "Mon compte":"My account",
    "Mon perso":"My character",
    "Proposer un jeu":"Suggest a game",
    "Tu aimes ce jeu ?":"Like this game?",
    "☆ Ajouter aux favoris":"☆ Add to favourites",
    "★ Dans tes favoris":"★ In your favourites",
    "Retiré des favoris":"Removed from favourites",
    "Ajouté aux favoris":"Added to favourites",
    "Pas encore de favori. Touche l'étoile d'un jeu pour le garder ici.":"No favourites yet. Tap a game's star to keep it here.",
    "Tes derniers jeux apparaîtront ici.":"Your recent games will show up here.",
    "Aucun jeu avec ce filtre.":"No game with this filter.",
    "Aucun jeu trouvé. Essaie un autre mot, comme « voiture », « zombie » ou « cartes ».":"No game found. Try another word, like “car”, “zombie” or “cards”.",
    "Animations du site":"Site animations",
    "Transitions entre les pages, vidéos au passage de la souris":"Page transitions, videos on hover",
    "Records par jeu":"Records by game",
    "Victoires":"Wins",
    "Parties jouées":"Games played",
    "Temps de jeu":"Play time",
    "Tous les jeux ensemble, pour les joueurs qui ont un compte":"All games combined, for players with an account",
    "victoires":"wins",
    "victoire":"win",
    "parties":"games",
    "partie":"game",
    "joue surtout à":"mostly plays",
    "Il faut un compte pour apparaître ici.":"You need an account to appear here.",
    "Tu n'es pas encore dans les 20 premiers.":"You are not in the top 20 yet.",
    "Joue avec un compte pour être le premier ici.":"Play with an account to be first here.",
    "Pseudo à ajouter":"Nickname to add",
    "Copier mon lien":"Copy my link",
    "Copié !":"Copied!",
    "Ton lien :":"Your link:",
    "Tes messages":"Your messages",
    "Choisis un ami dans la liste pour lui écrire.":"Pick a friend from the list to write to them.",
    'Seul le chef du salon peut mettre en pause':'Only the room host can pause','Le jeu est en pause pour tout le monde':'The game is paused for everyone','Le chef du salon a mis le jeu en pause. Il reprend dès qu\'il le relance.':'The host paused the game. It resumes as soon as they restart it.','raté':'missed','pas arrivé':'did not finish','record':'best','Proposé ✓':'Suggested ✓',
    'Records de tous les temps':'All-time records','Les records':'The records','Le podium':'The podium','Cette semaine':'This week','Classement de la semaine':'This week\'s leaderboard','Les 3 meilleurs de chaque jeu, avec ou sans compte':'Top 3 for every game, with or without an account',
    'invité':'guest','Ton pseudo dans le classement':'Your name on the leaderboard','Changer':'Change','Sans compte, ton record reste lié à ce navigateur.':'Without an account, your record stays tied to this browser.','Crée un compte':'Create an account','pour le garder partout.':'to keep it everywhere.','pour toucher les zgegcoins du podium.':'to earn the podium zgegcoins.',
    'Pas encore de record. À toi de jouer !':'No record yet. Your turn!','Chercher un jeu':'Search for a game','Aucun jeu avec ce nom.':'No game with that name.','Le plus cité':'Most picked','Arrêts':'Saves','Jetons':'Chips',
    'Jeux':'Games','Les jeux en détail':'The games in detail','Salon':'Room','Compte':'Account','Paramètres':'Settings','compte':'account',
    'Neuf petits jeux à lancer dans le navigateur. Seul, sur un même clavier, ou chacun sur son téléphone avec un code.':'Little games to play right in your browser. Solo, on one keyboard, or everyone on their own phone with a code.',
    'Créer un salon →':'Create a room →','J’ai un code':'I have a code','Filtrer :':'Filter:','tout':'all','même PC':'same PC','en ligne':'online','solo':'solo','joueurs':'players','joueur':'player',
    'Zone Morte':'Dead Zone','FPS · zombies, battle royale en ligne':'FPS · zombies, online battle royale','3D · pousse-les dans le vide':'3D · push them off the edge','3D · deux minutes, une balle':'3D · two minutes, one ball',
    'Course · trois tours':'Race · three laps','Mot imposteur':'Impostor Word','Party · qui n’a pas le bon mot ?':'Party · who has the wrong word?','Devine où':'Guess Where','Vue de rue 360° · devine où tu es':'360° street view · guess where you are',
    'Le plus probable':'Most Likely','Party · votes entre potes':'Party · vote with friends','Paquet Snake':'Packet Snake','Arcade · duel ou en ligne':'Arcade · duel or online','Néon Rush':'Neon Rush','Arcade · course sans fin':'Arcade · endless run',
    'Survie':'Survival','3D · île, artisanat, base, jour et nuit':'3D · island, crafting, base, day and night','Quand et où':'When and Where','Photo historique · devine l\'année et le lieu':'Historic photo · guess the year and the place',
    'Dernier Debout':'Last Standing','3D · 3 épreuves éliminatoires, 12 blobs':'3D · 3 knockout rounds, 12 blobs','Quatre en ligne':'Four in a Row','Stratégie · aligne 4 jetons':'Strategy · line up 4 tokens',
    'Duel · palets et rebonds':'Duel · pucks and bounces','Tour Infinie':'Endless Tower','3D · empile au bon moment':'3D · stack at the right time','Réflexes':'Reflexes','Party · le plus rapide gagne':'Party · fastest wins',
    'Casse-Briques Néon':'Neon Breakout','Arcade · niveaux et bonus':'Arcade · levels and power-ups','3D · strikes et spares':'3D · strikes and spares','Mini-golf 3D':'Mini Golf 3D','3D · 6 trous, moulin et bumpers':'3D · 6 holes, windmill and bumpers',
    'Tir à l\'arc 3D':'Archery 3D','3D · vent et distance':'3D · wind and distance','Duel · obus qui rebondissent':'Duel · bouncing shells','Bataille navale':'Battleship','Stratégie · coule la flotte':'Strategy · sink the fleet','Contre 1 à 3 ordis':'Against 1 to 3 bots','De 2 à 4 dans le salon':'2 to 4 players in the room',
    'Course de frappe':'Typing Race','Clavier · tape plus vite que les autres':'Keyboard · type faster than the others','Party · culture générale chrono':'Party · timed trivia','Cartes · retrouve les paires':'Cards · find the pairs',
    'Démineur':'Minesweeper','Réflexion · évite les mines':'Puzzle · avoid the mines','Pong néon':'Neon Pong','Arcade · duel de raquettes':'Arcade · paddle duel','Avion 3D':'Plane 3D','3D · vole dans les anneaux':'3D · fly through the rings',
    'Labyrinthe 3D':'Maze 3D','3D · trouve la sortie':'3D · find the exit','3D · paniers à 2 et 3 points':'3D · 2 and 3 point shots','Dessine et devine':'Draw and Guess','Party · un dessine, les autres devinent':'Party · one draws, the others guess',
    'Billard':'Pool','Adresse · pleines contre rayées':'Skill · solids against stripes','Fun · gave-le de burgers jusqu\'à la ruine':'Fun · stuff him with burgers until he is broke',
    '← Retour aux jeux':'← Back to games','Pause':'Pause','Plein écran':'Fullscreen','Quitter le plein écran':'Exit fullscreen','Reprendre':'Resume','Quitter le jeu':'Quit game','Échap : reprendre':'Esc: resume','Clique sur Reprendre pour rejouer':'Click Resume to play again','Recommencer':'Restart','Nouvelle version disponible · Recharger':'New version available · Reload','OUVRIR':'OPEN','PAS ENCORE DÉBLOQUÉE':'NOT UNLOCKED YET','M : fermer':'M: close','Armes':'Weapons','Équipement':'Gear','Possédée':'Owned','Acheté !':'Bought!','Commune':'Common','Épique':'Epic','Lourde':'Heavy','Légendaire':'Legendary',
    'Réglages':'Settings','Volume':'Volume','Sensibilité souris':'Mouse sensitivity','Champ de vision (3D)':'Field of view (3D)','Qualité (3D)':'Quality (3D)','Inverser la souris (haut/bas)':'Invert mouse (up/down)',
    'Afficher les images par seconde':'Show frames per second','Haute':'High','Basse (plus fluide)':'Low (smoother)','Jouer':'Play','Rejouer':'Play again','Partie en ligne':'Online match',
    'Salon en ligne':'Online room','Rejoindre un salon':'Join a room','Code à 3 chiffres':'3-digit code','Ton pseudo':'Your nickname','Rejoindre':'Join','Annuler':'Cancel',
    'Pause · clique dans l\'image pour reprendre':'Paused · click the picture to resume','Solo':'Solo','Duel':'Duel','En ligne':'Online','Bats ton record':'Beat your record','2 joueurs, même clavier':'2 players, same keyboard',
    '2 à 4 dans le salon':'2 to 4 in the room','← Changer de mode':'← Change mode','7 sortes de zombies, portes à ouvrir, armurerie':'7 kinds of zombies, doors to open, armories',
    'Contre des bots, ou en ligne avec les autres joueurs':'Against bots, or online with other players','Tirage de la carte':'Drawing the map','Choisis la difficulté':'Choose the difficulty',
    'Facile':'Easy','Difficile':'Hard','Cauchemar':'Nightmare','Zombies plus lents et fragiles':'Slower, weaker zombies','L\'expérience prévue':'The intended experience','Plus nombreux, plus costauds':'More of them, tougher','Bonne chance':'Good luck',
    'Entrepôt':'Warehouse','Jouer contre les bots':'Play against bots','Armurerie':'Armory','Armurerie avancée':'Advanced armory','Armurerie lourde':'Heavy armory','acheter':'buy','Fermer · E':'Close · E',
    'Munitions':'Ammo','Remplit les réserves de toutes tes armes':'Refills reserve ammo for all your guns','Gilet léger':'Light vest','+50 d\'armure':'+50 armor','Gilet lourd':'Heavy vest','Armure remplie à 100':'Armor filled to 100',
    'Trousse de soin':'First aid kit','Vie au maximum':'Full health','Mains rapides':'Fast hands','Recharges 40 % plus rapides':'40% faster reloads','remplace l\'arme en main':'replaces the gun in your hands',
    'Dégâts':'Damage','Cadence':'Fire rate','Chargeur':'Magazine','acquis':'owned','Pistolet':'Pistol','Mitraillette':'SMG','Fusil d\'assaut':'Assault rifle','Fusil à pompe':'Shotgun',
    'Mitrailleuse':'Machine gun','Lance-grenades':'Grenade launcher','Pistolet à rayons':'Ray gun','VAGUE':'WAVE','VIE':'HEALTH','ARMURE':'ARMOR','Dévoré':'Eaten','Une brute arrive !':'A brute is coming!',
    'Langue':'Language','Son':'Sound','Souris et vue':'Mouse and view','Graphismes':'Graphics','Touches de Zone Morte':'Dead Zone controls','Clique sur une touche, puis appuie sur la nouvelle.':'Click a key, then press the new one.',
    'Avancer':'Forward','Reculer':'Back','Gauche':'Left','Droite':'Right','Sauter':'Jump','Courir':'Sprint','Glisser':'Slide','Recharger':'Reload','Ouvrir / acheter':'Open / buy','Arme suivante':'Next weapon',
    'Arme précédente':'Previous weapon','Grande carte':'Big map','Remettre par défaut':'Reset to default','Appuie sur une touche…':'Press a key…','Les armes se choisissent aussi avec 1 à 4 et la molette.':'Weapons can also be picked with 1 to 4 and the mouse wheel.',
    'La page se recharge pour changer de langue.':'The page reloads to change language.','Son : on':'Sound: on','Son : off':'Sound: off','Classés par note des joueurs':'Ranked by player rating',
    'Crée un compte pour donner ton avis':'Create an account to rate games','Merci pour ta note !':'Thanks for your rating!','pas encore noté':'not rated yet','Pixel Pause — fait à Arcueil, 2026.':'Pixel Pause — made in Arcueil, 2026.',
    'Une carte au hasard en 9 zones. Tue des zombies pour gagner des pièces, ouvre les portes pour agrandir la carte, et achète armes, gilets et munitions à l\'armurerie (E). Glisse en courant avec C ou Ctrl. Armes : 1 à 4, X ou A pour changer.':'A random map with 9 zones. Kill zombies to earn coins, open doors to grow the map, and buy guns, vests and ammo at the armory (E). Slide while running with C or Ctrl. Weapons: 1 to 4, X or A to switch.',
    'Affichage':'Display','Caméra du Foot 2v2':'Foot 2v2 camera','Télé':'TV','Télé rapprochée':'Close TV','Derrière mon joueur':'Behind my player','Vue du dessus':'Top view','Bord du terrain':'Touchline','Tes réglages sont gardés dans ce navigateur (et en ligne si tu es connecté).':'Your settings are kept in this browser (and online if you are signed in).'
  };
  var XL=window.PP_LANGS||{};if(LANG!=='fr'&&LANG!=='en'&&!XL[LANG])LANG='fr';var DL=XL[LANG]&&XL[LANG].d||{};
  /* textes des jeux (i18n-jeux.js) : le dictionnaire du site reste prioritaire */
  (function(){var J=window.PP_EN_JEUX||{};for(var k in J)if(!EN.hasOwnProperty(k))EN[k]=J[k]})();
  var NOCV=new Set(window.PP_TR_NOCANVAS||[]),CACHE=new Map(),FRX=null,LRX=null,LMAP=null;
  function nrm(s){try{s=s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}catch(e){s=s.toLowerCase()}return s.replace(/\s+/g,' ').replace(/^[\s.!?,]+|[\s.!?,]+$/g,'')}
  function base(s){return DL[s]||EN[s]}
  /* phrase exacte, puis même phrase en MAJUSCULES */
  function look(s){var r=base(s);if(r)return r;
    if(s.length>1&&s===s.toUpperCase()&&s!==s.toLowerCase()){var lo=s.toLowerCase();r=base(lo.charAt(0).toUpperCase()+lo.slice(1))||base(lo);if(r)return r.toUpperCase()}
    return null}
  /* morceaux séparés par des nombres ou de la ponctuation : « Vague 3 » → « Wave 3 », « Score : 120 · Niveau 2 »… */
  var SEP=/(\s*[·:—–|«»()!?,;…\/▶◀►◄★☆✓✔✖✕→←↑↓›‹•]+\s*|\s*\.\s+|\s*[-+−×x]?\d+(?:[.,:h]\d+)*\s*(?:%|s|m|km|kg|pts|cm)?(?![A-Za-zÀ-ÿ])\s*)/;
  /* bouts de phrases connus au milieu d'un texte (page seulement, jamais dans un canvas) */
  function frag(t){if(!FRX){var ks=Object.keys(EN).filter(function(k){return k.length>=9&&/\S\s+\S/.test(k)&&/^[A-Za-zÀ-ÿ'’]/.test(k)&&/[A-Za-zÀ-ÿ'’]$/.test(k)}).sort(function(a,b){return b.length-a.length});
      FRX=ks.length?new RegExp('(^|[^A-Za-zÀ-ÿ])('+ks.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')(?![A-Za-zÀ-ÿ])','g'):/$^/}
    return t.replace(FRX,function(m,a,k){return a+(base(k)||k)})}
  function longs(t){if(!LRX){LMAP={};var fin=/[\s.!?…]+$/;Object.keys(EN).forEach(function(k){var a=k.replace(fin,'');if(a.length>=38&&/^[A-Za-zÀ-ÿ]/.test(a)&&/\S\s+\S/.test(a)&&!/#/.test(a))LMAP[a]=(base(k)||'').replace(fin,'')});
      var ks=Object.keys(LMAP).sort(function(a,b){return b.length-a.length});
      LRX=ks.length?new RegExp('('+ks.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')(?![A-Za-zÀ-ÿ])'):/$^/}
    var m=LRX.exec(t);if(!m)return null;
    return tr0(t.slice(0,m.index),0)+LMAP[m[1]]+tr0(t.slice(m.index+m[1].length),0)}
  /* étiquette courte collée sans séparateur (« NIVEAU FACILE ») : mot à mot, seulement si chaque mot est connu */
  function words(a,cv){var p=a[0],pt=p.trim(),ws=pt.split(/\s+/);if(ws.length<2||ws.length>4)return false;
    for(var i=0;i<ws.length;i++){if(cv===2&&NOCV.has(nrm(ws[i])))return false;var q=look(ws[i]);if(!q||/\s/.test(q)&&q.split(/\s+/).length>3)return false;ws[i]=q}
    a[0]=p.replace(pt,ws.join(' '));return true}
  function tr0(s,cv){var t=s.trim();if(!t||!/[A-Za-zÀ-ÿ]/.test(t))return s;
    if(cv===2&&NOCV.has(nrm(t)))return s;
    var r=look(t);if(r)return s.replace(t,function(){return r});
    /* même phrase avec d'autres nombres : « Tu as # cases à répartir… » */
    if(/\d/.test(t)){var nb=[],m=t.replace(/\d+(?:[.,]\d+)*/g,function(x){nb.push(x);return '#'}),q0=base(m);if(q0){var ni=0;return s.replace(t,function(){return q0.replace(/#/g,function(){return nb[ni++]})})}}
    /* une phrase longue connue au milieu d'un texte plus long : on la traduit d'un bloc, puis le reste autour */
    if(!cv&&t.length>45){var lg=longs(t);if(lg)return s.replace(t,function(){return lg})}
    var parts=t.split(SEP),ch=false;
    if(parts.length>1)for(var i=0;i<parts.length;i+=2){var p=parts[i],pt=p.trim();if(!pt||(cv===2&&NOCV.has(nrm(pt))))continue;var q=look(pt);if(q){parts[i]=p.replace(pt,q);ch=true}}
    if(!ch&&parts.length===1)ch=words(parts,cv);
    else if(parts.length>1)for(var j=0;j<parts.length;j+=2){var w=[parts[j]];if(words(w,cv)){parts[j]=w[0];ch=true}}
    var o=ch?parts.join(''):t;if(!cv&&o.length<400)o=frag(o);
    if(o===t)return s;
    /* ponctuation : « Best : 12 ! » → « Best: 12! » */
    o=o.replace(/[ \u00a0\u202f]+([:!?;])(?=\s|$)/g,'$1');return s.replace(t,function(){return o})}
  /* cv : 1 = texte dessiné dans un canvas, 2 = canvas d'un jeu de lettres (les mots à taper ou à chercher restent tels quels) */
  var LETTRES={typing:1,mjmot:1,mjmotsmeles:1};
  function tr(s,cv){if(LANG==='fr'||typeof s!=='string'||s.length<2)return s;if(cv&&window.PP&&PP.cur&&LETTRES[PP.cur()])cv=2;var key=(cv||'')+'\u0001'+s,c=CACHE.get(key);if(c!==undefined)return c;
    var o;try{o=tr0(s,cv)}catch(e){o=s}if(CACHE.size>30000)CACHE.clear();CACHE.set(key,o);return o}
  function t(s){if(LANG==='fr')return s;return base(s)||tr(s,0)}
  function notr(n){var e=n.nodeType===1?n:n.parentElement;return !!(e&&e.closest&&e.closest('[translate="no"],.notranslate,textarea,[contenteditable="true"]'))}
  function trText(n){var v=n.nodeValue;if(!v||!v.trim()||notr(n))return;var r=tr(v,0);if(r!==v)n.nodeValue=r}
  /* touches affichées : les jeux lisent la position physique, donc Z Q S D (AZERTY) = W A S D (QWERTY).
     Le casino et Cisco affichent déjà la vraie lettre. */
  var QW={Z:'W',Q:'A',A:'Q',W:'Z'},QF=new WeakSet();
  function qwerty(k){if(QF.has(k))return;QF.add(k);var l=QW[k.textContent.trim()];if(l&&!k.closest('#v-poker,#v-bj,#v-rr,#v-roue,#v-cisco,#v-term'))k.textContent=l}
  var ATT=['placeholder','title','aria-label','alt'];
  function trAtt(e,a){var p=e.getAttribute(a);if(!p)return;var r=tr(p,0);if(r!==p)e.setAttribute(a,r)}
  function trTree(root){if(LANG==='fr'||!root)return;if(root.nodeType===3){trText(root);return}
    if(root.nodeType!==1||root.tagName==='SCRIPT'||root.tagName==='STYLE'||root.tagName==='CANVAS')return;
    if(root.tagName==='KBD')qwerty(root);else if(root.firstElementChild)root.querySelectorAll('kbd').forEach(qwerty);
    var w=(root.ownerDocument||document).createTreeWalker(root,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))trText(n);
    ATT.forEach(function(a){trAtt(root,a)});
    root.querySelectorAll&&root.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(function(i){ATT.forEach(function(a){trAtt(i,a)})})}
  /* branche la traduction sur une page : le site, et les jeux libres ouverts dans un cadre (libres/pp-pont.js) */
  function brancher(win){if(LANG==='fr')return;var doc=win.document;doc.documentElement.lang=LANG;
    /* texte dessiné dans les jeux (canvas 2D, et textures des jeux 3D) */
    if(win.CanvasRenderingContext2D){var CP=win.CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(m){var o=CP[m];if(typeof o!=='function')return;
      CP[m]=function(t){if(typeof t==='string'&&t.length>1){var r=tr(t,1);if(r!==t){var a=Array.prototype.slice.call(arguments);a[0]=r;return o.apply(this,a)}}return o.apply(this,arguments)}})}
    /* nombres et dates : « 12 500 » et « 28 déc. » s'écrivent à la façon de la langue choisie */
    [[win.Number||Number,['toLocaleString']],[win.Date||Date,['toLocaleString','toLocaleDateString','toLocaleTimeString']]].forEach(function(x){x[1].forEach(function(m){var o=x[0].prototype[m];
      x[0].prototype[m]=function(l,opt){return o.call(this,l==='fr-FR'||l==='fr'?LANG:l,opt)}})});
    /* messages des fenêtres du navigateur */
    ['alert','confirm','prompt'].forEach(function(f){var o=win[f];if(typeof o!=='function')return;win[f]=function(msg){var a=Array.prototype.slice.call(arguments);if(typeof msg==='string')a[0]=tr(msg,0);return o.apply(win,a)}});
    function page(){trTree(doc.body);
      new win.MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trAtt(m.target,m.attributeName);else m.addedNodes.forEach(trTree)})}).observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT})}
    if(doc.body)page();else doc.addEventListener('DOMContentLoaded',page)}
  if(LANG!=='fr'){document.title='Pixel Pause — solo games and games with friends';if(XL[LANG]&&XL[LANG].rtl)document.documentElement.classList.add('pp-rtl')}
  brancher(window);

  /* mots à taper ou à chercher (jeux de lettres) : jamais traduits dans un canvas */
  function libre(listes){listes.forEach(function(l){l.forEach(function(w){NOCV.add(nrm(w))})})}
  window.PP_LANGUE={lang:LANG,t:t,xl:XL,libre:libre,brancher:brancher};
  /* la page est traduite : on l'affiche (voir le petit script en haut d'index.html) */
  document.documentElement.classList.remove('pp-tr');
})();
