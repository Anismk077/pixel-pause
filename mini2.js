/* Pixel Pause — mini-jeux, lot 2 */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function act(k){return k==='Space'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'||k==='Enter'}
  /* mots français (sans accents) pour les jeux de lettres */
  var W5='ARBRE AVION BALLE BANDE BARBE BLANC BOIRE BOITE BOUCHE BRUIT CABLE CADRE CALME CANNE CARTE CHAMP CHANT CHAUD CHIEN CHOSE CIDRE CLOWN COEUR CORDE COUPE COURS CRABE CREME CRISE DANSE DOIGT DRAME ECRAN EPICE ETANG FABLE FARCE FERME FIBRE FILLE FLEUR FORET FORGE FOULE FRAIS FRUIT GALET GARDE GLACE GLOBE GOMME GRAIN GRAVE GROTTE GUIDE HERBE HOMME HOTEL IMAGE JAUNE JOUET JUPON LAPIN LARGE LIVRE LOUPE LUNDI MAGIE MAIRE MARGE MELON METRO MIEUX MONDE MOTEUR NEIGE NUAGE OCEAN OLIVE ONGLE ORAGE PAIRE PARC PATTE PEINE PERLE PHARE PIANO PIERRE PISTE PLAGE PLUIE POCHE POIRE POMME PORTE POULE PRISE QUAI RADIO RAPIDE REGLE REINE RICHE ROBOT ROCHE ROUGE ROUTE SABLE SALON SAUCE SINGE SOLDE SOUPE SPORT STYLO SUCRE TABLE TACHE TARTE TEMPS TERRE TIGRE TITRE TOMBE TRAIN TRESOR TROU TUILE USINE VAGUE VALSE VELO VERRE VIANDE VILLE VOILE ZEBRE'.split(' ').filter(function(w){return w.length===5});
  var WL='ORDINATEUR CHOCOLAT MONTAGNE ELEPHANT GIRAFE PAPILLON TELEPHONE BOULANGERIE FROMAGE DINOSAURE ASTRONAUTE CROISSANT BIBLIOTHEQUE PARAPLUIE HELICOPTERE TROMPETTE KANGOUROU CHAMPIGNON CALENDRIER PINGOUIN TOURNEVIS AQUARIUM VOLCAN BOUSSOLE CHATEAU CERISE TORTUE AVENTURE PYRAMIDE MAGICIEN SQUELETTE CRAYON PISCINE MOUSTACHE CARNAVAL HAMBURGER TRACTEUR VAMPIRE LABYRINTHE CITROUILLE MANETTE CLAVIER SERPENT HORLOGE BALANCOIRE ESCARGOT FUSEE PIRATE JUNGLE'.split(' ');
  /* site dans une autre langue que le français : mots anglais et clavier QWERTY */
  var ENG=PP.lang&&PP.lang!=='fr',KX=ENG?212:180;
  if(ENG){W5='APPLE BEACH BIRDS BLACK BOARD BRAIN BRAVE BREAD BRICK BRUSH CABIN CANDY CHAIR CHESS CLOCK CLOUD CROWN DANCE DREAM DRESS EAGLE EARTH FAIRY FIELD FLAME FLOOR FRESH FRUIT GHOST GLASS GLOVE GRAPE GRASS GREEN HAPPY HEART HONEY HORSE HOUSE JUICE KNIFE LAUGH LEMON LIGHT LUCKY MAGIC MONEY MOUSE MOUTH MUSIC NIGHT OCEAN ONION PAINT PARTY PEACH PHONE PLANT PLATE QUEEN QUICK RIVER ROBOT ROUND SHARK SHEEP SHELL SHIRT SKATE SLEEP SMILE SNAKE SPACE SPOON STONE STORM SUGAR SWEET SWORD TIGER TOAST TOWER TRAIN TREES TRUCK WATER WHALE WHEEL WHITE WITCH WORLD YOUNG ZEBRA'.split(' ');
    WL='COMPUTER CHOCOLATE MOUNTAIN ELEPHANT GIRAFFE BUTTERFLY TELEPHONE BAKERY CHEESE DINOSAUR ASTRONAUT LIBRARY UMBRELLA HELICOPTER TRUMPET KANGAROO MUSHROOM CALENDAR PENGUIN AQUARIUM VOLCANO COMPASS CASTLE CHERRY TURTLE ADVENTURE PYRAMID MAGICIAN SKELETON PENCIL HAMBURGER TRACTOR VAMPIRE PUMPKIN KEYBOARD'.split(' ');
    if(window.PP_LANGUE)PP_LANGUE.libre([W5,WL])}
  /* clavier à l'écran partagé : renvoie la lettre cliquée */
  var KB=ENG?['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']:['AZERTYUIOP','QSDFGHJKLM','WXCVBN'];
  function kbDraw(g,y0,state){KB.forEach(function(r,j){r.split('').forEach(function(ch,i){var x=W/2-r.length*29+i*58,y=y0+j*52,st=state&&state[ch];K.box(g,x+3,y,52,44,st==='ok'?GRN:st==='mid'?YEL:st==='no'?'#4a4540':CR,INK,2,6);K.txt(g,ch,x+29,y+23,24,st==='no'?'#8a8378':INK)})})}
  function kbHit(x,y,y0){for(var j=0;j<3;j++){var r=KB[j];for(var i=0;i<r.length;i++){var bx=W/2-r.length*29+i*58,by=y0+j*52;if(x>bx&&x<bx+56&&y>by&&y<by+44)return r[i]}}return null}
  function letter(e){var k=e&&e.key;if(!k||k.length!==1)return null;k=k.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();return /^[A-Z]$/.test(k)?k:null}

  /* ===== 19. COMPTE VITE ===== */
  function knew(S){var n=K.ri(3,6+Math.min(14,S.score*2));S.n=n;S.d=[];for(var i=0;i<n;i++){var x,y,ok,tr=0;do{x=K.rnd(100,W-100);y=K.rnd(60,330);ok=S.d.every(function(p){return K.dist(x,y,p[0],p[1])>44});tr++}while(!ok&&tr<50);S.d.push([x,y])}
    S.show=Math.max(.5,1.4-S.score*.05);var ch=[n];while(ch.length<4){var f=n+K.pick([-3,-2,-1,1,2,3]);if(f>0&&ch.indexOf(f)<0)ch.push(f)}S.ch=K.shuffle(ch)}
  /* mjcompte retiré (v-tri) */
  function kans(S,i){if(S.show>0)return;if(S.ch[i]===S.n){S.add(1);K.sfx('pickup');knew(S)}else{S.C.shake(6);S.end('C\'était <b>'+S.n+'</b>. Bonnes réponses : <b>'+S.score+'</b>')}}

  /* Bûche : refait dans buche.js */

  /* ===== 27. PENDU ===== */
  function pnew(S){S.w=K.pick(WL);S.g={};S.miss=0}
  /* mjpendu retiré (v-tri) */
  function pguess(S,l){if(S.wait>0||S.g[l])return;S.g[l]=1;if(S.w.indexOf(l)<0){S.miss++;K.sfx('hurt');if(S.miss>=7){S.wait=99;setTimeout(function(){S.end('Le mot était <b>'+S.w+'</b>. Mots trouvés : <b>'+S.score+'</b>')},1200)}}else{K.sfx('hit');if(S.w.split('').every(function(c){return S.g[c]})){S.add(1);S.C.win();K.sfx('win');S.C.pop('Trouvé !');S.wait=1.2}}}

  /* Mot mystère : refait dans mot.js */
  /* ===== 29. ANAGRAMMES ===== */
  function anew(S){var w;do{w=K.pick(W5.concat(WL.filter(function(x){return x.length<=8})))}while(w===S.w);S.w=w;var m;do{m=K.shuffle(w.split('')).join('')}while(m===w);S.mix=m;S.cur=''}
  /* mjanagramme retiré (v-tri) */
  function acheck(S){if(S.cur===S.w){S.add(1);K.sfx('pickup');anew(S)}else if(S.cur.length===S.w.length){S.fl=.3;K.sfx('hurt');S.cur=''}}

  /* ===== 30. HÉLICO : la grotte ===== */
  /* mjhelico retiré (v-tri) */
})();
