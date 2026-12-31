/* Pixel Pause — Coup de Bâton, le moteur (refait le 31/12/2026) : lieux, voyous, boss, niveaux, coups, robot, et les photos envoyées en salon.
   Rien n'est dessiné ici (voir baton-dessin.js) et rien n'est lu au clavier (voir baton.js).

   S = PP_BATON.neuf(plan, o)   une partie ; pas(S, dt) la fait avancer ; geste(S, i, k, on) appuie sur une commande du joueur i :
       g d h b = marcher ; a = frapper (maintenir = coup fort) ; s = sauter ; e = esquiver ; t = tourniquet
   Le sol va de Y0+22 (le fond) à Y1 (devant). z = hauteur au-dessus du sol. S.camX = bord gauche de l'image de 960 px, S.lock = bord d'un combat en cours.
   S.ev(nom, a, b, c) prévient le jeu : sons, annonces, secousses. */
window.PP_BATON=(function(){
  'use strict';
  var W=960,H=540,Y0=330,Y1=512,HAUT=Y0+22;
  function cl(v,a,b){return v<a?a:v>b?b:v}
  function rng(s){return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function ale(a,b){return a+Math.random()*(b-a)}
  function un(l){return l[Math.floor(Math.random()*l.length)]}

  /* ================= les 10 lieux ================= */
  /* pg = le piège du lieu : m = passe (traverse la rue), tombe (du ciel) ou jet (sort du sol) ; s = son dessin */
  var LIEUX=[
    {id:'rue',n:'La rue',neuf:['voyou','batte'],boss:'momo',pg:{m:'passe',s:'voiture',v:840,r:78}},
    {id:'parc',n:'Le parc',neuf:['rapide','chien'],boss:'fusee',pg:{m:'passe',s:'velo',v:620,r:42}},
    {id:'metro',n:'Le métro',neuf:['lanceur'],boss:'ctrl',pg:{m:'passe',s:'chariot',v:700,r:56}},
    {id:'chantier',n:'Le chantier',neuf:['bouclier','costaud'],boss:'chef',pg:{m:'tombe',s:'poutre',r:58}},
    {id:'port',n:'Le port',neuf:['matelot'],boss:'harpon',pg:{m:'passe',s:'tonneau',v:400,r:32}},
    {id:'foire',n:'La fête foraine',neuf:['petard'],boss:'zozo',pg:{m:'passe',s:'tampon',v:640,r:58}},
    {id:'ski',n:'La station de ski',neuf:['luge'],boss:'yeti',pg:{m:'passe',s:'boule',v:520,r:46}},
    {id:'egout',n:'Les égouts',neuf:['rat'],boss:'rats',pg:{m:'jet',s:'eau',r:52}},
    {id:'usine',n:'L\'usine',neuf:['soudeur'],boss:'meca',pg:{m:'tombe',s:'caisse',r:58}},
    {id:'toit',n:'Les toits',neuf:['ninja'],boss:'boss',pg:{m:'tombe',s:'pot',r:46}}
  ];

  /* ================= les voyous : pv, vitesse, dégâts, allonge, temps d'armement, coups d'affilée, prix dans une vague ================= */
  var TYPES={
    voyou:{pv:38,v:112,dg:9,al:62,arme:.52,suite:2,prix:1,pts:100},
    batte:{pv:48,v:94,dg:15,al:98,arme:.74,suite:1,prix:1.5,pts:180,outil:'batte'},
    rapide:{pv:30,v:172,dg:7,al:58,arme:.36,suite:3,prix:1.3,pts:130,elan:1},
    chien:{pv:20,v:215,dg:8,al:210,arme:.5,suite:1,prix:1.1,pts:120,sp:'bond',bas:1},
    lanceur:{pv:32,v:100,dg:10,al:58,arme:.62,suite:1,prix:1.4,pts:150,sp:'jette'},
    bouclier:{pv:52,v:90,dg:12,al:66,arme:.52,suite:2,prix:1.8,pts:200,bouc:1},
    costaud:{pv:98,v:72,dg:20,al:78,arme:.7,suite:1,prix:2.6,pts:260,gros:1.24,dur:1},
    matelot:{pv:56,v:92,dg:13,al:116,arme:.66,suite:2,prix:1.8,pts:200,outil:'rame'},
    petard:{pv:24,v:150,dg:24,al:58,arme:.95,suite:1,prix:1.5,pts:160,sp:'boum'},
    luge:{pv:40,v:110,dg:15,al:420,arme:.75,suite:1,prix:1.6,pts:180,sp:'fonce'},
    rat:{pv:9,v:200,dg:5,al:40,arme:.3,suite:1,prix:.55,pts:60,bas:1,petit:1},
    soudeur:{pv:62,v:84,dg:16,al:150,arme:.72,suite:1,prix:2.1,pts:230,sp:'flamme'},
    ninja:{pv:40,v:160,dg:11,al:64,arme:.34,suite:3,prix:2,pts:220,esq:.4,sp:'fumee'}
  };

  /* ================= les 10 boss : p = attaques de chaque phase ================= */
  var BOSS={
    momo:{n:'Gros Momo',pv:360,v:84,dg:15,al:92,arme:.6,gros:1.5,p:[['onde','charge'],['onde','charge','charge']],dit:['Personne ne passe dans MA rue !','Là, tu m\'as énervé !']},
    fusee:{n:'La Fusée',pv:330,v:185,dg:12,al:66,arme:.38,gros:1.18,p:[['charge','eventail'],['charge3','eventail']],dit:['Trop lent, tu ne m\'attraperas jamais !','Je passe la seconde !']},
    ctrl:{n:'Le Contrôleur',pv:420,v:98,dg:13,al:72,arme:.5,gros:1.32,p:[['eventail','appel','charge'],['eventail','appel','laser']],dit:['Titre de transport, s\'il vous plaît.','Fraudeur ! FRAUDEUR !']},
    chef:{n:'Le Contremaître',pv:480,v:80,dg:18,al:116,arme:.66,gros:1.42,outil:'masse',p:[['onde','pluie'],['onde','pluie','tour']],dit:['Port du casque obligatoire !','Je vais tout démolir !']},
    harpon:{n:'Capitaine Harpon',pv:520,v:94,dg:16,al:84,arme:.5,gros:1.42,outil:'crochet',p:[['harpon','rouleaux'],['harpon','rouleaux','tour']],dit:['Tu vas finir à la planche !','Mille sabords !']},
    zozo:{n:'Zozo le clown',pv:520,v:130,dg:14,al:70,arme:.45,gros:1.35,p:[['bombes','saut'],['bombes','saut','eventail']],dit:['Hi hi hi ! On joue ?','Fini de rire !']},
    yeti:{n:'Le Yéti',pv:640,v:86,dg:18,al:98,arme:.62,gros:1.62,p:[['rouleaux','onde'],['rouleaux','saut','souffle']],dit:['GROAAAR !','GRRRR… FROID !']},
    rats:{n:'Le Roi des rats',pv:560,v:118,dg:14,al:80,arme:.46,gros:1.38,outil:'sceptre',p:[['appel','souffle'],['appel','souffle','charge3']],dit:['À moi, mes petits !','Tu ne sortiras jamais d\'ici !']},
    meca:{n:'Mécano 3000',pv:700,v:76,dg:19,al:100,arme:.6,gros:1.55,p:[['laser','onde'],['laser','bombes','charge']],dit:['CIBLE REPÉRÉE.','SURCHAUFFE. SURCHAUFFE.']},
    boss:{n:'Le Boss',pv:860,v:112,dg:18,al:88,arme:.46,gros:1.5,p:[['charge','onde','eventail'],['saut','pluie','charge3'],['laser','onde','bombes','appel']],dit:['Alors c\'est toi, le petit au bâton…','Tu tapes comme ma grand-mère !','Cette ville est À MOI !']}
  };
  Object.keys(BOSS).forEach(function(k){var b=BOSS[k];b.boss=1;b.dur=1;b.suite=3;b.pts=1500});

  /* ================= les armes à ramasser : dg = force, al = allonge, n = nombre de coups avant de casser ================= */
  var ARMES=[
    {id:'baton',n:'Bâton',dg:1,al:108,nb:0},
    {id:'batte',n:'Batte à clous',dg:1.4,al:110,nb:14},
    {id:'barre',n:'Barre de fer',dg:1.65,al:112,nb:11},
    {id:'poele',n:'Poêle',dg:1.25,al:100,nb:14,sonne:1},
    {id:'pain',n:'Baguette de pain',dg:.95,al:128,nb:18,soin:2},
    {id:'parapluie',n:'Parapluie',dg:1.15,al:138,nb:14},
    {id:'maillet',n:'Maillet géant',dg:2.3,al:118,nb:7,proj:1},
    {id:'neon',n:'Tube néon',dg:1.9,al:124,nb:10}
  ];
  /* ce qu'on gagne entre deux vagues en survie */
  var BOOSTS={force:['Force','+15 % de dégâts'],coeur:['Cœur','+25 de vie'],vite:['Vitesse','+10 %'],jauge:['Jauge','Elle se remplit plus vite'],vol:['Appétit','Chaque voyou battu te soigne'],long:['Allonge','Tu frappes de plus loin']};

  /* ================= les niveaux ================= */
  var PM=12,NB=LIEUX.length*PM,SORTE=['rue','arene','rue','temps','garde','pchef','rue','casse','tient','rue','arene','boss'];
  /* une vague : on dépense un budget dans la liste des voyous du lieu, les nouveaux d'abord */
  function vague(R,w,prix,elite){var l=[],neuf=LIEUX[w].neuf,vus=[],i;for(i=0;i<w;i++)vus=vus.concat(LIEUX[i].neuf);if(!w)vus=['voyou'];
    while(prix>.5&&l.length<9){var k=R()<.5||!l.length?neuf[Math.floor(R()*neuf.length)]:vus[Math.floor(R()*vus.length)],p=TYPES[k].prix;if(p>prix+.45)k=w===7&&R()<.5?'rat':'voyou',p=TYPES[k].prix;
      if(k==='rat'){l.push('rat','rat','rat');prix-=p*3}else{l.push(k);prix-=p}}
    if(elite&&l.length){i=l.findIndex(function(k){return !TYPES[k].bas});if(i>=0)l[i]+='!'}return l}
  /* o : {w, d = dureté de 0 à 1, k = sorte, g = graine, nv = nombre de vagues} */
  function plan(o){var R=rng((o.g||1)*7919+o.w*131+7),d=o.d,k=o.k,L={w:o.w,d:d,k:k,g:o.g||1,vagues:[],pieges:o.pieges==null?d>.05&&k!=='arene'&&k!=='casse':o.pieges},n,i,b=2.1+d*5.2;
    n=o.nv||{rue:3+Math.round(d*2),temps:3+Math.round(d*1.4),arene:3+Math.round(d*2),garde:3+Math.round(d),pchef:3,boss:1}[k]||0;
    for(i=0;i<n;i++)L.vagues.push(vague(R,o.w,b*(k==='boss'?.8:.72+.5*i/Math.max(1,n-1)),d>.12&&i===n-1&&k!=='boss'));
    if(k==='pchef')L.vagues.push([['voyou','rapide','lanceur','costaud','matelot','costaud','luge','bouclier','soudeur','ninja'][o.w]+'#'].concat(vague(R,o.w,b*.45)));
    if(k==='boss')L.boss=LIEUX[o.w].boss;
    if(k==='temps')L.temps=L.vagues.reduce(function(a,v){return a+v.length},0)*(6.4-d*1.2)+24;
    if(k==='casse')L.temps=26-d*4;if(k==='tient')L.temps=40+Math.round(d*35);
    L.long=k==='rue'||k==='temps'||k==='pchef'||k==='boss'?L.vagues.length*820+(k==='boss'?1500:1000):W;
    L.trig=L.long>W?L.vagues.map(function(v,i){return 520+i*820}):[];if(k==='boss')L.trig.push(520+L.vagues.length*820);
    return L}

  /* ================= une partie ================= */
  function heros(i,o){return {i:i,n:o.n||'',x:150+i*46,y:400+(i%2)*56-(i>1?28:0),z:0,vx:0,vy:0,vz:0,f:1,pv:100,max:100,ja:0,st:'repos',ph:0,t:i*1.7,ma:0,sq:0,inv:1.2,c:{g:0,d:0,h:0,b:0,a:0},buf:'',bt:0,vus:[],sol:0,choc:0,chT:0,ed:0,cg:0,arme:0,ar:0,ko:0,aide:0,rel:0,out:0,gh:[],bo:{force:0,coeur:0,vite:0,jauge:0,vol:0,long:0},pt:0,mal:0,kos:0}}
  /* o : {n joueurs, vies, dur = dureté des coups, pvb = vie des voyous, duel, survie, noms} */
  function neuf(L,o){o=o||{};var n=o.n||1,S={L:L,o:o,w:L.w,d:L.d,k:L.k,n:n,vies:o.vies==null?2:o.vies,vies0:o.vies==null?2:o.vies,hs:[],en:[],pr:[],it:[],sh:[],hz:[],tl:[],rg:[],pt:[],fx:[],camX:0,lock:null,vg:0,att:0,t:0,temps:L.temps||0,score:o.score||0,combo:0,ct:0,best:0,ko:0,perdus:0,mal:0,casses:0,arret:0,lent:0,trem:0,intro:0,av:0,pgT:6,id:1,boss:null,obj:null,fini:false,ok:false,ft:0,why:'',long:L.long,ev:o.ev||function(){}};
    for(var i=0;i<n;i++)S.hs.push(heros(i,{n:o.noms&&o.noms[i]}));
    if(o.garde)o.garde.forEach(function(g,i){var h=S.hs[i];if(h&&g){h.max=g.max;h.pv=cl(g.pv,Math.min(35,g.max),g.max);h.ja=g.ja;h.bo=g.bo;h.arme=g.arme;h.ar=g.ar;h.kos=g.kos;h.pt=g.pt}});
    var R=rng(L.g*31+L.w);
    if(L.long>W){var np=Math.floor(L.long/330);for(i=0;i<np;i++)objet(S,430+i*(L.long-700)/np+R()*140,HAUT+16+R()*120,R)}else if(L.k!=='casse'&&!o.vide)for(i=0;i<3;i++)objet(S,210+i*250+R()*60,HAUT+10+(i%2)*120,R);
    if(L.k==='garde')S.obj={k:'camion',x:480,y:404,pv:220+L.d*160,max:220+L.d*160,fl:0,t:0};
    if(L.k==='casse')S.obj={k:'epave',x:500,y:430,pv:(230+L.d*420)*(o.infini?.5:1),max:(230+L.d*420)*(o.infini?.5:1),fl:0,t:0};
    if(L.long<=W)S.lock=0;if(o.duel){S.hs.forEach(function(h,i){h.x=n===2?[280,680][i]:[240,720,360,600][i];h.y=n===2?430:[390,390,480,480][i];h.f=h.x<480?1:-1;h.inv=.6})}
    return S}
  function objet(S,x,y,R){var r=(R||Math.random)();S.pr.push({id:S.id++,x:x,y:y,pv:1,k:r<.36?'caisse':r<.64?'poubelle':r<.86?'rouge':'machine',s:Math.floor((R||Math.random)()*9)});if(S.pr[S.pr.length-1].k==='machine')S.pr[S.pr.length-1].pv=3}
  function debout(S){return S.hs.filter(function(h){return !h.out&&!h.ko})}
  function dit(S,m,t){S.msg=m;S.msgT=t||1.6}

  /* ---------- petits effets, dessinés par baton-dessin.js ---------- */
  function mot(S,x,y,z,c,m,o){S.fx.push({x:x,y:y,z:z,t:0,c:c,m:m,pl:o?1:0});S.ev('fx',Math.round(x),Math.round(y),[Math.round(z),c,m,o?1:0])}
  function etin(S,x,y,z,c,n){for(var i=0;i<n;i++){var a=Math.random()*6.28,v=ale(140,380);S.pt.push({k:'e',x:x,y:y,z:z,vx:Math.cos(a)*v,vz:Math.sin(a)*v+60,t:0,l:ale(.18,.4),c:c,r:ale(2,4)})}}
  function pous(S,x,y,n,g){for(var i=0;i<n;i++)S.pt.push({k:'p',x:x+ale(-14,14),y:y+ale(-3,5),z:2,vx:ale(-80,80)*(g?2.2:1),vz:ale(15,60),t:0,l:ale(.35,.65),r:ale(5,10)*(g?1.5:1)})}
  function morc(S,x,y,c,n){for(var i=0;i<n;i++)S.pt.push({k:'m',x:x,y:y,z:ale(15,50),vx:ale(-230,230),vz:ale(180,430),t:0,l:ale(.7,1.1),c:c,r:ale(5,11),a:ale(0,6),b:ale(-12,12)})}
  function onde(S,x,y,c,r,v){S.rg.push({x:x,y:y,r:12,m:r,c:c,v:v||760,t:0})}
  var MOTS=['POW !','BAM !','PAF !','BONK !','CRAC !','VLAN !'];
  function choc(S,x,y,z,c,m){mot(S,x,y,z,c||'#fff',m||un(MOTS));etin(S,x,y,z,c==='#fff'?'#ffe27a':c||'#ffe27a',9)}
  function secoue(S,k){S.trem=Math.max(S.trem,k);S.ev('secoue',k)}

  /* ================= les joueurs ================= */
  var DUR={a1:.25,a2:.25,a3:.27,a4:.46,fort:.5,as:.4,el:.42,tour:.62,esq:.36,mal:.28},OCC=/^(a[1-4]|fort|el|tour|esq|mal)$/;
  var COUP={a1:[9,130],a2:[9,130],a3:[11,150],a4:[21,400],fort:[34,520],as:[17,260],el:[16,360],tour:[17,380]};
  function frappe(S,h,st){h.st=st;h.ph=0;h.vus=[];h.cg=0;S.ev(st==='tour'?'tour':st==='fort'||st==='a4'?'gros':'vent',h.i)}
  function appuie(S,h,k){/* une commande qu'on vient de presser ; renvoie vrai si elle est faite */
    if(h.out||h.ko||h.sol>0||S.intro>0||S.fini||h.st==='leve')return false;var occ=OCC.test(h.st),air=h.z>0||h.vz>0,p=h.ph/(DUR[h.st]||1);
    if(k==='a'){if(air){if(h.st==='as')return true;if(h.st==='esq'||h.st==='mal')return false;h.st='as';h.ph=0;h.vus=[];S.ev('vent',h.i);return true}
      if(h.st==='esq'){if(p<.35)return false;frappe(S,h,'el');h.vx=h.f*430;return true}
      if(h.st==='a1'&&p>.62){frappe(S,h,'a2');return true}if(h.st==='a2'&&p>.62){frappe(S,h,'a3');return true}if(h.st==='a3'&&p>.62){frappe(S,h,'a4');return true}
      if(occ)return false;frappe(S,h,'a1');return true}
    if(k==='s'){if(air||occ&&!(/^a[123]$/.test(h.st)&&p>.55))return false;h.vz=455;h.z=.1;h.st='saut';h.ph=0;h.sq=-.7;pous(S,h.x,h.y,4);S.ev('saut',h.i);return true}
    if(k==='e'){if(air||h.ed>0||h.st==='tour'||h.st==='esq'||h.st==='mal')return false;var c=h.c,dx=c.d-c.g,dy=c.b-c.h;if(!dx&&!dy)dx=h.f;h.st='esq';h.ph=0;h.parf=0;h.vx=dx*(dy?350:430);h.vy=dy*250;if(dx)h.f=dx;h.ed=.5;pous(S,h.x,h.y,4);S.ev('esq',h.i);return true}
    if(k==='t'){if(air||h.st==='tour'||h.st==='esq'||h.st==='mal')return false;if(h.ja>=1){h.ja=0;var ami=S.o.duel?null:debout(S).filter(function(q){return q!==h&&q.ja>=1&&q.z<=0&&Math.hypot(q.x-h.x,(q.y-h.y)*1.6)<170})[0];frappe(S,h,'tour');h.inv=Math.max(h.inv,.6);
          if(ami){ami.ja=0;frappe(S,ami,'tour');ami.inv=Math.max(ami.inv,.8);h.inv=.8;coupDuo(S,(h.x+ami.x)/2,(h.y+ami.y)/2,h)}else onde(S,h.x,h.y,'#ffd24a',150)}
        else if(h.pv>12){h.pv-=8;frappe(S,h,'tour')}else return false;return true}
    return false}
  /* les deux jauges pleines, côte à côte : tout l'écran prend */
  function coupDuo(S,x,y,h){S.ev('duo');S.arret=.16;secoue(S,16);onde(S,x,y,'#ffd24a',560,900);onde(S,x,y,'#ff5a3a',420,640);mot(S,x,y,130,'#ffd24a','COUP À DEUX !',1);S.en.forEach(function(e){if(!e.ko&&Math.abs(e.x-x)<620)touche(S,e,52,(e.x<x?-1:1)*420,{proj:1,h:h,st:'duo'})})}
  function geste(S,i,k,on){var h=S.hs[i];if(!h)return;h.c[k]=on?1:0;if('gdhb'.indexOf(k)>=0||!on)return;if(!appuie(S,h,k)){h.buf=k;h.bt=.2}else h.buf=''}

  function pasHeros(S,h,dt){h.t+=dt;h.inv-=dt;h.ed-=dt;if(h.chT>0&&(h.chT-=dt)<=0)h.choc=0;h.sq+=(0-h.sq)*Math.min(1,dt*13);h.gh=h.gh.filter(function(q){return (q.t+=dt)<.24});
    if(h.out)return;if(h.ko){pasKo(S,h,dt);return}
    if(h.sol>0){h.sol-=dt;chute(S,h,dt);h.x+=h.vx*dt;h.vx*=Math.pow(.02,dt);bords(S,h);if(h.sol<=0){h.st='leve';h.ph=0;h.inv=Math.max(h.inv,1)}return}
    if(h.st==='leve'){h.ph+=dt;if(h.ph>.26)h.st='repos';return}
    if(h.buf&&(h.bt-=dt)>0){if(appuie(S,h,h.buf))h.buf=''}else h.buf='';
    var c=h.c,mx=c.d-c.g,my=c.b-c.h,air=h.z>0||h.vz>0,occ=OCC.test(h.st),V=222*(1+h.bo.vite*.1);if(occ||h.st==='as')h.ph+=dt;
    if(h.st==='esq'){h.x+=h.vx*dt;h.y+=h.vy*dt;h.vx*=Math.pow(.12,dt);h.vy*=Math.pow(.12,dt);if(h.gh.length<5&&(h.ph*36|0)!==((h.ph-dt)*36|0))h.gh.push({x:h.x,y:h.y,z:h.z,f:h.f,p:h.ph/DUR.esq,t:0})}
    else if(h.st==='mal'){h.x+=h.vx*dt;h.vx*=Math.pow(.004,dt)}
    else if(occ){/* un pas en avant sur chaque coup ; le tourniquet se déplace */if(h.st==='tour'){h.x+=mx*170*dt;h.y+=my*120*dt}else if(h.st==='el'){h.x+=h.vx*dt;h.vx*=Math.pow(.03,dt)}else if(h.ph<DUR[h.st]*.55)h.x+=h.f*(h.st==='a4'||h.st==='fort'?150:mx===h.f?120:55)*dt}
    else{/* la vitesse monte et descend en douceur */if(h.st==='charge')V*=.42;var k=Math.min(1,dt*(air?7:17));h.vx+=(mx*V*(my?.86:1)-h.vx)*k;h.vy+=(my*V*.66-h.vy)*k;h.x+=h.vx*dt;h.y+=h.vy*dt;if(mx&&h.st!=='as')h.f=mx;
      if(!air){var m=Math.abs(h.vx)+Math.abs(h.vy)*1.3;if(h.st==='charge'){h.cg+=dt;h.ma+=m*dt*.05;if(!c.a){if(h.cg>.32)frappe(S,h,'fort');else h.st='repos';h.cg=0}}
        else{h.st=m>26?'marche':'repos';var a0=Math.floor(h.ma/3.14);h.ma+=m*dt*.052;if(m>26&&Math.floor(h.ma/3.14)!==a0&&Math.random()<.6)pous(S,h.x-h.f*8,h.y,1)}}}
    if(air){h.vz-=1180*dt;h.z+=h.vz*dt;if(h.z<=0){h.z=0;h.vz=0;h.sq=.9;pous(S,h.x,h.y,4);if(h.st==='as'||h.st==='saut')h.st='repos';S.ev('pose',h.i)}else if(h.st!=='as')h.st='saut'}
    bords(S,h);
    if(OCC.test(h.st)&&h.ph>=DUR[h.st]){var maint=c.a&&/^a[1-3]$/.test(h.st)&&!h.buf;h.st=maint?'charge':'repos';h.ph=0;h.cg=0;h.vx=0;h.vy=0;if(h.buf==='a'&&h.bt>0){/* un coup gardé en mémoire repart aussitôt */if(appuie(S,h,'a'))h.buf=''}}
    if(COUP[h.st])coups(S,h)}
  function chute(S,q,dt){var z=q.z;q.vz-=1000*dt;q.z=Math.max(0,q.z+q.vz*dt);if(z>0&&q.z===0){if(q.vz<-190){q.vz=-q.vz*.34;q.z=.1}else q.vz=0;pous(S,q.x,q.y,5,1);if(z>0&&q.vz)S.ev('sol')}}
  function bords(S,h){var a=S.lock!=null?S.lock:S.camX;h.y=cl(h.y,HAUT,Y1);h.x=cl(h.x,a+28,Math.min(a+W-28,S.long>W?S.long-30:W-28))}
  function pasKo(S,h,dt){chute(S,h,dt);h.x+=h.vx*dt;h.vx*=Math.pow(.02,dt);bords(S,h);h.koT+=dt;if(S.fini||S.o.duel)return;
    var amis=debout(S),pres=amis.filter(function(q){return Math.hypot(q.x-h.x,(q.y-h.y)*1.5)<62&&q.z<4})[0];
    if(amis.length){/* un pote peut te relever */if(pres){h.rel+=dt/1.5;if(h.rel>=1){releve(S,h,.5);mot(S,h.x,h.y,130,'#5fe39a','Merci !',1);S.ev('releve',h.i);return}}else h.rel=Math.max(0,h.rel-dt*.5);h.aide-=dt;if(h.aide>0)return}else if(h.koT<1.25)return;
    if(S.vies>0){S.vies--;releve(S,h,1);S.ev('vie',S.vies);repousse(S,h)}else{h.out=1;if(!debout(S).length&&S.hs.every(function(q){return q.out||q.ko}))fin(S,false,'ko')}}
  function releve(S,h,k){h.ko=0;h.rel=0;h.pv=Math.round(h.max*k);h.st='leve';h.ph=0;h.inv=2.4;h.z=0;h.vz=0;h.sol=0;onde(S,h.x,h.y,'#5fe39a',130)}
  function repousse(S,h){onde(S,h.x,h.y,'#fff',240);S.en.forEach(function(e){if(e.ko||e.T.boss)return;var d=e.x-h.x;if(Math.abs(d)<270)tombe(e,(d<0?-1:1)*340,220,.9)})}
  function tombe(e,vx,vz,t){e.sol=t;e.vz=vz;e.z=Math.max(e.z,.1);e.vx=vx;e.st='sol';e.mv=null;e.att=0;e.charge=0;e.bond=0;e.fl2=0}

  /* un joueur reçoit un coup */
  function mal(S,h,dg,kx,proj,o){if(h.out||h.ko||h.inv>0||h.sol>0||S.fini||S.intro>0||S.o.dieu)return false;
    if(h.st==='esq'&&h.ph<DUR.esq*.85){if(!h.parf){h.parf=1;h.ja=Math.min(1,h.ja+.22);h.inv=.25;S.lent=Math.max(S.lent,.28);mot(S,h.x,h.y,120,'#5fe39a','ESQUIVE !',1);S.ev('parfait',h.i)}return false}
    dg=dg*(S.o.dur||1);h.pv-=dg;h.mal+=dg;S.mal+=dg;h.fl=.12;S.combo=0;h.vx=kx;S.ev('mal',h.i);secoue(S,proj?9:5);choc(S,h.x,h.y,h.z+72,'#ff6a4a');S.arret=Math.max(S.arret,proj?.08:.045);h.choc++;h.chT=1.3;h.cg=0;if(h.choc>=3)proj=true;
    if(o&&o.gele){h.gel=1.1}
    if(proj||h.pv<=0||h.z>0){h.sol=h.pv<=0?9:.8;h.vz=270;h.z=Math.max(h.z,.1);h.st='sol';h.choc=0}else{h.st='mal';h.ph=0}
    if(h.pv<=0){h.pv=0;h.sol=0;h.ko=1;h.koT=0;h.rel=0;h.aide=11;h.st='ko';S.perdus++;S.ev('ko',h.i);S.arret=.12}
    return true}

  /* ================= les coups des joueurs ================= */
  function force(h){return ARMES[h.arme].dg*(1+h.bo.force*.15)}
  function coups(S,h){var st=h.st,p=h.ph/DUR[st],act=st==='tour'?p>.08&&p<.92:st==='el'?p>.06&&p<.7:st==='fort'||st==='a4'?p>.34&&p<.74:p>.26&&p<.78;if(!act)return;
    var A=ARMES[h.arme],al=A.al*(1+h.bo.long*.1)*(st==='a4'?1.1:st==='fort'?1.22:1),T=COUP[st];
    function la(q,g,hy){var dx=q.x-h.x,dy=Math.abs(q.y-h.y);return (st==='tour'?Math.abs(dx)<al*1.06+(g-1)*40:dx*h.f>-22&&dx*h.f<al+(g-1)*46)&&dy<(hy||34)*Math.max(1,g)*(st==='tour'||st==='fort'?1.35:1)}
    S.en.forEach(function(e){if(e.ko||h.vus.indexOf(e)>=0||!la(e,e.T.gros||1)||Math.abs(e.z-h.z)>92)return;if(e.sol>0&&(e.z<8&&!/^(as|fort)$/.test(st)||e.jg>=4))return;h.vus.push(e);
      var s=e.x>=h.x?1:-1;if(st!=='tour')s=h.f;touche(S,e,T[0]*force(h),s*T[1],{proj:/^(a4|fort|tour|as|el)$/.test(st)||A.proj,h:h,dos:e.f===h.f,st:st,sonne:A.sonne&&/^(a4|fort)$/.test(st)});use(S,h)});
    S.pr.forEach(function(q){if(q.pv<=0||h.vus.indexOf(q)>=0||!la(q,1.1))return;h.vus.push(q);tape(S,q,h,st)});
    if(S.obj&&S.obj.k==='epave'&&S.obj.pv>0&&h.vus.indexOf(S.obj)<0&&Math.abs(S.obj.x-h.x)<al+92&&(S.obj.x-h.x)*h.f>-120&&Math.abs(S.obj.y-h.y)<70){h.vus.push(S.obj);var dg=T[0]*force(h);S.obj.pv-=dg;S.obj.fl=.1;S.combo++;S.ct=1.8;S.best=Math.max(S.best,S.combo);S.score+=Math.round(dg*4);choc(S,h.x+h.f*70,h.y+4,ale(40,90),'#fff');morc(S,h.x+h.f*80,S.obj.y+20,un(['#8fd0ff','#d94a3a','#c8ccd4']),4);S.arret=st==='a4'||st==='fort'?.07:.035;secoue(S,st==='a4'||st==='fort'?7:3);S.ev('tole');h.ja=Math.min(1,h.ja+.03);if(S.obj.pv<=0){S.obj.pv=0;boum(S,S.obj.x,S.obj.y,0,0,1);S.casses++}}
    if(S.o.duel)S.hs.forEach(function(q){if(q===h||h.vus.indexOf(q)>=0||!la(q,1)||Math.abs(q.z-h.z)>80)return;h.vus.push(q);var s=st==='tour'?(q.x>=h.x?1:-1):h.f;if(mal(S,q,T[0]*force(h)*.72,s*T[1]*.9,/^(a4|fort|tour|as|el)$/.test(st))){h.ja=Math.min(1,h.ja+.09);h.pt++;S.arret=Math.max(S.arret,.05);use(S,h)}});
    /* renvoyer les projectiles d'un coup de bâton */
    S.sh.forEach(function(s){if(s.de||s.k==='harpon'||h.vus.indexOf(s)>=0||Math.abs(s.x-h.x-h.f*50)>70||Math.abs(s.y-h.y)>40)return;h.vus.push(s);s.de=h;s.vx=h.f*Math.max(520,Math.abs(s.vx)*1.3);s.vy=0;s.t=0;mot(S,s.x,s.y,s.z+20,'#5fe39a','RENVOYÉ !',1);S.ev('renvoi');h.ja=Math.min(1,h.ja+.08)})}
  function use(S,h){var A=ARMES[h.arme];if(A.soin)h.pv=Math.min(h.max,h.pv+A.soin);if(!A.nb)return;if(--h.ar<=0){morc(S,h.x+h.f*50,h.y,'#c9a26a',6);mot(S,h.x,h.y,130,'#ffb24a','Cassé !',1);h.arme=0;h.ar=0;S.ev('casse')}}
  function tape(S,q,h,st){q.pv--;q.fl=.1;S.ev('casse');choc(S,q.x,q.y,40,'#ffcf8a','CRAC !');h.ja=Math.min(1,h.ja+.03);if(q.k==='machine'){lache(S,q.x+ale(-30,30),q.y+14,'soda');if(q.pv>0)return}q.pv=0;S.casses++;S.score+=30;
    if(q.k==='rouge'){boum(S,q.x,q.y,30,0);return}morc(S,q.x,q.y,q.k==='caisse'?'#b07a42':q.k==='poubelle'?'#6f7f74':'#c8463a',11);if(q.k!=='machine'){var r=Math.random();lache(S,q.x,q.y,r<.27?'pizza':r<.34?'kebab':r<.48?'soda':r<.74?'piece':'arme')}}
  function lache(S,x,y,k,v){var i={id:S.id++,x:x,y:cl(y,HAUT,Y1),k:k,t:0,z:30,vz:220};if(k==='arme')i.v=v||1+Math.floor(Math.random()*(ARMES.length-1));if(k==='boost')i.v=v;S.it.push(i)}
  /* une explosion : tout le monde autour prend, les voyous aussi */
  function boum(S,x,y,dg,mechant,gros){var r=gros?150:112;S.ev('boum');secoue(S,gros?14:10);S.fx.push({x:x,y:y,z:30,t:0,b:r});S.ev('fxb',Math.round(x),Math.round(y),r);morc(S,x,y,'#3a3a42',8);pous(S,x,y,12,1);if(!dg)return;
    S.en.forEach(function(e){if(!e.ko&&Math.hypot(e.x-x,(e.y-y)*1.5)<r)touche(S,e,mechant?22:34,(e.x<x?-1:1)*380,{proj:1,h:null,st:'boum'})});S.hs.forEach(function(h){if(h.z<70&&Math.hypot(h.x-x,(h.y-y)*1.5)<r*.86)mal(S,h,mechant||S.o.duel?dg*.8:dg*.35,(h.x<x?-1:1)*340,true)});
    S.pr.forEach(function(q){if(q.pv>0&&q.k==='rouge'&&Math.hypot(q.x-x,(q.y-y)*1.5)<r+20){q.pv=0;S.casses++;S.att2=S.att2||[];S.att2.push({t:.14,x:q.x,y:q.y})}})}

  /* un voyou reçoit un coup. o : {proj = il décolle, h = qui frappe, dos, st, sonne} */
  function touche(S,e,dg,kx,o){var T=e.T,h=o.h;if(e.ko||e.inv>0&&!S.o.un)return;if(S.o.un&&h){dg=e.pv+1;o.proj=1}
    var libre=!/^(a[1-3])$/.test(o.st);
    if(T.bouc&&e.gc<=0&&!o.dos&&e.sol<=0&&e.st!=='arme'&&h&&!/^(as|tour|duo|boum)$/.test(o.st)&&!S.o.un){if(o.st==='a4'||o.st==='fort'||o.st==='el'){e.gc=3;e.son=.9;e.st='sonne';e.vx=kx*.5;choc(S,e.x,e.y,80,'#c8d4e0','GARDE CASSÉE !');S.ev('bong');secoue(S,5);S.arret=.07;return}
      mot(S,e.x+(kx>0?-22:22),e.y,84,'#c8d4e0','BLOQUÉ',1);etin(S,e.x+(kx>0?-22:22),e.y,80,'#dfe8f0',5);S.ev('bloc');h.vx=-kx;h.x-=Math.sign(kx)*10;e.vx=kx*.2;return}
    if(T.esq&&!libre&&e.sol<=0&&e.son<=0&&e.st!=='arme'&&Math.random()<T.esq){e.vx=Math.sign(kx)*420;e.gl=.24;e.inv=.3;mot(S,e.x,e.y,110,'#d8c8ff','RATÉ',1);S.ev('vent');return}
    if(T.boss&&e.son>0)dg*=1.6;
    var mul=1+Math.min(S.combo,40)/40;if(h){S.combo++;S.ct=1.8;if(S.combo>S.best){S.best=S.combo}if(S.combo%25===0)S.ev('combo',S.combo);h.ja=Math.min(1,h.ja+(o.st==='tour'?.015:.052)*(1+h.bo.jauge*.4));h.pt+=Math.round(dg);S.arret=Math.max(S.arret,o.proj?.075:.036)}
    e.pv-=dg;e.fl=.1;e.t0=0;choc(S,e.x,e.y,e.z+(T.bas?28:78*(T.gros||1)),o.proj?'#ffd24a':'#fff',h&&ARMES[h.arme].sonne?'BONG !':0);S.ev(o.proj?'gros2':'coup',e.pv<=0?1:0);if(o.proj)secoue(S,T.boss?4:5);
    if(e.pv<=0){battu(S,e,kx,h,mul);return}
    if(o.sonne&&!T.boss){e.son=1.3;e.st='sonne'}
    if(T.boss){/* un boss ne bronche presque pas, sauf quand il est sonné */if(!e.mv&&e.son<=0){e.vx=kx*.12;e.rage++;if(e.rage>7&&e.st!=='arme'&&e.gl<=0){e.rage=0;e.st='arme';e.ph=0;e.wm=.6;e.co=0}}phase(S,e);return}
    if(T.dur&&!o.proj){e.rage++;e.vx=kx*.25;if(e.rage>3&&e.st!=='arme'){e.rage=0;e.st='arme';e.ph=0;e.wm=.6;e.co=0;e.att=1}return}
    e.rage=0;e.hit++;if(o.proj||e.z>4||e.hit>=6){e.jg=e.sol>0?e.jg+1:0;tombe(e,kx*(e.jg?.6:1)/(T.gros||1),o.st==='fort'?330:e.jg?190:255,.85);e.vol=Math.abs(kx)>300;e.par=h;e.hit=0}
    else{e.st='mal';e.ph=0;e.son0=.34;e.vx=kx;e.att=0;e.mv=null;e.charge=0;e.bond=0;e.fl2=0;if(e.mc)e.mc=0}}
  function battu(S,e,kx,h,mul){var T=e.T;e.pv=0;e.ko=1;e.kt=0;e.sol=9;e.st='sol';e.vz=T.boss?380:ale(300,380);e.z=Math.max(e.z,.1);e.vx=kx*1.3/(T.gros||1);e.vol=Math.abs(kx)>300;e.par=h;e.mv=null;S.ko++;S.score+=Math.round(T.pts*(e.el?1.6:1)*(mul||1)/10)*10;if(h){h.kos++;if(h.bo.vol)h.pv=Math.min(h.max,h.pv+h.bo.vol*4)}S.ev('battu',T.boss?1:0);
    if(T.sp==='boum'&&e.mc>0&&!T.boss)(S.att2=S.att2||[]).push({t:.35,e:e});
    if(e===S.boss){S.lent=1.3;S.arret=.2;secoue(S,18);onde(S,e.x,e.y,'#ffd24a',620,900);S.tl=[];S.sh=[];S.en.forEach(function(q){if(q!==e&&!q.ko){q.pv=0;q.ko=1;q.kt=0;q.st='sol';q.sol=9;q.vz=300;q.z=.1;q.vx=(q.x<e.x?-1:1)*300}})}
    else if(e.el)lache(S,e.x,e.y,Math.random()<.5?'pizza':'arme');else if(Math.random()<.09)lache(S,e.x,e.y,Math.random()<.6?'piece':'pizza')}

  /* ================= les voyous ================= */
  function voyou(S,k,x,y,o){o=o||{};var el=/!$/.test(k),pc=/#$/.test(k);k=k.replace(/[!#]/,'');var B=o.boss,T=B?BOSS[B]:TYPES[k],D=S.d,pv=T.pv*(B?1:.8+D*.95)*(S.o.pvb||1)*(1+.5*(S.n-1)*(S.o.duel?0:1))*(el?1.7:1)*(pc?3.6:1);if(B&&S.o.pvboss)pv*=S.o.pvboss;
    if(pc)T=Object.assign({},T,{gros:(T.gros||1)*1.28,dur:1,dg:T.dg*1.15});
    var e={id:S.id++,k:B||k,T:T,x:x,y:cl(y,HAUT,Y1),z:o.z||0,vx:0,vz:0,f:x<S.camX+W/2?1:-1,pv:Math.round(pv),st:'marche',ph:0,t:Math.random()*9,s:Math.floor(Math.random()*1e4),ma:0,sq:0,cd:.5+Math.random()*.8,hit:0,sol:0,ko:0,kt:0,inv:0,fl:0,cot:Math.random()<.5?-1:1,el:el||pc?1:0,pc:pc?1:0,rage:0,gc:0,son:0,son0:0,co:0,wm:1,jg:0,gl:0,charge:0,bond:0,mc:0,att:0,phs:1,mv:null,md:2,gh:[],dg:T.dg*(.72+D*.75)};
    e.max=e.pv;S.en.push(e);return e}
  function lanceVague(S,l){var c=S.lock!=null?S.lock:S.camX;(S.n>1&&!S.o.duel?l.concat(l.slice(0,Math.ceil(l.length*.4*(S.n-1))).map(function(k){return k.replace(/[!#]/,'')})):l).forEach(function(k,i){var ga=i%3===1&&S.d>0||i%4===3,ciel=S.w===9&&i%3===2;voyou(S,k,ciel?c+220+(i*137)%520:ga?c-60-i*34:c+W+60+i*42,HAUT+14+(i*61+S.vg*37)%140,{z:ciel?420+i*40:0})})}
  function entreBoss(S,k){var B=BOSS[k],c=S.lock,b=voyou(S,'boss',c+W+110,430,{boss:k});b.cd=1.2;S.boss=b;S.intro=2.3;S.ev('boss',k);S.hs.forEach(function(h){if(!h.ko&&!h.out&&h.x>c+W-330)h.x=c+W-330;h.vx=0});return B}
  function phase(S,e){var f=e.pv/e.max,n=e.T.p.length,q=n===3?(f<.33?3:f<.66?2:1):f<.5?2:1;if(q>e.phs){e.phs=q;e.mv={k:'crie',t:0};e.inv=1.2;e.son=0;e.st='crie';e.sol=0;e.dit=e.T.dit[Math.min(q-1,e.T.dit.length-1)];e.ditT=2.4;S.ev('rage');secoue(S,10);onde(S,e.x,e.y,'#ff4a2a',320);S.sh=[];S.tl=[];debout(S).forEach(function(h){var d=h.x-e.x;if(Math.abs(d)<240&&Math.abs(h.y-e.y)<110){h.vx=(d<0?-1:1)*430;h.st='mal';h.ph=0}})}}

  function cibles(S){var l=debout(S);if(S.obj&&S.obj.k==='camion')l=l.concat(S.obj);return l}
  function proche(S,e){var b=null,m=1e9;debout(S).forEach(function(h){var d=Math.abs(h.x-e.x)+Math.abs(h.y-e.y)*1.5+(h.sol>0?180:0);if(d<m){m=d;b=h}});if(S.obj&&S.obj.k==='camion'&&(e.s%5<3||!b)&&!(b&&m<120))return S.obj;return b}
  function frapper(S,e,mul,proj,al){var T=e.T,g=T.gros||1,ok=false;debout(S).forEach(function(h){var dx=(h.x-e.x)*e.f;if(dx>-24&&dx<(al||T.al*g)+8&&Math.abs(h.y-e.y)<30*g&&h.z<58)if(mal(S,h,e.dg*mul,e.f*(proj?370:180),proj))ok=true});
    var o=S.obj;if(o&&o.k==='camion'&&Math.abs(o.x-e.x)<(al||T.al*g)+88&&Math.abs(o.y-e.y)<46)malObj(S,e.dg*mul,e.x+e.f*50,e.y);return ok}
  function malObj(S,dg,x,y){var o=S.obj;if(!o||o.pv<=0||S.fini)return;o.pv-=dg;o.fl=.12;choc(S,x,y,60,'#ff8a5a');S.ev('tole');if(o.pv<=0){o.pv=0;boum(S,o.x,o.y,0,0,1);fin(S,false,'camion')}}
  function garde(S,e){e.y=cl(e.y,HAUT,Y1);if(S.lock!=null){if(e.T.boss){var x=cl(e.x,S.lock+70,S.lock+W-70);if(x!==e.x){e.x=x;if(e.charge>0){/* un boss qui charge et rate finit dans le mur */e.charge=0;e.chN=0;e.gl=0;sonne(S,e,1.9);secoue(S,9);S.ev('boum')}}}else{/* une fois entré dans l'image, un voyou n'en ressort plus */var m=e.dans?34:-170;if(e.x>S.lock+40&&e.x<S.lock+W-40)e.dans=1;e.x=cl(e.x,S.lock+m,S.lock+W-m)}}return true}
  function sonne(S,e,t){e.son=t;e.st='sonne';e.mv=null;e.vx=0;e.md=1;S.ev('sonne');mot(S,e.x,e.y,150*(e.T.gros||1),'#ffd24a','SONNÉ !',1)}
  function attaquants(S){return S.en.filter(function(e){return e.att&&!e.T.boss&&!e.ko&&e.sol<=0}).length}

  function pasVoyou(S,e,dt){var T=e.T,g=T.gros||1;e.t+=dt;e.fl-=dt;e.gc-=dt;e.inv-=dt;e.sq+=(0-e.sq)*Math.min(1,dt*13);if(e.ditT>0)e.ditT-=dt;e.gh=e.gh.filter(function(q){return (q.t+=dt)<.26});
    if(e.ko){e.kt+=dt;chute(S,e,dt);e.x+=e.vx*dt;e.vx*=Math.pow(.05,dt);quille(S,e);return e.kt<(T.boss?6:1.7)}
    if(e.sol>0){e.sol-=dt;chute(S,e,dt);e.x+=e.vx*dt;e.vx*=Math.pow(.05,dt);quille(S,e);if(e.sol<=0&&e.z<=0){e.st='leve';e.ph=0;e.son0=.26;e.vx=0;e.cd=.35;e.inv=.35;e.vol=false;e.jg=0}else if(e.sol<=0)e.sol=.05;return garde(S,e)}
    if(e.z>0){chute(S,e,dt);if(e.z<=0)e.sq=1}
    if(e.gel>0){e.gel-=dt;return true}
    if(e.son>0){e.son-=dt;e.st='sonne';e.x+=e.vx*dt;e.vx*=Math.pow(.01,dt);if(e.son<=0){e.st='marche';e.cd=.4}return garde(S,e)}
    if(e.son0>0){e.son0-=dt;e.x+=e.vx*dt;e.vx*=Math.pow(.006,dt);e.ph+=dt;if(e.son0<=0)e.st='marche';return garde(S,e)}
    if(e.gl>0){e.gl-=dt;e.x+=e.vx*dt;e.vx*=Math.pow(.1,dt);trace(e);return garde(S,e)}
    var h=proche(S,e);if(!h||S.fini){e.st=S.fini&&!S.ok?'joie':'repos';return true}
    var dx=h.x-e.x,dy=h.y-e.y,ob=h===S.obj,dist=Math.abs(dx)-(ob?88:0);
    if(e.charge>0){e.charge-=dt;e.x+=e.vx*dt;e.st='fonce';e.ma+=dt*20;trace(e);debout(S).forEach(function(q){if(Math.abs(q.x-e.x)<58*g&&Math.abs(q.y-e.y)<34&&q.z<50)mal(S,q,e.dg*1.2,Math.sign(e.vx)*430,true)});if(S.obj&&S.obj.k==='camion'&&!e.obT&&Math.abs(S.obj.x-e.x)<110&&Math.abs(S.obj.y-e.y)<46){e.obT=1;malObj(S,e.dg,e.x,e.y)}
      if(e.charge<=0){e.vx=0;e.obT=0;if(e.chN>0){e.chN--;e.mv={k:'charge',t:0,n:e.chN+1,re:1}}else if(T.boss){e.md=1.1;e.st='marche'}else{e.son=.9;e.st='sonne'}}return garde(S,e)}
    if(e.bond>0){e.x+=e.vx*dt;e.vz-=900*dt;e.z=Math.max(0,e.z+e.vz*dt);e.st='bond';debout(S).forEach(function(q){if(!e.mo&&Math.abs(q.x-e.x)<44&&Math.abs(q.y-e.y)<26&&Math.abs(q.z-e.z+10)<64)if(mal(S,q,e.dg,e.f*200,false))e.mo=1});if(e.z<=0){e.bond=0;e.st='marche';e.cd=.7+Math.random()*.6;e.sq=.8;e.vz=0}return garde(S,e)}
    if(e.fl2>0){e.fl2-=dt;e.st='flamme';if((e.fT=(e.fT||0)-dt)<=0){e.fT=.16;frapper(S,e,.5,false,155)}if(e.fl2<=0){e.st='marche';e.cd=1.1;e.att=0}return garde(S,e)}
    if(T.boss&&pasBoss(S,e,h,dt))return garde(S,e);
    if(e.mc>0){/* la mèche du pétard */e.mc-=dt;e.f=dx>=0?1:-1;if(dist>26){e.x+=e.f*T.v*1.25*dt;e.y+=Math.sign(dy)*Math.min(Math.abs(dy),90*dt)}e.ma+=dt*13;e.st='meche';if(e.mc<=0){boum(S,e.x,e.y,e.dg,1);e.pv=0;e.ko=1;e.kt=0;e.sol=9;e.vz=360;e.z=.1;e.vx=-e.f*120;e.st='sol';S.ko++}return garde(S,e)}
    if(e.st==='arme'){e.ph+=dt;if(e.ph<T.arme*(1.18-S.d*.3)*e.wm)return garde(S,e);e.wm=1;e.ph=0;
      if(T.sp==='jette'&&dist>96){e.st='jette';e.co=9;S.sh.push({x:e.x+e.f*22,y:e.y,z:82,vx:e.f*(330+S.d*130),vy:0,t:0,dg:e.dg,k:S.w===6?'neige':'bout'});S.ev('jette');return true}
      if(T.sp==='bond'){e.bond=1;e.mo=0;e.vx=e.f*380;e.vz=235;e.z=.1;S.ev('bond');return true}
      if(T.sp==='fonce'&&dist>70){e.charge=.8;e.chN=0;e.vx=e.f*580;S.ev('fonce');return true}
      if(T.sp==='flamme'){e.fl2=.95;e.fT=0;S.ev('flamme');return true}
      e.st=T.outil?'swing':T.gros?'slam':e.k==='rapide'||e.k==='ninja'?(e.co%2?'pied':'poing'):e.co%2?'poing2':'poing';S.ev('vent');var pj=!!(T.gros||T.outil||e.co===2);if(frapper(S,e,1,pj)&&++e.co<T.suite)e.enc=1;return garde(S,e)}
    if(/^(poing|poing2|pied|slam|jette|swing|mal|leve)$/.test(e.st)){e.ph+=dt;if(e.ph<(e.st==='swing'||e.st==='slam'?.36:.24))return true;if(e.enc){e.enc=0;e.st='arme';e.ph=0;e.wm=.5;return true}e.st='marche';e.co=0;e.att=0;e.cd=(T.sp==='jette'?1.5:.6)+Math.random()*(1.1-S.d*.6);return true}
    e.cd-=dt;e.f=dx>=0?1:-1;
    if(T.sp==='boum'&&dist<230&&e.cd<=0){e.mc=T.arme+.5;S.ev('meche');return true}
    if(T.elan&&e.cd<=0&&dist>150&&dist<290&&Math.abs(dy)<26){e.st='arme';e.ph=T.arme*.4;e.vx=e.f*500;e.gl=.2;e.att=1;return true}
    if(T.sp==='fumee'&&e.cd<=0&&dist>170&&Math.random()<dt*1.4&&!ob){pous(S,e.x,e.y,12,1);var nx=cl(h.x-h.f*70,(S.lock||S.camX)+40,(S.lock||S.camX)+W-40);e.x=nx;e.y=h.y;e.f=h.x>=nx?1:-1;pous(S,e.x,e.y,12,1);S.ev('fumee');e.cd=.35;return true}
    var peut=e.att||attaquants(S)<1+Math.round(S.d*2.4)+(S.n-1)||T.boss||ob,vx,vy=dy,v=T.v*(.86+S.d*.24)*(e.el?1.08:1),loin={jette:300,fonce:330,bond:170,flamme:105}[T.sp];
    if(peut){e.att=1;vx=h.x-e.f*((loin||T.al*.74*g)+(ob?88:0))-e.x}else{vx=h.x+e.cot*(210+e.s%70)-e.x;vy=h.y+(e.s%2?-52:52)-e.y;v*=.72}
    if(peut&&loin&&dist<loin)vx*=T.sp==='jette'?.5:0;
    if(!e.dans&&S.lock!=null){if(e.x<S.lock+50)vx=90;if(e.x>S.lock+W-50)vx=-90}
    /* ils ne se marchent pas dessus */
    S.en.forEach(function(q){if(q===e||q.ko||q.sol>0)return;var ex=e.x-q.x,ey=e.y-q.y,r=Math.abs(ex)+Math.abs(ey)*2;if(r<46&&r>0){vx+=ex/r*60;vy+=(ey||e.cot)/r*60}});
    var q=Math.hypot(vx,vy);if(q>9){var k=Math.min(1,q/30);e.x+=vx/q*v*dt*k;e.y+=vy/q*v*.72*dt*k;e.st='marche';e.ma+=dt*v*k*.055}else e.st='repos';
    var bon=loin?Math.abs(dy)<24&&dist<(T.sp==='flamme'?138:T.sp==='bond'?235:560)||dist<T.al&&dist<70&&Math.abs(dy)<26:dist<T.al*g*.96&&Math.abs(dy)<26;if(e.x<S.camX-10||e.x>S.camX+W+10)bon=false;
    if(bon&&e.cd<=0&&peut&&!(h.sol>0)&&!(h.inv>.6)){e.st='arme';e.ph=0;e.co=0;S.ev('arme')}
    return garde(S,e)}
  function trace(e){if((e.t*30|0)%2&&e.gh.length<6)e.gh.push({x:e.x,y:e.y,z:e.z,f:e.f,t:0})}
  /* un voyou qui vole renverse les autres */
  function quille(S,e){if(!e.vol||Math.abs(e.vx)<150)return;S.en.forEach(function(q){if(q===e||q.ko||q.sol>0||q.T.boss||q.inv>0||Math.abs(q.x-e.x)>40||Math.abs(q.y-e.y)>30)return;q.pv-=9;choc(S,q.x,q.y,60,'#fff','STRIKE !');S.ev('gros2');if(q.pv<=0)battu(S,q,e.vx*.7,e.par,1);else tombe(q,e.vx*.7,220,.85);e.vx*=.8})}

  /* ================= les attaques des boss, toujours annoncées au sol ================= */
  function sol(S,o){o.t=0;S.tl.push(o);return o}
  function pasBoss(S,e,h,dt){var B=e.T,m=e.mv,v=1+(e.phs-1)*.18+S.d*.12,f=h.x>=e.x?1:-1,i;
    if(!m){e.md-=dt;if(e.md>0||e.st!=='marche'&&e.st!=='repos')return false;var l=B.p[Math.min(e.phs,B.p.length)-1],k=l[(e.ip=(e.ip==null?0:e.ip+1))%l.length];if(k==='appel'&&S.en.filter(function(q){return !q.ko}).length>4)k='charge';m=e.mv={k:k==='charge3'?'charge':k,t:0,n:k==='charge3'?3:1};e.fat=(e.fat||0)+1}
    m.t+=dt;e.st='repos';if(!m.v)e.f=f;
    function fini(md){e.mv=null;e.md=md/v;e.st='marche';e.ph=0;/* après trois grosses attaques il reprend son souffle : c'est le moment */if(e.fat>=3){e.fat=0;sonne(S,e,2.3)}return true}
    if(m.k==='crie'){e.st='crie';if(m.t>1.15){e.mv=null;e.md=.6}return true}
    if(m.k==='charge'){var d=(m.re?.42:.8)/v;if(!m.z){m.v=1;e.f=f;m.y=h.y;m.z=sol(S,{k:'ligne',x:e.x,y:e.y,f:f,l:1000,h:30,d:d});S.ev('vise')}e.st='elan';e.ph=m.t/d;e.y+=(m.y-e.y)*Math.min(1,dt*7);m.z.y=e.y;m.z.x=e.x;if(m.t>=d){e.mv=null;e.charge=m.re||m.n>1?.62:1.3;e.chN=m.n-1;e.vx=e.f*(B.n==='La Fusée'?800:660);S.ev('fonce');if(m.n===1&&!m.re)e.fat=0;e.md=1.4}return true}
    if(m.k==='onde'){d=.86/v;if(!m.z){m.z=sol(S,{k:'rond',x:e.x,y:e.y,r:150,d:d});e.vz=0}e.z=Math.max(0,Math.sin(Math.min(1,m.t/d)*3.14)*130);e.st='slam';e.ph=m.t<d?0:(m.t-d)/.3;if(m.t>=d&&!m.ok){m.ok=1;e.z=0;e.vz=0;e.sq=1;impact(S,e,150,1.2);S.rg.push({x:e.x,y:e.y,r:60,m:430,c:'#ff5a34',v:430,t:0,dg:e.dg,vu:[]})}return m.t>d+.5?fini(1.4):true}
    if(m.k==='saut'){d=1.25/v;if(!m.z){m.v=1;m.z=sol(S,{k:'rond',x:h.x,y:h.y,r:120,d:d});m.x0=e.x;m.y0=e.y;S.ev('bond');pous(S,e.x,e.y,10,1)}var p=Math.min(1,m.t/d);if(p<.62){m.z.x+=(h.x-m.z.x)*Math.min(1,dt*4);m.z.y+=(h.y-m.z.y)*Math.min(1,dt*4)}e.x=m.x0+(m.z.x-m.x0)*p;e.y=m.y0+(m.z.y-m.y0)*p;e.z=Math.sin(p*3.14)*330;e.st='bond';if(p>=1&&!m.ok){m.ok=1;e.z=0;e.vz=0;e.sq=1;impact(S,e,120,1.3)}if(m.ok)e.st='slam',e.ph=1;return m.t>d+.55?fini(1.2):true}
    if(m.k==='eventail'){d=.62/v;e.st=m.t<d?'arme':'jette';e.ph=m.t<d?m.t/d*.5:(m.t-d);if(m.t>=d&&!m.ok){m.ok=1;var n=e.phs>1?5:3;for(i=0;i<n;i++){var a=(i-(n-1)/2)*.24;S.sh.push({x:e.x+e.f*36,y:e.y,z:86,vx:e.f*410*Math.cos(a),vy:Math.sin(a)*240,t:0,dg:e.dg*.75,k:{ctrl:'ticket',zozo:'tarte',fusee:'bout'}[e.k]||'bout'})}S.ev('jette')}return m.t>d+.45?fini(1.3):true}
    if(m.k==='appel'){e.st='crie';if(!m.ok&&m.t>.35){m.ok=1;S.ev('sifflet');mot(S,e.x,e.y,170,'#fff',e.k==='rats'?'À moi !':'Renforts !',1);var c=S.lock||0,q=e.k==='rats'?['rat','rat','rat','rat','rat','rat']:[un(LIEUX[S.w].neuf),un(['voyou','rapide'])];q.forEach(function(k,i){voyou(S,k,i%2?c-60-i*30:c+W+60+i*30,HAUT+20+i*27%140)})}return m.t>1?fini(1.8):true}
    if(m.k==='pluie'){e.st='crie';if(!m.ok){m.ok=1;S.ev('vise');debout(S).forEach(function(q){for(i=0;i<3+e.phs;i++)sol(S,{k:'chute',x:cl(q.x+(i?ale(-190,190):0),S.lock+40,S.lock+W-40),y:cl(q.y+(i?ale(-70,70):0),HAUT,Y1),r:52,d:.95+i*.2,dg:e.dg,s:S.w===9?'pot':'poutre'})})}return m.t>1.5?fini(1.3):true}
    if(m.k==='harpon'){d=.6/v;if(!m.z){m.v=1;m.z=sol(S,{k:'ligne',x:e.x,y:e.y,f:e.f,l:640,h:20,d:d})}if(m.t<d){m.z.y=e.y;e.y+=(h.y-e.y)*Math.min(1,dt*3)}e.st=m.t<d?'arme':'jette';e.ph=m.t<d?m.t/d*.5:m.t-d;if(m.t>=d&&!m.ok){m.ok=1;S.sh.push({x:e.x+e.f*40,y:e.y,z:84,vx:e.f*860,vy:0,t:0,dg:e.dg*.5,k:'harpon',e:e});S.ev('jette')}return m.t>d+.7?fini(1.2):true}
    if(m.k==='tour'){d=.9/v;if(!m.z)m.z=sol(S,{k:'rond',x:e.x,y:e.y,r:185,d:d});e.st='arme';e.ph=m.t/d*.5;if(m.t>=d){e.st='toupie';e.ph=m.t-d;if(!m.ok){m.ok=1;S.ev('gros');impact(S,e,185,1.2,1)}}return m.t>d+.55?fini(1.4):true}
    if(m.k==='rouleaux'){e.st=m.t<.5?'arme':'jette';e.ph=m.t<.5?m.t:m.t-.5;if(!m.ok&&m.t>.3){m.ok=1;S.ev('vise');var ls=[0,1,2,3,4].sort(function(){return Math.random()-.5}).slice(0,e.phs>1?4:3);ls.forEach(function(q,i){var fg=i%2?-1:1;S.hz.push({m:'passe',s:e.k==='yeti'?'boule':'tonneau',x:fg>0?S.camX-120:S.camX+W+120,y:HAUT+8+q*36,t:-i*.28,w:.9,vx:fg*(430+e.phs*70),r:e.k==='yeti'?44:30,dg:e.dg})})}return m.t>1.6?fini(1.5):true}
    if(m.k==='bombes'){d=.5/v;e.st=m.t<d?'arme':'jette';e.ph=m.t<d?m.t:m.t-d;if(m.t>=d&&!m.ok){m.ok=1;n=3+e.phs;for(i=0;i<n;i++){var bx=cl(i?h.x+ale(-260,260):h.x,S.lock+40,S.lock+W-40),by=cl(i?h.y+ale(-90,90):h.y,HAUT,Y1);sol(S,{k:'bombe',x:bx,y:by,x0:e.x,y0:e.y,r:78,d:1.2+i*.14,dg:e.dg,s:e.k})}S.ev('jette')}return m.t>1.3?fini(1.5):true}
    if(m.k==='laser'){d=1.05/v;if(!m.z){m.v=1;m.z=[];var ys=[h.y];if(e.phs>1)ys.push(h.y>430?h.y-76:h.y+76);if(e.phs>2)ys.push(h.y>430?h.y-140:h.y+140);ys.forEach(function(y){y=cl(y,HAUT,Y1);m.z.push(sol(S,{k:'laser',x:S.lock,y:y,f:1,l:W,h:24,d:d,s:e.k,ey:e.id}))});S.ev('vise')}e.st=m.t<d?'arme':'crie';e.ph=m.t/d*.4;if(m.t>=d&&!m.ok){m.ok=1;S.ev('laser');secoue(S,10);m.z.forEach(function(z){debout(S).forEach(function(q){if(Math.abs(q.y-z.y)<26&&q.z<70)mal(S,q,e.dg*1.2,(q.x<e.x?-1:1)*300,true)})})}return m.t>d+.55?fini(1.4):true}
    if(m.k==='souffle'){d=.75/v;if(!m.z){m.v=1;m.z=sol(S,{k:'cone',x:e.x,y:e.y,f:e.f,l:330,h:84,d:d});S.ev('vise')}e.st=m.t<d?'elan':'souffle';e.ph=m.t/d;if(m.t>=d){if(!m.ok){m.ok=1;S.ev('flamme')}if((m.fT=(m.fT||0)-dt)<=0){m.fT=.18;debout(S).forEach(function(q){var x=(q.x-e.x)*e.f;if(x>0&&x<340&&Math.abs(q.y-e.y)<20+x*.24&&q.z<90)mal(S,q,e.dg*.45,e.f*150,false,{gele:e.k==='yeti'})})}}return m.t>d+1.05?fini(1.3):true}
    e.mv=null;return false}
  function impact(S,e,r,mul,sansBoum){secoue(S,12);if(!sansBoum)S.ev('boum');pous(S,e.x,e.y,16,1);onde(S,e.x,e.y,'#fff',r*1.2);debout(S).forEach(function(h){if(h.z<46&&Math.hypot(h.x-e.x,(h.y-e.y)*1.7)<r)mal(S,h,e.dg*mul,(h.x<e.x?-1:1)*420,true)})}

  /* ================= ce qui tombe, roule ou vole ================= */
  function pasSol(S,dt){S.tl=S.tl.filter(function(q){q.t+=dt;if((q.k==='chute'||q.k==='bombe')&&q.t>=q.d&&!q.ok){q.ok=1;if(q.k==='bombe')boumB(S,q);else ecrase(S,q.x,q.y,q.r,q.dg||16,q.s)}return q.t<q.d+(q.k==='chute'?.25:q.k==='laser'?.4:0)});
    S.rg=S.rg.filter(function(q){q.t+=dt;q.r+=q.v*dt;if(q.dg)debout(S).forEach(function(h){if(q.vu.indexOf(h)>=0)return;if(Math.abs(Math.hypot(h.x-q.x,(h.y-q.y)*1.9)-q.r)<24&&h.z<16){q.vu.push(h);mal(S,h,q.dg*.8,(h.x<q.x?-1:1)*340,true)}});return q.r<q.m})}
  function boumB(S,q){S.ev('boum');secoue(S,7);S.fx.push({x:q.x,y:q.y,z:20,t:0,b:q.r});S.ev('fxb',Math.round(q.x),Math.round(q.y),q.r);debout(S).forEach(function(h){if(h.z<60&&Math.hypot(h.x-q.x,(h.y-q.y)*1.6)<q.r)mal(S,h,q.dg,(h.x<q.x?-1:1)*340,true)})}
  function ecrase(S,x,y,r,dg,s){secoue(S,6);S.ev('casse');morc(S,x,y,s==='pot'?'#c8693a':s==='caisse'?'#b07a42':'#a8503a',8);pous(S,x,y,8,1);debout(S).forEach(function(h){if(Math.hypot(h.x-x,(h.y-y)*1.6)<r)mal(S,h,dg,(h.x<x?-1:1)*280,true)});S.en.forEach(function(e){if(!e.ko&&!e.T.boss&&Math.hypot(e.x-x,(e.y-y)*1.6)<r)touche(S,e,24,(e.x<x?-1:1)*280,{proj:1,st:'boum'})})}
  function pasPieges(S,dt){var P=LIEUX[S.w].pg;
    if((S.L.pieges||S.o.pieges)&&!S.boss&&!S.fini&&S.intro<=0&&(S.pgT-=dt)<=0){var l=debout(S);S.pgT=(S.lock==null||S.long<=W?6:9.5)-S.d*2+Math.random()*3.5;if(l.length){var h=un(l),dg=12+S.d*10;
        if(P.m==='passe'){var f=Math.random()<.5?1:-1;S.hz.push({m:'passe',s:P.s,x:f>0?S.camX-190:S.camX+W+190,y:h.y,t:0,w:1.15,vx:f*P.v,r:P.r,dg:dg})}else S.hz.push({m:P.m,s:P.s,x:h.x+h.vx*.3+ale(-24,24),y:h.y,t:0,w:1.05,vx:0,r:P.r,dg:dg});S.ev('piege')}}
    S.hz=S.hz.filter(function(q){q.t+=dt;if(q.t<q.w)return true;
      if(q.m==='tombe'){if(!q.ok){q.ok=1;ecrase(S,q.x,q.y,q.r,q.dg,q.s)}return q.t<q.w+.5}
      if(q.m==='jet'){if(!q.ok){q.ok=1;S.ev('flamme')}if(!q.vu)q.vu=[];S.hs.concat(S.en).forEach(function(o){if(o.ko||o.out||q.vu.indexOf(o)>=0||Math.hypot(o.x-q.x,(o.y-q.y)*1.7)>q.r)return;q.vu.push(o);if(o.bo)mal(S,o,q.dg,(o.x<q.x?-1:1)*240,true);else if(!o.T.boss)touche(S,o,20,(o.x<q.x?-1:1)*240,{proj:1,st:'boum'})});return q.t<q.w+.9}
      q.x+=q.vx*dt;q.ro=(q.ro||0)+q.vx*dt/q.r;if(!q.vu)q.vu=[];S.hs.concat(S.en).forEach(function(o){if(o.ko||o.out||o.sol>0||q.vu.indexOf(o)>=0||Math.abs(o.x-q.x)>q.r||Math.abs(o.y-q.y)>28||o.z>(q.r<40?26:44))return;q.vu.push(o);var s=q.vx>0?1:-1;if(o.bo)mal(S,o,q.dg,s*420,true);else if(!o.T.boss)touche(S,o,34,s*460,{proj:1,st:'boum'})});
      return q.x>S.camX-320&&q.x<S.camX+W+320})}
  function pasTirs(S,dt){S.sh=S.sh.filter(function(s){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.de){var e=S.en.filter(function(e){return !e.ko&&e.sol<=0&&Math.abs(e.x-s.x)<34*(e.T.gros||1)&&Math.abs(e.y-s.y)<34})[0];if(e){touche(S,e,26,s.vx>0?300:-300,{proj:1,h:s.de.bo?s.de:null,st:'boum'});return false}return s.t<2}
      var h=debout(S).filter(function(h){return Math.abs(h.x-s.x)<26&&Math.abs(h.y-s.y)<24&&h.z<86&&h.sol<=0&&h.inv<=0})[0];
      if(h){var ok=mal(S,h,s.dg,s.vx>0?190:-190,false);if(ok&&s.k==='harpon'&&s.e&&!s.e.ko&&!h.ko){h.x=s.e.x+s.e.f*76;h.y=s.e.y;h.sol=0;h.st='mal';h.ph=-.25;h.vx=0;h.z=0;h.vz=0;s.e.mv=null;s.e.st='arme';s.e.ph=0;s.e.wm=.9;s.e.co=2;mot(S,h.x,h.y,130,'#fff','Attrapé !',1)}if(ok)return false}
      if(S.obj&&S.obj.k==='camion'&&Math.abs(S.obj.x-s.x)<90&&Math.abs(S.obj.y-s.y)<30){malObj(S,s.dg*.6,s.x,s.y);return false}
      return s.t<2.4&&s.y>Y0&&s.y<Y1+14})}
  function pasObjets(S,dt){S.it=S.it.filter(function(q){q.t+=dt;if(q.z>0||q.vz>0){q.vz-=900*dt;q.z=Math.max(0,q.z+q.vz*dt);if(!q.z)q.vz=0}var h=q.t<.35?null:debout(S).filter(function(h){return Math.abs(q.x-h.x)<38&&Math.abs(q.y-h.y)<28&&h.z<40&&!(q.k==='arme'&&h.arme===q.v&&h.ar===ARMES[q.v].nb)})[0];if(!h)return q.k==='boost'||q.t<18;
      if(q.k==='pizza'||q.k==='kebab'){var v=q.k==='pizza'?30:h.max;h.pv=Math.min(h.max,h.pv+v);debout(S).forEach(function(a){if(a!==h&&!S.o.duel)a.pv=Math.min(a.max,a.pv+v/3)});mot(S,h.x,h.y,130,'#5fe39a',q.k==='pizza'?'+30 vie':'Vie pleine !',1);S.ev('miam')}
      else if(q.k==='soda'){h.ja=Math.min(1,h.ja+.5);mot(S,h.x,h.y,130,'#ffd24a','Jauge !',1);S.ev('pris')}
      else if(q.k==='piece'){S.score+=300;S.pieces=(S.pieces||0)+1;mot(S,h.x,h.y,130,'#ffd24a','+300',1);S.ev('piece')}
      else if(q.k==='arme'){h.arme=q.v;h.ar=ARMES[q.v].nb;mot(S,h.x,h.y,136,'#fff',ARMES[q.v].n+' !',1);S.ev('pris')}
      else if(q.k==='boost'){boost(S,h,q.v);S.it.forEach(function(o){if(o.k==='boost'&&o.gr===q.gr)o.t=1e4});S.it2=q.gr}
      return false});
    if(S.it2){var g=S.it2;S.it=S.it.filter(function(q){return !(q.k==='boost'&&q.gr===g)});S.it2=0}}
  function boost(S,h,k){h.bo[k]++;if(k==='coeur'){h.max+=25;h.pv=Math.min(h.max,h.pv+45)}mot(S,h.x,h.y,136,'#ffd24a',BOOSTS[k][0]+' !',1);onde(S,h.x,h.y,'#ffd24a',120);S.ev('boost',h.i)}

  /* ================= le déroulé ================= */
  function fin(S,ok,why){if(S.fini)return;S.fini=true;S.ok=ok;S.why=why||'';S.ft=0;S.ev('fin',ok?1:0)}
  function vivants(S){return S.en.some(function(e){return !e.ko})}
  /* dans les modes sans fin, les voyous finissent toujours par gagner : plus solides, et ils tapent plus fort */
  function monte(S,k){var o=S.o;if(!o.base)o.base=[o.pvb||1,o.dur||1];k=Math.max(0,k);o.pvb=o.base[0]*(1+k*.55);o.dur=o.base[1]*(1+k)}
  function deroule(S,dt){var L=S.L,l=debout(S),k=L.k,i;if(S.fini)return;
    if(S.o.duel){var vi=S.hs.filter(function(h){return !h.ko&&!h.out});if(S.t>.5&&vi.length<2){S.gagne=vi[0]?vi[0].i:-1;fin(S,true,'duel')}if((S.att-=dt)<=0&&S.t>4){S.att=9;if(S.it.length<3){var x=ale(200,760),y=ale(HAUT+10,Y1-10);lache(S,x,y,un(['pizza','soda','arme','arme']));S.it[S.it.length-1].z=360;S.it[S.it.length-1].vz=0}}return}
    if(L.temps&&S.intro<=0){S.temps=Math.max(0,S.temps-dt);if(S.temps<=0){if(k==='tient'){S.en.forEach(function(e){if(!e.ko)battu(S,e,(e.x<480?-1:1)*300,null,1)});fin(S,true)}else fin(S,false,'temps');return}}
    if(k==='casse'){if(S.obj.pv<=0){if(S.o.infini){/* une autre voiture arrive */if((S.att-=dt)<=0){S.nb=(S.nb||0)+1;S.att=.9;var o=S.obj;o.x=o.x<480?690:270;o.max=Math.round(o.max*1.22);o.pv=o.max;pous(S,o.x,o.y,16,1);S.ev('sol')}}else fin(S,true)}return}
    if(k==='tient'){if(S.o.infini){S.d=Math.min(1,L.d+S.t/120);monte(S,(S.t-40)/75)}var n=S.en.filter(function(e){return !e.ko}).length,max=3+Math.round(S.d*4)+S.n-1;if(n<max&&(S.att-=dt)<=0){S.att=1.5-S.d*.8;var R=Math.random,q=vague(R,S.w,1,0)[0],g=R()<.5;voyou(S,q,g?S.lock-60:S.lock+W+60,HAUT+10+R()*140)}return}
    if(S.long>W){/* on avance : une bande bloque la rue, on la bat, on continue */
      if(S.lock==null){var tete=Math.max.apply(null,l.map(function(h){return h.x}).concat([0]));if(S.vg<L.trig.length&&tete>L.trig[S.vg]){S.lock=S.camX;if(S.vg<L.vagues.length){lanceVague(S,L.vagues[S.vg]);S.ev('vague',S.vg)}else entreBoss(S,L.boss);S.vg++}}
      else if(!vivants(S)&&S.en.every(function(e){return e.kt>.5||e.T.boss})){if(S.vg>=L.trig.length){if(!S.boss||S.boss.kt>1.5)fin(S,true);return}S.lock=null;S.av=2.6;S.ev('avance')}return}
    /* tout se passe au même endroit : les vagues s'enchaînent */
    if(vivants(S))return;if(S.att>0){S.att-=dt;return}
    if(S.o.survie){if(S.vg&&S.vg%3===0&&S.bv!==S.vg){S.bv=S.vg;S.att=.5;var b=Object.keys(BOOSTS).sort(function(){return Math.random()-.5}).slice(0,3);b.forEach(function(v,i){lache(S,300+i*180,430,'boost',v);S.it[S.it.length-1].gr=S.vg});S.ev('choix');return}
      if(S.it.some(function(q){return q.k==='boost'}))return;S.vg++;S.d=Math.min(1,S.L.d+S.vg*.04);monte(S,(S.vg-6)*.09);if(S.vg%5===0){S.boss=null;S.L.d=S.L.d;S.o.pvboss=(S.o.pvb||1)*(.5+S.vg*.02);entreBoss(S,Object.keys(BOSS)[Math.floor(S.vg/5-1)%10])}else{S.boss=null;lanceVague(S,vague(Math.random,Math.min(9,Math.floor(S.vg*.6)),2+S.vg*.55,S.vg>4))}S.att=.9;S.ev('vague',S.vg-1);return}
    if(S.o.infini&&S.vg>=L.vagues.length){S.d=Math.min(1,L.d+S.vg*.05);L.vagues.push(vague(Math.random,S.w,1.6+S.vg*.6,S.vg>3));if(S.obj&&S.vg)S.obj.pv=Math.min(S.obj.max,S.obj.pv+S.obj.max*.14)}
    if(S.vg<L.vagues.length){lanceVague(S,L.vagues[S.vg]);S.vg++;S.att=.9;S.ev('vague',S.vg-1)}else if(S.en.every(function(e){return e.kt>.4}))fin(S,true)}

  function pasEffets(S,dt){S.fx=S.fx.filter(function(f){return (f.t+=dt)<.6});S.pt=S.pt.filter(function(p){p.t+=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.k==='p'){p.vx*=Math.pow(.02,dt);p.vz*=Math.pow(.05,dt)}else{p.vz-=950*dt;if(p.z<0){p.z=0;p.vz*=-.4;p.vx*=.6}}return p.t<p.l});if(S.pt.length>220)S.pt.splice(0,S.pt.length-220);S.trem=Math.max(0,S.trem-dt*34);if(S.msgT>0)S.msgT-=dt}
  function pas(S,rdt){var dt=rdt;if(S.lent>0){S.lent-=rdt;dt*=.35}pasEffets(S,rdt);if(S.arret>0){S.arret-=rdt;return}
    if(S.intro>0){S.intro-=dt;S.t+=dt;var b=S.boss;if(b&&!b.ko){b.t+=dt;var but=S.lock+W-190;if(b.x>but){b.x=Math.max(but,b.x-190*dt);b.st='marche';b.ma+=dt*9;b.f=-1}else{b.st='crie';b.f=-1;if(!b.dit){b.dit=b.T.dit[0];b.ditT=2.6}}if(b.ditT>0)b.ditT-=dt}S.hs.forEach(function(h){h.t+=dt;h.c.a=0;if(!h.ko&&!h.out&&h.sol<=0&&h.z<=0)h.st='repos'});S.camX+=(S.lock-S.camX)*Math.min(1,dt*6);return}
    S.t+=dt;if(S.fini){S.ft+=rdt}if(S.ct>0&&(S.ct-=dt)<=0)S.combo=0;if(S.av>0)S.av-=dt;if(S.obj){S.obj.fl-=dt;S.obj.t+=dt}S.pr.forEach(function(q){if(q.fl>0)q.fl-=dt});
    S.hs.forEach(function(h){if(S.o.ja)h.ja=1;if(h.fl>0)h.fl-=dt;if(h.gel>0){h.gel-=dt;h.t+=dt;h.inv=Math.max(h.inv-dt,-1);if(h.sol<=0&&!h.ko&&h.z<=0)return}pasHeros(S,h,dt)});
    if(S.fini&&S.ok&&!S.o.duel)S.hs.forEach(function(h){if(!h.ko&&!h.out&&h.z<=0&&h.sol<=0&&!OCC.test(h.st)&&S.ft>.2)h.st='joie'});
    if(S.fini&&S.o.duel&&S.gagne>=0&&S.ft>.3&&S.hs[S.gagne].z<=0&&!OCC.test(S.hs[S.gagne].st))S.hs[S.gagne].st='joie';
    if(S.long>W){if(S.lock==null){var l=debout(S);if(l.length){var m=0,mi=1e9;l.forEach(function(h){m+=h.x;mi=Math.min(mi,h.x)});var v=Math.min(m/l.length-370,mi-40);if(v>S.camX)S.camX+=Math.min((v-S.camX)*Math.min(1,dt*5),460*dt);S.camX=Math.min(S.camX,S.long-W)}}else S.camX+=(S.lock-S.camX)*Math.min(1,dt*6)}
    S.en=S.en.filter(function(e){return pasVoyou(S,e,dt)});
    pasPieges(S,dt);pasSol(S,dt);pasTirs(S,dt);pasObjets(S,dt);
    if(S.att2)S.att2=S.att2.filter(function(q){if((q.t-=dt)>0)return true;boum(S,q.e?q.e.x:q.x,q.e?q.e.y:q.y,30,0);return false});
    deroule(S,dt)}
  /* ce qu'un joueur garde d'un terrain au suivant */
  function garder(h){return {pv:h.pv,max:h.max,ja:h.ja,bo:h.bo,arme:h.arme,ar:h.ar,kos:h.kos,pt:h.pt}}

  /* ================= le robot : il joue dans les démonstrations, et comme équipier ================= */
  /* fort : de 0 (il rêve) à 1 (il esquive presque tout) */
  function robot(S,h,dt,fort){fort=fort==null?.7:fort;var c=h.c,r=h.ro||(h.ro={t:0,a:0,d:0});function va(x,y){c.d=x>6?1:0;c.g=x<-6?1:0;c.b=y>5?1:0;c.h=y<-5?1:0}
    r.a-=dt;r.d-=dt;if(h.ko||h.out||h.sol>0||S.intro>0||S.fini){va(0,0);c.a=0;return}
    function fait(k){geste(S,h.i,k,1);if(k!=='a')c[k]=0}
    if(c.a&&(r.lache=(r.lache||0)-dt)<=0)geste(S,h.i,'a',0);
    /* sortir des zones rouges */
    var peur=null;S.tl.forEach(function(q){if(q.k==='rond'||q.k==='chute'||q.k==='bombe'){if(Math.hypot(h.x-q.x,(h.y-q.y)*1.6)<q.r+16)peur=[h.x-q.x||1,(h.y-q.y||1)*1.4,q.d-q.t]}else if(Math.abs(h.y-q.y)<q.h+14&&(q.k==='laser'||(h.x-q.x)*q.f>0&&(h.x-q.x)*q.f<q.l))peur=[0,q.y>440?-1:h.y>=q.y&&h.y<Y1-24||q.y<HAUT+30?1:-1,q.d-q.t]});
    S.hz.forEach(function(q){if(q.m==='passe'){if(Math.abs(h.y-q.y)<40&&(q.x-h.x)*q.vx<0)peur=[0,h.y>=q.y&&q.y<Y1-46?1:-1,q.t<q.w?.6:Math.abs(q.x-h.x)/Math.abs(q.vx)]}else if(q.t<q.w&&Math.hypot(h.x-q.x,(h.y-q.y)*1.6)<q.r+14)peur=[h.x-q.x||1,h.y-q.y,q.w-q.t]});
    if(peur&&r.peur==null)r.peur=Math.random()<.35+fort*.65;if(!peur)r.peur=null;
    if(peur&&r.peur){va(peur[0]?peur[0]*99:0,peur[1]*99);if(peur[2]<.2&&h.ed<=0&&r.d<=0){r.d=.5;fait('e')}return}
    S.rg.forEach(function(q){if(q.dg&&h.z<=0&&Math.abs(Math.hypot(h.x-q.x,(h.y-q.y)*1.9)-q.r)<62&&Math.random()<fort)fait('s')});
    /* relever un pote */
    var ko=S.hs.filter(function(q){return q!==h&&q.ko&&!q.out})[0];if(ko&&!S.o.duel&&!S.en.some(function(e){return !e.ko&&Math.abs(e.x-h.x)<70&&e.st==='arme'})){va(Math.abs(ko.x-h.x)<34?0:ko.x-h.x,Math.abs(ko.y-h.y)<20?0:ko.y-h.y);if(Math.hypot(ko.x-h.x,ko.y-h.y)<50)return}
    var it=S.it.filter(function(q){return q.k==='boost'||(q.k==='pizza'||q.k==='kebab')&&h.pv<h.max*.65||q.k==='arme'&&!h.arme||q.k==='piece'||q.k==='soda'&&h.ja<.6}).sort(function(a,b){return Math.abs(a.x-h.x)-Math.abs(b.x-h.x)})[0];
    var l=(S.o.duel?S.hs.filter(function(q){return q!==h&&!q.ko&&!q.out}):S.en.filter(function(e){return !e.ko&&e.x>S.camX-20&&e.x<S.camX+W+20}).concat(S.obj&&S.obj.k==='epave'&&S.obj.pv>0?[S.obj]:[]));
    var e=l.sort(function(a,b){function d(q){return Math.abs(q.x-h.x)+Math.abs(q.y-h.y)*1.6+(q.sol>0?260:0)+(q.son>0?-150:0)}return d(a)-d(b)})[0];
    if(it&&(!e||Math.abs(it.x-h.x)<Math.abs(e.x-h.x)||it.k==='kebab'||h.pv<35)){va(it.x-h.x,it.y-h.y);if(!e)return}
    var dangers=l.filter(function(q){return q!==S.obj&&(q.st==='arme'||q.st==='elan'||q.bo&&/^a|fort/.test(q.st))&&Math.abs(q.x-h.x)<((q.T?q.T.al:100)*(q.T&&q.T.gros||1)+36)&&Math.abs(q.y-h.y)<40&&(!q.T||q.ph>(q.T.arme||.4)*.45)});
    if(dangers.length&&r.d<=0){r.d=.34;if(Math.random()<fort*.8){if(h.ed<=0){var q=dangers[0];c.g=c.d=0;c[q.x>h.x?'g':'d']=Math.random()<.4?1:0;c[h.y>430?'h':'b']=1;fait('e');return}}}
    if(!e){if(S.long>W&&S.lock==null){va(99,430-h.y);var p=S.pr.filter(function(q){return q.pv>0&&q.k!=='rouge'&&q.x>h.x-10&&q.x<h.x+100&&Math.abs(q.y-h.y)<34})[0];if(p&&r.a<=0){r.a=.3;fait('a')}}else if(!it)va(480-h.x-h.i*60,430-h.y);return}
    var dx=e.x-h.x,dy=e.y-h.y,al=ARMES[h.arme].al*.78+(e===S.obj?80:0)+((e.T&&e.T.gros||1)-1)*30;
    if(!it||e.st==='sonne'){va(Math.abs(dx)>al?dx:Math.abs(dx)<34&&e!==S.obj?-dx||1:0,Math.abs(dy)>14?dy:0)}
    if(Math.abs(dx)<al+14&&Math.abs(dy)<28&&!(e.sol>0)){if(dx*h.f<0){c.g=dx<0?1:0;c.d=dx>0?1:0;return}
      if(h.ja>=1&&(S.en.filter(function(q){return !q.ko&&Math.abs(q.x-h.x)<130&&Math.abs(q.y-h.y)<50}).length>1||e.T&&e.T.boss)&&r.a<=0){r.a=.5;fait('t');return}
      if(r.a<=0){r.a=.1+(1-fort)*.35*Math.random();fait('a');r.lache=e.T&&e.T.bouc&&e.gc<=0?.75:.06}}
    else if(Math.abs(dx)>150&&Math.abs(dx)<240&&Math.abs(dy)<24&&r.a<=0&&Math.random()<dt*1.6*fort){r.a=.6;fait('s')}
    if(h.z>20&&Math.abs(dx)<90&&h.st==='saut')fait('a')}

  /* ================= en salon : le chef calcule, les autres reçoivent une photo de la partie ================= */
  function r0(v){return Math.round(v)}function r2(v){return Math.round(v*100)/100}
  var ST=['repos','marche','a1','a2','a3','a4','fort','as','el','tour','esq','mal','saut','sol','ko','leve','charge','joie','arme','poing','poing2','pied','swing','slam','jette','crie','bond','flamme','fonce','sonne','meche','elan','toupie','souffle'];
  function photo(S){return {w:S.w,cx:r0(S.camX),lk:S.lock==null?-1:r0(S.lock),vi:S.vies,sc:S.score,cb:S.combo,ct:r2(S.ct),av:r2(S.av),it:r2(S.intro),tp:r2(S.temps),vg:S.vg,ko:S.ko,bo:S.boss?S.boss.id:0,fi:S.fini?S.ok?2:1:0,ga:S.gagne==null?-1:S.gagne,wy:S.why,ob:S.obj?[r0(S.obj.pv),r0(S.obj.max),S.obj.fl>0?1:0]:0,
    h:S.hs.map(function(h){return [r0(h.x),r0(h.y),r0(h.z),h.f,ST.indexOf(h.st),r2(h.ph),r0(h.pv),h.max,r2(h.ja),r2(h.ma),(h.inv>0?1:0)|(h.sol>0?2:0)|(h.ko?4:0)|(h.out?8:0)|(h.gel>0?16:0)|(h.fl>0?32:0),h.arme,h.ar,r2(h.rel),r0(h.aide),r2(h.cg),h.kos,r0(h.pt)]}),
    e:S.en.map(function(e){return [e.id,e.k,r0(e.x),r0(e.y),r0(e.z),e.f,ST.indexOf(e.st),r2(e.ph),r0(e.pv),r0(e.max),r2(e.ma),(e.ko?1:0)|(e.sol>0?2:0)|(e.fl>0?4:0)|(e.el?8:0)|(e.gc>0?16:0)|(e.charge>0||e.gl>0?32:0)|(e.pc?64:0),e.s,r2(e.kt),e.phs,e.ditT>0?e.dit:0]}),
    s:S.sh.map(function(s){return [r0(s.x),r0(s.y),r0(s.z),s.k,r0(s.vx),s.e?s.e.id:0]}),i:S.it.map(function(i){return [i.id,r0(i.x),r0(i.y),r0(i.z),i.k,i.v||0,r2(i.t)]}),p:S.pr.map(function(p){return [p.id,p.k,r0(p.x),r0(p.y),p.pv,p.s]}),
    z:S.hz.map(function(z){return [z.m,z.s,r0(z.x),r0(z.y),r2(z.t),z.w,r0(z.vx),z.r]}),l:S.tl.map(function(t){return [t.k,r0(t.x),r0(t.y),t.r||0,r2(t.t),r2(t.d),t.f||1,t.l||0,t.h||0,t.s||'',r0(t.x0||0),r0(t.y0||0)]}),r:S.rg.map(function(r){return [r0(r.x),r0(r.y),r0(r.r),r.m,r.c,r.v,r.dg?1:0]})}}
  function colle(S,d){if(!d||!Array.isArray(d.h)||!Array.isArray(d.e))return;S.cam2=d.cx;S.lock=d.lk<0?null:d.lk;S.vies=d.vi;S.score=d.sc;S.combo=d.cb;S.ct=d.ct;S.av=d.av;S.intro=d.it;S.temps=d.tp;S.vg=d.vg;S.ko=d.ko;S.gagne=d.ga;S.why=d.wy;if(d.fi&&!S.fini){S.fini=true;S.ok=d.fi===2;S.ft=0}if(d.ob&&S.obj){S.obj.pv=d.ob[0];S.obj.max=d.ob[1];S.obj.fl=d.ob[2]?.1:0}
    d.h.forEach(function(a,i){var h=S.hs[i];if(!h)return;h.tx=a[0];h.ty=a[1];h.tz=a[2];h.f=a[3];var st=ST[a[4]]||'repos';if(h.st!==st||Math.abs(h.ph-a[5])>.12)h.ph=a[5];h.st=st;h.pv=a[6];h.max=a[7];h.ja=a[8];h.tm=a[9];var b=a[10];h.inv=b&1?.3:0;h.sol=b&2?1:0;h.ko=b&4?1:0;h.out=b&8?1:0;h.gel=b&16?.3:0;if(b&32)h.fl=.1;h.arme=ARMES[a[11]]?a[11]:0;h.ar=a[12];h.rel=a[13];h.aide=a[14];h.cg=a[15];h.kos=a[16];h.pt=a[17];if(!h.vu1){h.vu1=1;h.x=h.tx;h.y=h.ty}});
    var E={};S.en.forEach(function(e){E[e.id]=e});S.boss=null;S.en=d.e.filter(function(a){return TYPES[a[1]]||BOSS[a[1]]}).map(function(a){var e=E[a[0]],b=a[11];if(!e){var T=BOSS[a[1]]||TYPES[a[1]];if(b&64)T=Object.assign({},T,{gros:(T.gros||1)*1.28});e={id:a[0],k:a[1],T:T,x:a[2],y:a[3],z:a[4],t:a[12]%9,s:a[12],gh:[],sq:0,fl:0,ma:a[10]}}
      e.tx=a[2];e.ty=a[3];e.tz=a[4];e.f=a[5];var st=ST[a[6]]||'repos';if(e.st!==st||Math.abs(e.ph-a[7])>.12)e.ph=a[7];e.st=st;e.pv=a[8];e.max=a[9];e.tm=a[10];e.ko=b&1?1:0;e.sol=b&2?1:0;if(b&4)e.fl=.1;e.el=b&8?1:0;e.gc=b&16?1:0;e.vite=b&32?1:0;e.pc=b&64?1:0;e.kt=a[13];e.phs=a[14];e.dit=a[15]||'';e.ditT=a[15]?1:0;if(e.id===d.bo)S.boss=e;return e});
    S.sh=d.s.map(function(a){return {x:a[0],y:a[1],z:a[2],k:a[3],vx:a[4],t:S.t,e:a[5]?S.en.filter(function(e){return e.id===a[5]})[0]:null}});S.it=d.i.map(function(a){return {id:a[0],x:a[1],y:a[2],z:a[3],vz:0,k:a[4],v:a[5],t:a[6]}});S.pr=d.p.map(function(a){return {id:a[0],k:a[1],x:a[2],y:a[3],pv:a[4],s:a[5]}});
    S.hz=d.z.map(function(a){return {m:a[0],s:a[1],x:a[2],y:a[3],t:a[4],w:a[5],vx:a[6],r:a[7],ro:a[2]/a[7]}});S.tl=d.l.map(function(a){return {k:a[0],x:a[1],y:a[2],r:a[3],t:a[4],d:a[5],f:a[6],l:a[7],h:a[8],s:a[9],x0:a[10],y0:a[11]}});S.rg=d.r.map(function(a){return {x:a[0],y:a[1],r:a[2],m:a[3],c:a[4],v:a[5],dg:a[6]}})}
  /* chez un invité, entre deux photos : on glisse vers la dernière position ; moi = mon perso, qui répond tout de suite à mes touches */
  function glisse(S,dt,moi){S.t+=dt;pasEffets(S,dt);if(S.fini)S.ft+=dt;if(S.ct>0)S.ct-=dt;var k=1-Math.exp(-dt*15);if(S.cam2!=null)S.camX+=(S.cam2-S.camX)*(1-Math.exp(-dt*10));
    S.hs.forEach(function(h,i){h.t+=dt;h.ph+=dt;if(h.st==='marche')h.ma+=dt*11;h.gh=h.gh.filter(function(q){return (q.t+=dt)<.24});h.sq*=Math.pow(.001,dt);if(h.fl>0)h.fl-=dt;if(h.tx==null)return;var q=k;
      if(i===moi&&!h.ko&&!h.out&&h.sol<=0&&!(h.gel>0)&&/^(repos|marche|saut|charge)$/.test(h.st)&&S.intro<=0&&!S.fini){var c=h.c,V=222*(h.st==='charge'?.42:1),mx=c.d-c.g,my=c.b-c.h;h.x+=mx*V*dt;h.y+=my*V*.66*dt;if(mx)h.f=mx;if(h.z<=0&&h.st!=='charge')h.st=mx||my?'marche':'repos';q=1-Math.exp(-dt*(mx||my?5:11));bords(S,h)}
      if(h.st==='esq'&&h.gh.length<5&&(h.t*30|0)%2)h.gh.push({x:h.x,y:h.y,z:h.z,f:h.f,p:h.ph/DUR.esq,t:0});h.x+=(h.tx-h.x)*q;h.y+=(h.ty-h.y)*q;h.z+=(h.tz-h.z)*Math.min(1,k*1.5)});
    S.en.forEach(function(e){e.t+=dt;e.ph+=dt;e.kt+=dt;e.sq*=Math.pow(.001,dt);if(e.fl>0)e.fl-=dt;if(e.st==='marche')e.ma+=dt*7;e.gh=e.gh.filter(function(q){return (q.t+=dt)<.26});if(e.vite)trace(e);e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;e.z+=(e.tz-e.z)*Math.min(1,k*1.5)});
    S.sh.forEach(function(s){s.x+=s.vx*dt});S.tl.forEach(function(q){q.t+=dt});S.hz.forEach(function(q){q.t+=dt;if(q.t>q.w){q.x+=q.vx*dt;q.ro+=q.vx*dt/q.r}});S.rg=S.rg.filter(function(q){return (q.r+=q.v*dt)<q.m});S.it.forEach(function(q){q.t+=dt})}

  return {W:W,H:H,Y0:Y0,Y1:Y1,HAUT:HAUT,LIEUX:LIEUX,TYPES:TYPES,BOSS:BOSS,ARMES:ARMES,BOOSTS:BOOSTS,SORTE:SORTE,PM:PM,NB:NB,DUR:DUR,cl:cl,rng:rng,plan:plan,neuf:neuf,pas:pas,geste:geste,robot:robot,garder:garder,photo:photo,colle:colle,glisse:glisse,fin:fin,voyou:voyou,entreBoss:entreBoss,battu:battu,lache:lache,boost:boost,mot:mot,etin:etin,morc:morc}
})();
