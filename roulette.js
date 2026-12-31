/* Pixel Pause — Roulette russe (refaite le 31/12/2026) : 120 niveaux, table libre, duel, mini-jeux, salon jusqu'à 6. Un pistolet de dessin animé qui tire des confettis : on ne perd que des jetons. Table et boutons : tables.js.
   À chaque manche, tout le monde met la mise dans le pot, puis le pistolet passe de main en main : tirer, tourner le barillet (une mise) ou passer (deux mises).
   Celui qui prend le coup paie une amende et les autres se partagent le pot.
   T : j = places {st, vif: encore dans la manche, out, clics, last}, pot, ante, base, m = manche, cur, p = coups déjà tirés, ch = où sont les coups chargés, sub = ce que fait le joueur
   R (règles) : cases (6 ou 8), bal (coups chargés), up (de combien monte la mise), am (amende, en mises), sec, aveu (risque caché), N manches, but, clics, elim, libre */
(function(){
  'use strict';
  var K=PP_TABLES,Q=PP_GRILLES,X=PP_TERRAIN,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,circ=U.circ,cl=U.cl,ev=K.ev,PM=12,TAU=Math.PI*2,A;
  var DIF=X.dif([{t:'Les robots tirent presque toujours',f:.1},{t:'Les robots se méfient quand le risque monte',f:.45},{t:'Les robots savent passer au bon moment',f:.8},{t:'Les robots calculent chaque coup',f:1}]);
  var WO=[{n:'La grange',c:'#1f6b47',s:'foret',t:'Tire, tourne le barillet ou passe ton tour',r:{adv:1}},
    {n:'La ruelle',c:'#9a5a12',s:'ville',t:'Nouveau : deux robots à la table',r:{adv:2}},
    {n:'Le port',c:'#1a6880',s:'mer',t:'Nouveau : un barillet de 8 cases',r:{adv:2,cases:8}},
    {n:'Le saloon',c:'#964825',s:'desert',t:'Nouveau : deux coups chargés dans le barillet',r:{adv:2,bal:2}},
    {n:'Le refuge',c:'#2f658f',s:'neige',t:'Nouveau : la mise monte beaucoup plus vite',r:{adv:2,up:1.6}},
    {n:'La nuit',c:'#332d66',s:'nuit',t:'Nouveau : 5 secondes pour décider',r:{adv:3,sec:5}},
    {n:'La fabrique',c:'#a63a6b',s:'bonbon',t:'Nouveau : le risque est caché, à toi de compter',r:{adv:2,aveu:1}},
    {n:'Le volcan',c:'#8c2817',s:'volcan',t:'Nouveau : l\'amende est deux fois plus lourde',r:{adv:3,am:4}},
    {n:'La fête',c:'#6a3699',s:'fete',t:'Nouveau : quatre robots à la table',r:{adv:4}},
    {n:'Le château',c:'#5b4930',s:'chateau',t:'Toutes les règles mélangées',r:null}],NB=WO.length*PM;
  var FIN=[{adv:3,cases:8,bal:2},{adv:2,aveu:1,sec:6},{adv:4,am:4},{adv:3,bal:2,up:1.5},{adv:4,cases:8,sec:5},{adv:3,aveu:1,am:4}],SUITE=['e0','b0','c0','b1','e1','d0','b2','c1','e2','b3','e3','d1'];
  function regle(r){return r.cases===8&&r.bal===2?'Un barillet de 8 cases, deux coups chargés':r.cases===8?'Un barillet de 8 cases, un seul coup chargé':r.bal===2?'Deux coups chargés dans le barillet':r.aveu?'Le risque est caché, compte les coups':r.am>2?'L\'amende vaut '+r.am+' mises':r.up>1.4?'La mise monte très vite':r.sec?r.sec+' secondes pour décider':'Tire, tourne le barillet ou passe ton tour'}
  function niveau(n){var w=Math.floor(n/PM),x=SUITE[n%PM],z=+x[1],M=WO[w],t=n/(NB-1),r=Object.assign({},M.r||FIN[z%6]),L={w:w,c:M.c,r:r,f:Math.min(1,.05+t*.9),nr:r.adv,st:500};
    if(x[0]==='b'){var vb=Math.round((600+t*120+z*30)/10)*10;r.but=vb;r.N=12;L.n='Le pactole';L.but='Passe de 500 à '+vb+' jetons en 12 manches';L.p=[4,7];L.e=['Atteins '+vb+' jetons','Réussis en 7 manches','Réussis en 4 manches']}
    else if(x[0]==='c'){r.clics=(r.bal===2?4:6)+Math.floor(t*3)+z;r.N=12;L.n='Le sang-froid';L.but='Tire '+r.clics+' fois sans prendre le coup';L.p=[Math.ceil(r.clics*.5),Math.ceil(r.clics*.8)];L.e=['Tire '+r.clics+' fois dans le vide','Réussis en '+L.p[1]+' manches','Réussis en '+L.p[0]+' manches']}
    else{r.elim=1;if(x[0]==='d'){L.boss=1;L.rob=Q.ROB[w];L.nr=z?Math.min(2,r.adv):1;L.f=Math.min(1,L.f+.15);L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob}else{L.nr=Math.min(3,r.adv);L.n='Le dernier assis'}L.but=L.nr>1?'Prends tous les jetons des robots':'Prends tous les jetons du robot';L.p=L.nr>2?[7,10]:L.nr>1?[6,9]:[5,8];L.e=['Gagne la table','Gagne en '+L.p[1]+' manches','Gagne en '+L.p[0]+' manches']}
    return L}

  /* ---------- règles ---------- */
  function neuf(R,j){R=Object.assign({cases:6,bal:1,up:1.35,am:2},R);var T=K.table({R:R,j:j.map(function(x){return Object.assign({clics:0},x)}),ph:'attente',t:.3,pot:0,ante:0,m:0,cur:-1,p:0,ch:[],sub:'',prem:Math.floor(Math.random()*j.length)});if(R.libre)T.ph='mise';else base(T);return T}
  function base(T){var s=0;T.j.forEach(function(j){s+=j.st});T.base=Math.max(5,Math.round(s/T.j.length/12/5)*5)}
  function charge(T){var l=[];for(var i=0;i<T.R.cases;i++)l.push(i);T.ch=U.mel(Math.random,l).slice(0,T.R.bal);T.p=0;T.tr=(T.tr||0)+1}
  function reste(T){return T.ch.filter(function(c){return c>=T.p}).length}
  function vifs(T){return T.j.filter(function(j){return j.vif})}
  function assis(T){return T.j.filter(function(j){return !j.out&&!j.parti&&j.st>0})}
  function apres(T,i){for(var k=1;k<=T.j.length;k++){var q=(i+k+T.j.length)%T.j.length;if(T.j[q].vif)return q}return i}
  function mise(m,T){var a=T.base*Math.pow(T.R.up,m-1);return a<50?Math.max(5,Math.round(a)):Math.round(a/5)*5}
  function manche(T){var R=T.R,l;T.j.forEach(function(j){if(j.st<=0)j.out=1;j.vif=0;j.last='';j.d=0});l=assis(T);if(verdict(T,l))return;T.m++;T.ante=mise(T.m,T);T.part=T.amende=0;l.forEach(function(j){var a=Math.min(T.ante,j.st);j.st-=a;T.pot+=a;j.vif=1;j.d=-a});charge(T);T.prem=T.cur=apres(T,T.prem);T.ph='intro';T.t=1.3;ev(T,'manche')}
  function tour(T){var j=T.j[T.cur];T.ph='tour';T.t=j.bot!=null?.6+Math.random()*.7:j.parti?.1:T.R.sec||(T.salon?25:1e9);T.v++}
  function permis(T,i,a){var j=T.j[i];return T.ph==='tour'&&T.cur===i&&(a==='t'||a==='b'&&j.st>=T.ante||a==='p'&&j.st>=T.ante*2)}
  function agir(T,i,a,x){var j=T.j[i],c;if(!j)return;
    if(T.ph==='mise'){if(a==='m'){j.mise=Math.max(0,Math.min(j.st,Math.round(+x||0)));T.v++}else if(a==='ref'&&j.st<20){j.st=1000;T.v++}else if(a==='go'&&j.mise>=20){j.hors=j.st-j.mise;j.st=j.mise;T.j.forEach(function(q){if(q.bot!=null){q.st=Math.max(20,Math.round(j.mise*(.8+Math.random()*.5)/10)*10)}q.out=0;q.clics=0});base(T);T.m=0;T.pot=0;T.ph='attente';T.t=.2;ev(T,'pret',i)}return}
    if(!permis(T,i,a))return;if(a==='t'){T.ph='tire';T.t=1.15;ev(T,'tire',i);return}
    c=a==='b'?T.ante:T.ante*2;j.st-=c;T.pot+=c;j.d=-c;if(a==='b'){charge(T);j.last='Tourne le barillet';T.ph='barillet';T.t=1.1;ev(T,'barillet',i)}else{j.last='Passe';T.ph='suite';T.t=.9;ev(T,'passe',i)}}
  function coup(T){var j=T.j[T.cur],R=T.R;if(T.ch.indexOf(T.p)>=0){var f=Math.min(j.st,T.ante*R.am);j.st-=f;T.pot+=f;j.vif=0;j.d=-f;j.last='Touché';T.amende=f;var l=vifs(T),q=Math.floor(T.pot/l.length),r=T.pot-q*l.length;l.forEach(function(k,i){k.d=q+(i<r?1:0);k.st+=k.d});T.part=q;T.pot=0;if(j.st<=0)j.out=1;T.ph='bilan';T.t=2.6;ev(T,'pan',T.cur,f)}
    else{T.p++;j.clics++;j.last='Clic';j.d=0;T.ph='suite';T.t=.75;ev(T,'clic',T.cur);if(R.clics&&T.cur===0&&j.clics>=R.clics)T.gagne=1}}
  function verdict(T,l){var R=T.R,a=T.j[0],f=null;
    if(R.libre){if(l.length<2||a.st<1){a.st+=a.hors||0;a.hors=0;a.gagne=l.length===1&&l[0]===a;T.ph='mise';T.fini=T.m;a.mise=Math.min(a.st,a.mise||0);T.pot=0;ev(T,'fini',a.gagne?0:-1);return true}return false}
    if(T.salon){if(l.length<2||R.N<90&&T.m>=R.N)f={ok:1}}
    else if(R.duo){if(l.length<2||T.j[0].st<1&&T.j[1].st<1)f={ok:1}}
    else if(a.st<1)f={why:'sec'};else if(R.but&&a.st>=R.but)f={ok:1};else if(R.clics&&(a.clics>=R.clics))f={ok:1};else if(l.length<2)f={ok:R.but||R.clics?0:1,why:'seul'};else if(R.N&&T.m>=R.N)f={why:'N'};
    if(!f)return false;f.m=T.m;T.fin=f;T.v++;return true}
  /* le robot compare ce que chaque choix lui coûte en moyenne */
  function robot(T,i){var j=T.j[i],f=j.bot,n=T.R.cases,L=Math.min(j.st,T.ante*T.R.am)+T.pot/vifs(T).length,br=(1-f)*1.1,b=function(){return 1+(Math.random()-.5)*br},tr=reste(T)/(n-T.p)*L*b(),ba=T.ante+T.R.bal/n*L*b(),pa=T.ante*2;if(T.R.aveu&&f<1)tr*=.7+Math.random()*.6;if(f<.3&&T.p<n-1-T.R.bal)return 't';if(permis(T,i,'p')&&pa<tr&&pa<ba)return 'p';if(permis(T,i,'b')&&ba<tr)return 'b';return 't'}
  function avance(T,dt){if(T.fin)return;if(T.ph==='mise'){if(T.film){T.j[0].mise=Math.min(300,T.j[0].st);agir(T,0,'go')}return}T.t-=dt;if(T.t>0)return;var i=T.cur,j=T.j[i];
    if(T.ph==='attente'||T.ph==='bilan')manche(T);else if(T.ph==='intro')tour(T);
    else if(T.ph==='tour'){if(j.bot==null)ev(T,'tard',i);agir(T,i,j.bot!=null?robot(T,i):'t')}
    else if(T.ph==='barillet'){T.ph='tire';T.t=1.15;ev(T,'tire',i)}else if(T.ph==='tire')coup(T);
    else if(T.ph==='suite'){if(T.gagne){T.j.forEach(function(q){q.vif=0});verdict(T,assis(T));return}T.cur=apres(T,i);tour(T)}}
  function vue(T){var o=K.copie(T);o.re=reste(T);delete o.ch;return o}

  /* ---------- dessin ---------- */
  function pistolet(g,x,y,a,s,rec,tour,tr,n){g.save();g.translate(x+(tr?(Math.random()-.5)*tr:0),y+(tr?(Math.random()-.5)*tr:0));g.rotate(a);if(Math.cos(a)<0)g.scale(1,-1);g.scale(s,s);g.translate(-rec*18,0);g.rotate(-rec*.18);g.lineJoin='round';
    function f(c,d){g.fillStyle=c;d();g.fill();g.strokeStyle='#141210';g.lineWidth=6;g.stroke()}
    f('#8a4f0c',function(){g.beginPath();g.moveTo(-34,0);g.lineTo(-66,2);g.quadraticCurveTo(-92,34,-84,66);g.quadraticCurveTo(-68,76,-52,68);g.quadraticCurveTo(-50,36,-22,20);g.closePath()});
    f('#4a443c',function(){g.beginPath();g.moveTo(-58,-20);g.lineTo(-78,-36);g.lineTo(-64,-42);g.lineTo(-42,-24);g.closePath()});
    g.strokeStyle='#141210';g.lineWidth=7;g.beginPath();g.moveTo(-34,14);g.quadraticCurveTo(-28,44,0,30);g.lineTo(4,12);g.stroke();
    f('#d3301b',function(){U.rr(g,-64,-24,112,38,10)});f('#e8731a',function(){U.rr(g,42,-23,92,24,6)});f('#f3c623',function(){U.rr(g,126,-28,22,34,7)});
    f('#d8d0c1',function(){U.rr(g,-20,-31,58,50,12)});g.save();U.rr(g,-20,-31,58,50,12);g.clip();g.fillStyle='rgba(20,18,16,.55)';for(var k=-1;k<4;k++){U.rr(g,-16+k*19+(tour%1)*19,-24,10,36,5);g.fill()}g.restore();
    g.fillStyle='rgba(255,255,255,.35)';U.rr(g,50,-18,66,5,2);g.fill();g.restore()}
  /* le barillet vu de face : les cases déjà tirées sont vides */
  function barillet(p,g,x,y,r,T){var n=T.R.cases,i,a0=p.tourn||0;circ(g,x,y+r*.08,r,'rgba(0,0,0,.3)');circ(g,x,y,r,'#141210');circ(g,x,y,r*.92,'#d8d0c1');circ(g,x,y,r*.16,'#141210');for(i=0;i<n;i++){var a=-Math.PI/2+(i-(T.R.aveu?0:T.p))*TAU/n+a0,z=r*(n>6?.21:.25),tire=!T.R.aveu&&i<T.p,cu=!T.R.aveu&&i===T.p&&T.ph!=='bilan';circ(g,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,z+(cu?5:0),cu?CO.Y:'#141210');circ(g,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,z,tire?'#8b8376':'#3a342c');if(!tire)big(g,'?',x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6+1,z*1.3,'#fff');else{g.strokeStyle='#d8d0c1';g.lineWidth=3;g.beginPath();g.moveTo(x+Math.cos(a)*r*.6-z*.4,y+Math.sin(a)*r*.6-z*.4);g.lineTo(x+Math.cos(a)*r*.6+z*.4,y+Math.sin(a)*r*.6+z*.4);g.stroke()}}}
  function risque(T){var r=T.re!=null?T.re:reste(T);return T.R.aveu?'Risque caché':'Risque '+r+' sur '+(T.R.cases-T.p)}
  function peint(p,g,W,H,nu){var T=p.T,R=T.R,v=H>W,n=T.j.length,mo=p.loc.length>1?(p.loc.indexOf(T.cur)>=0?T.cur:p.loc[0]):p.loc.length?p.loc[0]:nu?0:-1,i,cx=W/2,cy=v?330:nu?262:228,rx=v?190:nu?250:318,ry=v?180:nu?150:124,dt=p.dd;K.tapis(g,W,H,p.c,p.h);K.ovale(g,cx,cy,rx,ry,Q.nuance(p.c,.1));
    var P=K.autour(n,mo<0?0:mo,cx,cy,v?206:rx+(nu?44:52),v?212:ry+(nu?42:22)),jeu=T.ph!=='mise'&&T.ph!=='attente'&&T.cur>=0,ang=jeu&&T.ph!=='bilan'&&P[T.cur]?P[T.cur][2]:p.ang==null?-.4:p.ang;
    if(p.ang==null)p.ang=ang;var d=ang-p.ang;d=Math.atan2(Math.sin(d),Math.cos(d));p.ang+=d*Math.min(1,dt*7);if(T.ph==='barillet')p.tourn=(p.tourn||0)+dt*16;else p.tourn=(p.tourn||0)*Math.max(0,1-dt*8);
    var rc=p.pan!=null?cl(1-(p.h-p.pan)/.3):0,ps=v?.95:nu?1.05:.86;pistolet(g,cx,cy-(v?40:nu?16:18),p.ang,ps,rc,T.ph==='barillet'?p.h*4:T.p*.5,T.ph==='tire'?2+(1.15-T.t)*4:0);
    /* le coup : des confettis */
    if(p.pan!=null&&p.h-p.pan<1.6){if(!p.conf){p.conf=[];var bx=cx+Math.cos(p.ang)*150*ps,by=cy-20+Math.sin(p.ang)*150*ps;for(i=0;i<46;i++){var a=p.ang+(Math.random()-.5)*1.5,s=160+Math.random()*420;p.conf.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,c:[CO.R,CO.Y,CO.B,CO.G,'#fff'][i%5],r:Math.random()*6})}}p.conf.forEach(function(q){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=520*dt;q.vx*=1-dt*1.5;q.r+=dt*8;g.save();g.translate(q.x,q.y);g.rotate(q.r);g.globalAlpha=cl((1.6-(p.h-p.pan))*2);g.fillStyle=q.c;g.fillRect(-6,-3.500,12,7);g.restore()});g.globalAlpha=1}else p.conf=null;
    /* les places */
    T.j.forEach(function(a,i){if(i===mo&&!nu&&!v&&p.loc.length<2)return;var x=Math.max(v?72:nu?160:86,Math.min(W-(v?72:nu?160:86),P[i][0])),y=P[i][1],on=jeu&&T.cur===i&&T.ph!=='bilan',tou=T.ph==='bilan'&&a.last==='Touché',ga=T.ph==='bilan'&&a.vif,w=v?134:nu?132:152,h=46;y=Math.max(nu?40:v?120:98,y)-h/2;if(i===mo&&!nu)y=v?556:H-150;g.globalAlpha=a.out&&!tou||a.parti?.45:1;box(g,x-w/2,y+4,w,h,11,'rgba(0,0,0,.3)');box(g,x-w/2,y,w,h,11,on?CO.Y:tou?CO.R:ga?'#1f9d5a':'#141210');lab(g,a.n,x-w/2+10,y+h/2+1,16,on?CO.K:'#fff','left',w*.52);big(g,T.ph==='mise'&&a.bot!=null?'':a.out&&a.st<1?'Ruiné':K.court(a.st),x+w/2-10,y+h/2,a.out&&a.st<1?16:21,on?CO.K:tou||ga?'#fff':CO.Y,w*.42,'right');
      var s=T.ph==='bilan'&&a.d?(a.d>0?'+':'−')+Math.abs(a.d):a.parti?'Parti':a.out?'':T.ph==='intro'&&a.d?'−'+Math.abs(a.d):a.last;if(s&&T.ph!=='mise')lab(g,s,x,y+(y>cy&&!v?-13:h+14),17,ga?CO.Y:'#fff','center',w+20);g.globalAlpha=1});
    if(nu){if(T.pot)K.pile(g,cx-24,cy+86,T.pot,17);return}
    /* barillet, risque et pot */
    if(jeu){if(v)barillet(p,g,cx-42,cy+84,42,T);else barillet(p,g,cx-150,cy+68,42,T);if(T.pot)K.pile(g,v?cx+32:cx+118,v?cy+90:cy+74,T.pot,v?15:16);lab(g,risque(T),v?cx:cx-150,v?cy+145:cy+124,v?17:16,'#fff','center',160)}
    var a0=T.j[p.loc[0]==null?0:p.loc[0]],cen=T.m&&T.ph!=='mise'?['Manche '+T.m+(R.N&&R.N<90?' / '+R.N:'')]:null,dr;
    if(R.but)dr=v?K.court(a0.st)+' / '+K.court(R.but):{e:T.m<=p.L.p[0]?3:T.m<=p.L.p[1]?2:1,t:Q.fr(a0.st)+' / '+Q.fr(R.but)+' jetons'};else if(R.clics)dr=v?a0.clics+' / '+R.clics+' tirs':{e:T.m<=p.L.p[0]?3:T.m<=p.L.p[1]?2:1,t:a0.clics+' / '+R.clics+' tirs'};else dr=T.ph==='mise'?Q.fr(a0.st)+' '+K.BANK.nom():T.ante?'Mise '+T.ante:'';K.haut(p,g,W,cen,dr);
    if((R.sec||T.salon)&&T.ph==='tour'&&p.loc.indexOf(T.cur)>=0){var tk=cl(T.t/(R.sec||25));g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,56,W,8);g.fillStyle=tk<.35?CO.R:CO.Y;g.fillRect(0,56,W*tk,8)}
    K.mots(p,g,W,H,cx,v?250:210);if(p.ph!=='jeu'||T.fin)return;
    var yb=v?632:H-86,bh=v?74:66,ici=T.ph==='mise'?0:p.loc.indexOf(T.cur)>=0?T.cur:-1;function go(a,x){return function(){PP.rr.joue(p,ici,a,x)}}
    if(!v&&mo>=0&&p.loc.length<2&&T.ph!=='mise'){var m=T.j[mo],on=T.ph==='tour'&&T.cur===mo,g1=T.ph==='bilan'&&m.vif,to=T.ph==='bilan'&&m.last==='Touché';box(g,cx-105,H-146,210,46,11,on?CO.Y:to?CO.R:g1?'#1f9d5a':'#141210');lab(g,m.n,cx-93,H-122,18,on?CO.K:'#fff','left',90);big(g,Q.fr(m.st),cx+93,H-123,25,on?CO.K:to||g1?'#fff':CO.Y,110,'right');if(T.ph==='bilan'&&m.d)big(g,(m.d>0?'+':'−')+Math.abs(m.d),cx+150,H-123,28,m.d>0?CO.Y:'#fff')}
    if(T.ph==='mise'){var j0=T.j[0],b0=v?660:H-150;if(j0.st<20){K.bouton(p,g,cx-160,b0+30,320,64,'1000 jetons gratuits',function(){PP.text('cs-cur','');PP.rr.joue(p,0,'ref')},{k:['Space'],c:'#7a3fb0'});return}
      var my=v?cy+92:cy+76;if(T.fini)big(g,j0.gagne?'Tu rafles la table !':'Tu as tout perdu',cx,v?150:98,30,j0.gagne?CO.Y:'#fff');box(g,cx-110,my-24,220,48,11,'rgba(20,18,16,.75)');lab(g,'Ta mise',cx-96,my+1,18,'#fff','left');big(g,Q.fr(j0.mise||0),cx+96,my,26,CO.Y,110,'right');function met(x){PP.rr.joue(p,0,'m',x)}
      if(v){K.mise(p,g,14,b0,W-28,[20,100,500,1000],j0.mise||0,j0.st,20,met,36);K.monnaie(p,g,cx-100,b0+54,200,40);K.bouton(p,g,14,b0+112,160,70,'Effacer',function(){met(0)},{c:'#3a342c',off:!j0.mise});K.bouton(p,g,186,b0+112,W-200,70,'Commencer',go('go'),{k:['Space'],c:'#c42a12',off:!(j0.mise>=20),z:27})}
      else{K.monnaie(p,g,24,b0+4,190,38);K.mise(p,g,24,b0+98,380,[20,100,500,1000],j0.mise||0,j0.st,20,met);K.bouton(p,g,430,b0+66,150,62,'Effacer',function(){met(0)},{c:'#3a342c',off:!j0.mise});K.bouton(p,g,W-344,b0+66,320,62,'Commencer',go('go'),{k:['Space'],c:'#c42a12',off:!(j0.mise>=20),z:25})}return}
    if(T.ph==='tour'&&ici>=0){var B=[['Tirer','t','Space','#c42a12',risque(T)],['Tourner le barillet','b','KeyB','#7a3fb0','−'+T.ante+' jetons'],['Passer','p','KeyP','#3a342c','−'+T.ante*2+' jetons']];B.forEach(function(b,k){var w=v?W-28:k?270:300,x=v?14:cx-434+(k?314+(k-1)*284:0),y=v?yb+k*86:yb;K.bouton(p,g,x,y,w,bh,b[0],go(b[1]),{k:[b[2]],c:b[3],sub:b[4],off:!permis(T,ici,b[1]),z:v?26:23})});return}
    var c=T.j[T.cur],s=T.ph==='bilan'?c.n+(p.loc.indexOf(T.cur)>=0&&p.loc.length<2?' prends le coup et paies ':' prend le coup et paie ')+T.amende+' jetons':T.ph==='tour'?c.n+' réfléchit':'';if(s)lab(g,s,cx,v?yb+30:yb+32,21,'#fff','center',W-30)}
  function effet(p,e){var k=e.k,m=p.loc.indexOf(e.i)>=0;if(k==='pan'){p.pan=p.h;p.conf=null}if(!p.live)return;
    if(k==='pan'){p.C.shake(m?10:5);Q.son(900,60,.35,.2,'sawtooth');[700,1100,1500].forEach(function(f,i){Q.son(f,f*.8,.09,.07,'square',.05+i*.05)});K.dit(p,'PAN !',CO.Y,70)}else if(k==='clic'){Q.son(1700,700,.04,.16,'square');K.dit(p,'Clic','#fff',44);p.mots[0].t=.65}
    else if(k==='tire'){for(var i=0;i<3;i++)Q.son(90,60,.12,.2,'sine',i*.36)}else if(k==='barillet'){for(var q=0;q<9;q++)Q.son(1200,800,.02,.06,'square',q*.1)}else if(k==='passe')Q.son(400,260,.09,.13,'triangle');else if(k==='manche')Q.son(420,700,.12,.12,'triangle');else if(k==='tard'&&m)K.dit(p,'Trop tard !');else if(k==='fini'){if(m)[523,659,784,1046].forEach(function(f,i){Q.son(f,f,.15,.12,'triangle',i*.07)});else Q.son(300,140,.4,.14,'triangle')}}

  /* ---------- les parties ---------- */
  function robots(n,d,st){var l=[];for(var i=0;i<n;i++)l.push(K.place('b'+i,Q.ROB[(d*2+i*3)%10],st,{bot:DIF[d].f}));return l}
  var MI={deux:['Deux coups chargés',{bal:2},'#964825'],huit:['Barillet de 8',{cases:8},'#1a6880'],aveu:['À l\'aveugle',{aveu:1},'#a63a6b'],eclair:['Éclair',{sec:3,up:1.7},'#332d66']};
  function fait(q,x,live){var d=A?A.diff():0,B=K.BANK;function mk(o,R,j){var p=K.partie(Object.assign(o,{T:neuf(R,j)}));p.T.film=!live;return p}
    if(q==='niveau'){var j=[K.place('moi','Toi',x.st)];for(var i=0;i<x.nr;i++)j.push(K.place('b'+i,x.boss&&!i?x.rob:Q.ROB[(x.w+3*i+(x.boss?1:0))%10],x.st,{bot:x.f}));return mk({regle:x.but},x.r,j)}
    if(q==='menu'){fait.i=((fait.i||0)+1)%9;return mk({c:WO[fait.i].c},{elim:1},[K.place('a','Toi',800,{bot:.7})].concat(robots(3,1,800)))}
    if(q==='mini'){var m=MI[x];return mk({c:m[2],titre:m[0],regle:regle(m[1])+'. Prends tous les jetons des robots'},Object.assign({elim:1},m[1]),[K.place('moi','Toi',500)].concat(robots(2,d,500)))}
    if(x==='libre'){if(live)B.plein(20);return mk({titre:'Table libre',c:'#1f6b47',regle:'Choisis ta mise, puis bats 3 robots. Réserve : '+Q.fr(B.get())+' '+B.nom(),reserve:true},{libre:1},[K.place('moi','Toi',B.get(),{mise:Math.min(100,B.get())})].concat(robots(3,d,100)))}
    if(x==='duel')return mk({titre:Q.BOT[d],c:['#1f6b47','#1f4f82','#8a4f0c','#8c2817'][d],regle:'Prends-lui tous ses jetons'},{elim:1},[K.place('moi','Toi',500),K.place('b0',Q.BOT[d],500,{bot:DIF[d].f})]);
    if(x==='table')return mk({titre:'La grande table',c:'#6a3699',regle:'5 robots, un seul gagnant'},{elim:1},[K.place('moi','Toi',500)].concat(robots(5,d,500)));
    return mk({titre:'2 joueurs',c:'#1a6880',loc:[0,1],regle:'Chacun son tour, le dernier avec des jetons gagne'},{duo:1},[K.place('j1','Joueur 1',500),K.place('j2','Joueur 2',500)])}
  function vic(C,k){return X.vic(C,k,DIF[A?A.diff():0])}
  function bilanP(C,p,q,k){var T=p.T,d=A.diff(),ok=!!T.fin.ok;if(k==='duo'){var a=T.j[0],b=T.j[1];return {t:(a.st>b.st?a.n:b.n)+' gagne !',h:Q.stats([[T.m,'manches'],[Q.fr(Math.max(a.st,b.st)),'jetons']]),b:'Revanche',ok:true}}
    var v=X.victoire(C,k,DIF[d],d,ok,'Roulette russe');return {t:ok?(k==='duel'?'Tu bats '+Q.BOT[d]+' !':'Tu rafles la table !'):'Tu n\'as plus de jetons',h:Q.stats([[T.m,'manches'],[T.j[0].clics,'tirs dans le vide'],v]),b:'Revanche',ok:ok,v:ok}}
  var BA=function(n,l){var s='<circle class="a" cx="32" cy="17" r="15"/>';for(var i=0;i<n;i++){var a=-Math.PI/2+i*TAU/n;s+='<circle class="'+(l.indexOf(i)>=0?'c':'d')+'" cx="'+(32+Math.cos(a)*9.5).toFixed(1)+'" cy="'+(17+Math.sin(a)*9.5).toFixed(1)+'" r="'+(n>6?2.600:3.200)+'"/>'}return '<svg viewBox="0 0 64 34" aria-hidden="true">'+s+'</svg>'};
  A=K.jeu({id:'rr',nom:'Roulette russe',px:'rr',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,max:6,avanceF:40,plafond:1000,
    cartes:[{k:'libre',n:'Table libre',d:'Choisis ta mise, contre 3 robots',ico:K.ICO.jeton},{k:'duel',n:'Tête-à-tête',d:'Un seul robot, prends-lui tout',ico:Q.ICO.bot},{k:'table',n:'La grande table',d:'5 robots, un seul gagnant',ico:K.ICO.robs(3)},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:Q.ICO.duo}],
    recs:function(C){return {libre:'Réserve : '+Q.fr(K.BANK.get()),duel:vic(C,'duel')||'Face à '+Q.BOT[A?A.diff():0],table:vic(C,'table')}},
    titre:'Mini-jeux',minis:[{k:'deux',n:'Deux coups chargés',d:'Deux fois plus de risque à chaque tir'},{k:'huit',n:'Barillet de 8',d:'Plus de cases, des manches plus longues'},{k:'aveu',n:'À l\'aveugle',d:'Le risque est caché, compte les coups'},{k:'eclair',n:'Éclair',d:'3 secondes par tour, la mise s\'envole'}],
    rec:function(C,k){return vic(C,k)||'Pas encore gagné'},
    regle:'<p>Un pistolet à confettis passe de main en main, avec un seul coup chargé sur 6. À chaque manche, tout le monde met la mise dans le pot. À ton tour, tu tires, tu fais tourner le barillet (une mise) ou tu passes (deux mises).</p><p>Celui qui prend le coup paie une amende de deux mises, et les autres se partagent le pot. Plus on tire dans le vide, plus le risque monte. Le dernier qui a encore des jetons gagne.</p><p class="av-k">Jetons virtuels, pas d\'argent réel. À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Roulette russe. On joue de 2 à 6.</p>',
    fait:fait,avance:avance,agir:agir,vue:vue,peint:peint,effet:effet,bilan:bilanP,
    annonce:function(p){var f=p.T.fin,R=p.T.R;return p.loc.length>1?['Terminé','']:[f.ok?(R.but||R.clics?'Réussi !':'Tu rafles la table !'):'Perdu',f.ok?'':f.why==='N'?'C\'était la dernière manche':f.why==='seul'?'Il n\'y a plus de robot à la table':'Plus de jetons']},
    etoiles:function(p){return p.T.fin.m<=p.L.p[0]?3:p.T.fin.m<=p.L.p[1]?2:1},
    stats:function(p){var a=p.T.j[0];return [[Q.fr(a.st),'jetons'],[p.T.fin.m,'manches'],[a.clics,'tirs dans le vide']]},
    rate:function(p){var T=p.T,R=T.R;return T.fin.why==='sec'?'Fais tourner le barillet quand le risque dépasse 1 sur 3':R.clics?'Il te manquait '+(R.clics-T.j[0].clics)+' tirs dans le vide':'Il te manquait '+Q.fr((R.but||0)-T.j[0].st)+' jetons'},
    touches:function(){return '<kbd>Espace</kbd> tirer · <kbd>B</kbd> tourner le barillet · <kbd>P</kbd> passer'},
    table:function(R,j){var T=neuf(Object.assign({N:R.N},R.m==='normal'?{}:MI[R.m][1]),j);T.salon=1;return T},
    part:function(T,i){var j=T.j[i];if(j.out)return;T.pot+=j.st;j.st=0;j.out=1;j.vif=0;var l=vifs(T);if(l.length<2&&/tour|tire|barillet|suite|intro/.test(T.ph)){l.forEach(function(k){k.st+=T.pot;T.pot=0});T.ph='attente';T.t=.6;return}if(T.cur===i&&/tour|tire|barillet/.test(T.ph)){T.cur=apres(T,i);tour(T)}},
    salon:{titre:'Roulette russe entre potes',modes:{normal:['Classique','Un seul coup chargé sur 6',BA(6,[0])],deux:['Deux coups chargés','Deux fois plus de risque',BA(6,[0,3])],huit:['Barillet de 8','Un coup chargé sur 8',BA(8,[0])],aveu:['À l\'aveugle','Le risque est caché, compte les coups',BA(6,[])]},
      opts:[{k:'N',l:'Manches',v:[[8,'8'],[12,'12'],[99,'Jusqu\'au dernier']]},{k:'jet',l:'Jetons',v:[['egal','1000 chacun'],['res','Ta réserve (1000 au plus)']]}],reg:{m:'normal',N:12,jet:'egal'}}});
  Object.assign(PP.rr,{neuf:neuf,avance:avance,agir:agir,robot:robot,permis:permis,reste:reste});
})();
