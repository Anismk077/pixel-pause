/* Pixel Pause — Paramètres (langue, son, souris, graphismes, touches), traduction français / anglais,
   et avis des joueurs (étoiles) qui classent les jeux de l'accueil. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,SET=PP.settings;

  /* ================= Langue ================= */
  var LANG=(function(){try{return localStorage.getItem('pp-lang')||'fr'}catch(e){return 'fr'}})();
  var EN={
    'Records de tous les temps':'All-time records','Les records':'The records','Le podium':'The podium','Cette semaine':'This week','Classement de la semaine':'This week\'s leaderboard','Les 3 meilleurs de chaque jeu, avec ou sans compte':'Top 3 for every game, with or without an account',
    'invité':'guest','Ton pseudo dans le classement':'Your name on the leaderboard','Changer':'Change','Sans compte, ton record reste lié à ce navigateur.':'Without an account, your record stays tied to this browser.','Crée un compte':'Create an account','pour le garder partout.':'to keep it everywhere.','pour toucher les zgegcoins du podium.':'to earn the podium zgegcoins.',
    'Pas encore de record. À toi de jouer !':'No record yet. Your turn!','Chercher un jeu':'Search for a game','Aucun jeu avec ce nom.':'No game with that name.','Le plus cité':'Most picked','Arrêts':'Saves','Jetons':'Chips',
    'Jeux':'Games','Salon':'Room','Compte':'Account','Paramètres':'Settings','compte':'account',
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
  PP.lang=LANG;
  /* textes des jeux (i18n-jeux.js) : le dictionnaire du site reste prioritaire */
  (function(){var J=window.PP_EN_JEUX||{};for(var k in J)if(!EN.hasOwnProperty(k))EN[k]=J[k]})();
  var NOCV=new Set(window.PP_TR_NOCANVAS||[]),CACHE=new Map(),FRX=null;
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
  /* étiquette courte collée sans séparateur (« NIVEAU FACILE ») : mot à mot, seulement si chaque mot est connu */
  function words(a,cv){var p=a[0],pt=p.trim(),ws=pt.split(/\s+/);if(ws.length<2||ws.length>4)return false;
    for(var i=0;i<ws.length;i++){if(cv&&NOCV.has(nrm(ws[i])))return false;var q=look(ws[i]);if(!q||/\s/.test(q)&&q.split(/\s+/).length>3)return false;ws[i]=q}
    a[0]=p.replace(pt,ws.join(' '));return true}
  function tr0(s,cv){var t=s.trim();if(!t||!/[A-Za-zÀ-ÿ]/.test(t))return s;
    if(cv&&NOCV.has(nrm(t)))return s;
    var r=look(t);if(r)return s.replace(t,r);
    var parts=t.split(SEP),ch=false;
    if(parts.length>1)for(var i=0;i<parts.length;i+=2){var p=parts[i],pt=p.trim();if(!pt||(cv&&NOCV.has(nrm(pt))))continue;var q=look(pt);if(q){parts[i]=p.replace(pt,q);ch=true}}
    if(!ch&&parts.length===1)ch=words(parts,cv);
    else if(parts.length>1)for(var j=0;j<parts.length;j+=2){var w=[parts[j]];if(words(w,cv)){parts[j]=w[0];ch=true}}
    var o=ch?parts.join(''):t;if(!cv&&o.length<400)o=frag(o);
    return o===t?s:s.replace(t,o)}
  /* cv = texte dessiné dans un canvas */
  function tr(s,cv){if(LANG==='fr'||typeof s!=='string'||s.length<2)return s;var key=(cv?'\u0001':'')+s,c=CACHE.get(key);if(c!==undefined)return c;
    var o;try{o=tr0(s,cv)}catch(e){o=s}if(CACHE.size>30000)CACHE.clear();CACHE.set(key,o);return o}
  PP.t=function(s){if(LANG==='fr')return s;return base(s)||tr(s,0)};
  function notr(n){var e=n.nodeType===1?n:n.parentElement;return !!(e&&e.closest&&e.closest('[translate="no"],.notranslate,textarea,[contenteditable="true"]'))}
  function trText(n){var v=n.nodeValue;if(!v||!v.trim()||notr(n))return;var r=tr(v,0);if(r!==v)n.nodeValue=r}
  function trTree(root){if(LANG==='fr'||!root)return;if(root.nodeType===3){trText(root);return}
    if(root.nodeType!==1||root.tagName==='SCRIPT'||root.tagName==='STYLE'||root.tagName==='CANVAS')return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))trText(n);
    root.querySelectorAll&&root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function(i){['placeholder','title','aria-label'].forEach(function(a){var p=i.getAttribute(a);if(!p)return;var r=tr(p,0);if(r!==p)i.setAttribute(a,r)})})}
  if(LANG!=='fr'){document.documentElement.lang=LANG;if(XL[LANG]&&XL[LANG].rtl)document.documentElement.classList.add('pp-rtl');trTree(document.body);
    new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')trText(m.target);else m.addedNodes.forEach(trTree)})}).observe(document.body,{childList:true,subtree:true,characterData:true});
    /* texte dessiné dans les jeux (canvas 2D, et textures des jeux 3D) */
    if(window.CanvasRenderingContext2D){var CP=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(m){var o=CP[m];if(typeof o!=='function')return;
      CP[m]=function(t){if(typeof t==='string'&&t.length>1){var r=tr(t,1);if(r!==t){var a=Array.prototype.slice.call(arguments);a[0]=r;return o.apply(this,a)}}return o.apply(this,arguments)}})}
    /* messages des fenêtres du navigateur */
    ['alert','confirm','prompt'].forEach(function(f){var o=window[f];if(typeof o!=='function')return;window[f]=function(msg){var a=Array.prototype.slice.call(arguments);if(typeof msg==='string')a[0]=tr(msg,0);return o.apply(window,a)}})}

  /* nombre de jeux de l'accueil, compté automatiquement */
  (function(){var p=document.querySelector('.mast-side p'),n=document.querySelectorAll('#tiles .row-game').length;if(!p||!n)return;
    p.textContent=XL[LANG]&&XL[LANG].home?n+XL[LANG].home:LANG==='en'?n+' little games to play right in your browser. Solo, on one keyboard, or everyone on their own phone with a code.':n+' petits jeux à lancer dans le navigateur. Seul, sur un même clavier, ou chacun sur son téléphone avec un code.'})();

  /* ================= Page Paramètres ================= */
  var ACT=[['fwd','Avancer'],['back','Reculer'],['left','Gauche'],['right','Droite'],['jump','Sauter'],['sprint','Courir'],['slide','Glisser'],['reload','Recharger'],['use','Ouvrir / acheter'],['next','Arme suivante'],['prev','Arme précédente'],['map','Grande carte']];
  var layout=null;try{if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(function(m){layout=m;if(PP.cur()==='settings')render()})}catch(e){}
  var AZ=/^fr/i.test(navigator.language||'')&&!/Mac/.test('')?{KeyQ:'A',KeyW:'Z',KeyA:'Q',KeyZ:'W',Semicolon:'M',KeyM:'M'}:{};
  function keyLabel(c){if(!c)return '—';var sp={Space:LANG!=='fr'?'Space':'Espace',ShiftLeft:LANG!=='fr'?'Left Shift':'Maj gauche',ShiftRight:LANG!=='fr'?'Right Shift':'Maj droite',ControlLeft:'Ctrl',ControlRight:'Ctrl',AltLeft:'Alt',AltRight:'Alt Gr',Tab:'Tab',CapsLock:LANG!=='fr'?'Caps':'Verr. maj',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:LANG!=='fr'?'Enter':'Entrée',Backspace:'⌫',MetaLeft:'⌘',MetaRight:'⌘'};
    if(sp[c])return sp[c];if(c==='KeyM')return 'M';if(layout&&layout.get(c))return layout.get(c).toUpperCase();if(AZ[c])return AZ[c];if(/^Key/.test(c))return c.slice(3);if(/^Digit/.test(c))return c.slice(5);if(/^Numpad/.test(c))return 'Pavé '+c.slice(6);return c}
  var listening=null;
  function binds(){return PP.fpsBinds?PP.fpsBinds.get():{}}
  function setBind(a,code){var b=Object.assign({},binds()),old=b[a];Object.keys(b).forEach(function(k){if(k!==a&&b[k]===code)b[k]=old});b[a]=code;PP.setSetting('binds',b)}
  function syncPauseOv(){document.querySelectorAll('.pause-ov [data-set]').forEach(function(i){var k=i.dataset.set;if(i.type==='checkbox')i.checked=!!SET[k];else i.value=SET[k]});document.querySelectorAll('.pause-ov [data-val]').forEach(function(e){var k=e.dataset.val,v=SET[k];e.textContent=k==='fov'?v+'°':v+' %'})}
  /* une rubrique à la fois ; un réglage changé met à jour sa ligne, jamais toute la page */
  var IC={son:'M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12',vue:'M12 3a6 6 0 0 1 6 6v6a6 6 0 0 1-12 0V9a6 6 0 0 1 6-6zM12 7v4',gfx:'M3 5h18v11H3zM8 20h8M12 16v4',lang:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',keys:'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8'};
  var NAV=[['son','Son'],['vue','Souris et vue'],['gfx','Graphismes'],['lang','Langue'],['keys','Touches de Zone Morte']],tab='son';
  function lig(l,d,c,cls){return '<label class="se-l '+(cls||'')+'"><span><b>'+PP.t(l)+'</b>'+(d?'<small>'+PP.t(d)+'</small>':'')+'</span>'+c+'</label>'}
  function unite(k){return k==='fov'?'°':' %'}
  function plein(i){i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%')}
  function rng(k,l,min,max,step,d){return lig(l,d,'<span class="se-r"><input type="range" data-st="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+SET[k]+'"><em>'+SET[k]+unite(k)+'</em></span>')}
  function chk(k,l,d){return lig(l,d,'<input type="checkbox" class="se-c" data-st="'+k+'"'+(SET[k]?' checked':'')+'>','c')}
  function seg(k,l,d,o){return '<div class="se-l"><span><b>'+PP.t(l)+'</b>'+(d?'<small>'+PP.t(d)+'</small>':'')+'</span><div class="se-s" role="group" aria-label="'+esc(PP.t(l))+'">'+o.map(function(x){var on=(SET[k]||o[0][0])===x[0];return '<button type="button" data-seg="'+k+'" data-v="'+x[0]+'" aria-pressed="'+on+'">'+esc(PP.t(x[1]))+'</button>'}).join('')+'</div></div>'}
  function touches(){var b=binds();return ACT.map(function(a){var w=listening===a[0];return '<button type="button" class="se-k'+(w?' wait':'')+'" data-bind="'+a[0]+'"><span>'+PP.t(a[1])+'</span><kbd>'+(w?PP.t('Appuie sur une touche…'):esc(keyLabel(b[a[0]])))+'</kbd></button>'}).join('')}
  function corps(){
    if(tab==='son')return lig('Son','Bruitages et musique de tous les jeux','<input type="checkbox" class="se-c" data-mute'+(PP.sfx.muted?'':' checked')+'>','c')+rng('vol','Volume',0,100,5);
    if(tab==='vue')return rng('sens','Sensibilité souris',30,250,5,'Plus haut, la vue tourne plus vite')+rng('fov','Champ de vision (3D)',60,100,1,'Plus haut, tu vois plus large')+chk('invY','Inverser la souris (haut/bas)')+chk('zHp','Zone Morte : afficher la vie des ennemis')+
      '<div class="se-l"><span><b>'+PP.t('Caméra du Foot 2v2')+'</b></span><select data-st="footCam">'+(PP.footCams||[['tv','Télé']]).map(function(c){return '<option value="'+c[0]+'"'+(SET.footCam===c[0]?' selected':'')+'>'+esc(PP.t(c[1]))+'</option>'}).join('')+'</select></div>';
    if(tab==='gfx')return seg('q','Qualité (3D)','Si un jeu rame, choisis Basse',[['auto','Auto'],['haute','Haute'],['basse','Basse']])+chk('fpsMeter','Afficher les images par seconde');
    if(tab==='lang')return '<div class="se-g">'+[['fr','Français'],['en','English']].concat(Object.keys(XL).map(function(k){return [k,XL[k].n]})).map(function(l){return '<button type="button" class="se-o" data-lang="'+l[0]+'" lang="'+l[0]+'" translate="no" aria-pressed="'+(LANG===l[0])+'"><b>'+l[1]+'</b><small>'+l[0].toUpperCase()+'</small></button>'}).join('')+'</div><p class="se-n">'+PP.t('La page se recharge pour changer de langue.')+'</p>';
    return '<p class="se-n">'+PP.t('Clique sur une touche, puis appuie sur la nouvelle.')+' '+PP.t('Les armes se choisissent aussi avec 1 à 4 et la molette.')+'</p><div class="se-ks">'+touches()+'</div><button type="button" class="ghost" id="st-reset">'+PP.t('Remettre par défaut')+'</button>'}
  function render(){
    var box=$('set-box');if(!box)return;
    if(!box.firstChild){
      box.innerHTML='<div class="se"><nav class="se-nav" role="tablist">'+NAV.map(function(n){return '<button type="button" role="tab" id="se-t-'+n[0]+'" aria-controls="se-body" data-se="'+n[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[n[0]]+'"/></svg><span>'+PP.t(n[1])+'</span></button>'}).join('')+'</nav><div class="se-m"><h3 id="se-h"></h3><div id="se-body" role="tabpanel"></div></div></div><p class="se-n">'+PP.t('Tes réglages sont gardés dans ce navigateur (et en ligne si tu es connecté).')+'</p>'}
    box.querySelectorAll('[data-se]').forEach(function(b){b.setAttribute('aria-selected',b.dataset.se===tab)});
    $('se-h').textContent=PP.t(NAV.filter(function(n){return n[0]===tab})[0][1]);$('se-body').setAttribute('aria-labelledby','se-t-'+tab);$('se-body').innerHTML=corps();$('se-body').querySelectorAll('input[type=range]').forEach(plein)}
  function clavier(){var k=document.querySelector('.se-ks');if(k)k.innerHTML=touches()}
  (function(){var box=$('set-box');if(!box)return;
    function change(e){var i=e.target,k=i.dataset.st;if(!k)return;var v=i.type==='checkbox'?i.checked:i.type==='range'?+i.value:i.value;
      if(i.type==='range'){plein(i);i.parentNode.querySelector('em').textContent=v+unite(k)}
      if(SET[k]===v)return;PP.setSetting(k,v);syncPauseOv()}
    box.addEventListener('input',change);box.addEventListener('change',change);
    box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
      if(d.se){if(d.se===tab)return;tab=d.se;listening=null;render();var c=$('se-body');if(c.animate&&document.documentElement.classList.contains('pp-anim'))c.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'});b.scrollIntoView({block:'nearest',inline:'center'})}
      else if(d.seg){PP.setSetting(d.seg,d.v);syncPauseOv();b.parentNode.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
      else if(d.lang){if(d.lang===LANG)return;try{localStorage.setItem('pp-lang',d.lang)}catch(x){}location.hash='settings';location.reload()}
      else if(d.bind){listening=listening===d.bind?null:d.bind;clavier()}
      else if(b.id==='st-reset'){PP.setSetting('binds',{});listening=null;clavier();PP.toast(PP.t('Touches remises par défaut'),'ok')}})})();
  document.addEventListener('keydown',function(e){if(!listening||PP.cur()!=='settings')return;e.preventDefault();e.stopImmediatePropagation();if(e.key!=='Escape'&&e.code)setBind(listening,e.code);listening=null;clavier()},true);
  PP.games.settings={open:function(){listening=null;render()},close:function(){listening=null}};

  /* ================= Avis des joueurs (étoiles) ================= */
  /* Il faut un compte pour noter. Les notes sont gardées en ligne quand les comptes en ligne sont activés,
     sinon dans ce navigateur (pour tous les comptes de cet appareil). Les jeux les mieux notés passent en haut. */
  var LK='pp-ratings',RT={},cloudRT=null;
  try{RT=JSON.parse(localStorage.getItem(LK))||{}}catch(e){RT={}}
  function me(){var c=PP.cloud;if(c&&c.user)return 'u:'+c.user.uid;var p=PP.profile();return p?'p:'+p:null}
  function data(){return cloudRT||RT}
  function stats(id){var r=data()[id]||{},v=Object.keys(r).map(function(k){return r[k]}).filter(function(x){return x>=1&&x<=5});var s=v.reduce(function(a,b){return a+b},0);return {n:v.length,avg:v.length?s/v.length:0,mine:me()?r[me()]||0:0}}
  function starsHtml(id){var st=stats(id),h='<span class="rg-rate" data-rate="'+id+'" title="'+(st.n?st.avg.toFixed(1)+' / 5':PP.t('pas encore noté'))+'"><span class="rg-stars">';
    for(var i=1;i<=5;i++){var fill=Math.max(0,Math.min(1,st.avg-(i-1)));h+='<i data-star="'+i+'" class="'+(st.mine>=i?'me':'')+'" style="--f:'+Math.round(fill*100)+'%">★</i>'}
    return h+'</span><small>'+(st.n?st.avg.toFixed(1).replace('.',LANG==='en'?'.':XL[LANG]?XL[LANG].dec:',')+' · '+st.n+' '+(XL[LANG]?XL[LANG].rev[st.n>1?1:0]:LANG==='en'?(st.n>1?'reviews':'review'):'avis'):PP.t('pas encore noté'))+'</small></span>'}
  var tiles=$('tiles'),order=null;
  function paint(){if(!tiles)return;var rows=[].slice.call(tiles.querySelectorAll('.row-game'));
    if(!order){order={};rows.forEach(function(r,i){order[r.dataset.go]=i})}
    rows.forEach(function(r){var id=r.dataset.go,old=r.querySelector('.rg-rate'),tmp=document.createElement('span');tmp.innerHTML=starsHtml(id);var nw=tmp.firstChild;if(old)r.replaceChild(nw,old);else{var nm=r.querySelector('.rg-name');nm.parentNode.insertBefore(nw,nm.nextSibling)}});
    rows.sort(function(a,b){var A=stats(a.dataset.go),Bs=stats(b.dataset.go);return (Bs.avg-A.avg)||(Bs.n-A.n)||(order[a.dataset.go]-order[b.dataset.go])});
    rows.forEach(function(r,i){tiles.appendChild(r);var n=r.querySelector('.rg-n');if(n)n.textContent=(i<9?'0':'')+(i+1)});
    var lb=$('rate-note');if(!lb){lb=document.createElement('p');lb.id='rate-note';lb.className='rate-note';tiles.parentNode.insertBefore(lb,tiles)}lb.textContent=PP.t('Classés par note des joueurs');}
  function rate(id,n){var who=me();if(!who){PP.toast(PP.t('Crée un compte pour donner ton avis'),'warn');PP.go('account');return}
    RT[id]=RT[id]||{};RT[id][who]=n;try{localStorage.setItem(LK,JSON.stringify(RT))}catch(e){}
    if(PP.cloud&&PP.cloud.rate&&PP.cloud.user){PP.cloud.rate(id,n);if(cloudRT){cloudRT[id]=cloudRT[id]||{};cloudRT[id][who]=n}}
    PP.sfx.play('pickup');PP.toast(PP.t('Merci pour ta note !'),'ok');paint();
    var r=tiles.querySelector('[data-rate="'+id+'"]');if(r){r.classList.add('pop');setTimeout(function(){r.classList.remove('pop')},500)}}
  if(tiles){
    tiles.addEventListener('click',function(e){var s=e.target.closest('[data-star]');if(!s)return;e.preventDefault();e.stopPropagation();rate(s.closest('[data-rate]').dataset.rate,+s.dataset.star)},true);
    tiles.addEventListener('mousedown',function(e){if(e.target.closest('[data-star]'))e.stopPropagation()},true);
    paint();
    if(PP.cloud&&PP.cloud.on)PP.cloud.on(function(c){if(c.ratings&&!cloudRT)c.ratings(function(d){cloudRT=d;paint()});else paint()});
  }
  PP.ratings={paint:paint,stats:stats};
})();

/* Bandeau « nouvelle version » : le site vérifie s'il a été mis à jour et propose de recharger (évite de rester sur l'ancienne version en cache) */
(function(){
  function sig(t){return (t.match(/\.(?:js|css)\?v=[\d.]+/g)||[]).join('|')}
  var mine=null;
  function show(){if(document.getElementById('pp-update'))return;var b=document.createElement('button');b.id='pp-update';b.type='button';b.className='pp-update';b.textContent=(PP.t?PP.t('Nouvelle version disponible · Recharger'):'Nouvelle version disponible · Recharger');b.onclick=function(){location.href=location.pathname+'?u='+Date.now()+location.hash};document.body.appendChild(b)}
  function check(){if(mine===null)mine=sig(document.documentElement.innerHTML);if(!window.fetch||!mine)return;fetch(location.pathname+'?vcheck='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){var s=sig(t);if(s&&s!==mine)show()}).catch(function(){})}
  setTimeout(check,5000);setInterval(check,120000);
})();
