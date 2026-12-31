/* Pixel Pause — Blocs : le moteur (pièces, rotations, lignes, objectifs), le robot et le dessin (31/12/2026). Le jeu lui-même est dans blocs.js.
   7 pièces tirées par sacs de 7, rotation avec « coups de pied » contre les murs, réserve, pièce fantôme, T-spins, dos-à-dos, enchaînements, grille nette.
   Chaque partie est un état s : on peut donc en faire tourner plusieurs à la fois (duel contre le robot, démonstrations du menu).
   Une grille g[ligne][colonne] : 0 vide, 1 à 7 pièce, 8 gris (lignes reçues ou à nettoyer), 9 étoile à attraper. Les 2 premières lignes sont cachées.
   Règles facultatives (o de neuf) : v vitesse de départ, fixe (la vitesse ne monte pas), gris (lignes grises au départ), etoiles, monte (une ligne monte toutes les x s),
   graine (le même tas gris à chaque essai), nuit (la grille s'éteint), sansF (pas de fantôme), sansR (pas de réserve), pmax (pièces au plus), tmax (secondes au plus), but {k, n} : lignes, gris, etoiles, gros (n fois but.m lignes d'un coup). */
window.PP_BLOCS=(function(){
  'use strict';
  var COLS=10,ROWS=20,HID=2,TOT=ROWS+HID,DAS=.15,ARR=.033,LOCK=.5,RESETS=15,CLR=.36,INK='#141210',NOMS=['I','O','T','S','Z','L','J'];
  var SH={I:{n:4,c:[[0,1],[1,1],[2,1],[3,1]],v:1},O:{n:2,c:[[0,0],[1,0],[0,1],[1,1]],v:2},T:{n:3,c:[[1,0],[0,1],[1,1],[2,1]],v:3},S:{n:3,c:[[1,0],[2,0],[0,1],[1,1]],v:4},Z:{n:3,c:[[0,0],[1,0],[1,1],[2,1]],v:5},L:{n:3,c:[[2,0],[0,1],[1,1],[2,1]],v:6},J:{n:3,c:[[0,0],[0,1],[1,1],[2,1]],v:7}};
  var COL=['','#2fb7c9','#f3c623','#9a5bd6','#3fae5a','#e2361b','#f08a1c','#3a6ad8','#8a8580','#6d675e'];
  /* décalages essayés quand une rotation bute (x vers la droite, y vers le haut) */
  var KJ={'0>1':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'1>0':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'1>2':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'2>1':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'2>3':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'3>2':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'3>0':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'0>3':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]},
    KI={'0>1':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'1>0':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'1>2':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'2>1':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'2>3':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'3>2':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'3>0':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'0>3':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]},K180=[[0,0],[0,1],[1,0],[-1,0],[0,-1]];
  function hasard(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

  /* ---------- état ---------- */
  function neuf(o){var s={g:[],q:[],cur:null,res:null,peutR:true,score:0,vu:0,lignes:0,v:1,dropT:0,lock:0,resets:0,low:0,das:0,dir:0,clr:null,t:0,fini:false,goT:0,fx:[],trails:[],flash:[],labels:[],ban:null,bump:0,bv:0,off:null,offT:0,combo:-1,b2b:false,lastRot:false,lastKick:0,pieces:0,danger:false,pend:0,env:0,vois:3,mt:0,gros:0,etoiles:0,etot:0,keys:{},rnd:Math.random,ev:function(){}},k,r;
    for(k in o)s[k]=o[k];s.v0=s.v;for(r=0;r<TOT;r++)s.g.push(rang(0));
    if(s.gris){var h=-1,hz=s.graine?hasard(s.graine*7919):s.rnd;for(r=TOT-s.gris;r<TOT;r++){if(h<0||hz()<.78)h=trou({rnd:hz},h);s.g[r]=rang(8);s.g[r][h]=0;if(s.sale&&hz()<s.sale)s.g[r][(h+2+Math.floor(hz()*7))%COLS]=0}
      for(r=0;r<(s.nbE||0);r++){for(var e=0;e<60;e++){var y=TOT-1-Math.floor((r+hz())*s.gris/s.nbE),x=Math.floor(hz()*COLS);if(s.g[y][x]===8){s.g[y][x]=9;s.etot++;break}}}}
    return s}
  function rang(v){var a=[];for(var i=0;i<COLS;i++)a.push(v);return a}
  function trou(s,h){var x;do{x=Math.floor(s.rnd()*COLS)}while(x===h);return x}
  function reste(s,v){var n=0;s.g.forEach(function(r){if(r.some(function(x){return v?x===v:x===8||x===9}))n++});return n}
  function sac(s){var a=NOMS.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(s.rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function tire(s){while(s.q.length<7)s.q=s.q.concat(sac(s));return s.q.shift()}
  function piece(k){var h=SH[k];return {k:k,n:h.n,r:0,c:h.c.map(function(p){return [p[0],p[1]]}),x:Math.floor((COLS-h.n)/2),y:HID-1}}
  function va(s,c,x,y){for(var i=0;i<c.length;i++){var X=x+c[i][0],Y=y+c[i][1];if(X<0||X>=COLS||Y>=TOT)return false;if(Y>=0&&s.g[Y][X])return false}return true}
  function plein(s,x,y){return x<0||x>=COLS||y>=TOT||(y>=0&&!!s.g[y][x])}
  function rotC(c,n,d){return c.map(function(p){return d>0?[n-1-p[1],p[0]]:[p[1],n-1-p[0]]})}
  function chute(s){var L=Math.min(s.v,20);return Math.max(1/120,Math.pow(.8-(L-1)*.007,L-1))}
  function sort(s,k,res){if(s.pmax&&!res&&s.pieces>=s.pmax){fin(s,false,'pieces');return}s.cur=piece(k||tire(s));s.lock=0;s.resets=0;s.dropT=0;s.lastRot=false;if(!res)s.peutR=true;if(!va(s,s.cur.c,s.cur.x,s.cur.y)){s.cur=null;fin(s,false,'haut');return}if(va(s,s.cur.c,s.cur.x,s.cur.y+1))s.cur.y++;s.low=s.cur.y}
  function touche(s){if(s.lock>0&&s.resets<RESETS){s.lock=0;s.resets++}}
  function bouge(s,d,muet){if(!s.cur||s.clr||s.fini)return false;if(!va(s,s.cur.c,s.cur.x+d,s.cur.y))return false;s.cur.x+=d;s.lastRot=false;touche(s);if(!muet)s.ev('bouge');return true}
  function tourne(s,d){var cur=s.cur;if(!cur||s.clr||s.fini||cur.k==='O')return;var to=(cur.r+(d===2?2:d>0?1:3))%4,c=d===2?rotC(rotC(cur.c,cur.n,1),cur.n,1):rotC(cur.c,cur.n,d),ks=d===2?K180:(cur.k==='I'?KI:KJ)[cur.r+'>'+to];
    for(var i=0;i<ks.length;i++){var dx=ks[i][0],dy=-ks[i][1];if(va(s,c,cur.x+dx,cur.y+dy)){cur.c=c;cur.x+=dx;cur.y+=dy;cur.r=to;s.lastRot=true;s.lastKick=i;touche(s);s.ev('tourne');if(cur.y>s.low){s.low=cur.y;s.resets=0}return}}}
  function bas(s){var y=s.cur.y;while(va(s,s.cur.c,s.cur.x,y+1))y++;return y}
  /* T-spin : la dernière action est une rotation et 3 des 4 coins autour du centre du T sont pris */
  function tspin(s){var p=s.cur;if(p.k!=='T'||!s.lastRot)return 0;var cn=[[0,0],[2,0],[2,2],[0,2]].map(function(q){return plein(s,p.x+q[0],p.y+q[1])});if(cn.filter(Boolean).length<3)return 0;var f={0:[0,1],1:[1,2],2:[2,3],3:[3,0]}[p.r];return cn[f[0]]&&cn[f[1]]||s.lastKick===4?2:1}
  function dit(s,t,c,z){s.labels.unshift({t:t,c:c||'#fff',z:z||1,a:0});if(s.labels.length>3)s.labels.length=3}
  function pose(s){var cur=s.cur,ts=tspin(s),cache=true;cur.c.forEach(function(p){var y=cur.y+p[1],x=cur.x+p[0];if(y>=HID)cache=false;if(y>=0){s.g[y][x]=SH[cur.k].v;s.flash.push({x:x,y:y,t:.18})}});s.cur=null;s.pieces++;s.vois=1;
    if(cache){fin(s,false,'haut');return}
    var L=[],r;for(r=0;r<TOT;r++)if(s.g[r].every(function(v){return v}))L.push(r);
    var n=L.length,pts,nom='',dur;if(ts===2){pts=[400,800,1200,1600][n];nom='T-spin';dur=n>0}else if(ts===1){pts=[100,200,400,400][n];nom='T-spin mini';dur=n>0}else{pts=[0,100,300,500,800][n];dur=n===4}
    var b2b=dur&&s.b2b;if(b2b)pts=Math.floor(pts*1.5);if(n){s.combo++;s.b2b=dur}else s.combo=-1;pts=pts*s.v+(s.combo>0?50*s.combo*s.v:0);
    var net=n&&s.g.every(function(w,i){return L.indexOf(i)>=0||w.every(function(v){return !v})});if(net)pts+=[0,800,1200,1800,2000][n]*s.v;s.score+=pts;
    if(nom||n){dit(s,(nom?nom+(n?' '+['','simple','double','triple'][n]:''):['','Simple','Double','Triple','Quatre lignes'][n]),nom?'#e3c8ff':n>3?'#f3c623':'#fff',n>3||ts===2?1.2:1);if(b2b)dit(s,'Dos à dos','#ffb199',.8);if(s.combo>0)dit(s,'Combo '+s.combo,'#fff',.8)}
    s.ev('pose',{n:n,ts:ts,b2b:b2b,net:net,dur:false});if(s.but&&s.but.k==='gros'&&n>=s.but.m)s.gros++;
    if(n){if(s.duel)attaque(s,n,ts===2,b2b,net);s.clr={l:L,t:0};if(!s.sobre)L.forEach(function(r2){for(var c=0;c<COLS;c++){if(s.g[r2][c]===9)s.etoiles++;for(var k=0;k<2;k++)s.fx.push({x:c+.5,y:r2-HID+.5,vx:(Math.random()-.5)*15,vy:-3-Math.random()*10,t:.5+Math.random()*.35,s:.16+Math.random()*.2,c:COL[s.g[r2][c]]})}});else L.forEach(function(r2){s.etoiles+=s.g[r2].filter(function(v){return v===9}).length})}
    else suite(s)}
  function suite(s){if(gagne(s)){fin(s,true);return}if(s.duel&&s.pend&&!recoit(s))return;sort(s)}
  /* 2 lignes = 1 envoyée, 3 = 2, 4 = 4 ; T-spin = 2 par ligne ; dos-à-dos +1 ; enchaînements ; grille nette +4. On bloque d'abord ce qu'on doit recevoir */
  function attaque(s,n,ts,b2b,net){var a=ts?2*n:[0,0,1,2,4][n];if(b2b)a++;a+=[0,0,1,1,2,2,3,3,4,4,4,5][Math.min(11,Math.max(0,s.combo))];if(net)a+=4;var c=Math.min(a,s.pend);s.pend-=c;a-=c;if(c)dit(s,c+' bloquée'+(c>1?'s':''),'#8ff0a8',.8);if(a>0){s.env+=a;dit(s,a+' envoyée'+(a>1?'s':''),'#ffd9cf',.9);s.ev('envoie',a)}}
  function pousse(s,row){if(s.g[0].some(function(v){return v})){fin(s,false,'haut');return false}s.g.shift();s.g.push(row);return true}
  function recoit(s){var n=Math.min(s.pend,8),h=trou(s,-1);s.pend-=n;for(var i=0;i<n;i++){var w=rang(8);w[h]=0;if(!pousse(s,w))return false;if(s.rnd()<.3)h=trou(s,h)}s.bv-=4;s.ev('recoit',n);return true}
  /* la marée : une ligne grise monte, même pendant qu'une pièce tombe */
  function monte(s){var w=rang(8);w[s.mh=s.rnd()<.6&&s.mh!=null?s.mh:trou(s,-1)]=0;if(!pousse(s,w))return;s.bv-=3;s.ev('monte');if(s.cur&&!va(s,s.cur.c,s.cur.x,s.cur.y)){s.cur.y--;if(!va(s,s.cur.c,s.cur.x,s.cur.y)){s.cur=null;fin(s,false,'haut')}}}
  function tombe(s,doux){if(!s.cur||s.clr||s.fini)return;var y=bas(s),d=y-s.cur.y,cur=s.cur,xs={};if(d>0){cur.c.forEach(function(p){var x=cur.x+p[0],Y=cur.y+p[1];if(!xs[x])xs[x]=[Y,p[1]];xs[x][0]=Math.min(xs[x][0],Y);xs[x][1]=Math.max(xs[x][1],p[1])});for(var x in xs)s.trails.push({x:+x,y0:Math.max(HID,xs[x][0]),y1:y+xs[x][1],c:COL[SH[cur.k].v],t:.22});s.lastRot=false}s.score+=d*2;cur.y=y;s.bv+=Math.min(9,3+d*.35);s.ev('tombe');pose(s)}
  function reserve(s){if(!s.cur||s.clr||s.fini||!s.peutR||s.sansR)return;var k=s.cur.k,h=s.res;s.res=k;s.peutR=false;s.ev('reserve');sort(s,h||tire(s),true)}
  function nettoie(s){var L=s.clr.l,n=L.length,ng=[],off=[],r;s.clr=null;for(r=0;r<n;r++){ng.push(rang(0));off.push(0)}for(r=0;r<TOT;r++)if(L.indexOf(r)<0){ng.push(s.g[r]);off.push(-L.filter(function(x){return x>r}).length)}s.g=ng;s.off=off;s.offT=1;s.lignes+=n;s.vois=1.6;
    if(!s.fixe){var v=Math.min(20,s.v0+Math.floor(s.lignes/10));if(v>s.v){s.v=v;s.ban={t:0,s:'Vitesse '+v};s.ev('vitesse')}}suite(s)}
  function avance(s){var b=s.but;if(!b)return 0;return b.k==='lignes'?s.lignes:b.k==='gris'?s.gris-reste(s):b.k==='etoiles'?s.etoiles:b.k==='gros'?s.gros:0}
  function cible(s){var b=s.but;return !b?0:b.k==='gris'?s.gris:b.k==='etoiles'?s.etot:b.n}
  function gagne(s){return !!s.but&&avance(s)>=cible(s)}
  function fin(s,ok,why){if(s.fini)return;s.fini=true;s.ok=ok;s.why=why;s.cur=null;s.goT=0;s.ev('fin',ok)}

  /* une image de jeu ; k = touches tenues {g, d, b} */
  function effets(s,dt){var i;for(i=s.fx.length-1;i>=0;i--){var f=s.fx[i];f.t-=dt;f.vy+=36*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.t<=0)s.fx.splice(i,1)}['trails','flash'].forEach(function(k){if(s[k].length)s[k]=s[k].filter(function(t){return (t.t-=dt)>0})});
    s.labels.forEach(function(l){l.a+=dt});if(s.labels.length&&s.labels[s.labels.length-1].a>2.1)s.labels.pop();if(s.ban&&(s.ban.t+=dt)>1.4)s.ban=null;s.bv+=(-s.bump*260-s.bv*16)*dt;s.bump+=s.bv*dt;if(s.offT>0)s.offT=Math.max(0,s.offT-dt/.13);s.vu+=(s.score-s.vu)*Math.min(1,dt*10);if(Math.abs(s.score-s.vu)<1)s.vu=s.score;if(s.nuit&&s.vois>0)s.vois-=dt*.75;if(s.fini)s.goT+=dt}
  function pas(s,dt){effets(s,dt);if(s.fini)return;var k=s.keys,r,top=false;s.t+=dt;if(s.tmax&&s.t>=s.tmax){s.t=s.tmax;fin(s,!s.but,'temps');return}
    for(r=HID;r<HID+5;r++)if(s.g[r].some(function(v){return v}))top=true;if(top&&!s.danger)s.ev('danger');s.danger=top;
    if(s.clr){s.clr.t+=dt;if(s.clr.t>=CLR)nettoie(s);return}
    if(s.monte&&(s.mt+=dt)>=s.monte){s.mt=0;monte(s);if(s.fini)return}
    if(s.bot)robot(s,dt);if(!s.cur){if(!s.fini&&!s.clr)sort(s);return}
    var d=k.g&&k.d?s.dern||1:k.g?-1:k.d?1:0;if(d!==s.dir){s.dir=d;s.das=DAS}else if(d){s.das-=dt;if(s.das<=0){var n=0;while(s.das<=0&&n<COLS){s.das+=ARR;if(!bouge(s,d,true))break;n++}if(n)s.ev('bouge')}}
    var g0=chute(s),iv=k.b?Math.min(g0/20,.03):g0;s.dropT+=dt;while(s.dropT>=iv&&s.cur){s.dropT-=iv;if(va(s,s.cur.c,s.cur.x,s.cur.y+1)){s.cur.y++;s.lastRot=false;if(k.b)s.score++;if(s.cur.y>s.low){s.low=s.cur.y;s.resets=0;s.lock=0}}else{s.dropT=0;break}}
    if(s.cur&&!va(s,s.cur.c,s.cur.x,s.cur.y+1)){s.lock+=dt;if(s.lock>=LOCK||s.resets>=RESETS&&s.lock>.05){s.bv+=2;s.ev('tombe');pose(s)}}else if(s.cur)s.lock=0}
  /* une flèche vient d'être appuyée */
  function fleche(s,d){s.dern=d;s.dir=d;s.das=DAS;s.keys[d<0?'g':'d']=1;bouge(s,d)}

  /* ---------- robot ---------- */
  /* pour chaque position possible : hauteur, trous, bosses et lignes ; e = part de coups moins bons */
  function plan(s,k,e){var h=[],i,j,r,x,l=[],vu={};var c=SH[k].c;for(r=0;r<4;r++){if(r)c=rotC(c,SH[k].n,1);for(x=-2;x<COLS;x++){var y=s.cur.y;if(!va(s,c,x,y))continue;while(va(s,c,x,y+1))y++;var id=c.map(function(p){return (x+p[0])*100+y+p[1]}).sort().join();if(vu[id])continue;vu[id]=1;
      var P={};c.forEach(function(p){P[(y+p[1])*COLS+x+p[0]]=1});var lg={},nl=0,ag=0,tr=0,bo=0,av=-1,mx=0,pr=0;for(i=0;i<4;i++){var Y=y+c[i][1];if(lg[Y]==null){lg[Y]=0;var pl=true;for(j=0;j<COLS&&pl;j++)if(!s.g[Y][j]&&!P[Y*COLS+j])pl=false;if(pl){lg[Y]=1;nl++}}}
      for(j=0;j<COLS;j++){var H=0,b=0,f=0;for(i=0;i<TOT;i++){if(lg[i])continue;var v=s.g[i][j]||P[i*COLS+j];if(v){if(!H)H=TOT-i;f++}else if(H){b++;pr+=Math.min(f,5)}}if(H){var sous=0;for(i in lg)if(lg[i]&&+i>TOT-H)sous++;H-=sous}ag+=H;tr+=b;if(H>mx)mx=H;if(av>=0)bo+=Math.abs(H-av);av=H}
      l.push({r:r,x:x,s:nl*(s.but&&s.but.k==='gros'?(nl>=s.but.m?9:-1.2):.9)-ag*.51-tr*1.1-bo*.2-pr*(s.gris||s.pend||s.monte||s.duel?.35:.05)-(mx>14?(mx-14)*2:0)+s.rnd2()*.05})}}
    l.sort(function(a,b){return b.s-a.s});return l.length?l[s.rnd2()<e?Math.min(l.length-1,1+Math.floor(s.rnd2()*5)):0]:null}
  /* b = {pps: pièces par seconde, e: erreurs} : il tourne, glisse, puis pose */
  function robot(s,dt){var b=s.bot,cur=s.cur;s.rnd2=s.rnd2||Math.random;if(!cur||s.clr){b.p=null;return}if(b.cur!==cur){b.cur=cur;b.t=0;b.a=0;b.p=plan(s,cur.k,b.e)}b.t+=dt;b.a-=dt;var p=b.p,T=1/b.pps;if(!p){tombe(s);return}
    if(b.a<=0&&b.t>T*.15){b.a=Math.min(.11,T*.09);if(cur.r!==p.r){var c=rotC(cur.c,cur.n,1);if(va(s,c,cur.x,cur.y)){cur.c=c;cur.r=(cur.r+1)%4;s.ev('tourne')}else{b.ko=(b.ko||0)+1}}else if(cur.x!==p.x){if(!bouge(s,cur.x<p.x?1:-1))b.p.x=cur.x}}
    if(b.t>=T&&(cur.x===p.x&&cur.r===p.r||b.t>T+.8))tombe(s)}

  /* la grille en texte, pour les autres joueurs du salon */
  function code(s){var g=s.g.slice(HID).map(function(r){return r.slice()});if(s.cur&&!s.fini)s.cur.c.forEach(function(p){var y=s.cur.y+p[1]-HID;if(y>=0&&y<ROWS)g[y][s.cur.x+p[0]]=SH[s.cur.k].v});return g.map(function(r){return r.join('')}).join('')}

  /* ---------- dessin ---------- */
  var U=window.PP_REFLEX&&PP_REFLEX.u,NU={};
  function ton(v,k){var c=v+','+k;return NU[c]||(NU[c]=PP_GRILLES.nuance(COL[v],k))}
  function carre(g,x,y,z,v,a){if(a<=0)return;g.globalAlpha=a==null?1:a;var e=z>14?1:.5,b=z*.13,w=z-2*e;x+=e;y+=e;g.fillStyle=ton(v,-.26);U.rr(g,x,y,w,w,z*.16);g.fill();g.fillStyle=COL[v];U.rr(g,x,y,w,w-b,z*.16);g.fill();if(z>14){g.fillStyle=ton(v,.38);U.rr(g,x+b,y+b*.8,w-2*b,b*.9,b*.45);g.fill()}if(v===9)PP_GRILLES.etoile(g,x+w/2,y+w*.47,z*.34,'#f3c623');g.globalAlpha=1}
  function mini(g,k,cx,cy,z,a){if(!k)return;var c=SH[k].c,w=k==='I'?4:k==='O'?2:3,h=k==='I'?1:2,mx=9,my=9;c.forEach(function(p){mx=Math.min(mx,p[0]);my=Math.min(my,p[1])});c.forEach(function(p){carre(g,cx-w*z/2+(p[0]-mx)*z,cy-h*z/2+(p[1]-my)*z,z,SH[k].v,a)})}
  function doux(t){return 1-Math.pow(1-t,3)}
  /* L = {x, y, cs} */
  function grille(g,s,L){var cs=L.cs,x0=L.x,y0=L.y,w=COLS*cs,h=ROWS*cs,r,c,x,y,al=s.nuit?Math.max(.0,Math.min(1,s.vois)):1,dg=s.danger&&!s.fini;if(s.fini)al=1;
    g.save();g.translate(0,s.bump*cs/25);U.box(g,x0-8,y0-8,w+16,h+16,14,dg&&Math.sin(s.t*10)>0?'#e2361b':'#1b1815');U.box(g,x0-1,y0-1,w+2,h+2,5,'#2a2622');g.fillStyle='rgba(255,255,255,.045)';for(c=0;c<COLS;c+=2)g.fillRect(x0+c*cs,y0,cs,h);
    g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();if(dg){g.fillStyle='rgba(226,54,27,'+(.13+.08*Math.sin(s.t*8))+')';g.fillRect(x0,y0,w,cs*4)}
    s.trails.forEach(function(t){g.globalAlpha=.3*t.t/.22;g.fillStyle=t.c;g.fillRect(x0+t.x*cs+3,y0+(t.y0-HID)*cs,cs-6,(t.y1-t.y0+1)*cs);g.globalAlpha=1});
    var k=s.off&&s.offT>0?doux(1-s.offT):1,p=s.clr?s.clr.t/CLR:0;
    for(r=HID;r<TOT;r++){var cl=s.clr&&s.clr.l.indexOf(r)>=0;for(c=0;c<COLS;c++){var v=s.g[r][c];if(!v)continue;x=x0+c*cs;y=y0+(r-HID+(k<1?s.off[r]*(1-k):0))*cs;
      if(cl){if(p<.3){carre(g,x,y,cs,v);g.fillStyle='rgba(255,255,255,'+(.4+p*2)+')';g.fillRect(x+1,y+1,cs-2,cs-2)}else{var z=cs*(1-Math.max(0,Math.min(1,(p-.3)/.7*1.8-Math.abs(c-4.5)/5*.8)));if(z>1){g.fillStyle='#fff';g.fillRect(x+(cs-z)/2,y+(cs-z)/2,z,z)}}}
      else if(s.fini&&!s.ok){var q=Math.min(1,s.goT*2.2-(TOT-1-r)*.045);if(q>0){carre(g,x,y,cs,8,1);if(q<1)carre(g,x,y,cs,v,1-q)}else carre(g,x,y,cs,v)}
      else carre(g,x,y,cs,v,v>7?Math.max(al,s.nuit?.0:1):al)}}
    s.flash.forEach(function(f){if(f.y<HID)return;g.fillStyle='rgba(255,255,255,'+f.t/.18*.7+')';g.fillRect(x0+f.x*cs+1,y0+(f.y-HID)*cs+1,cs-2,cs-2)});
    if(s.cur&&!s.fini){var cur=s.cur,vv=SH[cur.k].v,gy=bas(s),lk=gy===cur.y?Math.min(1,s.lock/LOCK):0;if(gy!==cur.y&&!s.sansF)cur.c.forEach(function(q){var Y=gy+q[1];if(Y<HID)return;x=x0+(cur.x+q[0])*cs;y=y0+(Y-HID)*cs;g.globalAlpha=.2;g.fillStyle=COL[vv];U.rr(g,x+2,y+2,cs-4,cs-4,cs*.14);g.fill();g.globalAlpha=.85;g.strokeStyle=COL[vv];g.lineWidth=Math.max(1.5,cs*.07);g.stroke();g.globalAlpha=1});
      cur.c.forEach(function(q){var Y=cur.y+q[1];if(Y<HID)return;x=x0+(cur.x+q[0])*cs;y=y0+(Y-HID)*cs;carre(g,x,y,cs,vv);if(lk){g.fillStyle='rgba(255,255,255,'+lk*.35+')';g.fillRect(x+1,y+1,cs-2,cs-2)}})}
    if(s.nuit&&!s.fini&&al<.25)PP_GRILLES.etoile(g,x0+w-cs*.8,y0+cs*.8,cs*.25,'rgba(255,255,255,.35)');
    g.restore();
    if(s.ban){var t=s.ban.t,a=t<.15?t/.15:t>1.1?Math.max(0,1-(t-1.1)/.3):1;g.globalAlpha=a;U.box(g,x0+cs*.6,y0+h*.36,w-cs*1.2,cs*2.1,10,'#f3c623');U.big(g,s.ban.s.toUpperCase(),x0+w/2,y0+h*.36+cs*1.05,cs*1.2,INK,w-cs*2);g.globalAlpha=1}
    /* les lignes qui vont arriver, et la marée */
    if(s.pend){var n=Math.min(ROWS,s.pend)*cs;U.box(g,x0-7,y0+h-n,6,n,3,Math.sin(s.t*12)>0?'#e2361b':'#ff8a6a')}
    if(s.monte&&!s.fini){var m=s.mt/s.monte;U.box(g,x0,y0+h+1,w*m,5,2,m>.8?'#e2361b':'#f3c623')}
    s.fx.forEach(function(f){g.globalAlpha=Math.min(1,f.t*2.5);g.fillStyle=f.c;var z=f.s*cs;g.fillRect(x0+f.x*cs-z/2,y0+f.y*cs-z/2,z,z)});g.globalAlpha=1;g.restore()}
  /* la grille d'un autre joueur, en petit */
  function petite(g,t,x,y,cs,mort){var w=COLS*cs,h=ROWS*cs,i;U.box(g,x-4,y-4,w+8,h+8,7,'#1b1815');U.box(g,x,y,w,h,2,'#2a2622');for(i=0;i<t.length;i++){var v=+t[i];if(v)carre(g,x+i%COLS*cs,y+Math.floor(i/COLS)*cs,cs,v)}if(mort){g.fillStyle='rgba(27,24,21,.78)';g.fillRect(x,y,w,h);U.big(g,'K.O.',x+w/2,y+h/2,cs*3.2,'#ff6a4a')}}
  /* le fond : une couleur unie et de grandes pièces qui descendent doucement */
  function fond(g,W,H,c,t){g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.07)';for(var i=0;i<9;i++){var k=SH[NOMS[i%7]].c,z=26+i*13%22,y=((i*.217+t*(.012+i%3*.005))%1)*(H+200)-150,x=(i*197+40)%(W+60)-60;k.forEach(function(p){U.rr(g,x+p[0]*z+1,y+p[1]*z+1,z-2,z-2,4);g.fill()})}}
  return {COLS:COLS,ROWS:ROWS,HID:HID,TOT:TOT,COL:COL,SH:SH,neuf:neuf,pas:pas,effets:effets,fleche:fleche,bouge:bouge,tourne:tourne,tombe:tombe,reserve:reserve,avance:avance,cible:cible,reste:reste,fin:fin,code:code,hasard:hasard,grille:grille,petite:petite,mini:mini,carre:carre,fond:fond,sort:sort,descend:function(s){if(s.cur&&!s.clr&&va(s,s.cur.c,s.cur.x,s.cur.y+1)){s.cur.y++;s.score++;s.lastRot=false;s.dropT=0;if(s.cur.y>s.low){s.low=s.cur.y;s.resets=0;s.lock=0}}}};
})();
