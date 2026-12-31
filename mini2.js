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

  /* ===== 25. BÛCHE : lance les couteaux ===== */
  function blv(S){S.ang=0;S.k=[];S.left=5+Math.min(5,S.lv);S.vs=1.5+S.lv*.3;S.dir=1;var n=Math.min(4,Math.floor(S.lv/2));for(var i=0;i<n;i++)S.k.push(i*6.283/n+K.rnd(.3))}
  PP.mini({id:'mjbuche',intro:'La bûche tourne. Plante tous tes couteaux dedans sans toucher ceux déjà plantés.',keys:'<kbd>Espace</kbd> ou clic : lancer',
    init:function(S){S.lv=1;S.fly=null;blv(S)},
    hud:function(S){return '<span>Niveau <b>'+S.lv+'</b></span><span>Couteaux <b>'+S.left+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){if(S.lv>2&&Math.random()<dt*.4)S.dir=-S.dir;S.ang+=S.vs*S.dir*dt*(1+.4*Math.sin(S.t*2));
      if(S.fly){S.fly.y-=1600*dt;if(S.fly.y<=314){var hit=-S.ang,bad=S.k.some(function(k){var d=Math.abs(((k-hit)%6.283+9.42)%6.283-3.14);return d<.16});S.fly=null;
        if(bad){K.sfx('crash');S.C.shake(10);S.end('Niveau <b>'+S.lv+'</b> · score <b>'+S.score+'</b>');return}S.k.push(hit);S.add(1);K.sfx('hit');S.left--;if(S.left<=0){S.lv++;S.add(10);K.sfx('win');S.C.pop('Niveau '+S.lv);K.burst(S,W/2,190,'#8a5a3a',40,300);blv(S)}}}},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter')&&!S.fly)S.fly={y:500}},
    mouse:function(S,t){if(t==='down'&&!S.fly)S.fly={y:500}},
    draw:function(S,g){K.bg(g,'#2b2622');g.save();g.translate(W/2,190);g.rotate(S.ang);S.k.forEach(function(k){g.save();g.rotate(k);knife(g,0,90+34);g.restore()});K.circ(g,0,0,90,'#a8723a',INK,4);K.circ(g,0,0,60,null,'#8a5a3a',3);K.circ(g,0,0,30,null,'#8a5a3a',3);g.restore();
      if(S.fly){g.save();g.translate(W/2,S.fly.y);knife(g,0,0);g.restore()}else{g.save();g.translate(W/2,500);knife(g,0,0);g.restore()}for(var i=0;i<S.left;i++)K.box(g,30,500-i*22,10,16,CR)}});
  function knife(g,x,y){K.box(g,x-5,y-34,10,40,'#d0d0d0',INK,2);K.box(g,x-6,y+6,12,30,RED,INK,2,3)}

  /* ===== 26. SUDOKU ===== */
  function sgen(holes){var b=new Array(81).fill(0);function ok(i,v){var r=Math.floor(i/9),c=i%9;for(var k=0;k<9;k++){if(b[r*9+k]===v||b[k*9+c]===v)return false}var br=r-r%3,bc=c-c%3;for(var a=0;a<3;a++)for(var d=0;d<3;d++)if(b[(br+a)*9+bc+d]===v)return false;return true}
    function fill(i){if(i===81)return true;var vs=K.shuffle([1,2,3,4,5,6,7,8,9]);for(var j=0;j<9;j++){if(ok(i,vs[j])){b[i]=vs[j];if(fill(i+1))return true}}b[i]=0;return false}fill(0);var sol=b.slice(),idx=K.shuffle(Array.from({length:81},function(_,i){return i}));for(var h=0;h<holes;h++)b[idx[h]]=0;return {p:b,s:sol}}
  PP.mini({id:'mjsudoku',low:true,intro:function(m){return 'Remplis la grille : chaque ligne, colonne et carré de 3×3 contient les chiffres 1 à 9 une seule fois. Le record est le temps le plus court (secondes).'},keys:'Clic sur une case puis <kbd>1</kbd>–<kbd>9</kbd> (ou le pavé à droite) · <kbd>0</kbd>/<kbd>Suppr</kbd> efface · flèches pour bouger',
    recKey:function(S){return S.mode},
    init:function(S){var g=sgen({facile:36,solo:46,dur:54}[S.mode]||46);S.p=g.p;S.sol=g.s;S.fix=g.p.map(function(v){return v>0});S.sel=40;S.err=0},
    hud:function(S){return '<span>Temps <b>'+Math.floor(S.t)+' s</b></span><span>Erreurs <b>'+S.err+'</b></span>'},
    key:function(S,k,down){if(!down)return;var m=/^(Digit|Numpad)([0-9])$/.exec(k);if(m)sset(S,+m[2]);if(k==='Backspace'||k==='Delete')sset(S,0);var d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[k];if(d){var n=S.sel+d;if(n>=0&&n<81)S.sel=n}},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=Math.floor((x-200)/54),r=Math.floor((y-27)/54);if(c>=0&&c<9&&r>=0&&r<9){S.sel=r*9+c;return}if(x>720&&x<900&&y>100&&y<430){var i=Math.floor((y-100)/110)*3+Math.floor((x-720)/60)+1;if(i>=1&&i<=9)sset(S,i)}if(x>720&&x<900&&y>440&&y<500)sset(S,0)},
    draw:function(S,g){K.bg(g,'#2b2622');K.box(g,200,27,486,486,CR,null);var sr=Math.floor(S.sel/9),sc=S.sel%9,sv=S.p[S.sel];
      for(var i=0;i<81;i++){var r=Math.floor(i/9),c=i%9,x=200+c*54,y=27+r*54;if(r===sr||c===sc)K.box(g,x,y,54,54,'#e6dccb');if(sv&&S.p[i]===sv)K.box(g,x,y,54,54,'#f3e3a0');if(i===S.sel)K.box(g,x,y,54,54,YEL);if(S.p[i])K.txt(g,String(S.p[i]),x+27,y+29,32,S.fix[i]?INK:S.p[i]===S.sol[i]?'#2d5aa0':RED)}
      for(var k=0;k<=9;k++){var lw=k%3?1:4;K.line(g,200+k*54,27,200+k*54,513,INK,lw);K.line(g,200,27+k*54,686,27+k*54,INK,lw)}
      for(var n=1;n<=9;n++){var bx=720+((n-1)%3)*60,by=100+Math.floor((n-1)/3)*110;K.box(g,bx,by,54,100,CR,INK,2,8);K.txt(g,String(n),bx+27,by+52,36,INK)}K.box(g,720,440,174,54,'#4a4540',CR,2,8);K.mono(g,'EFFACER',807,467,16,CR)}});
  function sset(S,v){if(S.fix[S.sel])return;S.p[S.sel]=v;if(v&&v!==S.sol[S.sel]){S.err++;K.sfx('hurt')}else K.sfx('ui');for(var i=0;i<81;i++)if(S.p[i]!==S.sol[i])return;S.score=Math.round(S.t);S.win('Grille terminée en <b>'+Math.floor(S.t/60)+' min '+Math.round(S.t%60)+' s</b> avec '+S.err+' erreur(s).')}

  /* ===== 27. PENDU ===== */
  function pnew(S){S.w=K.pick(WL);S.g={};S.miss=0}
  /* mjpendu retiré (v-tri) */
  function pguess(S,l){if(S.wait>0||S.g[l])return;S.g[l]=1;if(S.w.indexOf(l)<0){S.miss++;K.sfx('hurt');if(S.miss>=7){S.wait=99;setTimeout(function(){S.end('Le mot était <b>'+S.w+'</b>. Mots trouvés : <b>'+S.score+'</b>')},1200)}}else{K.sfx('hit');if(S.w.split('').every(function(c){return S.g[c]})){S.add(1);S.C.win();K.sfx('win');S.C.pop('Trouvé !');S.wait=1.2}}}

  /* ===== 28. MOT MYSTÈRE (5 lettres) ===== */
  function mnew(S){S.w=K.pick(W5);S.rows=[];S.cur='';S.st={}}
  PP.mini({id:'mjmot',intro:'Trouve le mot de 5 lettres en 6 essais. Vert : bonne lettre bien placée. Jaune : bonne lettre mal placée. Le score compte les mots trouvés d\'affilée.',keys:'Tape au clavier · <kbd>Entrée</kbd> valider · <kbd>⌫</kbd> effacer',
    init:function(S){mnew(S);S.wait=0;S.msg=''},
    hud:function(S){return '<span>Mots trouvés <b>'+S.score+'</b></span><span>Essai <b>'+Math.min(6,S.rows.length+1)+' / 6</b></span>'+(S.msg?'<span>'+S.msg+'</span>':'')},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){mnew(S);S.msg=''}}},
    key:function(S,k,down,C,e){if(!down||S.wait>0)return;var l=letter(e);if(l&&S.cur.length<5)S.cur+=l;if(k==='Backspace')S.cur=S.cur.slice(0,-1);if(k==='Enter'||k==='NumpadEnter')msub(S)},
    mouse:function(S,t,x,y){if(t!=='down'||S.wait>0)return;var l=kbHit(x,y,380);if(l&&S.cur.length<5)S.cur+=l;if(y>484&&y<540&&x>W/2+KX&&x<W/2+KX+120){msub(S)}if(y>484&&x>W/2-KX-120&&x<W/2-KX)S.cur=S.cur.slice(0,-1)},
    draw:function(S,g){K.bg(g,'#2b2622');for(var r=0;r<6;r++){var row=S.rows[r],word=row?row.w:r===S.rows.length?S.cur:'';for(var i=0;i<5;i++){var x=W/2-145+i*58,y=12+r*58,c=row?row.c[i]:null;K.box(g,x,y,52,52,c==='ok'?GRN:c==='mid'?YEL:c==='no'?'#4a4540':'#3a332c',CR,2,6);if(word[i])K.txt(g,word[i],x+26,y+28,30,c==='no'?CR:c?INK:CR)}}
      kbDraw(g,380,S.st);K.box(g,W/2-KX-120,484,120,44,'#4a4540',CR,2,6);K.mono(g,'EFFACER',W/2-KX-60,506,14,CR);K.box(g,W/2+KX,484,120,44,RED,CR,2,6);K.mono(g,'VALIDER',W/2+KX+60,506,14,CR)}});
  function msub(S){if(S.cur.length<5){S.msg='5 lettres !';return}var w=S.w,c=[],rest={};for(var i=0;i<5;i++){if(S.cur[i]===w[i])c[i]='ok';else rest[w[i]]=(rest[w[i]]||0)+1}
    for(i=0;i<5;i++){if(c[i])continue;var l=S.cur[i];if(rest[l]){c[i]='mid';rest[l]--}else c[i]='no'}for(i=0;i<5;i++){var L=S.cur[i],o=S.st[L];if(c[i]==='ok'||(c[i]==='mid'&&o!=='ok')||!o)S.st[L]=c[i]}
    S.rows.push({w:S.cur,c:c});var won=S.cur===w;S.cur='';S.msg='';if(won){S.add(1);S.C.win();K.sfx('win');S.C.pop('Bravo !');S.wait=1.4}else if(S.rows.length>=6){K.sfx('lose');S.wait=99;setTimeout(function(){S.end('Le mot était <b>'+w+'</b>. Mots trouvés : <b>'+S.score+'</b>')},800)}else K.sfx('ui')}

  /* ===== 29. ANAGRAMMES ===== */
  function anew(S){var w;do{w=K.pick(W5.concat(WL.filter(function(x){return x.length<=8})))}while(w===S.w);S.w=w;var m;do{m=K.shuffle(w.split('')).join('')}while(m===w);S.mix=m;S.cur=''}
  /* mjanagramme retiré (v-tri) */
  function acheck(S){if(S.cur===S.w){S.add(1);K.sfx('pickup');anew(S)}else if(S.cur.length===S.w.length){S.fl=.3;K.sfx('hurt');S.cur=''}}

  /* ===== 30. HÉLICO : la grotte ===== */
  /* mjhelico retiré (v-tri) */
})();
