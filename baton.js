/* Pixel Pause — Coup de Bâton (v90) : beat'em up à défilement, refait de zéro.
   C'est toi qui avances sur le chemin : la caméra te suit, des bandes t'attendent à chaque coin de rue.
   6 niveaux, des pièges sur le chemin (voitures, poutres, tonneaux), 7 sortes de voyous, un vrai boss par niveau
   avec ses propres attaques annoncées au sol, 3 difficultés, et à plusieurs : 2 joueurs sur le même clavier
   ou jusqu'à 4 en salon (l'hôte fait tourner la partie, les autres envoient leurs touches). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,net=PP.net;
  var W=960,H=540,Y0=330,Y1=515,INK='#141210';
  function cl(v,a,b){return v<a?a:v>b?b:v}
  function hash(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
  function sc(y){return .86+(y-Y0)/(Y1-Y0)*.24}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function pick(a){return a[(Math.random()*a.length)|0]}

  /* ---------- réglages ---------- */
  var DIF={
    facile:{dmg:1.05,hp:.95,max:2,lives:4,wind:1.15,heal:40,name:'Facile'},
    normal:{dmg:1.55,hp:1.2,max:3,lives:3,wind:.9,heal:30,name:'Normal'},
    difficile:{dmg:2.15,hp:1.45,max:4,lives:2,wind:.72,heal:25,name:'Difficile'}
  };
  /* types de voyous : vie, vitesse, dégâts, allonge, temps d'armement, coups enchaînés */
  var TYPES={
    voyou:{hp:42,sp:118,dmg:11,reach:64,wind:.42,combo:2,col:['#3f5a8a','#2a2a33','#6b4a2b'],hat:'cap',pts:100},
    rapide:{hp:30,sp:170,dmg:8,reach:58,wind:.27,combo:3,lunge:1,col:['#3fbf6a','#2a2a33','#1a1a1a'],hat:'band',pts:130},
    costaud:{hp:100,sp:74,dmg:22,reach:76,wind:.62,combo:1,big:1.25,armor:1,col:['#8a3a3a','#3a3a3a','#2a1a10'],hat:'bald',pts:260},
    lanceur:{hp:32,sp:100,dmg:12,reach:58,wind:.55,combo:1,throw:1,col:['#c9a23a','#4a3a2a','#3a2a1a'],hat:'hood',pts:150},
    bouclier:{hp:58,sp:92,dmg:13,reach:66,wind:.48,combo:2,shield:1,col:['#4a6a5a','#22302a','#8a9aa8'],hat:'helmet',pts:200},
    batte:{hp:52,sp:96,dmg:18,reach:104,wind:.7,combo:1,wpn:'bat',col:['#7a3fb0','#2a2233','#e2361b'],hat:'cap',pts:180},
    agile:{hp:38,sp:155,dmg:12,reach:62,wind:.3,combo:2,dodge:.45,col:['#141210','#2a2a33','#e2361b'],hat:'mask',pts:190}
  };
  var TN=Object.keys(TYPES);
  /* les chefs : chacun ses attaques, et une phase « énervé » (puis une troisième pour le dernier) */
  var BOSS={
    momo:{name:'Gros Momo',hp:420,sp:92,dmg:17,reach:84,wind:.48,big:1.45,armor:1,col:['#5a5a6a','#2a2a33','#e2361b'],hat:'bald',moves:['combo','charge','slam'],p2:['combo','charge','slam','summon']},
    fusee:{name:'La Fusée',hp:340,sp:190,dmg:13,reach:66,wind:.28,big:1.15,armor:1,col:['#3fbf6a','#141210','#f3c623'],hat:'band',ghost:1,moves:['combo','charge','charge'],p2:['combo','charge3','charge','fan']},
    ctrl:{name:'Le Contrôleur',hp:430,sp:100,dmg:15,reach:70,wind:.42,big:1.3,armor:1,col:['#2a4a8a','#1a1a2a','#f3c623'],hat:'cap',moves:['combo','fan','summon'],p2:['combo','fan','summon','rain']},
    chef:{name:'Le Contremaître',hp:500,sp:84,dmg:21,reach:112,wind:.6,big:1.4,armor:1,wpn:'hammer',col:['#e07a1f','#3a3a4a','#f3c623'],hat:'helmet',moves:['combo','slam','rain'],p2:['combo','slam','rain','charge']},
    crochet:{name:'Capitaine Crochet',hp:540,sp:96,dmg:18,reach:80,wind:.45,big:1.4,armor:1,wpn:'hook',col:['#1a2a3a','#2a1a10','#e2361b'],hat:'pirate',moves:['combo','hook','anchor'],p2:['combo','hook','anchor','fan','summon']},
    boss:{name:'Le Boss',hp:680,sp:110,dmg:19,reach:84,wind:.42,big:1.5,armor:1,col:['#141210','#7a1a1a','#e2361b'],hat:'mohawk',ghost:1,moves:['combo','charge','slam','fan'],p2:['combo','charge','slam','hook','rain'],p3:['combo','charge3','slam','anchor','summon','rain']}
  };
  Object.keys(BOSS).forEach(function(k){BOSS[k].combo=3;BOSS[k].pts=1000});
  /* « ! » après un nom = un voyou d'élite (plus de vie, liseré doré) */
  var LV=[
    {n:'La rue',th:'rue',hz:'car',boss:'momo',waves:[['voyou','voyou'],['voyou','rapide','voyou'],['batte','voyou','voyou'],['costaud!','voyou','rapide']]},
    {n:'Le parc',th:'parc',hz:'velo',boss:'fusee',waves:[['rapide','rapide','voyou'],['agile','voyou','rapide'],['lanceur','voyou','rapide','voyou'],['bouclier','agile','rapide'],['costaud','lanceur','agile!']]},
    {n:'Le métro',th:'metro',hz:'cart',boss:'ctrl',waves:[['lanceur','voyou','bouclier'],['rapide','rapide','agile','voyou'],['batte','lanceur','lanceur'],['bouclier','bouclier','voyou','rapide'],['costaud!','lanceur','agile']]},
    {n:'Le chantier',th:'chantier',hz:'beam',boss:'chef',waves:[['voyou','batte','voyou'],['bouclier','batte','rapide','lanceur'],['costaud','costaud','agile'],['agile','agile','lanceur','batte'],['costaud!','bouclier','rapide','lanceur']]},
    {n:'Le port',th:'port',hz:'barrel',boss:'crochet',waves:[['costaud','voyou','rapide'],['lanceur','bouclier','rapide','voyou'],['batte!','agile','lanceur'],['costaud','costaud','lanceur','rapide'],['bouclier!','batte','agile','agile']]},
    {n:'Les toits',th:'toit',hz:'beam',boss:'boss',waves:[['agile','agile','lanceur','voyou'],['costaud','batte','lanceur','rapide'],['bouclier','bouclier','batte','agile'],['costaud!','agile','agile','lanceur'],['batte!','bouclier!','rapide','rapide','lanceur']]}
  ];
  /* couleurs des joueurs */
  var PC=[{c:['#f1ece2','#2d5aa0','#e2361b'],sk:'#d9a47a'},{c:['#f3c623','#3a3a4a','#3fa9ff'],sk:'#c68a5e'},{c:['#3fe09a','#2a2a33','#7a3fb0'],sk:'#e8b98c'},{c:['#ff8fc8','#1a2a3a','#f1ece2'],sk:'#8a5a3a'}];
  /* touches : solo, puis joueur 1 et joueur 2 sur le même clavier */
  var KM={
    solo:{l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],u:['ArrowUp','KeyW'],d:['ArrowDown','KeyS'],atk:['Space','KeyJ'],jump:['KeyK','ShiftLeft','ShiftRight'],dodge:['KeyL'],spin:['KeyI','KeyE']},
    p1:{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],atk:['KeyF'],jump:['KeyG'],dodge:['KeyH'],spin:['KeyR','KeyT']},
    p2:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],atk:['KeyK','Numpad1'],jump:['KeyL','Numpad2'],dodge:['KeyO','Numpad3'],spin:['KeyP','Numpad0']}
  };
  var ACTS=['atk','jump','dodge','spin'];
  var DUR={atk1:.24,atk2:.24,atk3:.4,jatk:.36,spin:.55,dodge:.38,hurt:.3};
  var S=null,CC=null;
  function isNet(){return S&&S.net}
  function diffOf(m){return DIF[m]||DIF.normal}
  function saveKey(m){return 'baton2-lv-'+m}
  function saved(m){return cl(PP.store(saveKey(m))|0,0,LV.length-1)}

  /* ---------- dessin des personnages ---------- */
  function limb(g,x1,y1,x2,y2,w,col){g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w+4;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
  function leg(g,hx,hy,a,k,L,w,col,shoe){var kx=hx+Math.sin(a)*L,ky=hy+Math.cos(a)*L,fx=kx+Math.sin(a-k)*L,fy=ky+Math.cos(a-k)*L;limb(g,hx,hy,kx,ky,w,col);limb(g,kx,ky,fx,fy,w-1,col);g.fillStyle=shoe;g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.ellipse(fx+4,fy+1,9,5,0,0,7);g.fill();g.stroke()}
  function arm(g,sx,sy,a,e,L,w,col,skin){var ex=sx+Math.sin(a)*L,ey=sy+Math.cos(a)*L,hx=ex+Math.sin(a+e)*L*.95,hy=ey+Math.cos(a+e)*L*.95;limb(g,sx,sy,ex,ey,w,col);limb(g,ex,ey,hx,hy,w-2,skin);g.fillStyle=skin;g.beginPath();g.arc(hx,hy,w*.55,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();return [hx,hy]}
  function drawGuy(g,o){var s=o.s,col=o.col,skin=o.skin||'#e8b98c',P=o.p;
    if(o.flash){col=['#fff','#fff','#fff'];skin='#fff'}
    g.save();g.translate(o.x,o.y-o.z);var sq=o.sq||0;g.scale(o.face*s*(1+sq*.1),s*(1-sq*.14));
    if(o.rot)g.rotate(o.rot);
    if(o.roll){g.translate(0,-50);g.rotate(o.roll);g.scale(.85,.85);g.translate(0,50)}
    g.rotate(P.lean||0);
    leg(g,-6,-48,P.lb,P.kb,25,12,col[1],'#222');
    arm(g,-4,-88,P.ba,P.be,20,10,col[0],skin);
    leg(g,6,-48,P.la,P.ka,25,12,col[1],'#222');
    g.fillStyle=col[0];g.strokeStyle=INK;g.lineWidth=3;ag.rr(g,-16,-96,32,52,10);g.fill();g.stroke();
    if(o.tank){g.fillStyle=skin;g.beginPath();g.moveTo(-9,-96);g.quadraticCurveTo(0,-82,9,-96);g.fill()}
    g.fillStyle=col[1];g.fillRect(-16,-52,32,8);g.strokeRect(-16,-52,32,8);
    if(o.elite){g.fillStyle='#f3c623';g.fillRect(-16,-96,32,5)}
    if(o.boss){g.fillStyle='#f3c623';g.fillRect(-16,-96,32,6);g.fillStyle=col[2];g.beginPath();g.arc(0,-72,6,0,7);g.fill()}
    /* tête */
    g.fillStyle=skin;g.beginPath();g.arc(2,-110,14,0,7);g.fill();g.stroke();
    g.fillStyle=INK;
    if(o.ko){g.lineWidth=2;g.beginPath();g.moveTo(5,-115);g.lineTo(11,-109);g.moveTo(11,-115);g.lineTo(5,-109);g.stroke()}
    else if(o.hurt){g.lineWidth=2;g.beginPath();g.moveTo(6,-115);g.lineTo(11,-112);g.lineTo(6,-109);g.stroke()}
    else{var bl=(o.t*1.7+o.seed)%4<.08;g.fillRect(8,bl?-111:-114,3.5,bl?1.5:4.5)}
    if(o.angry&&!o.ko){g.lineWidth=2.5;g.beginPath();g.moveTo(4,-120);g.lineTo(13,-116);g.stroke()}
    var hat=o.hat;g.lineWidth=2.5;g.strokeStyle=INK;
    if(hat==='band'){g.fillStyle=col[2]==='#1a1a1a'?'#e2361b':col[2];g.fillRect(-12,-121,28,6);g.strokeRect(-12,-121,28,6);g.beginPath();g.moveTo(-12,-118);g.lineTo(-22,-112+Math.sin(o.t*12)*2);g.lineTo(-20,-122);g.closePath();g.fill();g.stroke()}
    else if(hat==='cap'){g.fillStyle=col[2];g.beginPath();g.arc(2,-113,14.5,Math.PI,0);g.fill();g.stroke();g.fillRect(8,-116,14,4)}
    else if(hat==='hood'){g.fillStyle=col[0];g.beginPath();g.arc(1,-111,17,Math.PI*.8,Math.PI*2.15);g.fill();g.stroke()}
    else if(hat==='helmet'){g.fillStyle=col[2];g.beginPath();g.arc(2,-114,15.5,Math.PI,0);g.fill();g.stroke();g.fillRect(-14,-116,32,4)}
    else if(hat==='mask'){g.fillStyle=INK;g.fillRect(-11,-117,27,8);g.fillStyle=col[2];g.fillRect(-13,-124,30,5);g.beginPath();g.moveTo(-13,-122);g.lineTo(-26,-118+Math.sin(o.t*14)*3);g.lineTo(-24,-126);g.closePath();g.fill()}
    else if(hat==='pirate'){g.fillStyle=INK;g.beginPath();g.moveTo(-20,-118);g.quadraticCurveTo(2,-146,24,-118);g.closePath();g.fill();g.fillStyle='#f1ece2';g.font='700 10px sans-serif';g.textAlign='center';g.fillText('☠',2,-125);g.fillStyle=INK;g.fillRect(5,-116,9,6)}
    else if(hat==='mohawk'){g.fillStyle=col[2];for(var i=0;i<5;i++){g.beginPath();g.moveTo(-10+i*5,-121);g.lineTo(-7+i*5,-138+Math.abs(i-2)*3+Math.sin(o.t*8+i)*1.5);g.lineTo(-4+i*5,-121);g.fill()}}
    else if(hat==='bandana'){g.fillStyle=col[2];g.beginPath();g.arc(2,-113,14.5,Math.PI,0);g.fill();g.stroke();g.beginPath();g.moveTo(-12,-113);g.lineTo(-25,-106+Math.sin(o.t*14)*3);g.lineTo(-22,-117);g.closePath();g.fill();g.stroke()}
    /* bouclier */
    if(o.shield){g.save();g.translate(20,-76);g.rotate(-.08);g.fillStyle='#8a9aa8';g.strokeStyle=INK;g.lineWidth=3;ag.rr(g,-5,-30,14,60,5);g.fill();g.stroke();g.fillStyle='#e2361b';g.fillRect(-5,-4,14,8);g.restore()}
    /* bras avant + arme */
    var hd=arm(g,4,-88,P.aa,P.ae,20,10,col[0],skin);
    if(P.stick!=null&&o.wpn){var sa=P.stick,w=o.wpn,len=w==='bat'?66:w==='hammer'?78:w==='hook'?44:74,x2=hd[0]+Math.cos(sa)*len,y2=hd[1]+Math.sin(sa)*len;g.lineCap='round';
      g.strokeStyle=INK;g.lineWidth=w==='bat'?12:11;g.beginPath();g.moveTo(hd[0]-Math.cos(sa)*14,hd[1]-Math.sin(sa)*14);g.lineTo(x2,y2);g.stroke();
      g.strokeStyle=w==='bat'?'#c9a26a':w==='hammer'?'#7a5a3a':w==='hook'?'#8a9aa8':'#a8723a';g.lineWidth=w==='bat'?8:7;g.stroke();
      if(w==='stick'){g.strokeStyle='#d9a066';g.lineWidth=2;g.beginPath();g.moveTo(hd[0],hd[1]-2);g.lineTo(hd[0]+Math.cos(sa)*len*.9,hd[1]+Math.sin(sa)*len*.9-2);g.stroke()}
      if(w==='hammer'){g.save();g.translate(x2,y2);g.rotate(sa);g.fillStyle='#5a5f6a';g.strokeStyle=INK;g.lineWidth=3;g.fillRect(-10,-20,22,40);g.strokeRect(-10,-20,22,40);g.restore()}
      if(w==='hook'){g.strokeStyle='#c8d0d8';g.lineWidth=5;g.beginPath();g.arc(x2+Math.cos(sa+1.57)*10,y2+Math.sin(sa+1.57)*10,10,sa-1.57,sa+2.2);g.stroke()}
      if(o.out){var m=g.getTransform(),a=m.transformPoint(new DOMPoint(hd[0],hd[1])),b=m.transformPoint(new DOMPoint(x2,y2));o.out.h=[a.x,a.y];o.out.tip=[b.x,b.y]}}
    if(P.bottle){g.fillStyle='#3fae5a';g.strokeStyle=INK;g.lineWidth=2;ag.rr(g,hd[0]-4,hd[1]-16,8,16,3);g.fill();g.stroke()}
    g.restore()}

  /* ---------- poses ---------- */
  function basePose(){return {la:.15,lb:-.15,ka:.25,kb:.25,aa:.5,ae:-1.2,ba:-.3,be:-.6,lean:0,stick:null}}
  function pose(st,ph,t,walk,big){var w=Math.sin(walk||0),P=basePose();
    if(st==='walk'){P.la=w*.6;P.lb=-w*.6;P.ka=.2+Math.max(0,-w)*.7;P.kb=.2+Math.max(0,w)*.7;P.ba=-w*.55;P.aa=.45+w*.35;P.lean=.06}
    else if(st==='idle'){var b=Math.sin(t*4)*.05;P.la=.22+b;P.lb=-.22-b;P.ka=.35;P.kb=.35;P.aa=.7+b;P.ae=-1.5;P.ba=.1;P.be=-1.4;P.lean=.04}
    else if(st==='wind'){P.aa=Math.PI*.9;P.ae=-.5;P.lean=-.2;P.la=.4;P.lb=-.4;P.ba=-.6}
    else if(st==='punch'){P.aa=1.6;P.ae=0;P.lean=.22;P.la=.5;P.lb=-.45;P.ba=-.8}
    else if(st==='punch2'){P.ba=1.5;P.be=0;P.aa=-.3;P.lean=.25;P.la=.45;P.lb=-.5}
    else if(st==='kick'){P.la=1.55;P.ka=0;P.lb=-.25;P.lean=-.22;P.aa=.2;P.ba=-1}
    else if(st==='slam'){var k=cl(ph,0,1);P.aa=2.7-k*1.5;P.ae=-.2;P.ba=2.5-k*1.4;P.lean=.3*k;P.la=.45;P.lb=-.45;P.ka=.5;P.kb=.5}
    else if(st==='throw'){k=cl(ph,0,1);P.aa=Math.PI*.95-k*2.2;P.ae=-.3;P.lean=-.1+k*.28;P.bottle=k<.4}
    else if(st==='hurt'){P.lean=-.4;P.aa=-.4;P.ba=-1;P.la=.35;P.lb=-.25;P.ae=-.4}
    else if(st==='jump'){P.la=.8;P.ka=1.4;P.lb=-.1;P.kb=1.2;P.aa=1.3;P.ba=-1.1}
    else if(st==='swing'){k=cl(ph,0,1);P.aa=2.9-k*2;P.ae=-.2;P.lean=-.15+k*.4;P.la=.5;P.lb=-.5;P.stick=-2.5+k*3.5}
    else if(st==='roar'){P.aa=2.6;P.ba=2.6;P.ae=.4;P.be=.4;P.lean=-.25;P.la=.5;P.lb=-.5}
    return P}
  function heroPose(st,ph,t,walk,z){var P=pose(st==='down'?'hurt':/atk|spin|jatk/.test(st)?'idle':st==='dodge'?'jump':st,ph,t,walk),a;
    if(st==='atk1'){a=-2.3+ph*2.8;P.aa=Math.PI-1.4+ph*2;P.ae=-.25;P.stick=a;P.lean=.16*ph;P.la=.35;P.lb=-.35}
    else if(st==='atk2'){a=.7-ph*2.8;P.aa=1.9-ph*1.3;P.ae=-.4;P.stick=a;P.lean=.14;P.la=-.2;P.lb=.4}
    else if(st==='atk3'){a=-2.7+ph*3.9;P.aa=2.9-ph*2;P.ae=-.2;P.stick=a;P.lean=-.2+ph*.5;P.la=.6;P.lb=-.55;P.ka=.5}
    else if(st==='jatk'){a=-1.3+ph*2.6;P.aa=2.6-ph*1.5;P.stick=a;P.la=.8;P.ka=1.4;P.lb=-.1;P.kb=1.2}
    else if(st==='spin'){P.aa=1.57;P.ae=0;P.stick=0;P.ba=-1.57;P.lean=0;P.la=.4;P.lb=-.4}
    else if(P.stick==null)P.stick=st==='walk'?-1.2+Math.sin(walk)*.15:-1.15;
    return P}
  /* les poses se fondent les unes dans les autres : plus de saut d'une image à l'autre */
  var PK=['la','lb','ka','kb','aa','ae','ba','be','lean','stick'];
  function blend(ent,T,dt,fast){if(!ent.P){ent.P=T;return T}var P=ent.P,k=1-Math.exp(-dt*(fast?38:16));
    PK.forEach(function(n){if(T[n]==null){P[n]=null;return}if(P[n]==null)P[n]=T[n];else P[n]+=(T[n]-P[n])*k});P.bottle=T.bottle;return P}

  /* ---------- décors ---------- */
  function sky(g,top,bot){var gr=g.createLinearGradient(0,0,0,Y0);gr.addColorStop(0,top);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,W,Y0)}
  function road(g,cx,night){g.fillStyle=night?'#3b3a42':'#9a9aa0';g.fillRect(0,Y0,W,40);g.fillStyle=night?'#2e2d34':'#5b5d66';g.fillRect(0,Y0+40,W,H-Y0-40);
    g.strokeStyle=night?'rgba(255,255,255,.1)':'rgba(255,255,255,.5)';g.lineWidth=4;g.setLineDash([40,40]);g.lineDashOffset=cx;g.beginPath();g.moveTo(0,Y0+120);g.lineTo(W,Y0+120);g.stroke();g.setLineDash([]);
    g.fillStyle=night?'#4a4952':'#b8b8be';g.fillRect(0,Y0+36,W,6)}
  function bg(g,cx,th,t){var i,x,h,k,j;
    if(th==='rue'){sky(g,'#7cc4f0','#d8eefa');
      g.fillStyle='rgba(255,255,255,.85)';for(i=0;i<5;i++){x=((i*260-cx*.1+t*6)%1300+1300)%1300-160;g.beginPath();g.ellipse(x,60+i%3*30,60,18,0,0,7);g.ellipse(x+40,52+i%3*30,40,16,0,0,7);g.fill()}
      for(i=-1;i<12;i++){k=Math.floor(cx*.3/110)+i;x=k*110-cx*.3;h=120+hash(k)*150;g.fillStyle='#9fb3c8';g.fillRect(x,Y0-h,100,h);g.fillStyle='rgba(255,255,255,.4)';for(var wy=Y0-h+12;wy<Y0-20;wy+=20)for(var wx=8;wx<92;wx+=18)if(hash(k*31+wy+wx)>.45)g.fillRect(x+wx,wy,8,10)}
      for(i=-1;i<6;i++){k=Math.floor(cx*.75/240)+i;x=k*240-cx*.75;g.fillStyle=['#d9826a','#e3c27a','#8fb8a8','#c48aa8','#a8b0c8'][(k%5+5)%5];g.fillRect(x,Y0-200,236,200);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,Y0-200,236,8);
        g.fillStyle='#2a2f3a';g.fillRect(x+20,Y0-120,120,100);g.fillStyle='rgba(160,210,240,.7)';g.fillRect(x+24,Y0-116,112,92);g.fillStyle='#5a3a2a';g.fillRect(x+160,Y0-110,50,110);
        g.fillStyle=['#e2361b','#3fa9ff','#3fe09a','#f3c623'][(k%4+4)%4];g.fillRect(x+16,Y0-160,200,28);ag.txt(g,['PIZZA','KEBAB','TABAC','GARAGE','CAFÉ','BOULANGERIE'][(k%6+6)%6],x+116,Y0-145,22,'#fff');
        for(j=0;j<4;j++){g.fillStyle='rgba(255,255,255,.45)';g.fillRect(x+20+j*52,Y0-190,36,22)}}
      road(g,cx,false)}
    else if(th==='toit'){sky(g,'#0b1030','#3a2a5a');g.fillStyle='#fff';for(i=0;i<60;i++){g.globalAlpha=.3+.7*Math.abs(Math.sin(t*1.5+i));g.fillRect(hash(i+3)*W,hash(i+7)*200,2,2)}g.globalAlpha=1;g.fillStyle='#fff6d0';g.beginPath();g.arc(800,80,34,0,7);g.fill();
      for(i=-1;i<12;i++){k=Math.floor(cx*.3/110)+i;x=k*110-cx*.3;h=120+hash(k)*150;g.fillStyle='#1c1f3a';g.fillRect(x,Y0-h,100,h);g.fillStyle='rgba(255,220,120,.8)';for(wy=Y0-h+12;wy<Y0-20;wy+=20)for(wx=8;wx<92;wx+=18)if(hash(k*31+wy+wx)>.45)g.fillRect(x+wx,wy,8,10)}
      for(i=-1;i<6;i++){k=Math.floor(cx*.75/260)+i;x=k*260-cx*.75;g.fillStyle='#2a2a3a';g.fillRect(x+30,Y0-60,90,60);g.fillStyle='#3a3a4a';g.fillRect(x+36,Y0-54,78,6);g.fillStyle='#555';g.beginPath();g.arc(x+190,Y0-30,26,0,7);g.fill();g.fillStyle='#e2361b';g.fillRect(x+180,Y0-140,6,110);g.fillStyle=(t*2|0)%2?'#ff4040':'#7a1a1a';g.beginPath();g.arc(x+183,Y0-142,5,0,7);g.fill()}
      road(g,cx,true)}
    else if(th==='parc'){sky(g,'#6ab8ec','#e0f2fb');g.fillStyle='#7cb85c';g.fillRect(0,Y0-40,W,H);g.fillStyle='#8cc66a';for(i=-1;i<8;i++){x=i*200-(cx*.2)%200;g.beginPath();g.ellipse(x,Y0+10,170,90,0,Math.PI,0);g.fill()}
      for(i=-1;i<10;i++){k=Math.floor(cx*.7/130)+i;x=k*130-cx*.7+hash(k)*40;h=90+hash(k+9)*60;var sw=Math.sin(t*1.3+k)*3;g.fillStyle='#6b4a2b';g.fillRect(x-7,Y0-h*.5,14,h*.5+6);g.fillStyle=['#3d8a3a','#4fa04a','#2f7a34'][(k%3+3)%3];g.beginPath();g.arc(x+sw,Y0-h*.6,42,0,7);g.arc(x-26+sw,Y0-h*.45,30,0,7);g.arc(x+26+sw,Y0-h*.45,30,0,7);g.fill()}
      for(i=-1;i<5;i++){k=Math.floor(cx/420)+i;x=k*420-cx+200;g.fillStyle='#7a5a3a';g.fillRect(x,Y0+2,90,10);g.fillRect(x+6,Y0+12,6,18);g.fillRect(x+78,Y0+12,6,18);g.fillRect(x,Y0-16,90,8)}
      g.fillStyle='#5fae4a';g.fillRect(0,Y0+30,W,H);g.fillStyle='#d8c08a';g.fillRect(0,Y0+60,W,130);g.fillStyle='rgba(0,0,0,.06)';for(i=0;i<40;i++){x=((i*97-cx)%W+W)%W;g.fillRect(x,Y0+70+(i*37)%110,14,4)}}
    else if(th==='metro'){g.fillStyle='#d9d4c8';g.fillRect(0,0,W,Y0);g.fillStyle='#c8c2b4';for(var yy=0;yy<Y0;yy+=24)for(x=-((cx*.9)%48);x<W;x+=48)g.fillRect(x+((yy/24)%2)*24,yy,46,22);
      for(i=-1;i<6;i++){k=Math.floor(cx*.9/300)+i;x=k*300-cx*.9;g.fillStyle=['#e2361b','#3fa9ff','#f3c623','#3fe09a'][(k%4+4)%4];g.fillRect(x+40,80,120,160);g.fillStyle='#fff';g.fillRect(x+50,90,100,60);ag.txt(g,['JEUX','SOLDES','CONCERT','FILM'][(k%4+4)%4],x+100,200,24,INK)}
      g.fillStyle='#1d5a9a';g.fillRect(0,20,W,26);for(i=-1;i<5;i++){x=Math.floor(cx/320+i)*320-cx;ag.txt(g,'STATION PIXEL',x+160,34,18,'#fff')}
      for(i=-1;i<6;i++){x=Math.floor(cx/260+i)*260-cx;g.fillStyle='#8a8478';g.fillRect(x,0,30,Y0+20)}
      g.fillStyle='#7c7870';g.fillRect(0,Y0,W,H);g.fillStyle='rgba(0,0,0,.08)';for(x=-(cx%60);x<W;x+=60)g.fillRect(x,Y0,2,H-Y0-26);g.fillStyle='#f3c623';g.fillRect(0,H-26,W,10);g.fillStyle=INK;for(x=-(cx%30);x<W;x+=30)g.fillRect(x,H-26,14,10);g.fillStyle='#222';g.fillRect(0,H-16,W,16)}
    else if(th==='chantier'){sky(g,'#f0c27a','#fbe6c0');
      for(i=-1;i<6;i++){k=Math.floor(cx*.25/300)+i;x=k*300-cx*.25;g.strokeStyle='#e0a020';g.lineWidth=6;g.beginPath();g.moveTo(x+40,Y0);g.lineTo(x+40,40);g.lineTo(x+240,40);g.stroke();g.lineWidth=2;for(j=0;j<12;j++){g.beginPath();g.moveTo(x+34,Y0-j*24);g.lineTo(x+46,Y0-j*24-24);g.stroke()}g.strokeStyle=INK;g.lineWidth=1.5;var hx=x+120+Math.sin(t*.7+k)*60;g.beginPath();g.moveTo(hx,40);g.lineTo(hx,120);g.stroke();g.fillStyle='#5a5f6a';g.fillRect(hx-22,120,44,10)}
      for(i=-1;i<6;i++){k=Math.floor(cx*.7/220)+i;x=k*220-cx*.7;g.fillStyle='#c8b8a0';g.fillRect(x,Y0-170,210,170);g.strokeStyle='#8a6a48';g.lineWidth=4;for(j=0;j<4;j++){g.beginPath();g.moveTo(x,Y0-40*j-10);g.lineTo(x+210,Y0-40*j-10);g.stroke()}for(j=0;j<4;j++){g.beginPath();g.moveTo(x+j*70,Y0);g.lineTo(x+j*70,Y0-170);g.stroke()}}
      g.fillStyle='#a88a66';g.fillRect(0,Y0,W,H);g.fillStyle='rgba(0,0,0,.08)';for(i=0;i<50;i++){x=((i*71-cx)%W+W)%W;g.fillRect(x,Y0+10+(i*41)%170,10,5)}
      for(x=-(cx%160);x<W;x+=160){g.fillStyle='#e07a1f';g.fillRect(x,Y0+16,60,10);g.fillStyle='#fff';g.fillRect(x+12,Y0+16,12,10);g.fillRect(x+36,Y0+16,12,10)}}
    else if(th==='port'){sky(g,'#f7a35c','#fde6b8');g.fillStyle='#ffdf8a';g.beginPath();g.arc(700,Y0-60,50,0,7);g.fill();g.fillStyle='#2a7fb0';g.fillRect(0,Y0-90,W,90);g.fillStyle='rgba(255,255,255,.3)';for(i=0;i<30;i++){x=((i*83-cx*.2+t*20)%W+W)%W;g.fillRect(x,Y0-80+(i*13)%70,20,2)}
      for(i=-1;i<8;i++){k=Math.floor(cx*.8/180)+i;x=k*180-cx*.8;var n=1+((hash(k)*3)|0);for(j=0;j<n;j++){g.fillStyle=['#c8322a','#2d7fd6','#2fae5a','#e07a1f','#7a3fb0'][((k+j)%5+5)%5];g.fillRect(x,Y0-40-j*46,170,46);g.fillStyle='rgba(0,0,0,.18)';for(var q=8;q<170;q+=14)g.fillRect(x+q,Y0-36-j*46,5,38)}}
      g.fillStyle='#8a6a48';g.fillRect(0,Y0,W,H);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(yy=Y0+20;yy<H;yy+=24){g.beginPath();g.moveTo(0,yy);g.lineTo(W,yy);g.stroke()}for(i=0;i<12;i++){x=((i*130-cx)%W+W)%W;g.beginPath();g.moveTo(x,Y0);g.lineTo(x,H);g.stroke()}}
  }

  /* ---------- création d'une partie ---------- */
  function newHero(id,pi,name,km){var c=PC[pi%PC.length];return {id:id,pi:pi,name:name,km:km,col:c.c,skin:c.sk,x:160+pi*30,y:400+pi*45,z:0,vz:0,vx:0,face:1,hp:100,sp:0,st:'idle',ph:0,t:0,walk:0,cbuf:0,inv:1.5,hitList:[],down:0,stag:0,stagT:0,dcd:0,out:false,bits:0,seed:pi*1.7,trail:[],ghosts:[]}}
  function fresh(C,lv,keep){var D=diffOf(C.mode==='duo'||C.mode==='online'?'normal':C.mode);var players=[];
    if(C.mode==='duo')players=[['p1',0,'Joueur 1',KM.p1],['p2',1,'Joueur 2',KM.p2]];
    else if(C.mode==='online'){players=net.players.slice(0,4).map(function(p,i){return [p.id,i,p.name||('Joueur '+(i+1)),p.id===net.me.id?KM.solo:null]})}
    else players=[['me',0,'Toi',KM.solo]];
    var n=players.length;
    S={D:D,mode:C.mode,lv:lv,n:n,lives:D.lives+(n-1),score:keep?keep.score:0,net:C.mode==='online',host:C.mode==='online'&&net.isHost,guest:false,
      heroes:players.map(function(p){return newHero(p[0],p[1],p[2],p[3])}),camX:0,lock:null,wave:0,trig:[],en:[],props:[],fx:[],pt:[],shots:[],items:[],hz:[],tele:[],rings:[],t:0,boss:null,done:false,ended:false,
      msg:'',msgT:0,adv:0,hs:0,slow:0,combo:0,comboT:0,best:0,hzT:6,eid:1,ev:[],snapT:0,intro:0};
    if(keep&&keep.lives!=null)S.lives=Math.max(S.lives,keep.lives);
    loadLevel()}
  function loadLevel(){var L=LV[S.lv];S.camX=0;S.lock=null;S.wave=0;S.en=[];S.props=[];S.fx=[];S.pt=[];S.shots=[];S.items=[];S.hz=[];S.tele=[];S.rings=[];S.boss=null;S.done=false;
    S.end=L.waves.length*900+1600;S.trig=L.waves.map(function(w,i){return 520+i*900});S.trig.push(S.end-760);
    S.heroes.forEach(function(h,i){h.x=150+i*40;h.y=390+i*40;h.hp=100;h.out=false;h.down=0;h.st='idle';h.inv=1.5;h.z=0;h.vz=0});
    for(var i=0;i<8;i++)S.props.push({id:i,x:380+i*(S.end-600)/8+hash(i+S.lv*7)*160,y:Y0+40+hash(i*3+S.lv)*140,hp:1,kind:['caisse','baril','poubelle'][(hash(i+2+S.lv)*3)|0]});
    S.msg=L.n;S.msgT=2.4;S.hzT=5}
  function alive(){return S.heroes.filter(function(h){return !h.out})}
  function nearest(e){var best=null,bd=1e9;alive().forEach(function(h){var d=Math.abs(h.x-e.x)+Math.abs(h.y-e.y)*1.5+(h.down>0?200:0);if(d<bd){bd=d;best=h}});return best}
  function spawn(type,x,y,o){o=o||{};var elite=/!$/.test(type);type=type.replace('!','');var T=o.boss?o.boss:TYPES[type],D=S.D,mul=(1+.45*(S.n-1))*(elite?1.7:1)*(o.hpm||1);
    var e={id:S.eid++,type:o.bossId||type,T:T,x:x,y:y,z:o.z||0,vz:0,vx:0,face:x<S.camX+W/2?1:-1,hp:Math.round(T.hp*D.hp*mul),st:'walk',ph:0,t:0,walk:Math.random()*6,cool:.6+Math.random()*.8,hits:0,stun:0,down:0,ko:0,koT:0,inv:0,flash:0,side:Math.random()<.5?-1:1,
      elite:elite,boss:!!o.boss,combo:0,rage:0,gb:0,seed:Math.random()*9,phase:1,mv:null,mcd:1.5,ghosts:[]};
    e.max=e.hp;S.en.push(e);return e}
  function startWave(i){var L=LV[S.lv],cx=S.camX;S.lock=cx;var list=i<L.waves.length?L.waves[i]:null;
    if(list){var extra=Math.max(0,S.n-1);list=list.concat(extra?L.waves[Math.max(0,i-1)].slice(0,extra):[]);
      list.forEach(function(t,k){var left=k%3===1,y=Y0+30+hash(k+i*5+S.lv)*150,fromTop=S.lv===5&&k%3===2;
        spawn(t,fromTop?cx+200+k*120:left?cx-70-k*40:cx+W+70+k*50,y,{z:fromTop?380:0})});say('BASTON !',1.2)}
    else{var B=BOSS[L.boss];S.intro=1.8;S.introB=B.name;var b=spawn('boss',cx+W+90,430,{boss:B,bossId:L.boss});S.boss=b;b.cool=1.5;spawn(L.waves[0][0],cx-80,380);sfx.play('count');ev(['sfx','count'])}}
  function say(m,t){S.msg=m;S.msgT=t||1.6}
  function ev(a){if(S.host)S.ev.push(a)}

  /* ---------- effets ---------- */
  function fxHit(x,y,z,col,txt){var f={x:x,y:y,z:z,t:0,col:col||'#fff',txt:txt||pick(['POW','BAM','PAF','BONK','CRAC',(window.PP&&PP.lang&&PP.lang!=='fr'?'WHAM':'VLAN')])};S.fx.push(f);sparks(x,y,z,col,8);ev(['fx',Math.round(x),Math.round(y),Math.round(z),f.col,f.txt])}
  function sparks(x,y,z,col,n){for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,v=rnd(120,320);S.pt.push({k:'spark',x:x,y:y,z:z,vx:Math.cos(a)*v,vy:0,vz:Math.sin(a)*v,t:0,l:rnd(.2,.4),c:col||'#f3c623',r:3})}}
  function dust(x,y,n,big){for(var i=0;i<n;i++)S.pt.push({k:'dust',x:x+rnd(-14,14),y:y+rnd(-4,4),z:2,vx:rnd(-80,80)*(big?2:1),vy:rnd(-10,10),vz:rnd(20,70),t:0,l:rnd(.35,.6),c:'rgba(230,222,205,',r:rnd(5,10)*(big?1.4:1)})}
  function debris(x,y,col,n){for(var i=0;i<n;i++)S.pt.push({k:'deb',x:x,y:y,z:30,vx:rnd(-220,220),vy:rnd(-30,30),vz:rnd(200,420),t:0,l:rnd(.6,1),c:col,r:rnd(4,8),rot:Math.random()*6})}
  function shake(C,k){C.shake(k);ev(['shake',k])}
  function snd(n){sfx.play(n);ev(['sfx',n])}
  function pop(C,t,col,size){C.pop(t,col,size);ev(['pop',t,col,size])}

  /* ---------- coups reçus par les joueurs ---------- */
  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&PP.pouv.on('baton',k)}
  function pvMoi(h){return S.mode!=='online'||h===S.heroes[0]}/* dans un salon, seul le chef calcule la partie : les pouvoirs sont pour lui */
  function hurtHero(C,h,dmg,kx,knock){if(h&&pvMoi(h)&&pv('god'))return false;if(!h||h.out||h.inv>0||h.down>0||S.ended||S.intro>0)return false;
    if(h.st==='dodge'&&h.ph<DUR.dodge*.8){if(!h.perf){h.perf=1;h.sp=Math.min(1,h.sp+.25);S.fx.push({x:h.x,y:h.y,z:h.z+90,t:0,col:'#3fe09a',txt:'ESQUIVE',plain:1});ev(['fx',Math.round(h.x),Math.round(h.y),90,'#3fe09a','ESQUIVE',1])}return false}
    h.hp-=dmg*S.D.dmg;S.combo=0;h.vx=kx;snd('hurt');shake(C,knock?10:5);fxHit(h.x,h.y,h.z+70,'#ff5a3a');S.hs=Math.max(S.hs,knock?.09:.05);
    h.stag+=1;h.stagT=1.2;if(h.stag>=3){knock=true}
    if(knock||h.hp<=0){h.down=1.05;h.vz=280;h.st='down';h.stag=0;h.z=Math.max(h.z,.1)}else{h.st='hurt';h.ph=0}
    if(h.hp<=0){h.hp=0;heroDies(C,h)}return true}
  function heroDies(C,h){h.dead=true;setTimeout(function(){if(!S||S.ended||!h.dead)return;h.dead=false;
      if(S.lives>0){S.lives--;h.hp=100;h.inv=2.5;h.down=0;h.st='idle';h.z=0;say(S.n>1?h.name+' revient ! ('+S.lives+' vie'+(S.lives>1?'s':'')+' en réserve)':'Encore '+(S.lives+1)+' essai'+(S.lives>0?'s':''),1.8);
        S.en.forEach(function(e){if(e.ko||e.boss)return;var d=e.x-h.x;if(Math.abs(d)<260){e.vx=(d<0?-1:1)*340;e.down=.9;e.vz=220;e.att=false}});ring(h.x,h.y,'#f1ece2',220)}
      else{h.out=true;h.st='down';if(!alive().length){S.ended=true;setTimeout(function(){gameOver(C)},900)}else say(h.name+' est K.O. jusqu\'au prochain niveau',2)}},1200)}
  function ring(x,y,col,r){S.rings.push({x:x,y:y,r:10,max:r,col:col,t:0,fx:1})}

  /* ---------- coups donnés aux voyous ---------- */
  function hitEnemy(C,e,dmg,kx,knock,h,fromBack){if(e.ko)return;if(pvMoi(h)&&pv('one')){dmg=e.hp+1;e.inv=0;e.gb=1;knock=true}if(e.inv>0)return;
    /* le bouclier pare de face, sauf coup sauté, tourniquet ou dans le dos ; le gros coup final casse la garde */
    if(e.T.shield&&e.gb<=0&&!fromBack&&h.st!=='jatk'&&h.st!=='spin'&&e.st!=='wind'&&e.down<=0){
      if(h.st==='atk3'){e.gb=2.6;e.stun=.8;e.vx=kx*.6;fxHit(e.x,e.y,e.z+80,'#8a9aa8','CRAC !');snd('crash');shake(C,5);S.hs=.08;return}
      fxHit(e.x+(h.x<e.x?-18:18),e.y,e.z+80,'#c8d0d8','BLOC');snd('ui');h.vx=-kx*.5;h.st='hurt';h.ph=DUR.hurt*.5;e.vx=kx*.15;return}
    /* l'agile esquive parfois */
    if(e.T.dodge&&!e.boss&&e.st!=='wind'&&e.down<=0&&e.stun<=0&&Math.random()<e.T.dodge*.5&&!knock){e.vx=(h.x<e.x?1:-1)*420;e.dash=.25;e.inv=.3;S.fx.push({x:e.x,y:e.y,z:e.z+100,t:0,col:'#e2361b',txt:'RATÉ',plain:1});ev(['fx',Math.round(e.x),Math.round(e.y),100,'#e2361b','RATÉ',1]);return}
    var mul=1+Math.min(S.combo,30)/30;S.combo++;S.comboT=1.6;if(S.combo>S.best)S.best=S.combo;
    if(e.T.armor&&!knock&&e.hp-dmg>0&&e.down<=0){e.hp-=dmg;e.rage++;fxHit(e.x,e.y,e.z+80,'#f3c623');snd('hit');shake(C,2);h.sp=Math.min(1,h.sp+.04);e.flash=.1;S.hs=.035;
      if(e.rage>=(e.boss?6:4)&&e.down<=0&&!e.mv){e.rage=0;e.st='wind';e.ph=0;e.att=true;e.wmul=.45;e.combo=0}
      if(e.st!=='wind'){e.vx=kx*.2;e.stun=.06}return}
    e.rage=0;e.hp-=dmg;if(!e.boss||!e.mv){e.att=false;e.st='hurt';e.ph=0;e.stun=.36}e.vx=kx;e.hits++;e.flash=.1;
    var big=knock||e.hits>=(e.T.armor?2:3)||e.hp<=0;if(e.boss){big=e.hp<=0||(!e.mv&&e.hits>=4);if(!e.mv)e.stun=.2}
    if(big){e.down=e.hp<=0?2:.95;e.vz=e.hp<=0?340:240;e.vx=kx*1.6;e.hits=0;e.mv=null;e.charge=0}
    fxHit(e.x,e.y,e.z+80,'#f3c623');snd('hit');shake(C,knock?7:3);h.sp=Math.min(1,h.sp+.06);S.hs=Math.max(S.hs,knock?.085:.045);
    if(e.hp<=0){e.ko=1;e.koT=0;S.score+=Math.round(e.T.pts||1000)*Math.round(mul*10)/10|0;snd('kill');
      if(e===S.boss){pop(C,'K.O. !','#e2361b','96px');shake(C,16);S.slow=1.4;S.hs=.2;S.en.forEach(function(o){if(!o.ko&&o!==e){o.hp=0;o.ko=1;o.koT=0;o.vz=300;o.vx=(o.x<e.x?-1:1)*300}})}}
    else if(e.boss)bossPhase(C,e)}
  function bossPhase(C,e){var f=e.hp/e.max,B=e.T;
    if(e.phase===1&&f<.55&&B.p2){e.phase=2;roar(C,e,'Il s\'énerve !')}
    else if(e.phase===2&&f<.25&&B.p3){e.phase=3;roar(C,e,'Dernière rage !')}}
  function roar(C,e,txt){e.mv={k:'roar',t:0};e.down=0;e.stun=0;e.inv=1;e.z=0;say(txt,1.6);snd('count');shake(C,10);ring(e.x,e.y,'#e2361b',300);
    alive().forEach(function(h){var d=h.x-e.x;if(Math.abs(d)<260&&Math.abs(h.y-e.y)<120){h.vx=(d<0?-1:1)*420;h.st='hurt';h.ph=0}})}

  /* ---------- héros ---------- */
  function inp(C,h){if(h.km){var k=C.keys,m=h.km,a=function(l){return l.some(function(c){return k[c]})};return [(a(m.r)?1:0)-(a(m.l)?1:0),(a(m.d)?1:0)-(a(m.u)?1:0)]}
    var b=h.bits|0;return [((b&2)?1:0)-((b&1)?1:0),((b&8)?1:0)-((b&4)?1:0)]}
  function heroStep(C,h,dt){if(pvMoi(h)&&pv('jauge'))h.sp=1;h.t+=dt;h.inv-=dt;h.dcd-=dt;if(h.stagT>0){h.stagT-=dt;if(h.stagT<=0)h.stag=0}if(h.sq>0)h.sq=Math.max(0,h.sq-dt*5);
    if(h.out){h.z=Math.max(0,h.z+h.vz*dt);h.vz-=900*dt;return}
    if(h.down>0){h.down-=dt;h.vz-=950*dt;var wz=h.z;h.z=Math.max(0,h.z+h.vz*dt);if(wz>0&&h.z===0){if(h.vz<-200){h.vz=-h.vz*.3;h.z=.1}dust(h.x,h.y,6,1)}h.x+=h.vx*dt;h.vx*=.9;if(h.down<=0&&h.hp>0&&!h.dead){h.st='idle';h.inv=1}return}
    if(h.dead)return;
    var busy=/atk|spin|hurt|jatk|dodge/.test(h.st),dur=DUR[h.st];if(busy)h.ph+=dt;
    var m=inp(C,h),mx=m[0],my=m[1],air=h.z>0||h.vz>0;
    if(h.st==='dodge'){h.x+=h.vx*dt;h.y+=(h.vy||0)*dt;h.vx*=.96;if(((h.t*30)|0)%2)h.ghosts.push({x:h.x,y:h.y,z:h.z,f:h.face,r:h.ph/DUR.dodge*6.28,t:0})}
    else if(!busy||h.st==='jatk'){var sp=air?200:225;h.x+=mx*sp*dt;h.y+=my*140*dt;if(mx&&h.st!=='jatk')h.face=mx;if(!air){h.st=mx||my?'walk':'idle';if(mx||my){var w0=h.walk;h.walk+=dt*11;if(Math.floor(w0/Math.PI)!==Math.floor(h.walk/Math.PI)&&Math.random()<.5)dust(h.x-h.face*10,h.y,1)}}}
    else if(/atk/.test(h.st)){h.x+=h.face*(h.st==='atk3'?90:40)*dt*(h.ph<dur*.5?1:0)}
    if(h.st==='hurt'){h.x+=h.vx*dt;h.vx*=.86}
    if(air){h.vz-=1150*dt;h.z+=h.vz*dt;if(h.z<=0){h.z=0;h.vz=0;h.sq=1;dust(h.x,h.y,4);if(h.st==='jatk'||h.st==='jump')h.st='idle'}else if(h.st!=='jatk'&&h.st!=='dodge')h.st='jump'}
    h.y=cl(h.y,Y0+18,Y1);var lo=S.camX+30,hi=S.lock!=null?S.lock+W-30:S.camX+W-30;h.x=cl(h.x,lo,Math.min(hi,S.end+80));
    if(busy&&h.ph>=dur){if(h.st==='atk1'&&h.cbuf>0)attack(h,'atk2');else if(h.st==='atk2'&&h.cbuf>0)attack(h,'atk3');else if(h.st!=='jatk'||h.z<=0){h.st='idle';h.perf=0}h.cbuf=0}
    /* traînée du bâton */
    h.trail=h.trail.filter(function(p){p[4]+=dt;return p[4]<.12});h.ghosts=h.ghosts.filter(function(g){g.t+=dt;return g.t<.25});
    /* coups qui touchent */
    if(/atk|spin|jatk/.test(h.st)){var ph=h.ph/dur,act=h.st==='spin'?ph>.1&&ph<.9:ph>.28&&ph<.75;
      if(act){var reach=h.st==='atk3'?122:112;
        S.en.forEach(function(e){if(e.ko||h.hitList.indexOf(e)>=0)return;var dx=e.x-h.x,dy=Math.abs(e.y-h.y),big=(e.T.big||1),inF=h.st==='spin'?Math.abs(dx)<120*big:dx*h.face>-14&&dx*h.face<reach+(big-1)*40;
          if(inF&&dy<32*big&&Math.abs(e.z-h.z)<80){h.hitList.push(e);if(h.st==='spin')h.hitList.splice(0,0);
            var dmg={atk1:10,atk2:11,atk3:21,spin:15,jatk:17}[h.st],kx=(dx>=0?1:-1)*({atk3:340,spin:320,jatk:220}[h.st]||120);
            hitEnemy(C,e,dmg,kx,h.st==='atk3'||h.st==='spin'||h.st==='jatk',h,e.face===h.face)}});
        S.props.forEach(function(p){if(p.hp<=0||h.hitList.indexOf(p)>=0)return;var dx=p.x-h.x;if((h.st==='spin'?Math.abs(dx)<115:dx*h.face>-12&&dx*h.face<108)&&Math.abs(p.y-h.y)<34){h.hitList.push(p);breakProp(C,p)}})}}}
  function breakProp(C,p){p.hp=0;snd('crash');fxHit(p.x,p.y,40,'#d9a066','CRAC');debris(p.x,p.y,p.kind==='baril'?'#3a6a9a':p.kind==='poubelle'?'#5a6a5a':'#b07a42',10);var r=Math.random();
    S.items.push({id:S.eid++,x:p.x,y:p.y,kind:r<.33?'pizza':r<.42?'kebab':r<.62?'soda':'piece',t:0})}
  function attack(h,st){h.st=st;h.ph=0;h.hitList=[];h.cbuf=0;sfx.play('shoot')}
  function press(C,h,a){if(!h||h.out||h.dead||h.down>0||S.ended||S.intro>0)return;var busy=/atk|spin|hurt|dodge/.test(h.st);
    if(a==='atk'){if(h.z>0){if(h.st!=='jatk'&&h.st!=='dodge'){h.st='jatk';h.ph=0;h.hitList=[];sfx.play('shoot')}return}
      if(h.st==='atk1'||h.st==='atk2'){h.cbuf=1;return}if(!busy)attack(h,'atk1')}
    else if(a==='jump'){if(h.z===0&&!busy){h.vz=440;h.z=.1;h.st='jump';h.sq=.6;dust(h.x,h.y,3);sfx.play('ui')}}
    else if(a==='dodge'){if(h.z===0&&h.dcd<=0&&!/spin|hurt|dodge/.test(h.st)){var m=inp(C,h),dx=m[0]||(m[1]?0:h.face);h.st='dodge';h.ph=0;h.perf=0;h.vx=dx*420;h.vy=m[1]*220;if(dx)h.face=dx;h.dcd=.55;dust(h.x,h.y,4);sfx.play('ui')}}
    else if(a==='spin'){if(!/spin|hurt|dodge/.test(h.st)&&h.z===0){if(h.sp>=1){h.sp=0;attack(h,'spin');pop(C,'TOURNIQUET !','#f3c623','44px')}else if(h.hp>12){h.hp-=10;attack(h,'spin')}}}}

  /* ---------- voyous ---------- */
  function attackers(){return S.en.filter(function(e){return e.att&&!e.boss&&!e.ko}).length}
  function strike(C,e,mult,knock,reachMul){var T=e.T,hit=false,big=T.big||1;alive().forEach(function(h){var dx=h.x-e.x;if(dx*e.face>-20&&Math.abs(dx)<T.reach*big*(reachMul||1)&&Math.abs(h.y-e.y)<30*big&&h.z<55){if(hurtHero(C,h,T.dmg*mult,e.face*(knock?360:170),knock))hit=true}});return hit}
  function enemyStep(C,e,dt){var T=e.T;e.t+=dt;if(e.flash>0)e.flash-=dt;if(e.gb>0)e.gb-=dt;if(e.inv>0)e.inv-=dt;if(e.sq>0)e.sq=Math.max(0,e.sq-dt*5);
    e.ghosts=e.ghosts.filter(function(g){g.t+=dt;return g.t<.3});
    if(e.ko){e.koT+=dt;var wz=e.z;e.vz-=950*dt;e.z=Math.max(0,e.z+e.vz*dt);if(wz>0&&e.z===0){if(e.vz<-180){e.vz=-e.vz*.35;e.z=.1}dust(e.x,e.y,6,1)}e.x+=e.vx*dt;e.vx*=.9;return e.koT<2.6}
    if(e.down>0){e.down-=dt;wz=e.z;e.vz-=950*dt;e.z=Math.max(0,e.z+e.vz*dt);if(wz>0&&e.z===0){if(e.vz<-180){e.vz=-e.vz*.35;e.z=.1}dust(e.x,e.y,5,1)}e.x+=e.vx*dt;e.vx*=.9;if(e.down<=0){e.st='walk';e.cool=.35;e.inv=.4;e.sq=1}return true}
    if(e.z>0){e.vz-=950*dt;e.z=Math.max(0,e.z+e.vz*dt);if(e.z===0){e.sq=1;dust(e.x,e.y,5)}}
    if(e.stun>0){e.stun-=dt;e.x+=e.vx*dt;e.vx*=.85;return true}
    if(e.dash>0){e.dash-=dt;e.x+=e.vx*dt;e.vx*=.93;if(((e.t*30)|0)%2)e.ghosts.push({x:e.x,y:e.y,z:e.z,f:e.face,t:0});return true}
    var h=nearest(e);if(!h){e.st='idle';return true}
    var dx=h.x-e.x,dy=h.y-e.y,dist=Math.abs(dx);
    if(e.boss&&bossStep(C,e,h,dt))return clampE(e);
    if(e.charge>0){e.charge-=dt;e.x+=e.vx*dt;e.st='walk';e.walk+=dt*22;if(T.ghost||e.boss)e.ghosts.push({x:e.x,y:e.y,z:e.z,f:e.face,t:0});
      alive().forEach(function(o){if(Math.abs(o.x-e.x)<62*(T.big||1)&&Math.abs(o.y-e.y)<34&&o.z<50)hurtHero(C,o,T.dmg*1.3,e.face*420,true)});
      if(e.charge<=0){e.cool=Math.max(e.cool,.7);e.vx=0;if(e.chargeN>0){e.chargeN--;e.face=h.x>e.x?1:-1;e.mv={k:'charge',t:0,n:1}}}return clampE(e)}
    e.face=dx>=0?1:-1;
    if(e.st==='wind'){e.ph+=dt;var wt=T.wind*S.D.wind*(e.wmul||1);if(e.ph>=wt){e.wmul=1;e.ph=0;
        if(T.throw&&dist>110){e.st='throw';S.shots.push({x:e.x+e.face*20,y:e.y,z:80,vx:e.face*380,vy:0,t:0,dmg:T.dmg,k:'bottle'});snd('shoot')}
        else{e.st=T.wpn?'swing':e.type==='rapide'||e.type==='agile'?(e.combo%2?'kick':'punch'):T.big?'slam':(e.combo%2?'punch2':'punch');
          var knock=!!(T.big||T.wpn)&&(e.combo===0||T.wpn==='bat');var hit=strike(C,e,e.boss?1+S.lv*.08:1,knock);e.combo++;
          if(hit&&e.combo<(T.combo||1)){e.chain=true}}}
      return clampE(e)}
    if(/punch|kick|slam|throw|swing|hurt/.test(e.st)){e.ph+=dt;if(e.ph>(e.st==='swing'||e.st==='slam'?.32:.22)){
        if(e.chain&&e.st!=='hurt'){e.chain=false;e.st='wind';e.ph=0;e.wmul=.45;return true}
        e.st='walk';e.combo=0;e.chain=false;if(!e.boss)e.att=Math.random()<.5&&e.att;e.cool=(T.throw?1.4:.55)+Math.random()*.7*S.D.wind}return true}
    e.cool-=dt;
    /* la charge du rapide */
    if(T.lunge&&e.cool<=0&&dist>150&&dist<300&&Math.abs(dy)<26&&Math.random()<dt*2){e.st='wind';e.ph=0;e.wmul=.8;e.charge=0;e.vx=e.face*520;e.dash=.22;e.att=true;return true}
    var canAtt=e.att||attackers()<S.D.max+(S.n-1);
    var tx,ty=h.y,sp=T.sp;if(T.throw){tx=h.x-e.face*320;if(dist<130&&e.cool<=0)canAtt=true}else if(canAtt){tx=h.x-e.face*(T.reach*.75*(T.big||1));e.att=true}else{tx=h.x+e.side*240;ty=h.y+(e.side>0?-50:50);sp*=.7}
    var ddx=tx-e.x,ddy=ty-e.y,L=Math.hypot(ddx,ddy);if(L>8){e.x+=ddx/L*sp*dt;e.y+=ddy/L*sp*.7*dt;e.st='walk';e.walk+=dt*sp/11}else e.st='idle';
    if(e.st==='walk'&&ddx*e.face<0&&!T.throw)e.face=ddx>0?1:-1;
    var inRange=T.throw?(Math.abs(dy)<26&&dist<540&&dist>140)||(dist<T.reach&&Math.abs(dy)<24):(dist<T.reach*(T.big||1)&&Math.abs(dy)<26);
    if(inRange&&e.cool<=0&&(canAtt||T.throw)&&h.down<=0){e.face=dx>=0?1:-1;e.st='wind';e.ph=0;e.combo=0}
    return clampE(e)}
  function clampE(e){e.y=cl(e.y,Y0+18,Y1);if(S.lock!=null){if(e.boss){var x=cl(e.x,S.lock+60,S.lock+W-60);if(x!==e.x){e.x=x;if(e.charge>0)e.charge=.01}}else e.x=cl(e.x,S.lock-140,S.lock+W+140)}return true}

  /* ---------- chefs : attaques spéciales annoncées au sol ---------- */
  function tele(o){o.t=0;S.tele.push(o);return o}
  function bossStep(C,e,h,dt){var B=e.T,mv=e.mv;
    if(!mv){e.mcd-=dt;if(e.mcd>0||e.st!=='walk'&&e.st!=='idle')return false;
      var list=e.phase===3?B.p3:e.phase===2?B.p2:B.moves,k=pick(list);if(k==='combo'){e.mcd=1.2+Math.random();return false}
      if(k==='summon'&&S.en.filter(function(o){return !o.ko}).length>4)k='slam';
      e.mv=mv={k:k,t:0,n:k==='charge3'?3:1};if(k==='charge3')mv.k='charge'}
    mv.t+=dt;var spd=e.phase>1?1.25:1,f=e.face=h.x>=e.x?1:-1;e.st='idle';
    if(mv.k==='roar'){e.st='roar';if(mv.t>1){e.mv=null;e.mcd=.6}return true}
    if(mv.k==='charge'){if(!mv.tl){e.face=f;mv.y=h.y;mv.tl=tele({k:'lane',y:e.y,x0:e.x,x1:e.x+f*900,dur:.75/spd});mv.f=f}
      e.st='wind';e.ph=mv.t;e.y+=(mv.y-e.y)*Math.min(1,dt*4);mv.tl.y=e.y;mv.tl.x0=e.x;mv.tl.x1=e.x+mv.f*900;e.face=mv.f;
      if(mv.t>=.75/spd){e.mv=null;e.charge=.85;e.chargeN=(mv.n||1)-1;e.vx=mv.f*(B.ghost?760:640);e.mcd=1.6/spd;snd('go')}return true}
    if(mv.k==='slam'){if(!mv.tl){mv.tl=tele({k:'circ',x:e.x,y:e.y,r:200,dur:.85/spd});e.vz=520;e.z=.1}
      e.st='slam';e.ph=Math.min(.3,mv.t);if(mv.t>=.85/spd&&!mv.hit){mv.hit=1;e.z=0;e.sq=1;S.rings.push({x:e.x,y:e.y,r:20,max:330,col:'#e2361b',t:0,hits:[],dmg:B.dmg*1.2});shake(C,12);snd('crash');dust(e.x,e.y,14,1)}
      if(mv.t>1.2/spd){e.mv=null;e.mcd=1.4/spd}return true}
    if(mv.k==='fan'){e.st='wind';e.ph=mv.t;if(mv.t>.55/spd&&!mv.hit){mv.hit=1;e.st='throw';var n=e.phase>1?5:3;for(var i=0;i<n;i++){var a=(i-(n-1)/2)*.22;S.shots.push({x:e.x+f*30,y:e.y,z:80,vx:f*400*Math.cos(a),vy:400*Math.sin(a)*.6,t:0,dmg:B.dmg*.8,k:e.type==='crochet'?'barrelS':e.type==='ctrl'?'ticket':'bottle'})}snd('shoot')}
      if(mv.t>.9){e.mv=null;e.mcd=1.2/spd}return true}
    if(mv.k==='summon'){e.st='roar';if(!mv.hit){mv.hit=1;say(pick(['FIIIIT !','Les gars, à moi !','Renforts !']),1.2);snd('count');var L=LV[S.lv],pool=L.waves[L.waves.length-1];for(i=0;i<2;i++)spawn(pick(pool).replace('!',''),i?S.camX-60:S.camX+W+60,Y0+50+Math.random()*130)}
      if(mv.t>.9){e.mv=null;e.mcd=2/spd}return true}
    if(mv.k==='rain'){e.st='roar';if(!mv.hit){mv.hit=1;alive().forEach(function(o){for(var j=0;j<3;j++)tele({k:'drop',x:o.x+rnd(-90,90)+(j?0:o.vx*.3),y:cl(o.y+rnd(-40,40),Y0+20,Y1),r:44,dur:.9+j*.25,dmg:B.dmg})})}
      if(mv.t>1){e.mv=null;e.mcd=1.6/spd}return true}
    if(mv.k==='hook'){e.st='wind';e.ph=mv.t;if(mv.t>.5/spd&&!mv.hit){mv.hit=1;e.st='throw';S.shots.push({x:e.x+f*30,y:e.y,z:80,vx:f*620,vy:(h.y-e.y)*1.2,t:0,dmg:B.dmg*.6,k:'hook',from:e})}
      if(mv.t>1.1){e.mv=null;e.mcd=1.4/spd}return true}
    if(mv.k==='anchor'){if(!mv.tl)mv.tl=tele({k:'circ',x:e.x,y:e.y,r:170,dur:.9/spd});e.st='wind';e.ph=mv.t;
      if(mv.t>=.9/spd){e.st='swing';e.ph=(mv.t-.9/spd)/.4;if(!mv.hit){mv.hit=1;mv.spin=0;alive().forEach(function(o){if(Math.hypot(o.x-e.x,(o.y-e.y)*1.6)<170)hurtHero(C,o,B.dmg*1.3,(o.x<e.x?-1:1)*420,true)});shake(C,8);snd('crash')}}
      if(mv.t>1.4/spd){e.mv=null;e.mcd=1.5/spd}return true}
    e.mv=null;return false}

  /* ---------- pièges du chemin ---------- */
  function hazardStep(C,dt){var L=LV[S.lv];
    if(!S.done&&S.intro<=0){S.hzT-=dt;if(S.hzT<=0){var hs=alive();S.hzT=(S.lock==null?5:10)+Math.random()*4;if(hs.length){var h=pick(hs),k=L.hz;
        if(k==='beam')S.hz.push({k:'beam',x:h.x+h.vx*.2+rnd(-30,30),y:h.y,t:0,warn:1});
        else if(k==='barrel')S.hz.push({k:'barrel',x:S.camX+W+60,y:h.y,z:0,t:0,warn:.9,vx:-380});
        else{var fromL=Math.random()<.5;S.hz.push({k:k,x:fromL?S.camX-180:S.camX+W+180,y:h.y,t:0,warn:1.1,vx:(fromL?1:-1)*(k==='velo'?650:880)});}
        snd('tick')}}}
    S.hz=S.hz.filter(function(z){z.t+=dt;if(z.t<z.warn)return true;
      if(z.k==='beam'){if(!z.hit){z.hit=1;shake(C,8);snd('crash');debris(z.x,z.y,'#8a6a48',10);dust(z.x,z.y,8,1);hitArea(C,z.x,z.y,52,24,0,true)}return z.t<z.warn+.6}
      z.x+=z.vx*dt;if(z.k==='barrel')z.rot=(z.rot||0)+z.vx*dt/30;
      var r=z.k==='barrel'?30:z.k==='velo'?40:80;alive().concat(S.en).forEach(function(o){if(o.ko||o.out||o.down>0||(z.hits||(z.hits=[])).indexOf(o)>=0)return;if(Math.abs(o.x-z.x)<r&&Math.abs(o.y-z.y)<28&&o.z<(z.k==='barrel'?28:45)){z.hits.push(o);if(o.km!==undefined)hurtHero(C,o,z.k==='barrel'?18:24,z.vx>0?400:-400,true);else{o.hp-=30;o.down=1;o.vz=260;o.vx=z.vx*.5;fxHit(o.x,o.y,60,'#f3c623');if(o.hp<=0){o.ko=1;o.koT=0;S.score+=o.T.pts||0}}}});
      return z.x>S.camX-300&&z.x<S.camX+W+300})}
  function hitArea(C,x,y,r,dmg,kx,knock){alive().forEach(function(o){if(Math.hypot(o.x-x,(o.y-y)*1.5)<r)hurtHero(C,o,dmg||20,o.x<x?-300:300,knock)});S.en.forEach(function(o){if(o.ko||o.boss)return;if(Math.hypot(o.x-x,(o.y-y)*1.5)<r){o.hp-=25;o.down=1;o.vz=240;if(o.hp<=0){o.ko=1;o.koT=0}}})}

  function teleStep(C,dt){S.tele=S.tele.filter(function(t){t.t+=dt;if(t.k==='drop'&&t.t>=t.dur&&!t.hit){t.hit=1;hitArea(C,t.x,t.y,t.r,t.dmg,0,true);debris(t.x,t.y,'#8a8478',7);shake(C,4);snd('crash')}return t.t<t.dur+(t.k==='drop'?.2:0)});
    S.rings=S.rings.filter(function(r){r.t+=dt;r.r+=(r.fx?700:560)*dt;if(r.hits)alive().forEach(function(h){if(r.hits.indexOf(h)>=0)return;var d=Math.hypot(h.x-r.x,(h.y-r.y)*1.7);if(Math.abs(d-r.r)<26&&h.z<14){r.hits.push(h);hurtHero(C,h,r.dmg,(h.x<r.x?-1:1)*360,true)}});return r.r<r.max})}

  function heroCam(){var hs=alive();if(!hs.length)return S.camX+360;var a=0;hs.forEach(function(h){a+=h.x});return a/hs.length}

  /* ---------- fin de niveau / partie ---------- */
  function gameOver(C){C.stop();sfx.play('lose');var nb=C.best('pts-'+C.mode,S.score),lv=S.lv;
    var msg='Vous êtes tombés au niveau <b>'+(lv+1)+' · '+LV[lv].n+'</b>.<br>Score : <b>'+S.score+'</b>'+(nb?' · record !':'')+' · meilleur enchaînement : <b>'+S.best+' coups</b><br>Le niveau atteint est gardé : vous reprenez ici.';
    if(S.n===1)msg=msg.replace('Vous êtes tombés','Tu es tombé').replace('vous reprenez','tu reprends');
    if(S.host){net.relay({t:'bt-end',ti:'Assommés…',m:msg});C.over('Assommés…',msg,'Relancer le niveau '+(lv+1),function(){hostGo(C,lv)});return}
    C.over('Assommé…',msg,'Réessayer le niveau '+(lv+1),function(){fresh(C,lv);C.go()})}
  function levelDone(C){C.stop();sfx.play('win');var m=C.mode,nx=S.lv+1,last=nx>=LV.length;if(!last&&nx>saved(m))PP.store(saveKey(m),nx);S.score+=800;C.best('pts-'+m,S.score);
    var keep={score:S.score,lives:Math.min(S.D.lives+S.n-1,S.lives+1)};
    if(last){C.win();var ti='La ville est sauvée !',msg='Tous les chefs sont au tapis'+(S.n>1?', bravo l\'équipe':'')+'.<br>Score : <b>'+S.score+'</b> · meilleur enchaînement : <b>'+S.best+' coups</b>'+(m==='facile'||m==='normal'?'<br>Essaie la difficulté au-dessus !':'');
      if(S.host){net.relay({t:'bt-end',ti:ti,m:msg});C.over(ti,msg,'Rejouer depuis le niveau 1',function(){hostGo(C,0)});return}
      C.over(ti,msg,'Rejouer depuis le niveau 1',function(){fresh(C,0);C.go()});return}
    var ti2='Niveau '+(S.lv+1)+' terminé !',msg2='Prochain niveau : <b>'+LV[nx].n+'</b> (sauvegardé).<br>Score : <b>'+S.score+'</b> · meilleur enchaînement : <b>'+S.best+' coups</b>';
    if(S.host){net.relay({t:'bt-end',ti:ti2,m:msg2});C.over(ti2,msg2,'Niveau suivant',function(){hostGo(C,nx,keep)});return}
    C.over(ti2,msg2,'Niveau suivant',function(){fresh(C,nx,keep);C.go()})}

  /* ---------- en ligne : l'hôte simule, les autres envoient leurs touches ---------- */
  function hostGo(C,lv,keep){fresh(C,lv,keep);net.relay({t:'bt-go',lv:lv});C.go()}
  function r1(v){return Math.round(v)}
  function r2(v){return Math.round(v*100)/100}
  function snapshot(){return {t:'bt-s',lv:S.lv,cx:r1(S.camX),lk:S.lock==null?-1:r1(S.lock),li:S.lives,sc:S.score,cb:S.combo,m:S.msg,mt:r2(S.msgT),ad:r2(S.adv),it:r2(S.intro),ib:S.introB||'',bo:S.boss?S.boss.id:0,en:r1(S.end),wv:S.wave,
    h:S.heroes.map(function(h){return [h.id,r1(h.x),r1(h.y),r1(h.z),h.face,h.st,r2(h.ph),r1(h.hp),r2(h.sp),r2(h.walk),h.out?1:0,h.inv>0?1:0,h.pi,h.name,h.down>0?1:0]}),
    e:S.en.map(function(e){return [e.id,e.type,r1(e.x),r1(e.y),r1(e.z),e.face,e.st,r2(e.ph),r1(e.hp),r1(e.max),e.ko?1:0,e.down>0?1:0,r2(e.walk),r2(e.koT),(e.elite?1:0)|(e.boss?2:0)|(e.gb>0?4:0)|(e.flash>0?8:0)|(e.charge>0||e.dash>0?16:0)]}),
    s:S.shots.map(function(s){return [r1(s.x),r1(s.y),r1(s.z),s.k,r2(s.t)]}),
    i:S.items.map(function(i){return [i.id,r1(i.x),r1(i.y),i.kind,r2(i.t)]}),
    p:S.props.filter(function(p){return p.hp<=0}).map(function(p){return p.id}),
    z:S.hz.map(function(z){return [z.k,r1(z.x),r1(z.y),r2(z.t),z.warn,z.vx||0]}),
    tl:S.tele.map(function(t){return [t.k,r1(t.x||0),r1(t.y),r1(t.r||0),r2(t.t),r2(t.dur),r1(t.x0||0),r1(t.x1||0)]}),
    rg:S.rings.map(function(r){return [r1(r.x),r1(r.y),r1(r.r),r1(r.max),r.col]}),
    ev:S.ev.splice(0)}}
  function applySnap(C,d){if(!S||!S.guest)return;if(d.lv!==S.lv){S.lv=d.lv;loadLevel();S.guest=true}
    S.target=d;S.lives=d.li;S.score=d.sc;S.combo=d.cb;S.msg=d.m;S.msgT=d.mt;S.adv=d.ad;S.intro=d.it;S.introB=d.ib;S.end=d.en;S.wave=d.wv;S.lock=d.lk<0?null:d.lk;S.tcx=d.cx;
    var H={};S.heroes.forEach(function(h){H[h.id]=h});S.heroes=d.h.map(function(a){var h=H[a[0]]||newHero(a[0],a[12],a[13],null);h.tx=a[1];h.ty=a[2];h.tz=a[3];if(!H[a[0]]){h.x=a[1];h.y=a[2];h.z=a[3]}
      if(h.st!==a[5]&&/atk|spin|jatk/.test(a[5]))h.trail=[];h.face=a[4];h.st=a[5];h.ph=a[6];h.hp=a[7];h.sp=a[8];h.walk=a[9];h.out=!!a[10];h.inv=a[11]?1:0;h.name=a[13];h.down=a[14]?1:0;return h});
    var E={};S.en.forEach(function(e){E[e.id]=e});S.en=d.e.map(function(a){var e=E[a[0]];if(!e){var T=TYPES[a[1]]||BOSS[a[1]];e={id:a[0],type:a[1],T:T,x:a[2],y:a[3],z:a[4],seed:Math.random()*9,ghosts:[],t:0}}
      e.tx=a[2];e.ty=a[3];e.tz=a[4];e.face=a[5];e.st=a[6];e.ph=a[7];e.hp=a[8];e.max=a[9];e.ko=a[10];e.down=a[11];e.walk=a[12];e.koT=a[13];e.elite=!!(a[14]&1);e.boss=!!(a[14]&2);e.gb=a[14]&4?1:0;e.flash=a[14]&8?.1:0;e.fast=!!(a[14]&16);return e});
    S.n=S.heroes.length;S.boss=null;S.en.forEach(function(e){if(e.id===d.bo)S.boss=e});
    S.shots=d.s.map(function(a){return {x:a[0],y:a[1],z:a[2],k:a[3],t:a[4]}});
    S.items=d.i.map(function(a){return {id:a[0],x:a[1],y:a[2],kind:a[3],t:a[4]}});
    S.props.forEach(function(p){p.hp=d.p.indexOf(p.id)>=0?0:1});
    S.hz=d.z.map(function(a){return {k:a[0],x:a[1],y:a[2],t:a[3],warn:a[4],vx:a[5],rot:a[1]/30}});
    S.tele=d.tl.map(function(a){return {k:a[0],x:a[1],y:a[2],r:a[3],t:a[4],dur:a[5],x0:a[6],x1:a[7]}});
    S.rings=d.rg.map(function(a){return {x:a[0],y:a[1],r:a[2],max:a[3],col:a[4],fx:1}});
    (d.ev||[]).forEach(function(a){if(a[0]==='fx'){S.fx.push({x:a[1],y:a[2],z:a[3],t:0,col:a[4],txt:a[5],plain:a[6]});if(!a[6])sparks(a[1],a[2],a[3],a[4],6)}else if(a[0]==='sfx')sfx.play(a[1]);else if(a[0]==='shake')C.shake(a[1]);else if(a[0]==='pop')C.pop(a[1],a[2],a[3])})}
  function guestStep(C,dt){S.t+=dt;var k=1-Math.exp(-dt*14);
    S.heroes.concat(S.en).forEach(function(o){if(o.tx==null)return;var wz=o.z;o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;o.z+=(o.tz-o.z)*k;o.t=(o.t||0)+dt;if(o.fast&&((S.t*30)|0)%2)o.ghosts.push({x:o.x,y:o.y,z:o.z,f:o.face,t:0});if(o.ghosts)o.ghosts=o.ghosts.filter(function(g){g.t+=dt;return g.t<.25});if(o.trail)o.trail=o.trail.filter(function(p){p[4]+=dt;return p[4]<.12})});
    if(S.tcx!=null)S.camX+=(S.tcx-S.camX)*k;
    S.items.forEach(function(i){i.t+=dt});S.shots.forEach(function(s){s.t+=dt});S.tele.forEach(function(t){t.t+=dt});
    fxStep(dt);
    /* mes touches vers l'hôte */
    var me=KM.solo,K=C.keys,a=function(l){return l.some(function(c){return K[c]})},b=(a(me.l)?1:0)|(a(me.r)?2:0)|(a(me.u)?4:0)|(a(me.d)?8:0);S.sendT=(S.sendT||0)-dt;
    if(b!==S.bits||S.sendT<=0){S.bits=b;S.sendT=.5;net.relay({t:'bt-i',b:b})}}
  function onNet(C,m){if(m.t!=='rel'||!m.d)return;var d=m.d,from=m.from;
    if(net.isHost){if(!S||!S.host)return;
      if(d.t==='bt-hello'){if(C.running){addRemote(from);net.relay({t:'bt-go',lv:S.lv})}return}
      if(d.t==='bt-i'||d.t==='bt-a'){var h=S.heroes.filter(function(x){return x.id===from})[0];if(!h&&C.running)h=addRemote(from);if(!h)return;if(d.t==='bt-i')h.bits=d.b;else if(ACTS.indexOf(d.a)>=0)press(C,h,d.a)}return}
    if(d.t==='bt-go'){guestStart(C,d.lv);return}
    if(d.t==='bt-s'){if(!S||!S.guest)guestStart(C,d.lv);applySnap(C,d);return}
    if(d.t==='bt-end'){if(S)S.ended=true;C.stop();C.over(d.ti,d.m+'<br>Le chef du salon lance la suite.',false)}}
  function addRemote(id){var p=net.players.filter(function(q){return q.id===id})[0];if(!p||S.heroes.length>=4)return null;var used=S.heroes.map(function(h){return h.pi}),pi=0;while(used.indexOf(pi)>=0)pi++;
    var h=newHero(id,pi,p.name||'Joueur',null);h.x=S.camX+200;S.heroes.push(h);S.n=S.heroes.length;return h}
  function guestStart(C,lv){S={D:DIF.normal,mode:'online',lv:lv,n:1,lives:0,score:0,net:true,host:false,guest:true,heroes:[],camX:0,lock:null,wave:0,trig:[],en:[],props:[],fx:[],pt:[],shots:[],items:[],hz:[],tele:[],rings:[],t:0,boss:null,msg:'',msgT:0,adv:0,hs:0,slow:0,combo:0,best:0,eid:1,ev:[],bits:-1,intro:0};
    loadLevel();S.heroes=[];C.go()}

  /* ---------- boucle ---------- */
  function fxStep(dt){S.fx=S.fx.filter(function(f){f.t+=dt;return f.t<.55});
    S.pt=S.pt.filter(function(p){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.k==='dust'){p.vx*=.9;p.vz*=.9}else{p.vz-=900*dt;if(p.z<0){p.z=0;p.vz*=-.4;p.vx*=.6}}return p.t<p.l});if(S.pt.length>260)S.pt.splice(0,S.pt.length-260)}
  function step(C,rdt){if(S.guest){guestStep(C,rdt);return}
    var dt=rdt;if(S.slow>0){S.slow-=rdt;dt*=.3}
    fxStep(rdt);
    if(S.hs>0){S.hs-=rdt;sendSnap(rdt);return}
    if(S.intro>0){S.intro-=dt;if(S.boss){var b=S.boss;b.st='walk';b.walk+=dt*8;b.x=Math.max(S.camX+W-200,b.x-160*dt);b.face=-1}if(S.msgT>0)S.msgT-=dt;sendSnap(rdt);return}
    S.t+=dt;if(S.msgT>0)S.msgT-=dt;if(S.comboT>0){S.comboT-=dt;if(S.comboT<=0)S.combo=0}
    S.heroes.forEach(function(h){heroStep(C,h,dt)});
    /* caméra : elle suit ceux qui avancent, jamais en arrière, et s'arrête quand une bande arrive */
    if(S.lock==null){var want=heroCam()-380;if(want>S.camX)S.camX+=Math.min(want-S.camX,420*dt);S.camX=Math.min(S.camX,S.end-W+200)}
    else S.camX+=(S.lock-S.camX)*Math.min(1,dt*6);
    var lead=Math.max.apply(null,alive().map(function(h){return h.x}).concat([0]));
    if(S.lock==null&&S.wave<S.trig.length&&lead>S.trig[S.wave]){startWave(S.wave);S.wave++}
    S.en=S.en.filter(function(e){return enemyStep(C,e,dt)});
    if(S.lock!=null&&!S.en.some(function(e){return !e.ko})){S.lock=null;if(S.boss&&S.boss.ko&&!S.done){S.done=true;setTimeout(function(){if(S&&!S.ended)levelDone(C)},1400)}else{S.adv=2.6;snd('go')}}
    if(S.adv>0)S.adv-=dt;
    hazardStep(C,dt);teleStep(C,dt);
    S.shots=S.shots.filter(function(s){s.t+=dt;s.x+=s.vx*dt;s.y+=(s.vy||0)*dt;var hit=null;alive().forEach(function(h){if(!hit&&Math.abs(s.x-h.x)<26&&Math.abs(s.y-h.y)<26&&h.z<90&&hurtHero(C,h,s.dmg,s.vx>0?170:-170,s.k==='barrelS'))hit=h});
      if(hit){if(s.k==='hook'&&s.from&&!s.from.ko){hit.down=0;hit.st='hurt';hit.ph=0;hit.vx=0;hit.x=s.from.x+s.from.face*70;hit.y=s.from.y;s.from.st='wind';s.from.ph=0;s.from.wmul=.3;s.from.combo=0;s.from.mv=null;say('Attrapé !',1)}fxHit(s.x,s.y,70,'#3fae5a',s.k==='hook'?'CROC':'CLING');return false}
      return s.t<2.6&&s.y>Y0&&s.y<Y1+10});
    S.items=S.items.filter(function(it){it.t+=dt;var got=null;alive().forEach(function(h){if(!got&&Math.abs(it.x-h.x)<36&&Math.abs(it.y-h.y)<28)got=h});if(got){var h=got;
        if(it.kind==='pizza'){h.hp=Math.min(100,h.hp+S.D.heal);pop(C,'+'+S.D.heal+' vie','#3fe09a','36px')}else if(it.kind==='kebab'){h.hp=100;pop(C,'Vie pleine !','#3fe09a','36px')}else if(it.kind==='soda'){h.sp=1;pop(C,'Jauge pleine !','#f3c623','36px')}else{S.score+=300;pop(C,'+300','#f3c623','36px')}snd('pickup');return false}return it.t<20});
    sendSnap(rdt)}
  function sendSnap(dt){if(!S.host)return;S.snapT-=dt;if(S.snapT<=0){S.snapT=1/15;try{net.relay(snapshot())}catch(e){}}}

  /* ---------- rendu ---------- */
  function shadow(g,x,y,s,big,z){g.fillStyle='rgba(0,0,0,'+(.28-Math.min(.18,z/900))+')';g.beginPath();g.ellipse(x,y,26*s*big*(1-Math.min(.4,z/500)),7*s,0,0,7);g.fill()}
  function drawTele(g,cx,t){var a=t.t/t.dur,p=.35+.25*Math.sin(t.t*20);
    g.save();if(t.k==='lane'){var x0=Math.min(t.x0,t.x1)-cx,x1=Math.max(t.x0,t.x1)-cx;g.fillStyle='rgba(226,54,27,'+(.18+.2*a)+')';g.fillRect(x0,t.y-26,x1-x0,52);g.strokeStyle='rgba(226,54,27,'+p+')';g.lineWidth=3;g.setLineDash([14,10]);g.strokeRect(x0,t.y-26,x1-x0,52);g.setLineDash([]);
        var dir=t.x1>t.x0?1:-1;for(var i=0;i<5;i++){var ax=t.x0-cx+dir*(60+i*160+(t.t*300)%160);ag.txt(g,dir>0?'›':'‹',ax,t.y,40,'rgba(255,255,255,.7)')}}
    else{var r=t.r;g.translate(t.x-cx,t.y);g.scale(1,.42);g.fillStyle='rgba(226,54,27,.16)';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='rgba(226,54,27,'+(.25+.3*a)+')';g.beginPath();g.arc(0,0,r*Math.min(1,a),0,7);g.fill();g.strokeStyle='rgba(226,54,27,'+(p+.2)+')';g.lineWidth=5;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
    g.restore()}
  function drawHazard(g,z,cx,t){var x=z.x-cx,s=sc(z.y);
    if(z.t<z.warn){if(z.k==='beam'){g.save();g.translate(x,z.y);g.scale(1,.4);var a=z.t/z.warn;g.fillStyle='rgba(0,0,0,'+(.15+.35*a)+')';g.beginPath();g.arc(0,0,60*(.4+.6*a),0,7);g.fill();g.restore();ag.txt(g,'!',x,z.y-120,40,'#e2361b');return}
      var side=z.vx>0?24:W-24;if((t*8|0)%2){g.fillStyle='#e2361b';g.beginPath();g.moveTo(side,z.y-60);g.lineTo(side+(z.vx>0?-1:1)*-30,z.y-40);g.lineTo(side,z.y-20);g.fill();ag.txt(g,'!',side+(z.vx>0?14:-14),z.y-40,26,'#fff')}
      g.fillStyle='rgba(226,54,27,.15)';g.fillRect(0,z.y-24,W,48);return}
    if(z.k==='beam'){var fall=Math.min(1,(z.t-z.warn)/.12),yy=z.y-(1-fall)*400;g.save();g.translate(x,yy);g.rotate(.15);g.fillStyle='#c8322a';g.strokeStyle=INK;g.lineWidth=3;g.fillRect(-60,-14,120,22);g.strokeRect(-60,-14,120,22);g.fillStyle='rgba(0,0,0,.2)';for(var i=-50;i<60;i+=20)g.fillRect(i,-14,6,22);g.restore();return}
    g.save();g.translate(x,z.y);g.scale(s,s);if(z.vx<0)g.scale(-1,1);g.strokeStyle=INK;g.lineWidth=3;
    if(z.k==='car'){g.fillStyle='#3fa9ff';ag.rr(g,-90,-58,180,40,10);g.fill();g.stroke();ag.rr(g,-50,-86,100,32,10);g.fill();g.stroke();g.fillStyle='rgba(220,240,255,.85)';g.fillRect(-42,-80,38,22);g.fillRect(4,-80,38,22);g.fillStyle=INK;g.beginPath();g.arc(-52,-16,16,0,7);g.arc(52,-16,16,0,7);g.fill();g.fillStyle='#f3c623';g.fillRect(82,-50,8,10)}
    else if(z.k==='velo'){g.beginPath();g.arc(-28,-18,18,0,7);g.arc(28,-18,18,0,7);g.stroke();g.beginPath();g.moveTo(-28,-18);g.lineTo(0,-44);g.lineTo(28,-18);g.moveTo(0,-44);g.lineTo(-6,-60);g.stroke();
      drawGuy(g,{x:-4,y:-30,z:0,s:.7,face:1,p:pose('jump',0,t,0),col:['#e2361b','#2a2a33','#141210'],hat:'helmet',t:t,seed:1})}
    else if(z.k==='cart'){g.fillStyle='#8a9aa8';g.fillRect(-60,-60,120,40);g.strokeRect(-60,-60,120,40);g.fillStyle='#c9a23a';g.fillRect(-50,-90,40,30);g.strokeRect(-50,-90,40,30);g.fillStyle='#7a3fb0';g.fillRect(0,-84,44,24);g.strokeRect(0,-84,44,24);g.fillStyle=INK;g.beginPath();g.arc(-40,-12,10,0,7);g.arc(40,-12,10,0,7);g.fill()}
    else if(z.k==='barrel'){g.translate(0,-28);g.rotate(z.rot||0);g.fillStyle='#8a5a2a';g.beginPath();g.arc(0,0,26,0,7);g.fill();g.stroke();g.strokeStyle='#3a2a1a';g.lineWidth=4;g.beginPath();g.moveTo(-26,0);g.lineTo(26,0);g.moveTo(0,-26);g.lineTo(0,26);g.stroke()}
    g.restore()}
  function draw(C,dt){var g=C.g;dt=dt||1/60;
    if(!S){g.fillStyle=INK;g.fillRect(0,0,W,H);ag.txt(g,'COUP DE BÂTON',W/2,H/2,64,'#f3c623');return}
    var L=LV[S.lv],cx=S.camX,t=S.t;
    bg(g,cx,L.th,t);
    S.tele.forEach(function(tl){drawTele(g,cx,tl)});
    S.rings.forEach(function(r){g.save();g.translate(r.x-cx,r.y);g.scale(1,.42);g.strokeStyle=r.col;g.globalAlpha=1-r.r/r.max;g.lineWidth=r.fx?6:14;g.beginPath();g.arc(0,0,r.r,0,7);g.stroke();g.restore()});
    S.hz.forEach(function(z){if(z.k!=='beam'||z.t<z.warn)drawHazard(g,z,cx,t)});
    var list=[];S.props.forEach(function(p){if(p.hp>0)list.push({y:p.y,k:'p',o:p})});S.items.forEach(function(i){list.push({y:i.y-1,k:'i',o:i})});S.en.forEach(function(e){list.push({y:e.y,k:'e',o:e})});S.heroes.forEach(function(h){list.push({y:h.y+.5,k:'h',o:h})});S.shots.forEach(function(s){list.push({y:s.y+1,k:'s',o:s})});
    S.hz.forEach(function(z){if(z.k==='beam'&&z.t>=z.warn)list.push({y:z.y+2,k:'z',o:z})});S.pt.forEach(function(p){if(p.k!=='spark')list.push({y:p.y+3,k:'pt',o:p})});
    list.sort(function(a,b){return a.y-b.y});
    list.forEach(function(it){var o=it.o,x=o.x-cx,s=sc(o.y);if(x<-180||x>W+180)return;
      if(it.k==='pt'){var a=1-o.t/o.l;if(o.k==='dust'){g.fillStyle=o.c+(a*.6)+')';g.beginPath();g.arc(x,o.y-o.z,o.r*(1.4-a*.4),0,7);g.fill()}else{g.save();g.translate(x,o.y-o.z);g.rotate(o.rot+o.t*10);g.fillStyle=o.c;g.globalAlpha=Math.min(1,a*2);g.fillRect(-o.r/2,-o.r/2,o.r,o.r);g.restore()}return}
      if(it.k==='z'){drawHazard(g,o,cx,t);return}
      if(it.k!=='s')shadow(g,x,o.y,s,o.T&&o.T.big||1,o.z||0);
      if(it.k==='p'){g.save();g.translate(x,o.y);g.scale(s,s);g.strokeStyle=INK;g.lineWidth=3;
        if(o.kind==='caisse'){g.fillStyle='#b07a42';g.fillRect(-26,-50,52,50);g.strokeRect(-26,-50,52,50);g.beginPath();g.moveTo(-26,-50);g.lineTo(26,0);g.moveTo(26,-50);g.lineTo(-26,0);g.stroke()}
        else if(o.kind==='baril'){g.fillStyle='#3a6a9a';ag.rr(g,-20,-56,40,56,6);g.fill();g.stroke();g.fillStyle='#2a4a6a';g.fillRect(-20,-40,40,6);g.fillRect(-20,-18,40,6)}
        else{g.fillStyle='#5a6a5a';g.beginPath();g.moveTo(-20,-50);g.lineTo(20,-50);g.lineTo(16,0);g.lineTo(-16,0);g.closePath();g.fill();g.stroke();g.fillStyle='#4a5a4a';ag.rr(g,-24,-58,48,10,4);g.fill();g.stroke()}g.restore()}
      else if(it.k==='i'){var by=o.y-8-Math.abs(Math.sin(o.t*4))*6;if(o.t>17&&(o.t*8|0)%2)return;g.save();g.translate(x,by);g.scale(s,s);g.strokeStyle=INK;g.lineWidth=2.5;
        if(o.kind==='pizza'){g.fillStyle='#f3c623';g.beginPath();g.moveTo(-16,0);g.lineTo(16,0);g.lineTo(0,-26);g.closePath();g.fill();g.stroke();g.fillStyle='#e2361b';g.beginPath();g.arc(-3,-7,3,0,7);g.arc(5,-5,3,0,7);g.arc(1,-15,3,0,7);g.fill()}
        else if(o.kind==='kebab'){g.fillStyle='#e8c88a';g.beginPath();g.ellipse(0,-12,20,12,0,0,7);g.fill();g.stroke();g.fillStyle='#8a4a2a';g.fillRect(-14,-16,28,6);g.fillStyle='#3fae5a';g.fillRect(-12,-10,24,3)}
        else if(o.kind==='soda'){g.fillStyle='#3fa9ff';ag.rr(g,-8,-28,16,28,4);g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(-8,-18,16,6)}
        else{g.fillStyle='#f3c623';g.beginPath();g.arc(0,-14,12,0,7);g.fill();g.stroke();ag.txt(g,'€',0,-13,14,'#8a6a10')}g.restore()}
      else if(it.k==='s'){g.save();g.translate(x,o.y-o.z);g.rotate(o.k==='hook'?0:o.t*14);g.strokeStyle=INK;g.lineWidth=2;
        if(o.k==='ticket'){g.fillStyle='#f3c623';g.fillRect(-10,-6,20,12);g.strokeRect(-10,-6,20,12)}
        else if(o.k==='barrelS'){g.fillStyle='#8a5a2a';g.beginPath();g.arc(0,0,14,0,7);g.fill();g.stroke()}
        else if(o.k==='hook'){g.strokeStyle='#c8d0d8';g.lineWidth=5;g.beginPath();g.arc(0,0,12,-1.2,2.4);g.stroke()}
        else{g.fillStyle='#3fae5a';ag.rr(g,-4,-10,8,20,3);g.fill();g.stroke()}g.restore()}
      else if(it.k==='h'){drawHero(g,o,x,s,t,dt)}
      else drawEnemy(g,o,x,s,t,dt)});
    /* étincelles et bulles de coups par-dessus */
    S.pt.forEach(function(p){if(p.k!=='spark')return;var a=1-p.t/p.l;g.strokeStyle=p.c;g.globalAlpha=a;g.lineWidth=3;g.beginPath();g.moveTo(p.x-cx,p.y-p.z);g.lineTo(p.x-cx-p.vx*.03,p.y-p.z+p.vz*.03);g.stroke();g.globalAlpha=1});
    S.fx.forEach(function(f){var x=f.x-cx,y=f.y-f.z-f.t*50,k=f.plain?1:1+f.t*1.4;g.save();g.globalAlpha=Math.max(0,1-f.t*1.9);g.translate(x,y);g.rotate(f.plain?0:-.15);
      if(!f.plain){g.fillStyle=f.col;g.strokeStyle=INK;g.lineWidth=3;g.beginPath();for(var i=0;i<12;i++){var a=i/12*Math.PI*2,r=(i%2?14:30)*k;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke();ag.txt(g,f.txt,0,1,14*k,INK)}
      else{g.strokeStyle=INK;g.lineWidth=5;g.font='400 24px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(f.txt,0,0);ag.txt(g,f.txt,0,0,24,f.col)}g.restore()});
    hud(g,L,t)}
  function drawGhosts(g,o,x,s,t,col,P,extra){o.ghosts.forEach(function(gh){g.globalAlpha=.35*(1-gh.t/.3);drawGuy(g,Object.assign({x:gh.x-S.camX,y:gh.y,z:gh.z,s:s,face:gh.f,p:P,col:col,t:t,seed:0,roll:gh.r},extra||{}));g.globalAlpha=1})}
  function drawHero(g,h,x,s,t,dt){if(h.inv>0&&h.down<=0&&!h.out&&(t*12|0)%2)return;var st=h.st,dur=DUR[st]||1,P=blend(h,heroPose(st,cl(h.ph/dur,0,1),t,h.walk,h.z),dt,/atk|spin|jatk|dodge/.test(st));
    var lying=h.down>0||h.out,rot=lying?(h.z>4?-.9:-1.5):0,roll=st==='dodge'?cl(h.ph/DUR.dodge,0,1)*Math.PI*2:0,col=h.out?['#8a8478','#5a5650','#5a5650']:h.col;
    drawGhosts(g,h,x,s,t,col,P,{hat:'bandana',wpn:'stick',tank:1,skin:h.skin});
    if(st==='spin'){g.save();g.translate(x,h.y-h.z-60*s);g.scale(1,.35);g.strokeStyle='rgba(243,198,35,.75)';g.lineWidth=12;g.beginPath();g.arc(0,0,105*s,h.ph*30,h.ph*30+4.5);g.stroke();g.restore()}
    /* traînée du coup */
    if(h.trail.length>1){g.save();for(var i=1;i<h.trail.length;i++){var a=h.trail[i-1],b=h.trail[i];g.globalAlpha=.45*(1-b[4]/.12);g.fillStyle=h.col[2];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.lineTo(b[2],b[3]);g.lineTo(b[0],b[1]);g.closePath();g.fill()}g.restore()}
    var out={};drawGuy(g,{x:x,y:h.y,z:h.z,s:s,face:st==='spin'?((h.ph*18|0)%2?1:-1):h.face,p:P,col:col,hat:'bandana',tank:1,t:t,rot:rot,roll:roll*(1),ko:h.out,hurt:st==='hurt'||lying,skin:h.skin,wpn:'stick',sq:h.sq,seed:h.seed,out:out});
    if(out.tip&&/atk|jatk/.test(st)&&h.ph/dur>.15&&h.ph/dur<.85)h.trail.push([out.h[0],out.h[1],out.tip[0],out.tip[1],0]);
    if(S.n>1){ag.mono(g,h.out?h.name+' · K.O.':h.name,x,h.y-h.z-150*s,12,h.col[0]==='#f1ece2'?'#f1ece2':h.col[0]);}
    if(h.dead||h.out){for(i=0;i<3;i++){var aa=t*5+i*2.1;ag.txt(g,'★',x+Math.cos(aa)*22-h.face*30*s,h.y-30*s+Math.sin(aa)*7,16,'#f3c623')}}}
  function drawEnemy(g,e,x,s,t,dt){var T=e.T,big=T.big||1;if(e.ko&&e.koT>2&&(t*12|0)%2)return;
    var st=e.ko||e.down>0?'hurt':e.st,P=blend(e,pose(st,e.st==='wind'?e.ph/((T.wind||.5)*.9):e.ph/.3,t+e.seed,e.walk,big),dt,/punch|kick|slam|swing|throw/.test(st));
    var wpn=T.wpn||null;if(wpn&&P.stick==null)P.stick=st==='wind'?-2.5:-1.15;
    var lying=(e.ko||e.down>0),rot=lying?(e.z<20?-1.45:-.8):0,winding=e.st==='wind'&&!lying;
    drawGhosts(g,e,x,s*big,t,e.T.col,P,{hat:T.hat,wpn:wpn,boss:e.boss});
    if(winding&&(t*14|0)%2)INK='#e2361b';
    drawGuy(g,{x:x,y:e.y,z:e.z,s:s*big,face:e.face,p:P,col:T.col,hat:T.hat,t:t,rot:rot,ko:!!e.ko,hurt:st==='hurt',angry:winding||e.boss,boss:e.boss,elite:e.elite,flash:e.flash>0,shield:T.shield&&!(e.gb>0)&&!lying,wpn:wpn,sq:e.sq,seed:e.seed});
    INK='#141210';
    if(winding)ag.txt(g,'!',x,e.y-e.z-160*s*big,36,'#e2361b');
    if(e.gb>0&&!lying)ag.txt(g,'garde cassée',x,e.y-e.z-150*s*big,14,'#8a9aa8');
    if(e.ko&&e.z<5){for(var i=0;i<3;i++){var a=t*5+i*2.1;ag.txt(g,'★',x+Math.cos(a)*24-e.face*30*s,e.y-36*s+Math.sin(a)*7,16,'#f3c623')}}
    if(!e.ko&&!e.boss&&e.hp<e.max){var y=e.y-e.z-150*s*big+16;g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x-24,y,48,6);g.fillStyle=e.elite?'#f3c623':'#e2361b';g.fillRect(x-24,y,48*Math.max(0,e.hp)/e.max,6)}}
  function hud(g,L,t){var hs=S.heroes,w=hs.length>2?228:300;
    hs.forEach(function(h,i){var x=12+i*(w+8);g.fillStyle='rgba(20,18,16,.78)';ag.rr(g,x,12,w,58,12);g.fill();ag.txt(g,S.n>1&&!(S.net&&h.id===net.me.id)?'J'+(h.pi+1):'TOI',x+26,30,18,h.col[0]);
      var bw=w-62;g.fillStyle='#3a3530';g.fillRect(x+50,20,bw,14);g.fillStyle=h.out?'#5a5650':h.hp<30?((t*4|0)%2?'#e2361b':'#ff7a5a'):'#3fe09a';g.fillRect(x+50,20,bw*h.hp/100,14);
      g.fillStyle='#3a3530';g.fillRect(x+50,40,bw,8);g.fillStyle=h.sp>=1?((t*6|0)%2?'#fff':'#f3c623'):'#f3c623';g.fillRect(x+50,40,bw*h.sp,8);
      ag.mono(g,S.n>1?String(h.name).slice(0,16):'jauge tourniquet',x+50,60,11,'#bdb6a8','left')});
    ag.mono(g,'Niveau '+(S.lv+1)+' · '+L.n+' · '+S.D.name,W-16,22,13,'#f1ece2','right');
    ag.mono(g,'♥ '+S.lives+'   '+S.score+' pts',W-16,42,13,'#f3c623','right');
    /* le chemin parcouru */
    var px=W-236,py=60,pw=220;g.fillStyle='rgba(20,18,16,.6)';g.fillRect(px,py,pw,6);var hx=cl((S.camX+W/2)/S.end,0,1);g.fillStyle='#f1ece2';g.fillRect(px,py,pw*hx,6);
    (S.trig.length?S.trig:LV[S.lv].waves.map(function(w,i){return 520+i*900})).forEach(function(tx,i){g.fillStyle=i<S.wave?'#5a5650':'#e2361b';g.fillRect(px+pw*tx/S.end-2,py-3,4,12)});ag.txt(g,'☠',px+pw+8,py+3,14,'#e2361b');
    if(S.combo>=3){var k=Math.min(1,S.comboT||1);g.globalAlpha=Math.min(1,k*2);ag.txt(g,S.combo+' COUPS',W-90,110,30+Math.min(20,S.combo),'#f3c623');ag.mono(g,'×'+(1+Math.min(S.combo,30)/30).toFixed(1)+' points',W-90,136,12,'#f1ece2');g.globalAlpha=1}
    if(S.boss&&!S.boss.ko&&S.intro<=0){var b=S.boss;g.fillStyle='rgba(20,18,16,.85)';ag.rr(g,W/2-250,H-48,500,36,10);g.fill();ag.txt(g,b.T.name||'',W/2-160,H-30,18,'#f3c623');g.fillStyle='#3a3530';g.fillRect(W/2-70,H-38,300,14);g.fillStyle='#e2361b';g.fillRect(W/2-70,H-38,300*Math.max(0,b.hp)/b.max,14);
      if(b.T.p2){g.fillStyle='#f1ece2';g.fillRect(W/2-70+300*.55,H-40,2,18);if(b.T.p3)g.fillRect(W/2-70+300*.25,H-40,2,18)}}
    if(S.adv>0&&(t*3|0)%2===0)ag.txt(g,'AVANCE  →',W-150,H/2-40,48,'#f3c623');
    if(S.intro>0){var a=Math.min(1,(1.8-S.intro)*4,S.intro*3);g.globalAlpha=a;g.fillStyle='rgba(20,18,16,.85)';g.fillRect(0,H/2-70,W,110);g.fillStyle='#e2361b';g.fillRect(0,H/2-70,W,6);g.fillRect(0,H/2+34,W,6);
      ag.mono(g,'CHEF DU NIVEAU',W/2,H/2-40,14,'#f3c623');ag.txt(g,S.introB||'',W/2-(1-a)*200,H/2,58,'#f1ece2');g.globalAlpha=1}
    if(S.msgT>0&&S.intro<=0){g.globalAlpha=Math.min(1,S.msgT);g.strokeStyle=INK;g.lineWidth=8;g.font='400 52px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(S.msg,W/2,170);ag.txt(g,S.msg,W/2,170,52,'#f1ece2');g.globalAlpha=1}}

  /* ---------- branchement au moteur des jeux ---------- */
  function keysText(C){var k=function(s){return '<kbd>'+s+'</kbd>'};
    if(C.mode==='duo')return '<b>Joueur 1</b> : '+k('Z')+k('Q')+k('S')+k('D')+' bouger · '+k('F')+' coup · '+k('G')+' saut · '+k('H')+' esquive · '+k('R')+' tourniquet<br><b>Joueur 2</b> : flèches · '+k('K')+' coup · '+k('L')+' saut · '+k('O')+' esquive · '+k('P')+' tourniquet (ou pavé num. 1 2 3 0)';
    return k('←')+k('→')+k('↑')+k('↓')+' ou '+k('Z')+k('Q')+k('S')+k('D')+' bouger · '+k('Espace')+' ou '+k('J')+' coup (3 fois = enchaînement) · '+k('K')+' sauter (+ coup en l\'air) · '+k('L')+' esquive · '+k('I')+' ou '+k('E')+' tourniquet (gratuit jauge pleine)'}
  var TIPS='<br><span style="opacity:.8">Les voyous tapent fort : esquive au bon moment (ça remplit la jauge), le bouclier se casse avec le 3<sup>e</sup> coup ou un coup sauté, et saute par-dessus les ondes du chef.</span>';
  PP.arcade({id:'baton',
    setup:function(C){CC=C;S=null;C.keysText(keysText(C));
      if(C.mode==='online'){C.listen(function(m){onNet(C,m)});
        if(net.isHost){fresh(C,0);C.over('Coup de Bâton · en salon','Jusqu\'à 4 joueurs sur le même chemin, vies partagées. Les voyous et les chefs ont plus de vie quand vous êtes plus nombreux.'+TIPS+levelButtons(maxSaved(),0),'Lancer le niveau 1',function(){hostGo(C,S?S.lv:0)})}
        else{C.over('Coup de Bâton · en salon','Le chef du salon lance la partie. Tu joues avec les flèches ou ZQSD, Espace/J pour taper, K sauter, L esquive, I tourniquet.'+TIPS,false);setTimeout(function(){try{net.relay({t:'bt-hello'})}catch(e){}},300)}
        return}
      var sv=saved(C.mode);fresh(C,sv);var D=S.D;
      C.over('Coup de Bâton · '+(C.mode==='duo'?'à 2 sur le même clavier':D.name),'C\'est toi qui avances sur le chemin : à chaque coin de rue une bande te tombe dessus, et un chef t\'attend au bout du niveau. Gare aux pièges sur la route.'+(C.mode==='duo'?'<br><b>À deux</b> : vies partagées, les ennemis ont plus de vie.':'')+'<br>'+S.lives+' vies · niveau atteint : <b>'+(sv+1)+'</b>'+TIPS+levelButtons(sv,sv),'Jouer le niveau '+(sv+1))},
    start:function(C){fresh(C,S?S.lv:saved(C.mode))},
    key:function(C,code,down){if(!down||!C.running||!S)return;
      if(S.guest){ACTS.forEach(function(a){if(KM.solo[a].indexOf(code)>=0)net.relay({t:'bt-a',a:a})});return}
      S.heroes.forEach(function(h){if(!h.km)return;ACTS.forEach(function(a){if(h.km[a].indexOf(code)>=0)press(C,h,a)})})},
    mouse:function(C,t){if(t!=='down'||!C.running||!S||C.mode==='duo')return;if(S.guest){net.relay({t:'bt-a',a:'atk'});return}var h=S.heroes.filter(function(x){return x.km})[0];press(C,h,'atk')},
    step:step,
    draw:draw});
  function maxSaved(){return Math.max.apply(null,['facile','normal','difficile','duo','online'].map(saved))}
  function levelButtons(max,on){return '<div class="bt-lv">'+LV.map(function(l,i){return '<button type="button" data-bt-lv="'+i+'"'+(i>max?' disabled':'')+(i===on?' class="on"':'')+'>'+(i>max?'🔒 ':'')+(i+1)+'. '+l.n+'</button>'}).join('')+'</div>'}

  var CSS=document.createElement('style');CSS.textContent='.bt-lv{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px auto 0;max-width:560px}.bt-lv button{font:600 12.5px var(--font,Inter),sans-serif;padding:7px 10px;border-radius:10px;border:2px solid #f1ece2;background:rgba(20,18,16,.55);color:#f1ece2;cursor:pointer}.bt-lv button.on{background:#f3c623;color:#141210;border-color:#f3c623}.bt-lv button:disabled{opacity:.35;cursor:default}';document.head.appendChild(CSS);
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bt-lv]');if(!b||!CC)return;e.preventDefault();e.stopPropagation();var i=+b.dataset.btLv;fresh(CC,i);document.querySelectorAll('.bt-lv button').forEach(function(x){x.classList.toggle('on',x===b)});var st=document.getElementById('baton-start');if(st)st.textContent=(CC.mode==='online'?'Lancer le niveau ':'Jouer le niveau ')+(i+1)},true);
  /* pour les tests */
  PP._bt={S:function(){return S},press:function(a,i){if(S&&CC)press(CC,S.heroes[i||0],a)},wave:function(){if(S){S.lock=null;S.en=[];}},go:function(lv){if(CC){fresh(CC,lv);CC.go()}},C:function(){return CC},snap:function(){S.host=true;var d=JSON.parse(JSON.stringify(snapshot()));S.host=false;return d},asGuest:function(d){guestStart(CC,d.lv);applySnap(CC,d)},boss:function(){if(S){S.lock=null;S.en=[];S.wave=S.trig.length-1;S.camX=S.end-1100;S.heroes.forEach(function(h){h.x=S.end-700})}}};
})();
