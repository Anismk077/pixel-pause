/* Pixel Pause — Labyrinthe (refait le 01/01/2027) : les règles, sans aucune image.
   PP_LABY.neuf(K, graine) fabrique un labyrinthe S (toujours le même avec la même graine), PP_LABY.pas(S, dt) le fait vivre,
   PP_LABY.robot(S, dt) joue tout seul. Dessin : laby-monde.js. Menu, niveaux et salon : laby.js.
   Cases de 4 m : murs de 0,9 m aux multiples de 4, couloirs de 3,1 m entre deux. g[i][j] : 0 libre, 1 mur, 2 grille fermée ; indices pairs = murs, impairs = cases.
   K : th (monde), N (taille en cases), f (forme), b (boucles), sal (salles), cle (clés à trouver), pc (pièces), tr {pics, feu, trou, tapis, grille, tele},
       gl (ça glisse), mon [[sorte, combien]…], spawn (secondes entre deux apparitions), max (monstres à la fois), nuit, pile (piles par terre), vies, v (vitesse des monstres) */
window.PP_LABY=(function(){
  'use strict';
  var D4=[[1,0],[-1,0],[0,1],[0,-1]],R=.36,X={D4:D4};
  function rng(s){s=s|0;return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function cw(c){return c*4+2}
  function cel(x){return Math.floor(x/4)}
  function gi(x){var c=Math.floor(x/4),r=x-4*c;return r<.45?2*c:r>3.55?2*c+2:2*c+1}
  X.rng=rng;X.cw=cw;X.cel=cel;X.gi=gi;
  function k2(a,b){return a+','+b}
  function plein(S,x,z){var l=S.g[gi(x)];return !l||l[gi(z)]!==0}
  function libre(S,x,z,r){r=r||R;return !plein(S,x-r,z-r)&&!plein(S,x+r,z-r)&&!plein(S,x-r,z+r)&&!plein(S,x+r,z+r)}
  function voit(S,x,z,X1,Z1){var d=Math.hypot(X1-x,Z1-z),n=Math.ceil(d/.35);for(var i=1;i<n;i++)if(plein(S,x+(X1-x)*i/n,z+(Z1-z)*i/n))return false;return true}
  X.plein=plein;X.libre=libre;X.voit=voit;

  /* ---------- le tracé ---------- */
  function dedans(f,i,j,N,q){var u=(i+.5)/N*2-1,v=(j+.5)/N*2-1,r=Math.hypot(u,v);
    if(f==='cercle')return r<=1.02;if(f==='croix')return Math.abs(u)<.45||Math.abs(v)<.45;if(f==='losange')return Math.abs(u)+Math.abs(v)<=1.1;if(f==='anneau')return r<=1.02&&r>=.38;
    if(f==='triangle')return Math.abs(u)<=(v+1.15)/2.1;if(f==='sablier')return Math.abs(u)<=.3+.75*Math.abs(v);
    if(f==='nuage'){for(var k=0;k<5;k++)if(Math.hypot(u-Math.sin(q*1.7+k*2.1)*.5,v-Math.cos(q*1.3+k*1.7)*.5)<.48)return true;return r<.35}return true}
  function trace(K,r){var N=K.N,M=N*2+1,g=[],i,j,q=r()*100,cand=[],vu={},act=function(x,y){return x>=0&&y>=0&&x<N&&y<N&&dedans(K.f,x,y,N,q)};
    for(i=0;i<M;i++){g.push([]);for(j=0;j<M;j++)g[i].push(1)}for(i=0;i<N;i++)for(j=0;j<N;j++)if(act(i,j))cand.push([i,j]);
    var c0=cand[r()*cand.length|0],st=[c0];vu[k2(c0[0],c0[1])]=1;g[c0[0]*2+1][c0[1]*2+1]=0;
    while(st.length){var c=st[st.length-1],nb=D4.filter(function(d){return act(c[0]+d[0],c[1]+d[1])&&!vu[k2(c[0]+d[0],c[1]+d[1])]});if(!nb.length){st.pop();continue}
      var d=nb[r()*nb.length|0],n=[c[0]+d[0],c[1]+d[1]];vu[k2(n[0],n[1])]=1;g[c[0]*2+1+d[0]][c[1]*2+1+d[1]]=0;g[n[0]*2+1][n[1]*2+1]=0;st.push(n)}
    /* quelques murs en moins : plusieurs chemins possibles */
    for(i=1;i<M-1;i++)for(j=1;j<M-1;j++)if(g[i][j]&&(i+j)%2===1&&r()<K.b&&((i%2&&!g[i][j-1]&&!g[i][j+1])||(j%2&&!g[i-1][j]&&!g[i+1][j])))g[i][j]=0;
    /* des salles */
    var S=[],e=0;while(S.length<(K.sal||0)&&e++<120){var w=r()<.35?3:2,h=r()<.35?3:2,x=r()*(N-w)|0,y=r()*(N-h)|0,ok=true;for(i=0;i<w&&ok;i++)for(j=0;j<h&&ok;j++)if(!vu[k2(x+i,y+j)])ok=false;
      if(!ok||S.some(function(s){return x<=s.x+s.w&&s.x<=x+w&&y<=s.y+s.h&&s.y<=y+h}))continue;for(i=x*2+1;i<(x+w)*2;i++)for(j=y*2+1;j<(y+h)*2;j++)g[i][j]=0;S.push({x:x,y:y,w:w,h:h})}
    return {g:g,c0:c0,sal:S}}
  function ouvert(S,c,d){var l=S.g[c[0]*2+1+d[0]];return !!l&&l[c[1]*2+1+d[1]]===0}
  /* distance de chaque case à une case ; bl : passages bouchés en plus */
  function dist(S,a,b,bl,grille){var D={},q=[[a,b]],h=0;D[k2(a,b)]=0;while(h<q.length){var c=q[h++],d0=D[k2(c[0],c[1])];for(var k=0;k<4;k++){var d=D4[k],x=c[0]+d[0],y=c[1]+d[1];if(D[k2(x,y)]!=null)continue;var i=c[0]*2+1+d[0],j=c[1]*2+1+d[1],v=S.g[i]&&S.g[i][j];if(!(v===0||grille&&v===2)||bl&&bl[k2(i,j)])continue;if(x<0||y<0||x>=S.N||y>=S.N)continue;D[k2(x,y)]=d0+1;q.push([x,y])}}return D}
  function chemin(S,a,b){var D=dist(S,b[0],b[1]),p=[a.slice()],c=a,n=0;if(D[k2(a[0],a[1])]==null)return p;while(D[k2(c[0],c[1])]>0&&n++<9999){var m=null;D4.forEach(function(d){if(!ouvert(S,c,d))return;var v=D[k2(c[0]+d[0],c[1]+d[1])];if(v!=null&&v<D[k2(c[0],c[1])]&&!m)m=[c[0]+d[0],c[1]+d[1]]});if(!m)break;c=m;p.push(c)}return p}
  X.ouvert=ouvert;X.dist=dist;X.chemin=chemin;

  /* ---------- fabriquer un labyrinthe ---------- */
  X.neuf=function(K,graine){
    var r=rng(graine),tr=K.tr||{},T=trace(K,r),S={K:K,N:K.N,g:T.g,sal:T.sal,graine:graine,r:rng(graine*7+3),t:0,pen:0,pris:0,got:0,touche:0,fini:false,ok:false,ev:function(){},vu:{},amis:[]},us={};
    function cases(D,f){return Object.keys(D).filter(function(k){return !us[k]&&(!f||f(k,D[k]))})}
    function prend(l){if(!l.length)return null;var k=l[r()*l.length|0];us[k]=1;return k.split(',').map(Number)}
    function murs(c){return D4.filter(function(d){return S.g[c[0]*2+1+d[0]][c[1]*2+1+d[1]]===1})}
    function xy(k){return k.split(',').map(Number)}
    /* départ au bout d'un couloir, sortie loin, dans un cul-de-sac si possible */
    var D=dist(S,T.c0[0],T.c0[1]),far=Object.keys(D).sort(function(a,b){return D[b]-D[a]})[0];S.s0=xy(far);us[far]=1;
    D=dist(S,S.s0[0],S.s0[1]);var mx=0;Object.keys(D).forEach(function(k){mx=Math.max(mx,D[k])});S.D=D;S.mx=mx;
    var so=cases(D,function(k,d){return d>=mx*.72&&murs(xy(k)).length===3});if(!so.length)so=cases(D,function(k,d){return d>=mx*.6&&murs(xy(k)).length>0});S.ex=prend(so);
    var me=murs(S.ex),op=D4.filter(function(d){return ouvert(S,S.ex,d)})[0];S.exd=me.filter(function(d){return d[0]===-op[0]&&d[1]===-op[1]})[0]||me[0];S.exp=[cw(S.ex[0])+S.exd[0]*1.1,cw(S.ex[1])+S.exd[1]*1.1];
    var o0=D4.filter(function(d){return ouvert(S,S.s0,d)})[0];S.yaw0=Math.atan2(-o0[0],-o0[1]);
    /* clés : loin du départ et loin les unes des autres */
    S.cles=[];var pts=[S.s0,S.ex];for(var n=0;n<(K.cle||0);n++){var l=cases(D,function(k,d){return d>=Math.min(4,mx*.25)}),best=null,bv=-1,DD=pts.map(function(p){return dist(S,p[0],p[1])});for(var e=0;e<14&&l.length;e++){var k=l[r()*l.length|0],v=Math.min.apply(0,DD.map(function(q){return q[k]}))+r();if(v>bv){bv=v;best=k}}if(!best)break;us[best]=1;var c=xy(best);pts.push(c);S.cles.push({c:c,x:cw(c[0]),z:cw(c[1]),pris:false})}
    /* la route la plus courte en passant par les clés : elle donne le temps à battre */
    var pos=S.s0,re=S.cles.map(function(q){return q.c}),L=0;S.route=[S.s0];while(re.length){var d1=dist(S,pos[0],pos[1]);re.sort(function(a,b){return d1[a]-d1[b]});var q=re.shift();L+=d1[q];S.route=S.route.concat(chemin(S,pos,q).slice(1));pos=q}S.route=S.route.concat(chemin(S,pos,S.ex).slice(1));L+=dist(S,pos[0],pos[1])[S.ex];
    var main=S.route;
    /* trous à sauter : seulement en ligne droite, sur toute la largeur */
    S.trous=[];for(n=0;n<(tr.trou||0);n++){var dr=main.filter(function(c,i){var a=main[i-1],b=main[i+1];return a&&b&&!us[k2(c[0],c[1])]&&(a[0]===b[0]||a[1]===b[1])&&murs(c).length===2&&D[k2(c[0],c[1])]>=2});if(!dr.length)break;var c3=dr[r()*dr.length|0];us[k2(c3[0],c3[1])]=1;S.trous.push({c:c3,x:cw(c3[0]),z:cw(c3[1]),ax:ouvert(S,c3,D4[0])?0:1})}
    /* grilles : une sur la route, son levier avant elle */
    S.grilles=[];for(n=0;n<(tr.grille||0);n++){if(main.length<7)break;var gk=Math.min(main.length-3,Math.max(2,Math.floor(main.length*(.3+n*.45/Math.max(1,tr.grille))))),a=main[gk],b=main[gk+1],wx=a[0]+b[0]+1,wz=a[1]+b[1]+1;if(S.g[wx][wz]!==0)continue;S.g[wx][wz]=2;var D2=dist(S,S.s0[0],S.s0[1]),lc=prend(cases(D2,function(k,d){return d>=2&&murs(xy(k)).length>0}));if(!lc){S.g[wx][wz]=0;continue}
      var mu=murs(lc)[0];S.grilles.push({i:wx,j:wz,x:wx%2?cw((wx-1)/2):wx*2,z:wz%2?cw((wz-1)/2):wz*2,ax:wx%2?0:1,o:false,y:0,l:{c:lc,x:cw(lc[0])+mu[0]*1.15,z:cw(lc[1])+mu[1]*1.15,d:mu}})}
    function libreLoin(m){return prend(cases(D,function(k,d){return d>=(m||2)}))}
    S.pics=[];for(n=0;n<(tr.pics||0);n++){var p1=libreLoin();if(p1)S.pics.push({c:p1,x:cw(p1[0]),z:cw(p1[1]),ph:r()*2.8,h:0})}
    S.feux=[];for(n=0;n<(tr.feu||0);n++){var p2=prend(cases(D,function(k,d){return d>=2&&murs(xy(k)).length>0}));if(p2){var mf=murs(p2);mf=mf[r()*mf.length|0];S.feux.push({c:p2,x:cw(p2[0]),z:cw(p2[1]),d:mf,ph:r()*3.2,on:0})}}
    S.tapis=[];for(n=0;n<(tr.tapis||0);n++){var ti=1+(r()*(main.length-2)|0),tc=main[ti],tn=main[ti+1];if(!tc||!tn||us[k2(tc[0],tc[1])])continue;us[k2(tc[0],tc[1])]=1;var td=[tn[0]-tc[0],tn[1]-tc[1]];if(r()<.5)td=[-td[0],-td[1]];S.tapis.push({c:tc,x:cw(tc[0]),z:cw(tc[1]),d:td})}
    S.teles=[];for(n=0;n<(tr.tele||0);n++){var cu=function(k,d){return d>=2&&murs(xy(k)).length===3},t1=prend(cases(D,cu)),t2=t1&&prend(cases(D,cu));if(!t2)break;/* au fond des impasses : jamais sur le passage */[t1,t2].forEach(function(c,i){S.teles.push({c:c,x:cw(c[0]),z:cw(c[1]),n:n,to:n*2+1-i})})}
    S.piles=[];for(n=0;n<(K.pile||0);n++){var p3=libreLoin(3);if(p3)S.piles.push({c:p3,x:cw(p3[0]),z:cw(p3[1]),pris:false})}
    S.pieces=[];for(n=0;n<(K.pc||0);n++){var p4=libreLoin(1);if(!p4)break;S.pieces.push({c:p4,x:cw(p4[0]),z:cw(p4[1]),pris:false,pk:0,ph:r()*6})}
    S.us=us;S.par=Math.round((L*4/4.4*1.45+10+S.grilles.length*12+(K.gl?L*.4:0)+(K.nuit?L*.5:0))/5)*5;S.long=L;
    S.mon=[];(K.mon||[]).forEach(function(q){for(var i=0;i<q[1];i++){var m=prend(cases(D,function(k,d){return d>=Math.max(4,mx*.4)}));if(m)S.mon.push(monstre(S,q[0],m))}});
    S.j=joueur(S);S.vies=K.vies||0;S.sp=(K.spawn||0)*(.5+r()*.4);S.reste=S.cles.length;return S};
  function joueur(S){return {x:cw(S.s0[0]),z:cw(S.s0[1]),y:0,vx:0,vz:0,vy:0,yaw:S.yaw0,pit:0,st:1,rep:0,inv:0,chute:0,c:{f:0,s:0,run:0,saut:0},sur:[cw(S.s0[0]),cw(S.s0[1])],tp:-1,pile:1,lampe:true,pas:0,gel:0}}
  X.joueur=joueur;
  function monstre(S,t,c){return {t:t,x:cw(c[0]),z:cw(c[1]),c:c.slice(),to:c.slice(),home:c.slice(),yaw:0,et:'erre',s:0,perdu:0,v:0,ph:S.r()*6,id:S.mid=(S.mid||0)+1,bruit:1+S.r()*3}}
  X.monstre=monstre;

  /* ---------- le temps passe ---------- */
  X.temps=function(S){return Math.max(0,S.t+S.pen)};
  function mal(S,quoi,x){var j=S.j;if(j.inv>0||S.dieu)return;j.inv=1.5;S.pen+=5;S.touche++;S.ev('mal',quoi);j.x=j.sur[0];j.z=j.sur[1];j.vx=j.vz=j.vy=0;j.y=0}
  function attrape(S,m){var j=S.j;if(j.inv>0||S.dieu||S.fini||j.gel>0)return;S.pris++;
    if(S.vies>0){S.vies--;j.gel=1.45;S.ev('pris',m);S.apres=function(){if(S.vies<=0){S.fini=true;S.ok=false;S.why='pris';S.ev('fin');return}renvoie(S)}}
    else{j.gel=S.scream?1.2:.35;S.pen+=10;S.ev('pris',m);S.apres=function(){renvoie(S)}}}
  X.attrape=attrape;
  function renvoie(S){var j=S.j;j.x=cw(S.s0[0]);j.z=cw(S.s0[1]);j.sur=[j.x,j.z];j.y=j.vx=j.vz=j.vy=0;j.yaw=S.yaw0;j.pit=0;j.inv=3;j.st=1;loinDe(S);S.ev('retour')}
  /* les monstres repartent loin du joueur */
  function loinDe(S){if(S.dist||S.net)return;var D=dist(S,cel(S.j.x),cel(S.j.z)),l=Object.keys(D).filter(function(k){return D[k]>=Math.min(8,S.mx*.5)});if(S.K.spawn)S.mon=S.mon.filter(function(m){return !m.venu});S.mon.forEach(function(m){if(!l.length)return;var c=l[S.r()*l.length|0].split(',').map(Number);m.x=cw(c[0]);m.z=cw(c[1]);m.c=c;m.to=c.slice();m.prev=null;m.et='erre';m.perdu=0})}
  X.loinDe=loinDe;

  X.pas=function(S,dt){var j=S.j,K=S.K,i;S.h=(S.h||0)+dt;
    if(j.gel>0){j.gel-=dt;if(j.gel<=0&&S.apres){var f=S.apres;S.apres=null;f()}return}
    if(!S.fini&&!j.out){S.t+=dt;bouge(S,j,dt)}
    /* pièges : ils tournent tout seuls */
    for(i=0;i<S.pics.length;i++){var p=S.pics[i],ph=(S.h+p.ph)%2.8;p.h=ph<1.1?Math.min(1,ph*7)*Math.min(1,(1.1-ph)*6):ph>2.35?.12:0}
    for(i=0;i<S.feux.length;i++){var q=S.feux[i],p2=(S.h+q.ph)%3.3;q.on=p2<1.3?1:p2>2.7?.25:0}
    S.grilles.forEach(function(g){if(g.o&&g.y<1)g.y=Math.min(1,g.y+dt*.8)});
    S.pieces.forEach(function(c){if(c.pk>0)c.pk-=dt});
    if(!S.fini&&!j.out)touche(S,j,dt);
    if(!S.calme)monstres(S,dt)};

  function bouge(S,j,dt){var K=S.K,c=j.c;if(j.inv>0)j.inv-=dt;
    if(j.chute>0){j.chute-=dt;j.y-=dt*3.4;if(j.chute<=0){j.y=0;mal(S,'trou')}return}
    var court=c.run&&c.f>0&&j.st>.02;if(court){j.st=Math.max(0,j.st-dt*(S.infini?0:.2));j.rep=.7;if(j.st<=.02)c.vide=1}else{if(j.rep>0)j.rep-=dt;else j.st=Math.min(1,j.st+dt*.24)}if(c.vide){court=false;if(j.st>.25||!c.run)c.vide=0}j.court=court;
    var v=4.3+(court?2.9:0)+(j.bonus||0),s=Math.sin(j.yaw),k=Math.cos(j.yaw),tx=-s*c.f+k*c.s,tz=-k*c.f-s*c.s,l=Math.hypot(tx,tz);if(l>1){tx/=l;tz/=l}
    var a=Math.min(1,dt*(K.gl?2.3:j.y>0?5:14));j.vx+=(tx*v-j.vx)*a;j.vz+=(tz*v-j.vz)*a;var dx=j.vx*dt,dz=j.vz*dt,ca=cel(j.x),cb=cel(j.z),tp=null;
    S.tapis.forEach(function(t){if(t.c[0]===ca&&t.c[1]===cb&&j.y<.05)tp=t});
    if(libre(S,j.x+dx,j.z))j.x+=dx;else j.vx=0;if(libre(S,j.x,j.z+dz))j.z+=dz;else j.vz=0;
    if(tp){dx=tp.d[0]*2.3*dt;dz=tp.d[1]*2.3*dt;if(libre(S,j.x+dx,j.z+dz)){j.x+=dx;j.z+=dz}}
    if(c.saut){c.saut=0;if(j.y<=.001){j.vy=5.3;S.ev('saut')}}j.vy-=14.5*dt;var av=j.y;j.y=Math.max(0,j.y+j.vy*dt);if(j.y<=0){if(av>0)S.ev('pose');j.vy=0}
    var d=Math.hypot(j.vx,j.vz);j.va=d;if(d>.6&&j.y<=0){j.pas+=d*dt;if(j.pas>(court?2.3:1.75)){j.pas=0;S.ev('marche',court)}}
    if(j.lampe&&(K.nuit||K.pile))j.pile=Math.max(0,j.pile-dt*(S.usure||.011));
    /* ce qu'on a déjà vu, pour la carte */
    var gx=gi(j.x),gz=gi(j.z);for(var u=-2;u<=2;u++)for(var w=-2;w<=2;w++)if(Math.abs(u)+Math.abs(w)<4)S.vu[k2(gx+u,gz+w)]=1;
    for(var q=0;q<4;q++){var D=D4[q];for(var n=1;n<(K.nuit?5:9);n++){var i=gx+D[0]*n,o=gz+D[1]*n;if(!S.g[i]||S.g[i][o]!==0)break;S.vu[k2(i,o)]=1;S.vu[k2(i+D[1],o+D[0])]=S.vu[k2(i-D[1],o-D[0])]=1;S.vu[k2(i+D[0],o+D[1])]=1}}}

  function pres(j,o,r){return Math.abs(j.x-o.x)<r&&Math.abs(j.z-o.z)<r}
  X.prendCle=function(S,i,loin){var c=S.cles[i];if(!c||c.pris)return;c.pris=true;S.reste--;S.ev('cle',c,loin)};
  X.levier=function(S,i,loin){var g=S.grilles[i];if(!g||g.o)return;g.o=true;S.g[g.i][g.j]=0;S.ev('levier',g,loin)};
  function touche(S,j,dt){var dan=false;
    S.pics.forEach(function(p){if(pres(j,p,1.7))dan=true;if(p.h>.6&&pres(j,p,1.45)&&j.y<.3)mal(S,'pics')});
    S.feux.forEach(function(f){if(pres(j,f,1.8))dan=true;if(f.on!==1)return;var a=Math.abs(f.d[0]?j.z-f.z:j.x-f.x);if(pres(j,f,1.6)&&a<.85)mal(S,'feu')});
    S.trous.forEach(function(t){if(pres(j,t,1.8))dan=true;if(j.y<=0&&j.chute<=0&&j.inv<=0&&Math.abs(t.ax?j.z-t.z:j.x-t.x)<.95&&Math.abs(t.ax?j.x-t.x:j.z-t.z)<1.6){if(S.dieu)return;j.chute=.42;S.ev('trou')}});
    if(!dan&&j.y<=0){var a=cel(j.x),b=cel(j.z);if(Math.hypot(j.x-cw(a),j.z-cw(b))<1.3)j.sur=[cw(a),cw(b)]}
    S.grilles.forEach(function(g,i){if(!g.o&&Math.hypot(j.x-g.l.x,j.z-g.l.z)<1.25)X.levier(S,i)});
    S.teles.forEach(function(t,i){var d=Math.hypot(j.x-t.x,j.z-t.z);if(j.tp===i){if(d>1.3)j.tp=-1;return}if(j.tp<0&&d<.75){var o=S.teles[t.to];j.x=o.x;j.z=o.z;j.tp=t.to;j.vx=j.vz=0;S.ev('tele')}});
    S.cles.forEach(function(c,i){if(!c.pris&&!S.sansCle&&Math.hypot(c.x-j.x,c.z-j.z)<1)X.prendCle(S,i)});
    S.piles.forEach(function(c){if(!c.pris&&Math.hypot(c.x-j.x,c.z-j.z)<1){c.pris=true;j.pile=Math.min(1,j.pile+.45);S.ev('pile')}});
    S.pieces.forEach(function(c,i){if(!c.pris&&Math.hypot(c.x-j.x,c.z-j.z)<.95&&j.y<1.3){c.pris=true;c.pk=.45;S.got++;S.ev('piece',i)}});
    if(!S.ferme&&Math.hypot(S.exp[0]-j.x,S.exp[1]-j.z)<1.15){if(S.reste>0){if(!(S.t-S.vT<2.5)){S.vT=S.t;S.ev('ferme')}}else{S.fini=true;S.ok=true;S.ev('sortie')}}}

  /* ---------- les monstres ----------
     rodeur : il se promène, il entend courir, et il court après toi dès qu'il te voit.
     ombre : elle n'avance que quand personne ne la regarde.      fantome : lent, mais il traverse les murs. */
  function cibles(S){var l=[];if(!S.j.out&&!S.fini&&!S.sansMoi)l.push(S.j);S.amis.forEach(function(a){if(!a.out&&!a.fin)l.push(a)});return l}
  function regarde(S,j,m){var dx=m.x-j.x,dz=m.z-j.z,d=Math.hypot(dx,dz);if(d>24||d<.1)return false;var a=Math.atan2(-dx,-dz)-j.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(a)<.86&&voit(S,j.x,j.z,m.x,m.z)}
  X.regarde=regarde;
  function plan(S,c){var k=k2(cel(c.x),cel(c.z));if(c._k!==k||!c._D||c._g!==S.grilles.filter(function(g){return g.o}).length){c._k=k;c._g=S.grilles.filter(function(g){return g.o}).length;c._D=dist(S,cel(c.x),cel(c.z))}return c._D}
  function vers(S,m,x,z,v,dt){var dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz),q=v*dt;if(d<=q){m.x=x;m.z=z;return true}m.x+=dx/d*q;m.z+=dz/d*q;var a=Math.atan2(-dx,-dz)-m.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));m.yaw+=a*Math.min(1,dt*9);return false}
  function suit(S,m,c,v,dt){var D=plan(S,c),a=cel(m.x),b=cel(m.z),d=D[k2(a,b)];if(d==null){return false}if(d===0){vers(S,m,c.x,c.z,v,dt);return true}var n=null;D4.forEach(function(q){if(!ouvert(S,[a,b],q))return;var e=D[k2(a+q[0],b+q[1])];if(e!=null&&e<d&&!n)n=[a+q[0],b+q[1]]});if(n)vers(S,m,cw(n[0]),cw(n[1]),v,dt);return true}
  function erre(S,m,v,dt){if(vers(S,m,cw(m.to[0]),cw(m.to[1]),v,dt)){var c=m.to,o=D4.filter(function(d){return ouvert(S,c,d)}),f=o.filter(function(d){return !m.prev||c[0]+d[0]!==m.prev[0]||c[1]+d[1]!==m.prev[1]});o=f.length?f:o;m.c=c;if(!o.length)return;var d=o[S.r()*o.length|0];m.prev=c;m.to=[c[0]+d[0],c[1]+d[1]]}}
  function recale(m){var a=cel(m.x),b=cel(m.z);m.to=[a,b];m.prev=null}
  function monstres(S,dt){var L=cibles(S),vi=S.K.v||1,i;if(S.dist){S.mon.forEach(function(m){var k=Math.min(1,dt*10);m.v=Math.hypot(m.tx-m.x,m.tz-m.z)*6;m.x+=(m.tx-m.x)*k;m.z+=(m.tz-m.z)*k;if(!S.fini&&!S.j.out&&Math.hypot(m.x-S.j.x,m.z-S.j.z)<.95)attrape(S,m)});return}
    for(i=0;i<S.mon.length;i++){var m=S.mon[i],c=null,bd=1e9,ox=m.x,oz=m.z;L.forEach(function(j){var d=Math.hypot(j.x-m.x,j.z-m.z);if(d<bd){bd=d;c=j}});m.s+=dt;
      if(!c){erre(S,m,1.4,dt);m.v=1.4;continue}
      if(m.t==='fantome'){var v=(bd<15?1.75:1)*vi;if(bd<17)vers(S,m,c.x,c.z,v,dt);else if(vers(S,m,cw(m.to[0]),cw(m.to[1]),v,dt))m.to=[S.r()*S.N|0,S.r()*S.N|0];m.et=bd<9?'chasse':'erre'}
      else if(m.t==='ombre'){m.fige=L.some(function(j){return regarde(S,j,m)});if(m.fige&&m.et!=='fige'){m.et='fige';if(bd<14)S.ev('ombre',m)}if(!m.fige){m.et='chasse';suit(S,m,c,(bd<5?3.3:4.6)*vi,dt);var ya=Math.atan2(-(c.x-m.x),-(c.z-m.z))-m.yaw;m.yaw+=Math.atan2(Math.sin(ya),Math.cos(ya))*Math.min(1,dt*12)}}
      else{var D=plan(S,c),dd=D[k2(cel(m.x),cel(m.z))],vo=bd<(S.K.nuit&&!c.lampe&&!c.court?7:16)&&voit(S,m.x,m.z,c.x,c.z),en=c.court&&dd!=null&&dd<=4;
        if(vo&&(m.t!=='garde'||1)){if(m.et!=='chasse'){m.et='chasse';S.ev('vu',m)}m.perdu=0}else if(m.et==='chasse'){m.perdu+=dt;if(m.perdu>(S.K.acharne||3.2)){m.et='erre';recale(m);S.ev('semé',m)}}else if(en&&m.et!=='cherche'){m.et='cherche';m.ch=4}
        if(m.et==='cherche'&&(m.ch-=dt)<=0){m.et='erre';recale(m)}
        if(m.et==='chasse')suit(S,m,c,4.75*vi,dt);else if(m.et==='cherche')suit(S,m,c,2.7*vi,dt);else erre(S,m,1.6*vi,dt)}
      m.v=Math.hypot(m.x-ox,m.z-oz)/(dt||1);
      if(c===S.j&&bd<(m.t==='fantome'?.85:.95)&&!(S.chasse))attrape(S,m);if(S.j.gel>0)return}
    /* de temps en temps, un nouveau monstre arrive, hors de vue, et finit par repartir */
    if(S.K.spawn&&L.length){S.sp-=dt;if(S.sp<=0){S.sp=S.K.spawn*(.7+S.r()*.7);if(S.mon.length<(S.K.max||2)){var j=L[S.r()*L.length|0],P=plan(S,j),l=Object.keys(P).filter(function(k){var c=k.split(',');return P[k]>=4&&P[k]<=9&&!L.some(function(q){return voit(S,q.x,q.z,cw(+c[0]),cw(+c[1]))})});if(l.length){var t=S.K.sortes||['rodeur'],nv=monstre(S,t[S.r()*t.length|0],l[S.r()*l.length|0].split(',').map(Number));nv.venu=1;S.mon.push(nv);S.ev('arrive',nv)}}}
      S.mon=S.mon.filter(function(m){return !(m.venu&&m.s>(m.t==='ombre'?38:30)&&m.et!=='chasse'&&!L.some(function(j){return voit(S,j.x,j.z,m.x,m.z)}))})}}

  /* ---------- le robot : il joue le vrai jeu (menu, images, essais) ---------- */
  X.robot=function(S,dt){var j=S.j,c=j.c,a=cel(j.x),b=cel(j.z),k=k2(a,b),R=S.rb||(S.rb={});if(S.fini||j.gel>0)return;
    var ng=S.grilles.filter(function(g){return g.o}).length,but=null,ct=S.reste+'/'+ng+(R.tout?'/'+S.got:'');
    if(R.k!==k||R.ct!==ct){R.k=k;R.ct=ct;var D=dist(S,a,b),bd=1e9;/* les robots de la course se trompent de chemin */if(R.det&&R.det.length){if(D[R.det[0]]===0||D[R.det[0]]==null){R.det.shift();R.k=null}if(R.det.length)but=R.det[0]}if(!but)S.cles.forEach(function(q){var d=D[q.c];if(!q.pris&&d!=null&&d<bd){bd=d;but=q.c}});if(R.tout&&!but)S.pieces.forEach(function(q){var d=D[q.c];if(!q.pris&&d!=null&&d<bd){bd=d;but=q.c}});if(!but&&!S.reste&&D[S.ex]!=null)but=S.ex;if(!but){S.grilles.forEach(function(g){var d=D[g.l.c];if(!g.o&&d!=null&&d<bd){bd=d;but=g.l.c;R.lev=g.l}})}
      if(!but){/* rien d'accessible : un téléporteur */S.teles.forEach(function(t){var d=D[t.c];if(d!=null&&d<bd&&d>0){bd=d;but=t.c}})}R.but=but;R.ch=but?chemin(S,[a,b],but):[[a,b]]}
    but=R.but;if(!but)return;var n=R.ch[1],x,z;if(n){x=cw(n[0]);z=cw(n[1])}else if(but===S.ex){x=S.exp[0];z=S.exp[1]}else if(R.lev&&!S.cles.some(function(q){return !q.pris&&q.c===but})&&R.lev.c===but){x=R.lev.x;z=R.lev.z}else{x=cw(but[0]);z=cw(but[1])}
    /* ne pas couper les coins */
    if(n){var ho=n[0]!==a;if(ho&&Math.abs(j.z-cw(b))>.55){x=j.x+(x>j.x?.7:-.7);z=cw(b)}if(!ho&&Math.abs(j.x-cw(a))>.55){z=j.z+(z>j.z?.7:-.7);x=cw(a)}}
    var w=Math.atan2(-(x-j.x),-(z-j.z))-j.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));j.yaw+=w*Math.min(1,dt*(R.vif||4.2));j.pit=Math.sin((S.h||0)*.6)*.03;
    var stop=false;S.pics.forEach(function(p){if(n&&p.c[0]===n[0]&&p.c[1]===n[1]&&pres(j,p,2.5)&&((S.h+p.ph)%2.8<1.1||(S.h+p.ph)%2.8>1.9))stop=true});S.feux.forEach(function(p){if(n&&p.c[0]===n[0]&&p.c[1]===n[1]&&pres(j,p,2.5)&&((S.h+p.ph)%3.3<1.35||(S.h+p.ph)%3.3>2.2))stop=true});
    c.f=Math.abs(w)<.7&&!stop?1:0;c.s=0;c.run=R.court&&j.st>.3?1:0;if(stop){j.vx*=.7;j.vz*=.7}
    S.trous.forEach(function(t){var d=t.ax?j.z-t.z:j.x-t.x,e=t.ax?j.x-t.x:j.z-t.z,v=t.ax?j.vz:j.vx;if(Math.abs(e)<1.6&&Math.abs(d)<1.75&&Math.abs(d)>.95&&d*v<0&&Math.abs(v)>2.5)c.saut=1})};
  return X})();
