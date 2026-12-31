/* Pixel Pause — Tanks (refait le 31/12/2026). Déroulé, terrain, menu et salon : terrain.js et grilles.js.
   Une carte de 24 × 12 cases de 40 (0 libre, 1 mur, 2 caisse qu'on casse, 3 eau : les obus passent, pas les tanks), la même en tournant de 180°.
   Une partie p = {k : carte, tk : tanks (eq = équipe), ob : obus, mi : mines, bo : bonus}. r = les règles :
     cai caisses, eau, mines, glace (ça glisse), reb (rebonds d'un obus), nuit, bonus
   fin : p.genre = 'raser' (tous les robots), 'cibles' (nombre d'obus limité), 'score' (le premier à p.but), 'vagues', 'temps' (chrono), 'survie' (le dernier debout)
   En salon le chef fait tourner la partie ; chez les autres, leur tank suit leurs commandes tout de suite. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,net=PP.net,PM=12,NX=24,NY=12,K=40,OY=2,W=960,H=484,RT=15,VO=330,PI=Math.PI,COL=['#2f9a55','#e2361b','#2f7fe0','#e0a21a','#8a4bd8','#d6458c'];
  var DIF=T.dif([{t:'Les robots visent mal et tirent peu',s:.15},{t:'Les robots visent mieux et bougent plus',s:.45},{t:'Les robots esquivent et tirent souvent',s:.75},{t:'Les robots visent juste et anticipent',s:1}]);
  /* les robots : vitesse, cœurs, cadence, rebonds */
  var TY={tour:{v:0,pv:1,c:'#8a6034',cad:1.9},roul:{v:72,pv:1,c:'#5b6270',cad:1.7},rapide:{v:128,pv:1,c:'#d8901a',cad:1.5},snip:{v:40,pv:1,c:'#2a7a63',cad:2.1,reb:2,vo:430},blinde:{v:52,pv:3,c:'#3a342c',cad:1.6},mineur:{v:88,pv:1,c:'#c43f82',cad:2.4,mine:1},boss:{v:62,pv:7,c:'#8f1f10',cad:1.3,gros:1},pilote:{v:122,pv:3,c:'#2f7fe0',cad:.75},cible:{v:0,pv:1,c:'#e2361b',cad:1e9}};
  var WO=[{n:'Le désert',c:'#b5803a',s:'desert',t:'Détruis tous les tanks, tes obus rebondissent une fois',r:{},b:['tour','roul']},
    {n:'La ville',c:'#5b6270',s:'ville',t:'Nouveau : des caisses qu\'on casse en tirant dessus',r:{cai:8},b:['roul','tour']},
    {n:'Le port',c:'#1c7f96',s:'mer',t:'Nouveau : l\'eau arrête les tanks, pas les obus',r:{eau:3},b:['roul','tour','roul']},
    {n:'La forêt',c:'#4a7a2c',s:'foret',t:'Nouveau : des tanks rapides',r:{cai:4},b:['rapide','tour','roul']},
    {n:'Le champ de mines',c:'#8a6a2c',s:'champi',t:'Nouveau : des mines, et des tanks qui en posent',r:{mines:5},b:['mineur','roul','tour']},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : ton tank glisse',r:{glace:1},b:['roul','rapide','tour']},
    {n:'L\'usine',c:'#6a5a78',s:'usine',t:'Nouveau : les obus rebondissent deux fois',r:{reb:2},b:['snip','roul','tour']},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : tu ne vois que devant tes phares',r:{nuit:1},b:['roul','mineur','tour']},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : des tanks blindés, il faut trois obus',r:{cai:5},b:['blinde','rapide','roul']},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les tanks à la fois',r:null,b:['snip','blinde','rapide','mineur']}],NB=WO.length*PM;
  var FIN=[{cai:6,reb:2},{nuit:1,cai:4},{mines:5,eau:2},{glace:1,cai:4},{eau:3,reb:2},{nuit:1,mines:4}];
  function cleR(r){return r.nuit?'nuit':r.glace?'glace':r.mines?'mines':r.reb>1?'reb':r.eau?'eau':r.cai?'cai':'x'}
  var REG={x:'Détruis tous les tanks, et sers-toi des murs',cai:'Casse les caisses en tirant dessus',eau:'Tes obus passent au-dessus de l\'eau',mines:'Ne roule pas sur les mines, tu peux tirer dessus',glace:'Ton tank glisse, freine à l\'avance',reb:'Les obus rebondissent deux fois, même les tiens',nuit:'Tu ne vois que devant tes phares'},
    NOM={x:'Le nettoyage',cai:'Dans les caisses',eau:'Au bord de l\'eau',mines:'Terrain miné',glace:'Ça glisse',reb:'Double rebond',nuit:'Dans le noir'};

  /* ---------- niveaux ---------- */
  /* un monde : 8 cartes à nettoyer, 2 fois les cibles, un duel au 6 et un gros tank au 12 */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=M.r?Object.assign({},M.r):Object.assign({},FIN[i%6]),k;
    if(w>1&&M.r&&i%4===2)Object.assign(r,WO[1+(i+w)%(w-1)].r);r.g=n*13+5;L.r=r;L.s=.05+d*.75;L.mur=5+i%3+Math.round(d*2);
    if(i===3||i===9){L.t='cibles';delete r.nuit;delete r.mines;delete r.glace;L.nb=3+Math.round(d*3)+(i>5?1:0);L.ob=L.nb*2+3;L.k2=2;L.k3=Math.max(4,Math.ceil(L.nb*.7)+2);L.n='Les cibles';L.but='Touche '+L.nb+' cibles avec '+L.ob+' obus';L.e=['Touche toutes les cibles','Garde '+L.k2+' obus','Garde '+L.k3+' obus'];return L}
    if(i===5){L.t='duel';L.boss=1;L.rob=Q.ROB[w];L.nb=3;L.n='Duel contre '+L.rob;L.but='Le premier à 3 points';L.e=['Gagne le duel','Laisse 1 point au robot au plus','Ne laisse aucun point'];return L}
    L.t='raser';if(i===11){L.boss=1;L.rob=Q.ROB[w];L.n='Le gros tank de '+L.rob;L.tr=['boss'].concat(w>2?[M.b[1]]:[],w>6?[M.b[0]]:[]);L.but='Détruis le gros tank'}
    else{k=Math.min(5,1+Math.floor(i/3)+Math.round(d*1.1));L.tr=[];for(var j=0;j<k;j++)L.tr.push(M.b[(j+i)%M.b.length]);L.n=NOM[cleR(r)];L.but='Détruis '+(k>1?'les '+k+' tanks':'le tank')}
    L.e=['Détruis tous les tanks','Finis avec 2 cœurs','Finis avec 3 cœurs'];return L}

  /* ---------- la carte ---------- */
  var DEP=[[1,5],[22,6],[1,1],[22,10],[22,1],[1,10]];
  function carte(r,mur,rnd){var k=new Array(NX*NY).fill(0),e,i;function lib(x,y){return x>=0&&y>=0&&x<NX&&y<NY&&!DEP.some(function(d){return Math.abs(d[0]-x)<2&&Math.abs(d[1]-y)<2})}
    function ok(){/* tout le terrain reste relié, sans avoir à casser de caisse */var vu={},f=[DEP[0]],n=0,t=0;vu[DEP[0]]=1;while(f.length){var c=f.pop();n++;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var x=c[0]+d[0],y=c[1]+d[1],q=x+','+y;if(x>=0&&y>=0&&x<NX&&y<NY&&!k[y*NX+x]&&!vu[q]){vu[q]=1;f.push([x,y])}})}k.forEach(function(v){if(!v)t++});return n===t}
    function forme(v,l){var s=k.slice(),x=2+Math.floor(rnd()*(NX/2-2)),y=Math.floor(rnd()*NY),dx=rnd()<.5?1:0,dy=1-dx,i,j;for(i=0;i<l.length;i++)for(j=0;j<l[i];j++){var X=x+(dx?j:i),Y=y+(dx?i:j);if(!lib(X,Y)||k[Y*NX+X])break;k[Y*NX+X]=v;k[(NY-1-Y)*NX+NX-1-X]=v}if(!ok()){k=s;return false}return true}
    var FO=[[3],[4],[2,1],[3,1],[2,2],[1,1],[4]];for(i=e=0;i<mur&&e<60;e++)if(forme(1,FO[Math.floor(rnd()*FO.length)]))i++;
    for(i=e=0;i<(r.eau||0)&&e<40;e++)if(forme(3,[[3,3],[4,3],[2,2,2]][Math.floor(rnd()*3)]))i++;for(i=e=0;i<(r.cai||0)&&e<60;e++)if(forme(2,[[1],[2],[2,1]][Math.floor(rnd()*3)]))i++;return k}
  function cas(p,x,y){var a=Math.floor(x/K),b=Math.floor((y-OY)/K);return a<0||b<0||a>=NX||b>=NY?1:p.k[b*NX+a]}
  function cx(i){return (i%NX)*K+K/2}function cy(i){return Math.floor(i/NX)*K+K/2+OY}
  function libre(p,loin,min){/* une case vide, loin des tanks de l'autre camp */for(var e=0,b=-1,bv=-1;e<60;e++){var i=Math.floor(p.rnd()*NX*NY);if(p.k[i])continue;var v=1e9;p.tk.forEach(function(t){if(t.ok&&(loin==null||t.eq!==loin))v=Math.min(v,Math.hypot(t.x-cx(i),t.y-cy(i)))});p.mi.concat(p.bo).forEach(function(m){if(Math.hypot(m.x-cx(i),m.y-cy(i))<50)v=0});p.tk.forEach(function(t){if(t.ok&&Math.hypot(t.x-cx(i),t.y-cy(i))<60)v=0});if(v>=(min||0)&&e>8&&v>0)return i;if(v>bv){bv=v;b=i}}return b}

  /* ---------- une partie ---------- */
  function tank(p,o){var t=Object.assign({i:p.tk.length,eq:0,x:0,y:0,a:0,ta:0,vx:0,vy:0,pv:3,ok:1,sc:0,cd:.4,inv:0,tr:0,ra:0,bou:0,c:COL[p.tk.length%6],n:'',lf:0,re:0,nb:0,mt:0},o);t.px=t.pv;p.tk.push(t);return t}
  function robot(p,k,s,o){var Y=TY[k];return tank(p,Object.assign({bot:{k:k,s:s,th:Math.random()*.4,w:0,tir:1+Math.random()*1.2,er:0},eq:1,pv:Y.pv,c:Y.c},o))}
  function met(t,c){t.x=c[0]*K+K/2;t.y=c[1]*K+K/2+OY;t.a=t.ta=c[0]<NX/2?0:PI;t.vx=t.vy=0}
  function mk(o){var p=T.partie(Object.assign({r:{},genre:'raser',tk:[],ob:[],mi:[],bo:[],cas:[],no:0,mur:6,bt:6},o));p.k=carte(p.r,p.mur,p.rnd);for(var i=0;i<(p.r.mines||0);i++)mine(p,null);
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,LW,LH,nu){peint(p,g,LW,LH,nu)};p.annonceFin=function(){return annFin(p)};p.dehors=function(){var t=p.tk[p.moi];return p.genre==='survie'&&t&&!t.ok};return p}
  function mine(p,t){var i;if(t){p.mi.push({x:t.x,y:t.y,t:0,o:t.i});return}i=libre(p,null,120);p.mi.push({x:cx(i),y:cy(i),t:9,o:-1})}
  function place(p,l){l.forEach(function(k){var t=robot(p,k,p.s),i=libre(p,1,p.genre==='cibles'?160:330);t.x=cx(i);t.y=cy(i);t.a=t.ta=PI;t.inv=.6})}

  function tire(p,t,a){var Y=t.bot?TY[t.bot.k]:null,mx=Y?t.bot.k==='boss'?6:t.bot.k==='pilote'?4:2:5;if(t.cd>0||!t.ok||p.ph!=='jeu')return false;if(p.genre==='cibles'&&!t.bot){if(p.res<=0)return false;p.res--}if(p.ob.filter(function(o){return o.o===t.i}).length>=mx+(t.tr>0?4:0))return false;
    t.cd=t.ra>0?.17:.32;t.ta=a;var l=t.tr>0||Y&&Y.gros&&Math.random()<.4?[-.2,0,.2]:[0],R=t.g?30:24;l.forEach(function(e){var b=a+e,x=t.x+Math.cos(b)*R,y=t.y+Math.sin(b)*R;/* le canon collé à un mur : l'obus part du tank */if(cas(p,x,y)===1){x=t.x;y=t.y}var v=(Y&&Y.vo||VO)*(t.ra>0?1.25:1);p.ob.push({id:++p.no,x:x,y:y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,b:Y&&Y.reb||p.r.reb||1,t:0,o:t.i,eq:t.eq,c:t.c})});
    t.rec=1;T.bruit(p,'tir');T.eclats(p,t.x+Math.cos(a)*R,t.y+Math.sin(a)*R,'#ffe08a',4,150);return true}
  function touche(p,t,par){if(!t.ok||t.inv>0)return;if(t.bou>0){t.bou=0;t.inv=.5;T.bruit(p,'choc');T.eclats(p,t.x,t.y,'#8fd0ff',14,220);return}t.pv--;t.flash=.25;if(!t.bot)T.secoue(p,8);if(t.pv>0){t.inv=t.bot?.12:1.1;T.bruit(p,'casse');T.eclats(p,t.x,t.y,t.c,9,200);return}
    t.ok=0;t.mt=0;T.bruit(p,'boum');T.secoue(p,t.gros?12:6);T.eclats(p,t.x,t.y,CO.Y,14,300);T.eclats(p,t.x,t.y,t.c,16,240);p.tr=(p.tr||[]).concat([[t.x,t.y]]).slice(-14);(p.sor=p.sor||[]).unshift(t.i);
    var a=p.tk[par];if(a&&a.eq!==t.eq)a.sc++;else if(p.genre==='score'&&p.tk.length===2)p.tk[1-t.i].sc++;else if(p.genre==='temps'&&p.salon)t.sc=Math.max(0,t.sc-1);
    if(p.genre==='score'||p.genre==='temps')t.re=t.bot&&t.bot.k==='cible'?.5:1.8}
  function boum(p,m){m.x0=1;T.bruit(p,'boum');T.secoue(p,7);T.eclats(p,m.x,m.y,CO.Y,18,320);T.eclats(p,m.x,m.y,'#f07a1a',14,220);p.onde=(p.onde||[]).concat([{x:m.x,y:m.y,t:0}]);p.tk.forEach(function(t){if(Math.hypot(t.x-m.x,t.y-m.y)<66)touche(p,t,m.o)});for(var i=0;i<p.k.length;i++)if(p.k[i]===2&&Math.hypot(cx(i)-m.x,cy(i)-m.y)<70)brise(p,i);p.mi.forEach(function(q){if(!q.x0&&Math.hypot(q.x-m.x,q.y-m.y)<66)boum(p,q)})}
  function brise(p,i){if(p.k[i]!==2)return;p.k[i]=0;p.cas.push(i);T.bruit(p,'casse');T.eclats(p,cx(i),cy(i),'#c98a3a',12,190)}

  /* un cercle contre les cases pleines (les tanks sont aussi arrêtés par l'eau) */
  function bute(p,t,R){var i,j,a=Math.floor(t.x/K),b=Math.floor((t.y-OY)/K);t.x=Math.max(R,Math.min(W-R,t.x));t.y=Math.max(OY+R,Math.min(OY+NY*K-R,t.y));for(j=b-1;j<=b+1;j++)for(i=a-1;i<=a+1;i++){if(i<0||j<0||i>=NX||j>=NY||!p.k[j*NX+i])continue;var qx=Math.max(i*K,Math.min(i*K+K,t.x)),qy=Math.max(j*K+OY,Math.min(j*K+K+OY,t.y)),dx=t.x-qx,dy=t.y-qy,d=Math.hypot(dx,dy);if(d<R){if(d<.01){t.x+=t.x<i*K+K/2?-1:1;continue}t.x=qx+dx/d*R;t.y=qy+dy/d*R}}}
  function roule(p,t,ix,iy,v,dt){var n=Math.hypot(ix,iy);if(n>1){ix/=n;iy/=n}if(t.ra>0)v*=1.35;var k=Math.min(1,dt*(p.r.glace?1.9:14));t.vx+=(ix*v-t.vx)*k;t.vy+=(iy*v-t.vy)*k;t.x+=t.vx*dt;t.y+=t.vy*dt;bute(p,t,t.gros?20:RT);
    if(n>.1){var w=Math.atan2(iy,ix),d=ang(w-t.a);if(Math.abs(d)>PI/2)d=ang(d+PI);t.a+=d*Math.min(1,dt*11);t.ch=(t.ch||0)+v*dt}}
  function ang(a){while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a}
  /* l'obus avance et rebondit ; rend faux quand il est fini */
  function vole(p,o,dt,seul){var n=o.x+o.vx*dt,c=cas(p,n,o.y),y;if(c===1||c===2){if(c===2){if(!seul)brise(p,Math.floor((o.y-OY)/K)*NX+Math.floor(n/K));return false}if(o.b--<=0)return false;o.vx=-o.vx;o.r=1;if(!seul)T.bruit(p,'rebond');T.eclats(p,o.x,o.y,'#fff',3,120)}else o.x=n;
    y=o.y+o.vy*dt;c=cas(p,o.x,y);if(c===1||c===2){if(c===2){if(!seul)brise(p,Math.floor((y-OY)/K)*NX+Math.floor(o.x/K));return false}if(o.b--<=0)return false;o.vy=-o.vy;o.r=1;if(!seul)T.bruit(p,'rebond');T.eclats(p,o.x,o.y,'#fff',3,120)}else o.y=y;return true}

  function sim(p,dt){var n=Math.max(1,Math.ceil(dt/.012)),h=dt/n,q;
    p.tk.forEach(function(t){t.mt+=dt;t.cd-=dt;['inv','tr','ra','flash'].forEach(function(k){if(t[k]>0)t[k]-=dt});if(!t.ok&&t.re>0&&(t.re-=dt)<=0)renait(p,t);if(t.ok&&t.bot)pense(p,t,dt)});
    while(n--){p.tk.forEach(function(t){if(!t.ok)return;var i=t.bot?t.bot:p.inp[t.i];if(!i)return;var v=t.bot?TY[t.bot.k].v*(.8+t.bot.s*.3):132;roule(p,t,i.x||0,i.y||0,v,h);
        if(!t.bot){if(i.a!=null)t.ta=i.a;if((i.f||0)!==t.lf||i.h){if(tire(p,t,t.ta)||(i.f||0)!==t.lf&&t.cd<=0)t.lf=i.f||0;else if(t.cd>.2&&!i.h)t.lf=i.f||0}}});
      p.tk.forEach(function(a,i){if(a.ok)p.tk.forEach(function(b,j){if(j<=i||!b.ok)return;var d=Math.hypot(b.x-a.x,b.y-a.y),R=(a.gros?20:RT)+(b.gros?20:RT)+2;if(d<R&&d>0){var e=(R-d)/2,x=(b.x-a.x)/d*e,y=(b.y-a.y)/d*e;a.x-=x;a.y-=y;b.x+=x;b.y+=y;bute(p,a,a.gros?20:RT);bute(p,b,b.gros?20:RT)}})});
      p.ob=p.ob.filter(function(o){o.t+=h;if(!vole(p,o,h)){T.eclats(p,o.x,o.y,'#d8d0c1',5,130);return false}
        for(var i=0;i<p.tk.length;i++){var t=p.tk[i];if(!t.ok||Math.hypot(t.x-o.x,t.y-o.y)>(t.gros?25:19))continue;/* on ne se touche soi-même qu'après un rebond ; entre alliés, rien */if(t.i===o.o?(!o.r||t.bot):t.eq===o.eq&&!p.salon)continue;touche(p,t,o.o);return false}
        for(i=0;i<p.mi.length;i++)if(!p.mi[i].x0&&p.mi[i].t>.8&&Math.hypot(p.mi[i].x-o.x,p.mi[i].y-o.y)<14){p.mi[i].o=o.o;boum(p,p.mi[i]);return false}return true});
      for(q=0;q<p.ob.length;q++)for(var z=q+1;z<p.ob.length;z++){var A=p.ob[q],B=p.ob[z];if(A.o!==B.o&&Math.hypot(A.x-B.x,A.y-B.y)<11){A.m=B.m=1;T.eclats(p,A.x,A.y,'#fff',8,180);T.bruit(p,'rebond')}}p.ob=p.ob.filter(function(o){return !o.m});
      p.mi.forEach(function(m){m.t+=h;if(m.x0||m.t<1)return;p.tk.forEach(function(t){if(t.ok&&!m.x0&&!(t.bot&&t.eq&&m.o!==0&&!p.salon&&p.genre!=='score')&&Math.hypot(t.x-m.x,t.y-m.y)<24)boum(p,m)})});p.mi=p.mi.filter(function(m){return !m.x0})}
    if(p.r.bonus&&(p.bt-=dt)<0){p.bt=7;if(p.bo.length<3){q=libre(p,null,90);p.bo.push({x:cx(q),y:cy(q),k:'trbc'[Math.floor(Math.random()*4)],t:0})}}
    if((p.salon||p.genre==='score')&&p.r.mines&&(p.mt=(p.mt||6)-dt)<0){p.mt=5;if(p.mi.length<p.r.mines)mine(p,null)}
    p.bo=p.bo.filter(function(b){b.t+=dt;return !p.tk.some(function(t){if(!t.ok||Math.hypot(t.x-b.x,t.y-b.y)>30||t.bot&&t.bot.k!=='pilote')return false;if(b.k==='t')t.tr=8;if(b.k==='r')t.ra=8;if(b.k==='b')t.bou=1;if(b.k==='c')t.pv=Math.min(t.px,t.pv+1);T.bruit(p,'bonus');if(!t.bot&&!p.salon&&!p.duo)T.dit(p,{t:'Triple tir !',r:'Turbo !',b:'Bouclier !',c:'Un cœur de plus !'}[b.k],CO.Y);return true})});
    if(p.ph==='jeu')arbitre(p,dt)}
  function renait(p,t){var i;if(t.bot&&t.bot.k==='cible')i=libre(p,t.eq,120);else{var b=-1;DEP.forEach(function(d,k){var v=1e9;p.tk.forEach(function(o){if(o.ok)v=Math.min(v,Math.hypot(o.x-d[0]*K-20,o.y-d[1]*K-20))});if(v>b){b=v;i=d[1]*NX+d[0]}})}t.x=cx(i);t.y=cy(i);t.vx=t.vy=0;t.ok=1;t.pv=t.px;t.inv=t.bot&&t.bot.k==='cible'?0:1.4;t.mt=0;t.re=0;t.tr=t.ra=t.bou=0}
  function arbitre(p,dt){var a=p.tk[0],j=p.tk.filter(function(t){return t.eq===0&&t.ok}),e=p.tk.filter(function(t){return t.eq!==0&&t.ok}),g;
    if(p.genre==='raser'){if(!a.ok)T.fini(p,false,'mort');else if(!e.length)T.fini(p,true)}
    else if(p.genre==='cibles'){if(!e.length)T.fini(p,true);else if(!a.ok)T.fini(p,false,'mort');else if(p.res<=0&&!p.ob.length)T.fini(p,false,'obus')}
    else if(p.genre==='score'){g=p.tk.filter(function(t){return t.sc>=p.but})[0];if(g){p.ga=g.i;T.fini(p,p.duo?true:g===a)}}
    else if(p.genre==='vagues'){if(!j.length)T.fini(p,!!p.libre,'mort');else if(!e.length){if(p.vw==null){p.vw=p.vag?1.4:0;if(p.vag){T.bruit(p,'or');T.dit(p,'Vague '+p.vag+' finie !',CO.Y)}}else if((p.vw-=dt)<=0){p.vw=null;vague(p)}}}
    else if(p.genre==='temps'){if(p.t>=p.lim)T.fini(p,true,'temps')}
    else if(p.genre==='survie'){j=p.tk.filter(function(t){return t.ok});if(j.length<2){p.ga=j[0]?j[0].i:-1;T.fini(p,j[0]===a)}}}
  function vague(p){p.vag=(p.vag||0)+1;var v=p.vag,nj=p.duo?2:1,l=['tour','roul','roul','rapide','mineur','snip','blinde'],k,n=Math.min(7,1+Math.floor(v*.65)+(nj-1)),t=[];for(k=0;k<n;k++)t.push(l[Math.floor(Math.random()*Math.min(l.length,1+v))]);if(v%5===0)t=['boss'].concat(t.slice(0,Math.floor(v/5)));
    p.tk=p.tk.filter(function(t){return t.eq===0});p.sor=[];p.tk.forEach(function(t){if(!t.ok){t.ok=1;t.pv=1;t.inv=1.5;met(t,DEP[t.i?5:0])}else if(v>1&&v%3===1)t.pv=Math.min(3,t.pv+1)});place(p,t)}

  /* ---------- les robots ---------- */
  function voit(p,x,y,X,Y,obus){var d=Math.hypot(X-x,Y-y),n=Math.ceil(d/8),i;for(i=1;i<n;i++){var c=cas(p,x+(X-x)*i/n,y+(Y-y)*i/n);if(c===1||c===2||!obus&&c===3)return false}return true}
  /* un tir qui rebondit : touche-t-il l'ennemi, sans me revenir dessus ? */
  function ricoche(p,t,e,a,b){var o={x:t.x+Math.cos(a)*24,y:t.y+Math.sin(a)*24,vx:Math.cos(a),vy:Math.sin(a),b:b},i,c;for(i=0;i<130;i++){c=cas(p,o.x+o.vx*7,o.y);if(c===2)return false;if(c===1){if(o.b--<=0)return false;o.vx=-o.vx}else o.x+=o.vx*7;c=cas(p,o.x,o.y+o.vy*7);if(c===2)return false;if(c===1){if(o.b--<=0)return false;o.vy=-o.vy}else o.y+=o.vy*7;if(Math.hypot(o.x-e.x,o.y-e.y)<15)return true}return false}
  /* la prochaine case vers le but, en contournant */
  function chemin(p,t,gx,gy){var s=Math.floor((gy-OY)/K)*NX+Math.floor(gx/K),m=Math.floor((t.y-OY)/K)*NX+Math.floor(t.x/K),vu=new Int16Array(NX*NY).fill(-1),f=[s],k=0;vu[s]=s;p.mi.forEach(function(q){var i=Math.floor((q.y-OY)/K)*NX+Math.floor(q.x/K);if(i!==s&&i!==m)vu[i]=-2});while(k<f.length){var c=f[k++];if(c===m)break;var x=c%NX;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var X=x+d[0],n=c+d[0]+d[1]*NX;if(X<0||X>=NX||n<0||n>=NX*NY||vu[n]!==-1||p.k[n])return;vu[n]=c;f.push(n)})}var n=vu[m];if(n<0)return null;/* on vise le milieu de la case, puis la suivante */if(n!==m&&vu[n]>=0&&vu[n]!==n&&Math.hypot(cx(n)-t.x,cy(n)-t.y)<14)n=vu[n];return [cx(n),cy(n)]}
  function pense(p,t,dt){var B=t.bot,Y=TY[B.k],s=B.s,e=null,bd=1e9;if(B.k==='cible')return;t.gros=Y.gros;p.tk.forEach(function(o){if(o.ok&&o.eq!==t.eq){var d=Math.hypot(o.x-t.x,o.y-t.y)*(voit(p,t.x,t.y,o.x,o.y,1)?.5:1);if(d<bd){bd=d;e=o}}});
    B.tir-=dt;B.th-=dt;if(!e){B.x=B.y=0;return}var dist=Math.hypot(e.x-t.x,e.y-t.y),v=voit(p,t.x,t.y,e.x,e.y,1),vo=Y.vo||VO;
    if(B.th<=0){B.th=.22+Math.random()*.2;B.er=(Math.random()+Math.random()-1)*(1-s)*.5;B.go=null;
      if(Y.v){var but=null;if(B.k==='pilote')p.bo.forEach(function(b){if(Math.hypot(b.x-t.x,b.y-t.y)<300)but=b});
        if(!but&&v&&dist<(B.k==='pilote'?300:260)){/* de face : on tourne autour */if(Math.random()<.25||!B.w)B.w=Math.random()<.5?1:-1;var a=Math.atan2(e.y-t.y,e.x-t.x)+B.w*1.5+(dist<130?B.w*.9:0);B.go=[t.x+Math.cos(a)*80,t.y+Math.sin(a)*80]}
        else B.go=chemin(p,t,but?but.x:e.x,but?but.y:e.y);
        if(Math.random()<(.4-s*.35)&&!but)B.go=null}
      /* un tir à rebond pour ceux qui savent */
      B.ric=null;if(!v&&(B.k==='snip'||B.k==='pilote'&&s>.4||s>.8&&Math.random()<.4))for(var i=0;i<14;i++){var q=Math.random()*2*PI;if(ricoche(p,t,e,q,Y.reb||p.r.reb||1)){B.ric=q;break}}}
    B.x=B.y=0;if(B.go){var dx=B.go[0]-t.x,dy=B.go[1]-t.y,d=Math.hypot(dx,dy);if(d>4){B.x=dx/d;B.y=dy/d}}
    /* on esquive l'obus qui arrive */
    if(Y.v&&s>.3)p.ob.forEach(function(o){if(o.o===t.i&&!o.r||o.eq===t.eq&&o.o!==t.i&&!p.salon)return;var rx=t.x-o.x,ry=t.y-o.y,V=Math.hypot(o.vx,o.vy),u=(rx*o.vx+ry*o.vy)/V;if(u<0||u>V*(.25+s*.4))return;var c=(rx*o.vy-ry*o.vx)/V;if(Math.abs(c)<30){var g=c>=0?1:-1;B.x=o.vy/V*g;B.y=-o.vx/V*g}});
    /* pas sur les mines */
    p.mi.forEach(function(m){if(m.o===t.i&&m.t<1)return;var d=Math.hypot(m.x-t.x,m.y-t.y);if(d<48&&(B.x*(m.x-t.x)+B.y*(m.y-t.y))>0){var g=Math.random()<.5?1:-1,x=B.x;B.x=-B.y*g;B.y=x*g}});
    if(Y.mine&&p.mi.length<9&&Math.random()<dt*.3&&dist>90)mine(p,t);
    var av=dist/vo*s*.9,w=B.ric!=null?B.ric:Math.atan2(e.y+e.vy*av-t.y,e.x+e.vx*av-t.x)+B.er,D=ang(w-t.ta);t.ta+=Math.max(-dt*(2.6+s*5),Math.min(dt*(2.6+s*5),D));
    if(B.tir<=0&&Math.abs(D)<.12&&(v&&dist<(p.r.nuit?380:900)||B.ric!=null)&&!(e.inv>.4)){if(tire(p,t,t.ta))B.tir=Y.cad*(1.35-s*.6)*(.7+Math.random()*.6);B.ric=null}}

  /* ---------- dessin ---------- */
  function sol(g,p){var c=p.c,n=p.r.nuit?-.4:0,i,x,y;g.fillStyle=Q.nuance(c,n+.1);g.fillRect(-60,-60,1080,620);g.fillStyle=Q.nuance(c,n+.04);for(y=0;y<NY;y++)for(x=y%2;x<NX;x+=2)g.fillRect(x*K,OY+y*K,K,K);
    if(p.r.glace){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;g.beginPath();for(i=0;i<26;i++){x=(i*197)%920;y=(i*89)%460;g.moveTo(x+30,y);g.lineTo(x,y+30)}g.stroke()}
    (p.tr||[]).forEach(function(q){circ(g,q[0],q[1],24,'rgba(20,18,16,.22)');circ(g,q[0]+8,q[1]-6,13,'rgba(20,18,16,.18)')})}
  function murs(g,p){for(var i=0;i<p.k.length;i++){var v=p.k[i],x=cx(i)-20,y=cy(i)-20;if(!v)continue;
      if(v===3){g.fillStyle=p.r.nuit?'#16335c':'#2b78b8';g.fillRect(x,y,K,K);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;g.beginPath();var q=Math.sin(p.h*1.6+i)*5;g.moveTo(x+9+q,y+13);g.lineTo(x+20+q,y+13);g.moveTo(x+19-q,y+28);g.lineTo(x+31-q,y+28);g.stroke()}
      else if(v===1){g.fillStyle='rgba(20,18,16,.25)';g.fillRect(x+3,y+6,K,K)}}
    for(i=0;i<p.k.length;i++){v=p.k[i];x=cx(i)-20;y=cy(i)-20;if(v===1){g.fillStyle='#3d372f';g.fillRect(x,y,K,K);g.fillStyle='#6f665a';g.fillRect(x,y,K,K-9);g.fillStyle='#857b6d';g.fillRect(x+3,y+3,K-6,3)}
      else if(v===2){box(g,x+3,y+4,K-6,K-5,4,'#7a4e1c');box(g,x+3,y+2,K-6,K-8,4,'#c98a3a');g.strokeStyle='#8f5d22';g.lineWidth=3;g.beginPath();g.moveTo(x+8,y+7);g.lineTo(x+K-8,y+K-11);g.moveTo(x+K-8,y+7);g.lineTo(x+8,y+K-11);g.stroke()}}}
  function char(g,p,t){var s=t.gros?1.5:1.14,c=t.flash>0?'#fff':t.c;if(t.inv>0&&!t.bot&&Math.sin(p.h*30)<-.2)return;
    if(t.bot&&t.bot.k==='cible'){circ(g,t.x,t.y+3,17,'rgba(20,18,16,.3)');circ(g,t.x,t.y,17,'#fff');circ(g,t.x,t.y,12.5,CO.R);circ(g,t.x,t.y,8,'#fff');circ(g,t.x,t.y,4,CO.R);return}
    g.save();g.translate(t.x,t.y+3);g.rotate(t.a);g.scale(s,s);box(g,-17,-15,34,30,5,'rgba(20,18,16,.28)');g.restore();
    g.save();g.translate(t.x,t.y);g.rotate(t.a);g.scale(s,s);[-15,8].forEach(function(y){box(g,-17,y,34,7,3,'#1b1815');g.fillStyle='#5a5248';var o=(t.ch||0)/1%8;for(var i=-2;i<3;i++){var x=i*8-((o+800)%8)+4;if(x>-16&&x<14)g.fillRect(x,y+1,3,5)}});box(g,-15,-10,30,20,4,c);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(-13,-9,26,3);g.fillStyle='rgba(20,18,16,.25)';g.fillRect(-15,-5,4,10);g.restore();
    g.save();g.translate(t.x,t.y);g.rotate(t.ta);g.scale(s,s);var r=cl(1-(.32-t.cd)/.12)*4*(t.cd>.1?1:0);box(g,2-r,-4,24,8,2,'#1b1815');box(g,20-r,-5,7,10,2,'#1b1815');circ(g,0,0,9.5,'#1b1815');circ(g,0,0,7.5,Q.nuance(c,.18));if(t.tr>0){box(g,2,-10,16,4,1,'#1b1815');box(g,2,6,16,4,1,'#1b1815')}g.restore();
    if(t.bou>0)ring(g,t.x,t.y,26+Math.sin(p.h*6),3,'#8fd0ff')}
  function mineD(g,p,m){var a=m.t<1?.5:1;g.globalAlpha=a;circ(g,m.x,m.y+2,11,'rgba(20,18,16,.3)');circ(g,m.x,m.y,10,'#2a2622');circ(g,m.x,m.y,6,'#4a443c');circ(g,m.x,m.y,3.5,Math.sin(p.h*7+m.x)>0?CO.R:'#7a1c0e');g.globalAlpha=1}
  function bonusD(g,p,b,v){T.droit(g,v,b.x,b.y,function(g){var z=U.bo(cl(b.t/.3));g.scale(z,z);box(g,-15,-13,30,30,8,'rgba(20,18,16,.3)');box(g,-15,-15,30,30,8,{t:'#e2361b',r:'#f07a1a',b:'#2f7fe0',c:'#fff'}[b.k]);if(b.k==='c')Q.coeur(g,0,0,9,CO.R);g.fillStyle='#fff';if(b.k==='t')[-8,-2,4].forEach(function(x){box(g,x,-8,4,16,2,'#fff')});if(b.k==='r'){g.beginPath();g.moveTo(3,-10);g.lineTo(-7,2);g.lineTo(-1,2);g.lineTo(-3,10);g.lineTo(7,-2);g.lineTo(1,-2);g.fill()}if(b.k==='b'){g.beginPath();g.moveTo(0,-9);g.lineTo(8,-6);g.quadraticCurveTo(8,5,0,10);g.quadraticCurveTo(-8,5,-8,-6);g.fill()}})}
  function peint(p,g,LW,LH,nu){g.fillStyle=Q.nuance(p.c,p.r.nuit?-.6:-.35);g.fillRect(0,0,LW,LH);if(p.live)p.onde=(p.onde||[]);var m0=p.salon?p.tk[p.moi]:p.tk[0];
    T.vue(g,LW,LH,nu,function(g,v){g.save();g.beginPath();g.rect(0,OY,W,NY*K);g.clip();sol(g,p);murs(g,p);p.mi.forEach(function(m){mineD(g,p,m)});p.bo.forEach(function(b){bonusD(g,p,b,v)});p.tk.forEach(function(t){if(t.ok)char(g,p,t)});
      p.ob.forEach(function(o){var a=Math.atan2(o.vy,o.vx);g.save();g.translate(o.x,o.y);g.rotate(a);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-20,-2,14,4);box(g,-7,-4,13,8,4,'#141210');box(g,-1,-3,6,6,3,o.r?CO.Y:'#fff');g.restore()});
      (p.onde||[]).forEach(function(o){var k=cl((p.h-(o.h=o.h||p.h))/.35);g.globalAlpha=1-k;ring(g,o.x,o.y,20+k*50,8*(1-k)+1,'#ffe08a');g.globalAlpha=1});if(p.onde)p.onde=p.onde.filter(function(o){return p.h-o.h<.35});
      if(p.r.nuit&&p.ph!=='finit'&&m0){g.save();g.beginPath();g.rect(0,OY,W,NY*K);/* les phares, et une lueur autour des obus */p.tk.forEach(function(t){if(!t.ok||!(t===m0||t.eq===m0.eq&&!p.salon||p.duo))return;g.moveTo(t.x+62*Math.cos(t.ta+.42),t.y+62*Math.sin(t.ta+.42));g.arc(t.x,t.y,62,t.ta+.42,t.ta-.42,false);g.lineTo(t.x+330*Math.cos(t.ta-.42),t.y+330*Math.sin(t.ta-.42));g.arc(t.x,t.y,330,t.ta-.42,t.ta+.42,false);g.closePath()});g.clip('evenodd');g.fillStyle='rgba(12,11,26,.93)';g.fillRect(0,OY,W,NY*K);g.restore();p.ob.forEach(function(o){circ(g,o.x,o.y,9,'rgba(255,224,138,.35)');circ(g,o.x,o.y,4,'#ffe08a')})}
      T.peintFx(p,g);g.restore();
      /* la mire, le nom et les cœurs */
      p.tk.forEach(function(t){if(!t.ok||nu)return;if(p.r.nuit&&t!==m0&&!p.duo)return;var haut=t.gros?36:27,x=t.x-(v?haut:0),y=t.y-(v?0:haut);if(t.px>1&&(t.bot||p.salon||p.duo)&&t.bot!==0)T.droit(g,v,x,y,function(g){var w=Math.max(26,t.px*7);if(t.bot||p.salon||p.duo){box(g,-w/2-2,-4,w+4,8,3,'#141210');box(g,-w/2,-2,w*t.pv/t.px,4,2,t.eq&&!p.salon&&!p.duo?CO.R:'#5fd08a')}});
        if(p.salon||p.duo&&t.mt<4&&p.t<4)T.droit(g,v,t.x-(v?haut+15:0),t.y-(v?0:haut+15),function(g){g.font='700 14px "Inter Tight", system-ui, sans-serif';var w=g.measureText(t.n).width+12;box(g,-w/2,-10,w,20,6,'rgba(20,18,16,.8)');lab(g,t.n,0,1,14,'#fff')})});
      if(p.live&&!p.duo&&m0&&m0.ok&&MS&&p.ph==='jeu'){var x=MS[0],y=MS[1];ring(g,x,y,12,2.5,'#fff');circ(g,x,y,2.5,'#fff');g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.setLineDash([5,9]);g.beginPath();g.moveTo(m0.x+Math.cos(m0.ta)*32,m0.y+Math.sin(m0.ta)*32);var l=Math.max(32,Math.hypot(x-m0.x,y-m0.y)-14);g.lineTo(m0.x+Math.cos(m0.ta)*l,m0.y+Math.sin(m0.ta)*l);g.stroke();g.setLineDash([])}});
    /* le stick au doigt */
    if(p.live&&!nu&&p.C)for(var i in TO){var o=TO[i];if(!o.b)continue;g.globalAlpha=.5;ring(g,o.x0,o.y0,44,4,'#fff');circ(g,o.x0+o.dx*40,o.y0+o.dy*40,20,'#fff');g.globalAlpha=1}
    if(nu)return;var a=p.tk[0],L=p.L,c=null,d=null,re=p.lim?Math.ceil(Math.max(0,p.lim-(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||p.lim))):0;
    if(p.genre==='raser'){var n=p.tk.filter(function(t){return t.eq&&t.ok}).length;c=[n+' tank'+(n>1?'s':''),'#3a342c',CO.Y];d={v:a.pv*a.ok,sur:3}}
    else if(p.genre==='cibles'){n=p.tk.filter(function(t){return t.eq&&!t.ok}).length;c=[n+' / '+L.nb,'#3a342c',CO.Y];d={e:p.res>=L.k3?3:p.res>=L.k2?2:1,t:p.res+' obus'}}
    else if(p.genre==='vagues'){c=['Vague '+(p.vag||1),'#3a342c',CO.Y];d={v:a.pv*a.ok,sur:3}}
    else if(p.genre==='temps'&&!p.salon){if(p.tk.length>2){c=null;d=Q.duree(re)}else{c=[a.sc,'#3a342c',CO.Y];d=Q.duree(re)}}
    else if(p.genre==='score')d=L?{e:p.tk[1].sc<1?3:p.tk[1].sc<2?2:1}:'Premier à '+p.but;else d=re?Q.duree(re):null;
    T.haut(p,g,LW,c,d);if(!c){var l=p.tk,w=LW<700?Math.min(60,(LW-270)/l.length+20):62,x0=LW/2-l.length*w/2+(LW<700?16:0);l.forEach(function(s,i){g.globalAlpha=s.ok||p.genre!=='survie'?1:.35;box(g,x0+i*w+1,8,w-2,40,8,s.c);if(p.genre==='survie'){Q.coeur(g,x0+i*w+w/2-10,28,8,'#fff');big(g,s.pv*s.ok,x0+i*w+w/2+12,29,24,'#fff')}else big(g,s.sc,x0+i*w+w/2,29,26,'#fff');g.globalAlpha=1})}}
  function nomT(p,i){var t=p.tk[i];return t?t.n||(i?'Robot':'Toi'):'?'}
  var WHY={mort:'Ton tank est détruit',obus:'Tu n\'as plus d\'obus',temps:'Temps écoulé !'};
  function annFin(p){if(p.duo&&p.genre==='score')return [nomT(p,p.ga)+' gagne !',''];if(p.genre==='vagues')return ['Vague '+p.vag,p.duo?'Vos deux tanks sont détruits':WHY.mort];if(p.genre==='temps')return ['Temps écoulé !',''];return [p.ok?p.genre==='raser'||p.genre==='cibles'?'Réussi !':'Tu gagnes !':'Perdu',p.ok?'':WHY[p.why]||(p.ga>0?nomT(p,p.ga)+' gagne !':'')]}

  /* ---------- parties ---------- */
  var A,film={},MI={cibles:{c:'#b5803a',r:{},g:'temps'},mines:{c:'#8a6a2c',r:{mines:12},g:'vagues'},nuit:{c:'#3a3472',r:{nuit:1},g:'vagues'},melee:{c:'#a5301c',r:{cai:6,bonus:1},g:'temps'}},NOMM={cibles:'Tir aux cibles',mines:'Champ de mines',nuit:'Dans le noir',melee:'La mêlée'};
  function joueur(p,live,o){var t=live?tank(p,Object.assign({n:'Toi'},o)):robot(p,'pilote',1,Object.assign({eq:0,c:COL[0]},o));met(t,DEP[t.i]);return t}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],s=D.s,p,i,rnd=T.hasard(Math.floor(Math.random()*1e9));
    if(q==='niveau'){var r=x.r;p=mk({r:r,mur:x.mur,rnd:T.hasard(r.g),s:x.s,genre:x.t==='duel'?'score':x.t,but:3,res:x.ob||0,regle:x.t==='cibles'?'Chaque obus compte, sers-toi des rebonds':x.t==='duel'?'Le premier à 3 points gagne':x.i%PM===11?'Le gros tank a sept cœurs':REG[cleR(r)]});joueur(p,live);if(x.t==='cibles'){p.tk[0].pv=p.tk[0].px=1;for(i=0;i<x.nb;i++)place(p,['cible'])}else if(x.t==='duel'){robot(p,'pilote',Math.max(.1,x.s*.9),{n:x.rob,pv:1,c:COL[1]});p.tk[0].pv=p.tk[0].px=1;met(p.tk[1],DEP[1])}else{place(p,x.tr);if(x.boss)p.tk.forEach(function(t){if(t.bot&&t.bot.k==='boss')t.pv=t.px=4+Math.round(x.d*3),p.regle='Le gros tank a '+t.px+' cœurs'})}return p}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];p=mk({c:M.c,r:Object.assign({bonus:1},M.r,{nuit:0}),rnd:rnd,genre:'temps',lim:99});for(i=0;i<4;i++){robot(p,'pilote',.7,{eq:i,c:COL[i],pv:3});met(p.tk[i],DEP[i])}return p}
    if(q==='mini'){var m=MI[x];p=mk({c:m.c,titre:NOMM[x],r:Object.assign({},m.r),rnd:rnd,genre:m.g,s:s,libre:1,lim:m.g==='temps'?x==='cibles'?60:90:0,rec:rec(x,d),regle:{cibles:'Touche un maximum de cibles en une minute',mines:REG.mines+' pour les faire sauter',nuit:REG.nuit,melee:'90 secondes contre trois robots, chacun pour soi'}[x]});joueur(p,live);
      if(x==='cibles')for(i=0;i<4;i++)place(p,['cible']);if(x==='melee'){p.tk[0].pv=p.tk[0].px=live?2:3;for(i=1;i<4;i++){robot(p,'pilote',s*.85,{eq:i,c:COL[i],n:Q.ROB[(d*2+i)%10],pv:2});met(p.tk[i],DEP[i])}}else if(m.g==='vagues')vague(p);return p}
    var c=WO[[0,2,3,6][Math.floor(Math.random()*4)]].c,B={c:c,rnd:rnd,s:s};
    if(x==='vagues'||x==='coop'){p=mk(Object.assign(B,{titre:x==='coop'?'En équipe':'Les vagues',r:{bonus:1,cai:4},genre:'vagues',libre:1,duo:x==='coop'?1:0,loc:x==='coop'?[0,1]:[0],rec:rec(x,d),regle:x==='coop'?'Tenez le plus de vagues possible, à deux':'Tiens le plus de vagues possible'}));joueur(p,1,{n:x==='coop'?'Vert':'Toi'});if(x==='coop'){tank(p,{n:'Bleu',c:COL[2]});met(p.tk[1],DEP[5])}vague(p);return p}
    p=mk(Object.assign(B,x==='bot'?{titre:'Contre '+Q.BOT[d],regle:'Le premier à 5 points gagne',but:5,r:{bonus:1,cai:5},genre:'score'}:{titre:'2 joueurs',regle:'Le premier à 5 points gagne',but:5,duo:1,loc:[0,1],r:{bonus:1,cai:5},genre:'score'}));joueur(p,1,{n:x==='bot'?'Toi':'Vert',pv:2});if(x==='bot')robot(p,'pilote',.08+s*.92,{n:Q.BOT[d],c:COL[1],pv:2});else tank(p,{eq:1,n:'Bleu',c:COL[2],pv:2});met(p.tk[1],DEP[1]);return p}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')}
  var UN={vagues:'vague',coop:'vague',mines:'vague',nuit:'vague',cibles:'cible',melee:'tank'};
  function rec(k,d){var b=PP.store('ag-tanks-'+cle(k,d));return b?UN[k]==='vague'?'vague '+b:b+' '+UN[k]+(b>1?'s':''):''}
  function bilan(C,p,q,k){var d=A.diff(),a=p.tk[0],v,nb;
    if(k==='duo')return {t:nomT(p,p.ga)+' gagne !',h:Q.stats([[a.sc,'vert'],[p.tk[1].sc,'bleu']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,'bot',DIF[d],d,p.ok,'Tanks');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[a.sc+' – '+p.tk[1].sc,'points'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    if(p.genre==='vagues'){var t=a.sc+(p.duo?p.tk[1].sc:0);nb=C.best(cle(k,d),p.vag);if(t)Q.gagne(Math.min(15,Math.ceil(t/2)),'tanks détruits');return {t:'Vague '+p.vag+' !',h:Q.stats([[t,'tanks détruits'],[Q.duree(p.tf),'temps']])+Q.record(nb,rec(k,d)),ok:!!nb,v:p.vag>=6}}
    nb=a.sc>0&&C.best(cle(k,d),a.sc);if(a.sc)Q.gagne(Math.min(12,Math.floor(a.sc/2)),'points à Tanks');return {t:a.sc+' '+UN[k]+(a.sc>1?'s':'')+' !',h:Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:a.sc>=12}}

  /* ---------- commandes ---------- */
  var KE={},MS=null,TO={},FI=[0,0],AU=[0,0],TA=[null,null];
  var CODE={KeyW:[0,0,-1],KeyZ:[0,0,-1],KeyS:[0,0,1],KeyA:[0,-1,0],KeyQ:[0,-1,0],KeyD:[0,1,0],ArrowUp:[1,0,-1],ArrowDown:[1,0,1],ArrowLeft:[1,-1,0],ArrowRight:[1,1,0]};
  /* sans souris : le canon suit la marche, et se cale sur l'ennemi le plus proche dans cette direction */
  function aide(p,t,a){var b=a,bd=.5;p.tk.forEach(function(e){if(!e.ok||e===t||e.eq===t.eq&&!p.salon)return;var w=Math.atan2(e.y-t.y,e.x-t.x),d=Math.abs(ang(w-a));if(d<bd&&voit(p,t.x,t.y,e.x,e.y,1)){bd=d;b=w}});return b}
  function entree(C,p){return p.loc.map(function(i,j){var t=p.tk[i],x=0,y=0,k,o,tir=0;for(k in KE){var q=CODE[k];if(q&&KE[k]&&(!p.duo||q[0]===j)){x+=q[1];y+=q[2]}}x=Math.sign(x);y=Math.sign(y);for(k in TO){o=TO[k];if(o.b&&(!p.duo||o.j===j)){x=o.dx;y=o.dy}}
      if(KE.f0&&j===0||KE.f1&&(j===1||!p.duo))tir=1;var d=T.dir(C,x,y),a=t?t.ta:0;if(t){if(TA[j]){a=Math.atan2(TA[j][1]-t.y,TA[j][0]-t.x);if(p.h>TA[j][2])TA[j]=null}else if(MS&&!p.duo)a=Math.atan2(MS[1]-t.y,MS[0]-t.x);else{if(d[0]||d[1])AU[j]=Math.atan2(d[1],d[0]);else if(AU[j]==null)AU[j]=t.ta;a=aide(p,t,AU[j])}}
      return {x:+d[0].toFixed(2),y:+d[1].toFixed(2),a:+a.toFixed(2),f:FI[j],h:tir||KE.ms&&!p.duo?1:0}})}
  function ic(h){return '<svg class="ic-tk" viewBox="0 0 32 28" aria-hidden="true">'+h+'</svg>'}
  var TK='<path d="M3 20.500A3.500 3.500 0 0 1 6.500 17h19a3.500 3.500 0 0 1 0 7h-19A3.500 3.500 0 0 1 3 20.500z"/><path d="M9 10.500h11a1.500 1.500 0 0 1 1.500 1.500v3.500h-14V12A1.500 1.500 0 0 1 9 10.500z"/><path d="M22 11h8v3h-8z"/>',ICO={vagues:ic(TK+'<circle class="o" cx="27" cy="6" r="2.200"/>'),coop:ic('<g transform="translate(-1 -7) scale(.75)">'+TK+'</g><g transform="translate(8 8) scale(.75)">'+TK+'</g>')};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',tkS=function(x,y,c){return '<path class="'+c+'" d="M'+x+' '+(y+8)+'h20v8h-20zM'+(x+4)+' '+y+'h10v7h-10zM'+(x+14)+' '+(y+1)+'h9v4h-9z"/>'};
  A=T.jeu({id:'tanks',nom:'Tanks',px:'tk',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:75,
    cartes:[{k:'bot',n:'Contre le robot',d:'Le premier à 5 points',ico:Q.ICO.bot},{k:'vagues',n:'Les vagues',d:'De plus en plus de tanks',ico:ICO.vagues},{k:'duo',n:'2 joueurs',d:'Même clavier, le premier à 5 points',ico:Q.ICO.duo},{k:'coop',n:'En équipe',d:'À deux contre les vagues',ico:ICO.coop}],
    recs:function(C){var d=A?A.diff():0,v=rec('vagues',d),c=rec('coop',d);return {bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d],vagues:v?'Record : '+v:'',coop:c?'Record : '+c:''}},
    titre:'Mini-jeux',minis:[{k:'cibles',n:NOMM.cibles,d:'Un maximum de cibles en une minute'},{k:'mines',n:NOMM.mines,d:'Des vagues de tanks sur un terrain miné'},{k:'nuit',n:NOMM.nuit,d:'Tu ne vois que devant tes phares'},{k:'melee',n:NOMM.melee,d:'90 secondes contre trois robots'}],
    rec:function(C,k){var r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>Conduis ton tank avec <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches, vise avec la souris et clique pour tirer. Au doigt, glisse pour rouler et touche l\'endroit où tu veux tirer.</p><p>Les obus rebondissent sur les murs : tu peux toucher un tank caché, mais ton propre obus peut aussi te revenir dessus. Un obus en arrête un autre.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Tanks. On joue de 2 à 6, et le chef choisit la règle.</p>',
    fait:fait,bilan:bilan,vide:function(){KE={};TO={};TA=[null,null]},
    etoiles:function(p){var L=p.L;return L.t==='cibles'?(p.res>=L.k3?3:p.res>=L.k2?2:1):L.t==='duel'?Math.max(1,3-p.tk[1].sc):Math.max(1,Math.min(3,p.tk[0].pv))},
    stats:function(p){var L=p.L,a=p.tk[0];return L.t==='cibles'?[[p.res,'obus gardés'],[L.k3,'pour 3 étoiles']]:L.t==='duel'?[[a.sc+' – '+p.tk[1].sc,'points']]:[[a.pv*a.ok,'cœurs'],[Q.duree(p.tf),'temps']]},rate:function(p){return p.L.t==='duel'?'Le robot a gagné le duel':WHY[p.why]||''},
    touches:function(p){return p.duo?'Vert : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> et <kbd>Espace</kbd> · bleu : les flèches et <kbd>Entrée</kbd> · au doigt : chacun sa moitié':'<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches : rouler · souris : viser · clic ou <kbd>Espace</kbd> : tirer · au doigt : glisse pour rouler, touche pour tirer'},
    touche:function(p,c,on){if(CODE[c]){KE[c]=on?1:0;return}if(c==='Space'){KE.f0=on?1:0;if(on)FI[0]=(FI[0]+1)%1000}if(c==='Enter'||c==='NumpadEnter'){KE.f1=on?1:0;if(on){var j=p.duo?1:0;FI[j]=(FI[j]+1)%1000}}},
    pointe:function(p,t,x,y,e,C){var q=T.dans(C,x,y),i=e.pointerId;if(e.pointerType==='mouse'){MS=q;if(t==='down'&&e.button!==2){KE.ms=1;FI[0]=(FI[0]+1)%1000}if(t==='up')KE.ms=0;return}
      if(t==='down'){MS=null;if(e.preventDefault)e.preventDefault();TO[i]={x0:x,y0:y,dx:0,dy:0,t:p.h,q:q,j:p.duo&&q[0]>W/2?1:0};return}var o=TO[i];if(!o)return;
      if(t==='up'){delete TO[i];if(!o.b&&p.h-o.t<.45&&p.ph==='jeu'){TA[o.j]=[q[0],q[1],p.h+.25];FI[o.j]=(FI[o.j]+1)%1000}return}
      var dx=x-o.x0,dy=y-o.y0,d=Math.hypot(dx,dy);if(d>14)o.b=1;if(o.b&&d>4){if(d>58){o.x0+=dx/d*(d-58);o.y0+=dy/d*(d-58)}o.dx=dx/Math.max(d,30);o.dy=dy/Math.max(d,30)}},
    entree:entree,
    salon:{titre:'Tanks entre potes',modes:{melee:['La mêlée','90 secondes, un point par tank détruit',SV+tkS(3,9,'a')+tkS(36,9,'c')+'</svg>'],survie:['Dernier debout','3 cœurs chacun, le dernier tank gagne',SV+tkS(20,3,'a')+'<path class="b d" d="M8 27h48v4H8z"/></svg>'],mines:['Terrain miné','La mêlée, avec des mines partout',SV+tkS(4,9,'a')+'<circle class="b d" cx="46" cy="20" r="8"/><circle class="a" cx="46" cy="20" r="3"/></svg>'],nuit:['Dans le noir','La mêlée, chacun voit devant ses phares',SV+tkS(3,9,'a')+'<path class="b" d="M30 14L62 3v26z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'b',l:'Bonus',v:[[1,'Avec'],[0,'Sans']]}],reg:{m:'melee',N:3,b:1}},
    sm:{max:6,chef:1,fait:function(m,moi){var M=m.R.m,p=mk({r:{cai:5,bonus:m.R.b,mines:M==='mines'?9:0,nuit:M==='nuit'?1:0,eau:m.w%3===2?2:0},mur:6,rnd:T.hasard(m.g),genre:M==='survie'?'survie':'temps',lim:M==='survie'?0:90,regle:{melee:'Un point par tank détruit, le meilleur gagne la manche',survie:'Le dernier tank debout gagne la manche',mines:REG.mines,nuit:REG.nuit}[M]});m.ids.forEach(function(i,k){tank(p,{eq:k,n:m.noms[i],id:i,c:Q.couleur(i),pv:M==='survie'?3:2});met(p.tk[k],DEP[k])});return p},
      propre:function(i){function n(v,m){v=+v;return isFinite(v)?Math.max(-m,Math.min(m,v)):0}return {x:n(i.x,1),y:n(i.y,1),a:n(i.a,7),f:n(i.f,1000)|0,h:i.h?1:0}},
      photo:function(p){return {t:+p.t.toFixed(2),k:p.tk.map(function(t){return [Math.round(t.x),Math.round(t.y),+t.a.toFixed(2),+t.ta.toFixed(2),t.pv,t.ok,t.sc,(t.inv>0?1:0)+(t.tr>0?2:0)+(t.ra>0?4:0)+(t.bou>0?8:0)]}),o:p.ob.map(function(o){return [o.id,Math.round(o.x),Math.round(o.y),Math.round(o.vx),Math.round(o.vy),o.b,o.o,o.r||0]}),m:p.mi.map(function(m){return [m.x,m.y,m.t>1?9:0]}),b:p.bo.map(function(b){return [b.x,b.y,b.k]}),c:p.cas}},
      lit:function(p,x){if(Math.abs(p.t-x.t)>.4)p.t=x.t;x.k.forEach(function(q,i){var t=p.tk[i];if(!t)return;if(t.ok&&!q[5]){T.eclats(p,t.x,t.y,CO.Y,14,300);T.eclats(p,t.x,t.y,t.c,16,240);T.secoue(p,i===p.moi?10:4);p.tr=(p.tr||[]).concat([[t.x,t.y]]).slice(-14)}else if(q[4]<t.pv){t.flash=.25;if(i===p.moi)T.secoue(p,8)}if(!t.ok&&q[5]){t.x=q[0];t.y=q[1];t.mt=0}t.X=q[0];t.Y=q[1];t.A=q[2];if(i!==p.moi)t.TA=q[3];t.pv=q[4];t.ok=q[5];t.sc=q[6];var f=q[7];t.inv=f&1?.2:0;t.tr=f&2?.2:0;t.ra=f&4?.2:0;t.bou=f&8?1:0});
        p.ob=x.o.map(function(q){return {id:q[0],x:q[1],y:q[2],vx:q[3],vy:q[4],b:q[5],o:q[6],r:q[7],t:1}});p.mi=x.m.map(function(m){return {x:m[0],y:m[1],t:m[2]}});p.bo=x.b.map(function(b){var o=p.bo.filter(function(z){return z.x===b[0]&&z.y===b[1]})[0];return {x:b[0],y:b[1],k:b[2],t:o?o.t:0}});x.c.slice(p.cas.length).forEach(function(i){p.k[i]=0;T.eclats(p,cx(i),cy(i),'#c98a3a',12,190);p.cas.push(i)})},
      /* chez un invité : son tank roule tout de suite, puis revient doucement vers la position du chef */
      lisse:function(p,dt){p.tk.forEach(function(t,i){t.mt+=dt;t.cd-=dt;if(t.flash>0)t.flash-=dt;if(!t.ok||t.X==null)return;if(i===p.moi){var q=p.inp[i];if(q){roule(p,t,q.x,q.y,132,dt);t.ta=q.a}var d=Math.hypot(t.X-t.x,t.Y-t.y),k=d>70?1:Math.min(1,dt*(q&&(q.x||q.y)?d>26?5:1.2:6));t.x+=(t.X-t.x)*k;t.y+=(t.Y-t.y)*k}else{k=Math.min(1,dt*16);t.ch=(t.ch||0)+Math.hypot(t.X-t.x,t.Y-t.y)*k;t.x+=(t.X-t.x)*k;t.y+=(t.Y-t.y)*k;t.a+=ang(t.A-t.a)*k;t.ta+=ang(t.TA-t.ta)*k}});p.bo.forEach(function(b){b.t+=dt});p.ob=p.ob.filter(function(o){return vole(p,o,dt,1)})},
      part:function(p,i){var t=p.tk[i];if(t){t.ok=0;t.re=0;t.sc=0;t.parti=1;(p.sor=p.sor||[]).push(i)}},
      classe:function(p){var l,q;if(p.genre==='temps'){l=p.tk.slice().sort(function(a,b){return b.sc-a.sc});q=T.points(l.map(function(t){return t.id}));l.forEach(function(t,i){if(i&&t.sc===l[i-1].sc)q[i].pt=q[i-1].pt;if(!t.sc)q[i].pt=0});return q}
        l=p.tk.filter(function(t){return t.ok}).map(function(t){return t.i}).concat(p.sor||[]).filter(function(v,i,a){return a.indexOf(v)===i});q=T.points(l.map(function(i){return p.tk[i].id}));if(!p.tk.some(function(t){return t.ok}))q.forEach(function(x){x.pt=Math.max(0,x.pt-1)});return q}}});
  /* le curseur du navigateur laisse la place à la mire */
  document.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&e.target&&e.target.tagName==='CANVAS'&&e.target.closest&&e.target.closest('#v-tanks'))e.target.style.cursor='crosshair'});
})();
