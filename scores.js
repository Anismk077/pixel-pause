/* Pixel Pause — classements en ligne : chaque record battu est envoyé sur ton profil (profiles/{uid}.rec),
   et sous chaque jeu un tableau montre le top 10 des joueurs, avec leur perso.
   Joueurs sans compte (24/12/2026) : leurs records vont dans records/{classement}/invites/{id au hasard du navigateur},
   avec leur pseudo, et sont mélangés à ceux des comptes. Il faut les règles de docs/regles-records-invites.md ;
   tant qu'elles ne sont pas en place, le tableau montre seulement les comptes, comme avant. */
(function(){
  'use strict';
  var esc=PP.esc;
  /* [clé du record dans le stockage, nom de l'onglet, plus petit = mieux, format] */
  var B={
    fps:[['fps-zombie','Zombies tués',0,'']],surv:[['sv-best','Jours survécus',0,' j']],run:[['rn-best','Score',0,' pts']],snake:[['sn-best','Classique',0,' paquets'],['ag-snake-et','Étoiles',0,' ★'],['ag-snake-pts-mid','Classique, moyen',0,' paquets'],['ag-snake-pts-hard','Classique, difficile',0,' paquets'],['ag-snake-pts-exp','Classique, expert',0,' paquets']],
    geo:[['geo-best','Score',0,' pts']],time:[['tg-best','Score',0,' pts']],
    kart:[['kt-best-ville','Ville',1,'time'],['kt-best-desert','Désert',1,'time'],['kt-best-neige','Neige',1,'time'],['kt-best-plage','Plage',1,'time'],['kt-best-foret','Forêt',1,'time'],['kt-best-volcan','Volcan',1,'time']],
    stack:[['ag-stack-h','Hauteur',0,'']],reflex:[['ag-reflex-ms','Le signal',1,' ms'],['ag-reflex-surv','Survie',0,' manches'],['ag-reflex-et','Étoiles',0,' ★']],bricks:[['ag-bricks-pts','Classique, facile',0,' pts'],['ag-bricks-et','Étoiles',0,' ★'],['ag-bricks-pts-mid','Classique, moyen',0,' pts'],['ag-bricks-pts-hard','Classique, difficile',0,' pts'],['ag-bricks-pts-exp','Classique, expert',0,' pts'],['ag-bricks-minute','Une minute, facile',0,' briques'],['ag-bricks-minute-mid','Une minute, moyen',0,' briques'],['ag-bricks-minute-hard','Une minute, difficile',0,' briques'],['ag-bricks-minute-exp','Une minute, expert',0,' briques']],bowl:[['ag-bowl-pts','Score',0,' pts']],
    golf:[['ag-golf-coups9','Coups',1,' coups']],arch:[['ag-arch-pts','Score',0,' pts']],typing:[['ag-typing-wpm','Vitesse',0,' mots/min'],['ag-typing-et','Étoiles',0,' ★']],
    memory:[['ag-memory-coups','Moyen',1,' coups'],['ag-memory-coups-facile','Facile',1,' coups'],['ag-memory-coups-dur','Difficile',1,' coups'],['ag-memory-coups-extreme','Expert',1,' coups'],['ag-memory-et','Étoiles',0,' ★']],mines:[['ag-mines-et','Étoiles',0,' ★'],['ag-mines-easy','Facile',1,' s'],['ag-mines-mid','Moyen',1,' s'],['ag-mines-hard','Difficile',1,' s'],['ag-mines-exp','Expert',1,' s']],
    mjsudoku:[['ag-mjsudoku-et','Étoiles',0,' ★'],['ag-mjsudoku-facile','Facile',1,' s'],['ag-mjsudoku-solo','Moyen',1,' s'],['ag-mjsudoku-dur','Difficile',1,' s'],['ag-mjsudoku-exp','Expert',1,' s']],mjtaquin:[['ag-mjtaquin-et','Étoiles',0,' ★'],['ag-mjtaquin-facile','Facile',1,' s'],['ag-mjtaquin-solo','Moyen',1,' s'],['ag-mjtaquin-dur','Difficile',1,' s'],['ag-mjtaquin-exp','Expert',1,' s']],
    mjfusion:[['ag-mjfusion-et','Étoiles',0,' ★'],['ag-mjfusion-facile','Facile',0,' pts'],['ag-mjfusion-solo','Moyen',0,' pts'],['ag-mjfusion-dur','Difficile',0,' pts'],['ag-mjfusion-exp','Expert',0,' pts']],
    plane:[['ag-plane-pts','Score',0,' pts']],maze:[['ag-maze-t-easy','Facile',1,' s'],['ag-maze-t-mid','Moyen',1,' s'],['ag-maze-t-hard','Difficile',1,' s'],['ag-maze-lvl','Aventure',0,'niv']],hoops:[['ag-hoops-pts','Points',0,' pts']],pool:[['ag-pool-coups','Coups',1,' coups']],
    marz:[['ag-marz-kg','Poids',0,' kg']],flap:[['ag-flap-pts','Cheminées',0,'']],snakeio:[['ag-snakeio-m','Taille',0,'']],
    potion:[['ag-potion-lvl-easy','Facile',0,'niv'],['ag-potion-lvl-mid','Moyen',0,'niv'],['ag-potion-lvl-hard','Difficile',0,'niv'],['ag-potion-lvl-exp','Expert',0,'niv'],['ag-potion-et','Étoiles',0,' ★']],
    wire:[['ag-wire-et','Étoiles',0,' ★'],['ag-wire-pts','60 secondes, facile',0,' panneaux'],['ag-wire-pts-mid','60 secondes, moyen',0,' panneaux'],['ag-wire-pts-hard','60 secondes, difficile',0,' panneaux'],['ag-wire-pts-exp','60 secondes, expert',0,' panneaux'],['ag-wire-mix','Surprise',0,' panneaux'],['ag-wire-fil','Suis le fil',0,' panneaux'],['ag-wire-mots','Les mots piégés',0,' panneaux'],['ag-wire-calcul','Les calculs',0,' panneaux'],['ag-wire-noir','Dans le noir',0,' panneaux']],
    mjinter:[['ag-mjinter-et','Étoiles',0,' ★'],['ag-mjinter-solo','3 minutes, facile',0,' grilles'],['ag-mjinter-solo-mid','3 minutes, moyen',0,' grilles'],['ag-mjinter-solo-hard','3 minutes, difficile',0,' grilles'],['ag-mjinter-solo-exp','3 minutes, expert',0,' grilles'],['ag-mjinter-compte','Clics comptés',0,' grilles'],['ag-mjinter-modele','Le dessin',0,' grilles'],['ag-mjinter-ixe','En diagonale',0,' grilles'],['ag-mjinter-couleurs','Trois couleurs',0,' grilles'],['ag-mjinter-fil','Les fils',0,' grilles']],
    mjinondation:[['ag-mjinondation-et','Étoiles',0,' ★'],['ag-mjinondation-solo','À la suite, facile',0,' grilles'],['ag-mjinondation-solo-mid','À la suite, moyen',0,' grilles'],['ag-mjinondation-solo-hard','À la suite, difficile',0,' grilles'],['ag-mjinondation-solo-exp','À la suite, expert',0,' grilles'],['ag-mjinondation-chrono','2 minutes',0,' grilles'],['ag-mjinondation-etoiles','Les étoiles',0,' grilles'],['ag-mjinondation-deux','Deux flaques',0,' grilles'],['ag-mjinondation-gel','Les cases gelées',0,' grilles'],['ag-mjinondation-nuit','Dans le noir',0,' grilles']],
    mjaiguillage:[['ag-mjaiguillage-et','Étoiles',0,' ★'],['ag-mjaiguillage-solo','Sans fin, facile',0,' trains'],['ag-mjaiguillage-solo-mid','Sans fin, moyen',0,' trains'],['ag-mjaiguillage-solo-hard','Sans fin, difficile',0,' trains'],['ag-mjaiguillage-solo-exp','Sans fin, expert',0,' trains'],['ag-mjaiguillage-chrono','90 secondes',0,' trains'],['ag-mjaiguillage-tunnel','Le tunnel',0,' trains'],['ag-mjaiguillage-nuit','De nuit',0,' trains'],['ag-mjaiguillage-express','Express',0,' trains'],['ag-mjaiguillage-change','Gares qui changent',0,' trains']],
    mjrythme:[['ag-mjrythme-et','Étoiles',0,' ★'],['ag-mjrythme-sf','Sans fin, facile',0,' pts'],['ag-mjrythme-sf-mid','Sans fin, moyen',0,' pts'],['ag-mjrythme-sf-hard','Sans fin, difficile',0,' pts'],['ag-mjrythme-sf-exp','Sans fin, expert',0,' pts'],['ag-mjrythme-hasard','Au hasard',0,' pts'],['ag-mjrythme-fan','Notes fantômes',0,' pts'],['ag-mjrythme-bombe','Les bombes',0,' pts'],['ag-mjrythme-inv','À l\'envers',0,' pts'],['ag-mjrythme-vit','Vitesses mélangées',0,' pts']],
    debouche:[['ag-debouche-lvl-easy','Facile',0,'niv'],['ag-debouche-lvl-mid','Moyen',0,'niv'],['ag-debouche-lvl-hard','Difficile',0,'niv'],['ag-debouche-lvl-exp','Expert',0,'niv'],['ag-debouche-et','Étoiles',0,' ★']],
    garde:[['ag-garde-vague','80 vagues',0,''],['ag-garde-lvl-easy','Facile',0,'niv'],['ag-garde-lvl-mid','Moyen',0,'niv'],['ag-garde-lvl-hard','Difficile',0,'niv'],['ag-garde-lvl-exp','Expert',0,'niv']],
    shuggers:[['ag-shuggers-lvl','Niveau',0,'niv']],edelweiss:[['ag-edelweiss-fleurs','Edelweiss',0,'']],hexgl:[['ag-hexgl-t','Chrono',1,'dec']],briques:[['ag-briques-h','Étages',0,''],['ag-briques-et','Étoiles',0,' ★'],['ag-briques-h-mid','Étages, moyen',0,''],['ag-briques-h-hard','Étages, difficile',0,''],['ag-briques-h-exp','Étages, expert',0,''],['ag-briques-minute','Une minute, facile',0,' étages'],['ag-briques-minute-mid','Une minute, moyen',0,' étages'],['ag-briques-minute-hard','Une minute, difficile',0,' étages'],['ag-briques-minute-exp','Une minute, expert',0,' étages']],radius:[['ag-radius-pts','Score',0,' pts']],hextris:[['ag-hextris-pts','Score',0,' pts']],
    tours:[['ag-tours-cr','Tours détruites',0,'']],
    term:[['ag-term-t','Histoire',1,' s'],['ag-term-pts','Chrono',0,'']],
    blocs:[['ag-blocs-et','Étoiles',0,' ★'],['ag-blocs-pts','Marathon',0,' pts'],['ag-blocs-sprint','Sprint',1,' s'],['ag-blocs-chrono','2 minutes',0,' pts'],['ag-blocs-pts-mid','Marathon, moyen',0,' pts'],['ag-blocs-pts-hard','Marathon, difficile',0,' pts'],['ag-blocs-pts-exp','Marathon, expert',0,' pts'],['ag-blocs-sprint-mid','Sprint, moyen',1,' s'],['ag-blocs-sprint-hard','Sprint, difficile',1,' s'],['ag-blocs-sprint-exp','Sprint, expert',1,' s'],['ag-blocs-chrono-mid','2 minutes, moyen',0,' pts'],['ag-blocs-chrono-hard','2 minutes, difficile',0,' pts'],['ag-blocs-chrono-exp','2 minutes, expert',0,' pts']],saut:[['ag-saut-et','Étoiles',0,' ★'],['ag-saut-av-easy','Aventure, facile',0,' pts'],['ag-saut-av-mid','Aventure, moyen',0,' pts'],['ag-saut-av-hard','Aventure, difficile',0,' pts'],['ag-saut-av-exp','Aventure, expert',0,' pts'],['ag-saut-chrono-easy','Contre la montre, facile',1,' s'],['ag-saut-chrono-mid','Contre la montre, moyen',1,' s'],['ag-saut-chrono-hard','Contre la montre, difficile',1,' s'],['ag-saut-chrono-exp','Contre la montre, expert',1,' s'],['ag-saut-m-lave-easy','La lave monte',0,' m'],['ag-saut-m-pieces-easy','Chasse aux pièces',0,''],['ag-saut-pts','Ancienne aventure',0,' pts']],
    bitume:[['ag-bitume-cash','Argent',0,' $'],['ag-bitume-chaos','Chaos',0,' s']],
    arena:[['ag-arena-kills','Kills en une partie',0,' kills']],
    /* jeux de lettres et de chiffres refaits le 31/12/2026 (« facile » garde les records d'avant) */
    mjmot:[['ag-mjmot-et','Étoiles',0,' ★'],['ag-mjmot-solo','Mots à la suite, facile',0,' mots'],['ag-mjmot-solo-mid','Mots à la suite, moyen',0,' mots'],['ag-mjmot-solo-hard','Mots à la suite, difficile',0,' mots'],['ag-mjmot-solo-exp','Mots à la suite, expert',0,' mots']],
    mjmotsmeles:[['ag-mjmotsmeles-et','Étoiles',0,' ★'],['ag-mjmotsmeles-solo','Une grille, facile',0,' pts'],['ag-mjmotsmeles-solo-mid','Une grille, moyen',0,' pts'],['ag-mjmotsmeles-solo-hard','Une grille, difficile',0,' pts'],['ag-mjmotsmeles-solo-exp','Une grille, expert',0,' pts']],
    mjcomptebon:[['ag-mjcomptebon-et','Étoiles',0,' ★'],['ag-mjcomptebon-solo','3 comptes, facile',0,' pts'],['ag-mjcomptebon-solo-mid','3 comptes, moyen',0,' pts'],['ag-mjcomptebon-solo-hard','3 comptes, difficile',0,' pts'],['ag-mjcomptebon-solo-exp','3 comptes, expert',0,' pts']],
    mjyams:[['ag-mjyams-et','Étoiles',0,' ★'],['ag-mjyams-solo','13 tours, facile',0,' pts'],['ag-mjyams-solo-mid','13 tours, moyen',0,' pts'],['ag-mjyams-solo-hard','13 tours, difficile',0,' pts'],['ag-mjyams-solo-exp','13 tours, expert',0,' pts']],
    /* jeux sans score : seulement les victoires (ajoutées juste en dessous) */
    c4:[['ag-c4-et','Étoiles',0,' ★'],['ag-c4-casse-easy','Casse-têtes, facile',0,''],['ag-c4-casse-mid','Casse-têtes, moyen',0,''],['ag-c4-casse-hard','Casse-têtes, difficile',0,''],['ag-c4-casse-exp','Casse-têtes, expert',0,'']],
    pong:[['ag-pong-et','Étoiles',0,' ★'],['ag-pong-mur','Le mur, facile',0,' renvois'],['ag-pong-mur-mid','Le mur, moyen',0,' renvois'],['ag-pong-mur-hard','Le mur, difficile',0,' renvois'],['ag-pong-mur-exp','Le mur, expert',0,' renvois'],['ag-pong-cib','Les cibles, facile',0,' cibles'],['ag-pong-cib-mid','Les cibles, moyen',0,' cibles'],['ag-pong-cib-hard','Les cibles, difficile',0,' cibles'],['ag-pong-cib-exp','Les cibles, expert',0,' cibles']],
    mjinvasion:[['ag-mjinvasion-et','Étoiles',0,' ★'],['ag-mjinvasion-solo','Classique, facile',0,' pts'],['ag-mjinvasion-solo-mid','Classique, moyen',0,' pts'],['ag-mjinvasion-solo-hard','Classique, difficile',0,' pts'],['ag-mjinvasion-solo-exp','Classique, expert',0,' pts'],['ag-mjinvasion-minute','Une minute, facile',0,' pts'],['ag-mjinvasion-minute-mid','Une minute, moyen',0,' pts'],['ag-mjinvasion-minute-hard','Une minute, difficile',0,' pts'],['ag-mjinvasion-minute-exp','Une minute, expert',0,' pts']],
    mjcroque:[['ag-mjcroque-et','Étoiles',0,' ★'],['ag-mjcroque-solo','Classique, facile',0,' pts'],['ag-mjcroque-solo-mid','Classique, moyen',0,' pts'],['ag-mjcroque-solo-hard','Classique, difficile',0,' pts'],['ag-mjcroque-solo-exp','Classique, expert',0,' pts'],['ag-mjcroque-minute','Une minute, facile',0,' pts'],['ag-mjcroque-minute-mid','Une minute, moyen',0,' pts'],['ag-mjcroque-minute-hard','Une minute, difficile',0,' pts'],['ag-mjcroque-minute-exp','Une minute, expert',0,' pts']],
    hockey:[['ag-hockey-et','Étoiles',0,' ★'],['ag-hockey-tirs','Tirs au but, facile',0,' buts'],['ag-hockey-tirs-mid','Tirs au but, moyen',0,' buts'],['ag-hockey-tirs-hard','Tirs au but, difficile',0,' buts'],['ag-hockey-tirs-exp','Tirs au but, expert',0,' buts'],['ag-hockey-mur','Le gardien, facile',0,' arrêts'],['ag-hockey-mur-mid','Le gardien, moyen',0,' arrêts'],['ag-hockey-mur-hard','Le gardien, difficile',0,' arrêts'],['ag-hockey-mur-exp','Le gardien, expert',0,' arrêts']],tanks:[['ag-tanks-et','Étoiles',0,' ★'],['ag-tanks-vagues','Les vagues, facile',0,' vagues'],['ag-tanks-vagues-mid','Les vagues, moyen',0,' vagues'],['ag-tanks-vagues-hard','Les vagues, difficile',0,' vagues'],['ag-tanks-vagues-exp','Les vagues, expert',0,' vagues'],['ag-tanks-cibles','Les cibles, facile',0,' cibles'],['ag-tanks-cibles-mid','Les cibles, moyen',0,' cibles'],['ag-tanks-cibles-hard','Les cibles, difficile',0,' cibles'],['ag-tanks-cibles-exp','Les cibles, expert',0,' cibles']],
    mjmorpion:[['ag-mjmorpion-et','Étoiles',0,' ★'],['ag-mjmorpion-casse-easy','Casse-têtes, facile',0,''],['ag-mjmorpion-casse-mid','Casse-têtes, moyen',0,''],['ag-mjmorpion-casse-hard','Casse-têtes, difficile',0,''],['ag-mjmorpion-casse-exp','Casse-têtes, expert',0,'']],
    mjothello:[['ag-mjothello-et','Étoiles',0,' ★'],['ag-mjothello-casse-easy','Casse-têtes, facile',0,''],['ag-mjothello-casse-mid','Casse-têtes, moyen',0,''],['ag-mjothello-casse-hard','Casse-têtes, difficile',0,''],['ag-mjothello-casse-exp','Casse-têtes, expert',0,'']],
    mjpoints:[['ag-mjpoints-et','Étoiles',0,' ★'],['ag-mjpoints-casse-easy','Casse-têtes, facile',0,''],['ag-mjpoints-casse-mid','Casse-têtes, moyen',0,''],['ag-mjpoints-casse-hard','Casse-têtes, difficile',0,''],['ag-mjpoints-casse-exp','Casse-têtes, expert',0,'']],
    mjsolitaire:[['ag-mjsolitaire-et','Étoiles',0,' ★'],['ag-mjsolitaire-croix','La croix',1,' billes'],['ag-mjsolitaire-triangle','Le triangle',1,' billes'],['ag-mjsolitaire-europe','L\'européen',1,' billes'],['ag-mjsolitaire-serie-easy','La série, facile',0,' plateaux'],['ag-mjsolitaire-serie-mid','La série, moyen',0,' plateaux'],['ag-mjsolitaire-serie-hard','La série, difficile',0,' plateaux'],['ag-mjsolitaire-serie-exp','La série, expert',0,' plateaux'],['ag-mjsolitaire-chrono-easy','3 minutes, facile',0,' plateaux'],['ag-mjsolitaire-chrono-mid','3 minutes, moyen',0,' plateaux'],['ag-mjsolitaire-chrono-hard','3 minutes, difficile',0,' plateaux'],['ag-mjsolitaire-chrono-exp','3 minutes, expert',0,' plateaux']],
    sumo:[],foot:[],imp:[],party:[],draw:[],chess:[],tennis:[],prob:[['st-prob-cite','Le plus cité',0,' fois']],
    m3penalty:[['ag-m3penalty-but','Buts',0,' / 10'],['ag-m3penalty-arret','Arrêts',0,' / 10']],cisco:[['ag-cisco-et','Étoiles',0,' ★']],
    bj:[['ag-bj-et','Étoiles',0,' ★'],['ag-bj-chips','Jetons',0,' jetons'],['ag-bj-dix-easy','Dix mains, facile',0,' jetons'],['ag-bj-dix-mid','Dix mains, moyen',0,' jetons'],['ag-bj-dix-hard','Dix mains, difficile',0,' jetons'],['ag-bj-dix-exp','Dix mains, expert',0,' jetons']],
    poker:[['ag-poker-et','Étoiles',0,' ★'],['ag-poker-chips','Jetons',0,' jetons'],['ag-poker-quiz-easy','Qui gagne ?, facile',0,''],['ag-poker-quiz-mid','Qui gagne ?, moyen',0,''],['ag-poker-quiz-hard','Qui gagne ?, difficile',0,''],['ag-poker-quiz-exp','Qui gagne ?, expert',0,'']],
    roue:[['ag-roue-et','Étoiles',0,' ★'],['ag-roue-chips','Jetons',0,' jetons'],['ag-roue-dix-easy','Dix tours, facile',0,' jetons'],['ag-roue-dix-mid','Dix tours, moyen',0,' jetons'],['ag-roue-dix-hard','Dix tours, difficile',0,' jetons'],['ag-roue-dix-exp','Dix tours, expert',0,' jetons'],['ag-roue-frein-easy','Arrête la roue, facile',0,''],['ag-roue-frein-mid','Arrête la roue, moyen',0,''],['ag-roue-frein-hard','Arrête la roue, difficile',0,''],['ag-roue-frein-exp','Arrête la roue, expert',0,'']],
    rr:[['ag-rr-et','Étoiles',0,' ★'],['ag-rr-chips','Jetons',0,' jetons']],
    baton:[['ag-baton-pts-facile','Facile',0,' pts'],['ag-baton-pts-normal','Normal',0,' pts'],['ag-baton-pts-difficile','Difficile',0,' pts'],['ag-baton-pts-duo','À 2',0,' pts']],
    navale:[['ag-navale-et','Étoiles',0,' ★'],['ag-navale-tirs2-10-2-easy','Facile',1,' tirs'],['ag-navale-tirs2-10-2-normal','Normal',1,' tirs'],['ag-navale-tirs2-10-2-hard','Difficile',1,' tirs'],['ag-navale-tirs2-10-2-exp','Expert',1,' tirs'],['ag-navale-tirs-easy','Tireur d\'élite, facile',1,' tirs'],['ag-navale-tirs-mid','Tireur d\'élite, moyen',1,' tirs'],['ag-navale-tirs-hard','Tireur d\'élite, difficile',1,' tirs'],['ag-navale-tirs-exp','Tireur d\'élite, expert',1,' tirs'],['ag-navale-casse-easy','La flotte cachée, facile',0,''],['ag-navale-casse-mid','La flotte cachée, moyen',0,''],['ag-navale-casse-hard','La flotte cachée, difficile',0,''],['ag-navale-casse-exp','La flotte cachée, expert',0,'']],
    escalade:[['ag-escalade-m0','Le Caillou',1,'dec'],['ag-escalade-m1','Falaise Rouge',1,'dec'],['ag-escalade-m2','Pic Glacé',1,'dec'],['ag-escalade-m3','Tour du Géant',1,'dec'],['ag-escalade-mmidi','Aiguille du Midi',1,'dec'],['ag-escalade-mmontblanc','Mont Blanc',1,'dec'],['ag-escalade-mcervin','Cervin',1,'dec'],['ag-escalade-mglacier','Glacier Point',1,'dec'],['ag-escalade-mhalfdome','Half Dome',1,'dec'],['ag-escalade-melcap','El Capitan',1,'dec'],['ag-escalade-misland','Island Peak',1,'dec'],['ag-escalade-mamadablam','Ama Dablam',1,'dec'],['ag-escalade-meverest','Everest',1,'dec']],
    volt:[['ag-volt-course','Course',1,'dec'],['ag-volt-temps','Cibles',1,'dec'],['ag-volt-pts','Zombies',0,' pts'],['ag-volt-vague','Survie',0,' vagues']]};
  /* v23 : chaque jeu a aussi un classement « Victoires » (nombre de parties gagnées) */
  Object.keys(B).forEach(function(g){if(g!=='prob')B[g].push(['st-'+g+'-win','Victoires',0,'win'])});
  var IDX={};Object.keys(B).forEach(function(g){B[g].forEach(function(b){IDX[b[0]]={g:g,k:b[0],n:b[1],low:!!b[2],f:b[3],id:b[0].replace(/[^a-z0-9]/gi,'_')}})});
  var tab={},cache={};
  function fmt(b,v){if(b.f==='time')return PP.fmtTime(v);if(b.f==='dec')return (+v).toFixed(1)+' s';if(b.f==='niv')return 'niveau '+v;if(b.f==='win')return Math.round(v)+' victoire'+(v>1?'s':'');return Math.round(v).toLocaleString('fr-FR')+b.f}
  function cloud(){var C=PP.cloud;return C&&C.db&&C.user?C:null}
  function submit(b,v){var C=cloud();if(!C){guest(b.id,v,b.low);return}if(!(v>0))return;var rec={};rec[b.id]=v;C.db.collection('profiles').doc(C.user.uid).set({name:C.name||PP.myName(),rec:rec},{merge:true}).then(function(){delete cache[b.id];if(PP.cur()===b.g)render(b.g)}).catch(function(){})}
  /* chaque nouveau record local part aussi en ligne */
  var orig=PP.store;PP.store=function(k,v){var r=orig.apply(this,arguments);if(v!==undefined&&IDX[k])submit(IDX[k],+v);return r};
  /* les victoires passent par PP.stat (qui écrit sans passer par PP.store) : on les envoie ici */
  var oStat=PP.stat;PP.stat=function(g,f){var r=oStat.apply(this,arguments);var b=IDX['st-'+g+'-'+f];if(b)submit(b,orig(b.k));return r};
  /* à la connexion : on envoie les records déjà faits sur cet appareil s'ils sont meilleurs que ceux en ligne */
  var synced=false;setInterval(function(){var C=cloud();if(!C||synced)return;synced=true;C.db.collection('profiles').doc(C.user.uid).get().then(function(d){var cur=(d.exists&&d.data().rec)||{},up={},n=0;
      Object.keys(IDX).forEach(function(k){var b=IDX[k],v=orig(k);if(!(v>0))return;var c=cur[b.id];if(c==null||(b.low?v<c:v>c)){up[b.id]=v;n++}});
      if(n)C.db.collection('profiles').doc(C.user.uid).set({name:C.name||PP.myName(),rec:up},{merge:true}).catch(function(){})}).catch(function(){synced=false})},3000);
  /* ---------- joueurs sans compte ---------- */
  var gOn=false,gAuth=false,gQ={},gT=null,gBusy=false;
  function gdb(){return PP.cloud&&PP.cloud.db}
  function col(board){return gdb().collection('records').doc(board).collection('invites')}
  function gid(){var i=PP.text('inv-id');if(!i){i='';for(var n=0;n<20;n++)i+='abcdefghijkmnpqrstuvwxyz23456789'.charAt(Math.floor(Math.random()*32));PP.text('inv-id',i)}return i}
  function clean(n){return PP.cloud&&PP.cloud.cleanName?PP.cloud.cleanName(n):String(n||'').trim().slice(0,14)}
  /* pas de pseudo choisi : « Invité 1234 », toujours le même pour ce navigateur */
  function gname(){var n=clean(PP.myName());if(n)return n;var h=0,i=gid();for(var k=0;k<i.length;k++)h=(h*31+i.charCodeAt(k))%9000;return 'Invité '+(1000+h)}
  /* profil de ce navigateur qui appartient à un compte (juste déconnecté) : ce n'est pas un invité */
  function linked(){var p=PP.profile&&PP.profile();if(!p)return false;try{return (JSON.parse(localStorage.getItem('pp-profiles'))||[]).some(function(x){return x.n===p&&x.uid})}catch(e){return false}}
  function isGuest(){return gOn&&gAuth&&!PP.cloud.user&&!linked()}
  function sent(){var o=null;try{o=JSON.parse(PP.text('inv-sent'))}catch(e){}return o&&typeof o==='object'?o:{}}
  /* un record d'invité : gardé en attente puis envoyé s'il est meilleur que le dernier envoyé (ou si le pseudo a changé) */
  function guest(board,v,low){v=+v;if(!(v>0)||!isFinite(v)||!isGuest())return;var s=sent()[board],q=gQ[board],n=gname();
    if(q&&(low?v>=q.v:v<=q.v))return;if(s&&s.n===n&&(low?v>=s.v:v<=s.v))return;if(s&&(low?v>s.v:v<s.v))v=s.v;
    gQ[board]={v:v,low:!!low};clearTimeout(gT);gT=setTimeout(gFlush,1200)}
  function gFlush(){if(gBusy||!isGuest())return;var l=Object.keys(gQ).slice(0,20);if(!l.length)return;gBusy=true;var n=gname(),av='';try{av=JSON.stringify(PP.perso.get())}catch(e){}
    var done={};
    Promise.all(l.map(function(k){var q=gQ[k],o={n:n,v:q.v,low:q.low,t:PP.cloud.FV.serverTimestamp()};delete gQ[k];if(av&&av.length<=2000)o.av=av;
      return col(k).doc(gid()).set(o).then(function(){done[k]={v:q.v,n:n}}).catch(function(e){console.warn('record invité',k,e&&e.code)})})).then(function(){
        var s=sent();Object.keys(done).forEach(function(k){s[k]=done[k];delete cache[k]});PP.text('inv-sent',JSON.stringify(s));gBusy=false;
        document.dispatchEvent(new CustomEvent('pp-records'));if(Object.keys(gQ).length)gT=setTimeout(gFlush,300);
        var g=PP.cur();if(B[g]&&B[g].some(function(b){return done[IDX[b[0]].id]}))render(g)})}
  /* à l'arrivée, et après un changement de pseudo : on envoie tous les records déjà faits dans ce navigateur */
  function gSync(){if(!isGuest())return;Object.keys(IDX).forEach(function(k){var b=IDX[k];guest(b.id,orig(k),b.low)});document.dispatchEvent(new CustomEvent('pp-invite'))}
  function rename(n){n=clean(n);if(n.length<2)return Promise.reject('Choisis un pseudo d\'au moins 2 lettres.');
    return gdb().collection('usernames').doc(n.toLowerCase()).get().then(function(d){return d.exists},function(){return false}).then(function(x){if(x)throw 'Ce pseudo appartient à un compte. Choisis-en un autre.';PP.setName(n);cache={};gSync();return n})}
  if(PP.cloud&&PP.cloud.whenReady)PP.cloud.whenReady(function(){
    /* on attend de savoir si le joueur est connecté, et que les règles de la base acceptent les invités */
    try{firebase.auth().onAuthStateChanged(function(){gAuth=true;setTimeout(gSync,2500)})}catch(e){}
    col('rn_best').limit(1).get().then(function(){gOn=true;setTimeout(gSync,2500);var g=PP.cur();cache={};if(B[g])render(g)}).catch(function(){})});
  function guests(board,low,n){if(!gOn)return Promise.resolve([]);
    return col(board).orderBy('v',low?'asc':'desc').limit(n).get().then(function(s){var l=[];s.forEach(function(d){var x=d.data(),av=null;if(!(x.v>0))return;try{av=x.av?JSON.parse(x.av):null}catch(e){}l.push({uid:'g:'+d.id,inv:1,id:d.id,board:board,n:clean(x.n)||'Invité',av:av,v:x.v})});return l}).catch(function(){return []})}
  /* comptes et invités ensemble ; un invité qui porte le pseudo d'un compte du tableau est caché (même joueur, ou quelqu'un qui se fait passer pour lui) */
  function mix(a,g,low,n){var names={};a.forEach(function(r){names[String(r.n).toLowerCase()]=1});
    return a.concat(g.filter(function(r){return !names[r.n.toLowerCase()]})).sort(function(x,y){return low?x.v-y.v:y.v-x.v}).slice(0,n)}
  function myId(){var C=cloud();return C?C.user.uid:isGuest()?'g:'+gid():''}
  function isAdm(){var C=cloud(),a=PP.site&&PP.site.adm;return !!(C&&a&&a.indexOf(C.user.uid)>=0)}
  function tag(r){return r.inv?'<i class="lb-inv">invité</i>'+(isAdm()?'<button type="button" class="lb-del" data-del="'+esc(r.id)+'" title="Admin : retirer ce record" aria-label="Retirer le record de '+esc(r.n)+'">×</button>':''):''}

  function load(b){if(cache[b.id]&&Date.now()-cache[b.id].t<30000)return Promise.resolve(cache[b.id].rows);var C=PP.cloud;if(!C||!C.db)return Promise.reject('off');
    var fp=new firebase.firestore.FieldPath('rec',b.id);
    return Promise.all([C.db.collection('profiles').orderBy(fp,b.low?'asc':'desc').limit(10).get(),guests(b.id,b.low,10)]).then(function(R){var rows=[];R[0].forEach(function(d){var x=d.data();if(x.rec&&x.rec[b.id]>0)rows.push({uid:d.id,n:x.name||'?',av:x.av,v:x.rec[b.id]})});
      rows=mix(rows,R[1],b.low,10);cache[b.id]={t:Date.now(),rows:rows};return rows})}
  function meHtml(b,mine){var h=mine>0?'Ton record : <b>'+fmt(b,mine)+'</b>':'Pas encore de record.';if(cloud())return h;
    if(!isGuest())return h+' · <a href="#account" data-go="account">Connecte-toi</a> pour apparaître dans le classement.';
    return h+'</p><form class="lb-name"><label>Ton pseudo dans le classement <input type="text" maxlength="14" autocomplete="off" value="'+esc(gname()).replace(/"/g,'&quot;')+'"></label><button type="submit">Changer</button></form><p class="lb-me">Sans compte, ton record reste lié à ce navigateur. <a href="#account" data-go="account">Crée un compte</a> pour le garder partout.'}
  function render(g){var list=B[g];if(!list||!list.length)return;var view=document.getElementById('v-'+g);if(!view)return;var box=view.querySelector('.lb');
    if(!box){box=document.createElement('section');box.className='lb';var back=view.querySelector('.back');view.insertBefore(box,back||null)}
    if(box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return; /* il est en train d'écrire son pseudo */
    var cur=Math.min(tab[g]||0,list.length-1),b=IDX[list[cur][0]],mine=orig(b.k);
    var tabs=list.length<2?'':list.length>6?'<select class="lb-sel" aria-label="Classement">'+list.map(function(x,i){return '<option value="'+i+'"'+(i===cur?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>':
      '<div class="lb-tabs">'+list.map(function(x,i){return '<button type="button" data-lbt="'+i+'" class="'+(i===cur?'on':'')+'">'+esc(x[1])+'</button>'}).join('')+'</div>';
    box.innerHTML='<div class="lb-head"><h3>Classement</h3>'+tabs+'</div>'+
      '<ol class="lb-list"><li class="lb-wait">Chargement…</li></ol><p class="lb-me">'+meHtml(b,mine)+'</p>';
    box.querySelectorAll('[data-lbt]').forEach(function(x){x.onclick=function(){tab[g]=+x.dataset.lbt;render(g)}});
    var sel=box.querySelector('.lb-sel');if(sel)sel.onchange=function(){tab[g]=+sel.value;render(g)};
    var fo=box.querySelector('.lb-name');if(fo){['keydown','keyup','keypress'].forEach(function(t){fo.addEventListener(t,function(e){e.stopPropagation()})});
      fo.onsubmit=function(e){e.preventDefault();var i=fo.querySelector('input');i.blur();rename(i.value).then(function(n){PP.toast('Tu es « '+n+' » dans les classements','ok');render(g)}).catch(function(m){PP.toast(typeof m==='string'?m:'Impossible de changer le pseudo, réessaie.','warn')})}}
    var me=myId();load(b).then(function(rows){var ol=box.querySelector('.lb-list');if(!ol||tab[g]&&tab[g]!==cur)return;if(!rows.length){ol.innerHTML='<li class="lb-wait">Personne pour l\'instant : sois le premier !</li>';return}
      function pic(r,s,c){try{if(r.av&&PP.perso&&PP.perso.img)return PP.perso.img(r.av,s,c)}catch(e){}return '<span class="'+c+' lb-nopic"></span>'}
      /* podium : 2e à gauche, 1er au centre (plus haut), 3e à droite */
      var pod=[1,0,2].map(function(i){var r=rows[i];if(!r)return '<div class="lb-step p'+(i+1)+' empty"></div>';
        return '<div class="lb-step p'+(i+1)+(r.uid===me?' me':'')+'">'+pic(r,64,'lb-ppic')+'<span class="lb-pn">'+esc(r.n)+'</span>'+tag(r)+'<b>'+fmt(b,r.v)+'</b><div class="lb-block"><span>'+(i+1)+'</span></div></div>'}).join('');
      var pd=box.querySelector('.lb-podium');if(!pd){pd=document.createElement('div');pd.className='lb-podium';ol.parentNode.insertBefore(pd,ol)}pd.innerHTML=pod;
      var rest=rows.slice(3);
      ol.innerHTML=rest.length?rest.map(function(r,j){var i=j+3;return '<li class="'+(r.uid===me?'me':'')+'"><span class="lb-r">'+(i+1)+'</span>'+pic(r,30,'lb-pic')+'<span class="lb-n">'+esc(r.n)+'</span>'+tag(r)+'<b>'+fmt(b,r.v)+'</b></li>'}).join(''):'';
      box.querySelectorAll('[data-del]').forEach(function(x){x.onclick=function(){if(!x._ok){x._ok=1;x.textContent='Retirer ?';return}
        col(b.id).doc(x.dataset.del).delete().then(function(){delete cache[b.id];PP.toast('Record retiré','ok');render(g)}).catch(function(){PP.toast('Refusé par la base','warn')})}})})
      .catch(function(){var ol=box.querySelector('.lb-list');if(ol)ol.innerHTML='<li class="lb-wait">Classement indisponible pour l\'instant.</li>'})}
  document.addEventListener('pp-go',function(e){var g=e.detail;if(B[g])setTimeout(function(){render(g)},60)});
  if(PP.cloud&&PP.cloud.whenReady)PP.cloud.whenReady(function(){var g=PP.cur&&PP.cur();if(B[g])render(g)});
  /* classements ajoutés après coup (mini-jeux, voir aventure.js) : ils ne comptent pas dans le podium de la semaine */
  function add(g,l){if(B[g])return;B[g]=l;l.forEach(function(b){IDX[b[0]]={g:g,k:b[0],n:b[1],low:!!b[2],f:b[3],id:b[0].replace(/[^a-z0-9]/gi,'_')}});if(PP.cur&&PP.cur()===g)render(g)}
  PP.lb={render:render,boards:B,add:add,idx:IDX,fmt:fmt,load:load,guest:guest,guests:guests,mix:mix,myId:myId,isGuest:isGuest,guestName:gname,sent:sent};
})();
