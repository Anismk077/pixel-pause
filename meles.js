/* Pixel Pause — Mots mêlés (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; boutons et fond : table.js ; les thèmes : mots-listes.js.
   Règles r : n taille de la grille, k mots, dir directions (2 : → ↓, 4 : + diagonales, 8 : aussi à l'envers), sec chrono, gel (lettres gelées), nuit (lampe),
   cache (la liste ne montre que la première lettre), lave (elle monte avec le chrono), tour (la grille tourne à chaque mot), leurre (que les lettres du mot), sansfin, duo.
   Un mot = {w, c: [cases], f: 0 ou le numéro du joueur + 1, t: âge}. Une case = y * n + x, dans la grille de départ ; p.rot = quarts de tour à l'écran. */
(function(){
  'use strict';
  var T=PP_TERRAIN,B=PP_TABLE,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,M=PP_MOTS,big=U.big,lab=U.lab,box=U.box,cl=U.cl,eo=U.eo,net=PP.net,PM=12,ABC='ABCDEFGHILMNOPRSTU'.split('');
  var DD=[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]],TR=['#f2a93b','#5cc27a','#6fb0ff','#e88ac0','#b79bff','#ff9170','#5fcfd0','#d9c84a'],COJ=['#ff8a70','#6fb0ff'];
  var DIF=T.dif([{t:'8 mots, en ligne ou en diagonale'},{t:'9 mots, aussi à l\'envers'},{t:'10 mots dans une grille plus grande'},{t:'12 mots, et la liste ne montre que la première lettre'}]),
    BASE=[{n:10,k:8,dir:4,sec:180},{n:10,k:9,dir:8,sec:180},{n:12,k:10,dir:8,sec:180},{n:12,k:12,dir:8,sec:240,cache:1}],ROBS=[15,10.5,7.5,5.5];
  var WO=[{n:'L\'école',c:'#2c8f56',s:'foret',t:'Trouve les mots en ligne et en colonne',r:{n:8,k:5,dir:2}},
    {n:'La ville',c:'#b8690c',s:'ville',t:'Nouveau : des mots en diagonale',r:{n:8,k:6,dir:4}},
    {n:'La mer',c:'#1c7f96',s:'mer',t:'Nouveau : des mots à l\'envers',r:{n:9,k:6,dir:8}},
    {n:'La savane',c:'#b5562b',s:'desert',t:'Nouveau : la liste ne montre que la première lettre',r:{n:9,k:6,dir:4,cache:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : des mots gelés, chaque mot trouvé en dégèle un',r:{n:9,k:7,dir:4,gel:1}},
    {n:'L\'espace',c:'#3a3472',s:'nuit',t:'Nouveau : il fait noir, ta lampe éclaire autour de toi',r:{n:9,k:6,dir:4,nuit:1}},
    {n:'Le goûter',c:'#c2477f',s:'bonbon',t:'Nouveau : la grille tourne à chaque mot trouvé',r:{n:9,k:7,dir:4,tour:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : la lave monte et cache les lettres',r:{n:10,k:7,dir:4,lave:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : un seul mot, caché parmi ses propres lettres',r:{n:8,k:1,dir:8,leurre:1,suite:3}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{n:10,k:8,dir:8,gel:1,nuit:1},{n:10,k:8,dir:8,tour:1,cache:1},{n:10,k:8,dir:8,lave:1},{n:9,k:1,dir:8,leurre:1,suite:4},{n:10,k:8,dir:8,gel:1,cache:1},{n:10,k:8,dir:8,tour:1,lave:1}];
  function nomR(r){return r.leurre?'L\'aiguille':r.lave?'La lave monte':r.nuit?'Dans le noir':r.gel?'Mots gelés':r.tour?'La grille tourne':r.cache?'Liste secrète':r.dir===8?'À l\'envers':r.dir===4?'En diagonale':'Tout droit'}
  function phrase(r){return r.leurre?'Un seul mot, caché parmi ses propres lettres':r.nuit?'Il fait noir : ta lampe éclaire autour de toi':r.gel?'Chaque mot trouvé dégèle un autre mot':r.lave?'La lave monte et cache les lettres, fais vite':r.tour?'La grille tourne à chaque mot trouvé':r.cache?'La liste ne montre que la première lettre':'Glisse de la première à la dernière lettre'}

  /* ---------- niveaux : 10 grilles et 2 duels contre le robot par monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,W=WO[w],d=n/(NB-1),L={i:n,w:w,c:W.c,d:d,th:W.r?w:n%10},r=Object.assign({},W.r||FIN[i%6]);
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;delete r.lave;delete r.nuit;delete r.suite;if(r.leurre){r={n:10,k:9,dir:8}}r.k=i===11?Math.min(11,r.k+4):r.k+1;if(r.k%2===0)r.k++;if(i===11&&r.n<10)r.n++;r.bot={p:19-d*10-(i===11?1.5:0)};L.r=r;var m=(r.k+1)/2;L.but='Trouve plus de mots que le robot';L.e=['Gagne le duel','Trouve '+Math.min(r.k-1,m+1)+' mots','Trouve '+Math.min(r.k,m+2)+' mots'];L.s2=Math.min(r.k-1,m+1);L.s3=Math.min(r.k,m+2);return L}
    if(!r.leurre)r.k+=Math.floor(i/4);if(W.r&&!r.leurre&&i>7&&r.n<10)r.n++;if(w>2&&W.r&&!r.leurre&&i%4===3)r.dir=8;if(w>4&&W.r&&!r.leurre&&i===9)r.cache=1;
    var par=r.leurre?r.suite*(20-d*3):r.k*(r.n*.75+(r.dir===8?2.2:r.dir===4?1:0)+(r.nuit?4:0)+(r.cache?3.5:0)+(r.gel?1:0)+(r.tour?1.5:0))*(1.12-d*.22);
    L.s3=Math.round(par/5)*5;L.s2=Math.round(par*1.7/5)*5;if(r.lave)r.sec=Math.round(par*2.3/5)*5;L.r=r;L.n=nomR(r);
    L.but=r.leurre?'Trouve '+r.suite+' mots, un par grille':'Trouve les '+r.k+' mots';if(r.lave)L.but+=' avant la lave';L.e=['Trouve tous les mots','Finis en '+Q.duree(L.s2)+' au plus','Finis en '+Q.duree(L.s3)+' au plus'];return L}

  /* ---------- fabriquer une grille ---------- */
  function mel(q,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(q()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function grille(p,q){var r=p.r,n=r.n,l=M.TH[p.th],e,g,ws,i,j;
    if(r.leurre){var c0=l.filter(function(w){return w.length>=4&&w.length<=Math.min(7,n)&&p.deja.indexOf(w)<0});if(!c0.length){p.deja=[];c0=l.filter(function(w){return w.length>=4&&w.length<=7})}var w0=c0[Math.floor(q()*c0.length)];p.deja.push(w0);
      for(e=0;e<200;e++){g=[];for(i=0;i<n*n;i++)g.push(w0[Math.floor(q()*w0.length)]);var cs=essai(q,w0,n,r.dir,null);cs.forEach(function(c,k){g[c]=w0[k]});if(compteMot(g,n,w0)===1)break;
        /* on casse les copies en trop */for(i=0;i<n*n&&compteMot(g,n,w0)>1;i++)if(cs.indexOf(i)<0&&g[i]===w0[w0.length-1])g[i]=w0[0]===g[i]?w0[1]:w0[0];if(compteMot(g,n,w0)===1)break}
      p.g=g;p.ws=[{w:w0,c:cs,f:0,t:0}]}
    else{for(e=0;e<60;e++){g=[];ws=[];for(i=0;i<n*n;i++)g.push('');mel(q,l.filter(function(w){return w.length<=n&&w.length>=3})).sort(function(a,b){return e<20?0:b.length-a.length}).forEach(function(w){if(ws.length>=r.k||ws.some(function(o){return o.w.indexOf(w)>=0||w.indexOf(o.w)>=0}))return;var c=essai(q,w,n,r.dir,g);if(c){c.forEach(function(x,k){g[x]=w[k]});ws.push({w:w,c:c,f:0,t:0})}});if(ws.length>=r.k)break}
      for(i=0;i<n*n;i++)if(!g[i])g[i]=ABC[Math.floor(q()*ABC.length)];p.g=g;p.ws=ws.sort(function(a,b){return a.w<b.w?-1:1})}
    p.rot=0;p.ra=0;p.sel=null;p.ind0=null;p.gel={};if(r.gel){p.fr=mel(q,p.ws.map(function(w,i){return i})).slice(0,Math.floor(p.ws.length*.6));givre(p)}}
  function essai(q,w,n,nd,g){for(var t=0;t<90;t++){var d=DD[Math.floor(q()*nd)],x=Math.floor(q()*n),y=Math.floor(q()*n),L=w.length-1,ex=x+d[0]*L,ey=y+d[1]*L;if(ex<0||ey<0||ex>=n||ey>=n)continue;var c=[],ok=1,neuf=0;for(var j=0;j<=L;j++){var k=(y+d[1]*j)*n+x+d[0]*j;if(g&&g[k]&&g[k]!==w[j]){ok=0;break}if(!g||!g[k])neuf++;c.push(k)}if(ok&&(!g||neuf>1))return c}return g?null:essai(q,w,n,2,null)}
  function compteMot(g,n,w){var k=0;for(var i=0;i<n*n;i++)if(g[i]===w[0])for(var d=0;d<8;d++){var x=i%n,y=Math.floor(i/n),j=1;for(;j<w.length;j++){x+=DD[d][0];y+=DD[d][1];if(x<0||y<0||x>=n||y>=n||g[y*n+x]!==w[j])break}if(j===w.length)k++}return k}
  /* les cases gelées : celles des mots gelés, sauf si un mot libre passe dessus */
  function givre(p){p.gel={};p.ws.forEach(function(w,i){if(p.fr.indexOf(i)>=0&&!w.f)w.c.forEach(function(c){p.gel[c]=1})});p.ws.forEach(function(w,i){if(p.fr.indexOf(i)<0)w.c.forEach(function(c){delete p.gel[c]})})}

  /* ---------- une partie ---------- */
  function partie(r,o){var p=T.partie(Object.assign({r:r,bt:[],deja:[],nb:0,ind:0,sc:[0,0],tj:0,regle:phrase(r),tir:Math.random,th:Math.floor(Math.random()*10),pts:0,gr:1,te:0,fm:0},o));p.sim=sim(p);p.peint=peint(p);grille(p,p.tir);if(r.bot)p.bt0=r.bot.p*(.8+Math.random()*.5);
    p.annonceFin=function(){return p.salon?null:p.bot||p.r.duo?[p.sc[0]===p.sc[1]?'Égalité !':p.r.duo?p.noms2[p.sc[0]>p.sc[1]?0:1]+' gagne !':p.ok?'Tu gagnes !':p.robN+' gagne !',p.sc[0]+' – '+p.sc[1]]:[p.ok?'Bravo !':'Temps écoulé !',p.nbT?B.pl(p.nb,'mot'):'']};if(r.bot)p.bot=1;return p}
  function reste(p){return p.ws.filter(function(w){return !w.f}).length}
  function gele(p,i){return p.r.gel&&p.fr.indexOf(i)>=0}
  function trouve(p,i,j){var w=p.ws[i];if(w.f)return;w.f=j+1;w.t=0;w.co=p.bot||p.r.duo?COJ[j]:p.salon&&p.partage?Q.couleur(p.ids[j]):TR[(p.nb+i)%TR.length];p.nb+=j===0||!p.bot?1:0;p.sc[j]=(p.sc[j]||0)+1;p.pts+=10+w.w.length*2;p.ind0=null;
    if(p.r.gel){p.fr=p.fr.filter(function(x){return x!==i});var g=p.fr.filter(function(x){return !p.ws[x].f});if(g.length){p.fr.splice(p.fr.indexOf(g[0]),1);p.dg=.8}givre(p)}
    if(p.r.tour){p.rot=(p.rot+1)%4;p.ra=1}
    if(p.live){if(p.bot&&j)Q.son(260,170,.18,.16,'triangle');else[0,4,7].forEach(function(s,k){Q.son(440*Math.pow(2,(s+Math.min(12,p.nb))/12),440*Math.pow(2,(s+Math.min(12,p.nb))/12),.12,.11,'triangle',k*.06)})}
    if(p.r.duo){p.tj=1-p.tj;p.te=0}
    if(p.nbT&&p.bonus){p.lim+=p.bonus}
    if(!reste(p))p.fm=p.r.leurre?.8:.7}
  function valide(p){var s=p.sel;p.sel=null;if(!s||p.fm||s.a===s.b)return;var i,t=chemin(p,s.a,s.b);if(!t)return;var a=t.join(),b=t.slice().reverse().join();
    for(i=0;i<p.ws.length;i++){var c=p.ws[i].c.join();if(c===a||c===b){if(p.ws[i].f){return}if(gele(p,i)){B.dit(p,'Ce mot est encore gelé','#bfe6ff');return}if(p.salon&&p.partage){prend(p,i);return}trouve(p,i,p.r.duo?p.tj:0);return}}
    if(p.r.leurre){var m=t.map(function(c){return p.g[c]}).join('');if(m===p.ws[0].w||m.split('').reverse().join('')===p.ws[0].w){p.ws[0].c=t;trouve(p,0,0);return}}
    p.faux=t;p.ft=.4;if(p.live)Q.son(190,130,.12,.12,'square')}
  function chemin(p,a,b){var n=p.r.n,x=a%n,y=Math.floor(a/n),X=b%n,Y=Math.floor(b/n),dx=X-x,dy=Y-y,L=Math.max(Math.abs(dx),Math.abs(dy)),c=[];if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return null;for(var i=0;i<=L;i++)c.push((y+Math.sign(dy)*i)*n+x+Math.sign(dx)*i);return c}
  function indice(p){if(p.fm||p.salon||p.ph!=='jeu')return;var l=p.ws.map(function(w,i){return i}).filter(function(i){return !p.ws[i].f&&!gele(p,i)});if(!l.length||p.ind0!=null)return;p.ind0=p.ws[l[Math.floor(Math.random()*l.length)]].c[0];p.ind++;if(p.live)Q.son(700,1100,.16,.14,'triangle')}
  /* un mot pris sur la grille commune d'un salon : le plus tôt l'emporte */
  function prend(p,i){if(p.pris[i]==null){p.pris[i]=Math.round(p.t*100)/100;partageMaj(p)}}
  function partageMaj(p){var q={};p.ids.forEach(function(id,j){var l=id===net.me.id?p.pris:(p.ps[id]||{}).p||{};for(var i in l)if(!q[i]||l[i]<q[i][0]||l[i]===q[i][0]&&j<q[i][1])q[i]=[l[i],j]});p.sc=p.ids.map(function(){return 0});for(var i in q){if(!p.ws[i])continue;p.sc[q[i][1]]++;var w=p.ws[i];if(!w.f){trouve(p,+i,q[i][1]);p.sc[q[i][1]]--}else if(w.f!==q[i][1]+1){w.f=q[i][1]+1;w.co=Q.couleur(p.ids[q[i][1]])}}}
  function sim(p){return function(dt){p.ws.forEach(function(w){if(w.f)w.t+=dt});if(p.ft>0)p.ft-=dt;if(p.ra>0)p.ra=Math.max(0,p.ra-dt*2.2);if(p.dg>0)p.dg-=dt;if(p.auto)joueur(p,dt);if(p.partage&&p.salon)partageMaj(p);
    var L=p.lim||p.r.sec;
    if(p.fm){p.fm-=dt;if(p.fm<=0){p.fm=0;if(p.salon&&!p.nbT){if(!p.sf)p.sf=p.t;p.fm=1e9;return}if(p.nbT||p.r.suite&&p.gr<p.r.suite){p.gr++;grille(p,p.tir);return}if(!p.zen&&p.r.sec&&!p.L&&!p.bot&&!p.r.duo)p.pts+=Math.max(0,Math.round(L-p.t));T.fini(p,p.bot?p.sc[0]>p.sc[1]:true);return}if(!p.nbT)return}
    if(p.bot&&!p.fm){p.bt0-=dt;if(p.bt0<=0){var l=p.ws.map(function(w,i){return i}).filter(function(i){return !p.ws[i].f&&!gele(p,i)});p.bt0=p.r.bot.p*(.6+Math.random()*.8);if(l.length)trouve(p,l[Math.floor(Math.random()*l.length)],1)}var m=p.ws.length/2;if(p.sc[1]>m||p.sc[0]>m&&!p.L){T.fini(p,p.sc[0]>p.sc[1]);return}}
    if(p.r.duo){p.te+=dt;B.tic(p,20-p.te);if(p.te>=20){p.te=0;p.tj=1-p.tj;p.sel=null;B.dit(p,'Trop tard !','#ff9a7a')}}
    if(L&&!p.bot&&!p.zen){B.tic(p,L-p.t);if(p.t>=L){if(p.salon){p.stop=1;p.sel=null;return}T.fini(p,p.nbT?p.nb>0:false)}}}}
  /* démonstration : un robot trace les mots */
  function joueur(p,dt){if(p.fm)return;p.ja=(p.ja==null?.5:p.ja)-dt;if(p.ja>0)return;if(p.jw==null){var l=p.ws.map(function(w,i){return i}).filter(function(i){return !p.ws[i].f&&!gele(p,i)});if(!l.length)return;p.jw=l[Math.floor(Math.random()*l.length)];p.jk=0}
    var w=p.ws[p.jw];if(!w||w.f){p.jw=null;return}p.jk++;p.sel={a:w.c[0],b:w.c[Math.min(p.jk,w.c.length-1)]};p.lam=p.sel.b;p.ja=.11;if(p.jk>=w.c.length){p.sel=null;p.salon&&p.partage?prend(p,p.jw):trouve(p,p.jw,p.bot||p.r.duo?p.nb%2:0);p.jw=null;p.ja=.7}}

  /* ---------- dessin ---------- */
  function place(p,W,H,nu){var v=H>W,n=p.r.n,z;if(v){z=Math.floor((W-24)/n);return {x:(W-z*n)/2,y:74,z:z,v:1}}z=Math.floor((H-(nu?28:56)-24)/n);return {x:nu?112:20,y:nu?(H-z*n)/2:56+(H-56-z*n)/2,z:z}}
  /* centre d'une case à l'écran, grille tournée de p.rot quarts de tour (p.ra : le quart de tour en cours, de 1 à 0) */
  function pos(p,L,c){var n=p.r.n,m=(n-1)/2,x=c%n-m,y=Math.floor(c/n)-m,a=p.rot*Math.PI/2;if(p.ra>0)a-=(1-eo(1-p.ra))*Math.PI/2;var C=Math.cos(a),S=Math.sin(a);return [L.x+(m+x*C-y*S+.5)*L.z,L.y+(m+x*S+y*C+.5)*L.z]}
  function caseA(p,L,x,y){var n=p.r.n,m=(n-1)/2,X=(x-L.x)/L.z-.5-m,Y=(y-L.y)/L.z-.5-m,a=-p.rot*Math.PI/2,C=Math.round(Math.cos(a)),S=Math.round(Math.sin(a)),q=Math.round(X*C-Y*S+m),r=Math.round(X*S+Y*C+m);return q>=0&&r>=0&&q<n&&r<n?r*n+q:-1}
  function trait(p,g,L,a,b,c,k,al){var A=pos(p,L,a),Z=pos(p,L,b);if(k<1){Z=[A[0]+(Z[0]-A[0])*k,A[1]+(Z[1]-A[1])*k]}g.globalAlpha=al==null?1:al;g.strokeStyle=c;g.lineWidth=L.z*.74;g.lineCap='round';g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(Z[0]+.01,Z[1]);g.stroke();g.globalAlpha=1}
  function peint(p){return function(g,W,H,nu){p.bt=[];p.nu=nu;var L=place(p,W,H,nu),n=p.r.n,s=L.z*n,i,v=L.v,A,S=p.sel;B.fond(g,W,H,p.c,p.h,ABC);
    box(g,L.x-6,L.y-1,s+12,s+12,16,'rgba(0,0,0,.28)');box(g,L.x-6,L.y-6,s+12,s+12,16,'#f6f0e2');
    g.save();U.rr(g,L.x-6,L.y-6,s+12,s+12,16);g.clip();
    p.ws.forEach(function(w){if(w.f)trait(p,g,L,w.c[0],w.c[w.c.length-1],w.co,eo(w.t/.3))});
    var se=S&&chemin(p,S.a,S.b);if(se)trait(p,g,L,S.a,S.b,p.r.duo?COJ[p.tj]:CO.Y,1);if(p.ft>0&&p.faux)trait(p,g,L,p.faux[0],p.faux[p.faux.length-1],'#e2361b',1,p.ft/.4*.5);
    if(p.ind0!=null){A=pos(p,L,p.ind0);U.ring(g,A[0],A[1],L.z*(.44+.05*Math.sin(p.h*7)),CO.R,4)}
    var lm=p.lam!=null?pos(p,L,p.lam):[L.x+s/2,L.y+s/2];if(p.mx!=null&&!p.auto)lm=[p.mx,p.my];
    for(i=0;i<n*n;i++){A=pos(p,L,i);var al=1;if(p.gel[i]){box(g,A[0]-L.z*.45,A[1]-L.z*.45,L.z*.9,L.z*.9,7,'#bfe3f5');g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(A[0]-L.z*.3,A[1]-L.z*.02);g.lineTo(A[0]-L.z*.02,A[1]-L.z*.3);g.lineTo(A[0]+L.z*.1,A[1]-L.z*.3);g.lineTo(A[0]-L.z*.3,A[1]+L.z*.1);g.fill();al=.28}
      g.globalAlpha=al;big(g,p.g[i],A[0],A[1],L.z*.56,'#1b1815');g.globalAlpha=1}
    if(p.r.nuit&&p.ph!=='finit'){var R=L.z*(p.r.n>9?2.5:2.3),gr=g.createRadialGradient(lm[0],lm[1],R*.55,lm[0],lm[1],R);gr.addColorStop(0,'rgba(18,16,38,0)');gr.addColorStop(1,'rgba(18,16,38,.985)');g.fillStyle=gr;g.fillRect(L.x-8,L.y-8,s+16,s+16);p.ws.forEach(function(w){if(w.f){trait(p,g,L,w.c[0],w.c[w.c.length-1],w.co,1,.3)}})}
    if(p.r.lave&&(p.lim||p.r.sec)){var k=cl(p.t/(p.lim||p.r.sec)),y0=L.y+s+8-(s+14)*k;if(p.ph==='carte')y0=L.y+s+8;g.beginPath();g.moveTo(L.x-8,L.y+s+10);for(i=0;i<=16;i++)g.lineTo(L.x-8+(s+16)*i/16,y0+Math.sin(p.h*2.4+i*.9)*5);g.lineTo(L.x+s+8,L.y+s+10);g.closePath();g.fillStyle='rgba(214,58,24,.93)';g.fill();g.strokeStyle='#ffb03a';g.lineWidth=5;g.stroke()}
    g.restore();
    /* la liste des mots */
    var X=v?12:L.x+s+(nu?22:26),Y=v?L.y+s+20:nu?L.y:72,w=v?W-24:W-X-(nu?108:20),h=v?H-Y-14:H-Y-(nu?L.y:18),pj=0;
    if(!nu&&(p.bot||p.r.duo)){pj=v?62:84;[0,1].forEach(function(j){var cw=(w-10)/2,x=X+j*(cw+10);if(p.r.duo&&p.tj===j&&p.ph==='jeu')box(g,x-4,Y-4,cw+8,pj+8,14,'#fff');box(g,x,Y,cw,pj,11,B.N);g.fillStyle=COJ[j];g.fillRect(x,Y+10,6,pj-20);lab(g,p.r.duo?Q.trad(p.noms2[j]):j?p.robN:'Toi',x+20,Y+pj/2,19,'#fff','left',cw-80);big(g,p.sc[j],x+cw-16,Y+pj/2,v?36:46,COJ[j],0,'right')});Y+=pj+12;h-=pj+12}
    if(!nu&&p.salon){pj=Math.min(v?110:178,Math.ceil(Math.min(8,p.ids.length)/(v?Math.min(4,p.ids.length):p.ids.length>4?2:1))*46);B.joueurs(p,g,X,Y,w,pj,function(e,id){var me=id===net.me.id;return p.partage?[p.sc[p.ids.indexOf(id)]||0]:p.nbT?[me?p.nb:e.s||0]:me&&p.sf||e.f?[Q.duree(me?p.sf:e.f),1]:[(me?p.ws.length-reste(p):e.s||0)+' / '+p.ws.length]});Y+=pj+12;h-=pj+12}
    var ind=!nu&&!p.salon&&!p.sansInd,hi=ind?52:0;if(v&&!p.salon)h=Math.min(h,60+hi+Math.ceil(p.ws.length/3)*38+20);B.pan(g,X,Y,w,h);
    if(p.r.leurre){big(g,p.ws[0].w,X+w/2,Y+(h-hi)/2-(v?0:6),v?64:nu?70:78,'#fff',w-30);if(h>150)lab(g,'Trouve ce mot',X+w/2,Y+(h-hi)/2-(v?48:70),19,'#bdb4a5')}
    else{var co=v?p.ws.length>10?4:3:p.ws.length>8||h<330?2:1,hd=h>200&&!nu?46:14,lh=Math.min(co===1?42:38,(h-hd-hi-10)/Math.ceil(p.ws.length/co)),cw=(w-28)/co;if(hd>20)lab(g,'Thème',X+18,Y+27,16,'#8d857a','left'),lab(g,WO[p.th].n,X+w-18,Y+27,18,CO.Y,'right',w-100);
      p.ws.forEach(function(q,i){var x=X+16+(i%co)*cw,y=Y+hd+(Math.floor(i/co)+.5)*lh,c=q.f?q.co:gele(p,i)?'#8fc6e2':'#fff',s=p.r.cache&&!q.f&&p.ph!=='finit'?q.w[0]+' '+q.w.slice(1).replace(/./g,'·'):q.w;big(g,s,x,y,Math.min(26,lh*.7),c,cw-14,'left');if(q.f){var m=Math.min(cw-14,g.measureText(s).width),k=eo(q.t/.3);g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(x-3,y+1);g.lineTo(x-3+(m+6)*k,y+1);g.stroke()}})}
    if(ind){B.bouton(p,g,'ind',X+16,Y+h-52,140,38,'Indice',{c:CO.Y,z:18});lab(g,p.L&&!p.bot?'Coûte une étoile':'Montre une première lettre',X+170,Y+h-32,16,'#bdb4a5','left',w-186)}
    if(nu)return;
    var c=null,d=null,Li=p.lim||p.r.sec;if(p.r.duo)c=['Au tour de '+p.noms2[p.tj],B.DUO[p.tj]];else if(Li&&!p.zen&&!p.bot)c=[Q.duree(Math.ceil(Math.max(0,Li-p.t)))];else if(!p.zen&&!p.bot)c=[Q.duree(p.ph==='jeu'?p.t:p.tf||0)];
    if(p.L&&!p.bot){var tt=p.ph==='jeu'?p.t:p.tf||0;d={e:Math.max(1,(tt<=p.L.s3?3:tt<=p.L.s2?2:1)-p.ind),t:p.r.suite?p.gr+' / '+p.r.suite:(p.ws.length-reste(p))+' / '+p.ws.length}}else if(p.nbT)d=B.pl(p.nb,'mot');else if(!p.salon)d=(p.ws.length-reste(p))+' / '+p.ws.length;
    T.haut(p,g,W,c,d);if(p.r.duo&&p.ph==='jeu')B.barre(p,g,W,1-p.te/20);else if(Li&&!p.zen&&!p.bot&&p.ph==='jeu')B.barre(p,g,W,1-p.t/Li)}}

  /* ---------- parties ---------- */
  function mini(x,d){return x==='aiguille'?{n:[7,8,9,10][d],k:1,dir:8,leurre:1}:x==='cache'?{n:[8,9,9,10][d],k:[5,6,6,7][d],dir:[4,4,8,8][d],cache:1}:x==='lampe'?{n:[8,8,9,10][d],k:[5,5,6,7][d],dir:[4,4,8,8][d],nuit:1}:{n:[8,9,9,10][d],k:[5,6,6,7][d],dir:[4,4,8,8][d],tour:1}}
  var NMI={aiguille:'L\'aiguille',cache:'Liste secrète',lampe:'La lampe',tourne:'La grille tourne'};
  function fait(q,x,live){var d=D.A?D.A.diff():0,b=BASE[d],p,o={live:live},th=Math.floor(Math.random()*10);
    if(q==='niveau')p=partie(x.r,{live:live,th:x.th,robN:x.rob});
    else if(q==='menu'){fait.i=(fait.i||0)+1;p=partie([{n:9,k:7,dir:4},{n:9,k:7,dir:4,gel:1},{n:9,k:7,dir:8,tour:1}][fait.i%3],Object.assign(o,{th:th}))}
    else if(q==='mini')p=partie(mini(x,d),Object.assign(o,{th:th,nbT:1,lim:x==='aiguille'?60:90,bonus:x==='aiguille'?3:4,titre:NMI[x],sansInd:1}));
    else if(x==='robot')p=partie(Object.assign({},b,{k:[9,9,11,13][d],sec:0,bot:{p:ROBS[d]}}),Object.assign(o,{th:th,robN:Q.BOT[d],titre:Q.BOT[d],regle:'La même grille à deux : trouve plus de mots que lui',sansInd:1}));
    else if(x==='duo')p=partie(Object.assign({},b,{k:[9,9,11,13][d],sec:0,duo:1}),Object.assign(o,{th:th,noms2:['Rouge','Bleu'],titre:'2 joueurs',regle:'Chacun son tour, 20 secondes pour trouver un mot',sansInd:1}));
    else if(x==='zen')p=partie(Object.assign({},b,{k:b.k+3,n:b.n+1,sec:0}),Object.assign(o,{th:th,zen:1,titre:'Sans chrono',regle:'Une grande grille, prends ton temps'}));
    else p=partie(Object.assign({},b),Object.assign(o,{th:th,titre:'La grille',regle:'Trouve les '+b.k+' mots avant la fin du chrono',sansInd:1}));
    if(q!=='niveau')p.c=WO[th].c;if(!live){p.auto=1;p.t=0}return p}
  function clic(p,k){if(k==='ind')indice(p)}
  function pointe(p,t,x,y,e,C){var L=place(p,C.W,C.H),c;if(t==='move'||t==='down'){p.mx=x;p.my=y}if(p.ph!=='jeu')return;var ok=!p.fm&&!p.stop&&!(p.salon&&p.moi<0)&&!p.ra;
    if(t==='down'){if(e.button)return;var k=B.sous(p,x,y);if(k){B.appuie(p,k);clic(p,k);return}c=caseA(p,L,x,y);if(c>=0&&ok){
        /* on peut aussi toucher la première puis la dernière lettre */if(p.att0!=null&&p.att0!==c&&chemin(p,p.att0,c)){p.sel={a:p.att0,b:c};p.att0=null;valide(p);return}p.sel={a:c,b:c};p.dep=0}}
    else if(t==='move'){p.vu=e.pointerType==='touch'?null:B.sous(p,x,y);if(p.sel&&!p.auto){c=proche(p,L,p.sel.a,x,y);if(c!==p.sel.b){p.sel.b=c;p.dep=1;if(p.live)Q.son(520,480,.03,.05,'triangle')}}}
    else if(t==='up'&&p.sel){if(p.sel.a===p.sel.b){p.att0=p.dep?null:p.sel.a;p.sel=null}else{p.att0=null;valide(p)}}}
  /* la case du bord la plus proche dans une des 8 directions : le doigt n'a pas besoin d'être précis */
  function proche(p,L,a,x,y){var n=p.r.n,A=pos(p,L,a),dx=x-A[0],dy=y-A[1],l=Math.hypot(dx,dy)/L.z;if(l<.55)return a;var k=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),ux=Math.round(Math.cos(k*Math.PI/4)),uy=Math.round(Math.sin(k*Math.PI/4)),m=Math.round(l/Math.hypot(ux,uy)),c=a;for(var i=1;i<=m;i++){var q=caseA(p,L,A[0]+ux*i*L.z,A[1]+uy*i*L.z);if(q<0)break;c=q}return c}
  function nomC(k){return B.cle(k==='solo'?'solo':k,D.A.dif())}
  function rec(C,k){var v=C.best(nomC(k));return v?'Record : '+B.pl(v,'mot'):'Pas encore joué'}
  var REC=null;
  function finie(R,ps){var p=REC;if(!p||p.ph==='carte')return false;if(R.m==='aiguille')return p.t>p.lim+.8;if(R.m==='partage')return !reste(p)&&p.ws.every(function(w){return w.t>.8})||p.t>300;var ids=Object.keys(ps),f=ids.filter(function(i){return ps[i].f}).map(function(i){return ps[i].f});return ids.every(function(i){return ps[i].f||ps[i].x})||p.t>300||f.length&&p.t>Math.min.apply(null,f)+30}
  function ordre(R,ps,ids){var p=REC;if(R.m==='partage')return ids.filter(function(i){return p.sc[p.ids.indexOf(i)]}).sort(function(a,b){return p.sc[p.ids.indexOf(b)]-p.sc[p.ids.indexOf(a)]});return ids.filter(function(i){return ps[i].f||ps[i].s}).sort(function(a,b){return (ps[a].f||1e9)-(ps[b].f||1e9)||ps[b].s-ps[a].s})}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={partage:['Une seule grille','Tout le monde sur la même grille, chaque mot va au plus rapide',SV+'<rect class="g" x="14" y="1" width="36" height="32" rx="4"/><path class="s a" d="M21 9h20"/><path class="s c" d="M43 17v9"/></svg>'],course:['La course','Chacun sa grille, le premier qui trouve tout gagne',SV+'<rect class="g" x="2" y="4" width="27" height="26" rx="4"/><rect class="g" x="35" y="4" width="27" height="26" rx="4"/><path class="s a" d="M8 11h15"/><path class="s c" d="M41 11h9"/></svg>'],
    cache:['Liste secrète','La course, avec seulement les premières lettres',SV+'<rect class="g" x="8" y="3" width="48" height="28" rx="4"/><rect class="b" x="14" y="9" width="7" height="7"/><rect class="b e" x="14" y="19" width="7" height="7"/></svg>'],aiguille:['L\'aiguille','Un mot par grille, le plus de mots en 90 secondes',SV+'<circle class="g" cx="28" cy="15" r="13"/><circle class="b e" cx="28" cy="15" r="7"/><path class="s a" d="M40 24l9 7"/></svg>']};
  var D={id:'mjmotsmeles',nom:'Mots mêlés',px:'mel',dif:DIF,pm:PM,mondes:WO,niveau:niveau,cols:4,couche:[960,540],debout:[540,960],avance:70,avanceN:15,fait:fait,
    cartes:[{k:'solo',n:'La grille',d:'Tous les mots avant la fin',ico:'<svg class="ic-ml" viewBox="0 0 32 28" aria-hidden="true">'+[4,12,20,28].map(function(x){return [5,14,23].map(function(y){return '<circle cx="'+x+'" cy="'+y+'" r="2"/>'}).join('')}).join('')+'<path class="t" d="M4 5l18 18"/></svg>'},{k:'robot',n:'Contre le robot',d:'La même grille à deux',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son tour',ico:Q.ICO.duo},{k:'zen',n:'Sans chrono',d:'Une grande grille, tranquille',ico:'<svg class="ic-ml" viewBox="0 0 32 28" aria-hidden="true">'+[4,12,20,28].map(function(x){return [5,14,23].map(function(y){return '<circle cx="'+x+'" cy="'+y+'" r="2"/>'}).join('')}).join('')+'<path class="t" d="M4 14h24"/></svg>'}],
    recs:function(C){var v=C.best(nomC('solo'));return {solo:v?'Record : '+v+' pts':'Pas encore joué',robot:T.vic(C,'robot',D.A.dif())||'Face à '+Q.BOT[D.A.diff()]}},
    titre:'Mini-jeux',minis:[{k:'aiguille',n:'L\'aiguille',d:'Un seul mot, caché parmi ses propres lettres'},{k:'cache',n:'Liste secrète',d:'Tu n\'as que la première lettre de chaque mot'},{k:'lampe',n:'La lampe',d:'Il fait noir, éclaire la grille avec ta souris'},{k:'tourne',n:'La grille tourne',d:'Un quart de tour à chaque mot trouvé'}],rec:rec,
    etoiles:function(p){return p.bot?Math.max(1,(p.sc[0]>=p.L.s3?3:p.sc[0]>=p.L.s2?2:1)-p.ind):Math.max(1,(p.tf<=p.L.s3?3:p.tf<=p.L.s2?2:1)-p.ind)},
    stats:function(p){return p.bot?[[p.sc[0]+' – '+p.sc[1],'mots']]:[[Q.duree(p.tf||0),'temps'],[Q.duree(p.L.s3),'pour 3 étoiles']].concat(p.ind?[[p.ind,p.ind>1?'indices':'indice']]:[])},
    rate:function(p){return p.bot?'Cherche d\'abord les mots avec une lettre rare':'La lave a tout recouvert'},
    bilan:function(C,p,q,k){var DF=D.A.dif(),i=D.A.diff(),s;
      if(k==='duo')return {t:p.annonceFin()[0],h:'<span class="q4-sc">'+[0,1].map(function(j){return '<span style="--c:'+COJ[j]+'"><b>'+p.sc[j]+'</b>'+p.noms2[j]+'</span>'}).join('')+'</span>',ok:1};
      if(k==='robot'){s=T.victoire(C,k,DF,i,p.ok,'Mots mêlés');return {t:p.ok?'Tu gagnes !':p.robN+' gagne',h:Q.stats([[p.sc[0]+' – '+p.sc[1],'mots'],s]),ok:p.ok,v:p.ok}}
      if(k==='zen')return {t:'Grille terminée !',h:Q.stats([[p.ws.length,'mots'],[Q.duree(p.tf),'temps']]),b:'Une autre grille',ok:1,v:1};
      if(k==='solo'){var n0=C.best(nomC(k),p.pts),r0=C.best(nomC(k))||0;if(n0&&p.pts)Q.gagne(2+i*2,'record à Mots mêlés');return {t:p.ok?'Tous les mots trouvés !':'Temps écoulé !',h:Q.stats([[p.nb+' / '+p.ws.length,'mots'],[p.pts,'points']])+Q.record(n0&&p.pts,r0+' pts'),ok:p.ok,v:p.ok}}
      var nb=C.best(nomC(k),p.nb),r=C.best(nomC(k))||0;if(nb&&p.nb)Q.gagne(2+i*2,'record à Mots mêlés');return {t:B.pl(p.nb,'mot')+' '+Q.trad(p.nb>1?'trouvés':'trouvé'),h:Q.record(nb&&p.nb,B.pl(r,'mot')),ok:p.nb>0,v:p.nb>=5}},
    touches:function(){return 'Glisse sur le mot, de la première à la dernière lettre · ou touche la première, puis la dernière'},
    pointe:pointe,
    regle:'<p>Les mots de la liste sont cachés dans la grille : en ligne, en colonne, en diagonale, et parfois à l\'envers. Glisse de la première à la dernière lettre pour entourer un mot. Astuce : cherche d\'abord les lettres rares, comme K, Y ou Z.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Mots mêlés. On joue jusqu\'à 8, tous sur la même grille ou chacun sur la sienne.</p>',
    salon:{titre:'Mots mêlés entre potes',modes:MOD,opts:[{k:'T',l:'Grille',v:[[0,'Petite'],[1,'Moyenne'],[2,'Grande']]},{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]}],reg:{m:'partage',T:1,N:3}},
    sm:{max:8,fait:function(m,moi){var R=m.R,t=+R.T||0,r=R.m==='aiguille'?{n:[7,8,10][t],k:1,dir:8,leurre:1}:{n:[8,10,12][t],k:[7,10,14][t],dir:t?8:4,cache:R.m==='cache'},q=T.hasard(m.g),p=partie(r,{tir:q,th:Math.floor(q()*10)});p.noms=m.noms;p.pris={};if(R.m==='partage'){p.partage=1;p.regle='Chaque mot va au plus rapide'}if(R.m==='aiguille'){p.nbT=1;p.lim=90}if(moi<0)p.stop=1;REC=p;D.A.vue().classList.toggle('sr-non',R.m!=='partage'||Q.droit());return p},
      propre:function(s){var q={},k=0;for(var i in s.p||{})if(k++<20)q[i|0]=+s.p[i]||0;return {f:Math.max(0,+s.f||0),s:s.s|0,p:q}},etat:function(p){return {f:p.sf||0,s:p.nbT?p.nb:p.ws.length-reste(p),p:p.partage?p.pris:undefined}},finie:finie,ordre:ordre}};
  T.jeu(D);PP.mjmotsmeles.pos=pos;PP.mjmotsmeles.place=place;PP.mjmotsmeles.trouve=trouve;
})();
