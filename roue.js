/* Pixel Pause — La Roue (refaite le 31/12/2026) : 120 niveaux, table libre, robots, mini-jeux, salon jusqu'à 8. Table, jetons et boutons : tables.js.
   T : j = places {st, b: {case: mise}, der: dernières mises, pret, g: gain du tour, col: cases déjà gagnées}, seg = les cases de la roue, r0 → rf = d'où à où elle tourne en D secondes (t = ce qu'il reste)
   R (règles) : fl (2 flèches), dbl (cases « tout doubler »), trou (cases vides), dore (cases dorées), petit (24 cases), max (cases par joueur), min, sec, N tours, but, col (collection), duel, frein (on arrête la roue soi-même) */
(function(){
  'use strict';
  var K=PP_TABLES,Q=PP_GRILLES,X=PP_TERRAIN,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,circ=U.circ,cl=U.cl,ev=K.ev,PM=12,TAU=Math.PI*2,HAUT=-Math.PI/2,A;
  var KI=[{k:'1',m:1,n:24,c:'#f1ece2',t:'#1b1815'},{k:'2',m:2,n:15,c:'#2f7fe0',t:'#fff'},{k:'5',m:5,n:7,c:'#1f9d5a',t:'#fff'},{k:'10',m:10,n:4,c:'#7a3fb0',t:'#fff'},{k:'20',m:20,n:2,c:'#f3c623',t:'#1b1815'},{k:'★',m:0,n:1,c:'#d3301b',t:'#fff'},{k:'PP',m:40,n:1,c:'#141210',t:'#f3c623'},{k:'x2',m:0,n:4,c:'#e8731a',t:'#fff'},{k:'—',m:0,n:5,c:'#4a443c',t:'#fff'}];
  var OR=[20,30,40,60,100],PET=[10,7,4,2,1,0,0,0,0];
  var DIF=X.dif([{t:'Des robots prudents, et la case où la roue va s\'arrêter est montrée dans « Arrête la roue »',R:{},f:.2,w:1.7,aide:1},{t:'Les règles normales',R:{},f:.5,w:2.1},{t:'10 secondes pour miser',R:{sec:10},f:.75,w:2.7},{t:'6 secondes pour miser, 50 jetons au moins',R:{sec:6,min:50},f:1,w:3.4}]);
  var WO=[{n:'La foire',c:'#1f6b47',s:'foret',t:'Mise sur la case où la roue va s\'arrêter',r:{}},
    {n:'La ville',c:'#9a5a12',s:'ville',t:'Nouveau : deux flèches, deux chances à chaque tour',r:{fl:2}},
    {n:'Le bateau',c:'#1a6880',s:'mer',t:'Nouveau : des cases qui relancent la roue et doublent les gains',r:{dbl:1}},
    {n:'Le désert',c:'#964825',s:'desert',t:'Nouveau : des cases vides, où tout le monde perd',r:{trou:1}},
    {n:'Le glacier',c:'#2f658f',s:'neige',t:'Nouveau : deux cases au plus à chaque tour',r:{max:2}},
    {n:'La nuit',c:'#332d66',s:'nuit',t:'Nouveau : 8 secondes pour miser',r:{sec:8}},
    {n:'La fabrique',c:'#a63a6b',s:'bonbon',t:'Nouveau : une petite roue de 24 cases',r:{petit:1}},
    {n:'Le volcan',c:'#8c2817',s:'volcan',t:'Nouveau : 100 jetons au moins à chaque tour',r:{min:100}},
    {n:'La fête',c:'#6a3699',s:'fete',t:'Nouveau : des cases dorées, qui paient trois fois plus',r:{dore:1}},
    {n:'Le château',c:'#5b4930',s:'chateau',t:'Toutes les règles mélangées',r:null}],NB=WO.length*PM;
  var FIN=[{fl:2,trou:1},{dore:1,max:2},{dbl:1,sec:7},{petit:1,trou:1},{dore:1,dbl:1},{fl:2,min:50}],SUITE=['b0','f0','b1','c0','b2','d0','b3','f1','b4','c1','b5','d1'];
  function regle(r){return r.dore&&r.max?'Deux cases au plus, et les cases dorées paient triple':r.fl?'Deux flèches : chaque flèche peut te faire gagner':r.dbl?'Les cases ×2 relancent la roue et doublent les gains':r.dore?'Les cases dorées paient trois fois plus':r.trou?'Attention aux cases vides : tout le monde perd':r.petit?'Une petite roue de 24 cases':r.max?r.max+' cases au plus à chaque tour':r.min?r.min+' jetons au moins à chaque tour':r.sec?r.sec+' secondes pour miser':'Mise sur la case où la roue va s\'arrêter'}
  function niveau(n){var w=Math.floor(n/PM),x=SUITE[n%PM],z=+x[1],M=WO[w],t=n/(NB-1),r=Object.assign({},M.r||FIN[z%6]),L={w:w,c:M.c,r:r,f:.2+t*.8,st:500};
    if(x[0]==='b'){var vb=Math.round((760+t*300+z*20+(r.fl||r.dore?160:0))/20)*20;r.N=12;r.but=vb;L.n='Le magot';L.but='Passe de 500 à '+vb+' jetons en 12 tours';L.e=['Atteins '+vb+' jetons','Réussis en 8 tours','Réussis en 4 tours'];L.p=[4,8]}
    else if(x[0]==='c'){r.col=r.petit||w<2?3:t<.6?3:4;r.N=r.col===4?20:16-Math.floor(t*5);r.max=2;delete r.min;r.fixe=10;L.st=5000;L.n='La collection';L.but='Gagne sur '+r.col+' cases différentes en '+r.N+' tours';L.p=[Math.round(r.N*.4),Math.round(r.N*.7)];L.e=['Finis la collection','Réussis en '+L.p[1]+' tours','Réussis en '+L.p[0]+' tours']}
    else if(x[0]==='f'){L.r=r={frein:1,petit:1,q:4+Math.floor(t*4),w:1.6+t*1.8+z*.15,aide:n<14?1:0,cib:t<.25?1:t<.6?2:3,trou:M.r&&M.r.trou};L.n='Arrête la roue';L.but='Arrête la roue '+r.q+' fois sur la bonne case';L.e=['Réussis avec une vie','Une erreur au plus','Aucune erreur']}
    else{L.boss=1;L.rob=Q.ROB[w];r.N=z?10:8;r.duel=1;L.nr=z&&w>3?2:1;L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Le plus de jetons après '+r.N+' tours';L.e=['Finis premier','Finis avec 200 jetons d\'avance','Finis avec 500 jetons d\'avance']}
    return L}

  /* ---------- la roue : les cases sont réparties régulièrement ---------- */
  function nombre(R){return KI.map(function(k,i){if(i>6&&!(i===7&&R.dbl||i===8&&R.trou))return 0;if(R.petit&&i<7)return PET[i];return R.petit?2:k.n})}
  function roue(R){var pos=[];nombre(R).forEach(function(n,i){for(var j=0;j<n;j++)pos.push({p:(j+.5)/n+i*.013,k:i})});pos.sort(function(a,b){return a.p-b.p});return pos.map(function(o){return o.k})}
  function neuf(R,j){R=Object.assign({min:10},R);var T=K.table({R:R,j:j.map(function(x){return Object.assign({b:{},g:0,vus:[],nb:0},x)}),seg:roue(R),ph:'mise',tour:1,r0:Math.random()*6,rf:0,D:0,t:0,mul:1,or:[]});T.rf=T.r0;dorees(T);if(R.frein){T.vies=3;T.score=0;T.ph='pret';T.t=.6}return T}
  function dorees(T){T.or=[];if(T.R.dore)while(T.or.length<9){var i=Math.floor(Math.random()*T.seg.length);if(T.or.indexOf(i)<0)T.or.push(i)}}
  function rot(T){if(T.ph!=='tourne')return T.rf;var u=cl(1-T.t/T.D);return T.rf-(T.rf-T.r0)*Math.pow(1-u,3)}
  function sous(T,r,fl){var n=T.seg.length,a=((HAUT+(fl||0)*Math.PI/2-r)%TAU+TAU*2)%TAU;return Math.floor(a/TAU*n)%n}
  function total(j){var t=0;for(var k in j.b)t+=j.b[k];return t}
  function minimum(T,j){return Math.min(T.R.min,j.st)}
  function lancer(T,re){var n=T.seg.length;T.r0=T.rf%TAU;T.rf=T.r0+TAU*(3+Math.floor(Math.random()*2))+Math.random()*TAU;var f=((T.rf*n/TAU)%1+1)%1;if(f<.08||f>.92)T.rf+=TAU/n*.2;T.D=re?3.4:4.6;T.t=T.D;T.ph='tourne';if(!re)T.j.forEach(function(j){j.g=0;if(j.pret){var t=total(j);j.st-=t;j.mis=t;j.der=Object.assign({},j.b)}else j.mis=0});ev(T,'lance')}
  function agir(T,i,a,x){var j=T.j[i],k,v;if(!j)return;
    if(a==='stop'){if(T.ph==='libre'){T.ph='frein';T.v0=T.R.w;T.t=T.D=1.1;ev(T,'frein',i)}return}
    if(T.ph!=='mise'||j.pret)return;
    if(a==='b'&&x&&KI[x.k]&&x.k<7&&nombre(T.R)[x.k]){k=x.k|0;v=Math.round(+x.v)||0;if(T.R.fixe){if(j.b[k]){delete j.b[k];T.v++;return}v=T.R.fixe}v=Math.min(v,j.st-total(j));if(v<=0)return;if(!j.b[k]&&T.R.max&&Object.keys(j.b).length>=T.R.max)return;j.b[k]=(j.b[k]||0)+v;T.v++;return}
    if(a==='x'){j.b={};T.v++;return}
    if(a==='re'&&j.der){j.b=Object.assign({},j.der);if(total(j)>j.st)j.b={};T.v++;return}
    if(a==='ref'){if(!T.salon&&j.st<10){j.st=1000;T.v++}return}
    if(a==='go'){v=total(j);if(!v||v<minimum(T,j))return;j.pret=1;ev(T,'pret',i)}}
  function robot(T,i){var j=T.j[i],f=j.bot,n=nombre(T.R),l=[0,1,2,3,4,5,6].filter(function(k){return n[k]}),m=Math.max.apply(null,T.j.map(function(q){return q.st})),fin=T.R.N&&T.tour>=T.R.N-1,part=fin&&j.st<m?.5+f*.3:.08+Math.random()*.2,nb=1+Math.floor(Math.random()*2),t;if(T.R.fixe)nb=2;
    t=Math.max(minimum(T,j),Math.min(j.st,Math.round(j.st*part/10)*10));j.b={};var a=l[Math.floor(Math.pow(Math.random(),1+f)*l.length)];if(T.R.col){a=l.filter(function(k){return j.vus.indexOf(k)<0});j.b[a[0]]=T.R.fixe;if(a[1]!=null)j.b[a[1]]=T.R.fixe}else if(nb<2||t<20)j.b[a]=t;else{var b=l[Math.floor(Math.random()*Math.min(4,l.length))];j.b[a]=t-Math.floor(t/2);j.b[b]=(j.b[b]||0)+Math.floor(t/2)}j.pret=1;ev(T,'pret',i)}
  function arrivee(T){var R=T.R,c=[sous(T,T.rf)],s;if(R.fl)c.push(sous(T,T.rf,1));T.res=c;s=c.map(function(i){return T.seg[i]});
    if(s.indexOf(7)>=0&&T.mul<8){T.mul*=2;T.ph='double';T.t=1.3;ev(T,'double');return}
    if(s.indexOf(5)>=0&&T.j.some(function(j){return j.pret&&j.b[5]})){T.ph='etoile';T.t=2.4;T.bonus=OR[Math.floor(Math.random()*OR.length)];ev(T,'etoile');return}T.bonus=40;payer(T)}
  function payer(T){var x={};T.j.forEach(function(j,i){if(!j.pret)return;var r=0,ok=0;T.res.forEach(function(c){var k=T.seg[c],b=j.b[k];if(!b)return;var m=(k===5?T.bonus:KI[k].m)*T.mul*(T.or.indexOf(c)>=0?3:1);r+=b*m;if(!ok)r+=b;ok=1;if(j.vus.indexOf(k)<0)j.vus.push(k)});if(ok&&T.res.length>1&&T.seg[T.res[0]]!==T.seg[T.res[1]]&&j.b[T.seg[T.res[0]]]&&j.b[T.seg[T.res[1]]])r+=j.b[T.seg[T.res[1]]];j.st+=r;j.g=r;j.nb+=ok;x[i]=r-j.mis});T.ph='bilan';T.t=T.salon?2.6:1.9;ev(T,'res',-1,x)}
  function apres(T){var R=T.R,a=T.j[0],f=null,s=T.j.filter(function(j){return j.st>=1&&!j.parti});
    if(R.but){if(a.st>=R.but)f={ok:1};else if(a.st<10)f={why:'sec'};else if(T.tour>=R.N)f={why:'N'}}
    else if(R.col){if(a.vus.length>=R.col)f={ok:1};else if(T.tour>=R.N)f={why:'N'}}
    else if(R.N&&(T.tour>=R.N||s.length<(T.j.length>1?2:1)||T.j.length<2&&a.st<minimum(T,a))){var m=Math.max.apply(null,T.j.slice(1).map(function(j){return j.st}).concat(-1));f={ok:a.st>m&&a.st>0}}
    if(f){f.tour=T.tour;T.fin=f;T.v++;return}
    T.tour++;T.ph='mise';T.t=T.R.sec||(T.salon?25:1e9);T.mul=1;T.res=null;dorees(T);T.j.forEach(function(j){j.b={};j.pret=0});T.v++}
  function cible(T){var n=nombre(T.R),l=[0,1,2,3,4].filter(function(k){return n[k]}),c=T.R.cib||1,o=Math.min(l.length-1,Math.max(0,c-1+Math.floor(Math.random()*2+(T.score>5?.6:0)))),k=l[o];T.cible=k;T.ph='libre';T.t=14;T.D=14;T.R.w=Math.min(6,(T.R.w0=T.R.w0||T.R.w)+T.score*(T.R.q?.04:.13));ev(T,'cible')}
  function avance(T,dt){if(T.fin)return;var i,j,R=T.R;
    if(R.frein){T.t-=dt;if(T.ph==='pret'){if(T.t<=0)cible(T);return}
      if(T.ph==='libre'){T.rf+=R.w*dt;if(T.auto){var s=T.seg[sous(T,T.rf+R.w*.55)];if(s===T.cible&&14-T.t>1&&Math.random()<.5)agir(T,0,'stop')}if(T.t<=0){T.vies--;T.ph='rate';T.t=1.2;ev(T,'tard',0)}return}
      if(T.ph==='frein'){var u=Math.max(0,T.t)/1.1;T.rf+=T.v0*u*dt;if(T.t<=0){T.res=[sous(T,T.rf)];var ok=T.seg[T.res[0]]===T.cible;if(ok)T.score++;else T.vies--;T.ph='rate';T.t=ok?1:1.5;ev(T,ok?'bon':'faux',0)}return}
      if(T.t<=0){if(T.vies<1||R.q&&T.score>=R.q){T.fin={ok:T.vies>0?1:0};T.v++}else{T.res=null;cible(T)}}return}
    if(T.ph==='mise'){if(!T.arme){T.arme=1;T.t=R.sec||(T.salon?27:1e9)}T.t-=dt;var tous=true,un=false;for(i=0;i<T.j.length;i++){j=T.j[i];if(j.parti||j.st<1)continue;if(j.pret){un=true;continue}if(j.bot!=null){if(T.film||!T.j.some(function(q){return q.bot==null&&!q.pret&&!q.parti&&q.st>0})){robot(T,i);un=true}else tous=false}else if(T.t<=0){if(total(j)>=minimum(T,j)){j.pret=1;un=true;ev(T,'pret',i)}else{j.b={};ev(T,'tard',i)}}else tous=false}
      if(tous||T.t<=0){if(un)lancer(T);else if(T.j.some(function(q){return q.st>0&&!q.parti}))apres(T);else apres(T)}return}
    T.t-=dt;if(T.t>0)return;
    if(T.ph==='tourne')arrivee(T);else if(T.ph==='double'){T.res=null;lancer(T,1)}else if(T.ph==='etoile')payer(T);else if(T.ph==='bilan')apres(T)}
  function vue(T){return K.copie(T)}

  /* ---------- dessin ---------- */
  function aMoi(p){var T=p.T,l=p.loc;if(T.ph!=='mise')return -1;for(var k=0;k<l.length;k++)if(!T.j[l[k]].pret&&T.j[l[k]].st>0)return l[k];return -1}
  function nomK(k){return k===5?'★':k===6?'PP':'×'+KI[k].k}
  function dRoue(p,g,T,cx,cy,R){var n=T.seg.length,a=TAU/n,r=rot(T),i,fini=T.res&&(T.ph==='bilan'||T.ph==='etoile'||T.ph==='double'||T.ph==='rate'),pet=n<40;circ(g,cx,cy+8,R+17,'rgba(0,0,0,.28)');circ(g,cx,cy,R+17,'#5a3a22');circ(g,cx,cy,R+9,'#e0a800');
    for(i=0;i<n;i++){var k=KI[T.seg[i]],a0=r+i*a,vis=fini&&T.res.indexOf(i)>=0,ga=T.R.frein&&T.ph==='libre'&&T.seg[i]!==T.cible;g.fillStyle=ga?Q.nuance(k.c,-.45):k.c;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a0,a0+a+.003);g.fill();g.strokeStyle='rgba(20,18,16,.35)';g.lineWidth=1.5;g.stroke();
      if(T.or.indexOf(i)>=0){g.strokeStyle='#ffd84a';g.lineWidth=7;g.beginPath();g.arc(cx,cy,R-4,a0+.012,a0+a-.012);g.stroke();Q.etoile(g,cx+Math.cos(a0+a/2)*(R-50),cy+Math.sin(a0+a/2)*(R-50),7,'#ffd84a')}
      g.save();g.translate(cx,cy);g.rotate(a0+a/2);g.translate(R-(pet?30:24),0);g.rotate(Math.PI/2);if(T.seg[i]===5)Q.etoile(g,0,0,10,'#fff');else big(g,k.k,0,0,pet?30:k.k.length>1?16:20,k.t);g.restore();
      if(vis&&Math.floor(p.h*6)%2===0){g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a0,a0+a);g.fill()}}
    for(i=0;i<n;i++)circ(g,cx+Math.cos(r+i*a)*(R+4),cy+Math.sin(r+i*a)*(R+4),pet?4:3,'#fff3c4');
    if(T.R.aide&&T.ph==='libre'){var z=HAUT-T.R.w*.55;[['#141210',13],['#fff',6]].forEach(function(q){g.strokeStyle=q[0];g.lineWidth=q[1];g.beginPath();g.moveTo(cx+Math.cos(z)*(R-56),cy+Math.sin(z)*(R-56));g.lineTo(cx+Math.cos(z)*(R+14),cy+Math.sin(z)*(R+14));g.stroke()})}
    circ(g,cx,cy,R*.33,'#141210');circ(g,cx,cy,R*.28,'#c42a12');
    if(T.ph==='etoile'){var e=T.t>.9?OR[Math.floor(p.h*14)%5]:T.bonus;big(g,'×'+e,cx,cy,R*.24,CO.Y,R*.5)}else if(T.mul>1)big(g,'×'+T.mul,cx,cy,R*.28,'#fff',R*.5);else if(T.R.frein&&T.cible!=null&&T.ph!=='pret')big(g,nomK(T.cible),cx,cy,R*.27,'#fff',R*.5);else{big(g,'PIXEL',cx,cy-R*.075,R*.13,'#fff');big(g,'PAUSE',cx,cy+R*.08,R*.13,CO.Y)}
    /* les flèches tremblent quand une case passe */
    for(i=0;i<(T.R.fl||1);i++){var h=HAUT+i*Math.PI/2,s=sous(T,r,i),k2='s'+i,tr=0;if(p[k2]!==s){p[k2]=s;p['w'+i]=p.h;if(!p.nu&&p.live&&!i&&(T.ph==='tourne'||T.ph==='libre'||T.ph==='frein'))Q.son(1500,900,.02,.05,'square')}tr=cl(1-(p.h-(p['w'+i]||-9))/.1)*.35;g.save();g.translate(cx+Math.cos(h)*(R+16),cy+Math.sin(h)*(R+16));g.rotate(h+Math.PI/2-tr);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.moveTo(-19,-20);g.lineTo(19,-20);g.lineTo(0,24);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-19,-24);g.lineTo(19,-24);g.lineTo(0,20);g.fill();g.fillStyle='#c42a12';g.beginPath();g.moveTo(-12,-20);g.lineTo(12,-20);g.lineTo(0,10);g.fill();g.restore()}}
  function peintFrein(p,g,W,H,nu){var T=p.T,v=H>W,cx=W/2,R=v?215:nu?225:192,cy=v?370:nu?282:290;dRoue(p,g,T,cx,cy,R);if(nu)return;K.haut(p,g,W,[T.R.q?T.score+' / '+T.R.q:String(T.score)],{v:T.vies,sur:3});
    if(T.cible!=null){var c=KI[T.cible],bx=v?W/2-120:24,by=v?640:200;box(g,bx,by,v?240:200,v?74:124,14,'rgba(20,18,16,.55)');if(v){lab(g,'Vise la case',bx+74,by+38,20,'#fff');box(g,bx+142,by+9,86,56,10,c.c);big(g,nomK(T.cible),bx+185,by+37,34,c.t,76)}else{lab(g,'Vise la case',bx+100,by+27,20,'#fff');box(g,bx+45,by+48,110,62,10,c.c);big(g,nomK(T.cible),bx+100,by+80,40,c.t,96)}}
    if(T.ph==='libre'){var tk=cl(T.t/14);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,56,W,8);g.fillStyle=tk<.35?CO.R:CO.Y;g.fillRect(0,56,W*tk,8)}
    K.mots(p,g,W,H,cx,cy);if(p.ph!=='jeu'||T.fin)return;K.bouton(p,g,v?70:W-234,v?750:210,v?400:210,v?96:104,'Freiner',function(){PP.roue.joue(p,0,'stop')},{k:['Space'],c:'#c42a12',off:T.ph!=='libre',z:v?34:28});if(T.R.aide)lab(g,'Freine quand la case arrive au trait blanc',W/2,v?880:H-16,16,'rgba(255,255,255,.85)','center',W-30)}
  function peint(p,g,W,H,nu){var T=p.T,R=T.R,v=H>W,i,n=nombre(R),loc=p.loc.length?p.loc:nu?[0]:[],ici=aMoi(p),aff=ici>=0?ici:loc.length?loc[0]:-1,me=T.j[aff];K.tapis(g,W,H,p.c,p.h);if(R.frein){peintFrein(p,g,W,H,nu);return}
    if(nu){dRoue(p,g,T,W/2,290,228);return}
    var au=[],x0=v?14:488,pw=v?W-28:456;for(i=0;i<T.j.length;i++)if(i!==aff)au.push(i);
    if(v)dRoue(p,g,T,W/2,au.length?278:310,au.length?186:210);else dRoue(p,g,T,244,312,200);
    /* les autres */
    var co=au.length>4?4:Math.max(2,au.length),aw=pw/co,ah=au.length>4?31:40,ay=v?490:68;au.forEach(function(ix,k){var a=T.j[ix],x=x0+(k%co)*aw,y=ay+Math.floor(k/co)*(ah+4),ga=T.ph==='bilan'&&a.g>0;box(g,x,y,aw-6,ah,8,ga?'#1f9d5a':a.pret&&T.ph==='mise'?'#3a342c':'rgba(20,18,16,.72)');g.globalAlpha=a.parti||a.st<1&&T.ph==='mise'?.5:1;lab(g,a.n,x+8,y+ah/2+1,15,'#fff','left',aw-72);big(g,ga?'+'+K.court(a.g):K.court(a.st),x+aw-14,y+ah/2,18,ga?'#fff':CO.Y,58,'right');g.globalAlpha=1});
    /* les cases à miser */
    var l=[0,1,2,3,4,5,6].filter(function(k){return n[k]}),nc=4,gy=v?(au.length?566:560):au.length>4?146:au.length?122:84,cw=pw/nc,ch=v?(au.length?68:74):au.length?80:92,lr=Math.ceil(l.length/nc);
    l.forEach(function(k,q){var rg=Math.floor(q/nc),der=l.length-rg*nc,de=rg===lr-1&&der<nc?(nc-der)*cw/2:0,x=x0+de+(q%nc)*cw,y=gy+rg*(ch+8),c=KI[k],b=me?me.b[k]:0,gagne=T.res&&(T.ph==='bilan'||T.ph==='etoile')&&T.res.some(function(s){return T.seg[s]===k}),plein=R.max&&me&&!b&&Object.keys(me.b).length>=R.max,vu=R.col&&me&&me.vus.indexOf(k)>=0,act=ici>=0&&p.ph==='jeu'&&!plein,hov=act&&p.mx>x&&p.mx<x+cw-8&&p.my>y&&p.my<y+ch&&!Q.tactile();
      g.globalAlpha=plein&&T.ph==='mise'?.45:1;box(g,x,y+4,cw-8,ch,11,'rgba(0,0,0,.3)');box(g,x,y+(hov?-2:0),cw-8,ch,11,c.c);if(gagne||b){U.rr(g,x+2,y+2,cw-12,ch-4,9);g.strokeStyle=gagne?'#fff':CO.Y;g.lineWidth=gagne?6:4;g.stroke()}
      var tx=x+(b?cw*.27:(cw-8)/2);if(k===5)Q.etoile(g,tx,y+ch*.38,17,'#fff');else big(g,nomK(k),tx,y+ch*.4,v?30:34,c.t,b?cw*.42:cw-20);var go=T.or.filter(function(s){return T.seg[s]===k}).length;lab(g,vu?'Gagnée':k===5?'×20 à ×100':go?go+' dorée'+(go>1?'s':''):n[k]+' case'+(n[k]>1?'s':''),x+(cw-8)/2,y+ch-13,14,go&&!vu&&c.t==='#fff'?'#ffe27a':c.t,'center',cw-18);if(b)K.jeton(g,x+cw*.66,y+ch*.38,v?20:22,K.jetonC(b),K.court(b));g.globalAlpha=1;
      if(act)K.zone(p,x,y,cw-8,ch,function(){Q.son(620,900,.05,.12,'triangle');PP.roue.joue(p,ici,'b',{k:k,v:p.u||10})},['Digit'+(q+1)])});
    var by=gy+lr*(ch+8)+4,a0=T.j[loc[0]==null?0:loc[0]],cen=R.N?['Tour '+Math.min(T.tour,R.N)+' / '+R.N]:null,dr;
    if(R.but)dr=v?K.court(a0.st)+' / '+K.court(R.but):{e:T.tour<=p.L.p[0]?3:T.tour<=p.L.p[1]?2:1,t:Q.fr(a0.st)+' / '+Q.fr(R.but)+' jetons'};else if(R.col)dr=v?a0.vus.length+' / '+R.col+' cases':{e:T.tour<=p.L.p[0]?3:T.tour<=p.L.p[1]?2:1,t:a0.vus.length+' / '+R.col+' cases'};else if(loc.length===1)dr=Q.fr(a0.st)+' '+(p.reserve?K.BANK.nom():'jetons');
    K.haut(p,g,W,cen,dr);if((R.sec||T.salon)&&T.ph==='mise'&&T.t<1e6){var tk=cl(T.t/(R.sec||27));g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,56,W,8);g.fillStyle=tk<.35?CO.R:CO.Y;g.fillRect(0,56,W*tk,8)}
    var bh=v?60:58,yb=v?H-bh-14:H-bh-16,cx=x0+pw/2-3,my=(by+yb)/2;
    if(ici>=0&&p.ph==='jeu'&&!T.fin){var t=total(me),mi=minimum(T,me);function go(a,x){return function(){PP.roue.joue(p,ici,a,x)}}
      if(me.st<10&&!T.salon&&p.reserve){K.bouton(p,g,x0+60,yb,pw-126,bh,'1000 jetons gratuits',function(){PP.text('cs-cur','');PP.roue.joue(p,ici,'ref')},{k:['Space'],c:'#7a3fb0'});return}
      var s=t<mi?(R.max?R.max+' cases au plus':'Mise au moins '+mi+' jetons'):loc.length>1?'Mise de '+me.n+' : '+t:'Total misé : '+t;if(R.fixe)s=R.max+' cases au plus, touche une case pour la choisir';
      if(!R.fixe){var un=[10,25,100,500],e=(p.reserve?pw-190:pw-6)/4;un.forEach(function(x,k){var X1=x0+e*(k+.5),Y1=yb-(v?40:44),on=(p.u||10)===x;K.jeton(g,X1,Y1,on?27:22,K.jetonC(x),String(x));if(on)U.ring(g,X1,Y1,32,CO.Y,4);K.zone(p,X1-e/2,Y1-32,e,64,function(){p.u=x;PP.sfx.play('tick')})});K.zone(p,-9,-9,1,1,function(){p.u=un[Math.max(0,un.indexOf(p.u||10)-1)]},['ArrowLeft','ArrowDown']);K.zone(p,-9,-9,1,1,function(){p.u=un[Math.min(3,un.indexOf(p.u||10)+1)]},['ArrowRight','ArrowUp']);K.monnaie(p,g,x0+pw-180,yb-(v?60:64),174,38);lab(g,s,cx,yb-(v?86:92),17,t<mi?'#fff':CO.Y,'center',pw)}else lab(g,s,cx,yb-30,17,'#fff','center',pw);
      var w1=v?120:108;K.bouton(p,g,x0,yb,w1,bh,'Effacer',go('x'),{c:'#3a342c',z:19,off:!t});K.bouton(p,g,x0+w1+10,yb,w1,bh,'Remiser',go('re'),{c:'#3a342c',z:19,off:!me.der||!!t});K.bouton(p,g,x0+2*w1+20,yb,pw-2*w1-26,bh,loc.length>1&&ici===loc[0]&&T.j[loc[1]].st>0?'Valider':'Lancer la roue',go('go'),{k:['Space'],c:'#c42a12',off:t<mi||!t,z:23})}
    else{var m='',c='#fff';if(T.ph==='mise')m=me&&me.st<1?'Tu n\'as plus de jetons':'On attend les autres mises';else if(T.ph==='bilan'&&loc.length===1&&me){m=me.g>me.mis?'Tu gagnes '+Q.fr(me.g-me.mis)+' jetons':me.g?'Tu récupères '+Q.fr(me.g)+' sur '+Q.fr(me.mis):me.mis?'Perdu, '+Q.fr(me.mis)+' jetons en moins':'';if(me.g>me.mis)c=CO.Y}else if(T.ph==='bilan'&&loc.length>1){m=loc.map(function(i){return T.j[i].n+' : '+(T.j[i].g?'+'+T.j[i].g:'perdu')}).join('   ')}else if(T.ph==='double')m='La roue repart, gains doublés !';else if(T.ph==='etoile')m='La case étoile !';else if(T.ph==='tourne')m=T.mul>1?'Gains ×'+T.mul:'La roue tourne';if(m)big(g,m,cx,yb-6,30,c,pw-10)}
    K.mots(p,g,W,H,v?W/2:244,v?290:312)}
  function effet(p,e){if(!p.live)return;var k=e.k,m=p.loc.indexOf(e.i)>=0;if(k==='pret'){if(m)Q.son(500,760,.07,.12,'triangle')}else if(k==='lance')Q.son(200,700,.35,.13,'triangle');else if(k==='double'){[500,750,1000].forEach(function(f,i){Q.son(f,f*1.2,.1,.13,'triangle',i*.09)});K.dit(p,'Gains ×'+p.T.mul+' !',CO.Y)}else if(k==='etoile')[659,784,988,1318].forEach(function(f,i){Q.son(f,f,.12,.12,'triangle',i*.08)});else if(k==='frein')Q.son(500,120,.5,.09,'sawtooth');
    else if(k==='tard'&&m)K.dit(p,'Trop tard !');else if(k==='bon'){K.dit(p,'Bravo !',CO.Y);[659,880].forEach(function(f,i){Q.son(f,f,.14,.13,'triangle',i*.08)})}else if(k==='faux'){K.dit(p,'Raté');Q.son(230,120,.25,.17,'triangle')}
    else if(k==='res'){var g=0,ga=p.loc.some(function(i){g=Math.max(g,e.x[i]||0);return p.T.j[i].g>0});if(ga){[523,659,784].concat(g>=400?[1046,1318]:[]).forEach(function(f,i){Q.son(f,f,.14,.12,'triangle',i*.07)});if(g>=400)p.C.shake(5)}else if(p.loc.length)Q.son(300,180,.25,.13,'triangle')}}

  /* ---------- les parties ---------- */
  function robots(n,d,st){var l=[];for(var i=0;i<n;i++)l.push(K.place('b'+i,Q.ROB[(d*3+i*2)%10],st,{bot:DIF[d].f}));return l}
  var MI={deux:['Deux flèches',{fl:2},'#9a5a12'],dore:['Cases dorées',{dore:1},'#6a3699'],dbl:['Tout doubler',{dbl:1},'#1a6880']};
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],B=K.BANK;function mk(o,R,j){var p=K.partie(Object.assign(o,{T:neuf(R,j)}));p.T.film=!live;if(!live)p.T.auto=1;return p}
    if(q==='niveau'){var j=[K.place('moi','Toi',x.st)];for(var i=0;i<(x.nr||(x.boss?1:0));i++)j.push(K.place('b'+i,i?Q.ROB[(x.w+4)%10]:x.rob,x.st,{bot:x.f}));return mk({regle:x.r.frein?'Freine au bon moment : la roue met une seconde à s\'arrêter':x.but},Object.assign({},x.r),j)}
    if(q==='menu'){var w=fait.i=((fait.i||0)+1)%9;return mk({c:WO[w].c},Object.assign({},WO[w].r,{sec:0,min:10,max:0,N:3}),[K.place('a','Toi',500,{bot:.9})])}
    if(q==='mini'){if(x==='frein')return mk({c:'#a63a6b',titre:'Arrête la roue',regle:'Freine au bon moment. 3 vies'},{frein:1,petit:1,w:D.w,aide:D.aide,cib:d<1?1:d<3?2:3},[K.place('moi','Toi',0)]);var m=MI[x];return mk({c:m[2],titre:m[0],regle:regle(m[1])+'. 8 tours, à partir de 500 jetons'},Object.assign({N:8},D.R,m[1]),[K.place('moi','Toi',500)])}
    if(x==='libre'){if(live)B.plein(10);return mk({titre:'Table libre',c:'#1f6b47',regle:'Tu joues avec ta réserve : '+Q.fr(B.get())+' '+B.nom(),reserve:true},D.R,[K.place('moi','Toi',B.get())])}
    if(x==='dix')return mk({titre:'Dix tours',c:'#1a6880',regle:'10 tours pour faire grossir 1000 jetons'},Object.assign({N:10},D.R),[K.place('moi','Toi',1000)]);
    if(x==='bots')return mk({titre:'Contre 3 robots',c:['#1f6b47','#1f4f82','#8a4f0c','#8c2817'][d],regle:'Le plus de jetons après 10 tours'},Object.assign({N:10,duel:1},D.R),[K.place('moi','Toi',1000)].concat(robots(3,d,1000)));
    return mk({titre:'2 joueurs',c:'#6a3699',loc:[0,1],regle:'Le plus de jetons après 8 tours'},Object.assign({N:8,duel:1},D.R),[K.place('j1','Joueur 1',1000),K.place('j2','Joueur 2',1000)])}
  function rec(k){return PP.store('ag-roue-'+k+'-'+DIF[A?A.diff():0].id)}
  function bilanP(C,p,q,k){var T=p.T,d=A.diff(),a=T.j[0],v,nb,c=k+'-'+DIF[d].id;
    if(k==='frein'){nb=T.score>0&&C.best(c,T.score);if(nb)Q.gagne(2+d*2,'record à Arrête la roue');return {t:T.score+(T.score>1?' arrêts réussis':' arrêt réussi'),h:Q.record(nb,rec(k)||0),ok:!!nb,v:T.score>=10}}
    if(k==='bots'){v=X.victoire(C,'bots',DIF[d],d,!!T.fin.ok,'La Roue');return {t:T.fin.ok?'Tu finis premier !':'Un robot finit devant toi',h:Q.stats([[Q.fr(a.st),'jetons'],v]),b:'Revanche',ok:!!T.fin.ok,v:!!T.fin.ok}}
    if(k==='duo'){var b=T.j[1],e=a.st===b.st;return {t:e?'Égalité !':(a.st>b.st?a.n:b.n)+' gagne !',h:Q.stats([[Q.fr(a.st),'joueur 1'],[Q.fr(b.st),'joueur 2']]),b:'Revanche',ok:!e}}
    var s0=k==='dix'?1000:500;nb=a.st>s0&&C.best(c,a.st);if(nb)Q.gagne(3+d*2,'record à La Roue');return {t:Q.fr(a.st)+' jetons',h:Q.stats([[a.nb+' / '+T.tour,'tours gagnés'],[(a.st>=s0?'+':'')+Q.fr(a.st-s0),'jetons']])+Q.record(nb,rec(k)?Q.fr(rec(k))+' jetons':'—'),ok:!!nb,v:a.st>=s0*2}}
  var RO='<circle class="a" cx="32" cy="17" r="15"/><path class="b" d="M32 17V2a15 15 0 0 1 13 7.500z"/><path class="c" d="M32 17l13 7.500A15 15 0 0 1 32 32z"/>',SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=K.jeu({id:'roue',nom:'La Roue',px:'ro',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,max:8,avanceF:30,
    cartes:[{k:'libre',n:'Table libre',d:'Avec ta réserve de jetons ou tes zgegcoins',ico:K.ICO.jeton},{k:'dix',n:'Dix tours',d:'Fais grossir 1000 jetons',ico:K.ICO.table},{k:'bots',n:'Contre 3 robots',d:'Le plus riche après 10 tours',ico:K.ICO.robs(3)},{k:'duo',n:'2 joueurs',d:'Même écran, chacun sa mise',ico:Q.ICO.duo}],
    recs:function(C){var r=rec('dix');return {libre:'Réserve : '+Q.fr(K.BANK.get()),dix:r?'Record : '+Q.fr(r):'',bots:X.vic(C,'bots',DIF[A?A.diff():0])}},
    titre:'Mini-jeux',minis:[{k:'frein',n:'Arrête la roue',d:'Freine pile au bon moment, pas de hasard'},{k:'deux',n:'Deux flèches',d:'Chaque flèche peut te faire gagner'},{k:'dore',n:'Cases dorées',d:'Elles paient trois fois plus'},{k:'dbl',n:'Tout doubler',d:'Les cases ×2 relancent et doublent tout'}],
    rec:function(C,k){var r=rec(k);return r?'Record : '+Q.fr(r)+(k==='frein'?'':' jetons'):'Pas encore de record'},
    regle:'<p>Choisis un jeton, pose-le sur une ou plusieurs cases, puis lance la roue. Si elle s\'arrête sur ta case, tu récupères ta mise et tu gagnes 1, 2, 5, 10, 20 ou 40 fois son montant. Plus une case paie, plus elle est rare. La case ★ paie entre 20 et 100 fois, au hasard.</p><p>Dans « Arrête la roue », il n\'y a pas de hasard : c\'est toi qui freines.</p><p class="av-k">Jetons virtuels, pas d\'argent réel. À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez La Roue. On joue de 2 à 8, tous sur la même roue.</p>',
    fait:fait,avance:avance,agir:agir,vue:vue,peint:peint,effet:effet,bilan:bilanP,
    annonce:function(p){var T=p.T,R=T.R;return R.frein?[p.L?(T.fin.ok?'Réussi !':'Perdu'):'Terminé !','']:p.loc.length>1?['Terminé','']:R.but||R.col?[T.fin.ok?'Réussi !':'Raté',T.fin.why==='sec'?'Plus de jetons':'']:R.duel?[T.fin.ok?'Tu finis premier !':'Un robot finit devant toi','']:['Terminé !',Q.fr(T.j[0].st)+' jetons']},
    etoiles:function(p){var L=p.L,T=p.T;if(T.R.frein)return T.vies;if(L.boss){var a=T.j[0].st-Math.max.apply(null,T.j.slice(1).map(function(j){return j.st}));return a>=500?3:a>=200?2:1}return T.fin.tour<=L.p[0]?3:T.fin.tour<=L.p[1]?2:1},
    stats:function(p){var T=p.T,a=T.j[0];return T.R.frein?[[T.score,'arrêts réussis'],[3-T.vies,'erreurs']]:p.L.boss?[[Q.fr(a.st),'tes jetons'],[Q.fr(Math.max.apply(null,T.j.slice(1).map(function(j){return j.st}))),'le robot']]:T.R.col?[[a.vus.length+' / '+T.R.col,'cases gagnées'],[T.fin.tour,'tours']]:[[Q.fr(a.st),'jetons'],[T.fin.tour,'tours joués']]},
    rate:function(p){var T=p.T;return T.R.frein?'Freine un peu avant que la case arrive sous la flèche':p.L.boss?'Mise plus gros quand tu es derrière':T.fin.why==='sec'?'Tu n\'as plus de jetons : garde une réserve':T.R.col?T.j[0].vus.length+' cases gagnées sur '+T.R.col+' : vise les plus rares ensemble':'Il te manquait '+Q.fr(T.R.but-T.j[0].st)+' jetons'},
    touches:function(p){return p.T&&p.T.R.frein?'<kbd>Espace</kbd> ou clic : freiner':'<kbd>1</kbd> à <kbd>7</kbd> miser sur une case · <kbd>←</kbd><kbd>→</kbd> choisir le jeton · <kbd>Espace</kbd> lancer la roue'},
    table:function(R,j){var T=neuf(Object.assign({N:R.N,duel:1},R.m==='normal'?{}:MI[R.m][1]),j);T.salon=1;return T},
    part:function(T,i){if(T.j.filter(function(q){return !q.parti}).length<2)T.fin={ok:1}},
    salon:{titre:'La Roue entre potes',modes:{normal:['Classique','Tous sur la même roue, le plus riche gagne',SV+RO+'</svg>'],deux:['Deux flèches','Chaque flèche peut te faire gagner',SV+RO+'<path class="d" d="M26 0h12l-6 9zM50 11v12l-9-6z"/></svg>'],dore:['Cases dorées','Elles paient trois fois plus',SV+RO+'<path class="b e" d="M32 8l3 6 6 .8-4.500 4.400 1.200 6.300L32 22.500l-5.700 3 1.200-6.300L23 14.800l6-.8z"/></svg>'],dbl:['Tout doubler','Les cases ×2 relancent et doublent tout',SV+RO+'<circle class="d" cx="32" cy="17" r="6"/></svg>']},
      opts:[{k:'N',l:'Tours',v:[[5,'5'],[10,'10'],[15,'15'],[20,'20']]},K.jetonsSalon],reg:{m:'normal',N:10,jet:'egal'}}});
  Object.assign(PP.roue,{neuf:neuf,avance:avance,agir:agir,robot:robot});
})();
