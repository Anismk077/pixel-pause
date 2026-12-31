/* Pixel Pause — Rythme (refait le 31/12/2026). Les notes d'un air connu descendent sur 4 colonnes, on appuie quand elles touchent la ligne : c'est nous qui jouons la mélodie. Menu, salon et fins de partie : malin.js ; airs et sons : rythme-musique.js.
   Une piste s = {no : notes {t : instant, l : colonne, d : durée à tenir, son : ce qu'elle joue, st : 0 à venir, 1 jouée, 2 ratée, 3 tenue, b : bombe, v : vitesse}, mu : l'accompagnement, vie, combo, acc / max : précision}.
   Règles r : air, gap (écart minimum entre deux notes), ap (secondes pour descendre), te (tempo), deg (vie perdue par note ratée), dbl (doubles), long (notes à tenir), fan (notes fantômes), bombe, acc (ça accélère), inv (les notes montent), noir, vit (vitesses mélangées), sf (sans fin) */
(function(){
  'use strict';
  var M=PP_MALIN,T=PP_TERRAIN,Q=PP_GRILLES,Z=PP_MUSIQUE,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,A;
  var COL=['#e2361b','#f3c623','#2fae63','#2f7fe0'],EN=PP.lang&&PP.lang!=='fr';
  var DIF=T.dif([{t:'Peu de notes, et beaucoup de temps'},{t:'La mélodie, sans les notes rapides'},{t:'Presque toutes les notes'},{t:'Toutes les notes, et très vite'}]);
  var WO=[{n:'La chambre',c:'#b8690c',s:'ville',t:'Appuie quand la note touche la ligne',r:{}},
    {n:'L\'école',c:'#8a5a3c',s:'desert',t:'Nouveau : deux notes en même temps',r:{dbl:1}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : des notes longues, garde le doigt dessus',r:{long:1}},
    {n:'Le manoir',c:'#3a3472',s:'nuit',t:'Nouveau : des notes fantômes qui s\'effacent avant la ligne',r:{fan:1}},
    {n:'La mine',c:'#5b6270',s:'usine',t:'Nouveau : des bombes, n\'y touche pas',r:{bombe:1}},
    {n:'Le train',c:'#5e8f2c',s:'foret',t:'Nouveau : le morceau accélère',r:{acc:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : les notes montent au lieu de descendre',r:{inv:1}},
    {n:'La grotte',c:'#4f3a6b',s:'chateau',t:'Nouveau : les notes sortent du noir au dernier moment',r:{noir:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : des notes rapides et des notes lentes',r:{vit:1}},
    {n:'Le grand concert',c:'#7a3fb0',s:'fete',t:'Toutes les règles mélangées',r:null}];
  var FIN=[{dbl:1,long:1},{fan:1,bombe:1},{inv:1,dbl:1},{acc:1,long:1},{noir:1,bombe:1},{vit:1,dbl:1},{inv:1,long:1},{fan:1,dbl:1}];
  var CLES=['inv','noir','fan','vit','bombe','acc','long','dbl'];
  var REG={x:'Appuie quand la note touche la ligne',dbl:'Deux notes côte à côte : appuie sur les deux en même temps',long:'Garde appuyé jusqu\'au bout des notes longues',fan:'Les notes s\'effacent, garde le rythme',bombe:'N\'appuie pas sur les bombes',acc:'Le morceau va de plus en plus vite',inv:'Les notes montent, la ligne est en haut',noir:'Les notes sortent du noir au dernier moment',vit:'Des notes en rattrapent d\'autres : regarde la ligne'};
  function cleR(r){return CLES.filter(function(k){return r[k]})[0]||'x'}
  /* du plus facile au plus rapide */
  var AIR={};Z.airs.forEach(function(a,i){a.i=i;AIR[a.id]=a});

  /* ---------- la piste ---------- */
  /* ajoute un air (ou assez de tours pour durer `dur` secondes) à partir de l'instant t0 */
  function ajoute(s,a,t0,dur){var r=s.r,rd=s.rd,spb=60/(a.v*s.te),B=[],i,j,t=t0,k=0,ev=[];
    /* 1. les mesures et leur tempo */
    while(t-t0<dur||k%a.ac.length&&k%4){var q=spb/(r.acc?1+.42*cl((t-t0)/dur):1);B.push({t:t,q:q});Z.mesure(a,k,s.r.g%5!==1||k>1).forEach(function(e){s.mu.push(Object.assign({t:t+e[0]*q},e[1]))});t+=a.b*q;k++}
    s.mes=s.mes.concat(B.map(function(b){return b.t}));s.fin=t;s.mu.sort(function(x,y){return x.t-y.t});
    /* 2. la mélodie, autant de tours qu'il en faut */
    for(i=0;i<B.length;i+=a.ac.length)a.no.forEach(function(n){var m=i+Math.floor(n.b/a.b+1e-6),b=B[m];if(!b)return;var p=n.b-Math.floor(n.b/a.b+1e-6)*a.b;ev.push({t:b.t+p*b.q,d:n.d*b.q,m:n.m,f:Math.abs(p%1)<.01?(p<.01?0:1):Math.abs(p%.5)<.01?2:3})});
    ev.sort(function(x,y){return x.t-y.t});
    /* 3. on garde d'abord les temps forts, puis ce qui tient dans l'écart minimum */
    var G=[],ord=ev.map(function(e,i){return i}).sort(function(x,y){return ev[x].f-ev[y].f||x-y});ord.forEach(function(i){var e=ev[i];if(G.every(function(o){return Math.abs(o.t-e.t)>=s.gap-.004}))G.push(e)});G.sort(function(x,y){return x.t-y.t});
    /* 4. la colonne suit la mélodie : plus aigu à droite, plus grave à gauche */
    var l=1+Math.floor(rd()*2),der=null,no=[];G.forEach(function(e,i){var x=G[i+1],n;if(der!=null){var d=e.m-der;if(d){l+=(d>0?1:-1)*(Math.abs(d)>5?2:1);if(l>3)l=d>0&&rd()<.5?2:l-4+(rd()<.5?1:0);if(l<0)l=d<0&&rd()<.5?1:l+4-(rd()<.5?1:0);l=Math.max(0,Math.min(3,l));if(no.length&&no[no.length-1].l===l)l=(l+(d>0?1:3))%4}}der=e.m;
      n={t:e.t,l:l,d:0,st:0,son:[],v:1};ev.forEach(function(q){if(q.t>=e.t-.001&&(!x||q.t<x.t-.001)&&q.t<e.t+2.5)n.son.push({dt:q.t-e.t,m:q.m,d:q.d})});
      var li=(x?x.t:t)-e.t;if(r.long&&e.d>.42&&li>.5&&rd()<.75)n.d=Math.min(e.d,li-.2)*.9;if(r.vit)n.v=[.75,1,1,1.45][Math.floor(rd()*4)];no.push(n)});
    var plus=[];no.forEach(function(n,i){var x=no[i+1],h=x?x.t-n.t:1;if(r.dbl&&h>=Math.max(.3,s.gap)&&rd()<.34){var o=(n.l+1+Math.floor(rd()*3))%4;plus.push({t:n.t,l:o,d:n.d,st:0,son:[],v:n.v,duo:n});n.duo=plus[plus.length-1]}
      if(r.bombe&&h>.36&&rd()<.5){var b=(n.l+1+Math.floor(rd()*3))%4;if(!x||x.l!==b)plus.push({t:n.t+h/2,l:b,d:0,st:0,son:[],v:1,b:1});}});
    s.no=s.no.concat(no,plus).sort(function(x,y){return x.t-y.t})}
  function neuf(r){var s={r:Object.assign({gap:.4,ap:1.7,te:1,deg:7,dur:45},r),pts:0,no:[],mu:[],mes:[],im:0,vie:100,combo:0,mc:0,acc:0,max:0,parf:0,rat:0,tenu:[0,0,0,0],ap:[0,0,0,0],fx:[],n0:0,tour:0};s.rd=T.hasard(s.r.g*37+5);s.gap=s.r.gap;s.te=s.r.te;
    s.air=AIR[s.r.air]||choix(s);ajoute(s,s.air,2.1,s.r.sf?26:s.r.dur);if(!s.r.sf)s.r.tmax=s.fin+.9;return s}
  function choix(s){var l=Z.airs,a;do a=l[Math.floor(s.rd()*l.length)];while(a===s.air);return a}
  /* fenêtres en secondes : parfait, super, bien */
  var FE=[.055,.1,.155],PT=[100,70,40],MO=['Parfait !','Super','Bien'],CM=['#f3c623','#5fe08a','#9fd0ff'];
  function mult(s){return 1+Math.min(4,Math.floor(s.combo/10))*.25}
  function rate(s,n){n.st=2;s.max+=1+(n.d?.5:0);s.rat++;s.combo=0;s.vie-=s.r.deg;s.jg={t:0,m:'Raté',c:'#ff7a5c'}}
  function chante(s,n,p){if(!p||!p.live||s.muet)return;var re=s.t-n.t;n.son.forEach(function(o,i){Z.melodie(p.L?p.L.w:s.r.g,o.m,o.d,i?Math.max(0,o.dt-re):0)})}
  function frappe(s,l,p){s.tenu[l]=1;s.ap[l]=1;var i,n,b=null,bd=9;for(i=s.n0;i<s.no.length;i++){n=s.no[i];if(n.t>s.t+.2)break;if(n.l!==l||n.st)continue;var d=Math.abs(n.t-s.t);if(d<=(n.b?.09:FE[2])&&(b===null||n.t<b.t&&!n.b)){b=n;bd=d}}
    if(!b)return;if(b.b){b.st=1;s.combo=0;s.vie-=s.r.deg*1.6;s.bo=(s.bo||0)+1;s.jg={t:0,m:'Bombe !',c:'#ff7a5c'};s.bruit('choc');s.sec(7);eclat(s,l,'#141210',14);return}
    var g=bd<=FE[0]?0:bd<=FE[1]?1:2;b.st=b.d?3:1;s.max+=1;s.acc+=PT[g]/100;s.combo++;s.mc=Math.max(s.mc,s.combo);if(!g)s.parf++;s.pts+=Math.round(PT[g]*mult(s));s.vie=Math.min(100,s.vie+(g<2?2.2:1));s.jg={t:0,m:MO[g],c:CM[g]};eclat(s,l,COL[l],g?6:11);chante(s,b,p);if(s.combo&&s.combo%50===0)s.dit(s.combo+' à la suite !','#f3c623')}
  function lache(s,l){s.tenu[l]=0;s.no.forEach(function(n){if(n.st===3&&n.l===l)finTenue(s,n,s.t>=n.t+n.d-.18)})}
  function finTenue(s,n,ok){n.st=1;s.max+=.5;if(ok){s.acc+=.5;s.pts+=Math.round(50*mult(s));eclat(s,n.l,COL[n.l],9)}else{n.co=1;s.combo=0;s.vie-=s.r.deg*.5;s.jg={t:0,m:'Trop court',c:'#ffb37a'}}}
  function eclat(s,l,c,k){for(var i=0;i<k;i++){var a=Math.random()*6.283,v=60+Math.random()*200;s.fx.push({l:l,x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,t:.4,c:c})}s.fx.push({l:l,o:1,t:.3,c:c})}
  function bouge(s,dt){s.fx=s.fx.filter(function(f){if(!f.o){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=420*dt}return (f.t-=dt)>0});for(var l=0;l<4;l++)s.ap[l]=s.tenu[l]?1:Math.max(0,s.ap[l]-dt*6);if(s.jg)s.jg.t+=dt}
  function pas(s,dt,p){var i,n;bouge(s,dt);
    /* l'orchestre : programmé un peu à l'avance pour tomber juste */
    var son=p&&p.live&&s.i===0;while(s.im<s.mu.length&&s.mu[s.im].t<s.t+.09){if(son)Z.joue(s.mu[s.im],s.mu[s.im].t-s.t);s.im++}
    for(i=s.n0;i<s.no.length;i++){n=s.no[i];if(n.t>s.t+.01)break;if(n.st===3&&s.t>=n.t+n.d)finTenue(s,n,true);else if(!n.st&&s.t>n.t+(n.b?.1:FE[2]))n.b?n.st=2:rate(s,n)}
    while(s.n0<s.no.length&&s.no[s.n0].st&&s.no[s.n0].st!==3&&s.no[s.n0].t<s.t-1.500)s.n0++;
    if(s.r.sf&&s.fin-s.t<5){s.tour++;s.te=s.r.te*(1+s.tour*.07);s.gap=Math.max(.16,s.r.gap*(1-s.tour*.07));s.air=s.nx||choix(s);if(s.tour>1)s.r.dbl=1;if(s.tour>3)s.r.long=1;ajoute(s,s.air,s.fin+.6,24);s.tair=0}
    if(s.vie<=0){s.vie=0;if(s.r.nm||s.nm)return;s.fini=1;s.ok=0;s.why='vie'}}
  /* le robot : e = notes oubliées, sd = imprécision en secondes */
  function robot(s,dt,p){var b=s.bot,i,n;for(i=s.n0;i<s.no.length;i++){n=s.no[i];if(n.t>s.t+.16)break;if(n.b||n.st)continue;if(n.bd==null)n.bd=Math.random()<b.e?9:Math.max(-.14,Math.min(.14,(Math.random()+Math.random()+Math.random()-1.5)*b.sd*1.6));if(n.bd<9&&s.t>=n.t+n.bd){frappe(s,n.l,p);s.tenu[n.l]=n.st===3?1:0}}
    for(var l=0;l<4;l++)if(s.tenu[l]&&!s.no.some(function(n){return n.st===3&&n.l===l}))s.tenu[l]=0}
  function prec(s){return s.max?Math.round(s.acc/s.max*100):100}

  /* ---------- dessin ---------- */
  function place(R){var v=R.v,w=Math.min(R.w-(v?16:24),v?560:460),x=R.x+(R.w-w)/2;return {x:x,w:w,lw:w/4,y:R.y+(v?6:10),h:R.h-(v?12:18),z:Math.min(w/8-5,R.h*.1,46)}}
  function fleche(g,l,x,y,z,c){g.save();g.translate(x,y);g.rotate([Math.PI,Math.PI/2,-Math.PI/2,0][l]);g.strokeStyle=c;g.lineWidth=z*.3;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-z*.55,0);g.lineTo(z*.5,0);g.moveTo(z*.02,-z*.5);g.lineTo(z*.55,0);g.lineTo(z*.02,z*.5);g.stroke();g.restore()}
  function touches(p,i){return p.duo?i?['J','K','L',EN?';':'M']:[EN?'A':'Q','S','D','F']:['D','F','J','K']}
  function peint(g,s,R,p,nu){var P=place(R),inv=s.r.inv,z=P.z,yl=inv?P.y+z+(nu?14:30):P.y+P.h-z-(R.v?26:20),lg=inv?P.y+P.h-yl:yl-P.y-10,ap=s.r.ap,l,i,n,bat=0,c=p.c;
    function Y(d){return inv?yl+d*lg:yl-d*lg}function X(l){return P.x+(l+.5)*P.lw}
    for(i=s.mes.length-1;i>=0;i--)if(s.mes[i]<=s.t){bat=Math.max(0,1-(s.t-s.mes[i])*3);break}
    if(R.w-P.w>300&&!nu||nu&&R.w>P.w+300)cotes(g,s,R,P,p,bat,nu);
    box(g,P.x-9,P.y-3,P.w+18,P.h+8,18,'rgba(20,18,16,.35)');box(g,P.x-9,P.y-6,P.w+18,P.h+6,18,'#141210');g.save();U.rr(g,P.x-3,P.y,P.w+6,P.h-6,13);g.clip();
    for(l=0;l<4;l++){g.fillStyle=l%2?'#221e1a':'#2a2521';g.fillRect(P.x-3+l*(P.lw+1.500),P.y,P.lw+3,P.h);if(s.ap[l]>0){g.globalAlpha=s.ap[l]*.32;g.fillStyle=COL[l];g.fillRect(P.x+l*P.lw,P.y,P.lw,P.h);g.globalAlpha=1}}
    s.mes.forEach(function(t){var d=(t-s.t)/ap;if(d>-.2&&d<1.1){g.fillStyle='rgba(255,255,255,.1)';g.fillRect(P.x-3,Y(d)-1.500,P.w+6,3)}});
    if(s.combo>4){g.globalAlpha=.2;big(g,s.combo,P.x+P.w/2,Y(.56),Math.min(120,P.w*.3)*(1+(s.jg&&s.jg.t<.12?.08:0)),'#fff');g.globalAlpha=1}
    /* la ligne et ses quatre touches */
    g.fillStyle='rgba(255,255,255,.22)';g.fillRect(P.x-3,yl-2,P.w+6,4);
    for(l=0;l<4;l++){var e=1-s.ap[l]*.1+bat*.05;circ(g,X(l),yl,(z+5)*e,'#141210');circ(g,X(l),yl,(z+1)*e,s.ap[l]>.1?COL[l]:'#4a443c');circ(g,X(l),yl,(z-5)*e,s.ap[l]>.1?Q.nuance(COL[l],.25):'#2a2521');if(!nu)fleche(g,l,X(l),yl,z*.62,s.ap[l]>.1?'#fff':'#8d857a')}
    if(s.jg&&s.jg.t<.6&&!nu){var k=cl(s.jg.t/.1),q=1+(1-U.eo(k))*.35;g.globalAlpha=cl((.6-s.jg.t)*4);g.save();g.translate(P.x+P.w/2,Y(.27));g.scale(q,q);lab(g,s.jg.m,2,3,Math.min(34,P.w*.085),'#000','center');lab(g,s.jg.m,0,0,Math.min(34,P.w*.085),s.jg.c,'center');g.restore();g.globalAlpha=1}
    /* les notes */
    for(i=s.no.length-1;i>=0;i--){n=s.no[i];if(n.t<s.t-2.5)break;var d=(n.t-s.t)/ap*n.v;if(d>1.15||n.st===1&&!n.co&&!n.b||n.b&&n.st)continue;var x=X(n.l),y=Y(d),a=1;if(n.st===2)a=Math.max(0,.4-(s.t-n.t)*.5);if(s.r.fan&&!n.b&&n.st!==3)a*=cl((d-.3)/.16);if(n.co)a=.25;if(a<=0&&n.st!==3)continue;
      g.globalAlpha=a;var col=COL[n.l];
      if(n.duo&&n.l<n.duo.l&&!n.st&&!n.duo.st){g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x,y-3,X(n.duo.l)-x,6)}
      if(n.d){var y1=Y((n.t+n.d-s.t)/ap*n.v),y0=n.st===3?yl:y;if(n.st===3||n.st!==1){box(g,x-z*.44,Math.min(y0,y1),z*.88,Math.abs(y1-y0),z*.4,'#141210');box(g,x-z*.44+3,Math.min(y0,y1)+3,z*.88-6,Math.max(1,Math.abs(y1-y0)-6),z*.35,n.st===3?Q.nuance(col,.35):Q.nuance(col,-.18))}if(n.st===3)y=yl;if(n.co){g.globalAlpha=1;continue}}
      if(n.b){circ(g,x,y+2,z*.8,'#000');circ(g,x,y,z*.74,'#3a342c');circ(g,x-z*.25,y-z*.25,z*.16,'#8d857a');g.strokeStyle='#cdbd9c';g.lineWidth=4;g.beginPath();g.moveTo(x+z*.45,y-z*.5);g.quadraticCurveTo(x+z*.7,y-z*1.05,x+z*.95,y-z*.75);g.stroke();circ(g,x+z*.95,y-z*.75,5+Math.sin(p.h*30)*2,'#f3c623');g.strokeStyle='#e2361b';g.lineWidth=z*.17;g.lineCap='round';g.beginPath();g.moveTo(x-z*.27,y-z*.2);g.lineTo(x+z*.27,y+z*.34);g.moveTo(x+z*.27,y-z*.2);g.lineTo(x-z*.27,y+z*.34);g.stroke();g.globalAlpha=1;continue}
      circ(g,x,y+3,z+2,'rgba(0,0,0,.5)');circ(g,x,y,z+2,n.duo?'#fff':'#141210');circ(g,x,y,z-1.500,col);g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(x,y-z*.5,z*.55,z*.22,0,0,7);g.fill();fleche(g,n.l,x,y+z*.04,z*.62,n.l===1?'#141210':'#fff');g.globalAlpha=1}
    if(s.r.noir){for(i=0;i<9;i++){g.globalAlpha=Math.min(1,.2+i*.14);g.fillStyle='#0c0b0a';var a0=.36+i*.035,ya=Y(a0),yb=i===8?Y(1.2):Y(a0+.036);g.fillRect(P.x-3,Math.min(ya,yb),P.w+6,Math.abs(yb-ya))}g.globalAlpha=1}
    s.fx.forEach(function(f){var x=X(f.l);if(f.o){g.globalAlpha=cl(f.t/.3);g.strokeStyle=f.c;g.lineWidth=6*f.t/.3+1;g.beginPath();g.arc(x,yl,z+(1-f.t/.3)*z*.9,0,7);g.stroke()}else{g.globalAlpha=cl(f.t*3);g.fillStyle=f.c;g.fillRect(x+f.x-4,yl+f.y-4,8,8)}g.globalAlpha=1});
    /* la vie */
    if(!nu){var vy=inv?P.y+P.h-20:P.y+7;box(g,P.x+6,vy,P.w-12,11,5,'#000');if(s.vie>0)box(g,P.x+8,vy+2,Math.max(8,(P.w-16)*s.vie/100),7,3.500,s.vie<30?(Math.sin(p.h*12)>0?'#ff7a5c':CO.R):'#5fe08a')}
    g.restore();
    if(!nu&&!s.bot&&!Q.tactile()&&s.t<6){var tk=touches(p,s.i);for(l=0;l<4;l++){var ky=inv?yl+z+20:yl-z-20;box(g,X(l)-15,ky-15,30,30,7,'#f1ece2');big(g,tk[l],X(l),ky+1,20,'#141210')}}
    if(s.air&&(s.t<4||s.r.sf&&s.t>0&&nair(s))&&!nu&&R.w-P.w<=300){g.globalAlpha=s.r.sf?1:cl(4-s.t);var tw=Math.min(P.w-20,360);box(g,P.x+P.w/2-tw/2,Y(.86)-20,tw,40,10,'rgba(20,18,16,.85)');lab(g,'♪ '+Q.trad(s.air.n),P.x+P.w/2,Y(.86)+1,20,'#fff','center',tw-24);g.globalAlpha=1}}
  function nair(s){return s.no.some(function(n){return n.t>s.t&&n.t<s.t+2})&&!s.no.some(function(n){return n.t<s.t&&n.t>s.t-2})}
  /* sur grand écran : le disque et l'égaliseur à gauche, la précision à droite */
  function cotes(g,s,R,P,p,bat,nu){var lw=P.x-R.x-12,cx=R.x+lw/2+2,cy=R.y+R.h*.4,r=Math.min(lw*.36,R.h*.2),a=s.t*2.4,i;
    circ(g,cx,cy+5,r+4,'rgba(20,18,16,.35)');circ(g,cx,cy,r+4,'#141210');g.strokeStyle='#2f2a25';g.lineWidth=2;for(i=1;i<5;i++){g.beginPath();g.arc(cx,cy,r*(.45+i*.12),0,7);g.stroke()}g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=r*.16;[0,Math.PI].forEach(function(z){g.beginPath();g.arc(cx,cy,r*.72,a*.0+z-.35,z+.1);g.stroke()});circ(g,cx,cy,r*.38,COL[s.air.i%4]);g.save();g.translate(cx,cy);g.rotate(a);box(g,-r*.26,-r*.05,r*.17,r*.1,2,'#fff');box(g,r*.1,-r*.05,r*.17,r*.1,2,'#fff');g.restore();circ(g,cx,cy,r*.07,'#141210');
    if(!nu){var no=Q.trad(s.air.n),li=[no];if(no.length>17){var m=no.lastIndexOf(' ',Math.ceil(no.length/2)+3);li=[no.slice(0,m),no.slice(m+1)]}li.forEach(function(t,i){lab(g,t,cx,cy+r+34+i*25,21,'#fff','center',lw-16)})}
    for(i=0;i<9;i++){var h=12+Math.abs(Math.sin(s.t*(3+i%4)+i*1.700))*34*(.4+bat*.6+(s.combo>9?.4:0));box(g,cx-9*9+i*18+1,R.y+R.h-16-h,14,h,4,i%2?'rgba(255,255,255,.55)':'rgba(255,255,255,.3)')}
    if(nu)return;var x2=P.x+P.w+12,rw=R.x+R.w-x2,dx=x2+rw/2;lab(g,'Précision',dx,R.y+R.h*.2,20,'rgba(255,255,255,.85)');big(g,prec(s)+' %',dx,R.y+R.h*.2+46,58,'#fff',rw-20);lab(g,'À la suite',dx,R.y+R.h*.48,20,'rgba(255,255,255,.85)');big(g,s.combo,dx,R.y+R.h*.48+48,64,s.combo>9?CO.Y:'#fff',rw-20);
    if(s.combo>9){var t='× '+String(mult(s)).replace('.',EN?'.':',');box(g,dx-48,R.y+R.h*.48+90,96,36,9,'#141210');big(g,t,dx,R.y+R.h*.48+109,25,CO.Y)}}

  /* ---------- niveaux ---------- */
  var niveau=M.niveaux({mondes:WO,niveau:function(L){var w=L.w,i=L.i,d=L.d,r=Object.assign({},WO[w].r||FIN[(i%12)%FIN.length]),a;if(w>1&&WO[w].r&&L.k%4===3)Object.assign(r,WO[1+(i*5+w)%(w-1)].r);
    /* les airs : les plus simples d'abord, puis tous */
    a=Z.airs[w===0?i%8:(i*7+w*3)%Z.airs.length];r.air=a.id;r.g=i*73+29;r.gap=Math.max(.17,.56-d*.29-L.k*.012);r.te=.88+d*.2;r.ap=2.1-d*.85;r.deg=5+d*5;r.dur=30+Math.round(d*18);L.air=a;L.n=a.n;L.regle=REG[cleR(r)];
    if(L.boss){r.nm=1;L.r=r;L.regle='Marque plus de points que le robot';L.but='Joue mieux que le robot';L.n='Duel contre '+L.rob;if(L.z)L.n='Grand duel contre '+L.rob;L.bot={e:.17-d*.12-L.z*.02,sd:.13-d*.05};L.e=['Gagne le duel','Gagne avec 90 % de précision','Gagne avec 95 % de précision'];return}
    L.r=r;L.but='Joue le morceau jusqu\'au bout';L.e=['Finis le morceau','80 % de précision','93 % de précision']}});
  function etoiles(p){var s=p.to[0],a=prec(s);return p.L.boss?(a>=95?3:a>=90?2:1):a>=93?3:a>=80?2:1}

  var TA=[{gap:.5,ap:2,te:.92,deg:6},{gap:.34,ap:1.7,te:1,deg:7},{gap:.24,ap:1.4,te:1.08,deg:8},{gap:.16,ap:1.15,te:1.18,deg:9}];
  function mini(x,cle,c,t,regle){return {t:t,c:c,cle:cle,regle:regle,v:4000,r:function(){return Object.assign({sf:1},x)}}}
  var NOTE='<path d="M12 3l16-3v18.500a5 4 0 1 1-3-3.700V6.500L15 8.500v13.800a5 4 0 1 1-3-3.700z"/>',ICN=M.svg('<g class="l" style="--i:0">'+NOTE+'</g>');
  var ICH=M.svg('<g class="l" style="--i:0"><rect x="2" y="2" width="24" height="24" rx="5"/></g><circle class="n" cx="9" cy="9" r="2.500"/><circle class="n" cx="19" cy="9" r="2.500"/><circle class="n" cx="14" cy="14" r="2.500"/><circle class="n" cx="9" cy="19" r="2.500"/><circle class="n" cx="19" cy="19" r="2.500"/>');
  function sv(x){return M.SV+'<path d="M8 28h48" stroke="currentColor" stroke-width="3"/>'+x+'</svg>'}
  A=M.jeu({id:'mjrythme',nom:'Rythme',px:'ry',dif:DIF,pm:12,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,u:['point','points'],avance:150,avanceN:150,egal:1,sansProl:1,
    neuf:neuf,pas:pas,peint:peint,robot:robot,humain:{e:0,sd:.04},regles:function(di){return Object.assign({},TA[di])},etoiles:etoiles,apresS:function(s,dt){bouge(s,dt)},perdu:function(){return 'Trop de notes ratées'},
    fait:function(p){var o=p.annonceFin;p.annonceFin=function(){return p.to.length<2&&p.ok?['Bravo !','']:o()}},
    demo:function(w){return Object.assign({gap:.3,ap:1.7,te:1,dur:24},WO[w].r||FIN[0])},
    cartes:[{k:'libre',n:'Sans fin',d:'Les airs s\'enchaînent, de plus en plus vite',ico:ICN},{k:'hasard',n:'Au hasard',d:'Un air surprise, le plus de points possible',ico:ICH},{k:'bot',n:'Contre le robot',d:'Le même air, le plus de points gagne',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun ses 4 colonnes',ico:Q.ICO.duo}],
    minis:[{k:'fan',n:'Notes fantômes',d:'Elles s\'effacent avant la ligne'},{k:'bombe',n:'Les bombes',d:'N\'y touche surtout pas'},{k:'inv',n:'À l\'envers',d:'Les notes montent'},{k:'vit',n:'Vitesses mélangées',d:'Des notes en doublent d\'autres'}],
    modes:{libre:mini({},'sf',null,'Sans fin','Joue le plus longtemps possible, les airs vont de plus en plus vite'),hasard:{t:'Au hasard',cle:'hasard',regle:'Un air au hasard, marque un maximum de points',v:5000,r:function(){return {dur:50}}},
      bot:{regle:'Marque plus de points que le robot',r:function(){return {dur:42,nm:1}},bot:function(di){return {e:[.16,.09,.05,.02][di],sd:[.13,.1,.075,.05][di]}}},duo:{regle:'Le même air pour les deux, le plus de points gagne',r:function(){return {dur:42,nm:1}}},
      fan:mini({fan:1},'fan','#3a3472','Notes fantômes','Les notes s\'effacent, garde le rythme'),bombe:mini({bombe:1},'bombe','#5b6270','Les bombes','N\'appuie pas sur les bombes'),inv:mini({inv:1},'inv','#3f7fae','À l\'envers','Les notes montent, la ligne est en haut'),vit:mini({vit:1},'vit','#a5301c','Vitesses mélangées','Des notes en rattrapent d\'autres : regarde la ligne')},
    bilanS:function(s){return [[prec(s)+' %','de précision'],[s.mc,'à la suite']]},coins:function(s){return Math.floor(s.pts/900)},
    stats:function(p){var s=p.to[0];return p.L.boss?[[s.pts+' – '+p.to[1].pts,'points'],[prec(s)+' %','de précision']]:[[prec(s)+' %','de précision'],[s.mc,'à la suite']]},rate:function(p){return p.L.boss?'Le robot a marqué plus de points':'Écoute la musique, elle t\'aide à appuyer au bon moment'},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd> · joueur 2 : <kbd>J</kbd><kbd>K</kbd><kbd>L</kbd><kbd>'+(EN?';':'M')+'</kbd> ou les flèches · au doigt : chacun ses colonnes':'<kbd>D</kbd> <kbd>F</kbd> <kbd>J</kbd> <kbd>K</kbd> ou les flèches · au doigt : touche les colonnes'},
    brut:function(p,c,on,C){var a=p.to[0],b=p.duo?p.to[1]:a,l,s=a;p.km=p.km||{};l=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(c);if(l>=0)s=b;else if(p.duo){l=['KeyA','KeyS','KeyD','KeyF'].indexOf(c);if(l<0){l=['KeyJ','KeyK','KeyL','Semicolon'].indexOf(c);s=b}}else{l=['KeyD','KeyF','KeyJ','KeyK'].indexOf(c);if(l<0)l=['Digit1','Digit2','Digit3','Digit4'].indexOf(c)}
      if(l<0||s.fini)return;if(on){if(p.km[c])return;p.km[c]=1;frappe(s,l,p)}else{p.km[c]=0;lache(s,l)}},
    souris:function(s,t,x,y,R,p,id){if(t==='move')return;s.do=s.do||{};if(t==='up'){if(s.do[id]!=null){lache(s,s.do[id]);delete s.do[id]}return}var P=place(R),l=Math.max(0,Math.min(3,Math.floor((x-P.x)/P.lw)));if(x<P.x-60||x>P.x+P.w+60)return;s.do[id]=l;frappe(s,l,p)},
    regle:'<p>Les notes descendent sur quatre colonnes. Appuie sur la bonne touche quand la note arrive sur la ligne : c\'est toi qui joues la mélodie, et elle se tait quand tu rates.</p><p>Plus tu es précis, plus tu marques. Dix notes à la suite augmentent tes points, et chaque note ratée fait baisser ta vie.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Rythme. On joue de 2 à 8, avec le même air pour tous.</p>',
    salon:{titre:'Rythme entre potes',modes:{normal:['Classique','Le même air pour tous, le plus de points gagne',sv('<circle class="a" cx="14" cy="28" r="5"/><circle class="b" cx="26" cy="16" r="5"/><circle class="c" cx="38" cy="7" r="5"/><circle class="a" cx="50" cy="19" r="5"/>')],fan:['Notes fantômes','Les notes s\'effacent avant la ligne',sv('<circle class="a" cx="20" cy="7" r="5"/><circle class="e" fill="#8d857a" cx="44" cy="20" r="5"/>')],bombe:['Les bombes','Des bombes entre les notes',sv('<circle class="a" cx="16" cy="12" r="5"/><circle cx="36" cy="13" r="6" fill="currentColor"/><path d="M40 8l5-5" stroke="currentColor" stroke-width="3"/>')],inv:['À l\'envers','Les notes montent au lieu de descendre',M.SV+'<path d="M8 6h48" stroke="currentColor" stroke-width="3"/><circle class="a" cx="16" cy="6" r="5"/><circle class="b" cx="32" cy="18" r="5"/><circle class="c" cx="48" cy="27" r="5"/></svg>']},reg:{m:'normal',N:3,d:0}},
    salonR:function(R){var r={dur:42,nm:1};if(R.m!=='normal'&&REG[R.m])r[R.m]=1;return {regle:R.m==='normal'?'Marque plus de points que les autres':REG[R.m],r:r}}});
  PP.mjrythme.frappe=frappe;PP.mjrythme.lache=lache;PP.mjrythme.place=place;PP.mjrythme.prec=prec;
})();
