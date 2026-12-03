/* Pixel Pause — mini-jeux, lot 2 */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function act(k){return k==='Space'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'||k==='Enter'}
  /* mots français (sans accents) pour les jeux de lettres */
  var W5='ARBRE AVION BALLE BANDE BARBE BLANC BOIRE BOITE BOUCHE BRUIT CABLE CADRE CALME CANNE CARTE CHAMP CHANT CHAUD CHIEN CHOSE CIDRE CLOWN COEUR CORDE COUPE COURS CRABE CREME CRISE DANSE DOIGT DRAME ECRAN EPICE ETANG FABLE FARCE FERME FIBRE FILLE FLEUR FORET FORGE FOULE FRAIS FRUIT GALET GARDE GLACE GLOBE GOMME GRAIN GRAVE GROTTE GUIDE HERBE HOMME HOTEL IMAGE JAUNE JOUET JUPON LAPIN LARGE LIVRE LOUPE LUNDI MAGIE MAIRE MARGE MELON METRO MIEUX MONDE MOTEUR NEIGE NUAGE OCEAN OLIVE ONGLE ORAGE PAIRE PARC PATTE PEINE PERLE PHARE PIANO PIERRE PISTE PLAGE PLUIE POCHE POIRE POMME PORTE POULE PRISE QUAI RADIO RAPIDE REGLE REINE RICHE ROBOT ROCHE ROUGE ROUTE SABLE SALON SAUCE SINGE SOLDE SOUPE SPORT STYLO SUCRE TABLE TACHE TARTE TEMPS TERRE TIGRE TITRE TOMBE TRAIN TRESOR TROU TUILE USINE VAGUE VALSE VELO VERRE VIANDE VILLE VOILE ZEBRE'.split(' ').filter(function(w){return w.length===5});
  var WL='ORDINATEUR CHOCOLAT MONTAGNE ELEPHANT GIRAFE PAPILLON TELEPHONE BOULANGERIE FROMAGE DINOSAURE ASTRONAUTE CROISSANT BIBLIOTHEQUE PARAPLUIE HELICOPTERE TROMPETTE KANGOUROU CHAMPIGNON CALENDRIER PINGOUIN TOURNEVIS AQUARIUM VOLCAN BOUSSOLE CHATEAU CERISE TORTUE AVENTURE PYRAMIDE MAGICIEN SQUELETTE CRAYON PISCINE MOUSTACHE CARNAVAL HAMBURGER TRACTEUR VAMPIRE LABYRINTHE CITROUILLE MANETTE CLAVIER SERPENT HORLOGE BALANCOIRE ESCARGOT FUSEE PIRATE JUNGLE'.split(' ');
  /* clavier à l'écran partagé : renvoie la lettre cliquée */
  var KB=['AZERTYUIOP','QSDFGHJKLM','WXCVBN'];
  function kbDraw(g,y0,state){KB.forEach(function(r,j){r.split('').forEach(function(ch,i){var x=W/2-r.length*29+i*58,y=y0+j*52,st=state&&state[ch];K.box(g,x+3,y,52,44,st==='ok'?GRN:st==='mid'?YEL:st==='no'?'#4a4540':CR,INK,2,6);K.txt(g,ch,x+29,y+23,24,st==='no'?'#8a8378':INK)})})}
  function kbHit(x,y,y0){for(var j=0;j<3;j++){var r=KB[j];for(var i=0;i<r.length;i++){var bx=W/2-r.length*29+i*58,by=y0+j*52;if(x>bx&&x<bx+56&&y>by&&y<by+44)return r[i]}}return null}
  function letter(e){var k=e&&e.key;if(!k||k.length!==1)return null;k=k.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();return /^[A-Z]$/.test(k)?k:null}

  /* ===== 16. SAUTE-HAIES ===== */
  PP.mini({id:'mjhaies',intro:'Ton coureur avance tout seul, de plus en plus vite. Saute par-dessus les haies et baisse-toi sous les oiseaux.',keys:'<kbd>Espace</kbd> ou <kbd>↑</kbd> sauter · <kbd>↓</kbd> se baisser · clic = sauter',
    init:function(S){S.y=0;S.vy=0;S.ob=[];S.sp=360;S.next=1;S.x=0;S.duck=false},
    step:function(S,C,dt){S.sp+=dt*8;S.x+=S.sp*dt;S.duck=!!(C.keys.ArrowDown||C.keys.KeyS)&&S.y===0;S.vy-=2200*dt;S.y=Math.max(0,S.y+S.vy*dt);if(S.y===0)S.vy=0;
      S.next-=dt;if(S.next<=0){S.next=K.rnd(.7,1.5)*420/S.sp;var bird=S.x>1500&&Math.random()<.3;S.ob.push({x:W+30,b:bird,h:bird?0:K.ri(40,70)})}
      var me={x:150,y:420-(S.duck?30:62)-S.y,w:32,h:S.duck?30:62};S.ob=S.ob.filter(function(o){o.x-=S.sp*dt;var r=o.b?{x:o.x-20,y:335,w:40,h:28}:{x:o.x-8,y:420-o.h,w:16,h:o.h};if(K.hit(me,r)){K.sfx('crash');C.shake(8);S.end('Distance <b>'+S.score+'</b> m')}return o.x>-50});S.score=Math.floor(S.x/30)},
    key:function(S,k,down){if(down&&act(k)&&S.y===0){S.vy=760;K.sfx('ui')}},
    mouse:function(S,t){if(t==='down'&&S.y===0){S.vy=760;K.sfx('ui')}},
    draw:function(S,g){K.bg(g,'#f1ece2');K.box(g,0,420,W,120,'#c8b89a');for(var i=0;i<20;i++){var x=((i*80-S.x*.9)%W+W)%W;K.line(g,x,440,x+30,440,'#a8987a',3)}
      S.ob.forEach(function(o){if(o.b){var f=Math.sin(S.t*14)*10;K.circ(g,o.x,349,12,INK);K.line(g,o.x-4,347,o.x-22,337+f,INK,4);K.line(g,o.x+4,347,o.x+22,337+f,INK,4)}else{K.box(g,o.x-20,420-o.h,40,8,RED,INK,2);K.line(g,o.x-16,420-o.h,o.x-16,420,INK,4);K.line(g,o.x+16,420-o.h,o.x+16,420,INK,4)}});
      var y=420-S.y,h=S.duck?30:62,ph=S.y?0:Math.sin(S.t*16);K.box(g,150,y-h,32,h-18,BLU,INK,3,6);K.circ(g,166,y-h-10,11,'#d9a47a',INK,3);K.line(g,158,y-18,150+ph*10,y,INK,5);K.line(g,174,y-18,180-ph*10,y,INK,5)}});

  /* ===== 17. PILE À 10 SECONDES ===== */
  PP.mini({id:'mjchrono',low:true,intro:'Lance le chrono et arrête-le pile à 10,00 secondes. Le chrono disparaît après 3 secondes ! 5 essais : le record est l\'écart total le plus petit (en centièmes).',keys:'<kbd>Espace</kbd> ou clic : lancer / arrêter',
    init:function(S){S.r=0;S.run=false;S.v=0;S.res=[];S.msg='Appuie pour lancer'},
    hud:function(S){return '<span>Essai <b>'+Math.min(5,S.r+1)+' / 5</b></span><span>Écart total <b>'+(S.score/100).toFixed(2)+' s</b></span>'},
    step:function(S,C,dt){if(S.run)S.v+=dt},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))cpress(S)},
    mouse:function(S,t){if(t==='down')cpress(S)},
    draw:function(S,g){K.bg(g,INK);var show=!S.run||S.v<3;K.txt(g,show?S.v.toFixed(2):'?.??',W/2,220,170,S.run?CR:YEL);K.mono(g,S.msg,W/2,360,22,CR);S.res.forEach(function(r,i){K.mono(g,(i+1)+'. '+r.toFixed(2)+' s ('+(r>=10?'+':'')+(r-10).toFixed(2)+')',W/2,410+i*24,16,Math.abs(r-10)<.1?GRN:'#a39b8c')})}});
  function cpress(S){if(S.r>=5)return;if(!S.run){S.run=true;S.v=0;S.msg='Arrête à 10,00 !';K.sfx('count')}else{S.run=false;S.res.push(S.v);var e=Math.round(Math.abs(S.v-10)*100);S.score+=e;S.r++;S.msg=e<5?'Parfait !':e<30?'Pas mal':'Raté…';K.sfx(e<10?'pickup':'ui');if(S.r>=5)setTimeout(function(){S.end('Écart total : <b>'+(S.score/100).toFixed(2)+' s</b>')},900)}}

  /* ===== 18. BONNE COULEUR (le mot ment) ===== */
  var CN=[['ROUGE',RED],['JAUNE',YEL],['VERT',GRN],['BLEU',BLU]];
  function snew(S){S.w=K.ri(0,3);do{S.c=K.ri(0,3)}while(S.c===S.w&&Math.random()<.8)}
  PP.mini({id:'mjcouleur',intro:'Un mot de couleur apparaît, écrit dans une autre couleur. Clique la couleur de l\'<b>encre</b>, pas le mot ! 45 secondes, une erreur = −2.',keys:'<kbd>1</kbd> rouge · <kbd>2</kbd> jaune · <kbd>3</kbd> vert · <kbd>4</kbd> bleu, ou clic',
    init:function(S){snew(S);S.fl=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,45-S.t).toFixed(0)+'</b></span>'},
    step:function(S){if(S.fl>0)S.fl-=.016;if(S.t>=45)S.end()},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-4])$/.exec(k);if(down&&m)sans(S,+m[2]-1)},
    mouse:function(S,t,x,y){if(t==='down'&&y>380)sans(S,K.clamp(Math.floor((x-80)/200),0,3))},
    draw:function(S,g){K.bg(g,S.fl>0?(S.ok?'#1f3a2a':'#4a1a14'):'#2b2622');K.txt(g,CN[S.w][0],W/2,200,130,CN[S.c][1]);CN.forEach(function(c,i){K.box(g,90+i*200,390,180,110,c[1],CR,3,12);K.mono(g,String(i+1),110+i*200,410,16,INK)})}});
  function sans(S,i){if(i===S.c){S.add(1);S.ok=true;K.sfx('hit')}else{S.score=Math.max(0,S.score-2);S.ok=false;K.sfx('hurt')}S.fl=.15;snew(S)}

  /* ===== 19. COMPTE VITE ===== */
  function knew(S){var n=K.ri(3,6+Math.min(14,S.score*2));S.n=n;S.d=[];for(var i=0;i<n;i++){var x,y,ok,tr=0;do{x=K.rnd(100,W-100);y=K.rnd(60,330);ok=S.d.every(function(p){return K.dist(x,y,p[0],p[1])>44});tr++}while(!ok&&tr<50);S.d.push([x,y])}
    S.show=Math.max(.5,1.4-S.score*.05);var ch=[n];while(ch.length<4){var f=n+K.pick([-3,-2,-1,1,2,3]);if(f>0&&ch.indexOf(f)<0)ch.push(f)}S.ch=K.shuffle(ch)}
  PP.mini({id:'mjcompte',intro:'Des points s\'affichent une fraction de seconde. Combien y en avait-il ? Une erreur et c\'est fini.',keys:'<kbd>1</kbd> à <kbd>4</kbd> ou clic',
    init:function(S){knew(S)},
    step:function(S,C,dt){S.show-=dt},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-4])$/.exec(k);if(down&&m)kans(S,+m[2]-1)},
    mouse:function(S,t,x,y){if(t==='down'&&y>390)kans(S,K.clamp(Math.floor((x-80)/200),0,3))},
    draw:function(S,g){K.bg(g,'#1d2a3a');if(S.show>0)S.d.forEach(function(p){K.circ(g,p[0],p[1],16,YEL,INK,2)});else K.txt(g,'Combien ?',W/2,200,80,CR);S.ch.forEach(function(v,i){K.box(g,90+i*200,400,180,100,CR,INK,3,12);K.txt(g,String(v),180+i*200,452,50,INK)})}});
  function kans(S,i){if(S.show>0)return;if(S.ch[i]===S.n){S.add(1);K.sfx('pickup');knew(S)}else{S.C.shake(6);S.end('C\'était <b>'+S.n+'</b>. Bonnes réponses : <b>'+S.score+'</b>')}}

  /* ===== 20. CANON ===== */
  function cnt(S){S.tx=K.rnd(520,900);S.tw=K.rnd(50,90)-S.shot*2;S.wind=K.rnd(-80,80);S.ball=null}
  PP.mini({id:'mjcanon',intro:'10 boulets. Règle l\'angle et la puissance pour toucher la cible, en tenant compte du vent.',keys:'<kbd>↑</kbd><kbd>↓</kbd> angle · <kbd>←</kbd><kbd>→</kbd> puissance · <kbd>Espace</kbd> tirer · ou vise à la souris et clique',
    init:function(S){S.ang=45;S.pw=60;S.shot=0;cnt(S)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Boulet <b>'+Math.min(10,S.shot+1)+' / 10</b></span><span>Angle <b>'+Math.round(S.ang)+'°</b> · Puissance <b>'+Math.round(S.pw)+'</b></span><span>Vent <b>'+(S.wind>0?'→ ':'← ')+Math.abs(Math.round(S.wind/10))+'</b></span>'},
    step:function(S,C,dt){if(!S.ball){S.ang=K.clamp(S.ang+((C.keys.ArrowUp?1:0)-(C.keys.ArrowDown?1:0))*40*dt,5,85);S.pw=K.clamp(S.pw+lr(C)*40*dt,10,100)}else{var b=S.ball;b.vx+=S.wind*dt;b.vy+=500*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.tr.push([b.x,b.y]);
      if(b.y>=460){var d=Math.abs(b.x-S.tx);if(d<S.tw/2){var p=d<S.tw/6?100:50;S.add(p);S.C.pop('+'+p,d<S.tw/6?'#e2361b':null);K.sfx('kill')}else K.sfx('hit');K.burst(S,b.x,460,'#8a6a4a',14);S.shot++;S.ball=null;if(S.shot>=10)S.end();else cnt(S)}else if(b.x>W+100||b.x<-100){S.shot++;S.ball=null;if(S.shot>=10)S.end();else cnt(S)}}},
    key:function(S,k,down){if(down&&k==='Space'&&!S.ball)cfire(S)},
    mouse:function(S,t,x,y){if(S.ball)return;if(t==='move'||t==='down'){var dx=x-80,dy=440-y;S.ang=K.clamp(Math.atan2(dy,dx)*180/Math.PI,5,85);S.pw=K.clamp(Math.hypot(dx,dy)/5,10,100)}if(t==='down')cfire(S)},
    draw:function(S,g){K.bg(g,'#a9d6ef');K.box(g,0,460,W,80,'#6c9a4a');K.box(g,S.tx-S.tw/2,452,S.tw,10,RED,INK,2);K.box(g,S.tx-S.tw/6,452,S.tw/3,10,YEL,INK,2);K.line(g,S.tx,452,S.tx,400,INK,3);g.fillStyle=RED;g.fillRect(S.tx,400,24,16);
      var a=S.ang*Math.PI/180;K.line(g,80,440,80+Math.cos(a)*60,440-Math.sin(a)*60,INK,16);K.circ(g,80,445,22,'#4a4540',INK,3);if(!S.ball){g.setLineDash([6,8]);K.line(g,80,440,80+Math.cos(a)*S.pw*2.2,440-Math.sin(a)*S.pw*2.2,'rgba(20,18,16,.4)',2);g.setLineDash([])}
      if(S.ball){g.strokeStyle='rgba(20,18,16,.3)';g.lineWidth=2;g.beginPath();S.ball.tr.forEach(function(p,i){g[i?'lineTo':'moveTo'](p[0],p[1])});g.stroke();K.circ(g,S.ball.x,S.ball.y,8,INK)}
      for(var i=0;i<5;i++){var wx=((S.t*S.wind*.6+i*220)%1100+1100)%1100-70;K.line(g,wx,60+i*20,wx+40,60+i*20,'rgba(255,255,255,.6)',3)}}});
  function cfire(S){var a=S.ang*Math.PI/180,v=S.pw*8;S.ball={x:80+Math.cos(a)*60,y:440-Math.sin(a)*60,vx:Math.cos(a)*v,vy:-Math.sin(a)*v,tr:[]};K.sfx('shoot')}

  /* ===== 21. BARRAGE : défends ta base ===== */
  PP.mini({id:'mjbarrage',intro:'Des vaisseaux descendent vers ta base. Déplace ta tourelle et tire. Si l\'un d\'eux touche le sol, tu perds une vie (3 vies).',keys:'<kbd>←</kbd><kbd>→</kbd> ou souris · <kbd>Espace</kbd> ou clic maintenu : tirer',
    init:function(S){S.x=W/2;S.e=[];S.b=[];S.cd=0;S.sp=0;S.life=3;S.mx=null;S.fire=false},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var v=lr(C);if(v)S.mx=null;if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-700*dt,700*dt);else S.x+=v*520*dt;S.x=K.clamp(S.x,30,W-30);
      S.cd-=dt;if((C.keys.Space||S.fire)&&S.cd<=0){S.cd=.18;S.b.push({x:S.x,y:H-70});K.sfx('shoot')}
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.35,1.3-S.t/50);var big=Math.random()<.2;S.e.push({x:K.rnd(40,W-40),y:-20,v:K.rnd(50,90)+S.t*1.5,hp:big?3:1,big:big,ph:K.rnd(6)})}
      S.b=S.b.filter(function(b){b.y-=700*dt;return b.y>-10&&!b.dead});
      S.e=S.e.filter(function(e){e.y+=e.v*dt;e.x+=Math.sin(S.t*2+e.ph)*40*dt;var r=e.big?24:16;S.b.forEach(function(b){if(!b.dead&&Math.abs(b.x-e.x)<r&&Math.abs(b.y-e.y)<r){b.dead=true;e.hp--;K.sfx('hit')}});
        if(e.hp<=0){S.add(e.big?30:10);K.burst(S,e.x,e.y,e.big?PUR:GRN,16);return false}if(e.y>H-40){S.life--;C.shake(8);K.sfx('hurt');if(S.life<=0)S.end();return false}return true})},
    mouse:function(S,t,x){if(t==='move'||t==='down')S.mx=x;if(t==='down')S.fire=true;if(t==='up')S.fire=false},
    draw:function(S,g){K.bg(g,'#0e0d12');for(var i=0;i<40;i++)g.fillRect((i*137)%W,(i*71+S.t*20*(1+i%3))%H,2,2);g.fillStyle=CR;
      S.e.forEach(function(e){var r=e.big?24:16;K.box(g,e.x-r,e.y-r*.6,r*2,r*1.2,e.big?PUR:GRN,INK,3,6);K.circ(g,e.x-r/3,e.y,3,INK);K.circ(g,e.x+r/3,e.y,3,INK)});S.b.forEach(function(b){K.box(g,b.x-2,b.y-8,4,14,YEL)});
      K.box(g,0,H-30,W,30,'#2b2622');K.box(g,S.x-26,H-50,52,22,RED,CR,2,6);K.box(g,S.x-5,H-72,10,24,CR)}});

  /* ===== 22. FIL DE FER : main sûre ===== */
  function fpath(S){S.pts=[];var y=H/2;for(var i=0;i<=24;i++){S.pts.push([60+i*35,y]);y=K.clamp(y+K.rnd(-70,70),70,H-70)}S.w=Math.max(18,44-S.lv*4)}
  PP.mini({id:'mjfil',intro:'Pose ta souris sur le rond vert, puis suis le chemin jusqu\'au drapeau sans toucher les bords. Chaque niveau rétrécit le chemin.',keys:'Souris ou doigt',
    init:function(S){S.lv=1;S.on=false;fpath(S)},
    hud:function(S){return '<span>Niveau <b>'+S.lv+'</b></span><span>'+(S.on?'Ne touche pas les bords !':'Va sur le rond vert')+'</span>'},
    mouse:function(S,t,x,y){if(t!=='move'&&t!=='down')return;var p0=S.pts[0];if(!S.on){if(K.dist(x,y,p0[0],p0[1])<S.w*.6){S.on=true;S.max=0;K.sfx('go')}return}
      var best=1e9,seg=0;for(var i=0;i<S.pts.length-1;i++){var a=S.pts[i],b=S.pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t2=K.clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1),d=K.dist(x,y,a[0]+dx*t2,a[1]+dy*t2);if(d<best){best=d;seg=i}}
      if(best>S.w/2){S.C.shake(8);K.sfx('crash');S.end('Tu as touché le bord au niveau <b>'+S.lv+'</b>.');return}if(seg>S.max+2)return;S.max=Math.max(S.max,seg);
      var e=S.pts[S.pts.length-1];if(K.dist(x,y,e[0],e[1])<S.w*.6){S.score=S.lv;S.lv++;S.on=false;K.sfx('win');S.C.pop('Niveau '+S.lv);fpath(S)}},
    draw:function(S,g){K.bg(g,'#2b2622');g.lineCap='round';g.lineJoin='round';g.beginPath();S.pts.forEach(function(p,i){g[i?'lineTo':'moveTo'](p[0],p[1])});g.strokeStyle=RED;g.lineWidth=S.w+8;g.stroke();g.strokeStyle=CR;g.lineWidth=S.w;g.stroke();
      var p0=S.pts[0],e=S.pts[S.pts.length-1];K.circ(g,p0[0],p0[1],S.w*.45,S.on?'#9bd3b0':GRN);K.line(g,e[0],e[1],e[0],e[1]-40,INK,3);g.fillStyle=YEL;g.fillRect(e[0],e[1]-40,24,16)}});

  /* ===== 23. ÉQUILIBRE : garde le bâton debout ===== */
  PP.mini({id:'mjequilibre',intro:'Un bâton tient en équilibre sur ta main. Déplace la main pour qu\'il ne tombe pas. Le vent se lève avec le temps !',keys:'<kbd>←</kbd><kbd>→</kbd> ou la souris',
    init:function(S){S.x=W/2;S.v=0;S.a=.05;S.va=0;S.mx=null},
    step:function(S,C,dt){var acc;var v=lr(C);if(v)S.mx=null;if(S.mx!=null)acc=K.clamp((S.mx-S.x)*30-S.v*8,-3000,3000);else acc=v*1800-S.v*3;S.v+=acc*dt;S.x+=S.v*dt;if(S.x<40||S.x>W-40){S.x=K.clamp(S.x,40,W-40);S.v=0}
      var wind=Math.sin(S.t*.7)*Math.min(2,S.t/20)*.8;S.va+=(5*Math.sin(S.a)-acc/200*Math.cos(S.a)+wind)*dt;S.va*=.995;S.a+=S.va*dt;S.score=Math.floor(S.t*10);
      if(Math.abs(S.a)>1.3){K.sfx('crash');S.end('Tenu <b>'+S.t.toFixed(1)+' s</b>')}},
    mouse:function(S,t,x){if(t==='move')S.mx=x},
    draw:function(S,g){K.bg(g,'#f1ece2');K.box(g,0,470,W,70,'#c8b89a');var L=260,tx=S.x+Math.sin(S.a)*L,ty=440-Math.cos(S.a)*L;K.line(g,S.x,440,tx,ty,'#8a5a3a',12);K.circ(g,tx,ty,14,RED,INK,3);K.box(g,S.x-30,440,60,20,'#d9a47a',INK,3,8);K.line(g,S.x,460,S.x,530,'#d9a47a',16)}});

  /* ===== 24. PÊCHE ===== */
  PP.mini({id:'mjpeche',intro:'60 secondes. Descends ton hameçon et clique (ou Espace) quand un poisson passe dessus pour le ferrer. Les gros poissons sont plus profonds.',keys:'<kbd>↑</kbd><kbd>↓</kbd> ou la souris : profondeur · <kbd>Espace</kbd> ou clic : ferrer',
    init:function(S){S.hy=200;S.f=[];S.sp=0;S.my=null;S.reel=null},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,60-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){S.end();return}if(S.reel){S.reel.y-=300*dt;if(S.reel.y<120){S.add(S.reel.p);S.C.pop('+'+S.reel.p);K.sfx('pickup');S.reel=null}return}
      var v=(C.keys.ArrowDown?1:0)-(C.keys.ArrowUp?1:0);if(v)S.my=null;if(S.my!=null)S.hy+=K.clamp(S.my-S.hy,-400*dt,400*dt);else S.hy+=v*300*dt;S.hy=K.clamp(S.hy,150,510);
      S.sp-=dt;if(S.sp<=0){S.sp=K.rnd(.5,1.1);var y=K.rnd(170,510),sz=y>400?3:y>280?2:1,L=Math.random()<.5;S.f.push({x:L?-40:W+40,y:y,v:(L?1:-1)*K.rnd(80,180)/sz*1.4,s:sz,c:K.pick([ORA,YEL,BLU,PUR]),ph:K.rnd(6)})}
      S.f=S.f.filter(function(f){f.x+=f.v*dt;f.y+=Math.sin(S.t*3+f.ph)*20*dt;return f.x>-80&&f.x<W+80})},
    key:function(S,k,down){if(down&&k==='Space')phook(S)},
    mouse:function(S,t,x,y){if(t==='move')S.my=y;if(t==='down')phook(S)},
    draw:function(S,g){K.bg(g,'#a9d6ef');var gr=g.createLinearGradient(0,140,0,H);gr.addColorStop(0,'#3a8cc4');gr.addColorStop(1,'#123a5a');g.fillStyle=gr;g.fillRect(0,140,W,H);K.box(g,W/2-90,110,140,34,'#8a5a3a',INK,3,8);
      var hy=S.reel?S.reel.y:S.hy;K.line(g,W/2,40,W/2,hy,'rgba(20,18,16,.7)',2);K.line(g,W/2-60,120,W/2,40,'#5b3b22',6);g.beginPath();g.arc(W/2+6,hy,8,0,Math.PI);g.strokeStyle=INK;g.lineWidth=3;g.stroke();
      S.f.forEach(function(f){fishDraw(g,f.x,f.y,f.s*12,f.c,f.v>0)});if(S.reel)fishDraw(g,W/2,S.reel.y+16,S.reel.s*12,S.reel.c,true)}});
  function fishDraw(g,x,y,r,c,R){g.save();g.translate(x,y);if(!R)g.scale(-1,1);g.beginPath();g.ellipse(0,0,r*1.6,r,0,0,6.283);g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.beginPath();g.moveTo(-r*1.4,0);g.lineTo(-r*2.4,-r*.8);g.lineTo(-r*2.4,r*.8);g.closePath();g.fill();g.stroke();K.circ(g,r*.8,-r*.2,r*.18,INK);g.restore()}
  function phook(S){if(S.reel)return;for(var i=0;i<S.f.length;i++){var f=S.f[i];if(Math.abs(f.x-W/2)<f.s*18&&Math.abs(f.y-S.hy)<f.s*14){S.reel={y:S.hy,p:f.s===3?50:f.s===2?25:10,s:f.s,c:f.c};S.f.splice(i,1);K.sfx('hit');return}}K.sfx('ui')}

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
  PP.mini({id:'mjpendu',intro:'Devine le mot lettre par lettre. 7 erreurs et c\'est perdu. Le score compte les mots trouvés d\'affilée.',keys:'Tape les lettres au clavier, ou clique',
    init:function(S){pnew(S);S.wait=0},
    hud:function(S){return '<span>Mots trouvés <b>'+S.score+'</b></span><span>Erreurs <b>'+S.miss+' / 7</b></span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0)pnew(S)}},
    key:function(S,k,down,C,e){var l=letter(e);if(down&&l)pguess(S,l)},
    mouse:function(S,t,x,y){if(t==='down'){var l=kbHit(x,y,380);if(l)pguess(S,l)}},
    draw:function(S,g){K.bg(g,'#f1ece2');var st={};Object.keys(S.g).forEach(function(l){st[l]=S.w.indexOf(l)>=0?'ok':'no'});kbDraw(g,380,st);
      var m=S.miss;K.line(g,90,330,250,330,INK,5);if(m>0)K.line(g,130,330,130,60,INK,5);if(m>1)K.line(g,130,60,230,60,INK,5);if(m>2)K.line(g,230,60,230,95,INK,3);if(m>3)K.circ(g,230,115,20,null,INK,4);if(m>4)K.line(g,230,135,230,210,INK,4);if(m>5){K.line(g,230,155,205,185,INK,4);K.line(g,230,155,255,185,INK,4)}if(m>6){K.line(g,230,210,210,255,INK,4);K.line(g,230,210,250,255,INK,4)}
      var n=S.w.length,cw=Math.min(52,560/n);for(var i=0;i<n;i++){var x=330+i*cw,c=S.w[i];K.line(g,x+4,250,x+cw-6,250,INK,4);if(S.g[c]||S.wait>0)K.txt(g,c,x+cw/2,220,40,S.g[c]?INK:RED)}}});
  function pguess(S,l){if(S.wait>0||S.g[l])return;S.g[l]=1;if(S.w.indexOf(l)<0){S.miss++;K.sfx('hurt');if(S.miss>=7){S.wait=99;setTimeout(function(){S.end('Le mot était <b>'+S.w+'</b>. Mots trouvés : <b>'+S.score+'</b>')},1200)}}else{K.sfx('hit');if(S.w.split('').every(function(c){return S.g[c]})){S.add(1);S.C.win();K.sfx('win');S.C.pop('Trouvé !');S.wait=1.2}}}

  /* ===== 28. MOT MYSTÈRE (5 lettres) ===== */
  function mnew(S){S.w=K.pick(W5);S.rows=[];S.cur='';S.st={}}
  PP.mini({id:'mjmot',intro:'Trouve le mot de 5 lettres en 6 essais. Vert : bonne lettre bien placée. Jaune : bonne lettre mal placée. Le score compte les mots trouvés d\'affilée.',keys:'Tape au clavier · <kbd>Entrée</kbd> valider · <kbd>⌫</kbd> effacer',
    init:function(S){mnew(S);S.wait=0;S.msg=''},
    hud:function(S){return '<span>Mots trouvés <b>'+S.score+'</b></span><span>Essai <b>'+Math.min(6,S.rows.length+1)+' / 6</b></span>'+(S.msg?'<span>'+S.msg+'</span>':'')},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){mnew(S);S.msg=''}}},
    key:function(S,k,down,C,e){if(!down||S.wait>0)return;var l=letter(e);if(l&&S.cur.length<5)S.cur+=l;if(k==='Backspace')S.cur=S.cur.slice(0,-1);if(k==='Enter'||k==='NumpadEnter')msub(S)},
    mouse:function(S,t,x,y){if(t!=='down'||S.wait>0)return;var l=kbHit(x,y,380);if(l&&S.cur.length<5)S.cur+=l;if(y>380&&y<540&&x>W/2+180&&x<W/2+300&&y>484){msub(S)}if(y>484&&x>W/2-300&&x<W/2-180)S.cur=S.cur.slice(0,-1)},
    draw:function(S,g){K.bg(g,'#2b2622');for(var r=0;r<6;r++){var row=S.rows[r],word=row?row.w:r===S.rows.length?S.cur:'';for(var i=0;i<5;i++){var x=W/2-145+i*58,y=12+r*58,c=row?row.c[i]:null;K.box(g,x,y,52,52,c==='ok'?GRN:c==='mid'?YEL:c==='no'?'#4a4540':'#3a332c',CR,2,6);if(word[i])K.txt(g,word[i],x+26,y+28,30,c==='no'?CR:c?INK:CR)}}
      kbDraw(g,380,S.st);K.box(g,W/2-300,484,120,44,'#4a4540',CR,2,6);K.mono(g,'EFFACER',W/2-240,506,14,CR);K.box(g,W/2+180,484,120,44,RED,CR,2,6);K.mono(g,'VALIDER',W/2+240,506,14,CR)}});
  function msub(S){if(S.cur.length<5){S.msg='5 lettres !';return}var w=S.w,c=[],rest={};for(var i=0;i<5;i++){if(S.cur[i]===w[i])c[i]='ok';else rest[w[i]]=(rest[w[i]]||0)+1}
    for(i=0;i<5;i++){if(c[i])continue;var l=S.cur[i];if(rest[l]){c[i]='mid';rest[l]--}else c[i]='no'}for(i=0;i<5;i++){var L=S.cur[i],o=S.st[L];if(c[i]==='ok'||(c[i]==='mid'&&o!=='ok')||!o)S.st[L]=c[i]}
    S.rows.push({w:S.cur,c:c});var won=S.cur===w;S.cur='';S.msg='';if(won){S.add(1);S.C.win();K.sfx('win');S.C.pop('Bravo !');S.wait=1.4}else if(S.rows.length>=6){K.sfx('lose');S.wait=99;setTimeout(function(){S.end('Le mot était <b>'+w+'</b>. Mots trouvés : <b>'+S.score+'</b>')},800)}else K.sfx('ui')}

  /* ===== 29. ANAGRAMMES ===== */
  function anew(S){var w;do{w=K.pick(W5.concat(WL.filter(function(x){return x.length<=8})))}while(w===S.w);S.w=w;var m;do{m=K.shuffle(w.split('')).join('')}while(m===w);S.mix=m;S.cur=''}
  PP.mini({id:'mjanagramme',intro:'Les lettres d\'un mot sont mélangées. Retrouve-le ! 90 secondes. Passer un mot coûte 10 secondes.',keys:'Tape au clavier · <kbd>Entrée</kbd> valider · <kbd>⌫</kbd> effacer · <kbd>Tab</kbd> passer',
    init:function(S){S.time=90;anew(S);S.fl=0},
    hud:function(S){return '<span>Mots <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,S.time).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){S.time-=dt;if(S.fl>0)S.fl-=dt;if(S.time<=0)S.end('<b>'+S.score+'</b> mots retrouvés. Le dernier était <b>'+S.w+'</b>.')},
    key:function(S,k,down,C,e){if(!down)return;var l=letter(e);if(l&&S.cur.length<S.w.length){S.cur+=l;if(S.cur.length===S.w.length)acheck(S)}if(k==='Backspace')S.cur=S.cur.slice(0,-1);if(k==='Enter')acheck(S);if(k==='Tab'){e.preventDefault();S.time-=10;K.sfx('ui');anew(S)}},
    mouse:function(S,t,x,y){if(t!=='down')return;var l=kbHit(x,y,330);if(l&&S.cur.length<S.w.length){S.cur+=l;if(S.cur.length===S.w.length)acheck(S)}if(y>490&&y<536){if(x<W/2)S.cur=S.cur.slice(0,-1);else{S.time-=10;anew(S)}}},
    draw:function(S,g){K.bg(g,S.fl>0?'#4a1a14':'#1d2a3a');var n=S.w.length;for(var i=0;i<n;i++){var x=W/2-n*35+i*70;K.box(g,x+4,40,62,62,YEL,INK,3,8);K.txt(g,S.mix[i],x+35,72,38,INK);K.box(g,x+4,150,62,62,'#2e3e52',CR,2,8);if(S.cur[i])K.txt(g,S.cur[i],x+35,182,38,CR)}
      kbDraw(g,330,null);K.box(g,W/2-250,490,200,44,'#4a4540',CR,2,6);K.mono(g,'EFFACER',W/2-150,512,14,CR);K.box(g,W/2+50,490,200,44,'#4a4540',CR,2,6);K.mono(g,'PASSER (−10 s)',W/2+150,512,14,CR)}});
  function acheck(S){if(S.cur===S.w){S.add(1);K.sfx('pickup');anew(S)}else if(S.cur.length===S.w.length){S.fl=.3;K.sfx('hurt');S.cur=''}}

  /* ===== 30. HÉLICO : la grotte ===== */
  PP.mini({id:'mjhelico',intro:'Maintiens pour faire monter l\'hélico, relâche pour descendre. Ne touche ni les parois ni les blocs.',keys:'Maintiens <kbd>Espace</kbd> ou le clic',
    init:function(S){S.y=H/2;S.vy=0;S.cols=[];S.top=80;S.gap=360;S.x=0;S.hold=false;for(var i=0;i<=W/20+1;i++)S.cols.push({t:80,g:360,b:null})},
    step:function(S,C,dt){var up=C.keys.Space||C.keys.ArrowUp||S.hold;S.vy+=(up?-1300:1000)*dt;S.vy=K.clamp(S.vy,-420,480);S.y+=S.vy*dt;var sp=260+S.t*4;S.x+=sp*dt;
      while(S.x>=20){S.x-=20;S.cols.shift();var l=S.cols[S.cols.length-1],g=Math.max(170,360-S.t*3),t=K.clamp(l.t+K.rnd(-22,22),20,H-20-g);S.cols.push({t:t,g:g,b:Math.random()<.035?K.rnd(t+30,t+g-90):null})}
      var ci=Math.floor((180+S.x)/20),c=S.cols[ci];if(c&&(S.y-12<c.t||S.y+12>c.t+c.g||(c.b!=null&&S.y+12>c.b&&S.y-12<c.b+60))){K.sfx('crash');K.burst(S,180,S.y,ORA,30,260);C.shake(10);S.end('Distance <b>'+S.score+'</b> m')}
      S.score=Math.floor(S.t*sp/40)},
    mouse:function(S,t){if(t==='down')S.hold=true;if(t==='up')S.hold=false},
    draw:function(S,g){K.bg(g,'#3a2a1e');S.cols.forEach(function(c,i){var x=i*20-S.x;K.box(g,x,0,21,c.t,'#6c9a4a');K.box(g,x,c.t+c.g,21,H,'#6c9a4a');if(c.b!=null)K.box(g,x,c.b,21,60,'#a8723a',INK,2)});
      var y=S.y;K.box(g,160,y-10,40,20,RED,INK,3,8);K.box(g,128,y-4,34,6,RED,INK,2);K.line(g,150+Math.sin(S.t*40)*30,y-18,150-Math.sin(S.t*40)*30+40,y-18,INK,3);K.circ(g,190,y-2,6,'#a9d6ef',INK,2)}});
})();
