/* Pixel Pause — Hextris (refait le 31/12/2026, dans notre propre code ; l'idée vient du jeu libre « Hextris » de Logan Engstrom et Garrett Finucane).
   Des blocs tombent vers un hexagone : on le tourne pour coller 3 blocs de la même couleur. Déroulé, menu et salon : terrain.js et grilles.js.
   Un hexagone s : n côtés ; co[côté] = blocs du centre vers le bord {c couleur, b bombe, y décalage pendant une chute, m reste avant de disparaître} ;
     rot = de combien de crans il a tourné, a = l'angle affiché ; bl = blocs qui tombent {l direction, d distance au centre, c, …} ; pts, nb (blocs cassés), combo.
   Une couleur c : 0 à 4, 8 = pierre (part quand un groupe éclate juste à côté), 9 = joker (va avec toutes les couleurs).
   r = les règles : nc couleurs, n côtés, v vitesse, ca cadence, pi pierres, bo bombes, nuit, vent, cam caméléons, dbl deux blocs à la fois, jo jokers,
     but {k: 'bl' blocs, 'co' blocs d'une couleur, 'pi' pierres posées au départ, 'pt' points, 'cb' combo, 'tps' secondes, v} , tmax */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,R0=38,HB=18,MAX=7,LIM=R0+MAX*HB,LOIN=305;
  var COUL=['#e2412c','#f0b41e','#2f86e4','#27a565','#9a5be0'],PIER='#8d877c';
  var DIF=T.dif([{t:'3 couleurs, et les blocs tombent doucement',v:.8,nc:3,s:.5},{t:'4 couleurs, et ça accélère',v:1,nc:4,s:.3},{t:'4 couleurs, et les blocs tombent vite',v:1.25,nc:4,s:.14},{t:'5 couleurs à toute vitesse',v:1.45,nc:5,s:.05}]);
  var WO=[{n:'La ruche',c:'#b8690c',s:'foret',t:'Colle 3 blocs de la même couleur',r:{nc:3}},
    {n:'L\'atelier',c:'#2b6fb8',s:'usine',t:'Nouveau : une quatrième couleur',r:{}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : des pierres, casse un groupe juste à côté',r:{pi:.16}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : huit côtés au lieu de six',r:{n:8}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : la couleur ne se voit qu\'au dernier moment',r:{nuit:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : le vent fait tourner l\'hexagone',r:{vent:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : des bombes qui emportent leurs voisins',r:{bo:.16}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : des caméléons qui changent de couleur',r:{cam:.3}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : les blocs arrivent par deux',r:{dbl:.6}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{nuit:1,pi:.12},{n:8,dbl:.5},{vent:1,bo:.15},{cam:.25,pi:.12},{nuit:1,vent:1},{nc:5,dbl:.4}],SUITE=['bl','pt','pi','co','tps','duel','bl','cb','pi','tps','pt','duel'];
  var NC=['rouges','jaunes','bleus','verts','violets'];

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]),k=SUITE[i],v;
    if(w>2&&M.r&&i%4===2)r=Object.assign({},WO[2+(i+w)%(w-2)].r,r);r.nc=r.nc||(d>.7&&i%3===0?5:4);r.v=.78+d*.42;r.g=n*31+5;L.r=r;L.k=k;
    if(k==='duel'){L.boss=1;L.rob=Q.ROB[w];L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;v=Math.round(((i===11?22:16)+d*16)/2)*2;r.but={k:'bl',v:v};L.bot={e:.52-d*.37-(i===11?.04:0),t:.95-d*.55};L.but='Casse '+v+' blocs avant le robot';L.e=['Gagne la course','Gagne avec 4 blocs d\'avance','Gagne avec 8 blocs d\'avance'];return L}
    if(k==='bl'){v=Math.round(12+d*20+(i>5?6:0));L.n='Le grand nettoyage';L.but='Casse '+v+' blocs'}
    else if(k==='co'){v=Math.round(6+d*8);r.cc=(n*7+w)%Math.min(3,r.nc);L.n='Une seule couleur';L.but='Casse '+v+' blocs '+NC[r.cc]}
    else if(k==='pi'){v=Math.round(3+d*5+(i>5?1:0));L.n='Les pierres';L.but='Casse les '+v+' pierres';r.pos=v}
    else if(k==='pt'){v=Math.round((90+d*230+(i>5?60:0))/10)*10;L.n='Les points';L.but='Marque '+v+' points'}
    else if(k==='cb'){v=2+(d>.35?1:0)+(d>.8?1:0);L.n='En chaîne';L.but='Fais un combo ×'+v}
    else{v=Math.round((30+d*35+(i>5?10:0))/5)*5;L.n='Tenir bon';L.but='Tiens '+v+' secondes'}
    r.but={k:k,v:v,c:r.cc};
    /* 3 étoiles : aux points, ou au temps quand le but est déjà des points ou un combo */
    var sp=1+d*.5;if(k==='pt'||k==='cb'){L.s2=Math.round((k==='pt'?v*.42:62)/5)*5;L.s3=Math.round((k==='pt'?v*.27:34)/5)*5;L.e=['Finis le niveau','Finis en '+L.s2+' secondes','Finis en '+L.s3+' secondes']}
    else{var z=k==='bl'?v*3.8:k==='co'?v*10:k==='pi'?v*17:v*2*sp;L.p2=Math.round(z/10)*10;L.p3=Math.round(z*1.45/10)*10;L.e=['Finis le niveau','Marque '+L.p2+' points','Marque '+L.p3+' points']}
    return L}
  var REG={bl:'Colle 3 blocs de la même couleur pour les casser',co:'Colle 3 blocs de la même couleur',pi:'Casse un groupe juste à côté d\'une pierre pour la casser',pt:'Un grand groupe rapporte beaucoup plus de points',cb:'Casse des groupes très vite, l\'un après l\'autre',tps:'Ne laisse aucun côté dépasser la ligne'};

  /* ---------- un hexagone ---------- */
  function hexa(r,bot,g){var s={r:r,n:r.n||6,co:[],bl:[],rot:0,a:0,pts:0,nb:0,cc:0,cp:0,combo:0,mx:0,tc:0,t:0,ts:.5,bot:bot,rnd:T.hasard(g||r.g||1+Math.floor(Math.random()*1e9)),q:Math.random,vite:0,gx:0,at:0,recu:0,tv:0,ev:[],mt:[],sec:0},i;
    for(i=0;i<s.n;i++)s.co.push([]);
    if(r.pos)for(i=0;i<r.pos;i++){var k=(i*(s.n===8?3:r.pos>s.n?1:2)+(i>=s.n/2&&s.n===6&&r.pos<=6?1:0))%s.n;s.co[k].push({c:8,y:0})}
    return s}
  function va(s,l){return ((l-s.rot)%s.n+s.n)%s.n}
  function tourne(s,k){if(s.fini)return;s.rot+=k;s.gx=.12;if(s.bruit)s.bruit('tourne')}
  function couleur(s){return Math.floor(s.rnd()*s.r.nc)}
  function lance(s,l){var r=s.r,z=s.rnd(),b={l:l,d:LOIN,c:couleur(s),t:0};if(r.pi&&z<r.pi)b.c=8;else if(r.bo&&z<r.bo)b.b=1;else if(r.cam&&z<r.cam)b.cam=1;else if(z>.965)b.c=9;s.bl.push(b);return b}
  function vit(s){return 82*(s.r.v||1)*(1+Math.min(.9,s.t*.0065))}
  function vague(s){var k=s.rnd(),l=Math.floor(s.rnd()*s.n),z=Math.min(1,s.t/70);if(l===s.lp&&s.rnd()<.6)l=(l+1+Math.floor(s.rnd()*(s.n-1)))%s.n;s.lp=l;lance(s,l);
    if(k<(s.r.dbl||0)+z*.16){var b=lance(s,(l+(s.rnd()<.5?s.n>>1:2))%s.n);if(s.rnd()<.45&&b.c<8)b.c=s.bl[s.bl.length-2].c<8?s.bl[s.bl.length-2].c:b.c}
    s.ts=(s.n===8?1.12:1.28)*(1.25-z*.42)/Math.pow(s.r.v||1,.7)*(s.r.dbl?1.22:1)}
  /* les groupes de 3 et plus ; une pierre voisine part avec */
  function groupes(s){var n=s.n,vu={},G=[],i,j;
    for(i=0;i<n;i++)for(j=0;j<s.co[i].length;j++){var b=s.co[i][j];if(b.c>=8||b.m!=null||vu[i+'.'+j])continue;var c=b.c,l=[],p=[[i,j]],mv={};mv[i+'.'+j]=1;
      while(p.length){var q=p.pop(),e=s.co[q[0]][q[1]];l.push(q);if(e.c<8)vu[q[0]+'.'+q[1]]=1;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(o){var x=(q[0]+o[0]+n)%n,y=q[1]+o[1],f=s.co[x][y],k=x+'.'+y;if(f&&f.m==null&&!mv[k]&&(f.c===c||f.c===9)){mv[k]=1;p.push([x,y])}})}
      if(l.length>2)G.push({l:l,c:c})}
    return G}
  function eclate(s){var G=groupes(s),n=s.n;if(!G.length)return false;s.combo=s.tc>0?s.combo+1:1;s.tc=2.4;s.mx=Math.max(s.mx,s.combo);var tot=0;
    G.forEach(function(g){var l=g.l.slice(),mq={},x0=0,k,bo=0;l.forEach(function(q){mq[q[0]+'.'+q[1]]=1});
      g.l.forEach(function(q){var b=s.co[q[0]][q[1]];[[1,0],[-1,0],[0,1],[0,-1]].concat(b.b?[[1,1],[1,-1],[-1,1],[-1,-1]]:[]).forEach(function(o){var x=(q[0]+o[0]+n)%n,y=q[1]+o[1],f=s.co[x][y],z=x+'.'+y;if(f&&f.m==null&&!mq[z]&&(f.c===8||b.b)){mq[z]=1;l.push([x,y])}});if(b.b)bo=1});
      l.forEach(function(q){var b=s.co[q[0]][q[1]];if(b.m!=null)return;b.m=.2;s.nb++;if(b.c===s.r.cc)s.cc++;if(b.c===8)s.cp++});tot+=l.length*l.length;k=g.l[0];s.at+=Math.max(0,l.length-3)+(bo?1:0);s.ev.push({q:g.l.slice(0,8),c:COUL[g.c]});if(bo){s.sec=9;if(s.bruit)s.bruit('boum')}});
    var pt=tot*s.combo;s.pts+=pt;s.at+=Math.max(0,s.combo-1);s.mt.push({t:0,s:'+'+pt,c:s.combo});if(s.bruit)s.bruit('casse');if(s.combo>1&&s.dit)s.dit('Combo ×'+s.combo,CO.Y);return true}
  function pose(s,b){var i=va(s,b.l),k=s.co[i];k.push({c:b.c,b:b.b,y:0,n:.14});if(s.bruit)s.bruit('pose');s.sec=Math.max(s.sec,2);if(!eclate(s)&&k.filter(function(x){return x.m==null}).length>MAX){s.fini=1;s.ok=0;s.plein=i;s.sec=14}}
  function fait(s){var b=s.r.but;if(!b)return 0;return b.k==='bl'?s.nb:b.k==='co'?s.cc:b.k==='pi'?s.cp:b.k==='pt'?s.pts:b.k==='cb'?s.mx:Math.floor(s.t)}
  function pasHex(s,dt){s.t+=dt;s.sec=0;s.gx=Math.max(0,s.gx-dt);s.tc=Math.max(0,s.tc-dt);var i,j,pas=2*Math.PI/s.n;
    s.a+=(s.rot*pas-s.a)*Math.min(1,dt*22);
    /* le vent : un avertissement, puis un cran */
    if(s.r.vent){s.tv+=dt;if(s.tv>5.4){s.tv=0;var z=s.sv||1;tourne(s,z);s.sv=s.rnd()<.5?1:-1}else if(s.sv==null)s.sv=s.rnd()<.5?1:-1}
    /* les blocs marqués disparaissent, ceux du dessus descendent */
    var ch=0;for(i=0;i<s.n;i++){var k=s.co[i];for(j=0;j<k.length;j++){var b=k[j];if(b.n)b.n=Math.max(0,b.n-dt);if(b.m!=null){b.m-=dt;if(b.m<=0){k.splice(j,1);for(var h=j;h<k.length;h++)k[h].y+=HB;j--;ch=1}}else if(b.y>0)b.y=Math.max(0,b.y-dt*170)}}
    if(ch)eclate(s);
    if(s.fini)return;
    var v=vit(s)*(s.vite?3.2:1);for(i=s.bl.length-1;i>=0;i--){b=s.bl[i];b.t+=dt;b.d-=v*dt;if(b.cam&&b.t>(b.tc||0)+.62&&b.d>LIM+14){b.tc=b.t;b.c=(b.c+1+Math.floor(s.rnd()*(s.r.nc-1)))%s.r.nc}
      if(b.d<=R0+s.co[va(s,b.l)].length*HB){s.bl.splice(i,1);pose(s,b);if(s.fini)return}}
    /* les blocs envoyés par les autres */
    while(s.recu>=1){s.recu--;var p=lance(s,Math.floor(s.q()*s.n));p.c=8;p.b=p.cam=0;p.d+=s.recu*26}
    if((s.ts-=dt*(s.vite?1.6:1))<=0)vague(s);
    if(s.bot)robot(s,dt);
    var o=s.r.but;if(o&&fait(s)>=o.v){s.fini=1;s.ok=1}}
  /* le robot : pour le bloc le plus proche, il cherche le côté où il casse un groupe, sinon la pile la plus basse */
  function robot(s,dt){var B=s.bot;s.tb=(s.tb||0)-dt;if(s.tb>0)return;var b=null,i;s.bl.forEach(function(x){if(!b||x.d<b.d)b=x});if(!b)return;
    if(s.vb!==b){s.vb=b;s.tb=B.t*(.5+s.q()*.6);s.cib=choix(s,b,s.q()<B.e);return}
    var i0=va(s,b.l),k=((i0-s.cib)%s.n+s.n)%s.n;if(!k)return;if(k>s.n/2)k-=s.n;tourne(s,k>0?1:-1);s.tb=.1+B.t*.12}
  function choix(s,b,faux){var n=s.n,i,best=0,bv=-1e9;for(i=0;i<n;i++){var k=s.co[i],y=k.length,v=-y*y*.55+s.q()*(faux?30:.8),c=b.cam?-1:b.c;if(y>=MAX)v-=90;if(c<8){var g=0;[[(i+1)%n,y],[(i+n-1)%n,y],[i,y-1]].forEach(function(q){var f=s.co[q[0]][q[1]];if(f&&f.c===c){g++;[[(q[0]+1)%n,q[1]],[(q[0]+n-1)%n,q[1]],[q[0],q[1]-1],[q[0],q[1]+1]].forEach(function(z){if(z[0]===i&&z[1]===y)return;var e=s.co[z[0]][z[1]];if(e&&e.c===c)g++})}});v+=g>1?16+g*3:g*5}
      if(v>bv){bv=v;best=i}}return best}

  /* ---------- dessin ---------- */
  /* une tranche de l'hexagone : côté d'angle a, entre les distances d et d + h */
  function TT(c,k){return PP_BEAU.ton(c,k)}
  function tranche(g,n,a,d,h,c,m){var k=Math.cos(Math.PI/n),w=Math.PI/n,r=d/k,q=(d+h)/k,e=m||0,o=e/Math.max(20,d+h/2);g.fillStyle=c;g.beginPath();g.moveTo(Math.cos(a-w+o)*(r+e),Math.sin(a-w+o)*(r+e));g.lineTo(Math.cos(a-w+o)*(q-e),Math.sin(a-w+o)*(q-e));g.lineTo(Math.cos(a+w-o)*(q-e),Math.sin(a+w-o)*(q-e));g.lineTo(Math.cos(a+w-o)*(r+e),Math.sin(a+w-o)*(r+e));g.closePath();g.fill()}
  function poly(g,n,a,d,c){var k=Math.cos(Math.PI/n),i;g.fillStyle=c;g.beginPath();for(i=0;i<n;i++){var t=a+(i*2+1)*Math.PI/n;g.lineTo(Math.cos(t)*d/k,Math.sin(t)*d/k)}g.closePath();g.fill()}
  function bloc(g,s,a,d,b,t,o){var c=b.c===8?PIER:b.c===9?COUL[Math.floor(t*7)%5]:COUL[b.c],h=HB;if(o&&o.nuit)c='#4d4a78';
    if(b.m!=null){var k=cl(b.m/.2);g.globalAlpha=k;tranche(g,s.n,a,d-(1-k)*4,h+(1-k)*8,'#fff');g.globalAlpha=1;return}
    if(b.n)c=Q.nuance(c,.6*cl(b.n/.14));if(!(o&&o.nuit)&&d>LIM)PP_BEAU.halo(g,Math.cos(a)*(d+h/2),Math.sin(a)*(d+h/2),Math.min(90,d*.4),c,.3);tranche(g,s.n,a,d,h,TT(c,-.62),.2);tranche(g,s.n,a,d+1.5,h-2,TT(c,-.25),1);tranche(g,s.n,a,d+4,h-5,c,1.6);tranche(g,s.n,a,d+h-6.500,4.5,TT(c,.42),1.6);tranche(g,s.n,a,d+h-3,1.6,TT(c,.72),3);
    var x=Math.cos(a)*(d+h/2+1.500),y=Math.sin(a)*(d+h/2+1.500);
    if(o&&o.nuit)return;if(b.b){circ(g,x,y,5.600,'#1b1815');circ(g,x-1.500,y-1.700,1.600,'#fff')}else if(b.c===9)Q.etoile(g,x,y,6.500,'#fff');else if(b.cam){g.save();g.translate(x,y);g.rotate(a+Math.PI/2);g.fillStyle='#fff';[-7,0,7].forEach(function(q){g.beginPath();g.arc(q,0,2,0,6.29);g.fill()});g.restore()}
    else if(b.c===8){g.save();g.translate(x,y);g.rotate(a+Math.PI/2);g.strokeStyle='rgba(20,18,16,.45)';g.lineWidth=2;g.beginPath();g.moveTo(-9,-3);g.lineTo(-3,2);g.lineTo(2,-3);g.lineTo(9,2);g.stroke();g.restore()}}
  var BASE=-Math.PI/2;
  function peintHex(g,s,x,y,w,h,c,o){o=o||{};var n=s.n,pas=2*Math.PI/n,e=o.ech||1,t=s.t,i,j,nu=s.r.nuit;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=nu?'#17162e':c;g.fillRect(x,y,w,h);g.translate(x+w/2,y+h/2+(o.dy||0));
    /* le fond : des anneaux qui se resserrent */
    var f0=nu?'rgba(255,255,255,.035)':'rgba(255,255,255,.06)';for(i=7;i>0;i--){var d0=((i-(t*.16)%1)*86)*e+LIM*e;poly(g,n,BASE,d0,i%2^(Math.floor(t*.16)%2)?f0:'rgba(0,0,0,.07)')}g.translate(-w/2,-h/2-(o.dy||0));PP_BEAU.vignette(g,0,0,w,h,nu?.7:.6);g.translate(w/2,h/2+(o.dy||0));
    g.scale(e,e);
    /* le terrain et sa limite */
    var da=s.gx>0?Math.sin(s.gx/.12*3.14)*.02:0;PP_BEAU.ombre(g,6,14,LIM*1.5,LIM*1.45,.6);poly(g,n,s.a+BASE,LIM+10,s.fini&&!s.ok?'#c42a12':'#0f0d0c');poly(g,n,s.a+BASE,LIM+8,s.fini&&!s.ok?'#ff7a5c':nu?'#4a4680':TT(c,.35));poly(g,n,s.a+BASE,LIM+5,'#0f0d0c');poly(g,n,s.a+BASE,LIM+2,PP_ARCADE_DESSIN.rad(g,0,0,LIM*1.1,nu?['#26234a','#17152f','#0a0918']:['#443c36','#2a2521','#171411'],0,0));
    for(i=0;i<n;i++){var a=i*pas+BASE+s.a,k=s.co[i],hot=k.length>=MAX-2;g.globalAlpha=hot?.35+.25*Math.sin(t*9):.5;tranche(g,n,a,R0,MAX*HB,hot?'#7a2015':i%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.015)');g.globalAlpha=1}
    for(i=0;i<n;i++){a=i*pas+BASE+s.a+da;k=s.co[i];for(j=0;j<k.length;j++)bloc(g,s,a,R0+j*HB+k[j].y,k[j],t)}
    PP_BEAU.halo(g,0,0,R0*2.1,CO.Y,.14+.05*Math.sin(t*2.4)+(s.gx>0?.2:0));poly(g,n,s.a+BASE,R0,'#0f0d0c');poly(g,n,s.a+BASE,R0-2,PP_ARCADE_DESSIN.lin(g,-R0,-R0,R0,R0,['#ffffff','#c9bfae','#7d7364']));poly(g,n,s.a+BASE,R0-6,PP_ARCADE_DESSIN.rad(g,0,0,R0,['#ffffff','#f4eee2','#d8cebc']));if(s.tc>0&&!s.fini){g.strokeStyle='#d59a10';g.lineWidth=5;g.lineCap='butt';g.beginPath();g.arc(0,0,R0-12,-1.571,-1.571+6.283*s.tc/2.4);g.stroke()}
    if(s.combo>1&&s.tc>0)big(g,'×'+s.combo,0,1,27,'#1b1815');
    /* les blocs qui tombent, et une flèche au bord quand ils sont encore dehors */
    s.bl.forEach(function(b){var a=b.l*pas+BASE;bloc(g,s,a,b.d,b,t,{nuit:nu&&b.d>LIM+48&&!s.fini})});
    if(s.r.vent&&s.tv>4&&!s.fini){var u=(s.tv-4)/1.4;g.globalAlpha=.4+.6*Math.abs(Math.sin(u*9));g.strokeStyle='#fff';g.lineWidth=7;g.lineCap='round';for(i=0;i<3;i++){var z=i*2.094+u*1.2*s.sv;g.beginPath();g.arc(0,0,LIM+34,z,z+.75);g.stroke();var q=s.sv>0?z+.75:z,r=LIM+34;g.fillStyle='#fff';g.save();g.rotate(q);g.translate(r,0);if(s.sv<0)g.scale(1,-1);g.beginPath();g.moveTo(-15,-2);g.lineTo(0,19);g.lineTo(15,-2);g.fill();g.restore()}g.globalAlpha=1}
    PP_ARCADE_DESSIN.eclats(g,s.fx||[]);
    s.mt.forEach(function(m){g.globalAlpha=cl((1.1-m.t)*3);big(g,m.s,0,-LIM*.55-U.eo(cl(m.t/.9))*50,28+Math.min(5,m.c)*4,m.c>1?CO.Y:'#fff');g.globalAlpha=1});
    g.restore()}

  /* ---------- une partie ---------- */
  function branche(p,s,muet){s.bruit=function(k){if(!muet)T.bruit(p,k)};s.dit=function(t,c){if(!muet)T.dit(p,t,c)};s.fx=[];return s}
  function pasFx(s,dt){var i,pas=2*Math.PI/s.n;s.ev.forEach(function(e){e.q.forEach(function(q){var a=q[0]*pas+BASE+s.a,d=R0+(q[1]+.5)*HB;for(i=0;i<4;i++)s.fx.push({x:Math.cos(a)*d+(Math.random()-.5)*30,y:Math.sin(a)*d+(Math.random()-.5)*30,vx:Math.cos(a)*120+(Math.random()-.5)*260,vy:Math.sin(a)*120+(Math.random()-.5)*260,t:1,c:i%3?e.c:'#fff',r:4+Math.random()*5})})});s.ev=[];if(s.fx.length>140)s.fx.splice(0,s.fx.length-140);
    for(i=s.fx.length-1;i>=0;i--){var f=s.fx[i];f.t-=dt*1.8;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.t<=0)s.fx.splice(i,1)}for(i=s.mt.length-1;i>=0;i--)if((s.mt[i].t+=dt)>1.1)s.mt.splice(i,1)}
  function mk(o,l){var p=T.partie(o),g=1+Math.floor(Math.random()*1e9);p.he=l.map(function(x,i){var s=branche(p,hexa(x.r,x.bot,x.r.g||g),i>0&&l[0].bot==null&&x.bot);s.n0=x.n;return s});
    p.sim=function(dt){var a=p.he[0],b=p.he[1];p.he.forEach(function(s){if(!s.fini)pasHex(s,dt);pasFx(s,dt);if(s.sec&&!(s.bot&&p.live))T.secoue(p,s.sec)});
      if(p.att&&p.salon){var au=0,ot=Object.keys(p.ps||{}).filter(function(i){return i!==net.me.id&&!p.ps[i].x});Object.keys(p.ps||{}).forEach(function(i){if(i!==net.me.id)au+=p.ps[i].a||0});var du=Math.floor(au/Math.max(1,Object.keys(p.ps).length-1));if(du>(p.eu||0)&&ot.length){a.recu+=du-(p.eu||0);p.eu=du}}
      else if(p.att&&b){[[a,b],[b,a]].forEach(function(z){var d=z[0].at-(z[0].au||0);if(d>0){z[1].recu+=d;z[0].au=z[0].at}})}
      if(a.r.tmax&&p.t>=a.r.tmax&&!a.fini)p.he.forEach(function(s){if(!s.fini){s.fini=1;s.ok=1;s.temps=1}});
      if(p.salon){if(a.fini&&p.ph==='jeu'){p.ph='finit';p.t=0}return}
      if(!b){if(a.fini)T.fini(p,!!a.ok,a.temps?'temps':'plein');return}
      if(a.fini||b.fini){p.ga=a.r.tmax&&a.temps?(a.pts>=b.pts?0:1):a.fini?a.ok?0:1:b.ok?1:0;p.av=Math.abs(a.nb-b.nb);T.fini(p,p.duo?true:p.ga===0,a.fini&&!a.ok?'plein':'duel')}};
    p.apres=function(dt){p.he.forEach(function(s){s.t+=dt;pasFx(s,dt)})};
    p.annonceFin=function(){var a=p.he[0];return p.duo?['Joueur '+(p.ga+1)+' gagne !','']:p.he.length>1?[p.ok?'Tu gagnes !':p.he[1].n0+' gagne !',a.nb+' blocs contre '+p.he[1].nb]:p.ok?[a.temps?'Temps écoulé !':'Réussi !',Q.fr(a.pts)+' points']:['L\'hexagone est plein',Q.fr(a.pts)+' points']};
    p.dehors=function(){return p.ph==='finit'};
    p.ou=function(W,H){return [W/2,T.HB+(H>W&&p.he.length<2?96:34)]};
    p.peint=function(g,W,H,nu){var v=H>W,n=p.he.length,y=nu?0:T.HB,i,a=p.he[0],r=a.r,b=r.but;
      if(n>1){for(i=0;i<n;i++){var s=p.he[i];if(v){var hh=(H-y)/2,yy=y+(p.duo?i:1-i)*hh;peintHex(g,s,0,yy,W,hh,p.c,{ech:hh/440})}else peintHex(g,s,i*W/2,y,W/2,H-y,p.c,{ech:.98})}g.fillStyle='#141210';if(v)g.fillRect(0,y+(H-y)/2-3,W,6);else g.fillRect(W/2-3,y,6,H);
        if(!nu)p.he.forEach(function(s,i){var x=v?12:i*W/2+12,yy=y+(v?(p.duo?i:1-i)*(H-y)/2:0)+12,t=b?s.nb+' / '+b.v:Q.fr(s.pts);box(g,x,yy,v?150:170,58,10,'rgba(20,18,16,.88)');lab(g,s.n0,x+12,yy+18,16,'#d8d0c1','left',146);big(g,t,x+12,yy+41,24,CO.Y,146,'left')})}
      else{var aut=p.salon?Object.keys(p.ps||{}).filter(function(i){return i!==net.me.id}):[],L=aut.length&&!v?W-230:W,hh=H-y-(aut.length&&v?120:0);peintHex(g,a,0,y,L,hh,p.c,{ech:v?Math.min(1.36,W/400):nu?1.3:1.16});if(aut.length)voisins(g,p,aut,v?0:L,v?H-120:y,v?W:230,v?120:H-y,v);
        if(!nu){/* le but, en grand, à gauche ; le chrono à droite */
          var big1=b?b.k==='tps'?Math.max(0,b.v-Math.floor(a.t))+' s':b.k==='cb'?'×'+a.mx+' / ×'+b.v:fait(a)+' / '+b.v:Q.fr(a.pts),q=b&&b.k!=='pt'?22:0;if(b)box(g,14,y+14,v?150:168,q?74:52,11,'rgba(20,18,16,.88)');if(!b);else if(b&&(b.k==='co'||b.k==='pi')){box(g,28,y+28,24,24,5,b.k==='pi'?PIER:COUL[b.c]);big(g,big1,62,y+41,29,CO.Y,100,'left')}else big(g,big1,28,y+41,31,CO.Y,140,'left');if(q)lab(g,Q.fr(a.pts)+' points',28,y+72,16,'#d8d0c1','left',140);
          var re=r.tmax?Math.max(0,r.tmax-(p.ph==='jeu'?p.t:p.ph==='carte'?0:r.tmax)):null;if(re!=null){box(g,L-114,y+14,100,40,10,re<10?CO.R:'rgba(20,18,16,.88)');big(g,Q.duree(Math.ceil(re)),L-64,y+34,27,'#fff')}}}
      if(!nu){var d;if(p.L&&!p.L.boss){var E=et(p);d={e:E,t:p.L.p3?Q.fr(a.pts)+' points':Math.floor(a.t)+' s'}}else if(p.rec&&!v)d='Record : '+p.rec;T.haut(p,g,W,n>1?[p.duo?'2 joueurs':p.att?'Duel':'Course','#3a342c']:[p.L?p.L.n:Q.fr(a.pts)+' points','#3a342c',CO.Y],d)}};return p}
  function et(p){var a=p.he[0],L=p.L;return L.p3?a.pts>=L.p3?3:a.pts>=L.p2?2:1:a.t<=L.s3?3:a.t<=L.s2?2:1}
  function voisins(g,p,l,x,y,w,h,v){g.fillStyle='#1b1815';g.fillRect(x,y,w,h);var n=l.length,cw=v?w/n:w/(n>3?2:1),li=v?1:Math.ceil(n/(n>3?2:1));l.forEach(function(id,k){var s=p.ps[id],cx=x+(v?k:n>3?k%2:0)*cw+cw/2,ch=h/li,cy=y+(v?0:Math.floor(k/(n>3?2:1)))*ch,R=Math.min(ch-62,(cw-20)*.86,170)/2,q=(s.h||[]),c=Q.couleur(id);lab(g,s.n,cx,cy+17,15,'#fff','center',cw-12);big(g,Q.fr(s.p||0),cx,R<14||v&&n>4?cy+52:cy+44+R*2,22,s.x?'#8d857a':CO.Y);if(R<14||v&&n>4)return;g.save();g.translate(cx,cy+26+R);var m=q.length||6,z=R/LIM;g.scale(z,z);g.globalAlpha=s.x?.35:1;poly(g,m,BASE,LIM,'#3a342c');q.forEach(function(e,i){if(e)tranche(g,m,i*2*Math.PI/m+BASE,R0,Math.min(MAX,e)*HB,e>=MAX-1?CO.R:c,1)});poly(g,m,BASE,R0,'#f1ece2');g.restore();g.globalAlpha=1})}

  /* ---------- parties rapides et mini-jeux ---------- */
  function regD(d,x){return Object.assign({v:DIF[d].v,nc:DIF[d].nc},x)}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')} /* les records d'avant la refonte sont ceux de Facile */
  var MI={nuit:['Dans le noir',{nuit:1},'#3a3472','La couleur ne se voit qu\'au dernier moment'],vent:['Coup de vent',{vent:1},'#3f7fae','Le vent tourne l\'hexagone toutes les 5 secondes'],bombes:['Tout péter',{bo:.3},'#a5301c','Casse une bombe : elle emporte ses voisins'],huit:['Huit côtés',{n:8,nc:5},'#1c7f96','Huit côtés et cinq couleurs']};
  var BOT=[{e:.4,t:.75},{e:.22,t:.5},{e:.1,t:.3},{e:.02,t:.14}],film={};
  function faitP(q,x,live){var d=A?A.diff():0,V={e:.06,t:.3};
    if(q==='niveau'){if(x.boss)return mk({regle:'Le premier à '+x.r.but.v+' blocs cassés gagne'},[{r:x.r,n:'Toi',bot:live?null:V},{r:x.r,n:x.rob,bot:x.bot}]);return mk({regle:x.k==='co'?x.but+', les autres aussi peuvent partir':REG[x.k]},[{r:x.r,bot:live?null:V}])}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];return mk({c:M.c,titre:''},[{r:Object.assign({nc:4,v:1.05},M.r),bot:{e:.2,t:.22}}])}
    if(q==='mini'){var m=MI[x];return mk({c:m[2],titre:m[0],regle:m[3],rec:recN(x,d)},[{r:regD(d,m[1]),bot:live?null:V}])}
    var c=WO[[0,1,3,5,7,8][Math.floor(Math.random()*6)]].c;
    if(x==='pts')return mk({c:c,titre:'Partie sans fin',regle:'Marque le plus de points avant que l\'hexagone soit plein',rec:recN('pts',d)},[{r:regD(d,{})}]);
    if(x==='deux')return mk({c:c,titre:'2 minutes',regle:'Marque le plus de points en 2 minutes',rec:recN('deux',d)},[{r:regD(d,{tmax:120})}]);
    if(x==='bot')return mk({c:DIF[d].c,titre:Q.BOT[d],regle:'Tes grands groupes lui envoient des pierres, fais-le déborder',att:1},[{r:regD(d,{}),n:'Toi'},{r:regD(d,{}),n:Q.BOT[d],bot:BOT[d]}]);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Les grands groupes envoient des pierres à l\'autre',att:1},[{r:regD(d,{}),n:'Joueur 1'},{r:regD(d,{}),n:'Joueur 2'}])}
  function recN(k,d){var b=PP.store('ag-hextris-'+cle(k,d));return b?Q.fr(b)+' points':''}
  function bilan(C,p,q,k){var s=p.he[0],d=A.diff(),v;if(s.nb)Q.gagne(Math.min(25,Math.floor(s.nb/6)),'blocs cassés à Hextris');
    if(p.duo)return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[Q.fr(p.he[0].pts),'joueur 1'],[Q.fr(p.he[1].pts),'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,'bot',DIF[d],d,p.ok,'Hextris');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[Q.fr(s.pts),'points'],[s.nb,'blocs cassés'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    var nb=s.pts>0&&C.best(cle(k,d),s.pts);return {t:Q.fr(s.pts)+' points !',h:Q.stats([[s.nb,'blocs cassés'],['×'+s.mx,'meilleur combo'],[Q.duree(s.t),'tenu']])+Q.record(nb,recN(k,d)||'—'),ok:!!nb,v:s.nb>=60}}
  var IC='<svg class="ic-hx" viewBox="0 0 32 28" aria-hidden="true"><g class="r"><path d="M8.500 1h15L31 14l-7.500 13h-15L1 14zm2.300 4L5.600 14l5.200 9h10.400l5.200-9-5.200-9z" fill-rule="evenodd"/><path class="t" d="M12.800 8.500h6.400L22.400 14l-3.200 5.500h-6.400L9.600 14z"/></g></svg>',CH='<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g></svg>';
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',HX='M23 1h18l9 16-9 16H23l-9-16z',A;
  A=T.jeu({id:'hextris',nom:'Hextris',px:'hx',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[540,900],avance:720,avanceN:240,
    cartes:[{k:'pts',n:'Partie sans fin',d:'Le plus de points possible',ico:IC},{k:'deux',n:'2 minutes',d:'Le plus de points en 2 minutes',ico:CH},{k:'bot',n:'Contre le robot',d:'Fais déborder son hexagone',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son hexagone',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,a=recN('pts',d),b=recN('deux',d);return {pts:a?'Record : '+a:'',deux:b?'Record : '+b:'',bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'nuit',n:'Dans le noir',d:'La couleur se montre au dernier moment'},{k:'vent',n:'Coup de vent',d:'Le vent tourne l\'hexagone à ta place'},{k:'bombes',n:'Tout péter',d:'Des bombes partout, fais-les sauter'},{k:'huit',n:'Huit côtés',d:'Plus de côtés et cinq couleurs'}],
    rec:function(C,k){var r=recN(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>Des blocs de couleur tombent vers l\'hexagone. Tourne-le pour les poser côte à côte : dès que 3 blocs de la même couleur se touchent, ils éclatent. Si un côté dépasse la ligne, c\'est perdu.</p><p>Un groupe de 5 rapporte bien plus qu\'un groupe de 3, et casser des groupes très vite fait monter le combo. L\'étoile va avec toutes les couleurs.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Hextris. On joue de 2 à 8, chacun son hexagone, en même temps.</p><p class="av-k">D\'après une idée de Logan Engstrom et Garrett Finucane.</p>',
    fait:faitP,bilan:bilan,etoiles:function(p){return p.L.boss?p.av>=8?3:p.av>=4?2:1:et(p)},
    stats:function(p){var s=p.he[0],L=p.L;return L.boss?[[s.nb+' – '+p.he[1].nb,'blocs cassés']]:L.p3?[[Q.fr(s.pts),'points'],[Q.fr(L.p3),'pour 3 étoiles']]:[[Math.ceil(s.t)+' s','ton temps'],[L.s3+' s','pour 3 étoiles']]},
    rate:function(p){return p.why==='plein'?'Un côté a dépassé la ligne':'Le robot a fini avant toi'},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>A</kbd> et <kbd>D</kbd> · joueur 2 : <kbd>←</kbd> et <kbd>→</kbd> · au doigt : chacun sa moitié d\'écran':'<kbd>←</kbd> <kbd>→</kbd> ou un appui à gauche ou à droite : tourner · <kbd>↓</kbd> ou un appui au centre : accélérer'},
    touche:function(p,c,on){var a=p.he[0],b=p.duo&&p.he[1];if(c==='ArrowDown'||c==='KeyS'&&!b||c==='Space'){(b&&c==='ArrowDown'?b:a).vite=on?1:0;return}if(c==='KeyS'){a.vite=on?1:0;return}if(!on||p.ph!=='jeu')return;
      var k=c==='KeyA'?[a,-1]:c==='KeyD'?[a,1]:c==='ArrowLeft'?[b||a,-1]:c==='ArrowRight'?[b||a,1]:null;if(k)tourne(k[0],k[1])},
    pointe:function(p,t,x,y,e,C){var a=p.he[0],b=p.he[1],W=C.W,H=C.H,v=H>W;if(t==='up'){p.he.forEach(function(s){if(!s.bot)s.vite=0});return}if(t!=='down'||p.ph!=='jeu')return;if(e.preventDefault&&e.pointerType!=='mouse')e.preventDefault();var s=a,x0=W/2,y0=T.HB+(H-T.HB)/2,z=40;
      if(b){var hh=(H-T.HB)/2;if(v){if(p.duo){var i=y<T.HB+hh?0:1;s=p.he[i];y0=T.HB+hh*(i+.5)}else y0=T.HB+hh*1.5}else{if(p.duo)s=x<W/2?a:b;x0=s===a?W/4:W*.75;if(!p.duo)x0=W/4}}
      if(Math.hypot(x-x0,y-y0)<z){s.vite=1;return}tourne(s,x<x0?-1:1)},
    salon:{titre:'Hextris entre potes',modes:{points:['Aux points','Le plus de points en 2 minutes',SV+'<path class="c" d="'+HX+'"/><path class="k" d="M27 8h10l5 9-5 9H27l-5-9z"/></svg>'],debout:['Le dernier debout','Tes grands groupes envoient des pierres aux autres',SV+'<path class="a" d="'+HX+'"/><path class="b" d="M30 7h4v14h-4zM30 24h4v4h-4z"/></svg>'],
        nuit:['Dans le noir','2 minutes, la couleur se voit au dernier moment',SV+'<path class="k" d="'+HX+'"/><path class="b" d="M37 9a9 9 0 1 0 3 13 8 8 0 0 1-3-13z"/></svg>'],huit:['Huit côtés','2 minutes, huit côtés et cinq couleurs',SV+'<path class="c" d="M25 1h14l10 10v13l-10 9H25l-10-9V11z"/><path class="b" d="M28 9h8l6 6v5l-6 6h-8l-6-6v-5z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'d',l:'Vitesse',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'points',N:3,d:0}},
    sm:{max:8,fait:function(m){var r=regD(m.R.d,m.R.m==='debout'?{}:{tmax:120});r.g=m.g;if(m.R.m==='nuit')r.nuit=1;if(m.R.m==='huit'){r.n=8;r.nc=5}return mk({regle:m.R.m==='debout'?'Le dernier debout gagne la manche':'Le plus de points en 2 minutes gagne la manche',att:m.R.m==='debout'},[{r:r}])},
      etat:function(p){var s=p.he[0];return {p:s.pts,a:s.at,t:Math.round(s.t*10),x:s.fini?1:0,h:s.co.map(function(k,i){return s.co[va(s,i)].length})}},propre:function(s){return {p:Math.max(0,Math.min(1e6,s.p|0)),a:Math.min(9999,s.a|0),t:s.t|0,x:s.x?1:0,h:Array.isArray(s.h)?s.h.slice(0,8).map(function(x){return Math.max(0,Math.min(9,x|0))}):[]}},
      finie:function(R,ps){var l=Object.keys(ps),v=l.filter(function(i){return !ps[i].x});return !v.length||R.m==='debout'&&v.length<2&&l.length>1},ordre:function(R,ps,ids){return ids.slice().sort(function(a,b){return R.m==='debout'?(ps[a].x||0)-(ps[b].x||0)||(ps[b].t||0)-(ps[a].t||0)||(ps[b].p||0)-(ps[a].p||0):(ps[b].p||0)-(ps[a].p||0)})}}});
  PP.hextris.mk=mk;PP.hextris.tourne=tourne;PP.hextris.et=et;
})();
