/* Pixel Pause — DEFEND MONTREUIL : tower defense à invocations, jeu original.
   Interface refaite le 30/12/2026, même style que Réflexes, Potions et Débouche moi (classes rx-* de reflex.css, plus garde.css).
   Deux territoires de 4 × 8 cases l'un au-dessus de l'autre. Chacun est entouré d'un chemin, et le chemin du milieu
   est partagé : les slimes sortent du camp de chaque joueur, passent entre les deux territoires, et les unités des deux
   joueurs peuvent les taper. On invoque des unités au hasard (commune grise, rare bleue, épique violette, légendaire dorée,
   mythique rouge), 3 identiques sur une case se fusionnent, les mythiques se créent par recettes.
   Façons de jouer (G.kind) : niv = parcours (4 difficultés de 8 mondes de 15 niveaux, garde-niveaux.js), gr = 80 vagues avec un allié ordi
   (sauvegardée au début de chaque vague), seul = 80 vagues sans allié, assaut = une vague toutes les 10 s, vs = contre un robot,
   boss et choix = mini-jeux sur le même terrain (les deux autres sont dans garde-jeux.js), duo et duel = en salon.
   Deux mises en page : écran large (960 × 540) et téléphone vertical (540 × 960). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var net=PP.net,$=PP.$,esc=PP.esc,INK='#141210',CR='#f1ece2',ID='garde';
  var RU=PP_REFLEX.u,big=RU.big,lab=RU.lab,box=RU.box,circ=RU.circ,ring=RU.ring,cl=RU.cl,bo=RU.bo,eo=RU.eo;
  var MUET=false;function son(n){if(!MUET)PP.sfx.play(n)}
  var RAR=[{n:'Commune',c:'#a3a8ad',d:'#55595e'},{n:'Rare',c:'#3a8cff',d:'#17448e'},{n:'Épique',c:'#a04ee0',d:'#55207f'},{n:'Légendaire',c:'#f3c623',d:'#8f700a'},{n:'Mythique',c:'#e2361b',d:'#7d1606'}];
  /* dmg : dégâts par coup, cd : secondes entre 2 coups, rng : portée en cases, spl : zone, ch : rebonds, slow : ralentit, stun : étourdit, aura : accélère les voisins */
  /* les unités d'Anis. sh : nom court sur la case, p : passif */
  var U={
    luc:{n:'Luciathe',r:0,dmg:9,cd:.8,rng:2.6,s:'arc'},
    oni:{n:'Onika',r:0,dmg:5,cd:.45,rng:2.2,s:'vis'},
    maz:{n:'Mazouka',r:0,dmg:12,cd:1.2,rng:2.3,spl:.6,s:'orb'},
    ban:{n:'Bankalex',r:0,dmg:18,cd:1,rng:1.6,s:'epee'},
    jui:{n:'Juinik',r:0,dmg:7,cd:.9,rng:2.5,slow:.25,s:'gel'},
    ily:{n:'Ilya',r:0,dmg:14,cd:1.3,rng:3.4,s:'arc'},
    tho:{n:'Thomas',r:0,dmg:8,cd:1,rng:2.4,ch:2,s:'ecl'},
    ana:{n:'Ananas',r:0,dmg:11,cd:1.1,rng:2.4,spl:.7,s:'orb'},
    bsb:{n:'bsbfqhqsd',r:0,dmg:4,cd:.3,rng:2,s:'vis'},
    har:{n:'Haram',r:1,dmg:30,cd:.75,rng:3,s:'arc'},
    hal:{n:'Halal',r:1,dmg:26,cd:1.1,rng:2.6,spl:.9,s:'orb'},
    kas:{n:'Kasher',r:1,dmg:18,cd:.9,rng:2.6,slow:.4,s:'gel'},
    hlf:{n:'Halouf',r:1,dmg:22,cd:.5,rng:2.2,s:'epee'},
    bou:{n:'Bouzelouf',r:1,dmg:24,cd:1,rng:2.8,ch:3,s:'ecl'},
    coc:{n:'Cochon',r:1,dmg:45,cd:1.2,rng:1.8,stun:.2,s:'poing'},
    agn:{n:'Agneau',r:1,dmg:20,cd:.8,rng:2.6,ch:2,slow:.3,s:'gel'},
    cac:{n:'Caca',r:2,dmg:58,cd:1,rng:2.8,spl:1.1,bossx:1.3,s:'orb',p:'Odeur : +30 % de dégâts contre les boss'},
    pip:{n:'Pipi',r:2,dmg:40,cd:.5,rng:2.6,slow:.3,s:'goutte',p:'Flaque : ralentit les slimes de 30 %'},
    cha:{n:'Chameau',r:2,dmg:150,cd:1.3,rng:4.5,crit:.2,s:'vis',p:'Bosse : 20 % de coups critiques (×2)'},
    toi:{n:'Toilette',r:2,dmg:52,cd:1,rng:3,ch:4,aura:.15,s:'ecl',p:'Chasse d\'eau : les voisins attaquent 15 % plus vite'},
    vac:{n:'Vache',r:2,dmg:70,cd:1.1,rng:2.4,stun:.3,lait:10,s:'poing',p:'Lait : +4 pièces toutes les 10 s'},
    moi:{n:'Moise',r:3,dmg:190,cd:.95,rng:3.2,spl:1.3,push:12,s:'bou',p:'Mer ouverte : toutes les 12 s, repousse les slimes à portée'},
    exa:{n:'Exaucer',r:3,dmg:130,cd:.8,rng:3.6,ch:6,gemk:.03,s:'ecl',p:'Vœu : 3 % de chance de gagner une gemme par slime tué'},
    chi:{n:'Chirac',r:3,dmg:230,cd:1,rng:2.4,stun:.5,glob:.1,s:'poing',p:'Discours : +10 % de dégâts à tout ton territoire'},
    vad:{n:'Vador',r:2,dmg:90,cd:1.1,rng:3,stun:.6,s:'epee',p:'Étreinte : étourdit sa cible 0,6 s'},
    mtr:{n:'Montreuil',r:3,dmg:170,cd:.85,rng:3.4,spl:1,kb:1,s:'bou',p:'Mairie : +1 pièce par slime tué par ton équipe chez toi'},
    cdc:{n:'Croix-de-Chavaux',sh:'Chavaux',r:3,dmg:160,cd:.7,rng:3.8,vsl:.5,s:'vis',p:'Carrefour : +50 % de dégâts aux slimes ralentis ou étourdis'},
    gog:{n:'GOG',r:4,dmg:1300,cd:1.4,rng:3,spl:.9,stun:1,s:'poing',p:'Colosse : étourdit 1 s à chaque coup'},
    mag:{n:'MAGOG',r:4,dmg:450,cd:.6,rng:4,ch:5,nodec:1,s:'ecl',p:'Écho : ses éclairs rebondissent sans perdre de force'},
    son:{n:'SONGOKU',r:4,dmg:520,cd:.7,rng:4,spl:1.6,blast:8,s:'etoile',p:'Rafale : toutes les 8 s, frappe tous les slimes à portée (×3)'},
    h:{n:'H',r:4,dmg:300,cd:.35,rng:3.2,aura:.2,s:'lettre',p:'Hâte : les voisins attaquent 20 % plus vite'},
    cap:{n:'CAPORAL',r:4,dmg:800,cd:1,rng:3.4,spl:1.2,glob:.15,s:'galon',p:'Garde-à-vous : +15 % de dégâts à tout ton territoire'},
    ani:{n:'AnisGoat',r:4,dmg:900,cd:.6,rng:4.2,spl:1.3,gs:.25,s:'etoile',p:'GOAT : tout ton territoire attaque 25 % plus vite'},
    gm:{n:'GOG&MAGOG',r:4,dmg:2600,cd:1.1,rng:4.2,spl:1,ch:5,nodec:1,stun:1,blast:10,bx:5,s:'poing',p:'Colosse + Écho, et Fin du monde : toutes les 10 s, frappe tous les slimes à portée (×5)'}
  };
  /* recettes des mythiques : 1 exemplaire de chaque, pris sur le territoire */
  var REC={gog:['har','cac','moi','coc','ana'],mag:['hal','pip','exa','agn','bsb'],son:['tho','cha','chi'],h:['kas','toi','cdc'],cap:['ban','hlf','bou','vac'],ani:['mtr','vad','coc','agn'],gm:['gog','mag']},RK=Object.keys(REC);
  var BYR=[[],[],[],[],[]];Object.keys(U).forEach(function(k){if(U[k].r<4)BYR[U[k].r].push(k)});
  var SELL=[8,20,50,130,350],PARI=[[2,1,.3],[3,2,.1]],GRP=[0,0,1,1,2],WMAX=80,LIM=100,PER=28;
  var HPT=2.3,BOSSM=30,TC=['#6fbf5a','#4fc0e0','#e0c94f','#e0884f','#c04fe0','#e04f8a','#9aa3ad','#5a6cff'],DIF={facile:{hp:.7},normal:{hp:1},dur:{hp:1.55},expert:{hp:2.2}};
  var EK=[{h:1,v:1.5,c:'#6fbf5a'},{h:.6,v:2.4,c:'#e8a23a'},{h:1.8,v:1.05,c:'#7d6bd6'},{h:BOSSM,v:.9,c:'#e2361b'}];
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  function rnd(){return Math.random()}

  /* ---------- un territoire : grille de 32 cases + ennemis qui tournent autour ---------- */
  function terr(name,side){return {name:name,side:side||0,luck:1,g:new Array(32).fill(null),e:[],gold:100,gems:0,cost:10,up:[0,0,0],fx:[],sel:-1,aura:null,kills:0}}
  /* grille : chaque unité occupe w × h cases (épique 2 × 1, légendaire et mythique 2 × 2). Toutes ses cases pointent vers
     le même objet, et c.a est sa case d'ancrage (en haut à gauche). */
  function SZ(id){var r=U[id].r;return r===2?[2,1]:r>=3?[2,2]:[1,1]}
  function room(T){for(var i=0;i<32;i++)if(!T.g[i])return true;return false}
  function fits(T,i,w,h,ig){var c=i%8,r=i/8|0;if(i<0||c+w>8||r+h>4)return false;for(var y=0;y<h;y++)for(var x=0;x<w;x++){var o=T.g[(r+y)*8+c+x];if(o&&(!ig||ig.indexOf(o)<0))return false}return true}
  function cover(T,o,v){for(var y=0;y<o.h;y++)for(var x=0;x<o.w;x++)T.g[o.a+y*8+x]=v}
  function put(T,o,i){o.a=i;cover(T,o,o);T.aura=null}
  function lift(T,o){cover(T,o,null);T.aura=null}
  function units(T){var L=[];for(var i=0;i<32;i++){var c=T.g[i];if(c&&c.a===i)L.push(c)}return L}
  function spotWH(T,w,h){var L=[];for(var i=0;i<32;i++)if(fits(T,i,w,h))L.push(i);return L}
  function canPlace(T,id){var s=SZ(id);return units(T).some(function(c){return c.u===id&&c.n<3})||spotWH(T,s[0],s[1]).length>0}
  function place(T,id){var us=units(T);for(var k=0;k<us.length;k++){var c=us[k];if(c.u===id&&c.n<3){c.n++;c.cd.push(.2);T.aura=null;return c.a}}
    var s=SZ(id),L=spotWH(T,s[0],s[1]);if(!L.length)return -1;var o={u:id,n:1,cd:[.2],w:s[0],h:s[1]};put(T,o,pick(L));return o.a}
  function mk(id,n){var s=SZ(id);return {u:id,n:n,cd:new Array(n).fill(.3),w:s[0],h:s[1]}}
  /* Chance : taux d'invocation par niveau (commune, rare, épique, légendaire), 10 niveaux */
  var LUCK=[[82,10,6,2],[78.5,12,7,2.5],[75,14,8,3],[71.5,16,9,3.5],[68,18,10,4],[64.5,20,11,4.5],[61,22,12,5],[57.5,24,13,5.5],[54,26,14,6],[50,28,15,7]],LCOST=[60,120,200,300,420,560,720,900,1100];
  function roll(T){var L=LUCK[(T&&T.luck||1)-1],x=rnd()*100;return x<L[3]?3:x<L[3]+L[2]?2:x<L[3]+L[2]+L[1]?1:0}
  function luckUp(T){if(T.luck>=10)return false;var c=LCOST[T.luck-1];if(T.gold<c)return false;T.gold-=c;T.luck++;return true}
  function summon(T){T.noroom=null;if(T.gold<T.cost||!room(T))return null;var id=pick(BYR[roll(T)]);if(!canPlace(T,id)){T.noroom=id;return null}T.gold-=T.cost;T.cost+=1;T.last=place(T,id);return id}
  function fuse(T,i){T.noroom=null;var c=T.g[i];if(!c||c.n<3||U[c.u].r>=3)return null;var id=pick(BYR[U[c.u].r+1]);lift(T,c);if(!canPlace(T,id)){put(T,c,c.a);T.noroom=id;return null}T.last=place(T,id);T.atk=(T.atk||0)+[0,3,7,13][U[id].r];return id}
  function have(T,id){var b=-1;for(var i=0;i<32;i++){var c=T.g[i];if(c&&c.a===i&&c.u===id&&(b<0||c.n<T.g[b].n))b=i}return b}
  function canCraft(T,m){return REC[m].every(function(id){return have(T,id)>=0})}
  function craft(T,m){if(!canCraft(T,m))return null;REC[m].forEach(function(id){var i=have(T,id),c=T.g[i];c.n--;c.cd.pop();if(c.n<=0)lift(T,c)});T.aura=null;T.last=place(T,m);T.atk=(T.atk||0)+20;return m}
  function sell(T,i){var c=T.g[i];if(!c)return false;T.gold+=SELL[U[c.u].r];c.n--;c.cd.pop();if(c.n<=0)lift(T,c);T.aura=null;return true}
  function pari(T,k){var p=PARI[k];if(T.gems<p[1]||!room(T))return 0;T.gems-=p[1];if(rnd()>=p[2])return -1;var id=pick(BYR[p[0]]);T.last=place(T,id);return id}
  function upCost(T,k){var l=T.up[k];return k===0?30+30*l:k===1?80+60*l:2+l}
  function upgrade(T,k){var c=upCost(T,k);if(k<2){if(T.gold<c)return false;T.gold-=c}else{if(T.gems<c)return false;T.gems-=c}T.up[k]++;return true}
  /* déplacer une unité (glisser-déposer) : fusionne la pile si c'est la même unité, sinon va sur la place libre, sinon échange */
  function dropAt(A,b){var c=Math.min(b%8,8-A.w),r=Math.min(b/8|0,4-A.h);return r*8+c}
  function move(T,a,b){var A=T.g[a],B=T.g[b];if(!A||B===A)return -1;
    if(B&&B.u===A.u&&B.n+A.n<=3){B.n+=A.n;B.cd=B.cd.concat(A.cd);lift(T,A);return B.a}
    var nb=dropAt(A,b),old=A.a;if(fits(T,nb,A.w,A.h,[A])){lift(T,A);put(T,A,nb);return nb}
    var oth=[];for(var y=0;y<A.h;y++)for(var x=0;x<A.w;x++){var o=T.g[nb+y*8+x];if(o&&o!==A&&oth.indexOf(o)<0)oth.push(o)}
    if(oth.length!==1)return -1;B=oth[0];var bo=B.a;lift(T,A);lift(T,B);
    if(fits(T,nb,A.w,A.h)){put(T,A,nb);var k=fits(T,old,B.w,B.h)?old:(spotWH(T,B.w,B.h)[0]);if(k!=null&&k>=0){put(T,B,k);return nb}lift(T,A)}
    put(T,A,old);put(T,B,bo);return -1}
  function mult(T,id){return (G&&T===G.T[0]&&CP&&pv('fort')?10:1)*(1+.15*T.up[GRP[U[id].r]]+(T.gb||0))*(T.bonus||1)}
  function auraMap(T){var m=new Array(32).fill(0),gc=0,gp=0,us=units(T);us.forEach(function(c){if(U[c.u].glob){if(c.u==='chi')gc+=c.n;else gp+=c.n}});T.gb=Math.min(.3,gc*.1)+Math.min(.45,gp*.15);T.gs=0;T.kb=0;us.forEach(function(c){if(U[c.u].gs)T.gs=Math.min(.5,T.gs+U[c.u].gs);if(U[c.u].kb)T.kb=Math.min(3,T.kb+c.n)});us.forEach(function(A){if(!U[A.u].aura)return;var ax=A.a%8+A.w/2,ay=(A.a/8|0)+A.h/2;
      us.forEach(function(B){if(B===A)return;var d=Math.hypot(B.a%8+B.w/2-ax,(B.a/8|0)+B.h/2-ay);if(d<=(A.w+B.w)/2+.6)m[B.a]=Math.min(.5,m[B.a]+U[A.u].aura*A.n/3)})});return m}
  /* ---------- le monde : territoire du haut (côté 1, retourné) et du bas (côté 0), chemin du milieu partagé ----------
     Coordonnées en cases. Côté 0 : cases y 5..9, son chemin passe en y 4.5 (milieu) et 9.5 (dehors).
     Côté 1 : cases y 0..4, son chemin passe en y 4.5 (milieu) et -0.5 (dehors). */
  function pos(s,o){s=((s%PER)+PER)%PER;if(s<9){o.x=-.5+s;o.y=-.5}else if(s<14){o.x=8.5;o.y=-.5+(s-9)}else if(s<23){o.x=8.5-(s-14);o.y=4.5}else{o.x=-.5;o.y=4.5-(s-23)}return o}
  function wp(side,lx,ly,o){o.x=lx;o.y=side?4-ly:ly+5;return o}
  var TMP={x:0,y:0},SPAWN=18.5,EID=1;
  /* PV : +12 % à chaque vague, et un gros palier à chaque dizaine (vague 11, 21, 31…) */
  function hpOf(w,D){var t=Math.floor((w-1)/10);return 20*(1+.12*((w-1)%10))*Math.pow(HPT,t)*D.hp}
  function enemy(w,D,boss){var x=rnd(),k=boss?3:D.k==='v'?(x<.7?1:0):D.k==='c'?(x<.6?2:0):D.k==='e'?(x<.5?1:0):w%5===3?(x<.5?1:0):w%5===4?(x<.3?2:0):(x<.1?1:x<.18?2:0),K=EK[k],h=hpOf(w,D)*(D.g?Math.pow(D.g,w-1):1)*K.h*(boss?(w>=WMAX?3:1)*(1+w/40):1);
    return {id:EID++,s:SPAWN+rnd()*.3,hp:h,max:h,v:K.v,k:k,boss:boss,sl:0,slf:0,st:0,x:0,y:0,hit:0,ph:rnd()*6}}

  var HITS=null;/* coups portés aux slimes du coéquipier (en salon), envoyés toutes les 0,1 s */
  function hurt(e,d,u){if(e.hp<=0)return;e.hp-=d;e.hit=.1;e.by=u;if(u.slow){e.sl=1.6;e.slf=u.slow}if(u.stun)e.st=Math.max(e.st,e.boss?u.stun*.25:u.stun);
    if(e.ghost&&HITS){var h=HITS[e.id]||(HITS[e.id]=[0,0,0]);h[0]+=d;if(u.slow)h[1]=Math.max(h[1],u.slow);if(u.stun)h[2]=Math.max(h[2],e.boss?u.stun*.25:u.stun)}}
  function fxp(fx,o){if(fx.length<90)fx.push(o)}
  function strike(fx,all,cx,cy,u,tg,dmg){
    hurt(tg,dmg,u);var col=RAR[u.r].c;fxp(fx,{k:'shot',x1:cx,y1:cy,x2:tg.x,y2:tg.y,t:.16,c:col,s:u.s});
    if(u.spl){all.forEach(function(o){if(o!==tg&&o.hp>0&&Math.hypot(o.x-tg.x,o.y-tg.y)<u.spl)hurt(o,dmg*.7,u)});fxp(fx,{k:'boom',x:tg.x,y:tg.y,r:u.spl,t:.25,c:col})}
    if(u.ch){var prev=tg,done=[tg],d=dmg;for(var j=1;j<u.ch;j++){var nx=null,nd=1.8;all.forEach(function(o){if(done.indexOf(o)<0&&o.hp>0){var dd=Math.hypot(o.x-prev.x,o.y-prev.y);if(dd<nd){nd=dd;nx=o}}});if(!nx)break;if(!u.nodec)d*=.85;hurt(nx,d,u);done.push(nx);fxp(fx,{k:'zap',x1:prev.x,y1:prev.y,x2:nx.x,y2:nx.y,t:.14,c:col});prev=nx}}}
  /* avance le monde : Ts = territoires calculés ici, ghosts = slimes du coéquipier en salon (on peut les taper aussi) */
  function stepWorld(Ts,ghosts,w,dt,fx,sep){
    var all=[],out={boss:false};
    Ts.forEach(function(T){T.e.forEach(function(e){e.hit=Math.max(0,e.hit-dt);if(e.st>0){e.st-=dt}else{var f=e.sl>0?1-e.slf:1;e.s=(e.s+e.v*f*dt)%PER}if(e.sl>0)e.sl-=dt;pos(e.s,TMP);wp(T.side,TMP.x,TMP.y,e);all.push(e)})});
    if(ghosts)ghosts.forEach(function(e){e.hit=Math.max(0,(e.hit||0)-dt);e.s=(e.s+e.v*dt)%PER;pos(e.s,TMP);wp(1,TMP.x,TMP.y,e);if(e.hp>0)all.push(e)});
    var tous=all;Ts.forEach(function(T){if(!T.aura)T.aura=auraMap(T);all=sep?T.e:tous;
      for(var i=0;i<32;i++){var c=T.g[i];if(!c||c.a!==i)continue;var u=U[c.u],m=mult(T,c.u),sp=1+T.aura[i]+(T.gs||0);wp(T.side,i%8+c.w/2,(i/8|0)+c.h/2,TMP);var cx=TMP.x,cy=TMP.y;
        for(var k=0;k<c.n;k++){c.cd[k]-=dt*sp;if(c.cd[k]>0)continue;
          var tg=null,bd=u.rng;for(var j=0;j<all.length;j++){var e=all[j];if(e.hp<=0)continue;var d=Math.hypot(e.x-cx,e.y-cy)-(e.boss?.3:0);if(d<=bd&&(!tg||e.boss&&!tg.boss||d<bd&&!(tg.boss&&!e.boss))){tg=e;bd=e.boss?u.rng:d}}
          if(!tg){c.cd[k]=0;continue}
          c.cd[k]=u.cd*(.9+rnd()*.2);c.at=.22;c.ax=tg.x-cx;var dm=u.dmg*m;if(u.bossx&&tg.boss)dm*=u.bossx;if(u.vsl&&(tg.sl>0||tg.st>0))dm*=1+u.vsl;
          if(u.crit&&rnd()<u.crit){dm*=2;fxp(fx,{k:'txt',x:tg.x,y:tg.y,s:'CRIT',t:.5,c:'#f3c623'})}strike(fx,all,cx,cy,u,tg,dm)}
        /* passifs à minuterie : Lait, Mer ouverte, Rafale */
        if(u.lait){c.pt=(c.pt==null?u.lait:c.pt)-dt;if(c.pt<=0){c.pt=u.lait;T.gold+=4*c.n;fxp(fx,{k:'txt',x:cx,y:cy-.3,s:'+'+4*c.n,t:.9,c:'#f3c623'})}}
        if(u.push||u.blast){var per=u.push||u.blast;c.pt=(c.pt==null?per:c.pt)-dt;if(c.pt<=0){var near=all.filter(function(e){return e.hp>0&&Math.hypot(e.x-cx,e.y-cy)<=u.rng});if(near.length){c.pt=per;
          if(u.push)near.forEach(function(e){if(!e.boss&&!e.ghost)e.s=(e.s-2.5+PER)%PER});else near.forEach(function(e){hurt(e,u.dmg*m*(u.bx||3)*c.n,u)});
          fxp(fx,{k:'boom',x:cx,y:cy,r:u.rng,t:.45,c:u.push?'#7fd0ff':'#ffb020'})}else c.pt=.5}}
        if(c.at>0)c.at-=dt}});
    Ts.forEach(function(T){T.e=T.e.filter(function(e){if(e.hp>0)return true;T.kills++;if(e.boss){T.gold+=40+w*3;T.gems+=3+Math.floor(w/10);out.boss=true}else T.gold+=2+(T.kb||0);
      if(e.by&&e.by.gemk&&rnd()<e.by.gemk){T.gems++;fxp(fx,{k:'txt',x:e.x,y:e.y,s:'+1 gemme',t:.9,c:'#4fe0d0'})}
      fxp(fx,{k:'die',x:e.x,y:e.y,t:.35,c:e.boss?EK[3].c:TC[(G?palier(w):Math.floor((w-1)/10))%TC.length],r:e.boss?.7:.3});return false})});
    for(var i=fx.length-1;i>=0;i--){fx[i].t-=dt;if(fx[i].t<=0)fx.splice(i,1)}
    return out}
  /* l'allié ordi : il invoque, fusionne, crée des mythiques, améliore */
  function bot(T){
    for(var i=0;i<32;i++){var c=T.g[i];if(c&&c.a===i&&c.n===3&&U[c.u].r<3){if(fuse(T,i))return}}
    for(i=0;i<RK.length;i++)if(canCraft(T,RK[i])){craft(T,RK[i]);return}
    if(T.gems>=upCost(T,2)+2&&T.g.some(function(c){return c&&U[c.u].r===4})){upgrade(T,2);return}
    if(T.gems>=2&&rnd()<.6){pari(T,rnd()<.5?1:0);return}
    if(!room(T)&&T.gold>=T.cost){var lo=-1,lr=9;for(i=0;i<32;i++){c=T.g[i];if(c&&c.a===i&&c.n<3&&U[c.u].r<lr){lr=U[c.u].r;lo=i}}if(lo>=0&&lr<2)sell(T,lo);return}
    if(T.luck<10&&T.gold>=LCOST[T.luck-1]+T.cost&&T.luck<=1+T.up[0]+T.up[1]){luckUp(T);return}
    for(var k=0;k<2;k++)if(T.gold>=upCost(T,k)+T.cost*1.5&&T.up[k]<=T.up[1-k]+(k?0:1)){upgrade(T,k);return}
    if(T.gold>=T.cost)summon(T)}
  /* ---------- partie ---------- */
  var DRAG=null,G=null,CP=null,P=null,LY=null,sendT=0,hitT=0,botT=0;
  var ANIM=(function(){try{return PP.text('garde-anim')!=='0'}catch(e){return true}})();
  var ROB=[{n:'Bidule',v:2.1,b:.8},{n:'Turbine',v:1.25,b:1},{n:'Méga-Bit',v:.8,b:1.15},{n:'Le Patron',v:.5,b:1.35}];
  function sauve(){return G&&G.kind==='gr'}
  function versus(){return G.kind==='vs'||G.kind==='duel'}
  function newGame(o){G={kind:'gr',mode:'normal',th:null,lim:LIM,nv:WMAX,ally:'bot',names:[],w:0,t:3,t0:3,spawnN:0,spawnT:0,iv:1,over:false,done:false,pdone:false,warn:0,wtxt:'',time:0,fx:[],pic:0,carte:0,envoi:[0,0],mx:-1,my:-1};
    for(var k in o)G[k]=o[k];G.ct0=G.carte;if(!G.D)G.D=DIF[G.mode]||DIF.normal;var nm=G.names;G.T=[terr(nm[0]||'Toi',0),terr(nm[1]||'Allié ordi',1)];
    P=null;DRAG=null;botT=0;HITS=G.kind==='duo'&&G.ally==='net'?{}:null;if(G.ally==='bot')G.T[1].bonus=G.kind==='vs'?G.rob.b:1.4;
    var L=G.L;if(L){G.T.forEach(function(T){T.gold=L.or;T.luck=L.ch;T.gems=L.ge})}
    if(G.kind==='assaut'){G.T[0].gold=300;G.T[0].luck=3;G.T[0].gems=2}if(G.kind==='boss'){G.T[0].gold=260;G.T[0].luck=3;G.T[0].gems=2}
    if(G.kind==='choix'){G.T[0].gold=0;G.th=G.th==null?1:G.th;propose()}else nextWave();return G}
  /* le programme des vagues, selon la façon de jouer */
  function nextWave(){var k=G.kind,w=++G.w,b=false,t=24,n=15+2*(w-1);
    if(k==='gr'||k==='duo'||k==='seul'){b=w%10===0;if(b)t=60}
    else if(k==='niv'){b=!!G.L.boss&&w===G.nv;t=b?50:16;n=Math.round((12+2*w)*(G.L.k==='e'?1.7:1))}
    else if(k==='assaut'){t=10;n=9+w}
    else if(versus()){t=18;n=10+2*w}
    else if(k==='boss'){b=true;t=40}
    else if(k==='choix'){t=16;n=12+2*w}
    G.boss=b;G.t=G.t0=t;G.spawnN=b?1:n;G.iv=b?0:Math.min(.9,t*.7/n);G.spawnT=.5;
    G.T.forEach(function(T,i){if(i===1&&G.ally!=='bot')return;if(w>1&&k!=='choix')T.gems+=1});
    var th=THEME[palier()];
    if(b){G.warn=2.5;G.wok=0;G.wtxt=k==='boss'?'Boss '+w+' : bats-le avant la fin du temps':'Boss : battez-le avant la fin du temps';if(CP&&!G.carte){CP.pop('BOSS !','#ff6a4a','70px');son('lose')}}
    else if(CP&&w>1&&(w-1)%10===0&&G.th==null){CP.pop(th.n.toUpperCase(),'#ff6a4a','52px');G.warn=2.5;G.wtxt=th.n+' : les slimes ont changé';G.wok=0;son('lose')}
    else if(CP&&w>1){CP.pop('VAGUE '+w,'#fff','56px');son('tick')}
    if(sauve())save()}
  /* le terrain et le costume des slimes : choisis par le niveau, sinon ils changent toutes les 10 vagues */
  function palier(w){return G.th!=null?G.th:Math.max(0,Math.min(7,Math.floor(((w||G.w)-1)/10)))}
  function ser(T){return {g:units(T).map(function(c){return [c.u,c.n,c.a]}),gold:T.gold,gems:T.gems,cost:T.cost,up:T.up,luck:T.luck,e:T.e.map(function(e){return [+e.s.toFixed(2),Math.round(e.hp),Math.round(e.max),e.k,e.boss?1:0]})}}
  function unser(T,o){T.g=new Array(32).fill(null);(o.g||[]).forEach(function(a){if(a&&U[a[0]]){var c=mk(a[0],a[1]);if(fits(T,a[2],c.w,c.h))put(T,c,a[2])}});T.gold=o.gold;T.gems=o.gems;T.cost=o.cost;T.up=o.up;T.luck=o.luck||1;
    T.e=(o.e||[]).map(function(a){var K=EK[a[3]]||EK[0];return {id:EID++,s:a[0],hp:a[1],max:a[2],v:K.v,k:a[3],boss:!!a[4],sl:0,slf:0,st:0,x:0,y:0,hit:0,ph:rnd()*6}});T.aura=null}
  function save(){try{PP.text('garde-save',JSON.stringify({v:2,adm:PP.pouv&&PP.pouv.triche('garde')?1:0,mode:G.mode,w:G.w,me:ser(G.T[0]),al:ser(G.T[1])}))}catch(e){}}
  function loadSave(){try{var s=JSON.parse(PP.text('garde-save'));if(s&&s.v===2&&s.w>0)return s}catch(e){}return null}
  function clearSave(){PP.text('garde-save','')}
  function resume(s){if(s.adm&&PP.pouv)PP.pouv.mark('garde');newGame({kind:'gr',mode:s.mode,names:noms()});G.w=s.w-1;nextWave();unser(G.T[0],s.me);unser(G.T[1],s.al)}
  function noms(a){return [PP.myName()||'Toi',a||'Allié ordi']}

  /* mini-jeu « Au choix » : une unité à prendre parmi trois avant chaque vague */
  function propose(){var l=[],g=0,T={luck:Math.min(10,1+Math.floor(G.w*.8))};while(l.length<3&&g++<60){var id=pick(BYR[roll(T)]);if(l.indexOf(id)<0)l.push(id)}G.choix=l;G.ct=0}
  function choisit(i){var T=G.T[0],id=G.choix&&G.choix[i];if(i>=0){if(!id)return;if(!canPlace(T,id)){say('Pas de place : passe, ou retire une unité',0);son('lose');return}T.last=place(T,id);son('pickup')}G.choix=null;nextWave()}

  /* pouvoirs d'admin (pouvoirs.js) */
  function pv(k){return !!PP.pouv&&!!CP&&PP.pouv.on('garde',k)}
  /* ce que la partie a donné : fin.js (plus bas) s'occupe de l'écran, des étoiles et des records */
  function finish(C,win,why){if(!G||G.over)return;G.over=true;G.win=win;if(!CP)return;C.stop();var g=G;
    if(sauve())clearSave();
    if(win){C.win();son('win');C.pop(G.kind==='niv'?'GAGNÉ !':'VICTOIRE !','#f3c623','80px')}else{son('lose');C.shake(10)}
    if(G.ally==='net'&&!G.fromNet)net.relay({t:G.kind==='duel'?'gd-lose':win?'gd-done':'gd-x',why:why});
    setTimeout(function(){if(G===g)bilan(C,win,why)},1200)}

  function wheelStep(C,dt){var W=G.wheel;if(!W)return;W.t+=dt;var f=Math.min(1,W.t/W.dur),r=W.end*(1-Math.pow(1-f,3)),seg=Math.floor(r/(Math.PI/8));if(seg!==W.tick&&f<1){W.tick=seg;son('tick')}W.rot=r;
    if(W.t>=W.dur&&!W.done){W.done=true;var T=G.T[0];if(W.win){var id=pick(BYR[PARI[W.k][0]]);T.last=place(T,id);if(T.last<0){T.gems+=PARI[W.k][1];say('Plus de place : gemmes rendues',0)}else got(C,id,'Pari gagné : ')}else{say('Raté…',0);son('lose')}}
    if(W.t>=W.dur+.9)G.wheel=null}
  /* 1 contre 1 : une fusion réussie envoie des slimes chez l'autre */
  function attaque(de,n){if(n<1)return;if(de===0&&G.ally==='net'){net.relay({t:'gd-atk',n:n});say(n+' slimes envoyés chez '+G.T[1].name,1);return}
    var T=G.T[1-de];if(!T)return;recoit(T,n);if(de===0)say(n+' slimes envoyés chez '+T.name,1);else{say(G.T[1].name+' t\'envoie '+n+' slimes',0);if(CP)CP.shake(5)}}
  function recoit(T,n){for(var i=0;i<n;i++){var e=enemy(G.w,G.D,false);e.s=(SPAWN-rnd()*2.6+PER)%PER;T.e.push(e)}}
  function step(C,dt){if(!G||G.over)return;G.pt=(G.pt||0)+dt;
    if(G.carte>0){G.carte-=dt;return}
    G.time+=dt;G.warn=Math.max(0,G.warn-dt);
    if(G.choix){G.ct+=dt;return}
    wheelStep(C,dt);
    G.t-=dt;var bt=G.ally==='bot',loc=bt?G.T:[G.T[0]],k=G.kind;
    if(G.spawnN>0){G.spawnT-=dt;while(G.spawnN>0&&G.spawnT<=0){loc.forEach(function(T){T.e.push(enemy(G.w,G.D,G.boss))});G.spawnN--;G.spawnT+=G.iv||1}}
    stepWorld(loc,G.ally==='net'&&P&&k==='duo'?P.e:null,G.w,dt,G.fx,versus());
    if(bt){botT-=dt;if(botT<=0){botT=k==='vs'?G.rob.v*(.8+rnd()*.4):.7+rnd()*.5;bot(G.T[1]);var A1=G.T[1],Me=G.T[0];if(k!=='vs'&&A1.gold>A1.cost*3+60&&Me.gold<Me.cost&&rnd()<.3){A1.gold-=40;Me.gold+=40;say(A1.name+' t\'a donné 40 or',1)}}}
    if(versus())G.T.forEach(function(T,i){if(T.atk){var n=T.atk;T.atk=0;attaque(i,n)}});
    if(G.ally==='net'){sendT-=dt;if(sendT<=0){sendT=.2;sync()}if(HITS){hitT-=dt;if(hitT<=0){hitT=.1;var ks=Object.keys(HITS);if(ks.length){net.relay({t:'gd-hit',h:ks.map(function(k){var h=HITS[k];return [+k,Math.round(h[0]),h[1],h[2]]})});HITS={}}}}}
    if(k!=='choix'&&pv('or')){G.T[0].gold=Math.max(G.T[0].gold,99999);G.T[0].gems=Math.max(G.T[0].gems,999)}
    var n=G.T[0].e.length,n2=bt?G.T[1].e.length:P?P.n:0;
    if(versus()){G.count=n;G.count2=n2;if(n>=G.lim&&!pv('god')){finish(C,false,'Ton territoire est envahi.');return}if(bt&&n2>=G.lim){finish(C,true);return}}
    else{n+=n2;G.count=n;G.pic=Math.max(G.pic,n);if(n>=G.lim&&!pv('god')){finish(C,false,G.lim+' slimes sur le terrain : Montreuil est envahie !');return}}
    var reste=loc.some(function(T){return T.e.length>0});
    if(G.boss){var alive=loc.some(function(T){return T.e.some(function(e){return e.boss})});
      if(!alive&&G.spawnN===0){G.tb=G.t0-G.t;if(G.nv&&G.w>=G.nv){if(G.ally==='net'&&!G.pdone){if(!G.done){G.done=true;G.wtxt='Boss battu ! On attend ton coéquipier';G.wok=1;G.warn=999;net.relay({t:'gd-boss30'})}}else finish(C,true)}else{C.pop('BOSS BATTU !','#f3c623','60px');son('win');if(k==='boss'){G.score=G.w;G.T[0].gold+=60}nextWave()}}
      else if(G.t<=0&&alive&&!pv('god'))finish(C,false,'Le boss n\'a pas été battu à temps.');return}
    if(k==='niv'&&G.w>=G.nv){if(G.spawnN===0&&!reste||G.t<=0)finish(C,true);return}
    if(k==='choix'){if(G.t<=0||G.spawnN===0&&!reste){G.score=G.w;propose()}return}
    if(G.t<=0||k==='niv'&&G.spawnN===0&&!reste)nextWave()}

  /* ---------- à deux en salon ---------- */
  function sync(){var T=G.T[0];net.relay({t:'gd-s',g:units(T).map(function(c){return c.u+':'+c.n+':'+c.a}),e:T.e.slice(0,120).map(function(e){return [e.id,+e.s.toFixed(2),Math.round(e.hp),Math.round(e.max),e.k,e.boss?1:0,+((e.st>0?0:e.sl>0?1-e.slf:1)*e.v).toFixed(2)]}),n:T.e.length,w:G.w,nm:G.T[0].name})}
  function onNet(C,m){
    if(m.t==='gd-set'&&!net.isHost){C._set={m:m.m==='duel'?'duel':'duo',d:DD[m.d]?m.d:1};var el=vue().querySelector('.rx-set');if(el)el.innerHTML=regInvite(C._set);return}
    if(m.t==='gd-q'){if(net.isHost)envoieReg();return}
    if(m.t==='players'){if(net.isHost)envoieReg();return}
    if(m.t!=='rel'||!m.d)return;var d=m.d;
    if(d.t==='gd-go'){if(net.isHost)return;var sl=net.slot(net.me.id);
      if(sl>1){G=null;C.over('Déjà deux joueurs','Defend Montreuil se joue à <b>2 maximum</b>, et ces deux places sont prises.',false);return}
      partSalon(C,d.k==='duel'?'duel':'duo',DD[d.d]?d.d:1,'net',d.host||'Coéquipier');return}
    if(!G||G.ally!=='net')return;
    if(d.t==='gd-s'){var PG={g:new Array(32).fill(null)};d.g.forEach(function(s){var a=String(s).split(':');if(U[a[0]]){var c=mk(a[0],+a[1]||1);if(fits(PG,+a[2],c.w,c.h))put(PG,c,+a[2])}});P={g:PG.g,e:d.e.map(function(a){return {id:a[0],s:a[1],hp:a[2],max:a[3],k:a[4],boss:!!a[5],v:a[6],x:0,y:0,ghost:1,sl:0,st:0,ph:a[0]%6}}),n:d.n,w:d.w};if(d.nm)G.T[1].name=d.nm;return}
    if(d.t==='gd-hit'){var Tm=G.T[0];d.h.forEach(function(h){for(var i=0;i<Tm.e.length;i++){var e=Tm.e[i];if(e.id===h[0]){e.hp-=h[1];e.hit=.1;if(h[2]){e.sl=1.6;e.slf=h[2]}if(h[3])e.st=Math.max(e.st,h[3]);break}}});return}
    if(d.t==='gd-atk'){var na=Math.max(0,Math.min(30,d.n|0));recoit(G.T[0],na);say(G.T[1].name+' t\'envoie '+na+' slimes',0);C.shake(5);son('hurt');return}
    if(d.t==='gd-x2'){G.x2=!!d.on;say(G.T[1].name+(G.x2?' a mis la vitesse ×2':' a remis la vitesse normale'),1);return}
    if(d.t==='gd-give'){Tm=G.T[0];var fr=d.from||G.T[1].name;if(d.u&&U[d.u]){if(place(Tm,d.u)<0){Tm.gold+=SELL[U[d.u].r];say(fr+' t\'a donné '+U[d.u].n+' (plus de place : +'+SELL[U[d.u].r]+' or)',1)}else say(fr+' t\'a donné '+U[d.u].n,1)}else if(d.g){Tm.gold+=d.g;say(fr+' t\'a donné '+d.g+' or',1)}C.pop('CADEAU !','#3fe09a','46px');son('pickup');return}
    if(d.t==='gd-lose'&&!G.over&&G.kind==='duel'){G.fromNet=true;finish(C,true);return}
    if(d.t==='gd-x'&&!G.over){G.fromNet=true;finish(C,false,'Votre équipe a été débordée.');return}
    if(d.t==='gd-boss30'){G.pdone=true;if(G.done&&!G.over)finish(C,true);return}
    if(d.t==='gd-done'&&!G.over){G.fromNet=true;finish(C,true)}}
  function hostStart(C){var mate=net.players.filter(function(p){return p.id!==net.me.id})[0];
    if(!mate){PP.toast(REG.m==='duel'?'Tu es seul dans le salon : tu joues contre le robot':'Tu es seul dans le salon : un coéquipier ordi prend l\'autre territoire');partSalon(C,REG.m==='duel'?'vs':'duo',REG.d,'bot',REG.m==='duel'?ROB[REG.d].n:'Allié ordi');return}
    net.relay({t:'gd-go',k:REG.m,d:REG.d,host:net.me.name||'Chef'});partSalon(C,REG.m,REG.d,'net',mate.name||'Coéquipier')}
  function partSalon(C,k,d,ally,nom){entre(C);var vs=k!=='duo';newGame({kind:k,ally:ally,salon:1,d:d,rob:ROB[d],lim:vs?60:LIM,th:vs?null:null,D:vs?{hp:.9*DD[d].hp,g:1.12}:{hp:DD[d].hp*(ally==='net'?1.6:1)},names:[net.me.name||'Toi',nom],titre:vs?'1 contre 1':'Entraide',regle:vs?'Le premier à 60 slimes a perdu':'Tenez 80 vagues ensemble',carte:2});C.go()}

  /* ---------- mise en page : plateau 10 × 11 cases (2 territoires + chemins), panneau à droite (paysage) ou dessous (vertical) ---------- */
  function tall(){return document.body.classList.contains('pp-touch')&&innerHeight>innerWidth}
  function layout(C){var v=tall();if(LY&&LY.v===v&&LY.jeu)return;
    LY=v?{v:true,jeu:1,W:540,H:960,ox:20,oy:56,cs:50,bh:52,res:[14,612,512,38],inv:[14,656,512,66],fic:[14,730,512,112],bas:[[14,850,252,48],[274,850,252,48],[14,904,252,48],[274,904,252,48]]}
       :{v:false,jeu:1,W:960,H:540,ox:12,oy:54,cs:44,bh:48,res:[466,58,482,38],inv:[466,104,482,82],fic:[466,196,482,178],bas:[[466,384,237,70],[711,384,237,70],[466,462,237,70],[711,462,237,70]]};
    C.W=LY.W;C.H=LY.H;C.cv.width=LY.W;C.cv.height=LY.H}
  function PX(wx){return LY.ox+(wx+1)*LY.cs}
  function PY(wy){return LY.oy+(wy+1)*LY.cs}
  function inR(r,x,y){return x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3]}
  function cellAt(x,y){var gx=(x-LY.ox)/LY.cs-1,gy=(y-LY.oy)/LY.cs-1-5;if(gx<0||gx>=8||gy<0||gy>=4)return -1;return (gy|0)*8+(gx|0)}

  /* ---------- actions du joueur ---------- */
  function say(t,ok){if(!G)return;G.wtxt=t;G.warn=1.8;G.wok=ok}
  function act(C,a){if(!G||G.over||!C.running)return;var T=G.T[0],id,ch=G.kind==='choix';
    if(a[0]==='c'&&a[1]===':'){if(G.choix&&G.ct>.25)choisit(+a.slice(2));return}
    if(a==='x2'){G.x2=!G.x2;if(G.ally==='net')net.relay({t:'gd-x2',on:G.x2});say(G.x2?'Tout va deux fois plus vite':'Vitesse normale',1);son('ui');return}
    if(a==='anim'){ANIM=!ANIM;PP.text('garde-anim',ANIM?'1':'0');say(ANIM?'Tirs affichés':'Tirs cachés, les dégâts comptent toujours',1);son('ui');return}
    if(G.choix&&a!=='sel')return;
    if(a==='fus'){var c=T.g[T.sel];if(!c){say('Choisis d\'abord une unité',0);return}if(c.n<3){say('Il en faut 3 pareilles sur la case',0);return}if(U[c.u].r>=3){say('Les mythiques se créent avec les recettes',0);return}id=fuse(T,T.sel);if(!id){if(T.noroom)noRoom(T.noroom);return}T.sel=T.last;got(C,id,'Fusion : ');return}
    if(a==='sel'){if(T.sel<0||!T.g[T.sel]){say('Choisis d\'abord une unité',0);return}var r=U[T.g[T.sel].u].r;sell(T,T.sel);if(ch){T.gold=0;say('Unité retirée',1)}else say('+'+SELL[r]+' or',1);son('tick');if(!T.g[T.sel])T.sel=-1;return}
    if(ch)return;
    if(a==='sum'){if(!room(T)){say('Plus de place : fusionne ou vends',0);son('lose');return}if(T.gold<T.cost){say('Pas assez d\'or',0);return}id=summon(T);if(!id&&T.noroom){noRoom(T.noroom);return}got(C,id,'');return}
    if(a==='don'){if(!G.ally||versus())return;var T2=G.ally==='bot'?G.T[1]:null,who=G.T[1].name;
      if(T.sel>=0&&T.g[T.sel]){var c2=T.g[T.sel],uid=c2.u;if(T2&&place(T2,uid)<0){say('Plus de place chez '+who,0);return}if(!T2)net.relay({t:'gd-give',u:uid,from:T.name});
        c2.n--;c2.cd.pop();if(c2.n<=0){lift(T,c2);T.sel=-1}T.aura=null;say('Donné · '+U[uid].n,1);son('pickup');return}
      if(T.gold<50){say('Il te faut 50 or',0);return}T.gold-=50;if(T2)T2.gold+=50;else net.relay({t:'gd-give',g:50,from:T.name});say('50 or donnés à '+who,1);son('pickup');return}
    if(a==='rec'){G.rec=!G.rec;G.upg=false;son('ui');return}
    if(a==='upg'){G.upg=!G.upg;G.rec=false;son('ui');return}
    if(a==='p0'||a==='p1'){var k=+a[1],p=PARI[k];if(G.wheel){return}if(T.gems<p[1]){say('Il faut '+p[1]+' gemme'+(p[1]>1?'s':''),0);return}if(!room(T)){say('Plus de place',0);return}
      /* la roue : une part gagnante (couleur de la rareté) et des parts « raté », elle tourne puis s'arrête sur le résultat */
      T.gems-=p[1];var win=rnd()<p[2],A=Math.PI*2,la=win?(.15+rnd()*.7)*p[2]*A:(p[2]+(.1+rnd()*.8)*(1-p[2]))*A;
      G.wheel={k:k,win:win,t:0,dur:2.4,end:-Math.PI/2-la+A*5,tick:0};son('ui');return}
    if(a==='luck'){if(T.luck>=10){say('Chance déjà au maximum',0);return}if(!luckUp(T)){say('Pas assez d\'or',0);return}say('Chance niveau '+T.luck+' !',1);son('win');return}
    if(a[0]==='u'){k=+a[1];if(!upgrade(T,k)){say(k<2?'Pas assez d\'or':'Pas assez de gemmes',0);return}say('Amélioration niveau '+T.up[k]+' !',1);son('pickup')}}
  function noRoom(id){var s=SZ(id);say('Pas de place pour '+U[id].n+' : il prend '+s[0]*s[1]+' cases',0);son('lose')}
  function got(C,id,pre){if(!id)return;var u=U[id];say(pre+u.n+' ('+RAR[u.r].n.toLowerCase()+')',1);
    if(u.r>=3){C.pop(RAR[u.r].n.toUpperCase()+' !',u.r===4?'#ff6a4a':RAR[u.r].c,'54px');son('win')}else if(u.r===2){C.pop('ÉPIQUE !','#c98bff','42px');son('go')}else son('pickup')}

  /* ---------- dessin ---------- */
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  function txt(g,s,x,y,sz,col,al,wt){g.font=(wt||'700')+' '+sz+'px "Inter Tight", Inter, system-ui, sans-serif';g.fillStyle=col||CR;g.textAlign=al||'center';g.textBaseline='middle';g.fillText(s,x,y)}
  function gem(g,x,y,r){g.fillStyle='#4fe0d0';g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.8,y);g.lineTo(x,y+r);g.lineTo(x-r*.8,y);g.closePath();g.fill()}
  function coin(g,x,y,r){g.fillStyle='#f3c623';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#b88a0a';g.beginPath();g.arc(x,y,r*.5,0,7);g.fill()}

  /* petits bonshommes : peau, cheveux et coiffe tirés du nom, tenue de la couleur de la rareté, arme selon le type */
  var SKIN=['#f2c9a0','#d9a37a','#a8714d','#7a4b2e','#f5d6b8','#c58c62'],HAIR=['#2a1d14','#5a3a1e','#d9b060','#1d1d1d','#8a3a1a','#e8e2d6'],ORB={orb:'#ffcf5a',gel:'#9fe6ff',ecl:'#fff36a',feu:'#ff7a2a',goutte:'#ffe85a'};
  function hsh(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
  var DEMON={gog:{sk:'#c0352b',sk2:'#6e1712',hn:'#2a1a14',ey:'#ffd23a',fi:'#ff7a2a',wg:'#3a0c0a'},mag:{sk:'#6a3090',sk2:'#2a1040',hn:'#e8dcc0',ey:'#7affea',fi:'#b06aff',wg:'#1e0a30'},
    gm:{sk:'#9a1a3a',sk2:'#2a0818',hn:'#120a0a',ey:'#ff3a2a',fi:'#ff3a6a',wg:'#16040c'}};
  function person(g,cx,cy,z,id,t,atk,dir){var u=U[id],R=RAR[u.r],h=hsh(id),D=DEMON[id],sk=D?D.sk:SKIN[h%SKIN.length],hc=HAIR[(h>>4)%HAIR.length],st=(h>>8)%4,ph=(h%100)/16;
    var bob=Math.sin(t*5+ph)*z*.035,lift=atk>0?Math.sin(atk/.22*Math.PI)*z*.08:0,by=cy+bob-lift,lw=Math.max(1.2,z*.05),sd=dir<0?-1:1,i;
    g.lineCap='round';g.lineJoin='round';
    g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(cx,cy+z*.47,z*.26,z*.075,0,0,7);g.fill();
    /* aura des mythiques, flammes infernales pour les démons */
    if(u.r===4){var ag=g.createRadialGradient(cx,by,z*.05,cx,by,z*.52);ag.addColorStop(0,(D?D.fi:R.c)+'88');ag.addColorStop(1,(D?D.fi:R.c)+'00');g.fillStyle=ag;g.beginPath();g.arc(cx,by,z*.52,0,7);g.fill()}
    if(D){for(i=0;i<5;i++){var k=((t*.8+i/5+ph)%1),fx=cx+Math.sin(i*2.4+t*2)*z*.28;g.globalAlpha=(1-k)*.8;g.fillStyle=i%2?D.fi:'#ffd23a';g.beginPath();g.moveTo(fx-z*.03,cy+z*.44-k*z*.5);g.quadraticCurveTo(fx,cy+z*.3-k*z*.5-z*.1,fx+z*.03,cy+z*.44-k*z*.5);g.fill()}g.globalAlpha=1;
      /* ailes de chauve-souris */
      var fl=Math.sin(t*4+ph)*.15;g.fillStyle=D.wg;g.strokeStyle=INK;g.lineWidth=lw;
      [-1,1].forEach(function(s){g.save();g.translate(cx+s*z*.1,by-z*.02);g.scale(s,1);g.rotate(-fl);g.beginPath();g.moveTo(0,0);g.lineTo(z*.22,-z*.26);g.lineTo(z*.42,-z*.2);
        g.quadraticCurveTo(z*.36,-z*.08,z*.4,z*.04);g.quadraticCurveTo(z*.3,-z*.02,z*.27,z*.1);g.quadraticCurveTo(z*.18,0,z*.12,z*.14);g.closePath();g.fill();g.stroke();
        g.strokeStyle=D.sk2;g.beginPath();g.moveTo(z*.22,-z*.26);g.lineTo(z*.27,z*.1);g.moveTo(z*.22,-z*.26);g.lineTo(z*.12,z*.14);g.stroke();g.restore()});
      /* queue fourchue */
      var tw=Math.sin(t*3+ph)*z*.06;g.strokeStyle=D.sk2;g.lineWidth=lw*1.3;g.beginPath();g.moveTo(cx-sd*z*.1,by+z*.2);g.quadraticCurveTo(cx-sd*z*.38,by+z*.34,cx-sd*z*.36+tw,by+z*.05);g.stroke();
      g.fillStyle=D.sk2;g.beginPath();g.moveTo(cx-sd*z*.36+tw,by-z*.02);g.lineTo(cx-sd*z*.42+tw,by+z*.08);g.lineTo(cx-sd*z*.3+tw,by+z*.08);g.closePath();g.fill()}
    /* cape pour épiques et plus */
    else if(u.r>=2){var cw=Math.sin(t*3+ph)*z*.025;g.fillStyle=u.r===3?'#8a1a1a':R.d;g.strokeStyle=INK;g.lineWidth=lw;g.beginPath();g.moveTo(cx-z*.16,by-z*.05);g.lineTo(cx+z*.16,by-z*.05);g.lineTo(cx+z*.22+cw,by+z*.36);g.quadraticCurveTo(cx,by+z*.42,cx-z*.22+cw,by+z*.36);g.closePath();g.fill();g.stroke();
      if(u.r===3){g.strokeStyle='#f3c623';g.lineWidth=lw*.8;g.beginPath();g.moveTo(cx+z*.2+cw,by+z*.33);g.quadraticCurveTo(cx,by+z*.39,cx-z*.2+cw,by+z*.33);g.stroke()}}
    /* jambes et bottes */
    var sw=Math.sin(t*6+ph)*z*.03,lc=D?D.sk2:shade(R.d,-.35);g.strokeStyle=INK;g.lineWidth=lw*2.6;g.beginPath();g.moveTo(cx-z*.08,by+z*.2);g.lineTo(cx-z*.1-sw,cy+z*.4);g.moveTo(cx+z*.08,by+z*.2);g.lineTo(cx+z*.1+sw,cy+z*.4);g.stroke();
    g.strokeStyle=lc;g.lineWidth=lw*1.6;g.stroke();
    g.fillStyle=D?'#1a0a08':'#3a2414';[[-1,-sw],[1,sw]].forEach(function(o){g.beginPath();g.ellipse(cx+o[0]*z*.1+o[1]+sd*z*.02,cy+z*.43,z*.07,z*.04,0,0,7);g.fill()});
    /* corps : tunique avec ombrage, col, ceinture */
    var bg=g.createLinearGradient(cx-z*.2,0,cx+z*.2,0),bc=D?D.sk:R.c;bg.addColorStop(0,shade(bc,.22));bg.addColorStop(.6,bc);bg.addColorStop(1,shade(bc,-.3));
    g.fillStyle=bg;g.strokeStyle=INK;g.lineWidth=lw;g.beginPath();g.moveTo(cx-z*.15,by-z*.07);g.lineTo(cx+z*.15,by-z*.07);g.quadraticCurveTo(cx+z*.22,by+z*.1,cx+z*.19,by+z*.25);g.lineTo(cx-z*.19,by+z*.25);g.quadraticCurveTo(cx-z*.22,by+z*.1,cx-z*.15,by-z*.07);g.closePath();g.fill();g.stroke();
    if(D){g.strokeStyle=D.sk2;g.lineWidth=lw*.8;g.beginPath();g.moveTo(cx,by-z*.02);g.lineTo(cx,by+z*.14);g.moveTo(cx-z*.1,by+z*.05);g.quadraticCurveTo(cx-z*.05,by+z*.09,cx,by+z*.05);g.quadraticCurveTo(cx+z*.05,by+z*.09,cx+z*.1,by+z*.05);g.stroke();
      g.fillStyle=D.fi;g.globalAlpha=.6+.4*Math.sin(t*6+ph);g.beginPath();g.moveTo(cx,by-z*.04);g.lineTo(cx+z*.04,by+z*.01);g.lineTo(cx,by+z*.06);g.lineTo(cx-z*.04,by+z*.01);g.fill();g.globalAlpha=1}
    else{g.fillStyle=shade(R.c,.4);g.beginPath();g.moveTo(cx-z*.08,by-z*.07);g.lineTo(cx,by+z*.01);g.lineTo(cx+z*.08,by-z*.07);g.closePath();g.fill();
      g.fillStyle='#3a2414';g.fillRect(cx-z*.19,by+z*.13,z*.38,z*.05);g.fillStyle=u.r>=3?'#f3c623':'#c9b27a';g.fillRect(cx-z*.03,by+z*.125,z*.06,z*.06)}
    if(u.s==='lettre')txt(g,'H',cx,by+z*.06,z*.18,INK,'center','900');
    if(u.s==='galon'){g.strokeStyle='#f3c623';g.lineWidth=lw;g.beginPath();for(var j=0;j<2;j++){g.moveTo(cx-z*.1,by+j*z*.06);g.lineTo(cx,by+z*.04+j*z*.06);g.lineTo(cx+z*.1,by+j*z*.06)}g.stroke()}
    /* bras + main + arme côté de la cible */
    var hx=cx+sd*z*.26,hy=by+z*.06,ang=atk>0?-1.1:-.35;
    g.strokeStyle=INK;g.lineWidth=lw*2.4;g.beginPath();g.moveTo(cx+sd*z*.14,by);g.lineTo(hx,hy);g.moveTo(cx-sd*z*.14,by);g.lineTo(cx-sd*z*.22,by+z*.12);g.stroke();
    g.strokeStyle=D?D.sk:shade(R.c,-.1);g.lineWidth=lw*1.4;g.stroke();
    g.fillStyle=sk;g.strokeStyle=INK;g.lineWidth=lw*.8;g.beginPath();g.arc(cx-sd*z*.22,by+z*.12,z*.04,0,7);g.fill();g.stroke();
    g.save();g.translate(hx,hy);g.scale(sd,1);g.rotate(ang);g.lineWidth=lw;
    if(u.s==='arc'||u.s==='vis'){g.strokeStyle='#7a4a22';g.lineWidth=lw*1.2;g.beginPath();g.arc(0,-z*.02,z*.18,-1.3,1.3);g.stroke();g.strokeStyle='#ddd';g.lineWidth=1;g.beginPath();g.moveTo(Math.cos(-1.3)*z*.18,Math.sin(-1.3)*z*.18-z*.02);g.lineTo(Math.cos(1.3)*z*.18,Math.sin(1.3)*z*.18-z*.02);g.stroke()}
    else if(ORB[u.s]||u.s==='etoile'){var oc=D?D.fi:ORB[u.s]||'#ffd34a';g.strokeStyle=D?'#1a0a08':'#6a4a2a';g.lineWidth=lw*1.2;g.beginPath();g.moveTo(0,z*.12);g.lineTo(0,-z*.3);g.stroke();
      if(D){g.strokeStyle=D.hn;g.lineWidth=lw;g.beginPath();g.moveTo(-z*.07,-z*.38);g.quadraticCurveTo(0,-z*.3,0,-z*.26);g.quadraticCurveTo(0,-z*.3,z*.07,-z*.38);g.stroke()}
      g.shadowColor=oc;g.shadowBlur=z*.25;g.fillStyle=oc;g.beginPath();g.arc(0,-z*.34,z*.075,0,7);g.fill();g.shadowBlur=0;g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(-z*.025,-z*.36,z*.025,0,7);g.fill()}
    else if(u.s==='bou'){g.fillStyle='#c9d2dc';g.strokeStyle=INK;g.beginPath();g.moveTo(-z*.1,-z*.12);g.lineTo(z*.1,-z*.12);g.lineTo(z*.09,z*.04);g.lineTo(0,z*.13);g.lineTo(-z*.09,z*.04);g.closePath();g.fill();g.stroke();g.fillStyle=R.c;g.beginPath();g.arc(0,-z*.02,z*.035,0,7);g.fill()}
    else if(u.s==='poing'){if(D){g.shadowColor=D.fi;g.shadowBlur=z*.3}g.fillStyle=sk;g.strokeStyle=INK;g.beginPath();g.arc(0,-z*.02,z*(D?.1:.085),0,7);g.fill();g.stroke();g.shadowBlur=0;
      if(D){g.fillStyle=D.hn;for(i=-1;i<=1;i++){g.beginPath();g.moveTo(i*z*.05-z*.02,-z*.1);g.lineTo(i*z*.05,-z*.17);g.lineTo(i*z*.05+z*.02,-z*.1);g.fill()}}}
    else{g.strokeStyle='#e8edf2';g.lineWidth=lw*1.4;g.beginPath();g.moveTo(0,z*.02);g.lineTo(0,-z*.3);g.stroke();g.strokeStyle='#9aa4ae';g.lineWidth=lw*.6;g.beginPath();g.moveTo(z*.01,-z*.02);g.lineTo(z*.01,-z*.28);g.stroke();g.strokeStyle=u.r>=3?'#f3c623':'#7a4a22';g.lineWidth=lw*1.2;g.beginPath();g.moveTo(-z*.07,-z*.01);g.lineTo(z*.07,-z*.01);g.stroke()}
    g.fillStyle=sk;g.strokeStyle=INK;g.lineWidth=lw*.8;g.beginPath();g.arc(0,0,z*.04,0,7);g.fill();g.stroke();
    g.restore();
    /* tête avec dégradé */
    var hy2=by-z*.21,hr=z*.155,hg=g.createRadialGradient(cx-hr*.35,hy2-hr*.35,hr*.1,cx,hy2,hr);hg.addColorStop(0,shade(sk,.25));hg.addColorStop(1,shade(sk,-.15));
    if(D){/* cornes */var hn=id==='mag'?[[-1,-.28],[1,-.28]]:[[-1,-.36],[1,-.36]];g.fillStyle=D.hn;g.strokeStyle=INK;g.lineWidth=lw*.8;
      hn.forEach(function(o){var s=o[0];g.beginPath();g.moveTo(cx+s*z*.06,hy2-hr*.8);g.quadraticCurveTo(cx+s*z*.2,hy2-hr*1.1,cx+s*z*.2,hy2+o[1]*z*(id==='gm'?1.25:1));g.quadraticCurveTo(cx+s*z*.17,hy2-hr*.75,cx+s*z*.14,hy2-hr*.45);g.closePath();g.fill();g.stroke()})}
    g.fillStyle=hg;g.strokeStyle=INK;g.lineWidth=lw;g.beginPath();g.arc(cx,hy2,hr,0,7);g.fill();g.stroke();
    /* cheveux / coiffe */
    if(D){if(id==='gm'){g.fillStyle='#ffd23a';g.shadowColor=D.fi;g.shadowBlur=z*.2;for(i=-2;i<=2;i++){var fh=z*(.1+.04*Math.sin(t*9+i*1.7));g.beginPath();g.moveTo(cx+i*z*.05-z*.03,hy2-hr*.85);g.lineTo(cx+i*z*.05,hy2-hr*.85-fh);g.lineTo(cx+i*z*.05+z*.03,hy2-hr*.85);g.fill()}g.shadowBlur=0}
      g.fillStyle=D.sk2;g.beginPath();g.moveTo(cx-hr*.7,hy2-hr*.45);g.lineTo(cx,hy2-hr*.15);g.lineTo(cx+hr*.7,hy2-hr*.45);g.lineTo(cx+hr*.5,hy2-hr*.75);g.lineTo(cx,hy2-hr*.55);g.lineTo(cx-hr*.5,hy2-hr*.75);g.closePath();g.fill()}
    else if(u.r===3){g.fillStyle=hc;g.beginPath();g.arc(cx,hy2-z*.02,z*.155,Math.PI*1.05,-.05);g.fill();
      var cg=g.createLinearGradient(0,hy2-z*.28,0,hy2-z*.1);cg.addColorStop(0,'#fff1a0');cg.addColorStop(1,'#d9a012');g.fillStyle=cg;g.strokeStyle=INK;g.lineWidth=lw*.8;
      g.beginPath();g.moveTo(cx-z*.12,hy2-z*.1);g.lineTo(cx-z*.13,hy2-z*.25);g.lineTo(cx-z*.06,hy2-z*.17);g.lineTo(cx,hy2-z*.28);g.lineTo(cx+z*.06,hy2-z*.17);g.lineTo(cx+z*.13,hy2-z*.25);g.lineTo(cx+z*.12,hy2-z*.1);g.closePath();g.fill();g.stroke();
      g.fillStyle='#e2361b';g.beginPath();g.arc(cx,hy2-z*.14,z*.022,0,7);g.fill()}
    else if(u.s==='galon'){g.fillStyle='#3e5a2a';g.strokeStyle=INK;rr(g,cx-z*.16,hy2-z*.2,z*.32,z*.1,z*.03);g.fill();g.stroke();g.fillStyle='#f3c623';g.beginPath();g.arc(cx,hy2-z*.15,z*.025,0,7);g.fill()}
    else{g.fillStyle=hc;
      if(st===0){g.fillStyle=R.d;g.beginPath();g.arc(cx,hy2-z*.03,z*.16,Math.PI,0);g.fill();g.fillRect(cx,hy2-z*.06,z*.2*sd,z*.04);g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(cx-z*.05,hy2-z*.12,z*.04,0,7);g.fill()}
      else if(st===1){g.beginPath();for(var q=0;q<4;q++){g.moveTo(cx-z*.15+q*z*.1,hy2-z*.06);g.lineTo(cx-z*.1+q*z*.1,hy2-z*.25);g.lineTo(cx-z*.05+q*z*.1,hy2-z*.06)}g.fill()}
      else if(st===2){g.beginPath();g.arc(cx,hy2-z*.02,z*.16,Math.PI*1.05,-.05);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=lw*.7;g.beginPath();g.arc(cx,hy2-z*.02,z*.11,Math.PI*1.2,Math.PI*1.5);g.stroke()}
      else{g.beginPath();g.arc(cx,hy2-z*.02,z*.165,Math.PI,0);g.fill();g.fillRect(cx-z*.17,hy2-z*.04,z*.06,z*.2);g.fillRect(cx+z*.11,hy2-z*.04,z*.06,z*.2)}}
    /* visage : yeux avec reflet, joues, bouche ; les démons ont des yeux brillants et des crocs */
    var blink=((t+ph)%3.2)<.12,ex=sd*z*.015;
    if(D){g.fillStyle=D.ey;g.shadowColor=D.ey;g.shadowBlur=z*.15;[-1,1].forEach(function(s){g.beginPath();g.moveTo(cx+s*z*.02+ex,hy2+z*.01);g.lineTo(cx+s*z*.1+ex,hy2-z*.04);g.lineTo(cx+s*z*.08+ex,hy2+z*.03);g.closePath();g.fill()});g.shadowBlur=0;
      g.strokeStyle=INK;g.lineWidth=lw*.8;g.beginPath();g.moveTo(cx-z*.06,hy2+z*.08);g.quadraticCurveTo(cx,hy2+z*.11,cx+z*.06,hy2+z*.08);g.stroke();g.fillStyle='#fff';
      [-1,1].forEach(function(s){g.beginPath();g.moveTo(cx+s*z*.045-z*.012,hy2+z*.088);g.lineTo(cx+s*z*.045,hy2+z*.125);g.lineTo(cx+s*z*.045+z*.012,hy2+z*.09);g.fill()})}
    else{if(blink){g.fillStyle=INK;g.fillRect(cx-z*.07,hy2+z*.01,z*.05,z*.015);g.fillRect(cx+z*.03,hy2+z*.01,z*.05,z*.015)}
      else{[-.045,.055].forEach(function(o){g.fillStyle='#fff';g.beginPath();g.ellipse(cx+o*z+ex,hy2+z*.01,z*.03,z*.037,0,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(cx+o*z+ex*1.6,hy2+z*.015,z*.019,0,7);g.fill();g.fillStyle='#fff';g.fillRect(cx+o*z+ex*1.6-z*.012,hy2,z*.01,z*.01)})}
      g.fillStyle='rgba(255,110,110,.35)';g.beginPath();g.arc(cx-z*.09,hy2+z*.06,z*.025,0,7);g.arc(cx+z*.1,hy2+z*.06,z*.025,0,7);g.fill();
      g.strokeStyle=INK;g.lineWidth=Math.max(1,lw*.5);g.beginPath();g.arc(cx+ex,hy2+z*.05,z*.03,.4,Math.PI-.4);g.stroke()}}
  var FT=['#6d747b','#2465c4','#7a35b5','#a87a08','#8f1f10'];
  var SPOT=[[],[[.5,.56]],[[.31,.6],[.69,.6]],[[.5,.43],[.27,.62],[.73,.62]]],PZ=[0,.78,.6,.52],
      SPOTW=[[],[[.5,.58]],[[.3,.6],[.7,.6]],[[.18,.62],[.5,.56],[.82,.62]]],PZW=[0,.82,.76,.66];
  /* une case d'unité : 1 × 1, 2 × 1 (épique) ou 2 × 2 (légendaire, mythique), avec 1 à 3 bonshommes dessus */
  function tile(g,x,y,cs,c,sel,t,alpha,nu){var u=U[c.u],R=RAR[u.r],w=c.w||1,h=c.h||1,W=cs*w,H=cs*h,p=cs*.04,q=cs*.12;
    if(alpha!=null)g.globalAlpha=alpha;
    g.fillStyle='rgba(20,18,16,.35)';rr(g,x+p,y+p+cs*.05,W-2*p,H-2*p,q);g.fill();
    g.fillStyle=FT[u.r];rr(g,x+p,y+p,W-2*p,H-2*p,q);g.fill();
    if(u.r>=3){g.save();g.clip();g.translate(x+W/2,y+H*.55);g.rotate(t*.25);g.fillStyle=u.r===4?'rgba(255,120,80,.28)':'rgba(255,225,120,.3)';for(var r=0;r<8;r++){g.rotate(Math.PI/4);g.beginPath();g.moveTo(0,0);g.lineTo(W,-W*.16);g.lineTo(W,W*.16);g.fill()}g.restore()}
    g.strokeStyle=sel?'#fff':R.c;g.lineWidth=sel?3.5:Math.max(1.5,cs*.05);rr(g,x+p,y+p,W-2*p,H-2*p,q);g.stroke();
    var n=Math.max(1,Math.min(3,c.n||1)),nh=nu?0:cs*(w*h>1?.25:.23);
    for(var i=0;i<n;i++){var sp,z;if(w>h){sp=SPOTW[n][i];z=cs*PZW[n]}else{sp=SPOT[n][i];z=W*PZ[n]}person(g,x+W*sp[0],y+H*sp[1]-nh*(h>1?.45:.62),z*(h>1||nu?1:.94),c.u,t+i*.7,ANIM?(c.at||0):0,c.ax||1)}
    if(!nu){var nm=u.sh||u.n,fs=nh*.8;g.save();rr(g,x+p,y+p,W-2*p,H-2*p,q);g.clip();g.fillStyle=u.r===3?'#f3c623':u.r===4?'#e2361b':'rgba(20,18,16,.82)';g.fillRect(x,y+H-p-nh,W,nh+p);g.restore();
      g.font='700 '+fs+'px "Inter Tight", Inter, system-ui, sans-serif';var tw=g.measureText(nm).width,bw=W-2*p-4;if(tw>bw)fs*=bw/tw;txt(g,nm,x+W/2,y+H-p-nh/2+.5,fs,u.r===3?INK:'#fff')}
    /* trois pareilles : la case brille, elle est prête à fusionner */
    if(n===3&&u.r<3&&!nu&&alpha==null){var pu=.5+.5*Math.sin(t*5);g.strokeStyle='rgba(255,255,255,'+(.35+.6*pu)+')';g.lineWidth=2;rr(g,x+p+2,y+p+2,W-2*p-4,H-2*p-4,q);g.stroke()}
    if(alpha!=null)g.globalAlpha=1}
  function slime(g,e,cs,tm,tier){slimeA(g,PX(e.x),PY(e.y),e,cs,tm,tier)}
  function slimeA(g,x,y,e,cs,tm,tier){var r=cs*(e.boss?.42:e.k===2?.3:e.k===1?.2:.24),wb=Math.sin(tm*9+(e.ph||0)+e.s*2.3)*.1,rw=r*(1+wb),rh=r*(1-wb),cl=e.boss?EK[3].c:TC[tier%TC.length];
    g.fillStyle=e.hit>0?'#fff':cl;g.strokeStyle=INK;g.lineWidth=e.k===2||e.boss?3:2;g.beginPath();g.moveTo(x-rw,y+rh*.55);g.bezierCurveTo(x-rw,y-rh*1.45,x+rw,y-rh*1.45,x+rw,y+rh*.55);g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x-rw*.4,y-rh*.45,r*.18,0,7);g.fill();
    g.fillStyle='#fff';g.fillRect(x-r*.45,y-r*.2,r*.28,r*.3);g.fillRect(x+r*.17,y-r*.2,r*.28,r*.3);g.fillStyle=INK;g.fillRect(x-r*.33,y-r*.12,r*.14,r*.2);g.fillRect(x+r*.29,y-r*.12,r*.14,r*.2);
    skin(g,x,y,r,rw,rh,tier,tm,e);
    if(e.st>0){g.fillStyle='#fff36a';for(var i=0;i<3;i++){var a=tm*5+i*2.1;g.fillRect(x+Math.cos(a)*r*.8-1.5,y-r*1.1+Math.sin(a)*r*.25-1.5,3,3)}}
    if(e.boss){g.fillStyle='#f3c623';g.beginPath();g.moveTo(x-r*.6,y-r*.8);g.lineTo(x-r*.6,y-r*1.25);g.lineTo(x-r*.3,y-r);g.lineTo(x,y-r*1.35);g.lineTo(x+r*.3,y-r);g.lineTo(x+r*.6,y-r*1.25);g.lineTo(x+r*.6,y-r*.8);g.closePath();g.fill()}
    var hp=Math.max(0,e.hp/e.max);if(hp<1||e.boss){var bw=e.boss?cs*1.1:cs*.5;g.fillStyle='rgba(20,18,16,.8)';g.fillRect(x-bw/2,y-r-8,bw,4);g.fillStyle=e.boss?'#e2361b':'#3fe09a';g.fillRect(x-bw/2,y-r-8,bw*hp,4)}}
  /* un skin de slime toutes les 10 vagues */
  function skin(g,x,y,r,rw,rh,tier,tm,e){var top=y-rh*.95;g.strokeStyle=INK;g.lineWidth=1.5;
    if(tier===1){g.fillStyle='#4caf50';g.beginPath();g.ellipse(x+r*.15,top-r*.12,r*.32,r*.13,-.5,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(x,top+r*.05);g.lineTo(x+r*.1,top-r*.1);g.stroke()}
    else if(tier===2){g.fillStyle='#efe6d0';[-1,1].forEach(function(s){g.beginPath();g.moveTo(x+s*r*.5,top+r*.25);g.lineTo(x+s*r*.75,top-r*.35);g.lineTo(x+s*r*.25,top+r*.15);g.closePath();g.fill();g.stroke()})}
    else if(tier===3){g.fillStyle='#3a2a20';for(var i=-1;i<=1;i++){g.beginPath();g.moveTo(x+i*r*.4-r*.15,top+r*.18);g.lineTo(x+i*r*.4,top-r*.3);g.lineTo(x+i*r*.4+r*.15,top+r*.18);g.closePath();g.fill()}}
    else if(tier===4){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(x-r*.55,y-r*.38);g.lineTo(x-r*.15,y-r*.25);g.moveTo(x+r*.55,y-r*.38);g.lineTo(x+r*.15,y-r*.25);g.stroke();g.strokeStyle='#7a1a10';g.beginPath();g.moveTo(x+r*.25,y-r*.6);g.lineTo(x+r*.55,y+r*.1);g.stroke()}
    else if(tier===5){g.fillStyle='#8a929c';g.beginPath();g.arc(x,y-rh*.25,rw*.92,Math.PI*1.05,-.05*Math.PI);g.closePath();g.fill();g.stroke();g.fillStyle='#c9d0d8';g.fillRect(x-r*.06,y-rh*1.25,r*.12,r*.3)}
    else if(tier===6){g.fillStyle='#ff2a2a';g.shadowColor='#ff2a2a';g.shadowBlur=8;g.fillRect(x-r*.45,y-r*.2,r*.28,r*.3);g.fillRect(x+r*.17,y-r*.2,r*.28,r*.3);g.shadowBlur=0;g.fillStyle='#fff';g.beginPath();g.moveTo(x-r*.25,y+r*.2);g.lineTo(x-r*.15,y+r*.42);g.lineTo(x-r*.05,y+r*.2);g.moveTo(x+r*.05,y+r*.2);g.lineTo(x+r*.15,y+r*.42);g.lineTo(x+r*.25,y+r*.2);g.fill()}
    else if(tier>=7){g.globalAlpha=.35;g.fillStyle='#a04ee0';g.beginPath();g.arc(x,y-r*.3,r*1.35,0,7);g.fill();g.globalAlpha=1;
      for(i=0;i<5;i++){var fl=Math.sin(tm*12+i*1.7+(e.ph||0))*r*.12;g.fillStyle=i%2?'#c04fe0':'#ff7a2a';g.beginPath();g.moveTo(x+(i-2)*r*.28-r*.12,top+r*.15);g.lineTo(x+(i-2)*r*.28,top-r*.45+fl);g.lineTo(x+(i-2)*r*.28+r*.12,top+r*.15);g.closePath();g.fill()}
      g.fillStyle='#e8e2ff';g.fillRect(x-r*.45,y-r*.2,r*.28,r*.3);g.fillRect(x+r*.17,y-r*.2,r*.28,r*.3);g.fillStyle='#7a1aff';g.fillRect(x-r*.36,y-r*.12,r*.12,r*.16);g.fillRect(x+r*.26,y-r*.12,r*.12,r*.16)}}
  /* le terrain change toutes les 10 vagues, de plus en plus inquiétant jusqu'au boss final */
  var THEME=[{n:'Montreuil',bg:'#1f3a22',path:'#c9a86a',me:'#4f8a45',al:'#4a7894',d:'fleur'},
    {n:'Crépuscule',bg:'#2c2a1c',path:'#b8915a',me:'#77813a',al:'#6d6f86',d:'herbe',tint:'rgba(255,110,30,.07)'},
    {n:'Le Marais',bg:'#1b2618',path:'#857a4c',me:'#4c6b3c',al:'#4a626b',d:'flaque',tint:'rgba(60,140,40,.08)'},
    {n:'La Forêt morte',bg:'#221f19',path:'#76644a',me:'#5e5940',al:'#55556a',d:'arbre',tint:'rgba(40,30,10,.12)'},
    {n:'Les Cendres',bg:'#251b17',path:'#665044',me:'#59423a',al:'#4d4357',d:'braise',tint:'rgba(255,60,0,.07)'},
    {n:'La Nuit noire',bg:'#10141d',path:'#48485a',me:'#2f4152',al:'#33385a',d:'tombe',tint:'rgba(0,0,40,.22)',fog:1},
    {n:'Le Sang',bg:'#1e0c0c',path:'#5a2924',me:'#5a2424',al:'#47283c',d:'crane',tint:'rgba(150,0,0,.13)',fog:1},
    {n:'Le Néant',bg:'#0b0710',path:'#2e2136',me:'#35244a',al:'#2a2046',d:'faille',tint:'rgba(90,0,140,.18)',fog:1}];
  var DECO=(function(){var a=[],sd=11;function r(){sd=(sd*9301+49297)%233280;return sd/233280}
    for(var i=0;i<34;i++){var side=i%2,s=r()*PER,o={x:0,y:0};pos(s,o);var out=r()<.5?.38:-.38;var lx=o.x,ly=o.y;if(ly<0||ly>4)ly+=ly<0?-out*0:0;
      if(o.y===-.5)ly=-.5+(r()<.5?-.36:.36);else if(o.y===4.5)ly=4.5+(r()<.5?-.36:.36);else lx=o.x+(r()<.5?-.36:.36);
      if(side===0&&o.y===-.5&&Math.abs(ly-(-.5))<.5)ly=-.5-.36;if(side===1&&o.y===-.5)ly=-.5-.36;a.push({side:side,x:lx,y:ly,k:r()})}return a})();
  function decor(g,cs,th,tm){var o={x:0,y:0};DECO.forEach(function(d,i){if(d.side&&!G.ally)return;wp(d.side,d.x,d.y,o);var x=PX(o.x),y=PY(o.y),z=cs*.16;g.lineWidth=1.5;g.strokeStyle=INK;
      if(th.d==='fleur'){g.fillStyle=['#ff7aa8','#ffe066','#9fd0ff','#fff'][i%4];g.beginPath();g.arc(x,y,z*.45,0,7);g.fill();g.fillStyle='#f3c623';g.beginPath();g.arc(x,y,z*.18,0,7);g.fill()}
      else if(th.d==='herbe'){g.strokeStyle='#6a7a3a';g.beginPath();g.moveTo(x-z*.4,y+z*.4);g.lineTo(x-z*.2,y-z*.5);g.moveTo(x,y+z*.4);g.lineTo(x+z*.05,y-z*.7);g.moveTo(x+z*.4,y+z*.4);g.lineTo(x+z*.3,y-z*.4);g.stroke()}
      else if(th.d==='flaque'){g.fillStyle='rgba(40,70,30,.75)';g.beginPath();g.ellipse(x,y,z*1.1,z*.5,0,0,7);g.fill();g.fillStyle='rgba(140,220,90,.35)';g.beginPath();g.arc(x+z*.3,y-z*.1,z*.15+Math.sin(tm*3+i)*z*.05,0,7);g.fill()}
      else if(th.d==='arbre'){g.strokeStyle='#2a1c12';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y+z*.6);g.lineTo(x,y-z*.9);g.moveTo(x,y-z*.3);g.lineTo(x-z*.6,y-z*.9);g.moveTo(x,y-z*.5);g.lineTo(x+z*.55,y-z*1.1);g.stroke()}
      else if(th.d==='braise'){var f=.5+.5*Math.sin(tm*6+i*1.3);g.fillStyle='rgba(255,'+Math.round(80+f*80)+',0,'+(.4+f*.5)+')';g.beginPath();g.arc(x,y,z*.35,0,7);g.fill();g.strokeStyle='rgba(255,90,0,.5)';g.beginPath();g.moveTo(x-z,y);g.lineTo(x-z*.3,y-z*.2);g.lineTo(x+z*.2,y+z*.3);g.lineTo(x+z,y+z*.1);g.stroke()}
      else if(th.d==='tombe'){g.fillStyle='#6d717a';g.beginPath();g.moveTo(x-z*.5,y+z*.5);g.lineTo(x-z*.5,y-z*.3);g.arc(x,y-z*.3,z*.5,Math.PI,0);g.lineTo(x+z*.5,y+z*.5);g.closePath();g.fill();g.stroke();g.strokeStyle='#3a3d44';g.beginPath();g.moveTo(x,y-z*.5);g.lineTo(x,y+z*.1);g.moveTo(x-z*.2,y-z*.3);g.lineTo(x+z*.2,y-z*.3);g.stroke()}
      else if(th.d==='crane'){g.fillStyle='#e8e2d6';g.beginPath();g.arc(x,y-z*.1,z*.5,0,7);g.fill();g.fillRect(x-z*.28,y+z*.2,z*.56,z*.3);g.fillStyle=INK;g.beginPath();g.arc(x-z*.2,y-z*.1,z*.14,0,7);g.arc(x+z*.2,y-z*.1,z*.14,0,7);g.fill()}
      else if(th.d==='faille'){var f2=.5+.5*Math.sin(tm*4+i);g.strokeStyle='rgba(190,90,255,'+(.4+f2*.6)+')';g.lineWidth=2.5;g.shadowColor='#b04fff';g.shadowBlur=8;g.beginPath();g.moveTo(x-z*1.1,y-z*.2);g.lineTo(x-z*.4,y+z*.2);g.lineTo(x+z*.1,y-z*.3);g.lineTo(x+z*.9,y+z*.15);g.stroke();g.shadowBlur=0}})}
  /* décor du terrain : herbe, route pavée, dalles, muret ; dessiné une fois par thème puis réutilisé */
  var GRD=[{g:'#3d7a36',g2:'#2c5e29',r:'#c9a86a',re:'#7d5d36',st:'#dcc08a',wl:'#9a9184',rf:'#b5472f',wa:'#efe0bf',tb:'#5a3a22',lt:'#ffd36a'},
    {g:'#5b6a2e',g2:'#424f22',r:'#b8915a',re:'#6e5030',st:'#c9a370',wl:'#8d8174',rf:'#a2432c',wa:'#e0c9a0',tb:'#4e321e',lt:'#ffb84a'},
    {g:'#35502c',g2:'#243b1f',r:'#857a4c',re:'#4d4528',st:'#958a5a',wl:'#6f7466',rf:'#5d6b3a',wa:'#b9b48e',tb:'#3a2c1a',lt:'#c8ff6a'},
    {g:'#4a4630',g2:'#34311f',r:'#76644a',re:'#43382a',st:'#86745a',wl:'#66625a',rf:'#4a3a2c',wa:'#a49a84',tb:'#2e2116',lt:'#ffb050'},
    {g:'#3b2d26',g2:'#2a1f1a',r:'#665044',re:'#3a2b24',st:'#76604f',wl:'#5f5550',rf:'#3c2c28',wa:'#8a7a70',tb:'#221712',lt:'#ff7a2a'},
    {g:'#1f2a33',g2:'#151d25',r:'#48485a',re:'#25252f',st:'#5a5a6c',wl:'#4a4e58',rf:'#2c3040',wa:'#6c7080',tb:'#16181f',lt:'#9fd0ff'},
    {g:'#3a1616',g2:'#280e0e',r:'#5a2924',re:'#331512',st:'#6c3530',wl:'#4f3a3a',rf:'#4a1418',wa:'#6a4a48',tb:'#1c0a0a',lt:'#ff3a2a'},
    {g:'#1c1326',g2:'#110b18',r:'#2e2136',re:'#170f1c',st:'#3c2c46',wl:'#3a3044',rf:'#2a1838',wa:'#4a3c58',tb:'#0e0812',lt:'#c06aff'}];
  function shade(h,f){var n=parseInt(h.slice(1),16),r=n>>16,gg=n>>8&255,b=n&255;function c(v){return Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)))}return 'rgb('+c(r)+','+c(gg)+','+c(b)+')'}
  var GCACHE={};
  function ground(ti){var cs=LY.cs,Q=LY.jeu?2:1,seul=!G.ally,key=ti+':'+cs+':'+(seul?1:0);if(GCACHE[key])return GCACHE[key];
    var th=THEME[ti],P=GRD[ti],W=cs*10+4,H=cs*11+4,cv=document.createElement('canvas');cv.width=W*Q;cv.height=H*Q;var g=cv.getContext('2d');g.scale(Q,Q);var sd=7+ti*31;
    function rn(){sd=(sd*9301+49297)%233280;return sd/233280}
    var X=function(wx){return 2+(wx+1)*cs},Y=function(wy){return 2+(wy+1)*cs};
    /* herbe / sol */
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,P.g);gr.addColorStop(.5,P.g2);gr.addColorStop(1,P.g);g.fillStyle=gr;rr(g,2,2,cs*10,cs*11,cs*.3);g.fill();
    g.save();rr(g,2,2,cs*10,cs*11,cs*.3);g.clip();var i,x,y;
    for(i=0;i<60;i++){g.fillStyle=rn()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.04)';g.beginPath();g.ellipse(rn()*W,rn()*H,cs*(.3+rn()*.6),cs*(.15+rn()*.3),rn()*3,0,7);g.fill()}
    for(i=0;i<420;i++){x=rn()*W;y=rn()*H;g.strokeStyle=rn()<.5?shade(P.g,.18):shade(P.g2,-.25);g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rn()-.5)*3,y-2-rn()*4);g.stroke()}
    /* routes : un anneau autour de chaque territoire, le couloir du milieu est commun */
    var rw=cs*.7;g.lineJoin='round';g.lineCap='round';
    function ring(){g.beginPath();if(!seul)g.rect(X(-.5),Y(-.5),cs*9,cs*5);g.rect(X(-.5),Y(4.5),cs*9,cs*5)}
    g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=rw+cs*.16;g.save();g.translate(0,cs*.05);ring();g.stroke();g.restore();
    g.strokeStyle=P.re;g.lineWidth=rw+cs*.1;ring();g.stroke();
    g.strokeStyle=P.r;g.lineWidth=rw;ring();g.stroke();
    /* pavés posés le long des routes */
    function pave(x1,y1,x2,y2){var L=Math.hypot(x2-x1,y2-y1),dx=(x2-x1)/L,dy=(y2-y1)/L,st=cs*.2,k,j;
      for(k=0;k<L;k+=st)for(j=-1;j<=1;j++){var off=j*cs*.21+((k/st|0)%2?cs*.1:0);if(Math.abs(off)>cs*.27)continue;
        var px=x1+dx*k-dy*off,py=y1+dy*k+dx*off,w=st*.82,h=cs*.17;g.fillStyle=rn()<.5?P.st:shade(P.r,rn()<.5?-.08:.04);
        g.save();g.translate(px,py);g.rotate(Math.atan2(dy,dx)+(rn()-.5)*.12);rr(g,-w/2,-h/2,w,h,2.5);g.fill();g.fillStyle='rgba(0,0,0,.14)';g.fillRect(-w/2+1,h/2-2,w-2,1.5);g.restore()}}
    [[-.5,-.5,8.5,-.5],[8.5,-.5,8.5,9.5],[8.5,9.5,-.5,9.5],[-.5,9.5,-.5,-.5],[-.5,4.5,8.5,4.5]].forEach(function(l){if(seul){if(l[1]===-.5&&l[3]===-.5)return;l=l.map(function(v,i){return i%2&&v===-.5?4.5:v})}pave(X(l[0]),Y(l[1]),X(l[2]),Y(l[3]))});
    /* ornières et usure au milieu des routes */
    g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=cs*.08;g.lineCap='butt';ring();g.stroke();
    /* touffes d'herbe et cailloux sur les bas-côtés */
    for(i=0;i<70;i++){x=2+rn()*cs*10;y=2+rn()*cs*11;var ix=(x-2)/cs-1,iy=(y-2)/cs-1;
      if(ix>-.15&&ix<8.15&&(iy>-.15&&iy<4.15||iy>4.85&&iy<9.15))continue;if([-.5,4.5,9.5].some(function(l){return Math.abs(iy-l)<.4})||[-.5,8.5].some(function(l){return Math.abs(ix-l)<.4}))continue;
      if(rn()<.6){g.strokeStyle=shade(P.g,.3);g.lineWidth=1.4;g.beginPath();for(var t=-1;t<=1;t++){g.moveTo(x+t*2,y);g.lineTo(x+t*3.5,y-cs*.12)}g.stroke()}
      else{g.fillStyle=shade(P.wl,.15);g.beginPath();g.ellipse(x,y,cs*.06,cs*.045,0,0,7);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-cs*.05,y+cs*.03,cs*.1,1.5)}}
    g.restore();
    /* territoires : dalles biseautées, muret de pierre et bornes aux angles */
    if(seul)quartier(g,X,Y,cs,P,rn);
    (seul?[[5,th.me,'#3fe09a']]:[[5,th.me,'#3fe09a'],[0,th.al,'#7fb0ff']]).forEach(function(o){var x0=X(0),y0=Y(o[0]);
      g.fillStyle='rgba(0,0,0,.35)';rr(g,x0-cs*.1,y0-cs*.1+3,cs*8.2,cs*4.2,cs*.12);g.fill();
      g.fillStyle=P.wl;rr(g,x0-cs*.1,y0-cs*.1,cs*8.2,cs*4.2,cs*.12);g.fill();
      for(i=0;i<40;i++){var tx=x0-cs*.1+(i%20)*cs*.41,ty=i<20?y0-cs*.1:y0+cs*4;g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.beginPath();g.moveTo(tx,ty);g.lineTo(tx,ty+cs*.1);g.stroke()}
      g.fillStyle=o[1];g.fillRect(x0,y0,cs*8,cs*4);
      for(i=0;i<32;i++){var cx=x0+(i%8)*cs,cy=y0+(i/8|0)*cs;
        g.fillStyle=shade(o[1],(i+(i/8|0))%2?.07:-.05);g.fillRect(cx,cy,cs+.5,cs+.5);
        if(ti>=2&&rn()<.06+ti*.025){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.beginPath();var sx=cx+cs*(.2+rn()*.6),sy=cy+cs*(.2+rn()*.3);g.moveTo(sx,sy);g.lineTo(sx+cs*(rn()-.5)*.3,sy+cs*.25);g.lineTo(sx+cs*(rn()-.5)*.4,sy+cs*.5);g.stroke()}
        if(ti===2&&rn()<.2||ti===0&&rn()<.06){g.fillStyle='rgba(90,160,60,.35)';g.beginPath();g.arc(cx+cs*rn(),cy+cs*(rn()<.5?.1:.9),cs*.12,0,7);g.fill()}
        if(ti>=6&&rn()<.15){g.fillStyle=ti===6?'rgba(120,0,0,.4)':'rgba(120,40,180,.3)';g.beginPath();g.ellipse(cx+cs*.5,cy+cs*.5,cs*.25,cs*.15,rn()*3,0,7);g.fill()}}
      [[0,0],[8,0],[0,4],[8,4]].forEach(function(c){var px=x0+c[0]*cs,py=y0+c[1]*cs,z=cs*.16;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(px-z+2,py-z+3,z*2,z*2);
        g.fillStyle=shade(P.wl,.2);g.fillRect(px-z,py-z,z*2,z*2);g.fillStyle=o[2];g.fillRect(px-z*.5,py-z*.5,z,z);g.strokeStyle=INK;g.lineWidth=1.5;g.strokeRect(px-z,py-z,z*2,z*2)})});
    /* marquage du couloir commun */
    if(!seul){g.strokeStyle='rgba(255,230,150,.28)';g.lineWidth=2;g.setLineDash([cs*.3,cs*.25]);g.beginPath();g.moveTo(X(.2),Y(4.5));g.lineTo(X(7.8),Y(4.5));g.stroke();g.setLineDash([])}
    g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=3;rr(g,2,2,cs*10,cs*11,cs*.3);g.stroke();
    GCACHE[key]=cv;return cv}
  /* sans allié : à la place du territoire du haut, les toits de Montreuil vus du ciel */
  function quartier(g,X,Y,cs,P,rn){g.fillStyle=P.re;g.fillRect(X(-1),Y(-1),cs*10,cs*4.95);
    for(var r=0;r<4;r++)for(var x=-.9;x<8.7;){var w=1+rn()*1.1,h=.86,y=-.85+r*1.2;if(x+w>8.95)w=8.95-x;if(w<.6)break;var px=X(x),py=Y(y),pw=w*cs-4,ph=h*cs,k=rn();
      if(k<.2){g.fillStyle=shade(P.g,-.05);rr(g,px,py,pw,ph,6);g.fill();for(var i=0;i<4;i++){var tx=px+pw*(.18+rn()*.64),ty=py+ph*(.25+rn()*.5);circ(g,tx,ty+2,cs*.17,'rgba(0,0,0,.25)');circ(g,tx,ty,cs*.17,shade(P.g,.18));circ(g,tx-cs*.05,ty-cs*.05,cs*.07,shade(P.g,.35))}}
      else{var c=k<.45?P.rf:k<.7?shade(P.rf,-.22):k<.85?shade(P.wl,-.08):shade(P.wa,-.2);g.fillStyle='rgba(0,0,0,.3)';rr(g,px+2,py+4,pw,ph,4);g.fill();g.fillStyle=c;rr(g,px,py,pw,ph,4);g.fill();
        g.fillStyle='rgba(255,255,255,.12)';g.fillRect(px+2,py+2,pw-4,ph/2-2);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;rr(g,px,py,pw,ph,4);g.stroke();g.beginPath();g.moveTo(px+2,py+ph/2);g.lineTo(px+pw-2,py+ph/2);g.stroke();
        g.fillStyle=shade(P.wl,.2);g.fillRect(px+pw*.7,py+ph*.18,cs*.13,cs*.13);if(rn()<.6){g.fillStyle=P.lt;g.fillRect(px+pw*.25,py+ph*.64,cs*.14,cs*.12)}}
      x+=w}}
  /* la maison d'où sortent les slimes : plus elle est sinistre, plus la vague est avancée */
  function camp(g,side,cs,label,col){pos(SPAWN,TMP);wp(side,TMP.x,TMP.y,TMP);var x=PX(TMP.x),y=PY(TMP.y)+(side?-cs*.06:cs*.06),tm=G.time,ti=palier(),P=GRD[ti],
      w=cs*.95,wh=cs*.42,by=y+cs*.32,wy=by-cs*.1-wh,i;
    var hal=g.createRadialGradient(x,by-cs*.3,0,x,by-cs*.3,cs*.9);hal.addColorStop(0,P.lt+'40');hal.addColorStop(1,P.lt+'00');g.fillStyle=hal;g.beginPath();g.arc(x,by-cs*.3,cs*.9,0,7);g.fill();
    g.save();g.translate(x,by);g.scale(1.18,1.18);g.translate(-x,-by);
    g.lineWidth=2;g.strokeStyle=INK;
    g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x,by+cs*.02,w*.62,cs*.1,0,0,7);g.fill();
    /* cheminée et fumée */
    var chx=x+w*.24,chy=wy-cs*.32;g.fillStyle=shade(P.wl,-.1);g.fillRect(chx-cs*.07,chy,cs*.14,cs*.3);g.strokeRect(chx-cs*.07,chy,cs*.14,cs*.3);g.fillStyle=shade(P.wl,-.3);g.fillRect(chx-cs*.09,chy-cs*.04,cs*.18,cs*.06);
    for(i=0;i<4;i++){var k=((tm*.45+i/4)%1),sr=cs*(.06+k*.12);g.fillStyle=ti>=6?'rgba(60,20,20,'+(.5*(1-k))+')':'rgba(220,215,210,'+(.45*(1-k))+')';g.beginPath();g.arc(chx+Math.sin(tm+i*2)*cs*.06+k*cs*.15,chy-cs*.05-k*cs*.55,sr,0,7);g.fill()}
    /* soubassement en pierre */
    g.fillStyle=P.wl;g.fillRect(x-w/2-cs*.03,by-cs*.1,w+cs*.06,cs*.1);g.strokeRect(x-w/2-cs*.03,by-cs*.1,w+cs*.06,cs*.1);
    g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;for(i=1;i<6;i++){g.beginPath();g.moveTo(x-w/2+i*w/6,by-cs*.1);g.lineTo(x-w/2+i*w/6,by);g.stroke()}
    /* murs à colombages */
    g.fillStyle=P.wa;g.fillRect(x-w/2,wy,w,wh);g.strokeStyle=P.tb;g.lineWidth=Math.max(2,cs*.045);
    g.beginPath();g.moveTo(x-w/2,wy+wh*.45);g.lineTo(x+w/2,wy+wh*.45);g.moveTo(x-w*.22,wy);g.lineTo(x-w*.22,wy+wh);g.moveTo(x+w*.22,wy);g.lineTo(x+w*.22,wy+wh);
    g.moveTo(x-w/2,wy+wh);g.lineTo(x-w*.22,wy+wh*.45);g.moveTo(x+w/2,wy+wh);g.lineTo(x+w*.22,wy+wh*.45);g.stroke();
    if(ti>=3){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1.2;g.beginPath();g.moveTo(x-w*.4,wy+wh*.1);g.lineTo(x-w*.33,wy+wh*.3);g.lineTo(x-w*.38,wy+wh*.42);g.moveTo(x+w*.42,wy+wh*.6);g.lineTo(x+w*.35,wy+wh*.8);g.stroke()}
    g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(x-w/2,wy,w,wh);
    /* fenêtres éclairées qui vacillent */
    var fl=.75+.25*Math.sin(tm*7.3+side)*Math.sin(tm*3.1);
    [-.36,.36].forEach(function(f){var fx=x+f*w-cs*.08,fy=wy+wh*.08,fw=cs*.16,fh=cs*.15;g.shadowColor=P.lt;g.shadowBlur=10*fl;g.globalAlpha=.6+.4*fl;g.fillStyle=P.lt;g.fillRect(fx,fy,fw,fh);g.shadowBlur=0;g.globalAlpha=1;
      g.strokeStyle=P.tb;g.lineWidth=2;g.strokeRect(fx,fy,fw,fh);g.beginPath();g.moveTo(fx+fw/2,fy);g.lineTo(fx+fw/2,fy+fh);g.moveTo(fx,fy+fh/2);g.lineTo(fx+fw,fy+fh/2);g.stroke();
      if(ti>=5){g.strokeStyle='#3a2a1a';g.lineWidth=3;g.beginPath();g.moveTo(fx-2,fy+2);g.lineTo(fx+fw+2,fy+fh-3);g.stroke()}});
    /* porte voûtée : les slimes en sortent, on voit leurs yeux briller */
    var dw=cs*.24,dh=wh*.72,dx=x-dw/2,dy=wy+wh-dh;g.fillStyle=shade(P.tb,-.2);g.beginPath();g.moveTo(dx,wy+wh);g.lineTo(dx,dy+dw/2);g.arc(x,dy+dw/2,dw/2,Math.PI,0);g.lineTo(dx+dw,wy+wh);g.closePath();g.fill();g.stroke();
    g.fillStyle='#0a0806';g.beginPath();g.moveTo(dx+3,wy+wh);g.lineTo(dx+3,dy+dw/2);g.arc(x,dy+dw/2,dw/2-3,Math.PI,0);g.lineTo(dx+dw-3,wy+wh);g.closePath();g.fill();
    var bl=Math.sin(tm*1.7+side*2)>.93;if(!bl){g.fillStyle=ti>=6?'#ff3a2a':ti>=4?'#ffb02a':'#8cff5a';g.shadowColor=g.fillStyle;g.shadowBlur=6;g.beginPath();g.arc(x-dw*.17,dy+dh*.55,cs*.025,0,7);g.arc(x+dw*.17,dy+dh*.55,cs*.025,0,7);g.fill();g.shadowBlur=0}
    /* toit en tuiles */
    var ry=wy+cs*.02,rt=wy-cs*.36,ro=w/2+cs*.1;g.fillStyle=P.rf;g.beginPath();g.moveTo(x-ro,ry);g.lineTo(x-w*.28,rt);g.lineTo(x+w*.28,rt);g.lineTo(x+ro,ry);g.closePath();g.fill();
    g.save();g.clip();g.strokeStyle=shade(P.rf,-.3);g.lineWidth=1.2;for(var r=1;r<4;r++){var ly=rt+(ry-rt)*r/4;g.beginPath();for(var q=-6;q<=6;q++){g.moveTo(x+q*cs*.1-cs*.05+(r%2)*cs*.05,ly);g.arc(x+q*cs*.1+(r%2)*cs*.05,ly,cs*.05,Math.PI,0,true)}g.stroke()}
    g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x-ro,rt,ro*2,cs*.05);g.restore();
    g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(x-ro,ry);g.lineTo(x-w*.28,rt);g.lineTo(x+w*.28,rt);g.lineTo(x+ro,ry);g.closePath();g.stroke();
    if(ti>=4){g.fillStyle='#0a0806';g.beginPath();g.moveTo(x-w*.1,rt+cs*.04);g.lineTo(x+w*.02,rt+cs*.14);g.lineTo(x-w*.06,rt+cs*.2);g.closePath();g.fill()}
    /* lanterne + nom du camp */
    var lx=x+w/2+cs*.12,lyy=by-cs*.42;g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(lx,by);g.lineTo(lx,lyy);g.stroke();g.fillStyle=P.lt;g.globalAlpha=.7+.3*fl;g.shadowColor=P.lt;g.shadowBlur=8;g.beginPath();g.arc(lx,lyy,cs*.05,0,7);g.fill();g.shadowBlur=0;g.globalAlpha=1;
    g.restore();
    var fs=Math.max(10,cs*.24);g.font='800 '+fs+'px Inter, system-ui, sans-serif';var tw=g.measureText(label).width,px=x+w*.6+cs*.38,py=y-cs*.05;
    g.fillStyle='rgba(20,18,16,.78)';rr(g,px,py-cs*.17,tw+14,cs*.34,cs*.17);g.fill();g.strokeStyle=col;g.lineWidth=1.5;g.stroke();txt(g,label,px+7,py,fs,col,'left','800')}
  function drawBoard(g){var cs=LY.cs,tm=G.time,T=G.T[0],me={g:T.g,e:T.e,sel:T.sel},al=G.ally==='bot'?{g:G.T[1].g,e:G.T[1].e}:(P||{g:[],e:[]}),
      tierMe=palier(),tierAl=palier(G.ally==='bot'||!P?G.w:P.w),th=THEME[tierMe];
    /* chemins : anneau autour de chaque territoire, celui du milieu est partagé */
    g.drawImage(ground(tierMe),PX(-1)-2,PY(-1)-2,cs*10+4,cs*11+4);
    decor(g,cs,th,tm);
    /* liseré lumineux des territoires */
    (G.ally?[[5,'#3fe09a'],[0,'#7fb0ff']]:[[5,'#3fe09a']]).forEach(function(o){g.globalAlpha=.55+.2*Math.sin(tm*2+o[0]);g.strokeStyle=o[1];g.lineWidth=2;g.strokeRect(PX(0)+1,PY(o[0])+1,cs*8-2,cs*4-2);g.globalAlpha=1});
    camp(g,0,cs,T.name==='Toi'?'TON CAMP':T.name,'#3fe09a');if(G.ally)camp(g,1,cs,G.T[1].name,'#7fb0ff');
    /* unités */
    if(th.tint){g.fillStyle=th.tint;rr(g,PX(-1),PY(-1),cs*10,cs*11,cs*.3);g.fill()}
    units(al).forEach(function(c){var r=c.a/8|0;tile(g,PX(c.a%8),PY(4-r-c.h),cs,c,false,tm+1.3)});
    units(me).forEach(function(c){tile(g,PX(c.a%8),PY(5+(c.a/8|0)),cs,c,c.a===me.sel,tm,DRAG&&DRAG.moved&&DRAG.o===c?.3:null)});
    var sc=me.sel>=0?me.g[me.sel]:null;if(sc){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.arc(PX(sc.a%8+sc.w/2),PY(5+(sc.a/8|0)+sc.h/2),U[sc.u].rng*cs,0,7);g.stroke();g.setLineDash([])}
    /* tirs */
    if(ANIM)G.fx.forEach(function(f){g.globalAlpha=Math.min(1,f.t*6);
      if(f.k==='txt'){txt(g,f.s,PX(f.x),PY(f.y)-(1-f.t)*cs*.6,Math.max(11,cs*.3),f.c,'center','900')}
      else if(f.k==='shot'){var k=1-f.t/.16,x=PX(f.x1)+(PX(f.x2)-PX(f.x1))*k,y=PY(f.y1)+(PY(f.y2)-PY(f.y1))*k;
        if(f.s==='arc'||f.s==='vis'){var a=Math.atan2(PY(f.y2)-PY(f.y1),PX(f.x2)-PX(f.x1));g.strokeStyle=f.c;g.lineWidth=2.5;g.beginPath();g.moveTo(x-Math.cos(a)*cs*.25,y-Math.sin(a)*cs*.25);g.lineTo(x,y);g.stroke()}
        else{g.fillStyle=ORB[f.s]||f.c;g.beginPath();g.arc(x,y,cs*.09,0,7);g.fill();g.strokeStyle=f.c;g.lineWidth=1.5;g.stroke()}}
      else if(f.k==='zap'){g.strokeStyle=f.c;g.lineWidth=2.5;g.beginPath();g.moveTo(PX(f.x1),PY(f.y1));var mx=(PX(f.x1)+PX(f.x2))/2+(Math.random()-.5)*8,my=(PY(f.y1)+PY(f.y2))/2+(Math.random()-.5)*8;g.lineTo(mx,my);g.lineTo(PX(f.x2),PY(f.y2));g.stroke()}
      else{g.strokeStyle=f.c;g.lineWidth=f.k==='die'?2:3;g.beginPath();g.arc(PX(f.x),PY(f.y),Math.max(1,(f.k==='die'?(f.r||.3)*(1.6-f.t*2):f.r*(1.2-f.t*2)))*cs,0,7);g.stroke()}});g.globalAlpha=1;
    /* slimes */
    al.e.forEach(function(e){if(e.hp>0)slime(g,e,cs,tm,tierAl)});me.e.forEach(function(e){slime(g,e,cs,tm,tierMe)});
    if(th.fog){g.save();g.beginPath();rr(g,PX(-1),PY(-1),cs*10,cs*11,cs*.3);g.clip();for(var k=0;k<5;k++){var fx=PX(-1)+((tm*cs*.25+k*cs*2.3)%(cs*12))-cs,fy=PY(-1)+cs*(1+k*2.1);g.fillStyle='rgba(200,200,230,.06)';g.beginPath();g.ellipse(fx,fy,cs*2.2,cs*.6,0,0,7);g.fill()}g.restore()}
    if(G.w>=WMAX&&G.th==null){var pu=.12+.1*Math.sin(tm*3);var vg=g.createRadialGradient(PX(4),PY(4.5),cs*2,PX(4),PY(4.5),cs*7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(180,0,0,'+pu+')');g.fillStyle=vg;rr(g,PX(-1),PY(-1),cs*10,cs*11,cs*.3);g.fill()}
    else if(tierMe>=3){var vg2=g.createRadialGradient(PX(4),PY(4.5),cs*3,PX(4),PY(4.5),cs*7.5);vg2.addColorStop(0,'rgba(0,0,0,0)');vg2.addColorStop(1,'rgba(0,0,0,'+Math.min(.45,tierMe*.06)+')');g.fillStyle=vg2;rr(g,PX(-1),PY(-1),cs*10,cs*11,cs*.3);g.fill()}
    /* glisser-déposer : aperçu de la place visée, et l'unité sous le doigt */
    if(DRAG&&DRAG.moved){var A=DRAG.o,b=cellAt(DRAG.x,DRAG.y);if(b>=0){var nb=dropAt(A,b),B=T.g[b],ok=B&&B!==A&&B.u===A.u&&B.n+A.n<=3||fits(T,nb,A.w,A.h,[A])||!!B;
        g.fillStyle=ok?'rgba(63,224,154,.28)':'rgba(226,54,27,.28)';g.fillRect(PX(nb%8),PY(5+(nb/8|0)),cs*A.w,cs*A.h);g.strokeStyle=ok?'#3fe09a':'#e2361b';g.lineWidth=2;g.strokeRect(PX(nb%8),PY(5+(nb/8|0)),cs*A.w,cs*A.h)}
      tile(g,DRAG.x-cs*A.w/2,DRAG.y-cs*A.h/2,cs,A,true,tm,.85)}}
  /* ---------- l'écran de partie : bandeau noir, terrain à gauche, panneau clair à droite (dessous au téléphone vertical) ---------- */
  var BL='#fbf8f1',LI='#d8cebb',GR='#5a5348',RG='#e2361b',JA='#f3c623';
  function hov(r){return G.mx>=0&&inR(r,G.mx,G.my)&&!G.over}
  function etoile(g,x,y,q,c){g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,v=i%2?q*.48:q;g.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v)}g.closePath();g.fillStyle=c;g.fill()}
  /* tous les boutons de l'écran, dans l'ordre : le dessin et le clic lisent la même liste */
  function boutons(){var T=G.T[0],L=[],c=T.sel>=0?T.g[T.sel]:null,ch=G.kind==='choix',r=LY.res,f=LY.fic,v=LY.v;
    L.push({k:'x2',r:[r[0]+r[2]-(ch?52:112),r[1],52,r[3]],o:1});if(!ch)L.push({k:'anim',r:[r[0]+r[2]-52,r[1],52,r[3]],o:1});else L.push({k:'anim',r:[r[0]+r[2]-112,r[1],52,r[3]],o:1});
    if(!ch)L.push({k:'sum',r:LY.inv,o:T.gold>=T.cost&&room(T)});
    if(c){var n=G.ally&&!versus()&&!ch?3:2,x=f[0]+(v?92:132),w=(f[0]+f[2]-10-x-(n-1)*8)/n,y=f[1]+f[3]-(v?50:54),h=v?42:44,u=U[c.u];
      L.push({k:'fus',r:[x,y,w,h],o:c.n===3&&u.r<3,t:'Fusion',c:'#8a4bd8'});L.push({k:'sel',r:[x+w+8,y,w,h],o:1,t:ch?'Retirer':'Vendre',s:ch?'':'+'+SELL[u.r],c:'#3a342c'});if(n===3)L.push({k:'don',r:[x+2*(w+8),y,w,h],o:1,t:'Donner',c:'#1f9d5a'})}
    else if(G.ally&&!versus()&&!ch)L.push({k:'don',r:v?[f[0]+f[2]-150,f[1]+f[3]-50,140,42]:[f[0]+f[2]-170,f[1]+f[3]-54,160,44],o:T.gold>=50,t:'Donner 50 or',c:'#1f9d5a'});
    if(!ch){var nc=RK.filter(function(m){return canCraft(T,m)}).length,am=T.luck<10&&T.gold>=LCOST[T.luck-1]||T.gems>=upCost(T,2)&&units(T).some(function(q){return U[q.u].r===4});
      L.push({k:'p0',r:LY.bas[0],o:T.gems>=PARI[0][1],t:'Pari épique',s:'30 % de chances',g:PARI[0][1],c:'#7a35b5',i:'roue'});L.push({k:'p1',r:LY.bas[1],o:T.gems>=PARI[1][1],t:'Pari légendaire',s:'10 % de chances',g:PARI[1][1],c:'#c98a00',i:'roue'});
      L.push({k:'rec',r:LY.bas[2],o:1,t:'Recettes',s:nc?nc+' mythique'+(nc>1?'s':'')+' à créer':'Créer un mythique',c:RG,i:'rec',b:nc});L.push({k:'upg',r:LY.bas[3],o:1,t:'Améliorer',s:'Chance et dégâts',c:'#2b6fb8',i:'up',b:am?'!':0})}
    return L}
  function icone(g,i,x,y,z,c){g.save();g.translate(x,y);g.fillStyle=c;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';
    if(i==='roue'){for(var k=0;k<6;k++){g.globalAlpha=k%2?.45:1;g.beginPath();g.moveTo(0,0);g.arc(0,0,z*.42,k*1.0472+G.time*.6,(k+1)*1.0472+G.time*.6);g.fill()}g.globalAlpha=1;circ(g,0,0,z*.11,'#141210');g.beginPath();g.moveTo(-z*.1,-z*.52);g.lineTo(z*.1,-z*.52);g.lineTo(0,-z*.32);g.fill()}
    if(i==='rec'){g.beginPath();g.moveTo(-z*.13,-z*.42);g.lineTo(z*.13,-z*.42);g.lineTo(z*.13,-z*.14);g.lineTo(z*.38,z*.3);g.quadraticCurveTo(z*.42,z*.44,z*.28,z*.44);g.lineTo(-z*.28,z*.44);g.quadraticCurveTo(-z*.42,z*.44,-z*.38,z*.3);g.lineTo(-z*.13,-z*.14);g.closePath();g.fill();g.fillStyle='rgba(20,18,16,.35)';g.fillRect(-z*.18,-z*.44,z*.36,z*.08);circ(g,-z*.08,z*.25,z*.07,'rgba(20,18,16,.45)');circ(g,z*.12,z*.15+Math.sin(G.time*3)*z*.04,z*.05,'rgba(20,18,16,.45)')}
    if(i==='up'){var d=Math.sin(G.time*3)*z*.03;[0,1].forEach(function(k){g.globalAlpha=k?.5:1;g.beginPath();g.moveTo(0,-z*.4+k*z*.36+d);g.lineTo(z*.36,z*.02+k*z*.36+d);g.lineTo(z*.15,z*.02+k*z*.36+d);g.lineTo(0,-z*.14+k*z*.36+d);g.lineTo(-z*.15,z*.02+k*z*.36+d);g.lineTo(-z*.36,z*.02+k*z*.36+d);g.closePath();g.fill()});g.globalAlpha=1}
    if(i==='tir'){g.lineWidth=z*.1;g.beginPath();g.moveTo(-z*.36,z*.3);g.lineTo(z*.12,-z*.18);g.stroke();etoile(g,z*.18,-z*.22,z*.26,c)}
    g.restore()}
  function bouton(g,b){var r=b.r,on=b.o,h=on&&hov(r),p=G.bp&&G.bp.k===b.k&&G.pt-G.bp.t<.12?2:0,y=r[1]+p,T=G.T[0];
    if(b.k==='x2'){var a=G.x2;box(g,r[0],y,r[2],r[3],8,a?JA:h?'#fff':BL);cadre(g,r[0],y,r[2],r[3],8,a?JA:h?INK:LI,1.5);big(g,a?'×2':'×1',r[0]+r[2]/2,y+r[3]/2,21,INK);return}
    if(b.k==='anim'){box(g,r[0],y,r[2],r[3],8,h?'#fff':BL);cadre(g,r[0],y,r[2],r[3],8,h?INK:LI,1.5);icone(g,'tir',r[0]+r[2]/2,y+r[3]/2,24,ANIM?INK:'#b3a896');if(!ANIM){g.strokeStyle=RG;g.lineWidth=3;g.beginPath();g.moveTo(r[0]+15,y+9);g.lineTo(r[0]+r[2]-15,y+r[3]-9);g.stroke()}return}
    if(b.k==='sum'){var pl=room(T),L=LUCK[T.luck-1],CO=['#a3a8ad','#3a8cff','#a04ee0',JA],x=r[0],w=r[2],hb=LY.v?7:9;
      box(g,x,r[1]+4,w,r[3]-4,10,on?'#8f1f10':'#b9ad99');box(g,x,y,w,r[3]-4,10,on?h?'#f0482c':RG:'#cfc4b1');
      var cy=y+(r[3]-4-hb)/2;box(g,x+12,cy-22,44,44,8,on?'rgba(20,18,16,.25)':'rgba(20,18,16,.12)');var gh=G.T[0].last,ap=Math.floor(G.time*1.6);person(g,x+34,cy+3,40,BYR[ap%4?0:ap%3+1][ap%5],G.time,0,1);
      big(g,pl?'Invoquer'.toUpperCase():'PLUS DE PLACE',x+70,cy,LY.v?31:36,on?'#fff':'#6a6052',w-210,'left');
      var tw=94;box(g,x+w-tw-12,cy-19,tw,38,8,on?'#141210':'#a99d88');coin(g,x+w-tw+8,cy,10);big(g,T.cost,x+w-28-(T.cost>99?6:10),cy,25,on?JA:'#fff',56);
      /* les chances de chaque rareté, en une barre */
      g.save();rr(g,x,y,w,r[3]-4,10);g.clip();var bx=x;L.forEach(function(q,k){var lw=w*q/100;g.fillStyle=CO[k];g.fillRect(bx,y+r[3]-4-hb,lw+1,hb);bx+=lw});g.restore();return}
    if(b.i){var iw=r[3]-16;g.globalAlpha=on?1:.55;box(g,r[0],y,r[2],r[3],10,h?'#fff':BL);cadre(g,r[0],y,r[2],r[3],10,h||b.b?INK:LI,b.b?2.5:1.5);box(g,r[0]+8,y+8,iw,iw,7,b.c);icone(g,b.i,r[0]+8+iw/2,y+8+iw/2,iw*.72,'#fff');
      var tx=r[0]+iw+20,mw=r[2]-iw-28-(b.g?44:0);big(g,b.t.toUpperCase(),tx,y+r[3]*.36,LY.v?18:21,INK,mw,'left');lab(g,b.s,tx,y+r[3]*.7,LY.v?12.5:14,b.b?RG:GR,'left',mw);
      if(b.g){var gx=r[0]+r[2]-26;gem(g,gx-10,y+r[3]/2,9);big(g,b.g,gx+8,y+r[3]/2,20,INK)}
      if(b.b){var bz=1+.08*Math.sin(G.time*6);circ(g,r[0]+r[2]-6,y+6,12*bz,RG);big(g,b.b,r[0]+r[2]-6,y+5.500,15,'#fff')}g.globalAlpha=1;return}
    g.globalAlpha=on?1:.45;box(g,r[0],r[1]+3,r[2],r[3]-3,8,'rgba(0,0,0,.5)');box(g,r[0],y,r[2],r[3]-3,8,b.c);if(h){box(g,r[0],y,r[2],r[3]-3,8,'rgba(255,255,255,.14)')}
    if(b.k==='fus'&&on){cadre(g,r[0],y,r[2],r[3]-3,8,'rgba(255,255,255,'+(.5+.5*Math.sin(G.time*6))+')',2.5)}
    var cx=r[0]+r[2]/2,s=b.s;lab(g,b.t+(s?'  '+s:''),s?cx-9:cx,y+(r[3]-3)/2+1,16,'#fff','center',r[2]-(s?34:12));if(s){g.font='700 16px "Inter Tight", system-ui, sans-serif';var tw2=Math.min(r[2]-34,g.measureText(b.t+'  '+s).width);coin(g,cx-9+tw2/2+13,y+(r[3]-3)/2,7)}g.globalAlpha=1}
  function cadre(g,x,y,w,h,q,c,l){rr(g,x+.5,y+.5,w-1,h-1,q);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
  function bandeau(g){var W=LY.W,h=LY.bh,v=LY.v,m=h/2,n=G.count||0;g.fillStyle=INK;g.fillRect(0,0,W,h);
    var b=G.kind==='boss',fin=G.nv&&G.kind!=='assaut'&&G.kind!=='choix'&&!versus()&&!b;
    big(g,(b?'BOSS ':'VAGUE ')+Math.max(1,G.w)+(fin?' / '+G.nv:''),14,m,v?21:25,G.boss?'#ff6a4a':'#fff',v?118:140,'left');
    var sec=Math.max(0,Math.ceil(G.t)),st=G.choix?'':Math.floor(sec/60)+':'+('0'+sec%60).slice(-2);big(g,st,W-14,m,v?23:27,G.boss&&sec<10?'#ff6a4a':'#fff',70,'right');
    if(versus()){var mw=v?138:255,cx=W/2+(v?18:8);jauge(g,cx-mw-6,mw,n,RG,G.T[0].name);jauge(g,cx+6,mw,G.count2||0,'#6b7488',G.T[1].name,1);return}
    var bw=v?270:420,x=(W-bw)/2+(v?26:0);jauge(g,x,bw,n,null,'');
    if(G.L&&!G.L.boss)[[G.L.e2,2],[G.L.e3,3]].forEach(function(q){var px=x+bw*q[0]/G.lim,ok=G.pic<=q[0];g.fillStyle=ok?'#fff':'rgba(255,255,255,.25)';g.fillRect(px-1,m-14,2,28);etoile(g,px,m-14,7,ok?JA:'#6d6455')});
    if(G.L&&G.L.boss&&G.boss)[[G.L.e2],[G.L.e3]].forEach(function(q,i){etoile(g,W-(v?96:104)-i*20,m,8,G.t0-G.t<=q[0]?JA:'#4a443c')})}
  function jauge(g,x,w,n,c,nom,inv){var h=LY.bh-20,y=10,f=cl(n/G.lim);G['j'+(inv?1:0)]=(G['j'+(inv?1:0)]||0)+(f-(G['j'+(inv?1:0)]||0))*.2;f=G['j'+(inv?1:0)];
    box(g,x,y,w,h,7,'#3a342c');g.save();rr(g,x,y,w,h,7);g.clip();g.fillStyle=c||(f>.8?RG:f>.55?'#e08a12':'#1f9d5a');g.fillRect(x,y,w*f,h);if(f>.8){g.fillStyle='rgba(255,255,255,'+(.15+.15*Math.sin(G.time*9))+')';g.fillRect(x,y,w*f,h)}g.restore();
    if(nom)lab(g,nom+' · '+n+' / '+G.lim,x+w/2,y+h/2+1,LY.v?13:16,'#fff','center',w-12);else{slimeA(g,x+20,y+h/2+4,{x:0,y:0,s:0,ph:0,k:0,hp:1,max:1},40,0,palier());lab(g,n+' / '+G.lim,x+36,y+h/2+1,16,'#fff','left')}}
  function effets(u){var l=['portée '+String(u.rng).replace('.',',')];if(u.spl)l.push('zone');if(u.ch)l.push('rebonds');if(u.slow)l.push('ralentit');if(u.stun)l.push('étourdit');return l}
  function puces(g,l,x,y,mx){g.font='700 13px "Inter Tight", system-ui, sans-serif';l.forEach(function(s){var w=g.measureText(s).width+16;if(x+w>mx)return;box(g,x,y,w,23,6,'#322d26');lab(g,s,x+w/2,y+12,13,'#e6decf');g.font='700 13px "Inter Tight", system-ui, sans-serif';x+=w+6})}
  function lignes(g,s,x,y,z,c,mw,lh,max){g.font='500 '+z+'px "Inter Tight", system-ui, sans-serif';g.fillStyle=c;g.textAlign='left';g.textBaseline='middle';if(window.PP_LANGUE&&PP_LANGUE.lang!=='fr')s=PP_LANGUE.t(s);var m=s.split(' '),l='',n=0;for(var i=0;i<m.length;i++){var e=l?l+' '+m[i]:m[i];if(g.measureText(e).width>mw&&l){g.fillText(l,x,y+n*lh);n++;if(n>=max)return;l=m[i]}else l=e}g.fillText(l,x,y+n*lh)}
  /* la fiche : l'unité choisie, ou la règle en images */
  function fiche(g){var f=LY.fic,v=LY.v,T=G.T[0],c=T.sel>=0?T.g[T.sel]:null,x=f[0],y=f[1];box(g,x,y,f[2],f[3],10,INK);
    if(c){var u=U[c.u],z=v?72:112,dps=Math.round(u.dmg*mult(T,c.u)/u.cd*c.n),tx=x+(v?92:132),mw=f[0]+f[2]-12-tx;box(g,x+10,y+10,z,v?f[3]-20:z,8,FT[u.r]);person(g,x+10+z/2,y+10+(v?(f[3]-20)/2:z/2)+z*.03,z*.86,c.u,G.time,ANIM?c.at||0:0,1);
      big(g,u.n.toUpperCase()+(c.n>1?'  ×'+c.n:''),tx,y+(v?21:27),v?22:29,['#e6e9ec','#7db4ff','#c98bff',JA,'#ff7a5c'][u.r],mw-(v?120:130),'left');
      lab(g,dps+' dégâts/s',x+f[2]-14,y+(v?21:27),v?14:17,'#fff','right',v?112:122);
      if(v){lab(g,RAR[u.r].n+' · '+effets(u).join(' · '),tx,y+45,13,'#cfc7b8','left',mw)}
      else{puces(g,[RAR[u.r].n].concat(effets(u)),tx,y+48,x+f[2]-8);lignes(g,u.p||(c.n===3?'Prête à fusionner en plus rare.':'Il en faut 3 pareilles pour la fusionner.'),tx,y+90,14.500,u.p?JA:'#a79c88',mw,19,2);
        if(!v)lab(g,c.n+' / 3',x+10+z/2,y+f[3]-24,16,'#a79c88')}
      return}
    /* trois pareilles donnent plus rare */
    var s=v?54:70,yy=y+(v?16:22),xx=x+(v?14:20),k=G.time*.5%4|0,a=BYR[0][k],b=BYR[1][k];for(var i=0;i<3;i++)tile(g,xx+i*(s*.72),yy,s,{u:a,n:1},false,G.time+i,null,1);
    var fx=xx+s*2.440+14;g.fillStyle='#8a8070';g.beginPath();g.moveTo(fx,yy+s/2-9);g.lineTo(fx+14,yy+s/2);g.lineTo(fx,yy+s/2+9);g.fill();tile(g,fx+26,yy,s,{u:b,n:1},false,G.time,null,1);
    var t2=fx+26+s+16,w2=x+f[2]-14-t2;if(v){lignes(g,'3 pareilles sur une case se fusionnent en plus rare.',t2,yy+8,14,'#e6decf',w2,18,2)}else{lignes(g,'3 pareilles sur une case se fusionnent en plus rare.',t2,yy+16,16,'#fff',w2,21,3)}
    lignes(g,versus()?'Chaque fusion envoie des slimes en face.':'Touche une unité, ou fais-la glisser.',x+(v?14:20),y+f[3]-(v?28:33),v?14:15,'#a79c88',v?320:270,18,2)}
  function panneauDroit(g){var r=LY.res,T=G.T[0],y=r[1]+r[3]/2,x=r[0]+4;
    if(G.kind==='choix'){var n=units(T).reduce(function(a,c){return a+c.n},0);big(g,n+(n>1?' UNITÉS':' UNITÉ'),x,y,24,INK,220,'left');
      var q=LY.inv,b=LY.bas,h0=b[3][1]+b[3][3]-b[0][1];box(g,q[0],q[1],q[2],q[3],10,BL);cadre(g,q[0],q[1],q[2],q[3],10,LI,1.5);big(g,'PROCHAIN CHOIX',q[0]+18,q[1]+q[3]*.36,24,INK,300,'left');lab(g,'Dès que tous les slimes sont tombés',q[0]+18,q[1]+q[3]*.7,15,GR,'left',q[2]-120);for(var i=0;i<3;i++){box(g,q[0]+q[2]-104+i*30,q[1]+q[3]/2-18+Math.sin(G.time*3+i)*3,26,36,5,['#6d747b','#2465c4','#7a35b5'][i]);big(g,'?',q[0]+q[2]-91+i*30,q[1]+q[3]/2+Math.sin(G.time*3+i)*3,20,'#fff')}
      box(g,b[0][0],b[0][1],LY.res[2],h0,10,BL);cadre(g,b[0][0],b[0][1],LY.res[2],h0,10,LI,1.5);lignes(g,'Pas d\'or ici : tu prends une unité avant chaque vague. Place-les bien, garde celles qui vont ensemble, et fusionne dès que tu en as 3 pareilles.',b[0][0]+18,b[0][1]+28,LY.v?15:17,'#2e2a24',LY.res[2]-36,LY.v?20:25,5)}
    else{coin(g,x+12,y,13);big(g,Math.floor(T.gold),x+33,y,29,INK,92,'left');gem(g,x+144,y,13);big(g,T.gems,x+163,y,29,INK,60,'left');lab(g,'Chance '+T.luck,x+222,y+1,LY.v?15:17,'#1f7a48','left',122)}}

  function draw(C){var g=C.g;layout(C);var W=LY.W,H=LY.H;g.fillStyle='#e7dfcf';g.fillRect(0,0,W,H);if(!G)return;
    var cs=LY.cs;if(LY.v){g.fillStyle=THEME[palier()].bg;g.fillRect(0,0,W,LY.oy+cs*11+4)}
    drawBoard(g);bandeau(g);panneauDroit(g);fiche(g);boutons().forEach(function(b){bouton(g,b)});
    if(G.warn>0&&G.wtxt&&!G.choix){g.globalAlpha=Math.min(1,G.warn*3);g.font='700 17px "Inter Tight", system-ui, sans-serif';var mx=PX(4),my=PY(4.5),tw=Math.min(cs*10-12,g.measureText(G.wtxt).width+44);box(g,mx-tw/2,my-19,tw,38,9,'rgba(20,18,16,.95)');box(g,mx-tw/2,my-19,6,38,3,G.wok?'#3fe09a':G.wok===0?'#ff6a4a':JA);lab(g,G.wtxt,mx+3,my+1,17,'#fff','center',tw-28);g.globalAlpha=1}
    if(G.wheel)drawWheel(g);if(G.rec)drawRec(g);if(G.upg)drawUpg(g);if(G.choix)drawChoix(g);if(G.titre&&G.carte>-1)drawCarte(g)}

  /* carte d'annonce : la couleur du monde, le but, et les slimes qui passent */
  function drawCarte(g){var W=LY.W,H=LY.H,c=G.coul||MONDES[palier()].c,ct=G.ct0||2,p=ct-G.carte;if(G.carte<=0){if(!G.cf)G.cf=G.pt;p=(G.pt-G.cf)/.32;if(p>=1){G.carte=-1;return}g.save();g.translate(0,-H*eo(p));p=ct}else g.save();
    g.fillStyle=c;g.fillRect(0,0,W,H);var y=H*.78,a=bo((p-.05)/.35),i;g.fillStyle='rgba(20,18,16,.3)';g.fillRect(0,y-46,W,92);
    var q=LY,o=PP.garde;for(i=0;i<9;i++){var e={x:0,y:0,s:i,ph:i,k:G.D.k==='c'?2:G.D.k==='v'||G.D.k==='e'?1:0,boss:G.boss||G.L&&G.L.boss&&i===4,hp:1,max:1};slimeA(g,((i*120+p*130)%(W+140))-70,y+(e.boss?-8:12)-Math.abs(Math.sin(p*7+i))*12,e,e.boss?120:88,p,palier())}
    big(g,G.titre.toUpperCase(),W/2,H*.36+(1-a)*40,LY.v?84:112,'#fff',W-60);g.globalAlpha=cl((p-.2)/.25);lab(g,G.regle,W/2,H*.36+(LY.v?74:88),LY.v?22:28,'#fff','center',W-50);g.globalAlpha=1;g.restore()}

  /* les trois unités proposées */
  function carteChoix(i){return LY.v?[30,190+i*206,480,192]:[90+i*266,128,248,316]}
  function drawChoix(g){var a=eo(G.ct/.3),W=LY.W,T=G.T[0],n=T.g.filter(Boolean).length;g.fillStyle='rgba(20,18,16,'+.82*a+')';g.fillRect(0,LY.bh,W,LY.H);big(g,G.w?'VAGUE '+(G.w+1)+' : CHOISIS UNE UNITÉ':'CHOISIS TA PREMIÈRE UNITÉ',W/2,LY.v?130:88,LY.v?33:38,'#fff',W-40);
    G.choix.forEach(function(id,i){var r=carteChoix(i),u=U[id],k=bo((G.ct-i*.07)/.3),h=hov(r),ok=canPlace(T,id),dv=units(T).filter(function(c){return c.u===id}).reduce(function(a,c){return a+c.n},0),y=r[1]+(1-k)*60-(h&&ok?6:0);g.globalAlpha=cl(k)*(ok?1:.45);
      box(g,r[0],y,r[2],r[3],12,BL);g.save();rr(g,r[0],y,r[2],r[3],12);g.clip();g.fillStyle=FT[u.r];if(LY.v)g.fillRect(r[0],y,170,r[3]);else g.fillRect(r[0],y,r[2],158);g.restore();
      if(LY.v){person(g,r[0]+85,y+r[3]/2+6,150,id,G.pt||0,0,1);big(g,u.n.toUpperCase(),r[0]+188,y+34,30,INK,280,'left');lab(g,RAR[u.r].n+' · '+Math.round(u.dmg/u.cd)+' dégâts/s',r[0]+188,y+66,17,FT[u.r],'left',280);lignes(g,u.p||effets(u).join(' · '),r[0]+188,y+98,16,GR,276,21,3);if(dv)lab(g,'Tu en as déjà '+dv,r[0]+188,y+168,16,RG,'left',280)}
      else{person(g,r[0]+r[2]/2,y+86,146,id,G.pt||0,0,1);big(g,u.n.toUpperCase(),r[0]+18,y+184,27,INK,r[2]-36,'left');lab(g,RAR[u.r].n+' · '+Math.round(u.dmg/u.cd)+' dégâts/s',r[0]+18,y+212,16,FT[u.r],'left',r[2]-36);lignes(g,u.p||effets(u).join(' · '),r[0]+18,y+240,15,GR,r[2]-34,19,2);if(dv)lab(g,'Tu en as déjà '+dv,r[0]+18,y+292,16,RG,'left',r[2]-36)}
      if(h&&ok)cadre(g,r[0],y,r[2],r[3],12,JA,4);g.globalAlpha=1});
    var p=passe();box(g,p[0],p[1],p[2],p[3],8,hov(p)?'#4a443c':'#322d26');lab(g,'Passer ce tour',p[0]+p[2]/2,p[1]+p[3]/2+1,16,'#fff')}
  function passe(){return LY.v?[180,826,180,46]:[395,466,170,42]}

  function drawWheel(g){var W=G.wheel,p=PARI[W.k],cs=LY.cs,cx=PX(4),cy=PY(7),R=cs*2.2,A=Math.PI*2,rot=W.rot||0,col=p[0]===2?'#a04ee0':JA,i;
    circ(g,cx,cy,R+16,INK);g.save();g.translate(cx,cy);g.rotate(rot);
    g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.arc(0,0,R,0,p[2]*A);g.closePath();g.fill();
    for(i=0;i<3;i++){var a0=p[2]*A+(1-p[2])*A*i/3,a1=p[2]*A+(1-p[2])*A*(i+1)/3;g.fillStyle=i%2?'#3a342c':'#544c40';g.beginPath();g.moveTo(0,0);g.arc(0,0,R,a0,a1);g.closePath();g.fill()}
    g.save();g.rotate(p[2]*A/2);lab(g,RAR[p[0]].n,R*.62,0,R*.15,p[0]===2?'#fff':INK,'center',R*.66);g.restore();
    for(i=0;i<3;i++){g.save();g.rotate(p[2]*A+(1-p[2])*A*(i+.5)/3);lab(g,'Raté',R*.62,0,R*.16,'#cfc7b8');g.restore()}
    g.restore();circ(g,cx,cy,R*.16,INK);circ(g,cx,cy,R*.09,col);
    g.fillStyle=RG;g.beginPath();g.moveTo(cx-14,cy-R-16);g.lineTo(cx+14,cy-R-16);g.lineTo(cx,cy-R+10);g.closePath();g.fill();
    if(W.done){var z=bo((W.t-W.dur)/.3);if(z>0)RU.at(g,cx,cy,z,function(){box(g,-R*.95,-R*.34,R*1.9,R*.68,10,W.win?col:INK);big(g,W.win?'GAGNÉ !':'RATÉ',0,0,R*.44,W.win&&p[0]===3?INK:'#fff')})}}

  /* ---------- fenêtres : recettes des mythiques, améliorations ---------- */
  function boite(){if(G.rec)return LY.v?[10,62,520,884]:[40,56,880,476];return LY.v?[10,120,520,640]:[120,60,720,462]}
  function closeR(){var b=boite();return [b[0]+b[2]-56,b[1]+8,46,42]}
  function frame(g,title){var b=boite(),cc=closeR();g.fillStyle='rgba(20,18,16,.72)';g.fillRect(0,LY.bh,LY.W,LY.H);box(g,b[0],b[1],b[2],b[3],12,'#f1ece2');big(g,title,b[0]+20,b[1]+31,LY.v?27:31,INK,b[2]-100,'left');box(g,cc[0],cc[1],cc[2],cc[3],8,hov(cc)?RG:INK);
    g.strokeStyle='#fff';g.lineWidth=3.5;g.lineCap='round';var x=cc[0]+cc[2]/2,y=cc[1]+cc[3]/2;g.beginPath();g.moveTo(x-7,y-7);g.lineTo(x+7,y+7);g.moveTo(x+7,y-7);g.lineTo(x-7,y+7);g.stroke();return b}
  function achat(g,r,t,s,on,gm){var h=on&&hov(r);g.globalAlpha=on?1:.42;box(g,r[0],r[1],r[2],r[3],8,h?'#f0482c':RG);if(s==null||s==='')lab(g,t,r[0]+r[2]/2,r[1]+r[3]/2+1,17,'#fff','center',r[2]-12);else{big(g,s,r[0]+r[2]/2+10,r[1]+r[3]/2,23,'#fff',r[2]-50);g.font='400 23px Anton, Impact, sans-serif';var w=g.measureText(String(s)).width;(gm?gem:coin)(g,r[0]+r[2]/2-w/2-8,r[1]+r[3]/2,9)}g.globalAlpha=1}
  function recRow(i){var b=boite();return LY.v?[b[0]+10,b[1]+60+i*117,b[2]-20,111]:[b[0]+12,b[1]+58+i*59,b[2]-24,55]}
  function recBtn(i){var r=recRow(i);return LY.v?[r[0]+r[2]-122,r[1]+56,112,46]:[r[0]+r[2]-112,r[1]+7,104,41]}
  function recClick(C,x,y){if(inR(closeR(),x,y)||!inR(boite(),x,y)){G.rec=false;son('ui');return}
    var T=G.T[0];RK.forEach(function(m,i){if(inR(recBtn(i),x,y)){if(!canCraft(T,m)){son('lose');return}T.sel=-1;var id=craft(T,m);G.rec=false;got(C,id,'Créé : ')}})}
  function drawRec(g){var T=G.T[0];frame(g,'CRÉER UN MYTHIQUE');
    RK.forEach(function(m,i){var r=recRow(i),u=U[m],ok=canCraft(T,m),v=LY.v,z=v?100:48,ts=46,x=v?r[0]+110:r[0]+412,y=v?r[1]+58:r[1]+4;box(g,r[0],r[1],r[2],r[3],9,ok?'#fff':BL);cadre(g,r[0],r[1],r[2],r[3],9,ok?RG:LI,ok?2.5:1.5);
      box(g,r[0]+(v?6:4),r[1]+(v?6:4),v?92:48,v?99:47,6,FT[4]);person(g,r[0]+(v?52:28),r[1]+(v?58:29),z*.86,m,G.time,0,1);
      big(g,u.n.toUpperCase(),r[0]+(v?110:64),r[1]+(v?18:17),v?21:20,INK,v?380:330,'left');
      if(v)lab(g,u.p,r[0]+110,r[1]+41,13,GR,'left',382);else lab(g,u.p,r[0]+64,r[1]+39,13.500,GR,'left',338);
      REC[m].forEach(function(id,j){var has=have(T,id)>=0,q=U[id],xx=x+j*(ts+4);g.globalAlpha=has?1:.38;box(g,xx,y,ts,ts,6,FT[q.r]);person(g,xx+ts/2,y+ts/2-2,ts*.78,id,G.time+j,0,1);g.globalAlpha=1;g.save();rr(g,xx,y,ts,ts,6);g.clip();g.fillStyle=has?'#1f7a48':'rgba(20,18,16,.72)';g.fillRect(xx,y+ts-13,ts,13);g.restore();lab(g,q.sh||q.n,xx+ts/2,y+ts-6,10.500,'#fff','center',ts-4)});
      achat(g,recBtn(i),ok?'Créer':'Il manque '+REC[m].filter(function(id){return have(T,id)<0}).length,null,ok)})}
  /* améliorations : Chance (taux d'invocation, 10 niveaux) + dégâts par rareté */
  function upRow(i){var b=boite();return LY.v?(i===0?[b[0]+10,b[1]+62,b[2]-20,216]:[b[0]+10,b[1]+288+(i-1)*114,b[2]-20,106]):(i===0?[b[0]+12,b[1]+60,b[2]-24,164]:[b[0]+12,b[1]+232+(i-1)*74,b[2]-24,68])}
  function upBtn(i){var r=upRow(i);return [r[0]+r[2]-132,i===0?r[1]+r[3]-58:r[1]+(r[3]-46)/2,120,46]}
  function upgClick(C,x,y){if(inR(closeR(),x,y)||!inR(boite(),x,y)){G.upg=false;son('ui');return}
    for(var i=0;i<4;i++)if(inR(upBtn(i),x,y)){act(C,i===0?'luck':'u'+(i-1));return}}
  function niv10(g,x,y,n,m,c){for(var i=0;i<m;i++)box(g,x+i*17,y,13,13,3,i<n?c:'#d8cebb')}
  function drawUpg(g){var T=G.T[0],v=LY.v,r=upRow(0),L=LUCK[T.luck-1],N=T.luck<10?LUCK[T.luck]:null;frame(g,'AMÉLIORER');
    box(g,r[0],r[1],r[2],r[3],9,BL);cadre(g,r[0],r[1],r[2],r[3],9,LI,1.5);big(g,'CHANCE',r[0]+16,r[1]+25,25,INK,200,'left');niv10(g,r[0]+(v?16:120),r[1]+(v?46:18),T.luck,10,'#1f9d5a');lab(g,'Plus de rares, d\'épiques et de légendaires',r[0]+16,r[1]+(v?82:50),15,GR,'left',v?460:420);
    ['Commune','Rare','Épique','Légendaire'].forEach(function(nm,k){var x=r[0]+16+k*(v?88:128),y=r[1]+(v?(112):78);lab(g,nm,x,y,14,FT[k],'left',v?80:120);big(g,String(L[k]).replace('.',',')+' %',x,y+26,v?22:26,INK,v?80:120,'left');if(N)lab(g,'puis '+String(N[k]).replace('.',',')+' %',x,y+(v?54:54),14,N[k]>L[k]?'#1f7a48':GR,'left',v?82:120)});
    var lc=T.luck<10?LCOST[T.luck-1]:0;achat(g,upBtn(0),'Maximum',T.luck<10?lc:null,T.luck<10&&T.gold>=lc);
    [0,1,2].forEach(function(k){var r2=upRow(k+1),co=upCost(T,k),q=T.up[k];box(g,r2[0],r2[1],r2[2],r2[3],9,BL);cadre(g,r2[0],r2[1],r2[2],r2[3],9,LI,1.5);var fs=[['ily','har'],['cha','chi'],['gog','h']][k];fs.forEach(function(id,j){box(g,r2[0]+10+j*52,r2[1]+(r2[3]-48)/2,48,48,6,FT[U[id].r]);person(g,r2[0]+34+j*52,r2[1]+r2[3]/2+1,40,id,G.time+j,0,1)});
      big(g,['COMMUNES ET RARES','ÉPIQUES ET LÉGENDAIRES','MYTHIQUES'][k],r2[0]+126,r2[1]+r2[3]/2-13,v?19:22,INK,r2[2]-270,'left');lab(g,'+'+q*15+' % de dégâts, puis +'+(q+1)*15+' %',r2[0]+126,r2[1]+r2[3]/2+14,14,GR,'left',r2[2]-270);
      achat(g,upBtn(k+1),'',co,k<2?T.gold>=co:T.gems>=co,k===2)})}

  /* ---------- le parcours : 4 difficultés de 8 mondes de 15 niveaux. Force des slimes et temps réglés par simulation (garde-niveaux.js) ---------- */
  var DD=[{id:'easy',n:'Facile',c:'#1f9d5a',mode:'facile',hp:.7,t:'Slimes fragiles, pour apprendre les unités'},{id:'mid',n:'Moyen',c:'#2b6fb8',mode:'normal',hp:1,t:'Il faut fusionner et améliorer'},{id:'hard',n:'Difficile',c:'#b8690c',mode:'dur',hp:1.55,t:'Slimes costauds, pense aux mythiques'},{id:'exp',n:'Expert',c:'#c42a12',mode:'expert',hp:2.2,t:'Plus de deux fois plus de vie, pour les vrais'}];
  var MONDES=[{n:'Montreuil',c:'#2f8a4a',s:'ville',t:'Les premiers slimes arrivent en ville'},{n:'Crépuscule',c:'#b8690c',s:'foret',t:'Le soleil se couche, ils sortent plus nombreux'},{n:'Le Marais',c:'#5d7a2a',s:'champi',t:'Des slimes à cornes dans la vase'},{n:'La Forêt morte',c:'#7a5638',s:'foret',t:'Plus rien ne pousse ici, sauf eux'},{n:'Les Cendres',c:'#a83a1c',s:'volcan',t:'Tout a brûlé, ils sont en colère'},{n:'La Nuit noire',c:'#33508a',s:'nuit',t:'Des slimes casqués dans le brouillard'},{n:'Le Sang',c:'#8f1f2a',s:'chateau',t:'Yeux rouges et grandes dents'},{n:'Le Néant',c:'#5a3a9a',s:'nuit',t:'Dernier monde, aucun retour possible'}];
  var PER15=15,NBN=120,NV=window.PP_GARDE_NIV||null;
  var TY={n:['La vague','Tiens # vagues'],v:['Les pressés','Tiens # vagues de slimes rapides'],c:['Les costauds','Tiens # vagues de gros slimes'],e:['L\'essaim','Tiens # vagues, ils sont presque deux fois plus'],m:['Petite jauge','Tiens # vagues sans dépasser 50 slimes'],s:['Sans allié','Tiens # vagues tout seul'],b:['Le boss','Bats le boss de la vague #'],g:['Le grand boss','Bats le grand boss de la vague #']};
  function niveau(d,n){var w=Math.floor(n/PER15),i=n%PER15,k;
    if(i===6)k='b';else if(i===14)k='g';else if(w===0&&i<2)k='n';else{var q=['n','v','m','c','s','e'];k=q[(i*5+w*2+(i>6?1:0))%6]}
    var nv=(k==='b'?3:k==='g'?4:4)+(w>=3?1:0)+(d>1?1:0),R=NV&&NV[d]&&NV[d][n]||[d*.3+.5,.4],lim=k==='m'?50:k==='s'?60:100,st=R[1],boss=k==='b'||k==='g';
    function rd(v){return Math.max(boss?6:15,boss?Math.round(v):Math.round(v/5)*5)}
    var base=boss?50:lim,e3=Math.min(rd(base*.8),rd(base*st*1.05)),e2=Math.min(rd(base*.92),Math.max(e3+(boss?6:10),rd(base*(st+(1-st)*.45))));
    return {k:k,th:w,nv:nv,lim:lim,boss:boss,or:110+w*35,ch:Math.min(8,1+w),ge:1+Math.floor(w/2),hp:R[0],e3:e3,e2:e2,n:TY[k][0],but:TY[k][1].replace('#',nv),
      e:boss?['Bats le boss avant la fin du temps','En '+e2+' s au plus','En '+e3+' s au plus']:['Ne te fais pas envahir','Jamais plus de '+e2+' slimes','Jamais plus de '+e3+' slimes']}}
  function partNiveau(d,n){var L=niveau(d,n);return newGame({kind:'niv',L:L,d:d,n:n,D:{hp:L.hp,k:L.k},th:L.th,lim:L.lim,nv:L.nv,ally:L.k==='s'?null:'bot',names:noms(),titre:'Niveau '+(n+1),regle:L.but,coul:MONDES[L.th].c,carte:1.7})}

  /* ---------- progression ---------- */
  var diff=(function(){var v=PP.store('gd-dif');return v==null||v===''||isNaN(+v)?1:Math.max(0,Math.min(3,+v))})(),panneau='',S=null,derniere=null,demo=null,dr=0;
  function fait(d){return Math.min(NBN,+(PP.store('ag-garde-lvl-'+DD[d].id))||0)}
  function et(d,n){return Math.min(3,+(PP.store('garde-st-'+DD[d].id+'-'+(n+1)))||0)}
  function etoiles(d){for(var i=0,f=fait(d),t='';i<f;i++)t+=Math.max(1,et(d,i));return t}
  function somme(d){return etoiles(d).split('').reduce(function(a,b){return a+ +b},0)}
  function total(){return somme(0)+somme(1)+somme(2)+somme(3)}
  function gagne(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}
  function triche(){return !!PP.pouv&&PP.pouv.triche(ID)}

  /* ---------- fin de partie ---------- */
  function stats(l){return '<span class="rx-st">'+l.map(function(x){return '<span><b>'+x[0]+'</b><small>'+x[1]+'</small></span>'}).join('')+'</span>'}
  function etl(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function liens(a){return '<span class="av-lk">'+(a||[]).concat([['menu','Menu du jeu']]).map(function(x){return '<button type="button" class="mm-link" data-gd="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</span>'}
  function fete(C){var st=C.cv.parentNode,b=document.createElement('div'),c=[RG,JA,'#2f7fe0','#1f9d5a','#8a4bd8'];b.className='av-fete';for(var i=0;i<40;i++){var e=document.createElement('i');e.className='c';e.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;background:'+c[i%5];b.appendChild(e)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}
  function ecran(C,t,h,b,cb,ok){C.stop();C.over(t,h,b,cb);if(ok)fete(C)}
  function score(C,cle,v,un){var nb=v&&C.best(cle,v),r=C.best(cle)||0;if(nb)gagne(3+diff*2,'record à Defend Montreuil');return {nb:nb,h:stats([[v,un+(v>1?'s':'')],[r,'record']])}}
  function bilan(C,win,why){var g=G,k=g.kind,re=function(){if(S||derniere)relance(C)},w=g.w,tues=g.T[0].kills,r;
    if(k==='niv'){var d=g.d,n=g.n,L=g.L,mes=L.boss?Math.ceil(g.tb||50):g.pic;
      if(!win){ecran(C,'Montreuil est envahie',(why||'')+stats([[w+' / '+g.nv,'vagues'],[tues,'slimes battus']])+'<small>'+L.but+'</small>'+liens([['niveaux','Voir le parcours']]),'Réessayer',function(){jouerNiveau(C,d,n)});return}
      var st=mes<=L.e3?3:mes<=L.e2?2:1,av=et(d,n),neuf=n+1>fait(d),fin=n===NBN-1,der=n%PER15===PER15-1;
      if(!triche()){if(neuf)C.best('lvl-'+DD[d].id,n+1);if(st>av){PP.store('garde-st-'+DD[d].id+'-'+(n+1),st);C.best('et',total())}if(st>av)gagne(st-av+(neuf?1:0)+(neuf&&der?20:0),neuf&&der?'monde terminé à Defend Montreuil':'niveau réussi à Defend Montreuil')}
      ecran(C,fin?DD[d].n+' terminé !':neuf&&der?MONDES[L.th].n+' : monde terminé !':'Niveau '+(n+1)+' réussi !',PP.parcours.bande({mondes:MONDES,pm:PER15,etoiles:etoiles(d),n:n,gagne:true})+etl(st)+stats([L.boss?[mes+' s','pour battre le boss']:[mes,'slimes au plus haut'],[(L.boss?L.e3+' s':L.e3),'pour 3 étoiles'],[tues,'slimes battus']])+liens([['niveaux','Voir le parcours'],['encore','Rejouer']]),fin||triche()&&neuf?'Voir le parcours':'Niveau suivant',function(){if(fin||triche()&&neuf)parcours(C,d);else jouerNiveau(C,d,n+1)},true);return}
    if(k==='gr'||k==='duo'){var cle=k==='gr'&&g.mode==='facile'?'vague-facile':'vague',nb=C.best(cle,win?WMAX+1:w),b=C.best(cle)||0;if(nb&&w>5)gagne(4+diff*2,'record à Defend Montreuil');
      r=stats([[w,'vagues tenues'],[tues,'slimes battus'],[b>WMAX?'80':b,'record']]);
      if(k==='duo'){attente(C,win?'Victoire !':'Défaite',(win?'Le boss final de la vague 80 est tombé.':why||'')+r);if(win)fete(C);return}
      ecran(C,win?'Montreuil est sauvée !':nb?'Nouveau record !':'Montreuil est envahie',(win?'Le boss final de la vague 80 est tombé.':why||'')+r+liens(),'Rejouer',re,win||nb);return}
    if(k==='vs'||k==='duel'){var nom=esc(g.T[1].name);r=stats([[w,'vagues'],[tues,'slimes battus']]);if(win&&k==='vs'&&!g.salon&&!triche())gagne(2+g.d*2,'robot battu à Defend Montreuil');
      if(g.salon){if(win&&k==='duel'&&PP.soiree)try{PP.soiree.add([net.me.name])}catch(e){}attente(C,win?'Tu gagnes !':nom+' gagne',r);if(win)fete(C);return}
      ecran(C,win?'Tu bats '+g.rob.n+' !':g.rob.n+' gagne',(win?g.rob.n+' est envahi, ton territoire tient bon.':'Ton territoire a débordé en premier.')+r+liens(),win&&g.d<3?'Rejouer':'Revanche',re,win);return}
    var cl2={seul:['seul-','vague'],assaut:['assaut-','vague'],boss:['mj-boss-','boss'],choix:['mj-choix-','vague']}[k],v=k==='boss'||k==='choix'?g.score||0:w;r=score(C,cl2[0]+DD[g.d].id,v,cl2[1]);if(k==='boss')r.h=r.h.replace(/bosss/,'boss');
    ecran(C,win?'Montreuil est sauvée !':r.nb?'Nouveau record !':'Partie finie',(win?'':why||'')+r.h+liens(),'Rejouer',re,win||r.nb)}

  /* ---------- lancer ---------- */
  function entre(C){C.cv.parentNode.querySelectorAll('.av-fete').forEach(function(e){e.remove()});panneau='jeu';stopDemo();S=null;LY=null;vue().classList.remove('av-on');sansRegle();retour(C,true);C.cv.style.cursor='';touches(C);
    var st=C.cv.parentNode;st.classList.remove('rx-in');void st.offsetWidth;st.classList.add('rx-in');
    if(document.body.classList.contains('pp-touch')&&window.PP_fs&&!PP_fs.isOn(st))setTimeout(function(){if(!PP_fs.isOn(st)&&panneau==='jeu')PP_fs.toggle(st)},30);else setTimeout(function(){try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}},30)}
  function touches(C,m){C.keysText(m||'<kbd>Espace</kbd> invoquer · <kbd>F</kbd> fusion · <kbd>V</kbd> vendre · <kbd>D</kbd> donner · <kbd>1</kbd><kbd>2</kbd> paris · <kbd>3</kbd> recettes · <kbd>4</kbd> améliorer · <kbd>X</kbd> vitesse')}
  function lance(C,mk){derniere=function(){lance(C,mk)};entre(C);mk();if(G&&G.carte)G.ct0=G.carte;C.go()}
  function relance(C){if(derniere)derniere()}
  function jouerNiveau(C,d,n){lance(C,function(){partNiveau(d,n)})}
  function opt(k){var X=DD[diff],o={kind:k,d:diff,mode:X.mode,D:{hp:X.hp},names:noms(),carte:1.8,coul:X.c};
    if(k==='gr'){o.titre='80 vagues';o.regle='Un boss toutes les 10 vagues, avec ton allié'}
    if(k==='seul'){o.titre='Sans allié';o.regle='60 slimes sur le chemin et c\'est perdu';o.ally=null;o.lim=60}
    if(k==='assaut'){o.titre='Assaut';o.regle='Une vague toutes les 10 secondes';o.nv=0;o.th=[0,1,4,6][diff];o.D={hp:X.hp*.7,g:1.22}}
    if(k==='vs'){o.titre='Contre '+ROB[diff].n;o.regle='Tes fusions lui envoient des slimes';o.rob=ROB[diff];o.names=noms(ROB[diff].n);o.lim=60;o.nv=0;o.D={hp:.9,g:1.12}}
    if(k==='boss'){o.titre='Boss en série';o.regle='40 secondes pour chaque boss';o.ally=null;o.nv=0;o.th=[1,3,4,7][diff];o.D={hp:X.hp*BB,g:1.4}}
    if(k==='choix'){o.titre='Au choix';o.regle='Prends une unité avant chaque vague';o.ally=null;o.nv=0;o.lim=60;o.th=[0,2,5,6][diff];o.D={hp:X.hp*BC,g:1.12};o.carte=0}
    return o}
  var BB=.35,BC=.5;
  function rapide(C,k){if(k==='gr'){var s=loadSave();if(s){entre(C);G=null;var X=DD.filter(function(q){return q.mode===s.mode})[0]||DD[1];
        C.over('Partie en cours','Tu es à la <b>vague '+s.w+'</b>, en '+X.n.toLowerCase()+'.<span class="av-lk"><button type="button" class="mm-link" data-gd="neuve">Nouvelle partie</button><button type="button" class="mm-link" data-gd="menu">Menu du jeu</button></span>','Continuer',function(){derniere=function(){neuve(C)};entre(C);resume(s);C.go()});return}neuve(C);return}
    lance(C,function(){newGame(opt(k))})}
  function neuve(C){clearSave();lance(C,function(){newGame(opt('gr'))})}

  /* ---------- les mini-jeux dessinés à part (garde-jeux.js) ---------- */
  var MJ=PP_GARDE_JEUX({U:U,BYR:BYR,RAR:RAR,FT:FT,TC:TC,person:person,tile:tile,slime:slimeA,etoile:etoile,shade:shade,cadre:cadre,lignes:lignes,THEME:THEME,GRD:GRD,INK:INK});
  var LM=[['boss','Boss en série','40 secondes pour battre chaque boss'],['choix','Au choix','Une unité parmi trois avant chaque vague'],['fusion','Fusion express','Range les unités avant que la grille soit pleine'],['tape','Tape-slimes','Ils sortent des égouts, tape-les vite']];
  function mini(C,k){if(k==='boss'||k==='choix'){lance(C,function(){newGame(opt(k))});return}
    derniere=function(){mini(C,k)};entre(C);G=null;S={k:k,J:MJ[k],t:0,pt:0,fini:0};var v=tall();C.W=v?540:960;C.H=v?960:540;C.cv.width=C.W;C.cv.height=C.H;S.v=v;S.s=S.J.neuf(diff,v,Math.random);S.carte=1.7;touches(C,S.J.aide);C.go()}
  var AM={son:function(n){son(n)},shake:function(k){if(CP)CP.shake(k)}},AR={son:function(){},shake:function(){}};
  function pasMini(C,dt){S.pt+=dt;if(S.carte>0){S.carte-=dt;return}if(S.fini){S.fini+=dt;if(S.fini>1.3){var s=S,r=score(C,'mj-'+s.k+'-'+DD[diff].id,s.s.score,'point');if(s.s.score)C.win();C.stop();son(r.nb?'win':'lose');ecran(C,r.nb?'Nouveau record !':'Partie finie',r.h+liens(),'Rejouer',function(){mini(C,s.k)},r.nb)}return}S.J.pas(S.s,dt,AM);if(S.s.perdu)S.fini=.01}
  function dessineMini(C){var g=C.g,W=C.W,H=C.H;S.J.dessin(S.s,g,W,H);var h=S.v?52:48;g.fillStyle=INK;g.fillRect(0,0,W,h);lab(g,S.J.n,16,h/2+1,18,'#fff','left',S.v?170:260);big(g,S.s.score,W/2,h/2,34,'#fff',160);S.J.haut(S.s,g,W,h);
    if(S.pt<2.05){var p=S.pt,out=cl((p-1.7)/.33);g.save();g.translate(0,-H*eo(out));g.fillStyle=DD[diff].c;g.fillRect(0,0,W,H);var a=bo((p-.05)/.35);big(g,S.J.n.toUpperCase(),W/2,H*.42+(1-a)*40,S.v?72:112,'#fff',W-60);g.globalAlpha=cl((p-.2)/.25);lab(g,S.J.regle,W/2,H*.42+(S.v?70:90),S.v?21:28,'#fff','center',W-40);g.globalAlpha=1;g.restore()}
    if(S.fini){var z=bo((S.fini-.1)/.3);if(z>0)RU.at(g,W/2,H/2,z,function(){box(g,-190,-56,380,112,12,INK);big(g,S.s.mot||'FINI !',0,0,64,'#fff',340)})}}

  /* ---------- menu ---------- */
  function vue(){return $('v-'+ID)}
  function pan(C){var v=vue(),p=v.querySelector('.av.rx:not(.rx-bas)');if(!p){p=document.createElement('section');p.className='av rx';v.insertBefore(p,v.querySelector('.ag-modes'));p.addEventListener('click',function(e){var b=e.target.closest('[data-gd]');if(b&&!b.disabled)agit(C,b.dataset.gd)})}return p}
  function sansRegle(){var e=vue().querySelector('.rx-bas');if(e)e.hidden=true}
  function regle(h){var v=vue(),e=v.querySelector('.rx-bas');if(!e){e=document.createElement('div');e.className='av rx rx-bas'}e.innerHTML=h;e.hidden=false;function place(){if(v.lastElementChild!==e)v.appendChild(e)}place();setTimeout(place,60);setTimeout(place,1500)}
  function ouvre(C){sansRegle();stopDemo();C.stop();C.hide();G=null;S=null;if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode))PP_fs.toggle(C.cv.parentNode);retour(C,false);vue().classList.add('av-on','av-solo')}
  function retour(C,on){var v=vue(),b=v.querySelector('.av-ret');if(!b){b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.gd='menu';b.textContent='← Menu du jeu';v.insertBefore(b,$(ID+'-hud'))}b.hidden=!on}
  /* icônes des modes, toujours en mouvement (voir garde.css) */
  var ICO={
    gr:'<svg class="ic-tour" viewBox="0 0 32 28" aria-hidden="true"><path class="f" d="M16.800 0l8 2.600-8 2.600z"/><path d="M15.200 0h1.600v8h-1.600zM7 7h4v3h3V7h4v3h3V7h4v7H7zM9 15h14v13H9z"/><path class="n" d="M13.500 28v-5a2.500 2.500 0 0 1 5 0v5z"/></svg>',
    seul:'<svg class="ic-boucl" viewBox="0 0 32 28" aria-hidden="true"><g><path d="M16 1l11 3.500v8.500c0 7-4.500 12-11 14.500C9.500 25 5 20 5 13V4.500z"/><path class="n" d="M16 6.500l2 4.300 4.700.6-3.500 3.200.9 4.700-4.100-2.300-4.100 2.300.9-4.700-3.500-3.200 4.700-.6z"/></g></svg>',
    assaut:'<svg class="ic-slim" viewBox="0 0 32 28" aria-hidden="true">'+[0,1,2].map(function(i){return '<g style="--i:'+i+'"><path d="M'+(1+i*10)+' 25c0-13 9-13 9 0z"/><path class="n" d="M'+(3.500+i*10)+' 18.500h1.500v2.800h-1.500zM'+(6.300+i*10)+' 18.500h1.500v2.800h-1.500z"/></g>'}).join('')+'</svg>',
    vs:'<svg class="ic-bot" viewBox="0 0 32 28" aria-hidden="true"><g class="t"><path d="M15 3h2v3h-2z"/><circle class="a" cx="16" cy="2.600" r="2.100"/><path class="o" d="M3 11.500h2.200v6H3zM26.800 11.500H29v6h-2.200z"/><rect x="6" y="5.500" width="20" height="19" rx="3"/><g class="y"><rect class="n" x="10.500" y="10" width="4" height="5" rx="1"/><rect class="n" x="17.500" y="10" width="4" height="5" rx="1"/></g><rect class="n b" x="11" y="18.500" width="10" height="2.400" rx="1"/></g></svg>'};
  function carteM(k,n,d,x){return '<button type="button" class="av-c rx-m" data-gd="r:'+k+'"><span class="av-i">'+ICO[k]+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span><span class="av-x" data-x="'+k+'">'+(x||'')+'</span></button>'}
  function recs(C){var X=DD[diff],s=loadSave(),b=C.best(X.mode==='facile'?'vague-facile':'vague'),R={gr:s?'Reprendre à la vague '+s.w:b?'Record : vague '+Math.min(80,b):'',vs:diff===3?'Face au Patron':'Face à '+ROB[diff].n};['seul','assaut'].forEach(function(k){var v=C.best(k+'-'+X.id);R[k]=v?'Record : vague '+Math.min(k==='seul'?80:1e9,v):''});LM.forEach(function(m){var v=C.best('mj-'+m[0]+'-'+X.id);R['mj-'+m[0]]=v?'Record : '+v:'Pas encore joué'});return R}
  function resumeM(){var d=diff,f=fait(d),n=Math.min(NBN-1,f),w=Math.floor(n/PER15),L=niveau(d,n);return '<small>Parcours '+DD[d].n.toLowerCase()+' · monde '+(w+1)+' · '+MONDES[w].n+'</small><b>'+(f>=NBN?'Tout est fini':'Niveau '+(n+1))+'</b><i>'+(f>=NBN?'Va chercher les étoiles qui te manquent':L.but)+'</i>'+PP.parcours.bande({mondes:MONDES,pm:PER15,etoiles:etoiles(d)})+'<div class="av-pg"><em>'+f+' / '+NBN+' niveaux · '+somme(d)+' ★</em></div><div class="av-hb">'+(f>=NBN?'':'<button type="button" class="av-big" data-gd="n:'+n+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>'+(f?'Continuer':'Commencer')+'</span></button>')+'<button type="button" class="av-line" data-gd="niveaux">Voir le parcours</button></div>'}
  function difs(p,i){return '<div class="rx-dif'+(p==='pd'?' gd-pd':'')+'" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DD.map(function(X,k){return '<button type="button" role="radio" aria-checked="'+(k===i)+'" data-gd="'+p+':'+k+'">'+X.n+'</button>'}).join('')+'</div>'}
  function menu(C){ouvre(C);panneau='menu';var R0=recs(C),h;
    h='<div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt">'+resumeM()+'</div></div>';
    h+='<section class="av-sec rx-sec"><h3>Difficulté</h3>'+difs('d',diff)+'<p class="rx-dt" aria-live="polite"><span>'+DD[diff].t+'</span></p></section>';
    h+='<section class="av-sec rx-sec"><h3>Partie rapide</h3><div class="av-g rx-rap">'+carteM('gr','80 vagues','Avec un allié, un boss toutes les 10 vagues',R0.gr)+carteM('seul','Sans allié','Toi seul contre tous les slimes',R0.seul)+carteM('assaut','Assaut','Une vague toutes les 10 secondes',R0.assaut)+carteM('vs','Contre le robot','Tes fusions lui envoient des slimes',R0.vs)+'</div></section>';
    h+='<section class="av-sec rx-sec"><h3>Mini-jeux</h3><div class="rx-g gd-g">'+LM.map(function(m){return '<button type="button" class="rx-j" data-gd="mj:'+m[0]+'"><span class="gd-v"><canvas width="480" height="270" aria-hidden="true"></canvas></span><b>'+m[1]+'</b><small>'+m[2]+'</small><em data-x="mj-'+m[0]+'">'+R0['mj-'+m[0]]+'</em></button>'}).join('')+'</div></section>';
    regle('<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div><p>Invoque des unités avec ton or : elles se posent sur ton territoire et tapent toutes seules les slimes qui passent. Quand tu en as 3 pareilles sur une case, fusionne-les pour en avoir une plus rare. Les mythiques se créent avec les recettes.</p><p>S\'il y a trop de slimes sur le chemin, c\'est perdu. Moins tu en laisses passer, plus tu gagnes d\'étoiles.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Defend Montreuil. À deux, vous pouvez vous entraider ou jouer l\'un contre l\'autre.</p></div></section>');
    pan(C).innerHTML=h;teinte(C);lanceDemo(C)}
  function teinte(C){var p=pan(C);p.style.setProperty('--rx',DD[diff].c);p.style.setProperty('--k',diff)}
  function change(C,i){if(i===diff)return;var av=diff;diff=i;PP.store('gd-dif',i);var p=pan(C),R0=recs(C);teinte(C);p.querySelectorAll('.rx-dif button').forEach(function(b,k){b.setAttribute('aria-checked',k===i)});p.querySelector('.rx-dt').innerHTML='<span class="'+(i>av?'dr':'ga')+'">'+DD[i].t+'</span>';
    var t=p.querySelector('.av-gt');t.innerHTML=resumeM();t.classList.remove('rx-chg');void t.offsetWidth;t.classList.add('rx-chg');
    p.querySelectorAll('[data-x]').forEach(function(e){if(e.textContent!==R0[e.dataset.x]){e.textContent=R0[e.dataset.x];e.classList.remove('rx-chg');void e.offsetWidth;e.classList.add('rx-chg')}})}
  function parcours(C,d,sel,ch){ouvre(C);panneau='niveaux';if(d!==diff){diff=d;PP.store('gd-dif',d)}teinte(C);
    PP.parcours.ouvre(pan(C),{id:ID+'-'+DD[d].id,pm:PER15,mondes:MONDES,etoiles:etoiles(d),sel:sel!=null&&sel<=fait(d)?sel:null,haut:difs('pd',d),
      niveau:function(n){var L=niveau(d,n);return {n:L.n,but:L.but,e:L.e,boss:L.boss}},apercu:function(c,n){vignette(c,d,n)},jouer:function(n){jouerNiveau(C,d,n)},retour:function(){menu(C)}});
    if(!ch)window.scrollTo(0,0)}
  function agit(C,a){var p=a.split(':');if(p[0]!=='rg')son('ui');if(a==='menu')menu(C);else if(a==='regl')attente(C);else if(a==='neuve')neuve(C);else if(a==='niveaux'){var L=G&&G.kind==='niv'?G:null;parcours(C,L?L.d:diff,L&&L.win&&L.n+1===fait(L.d)?null:L?L.n:null)}else if(a==='encore')relance(C);else if(p[0]==='mj')mini(C,p[1]);else if(p[0]==='n')jouerNiveau(C,diff,+p[1]);else if(p[0]==='pd'){if(+p[1]!==diff)parcours(C,+p[1],null,1)}else if(p[0]==='d')change(C,+p[1]);else if(p[0]==='r')rapide(C,p[1])}
  document.addEventListener('click',function(e){if(PP.cur()!==ID||!CP)return;var b=e.target.closest('[data-gd]');if(!b||b.closest('.av.rx'))return;e.preventDefault();var p=b.dataset.gd.split(':');
    if(p[0]==='rg'){if(!net.isHost)return;son('ui');REG[p[1]]=p[1]==='m'?p[2]:+p[2];var r=vue().querySelector('.rx-regs');if(r)r.innerHTML=reglages();envoieReg();return}agit(CP,b.dataset.gd)});

  /* ---------- démonstration et aperçus : le vrai jeu, joué par des robots. On échange la partie en cours le temps d'un dessin ---------- */
  function avec(p,f){var a=[G,LY,CP,P,MUET,ANIM,DRAG,HITS,botT];G=p.G;LY=p.LY;CP=null;P=null;MUET=true;ANIM=true;DRAG=null;HITS=null;botT=p.bt||0;try{f()}finally{p.G=G;p.bt=botT;G=a[0];LY=a[1];CP=a[2];P=a[3];MUET=a[4];ANIM=a[5];DRAG=a[6];HITS=a[7];botT=a[8]}}
  var CM={pop:function(){},shake:function(){},stop:function(){},win:function(){}};
  function neufDemo(o,L){var p={LY:L,G:null,b:0};avec(p,function(){newGame(o)});return p}
  function robotDemo(p,dt,v){avec(p,function(){if(!G.over)step(CM,dt);p.b-=dt;if(p.b<=0){p.b=v;if(G.choix){if(G.ct>1.6)choisit(Math.floor(rnd()*3));if(G.choix&&G.ct>2.2)choisit(-1)}else if(G.kind!=='choix')bot(G.T[0]);else units(G.T[0]).forEach(function(c){if(c.n===3&&U[c.u].r<3)fuse(G.T[0],c.a)})}})}
  function optDemo(n){return {kind:'assaut',th:n%8,ally:'bot',nv:0,lim:90,D:{hp:2.2},names:['Toi','Allié']}}
  function vignette(c,d,n){var x=c.getContext('2d'),q=PP_REFLEX.rng(n*31+d*7+3),R0=Math.random;Math.random=q;try{var p={G:null,LY:{v:false,W:480,H:270,ox:12,oy:-196,cs:42}},L=niveau(d,n);
      avec(p,function(){newGame({kind:'demo',th:L.th,ally:L.k==='s'?null:'bot',D:{hp:1,k:L.k},names:['Toi','Allié']});G.time=2;var T=G.T[0],i;T.luck=Math.min(10,3+L.th);T.gold=1e5;for(i=0;i<8+L.th;i++)summon(T);G.T.forEach(function(T){for(i=0;i<(L.boss?4:L.k==='e'?16:9);i++){var e=enemy(1,G.D,L.boss&&i===0);e.s=L.boss&&i===0?18.2:(i*28/(L.k==='e'?16:9)+rnd())%28;pos(e.s,TMP);wp(T.side,TMP.x,TMP.y,e);if(T.side===1&&!G.ally)return;if(L.boss&&i===0)e.hp=e.max*.7;T.e.push(e)}});
        x.setTransform(1,0,0,1,0,0);x.fillStyle=THEME[L.th].bg;x.fillRect(0,0,480,270);drawBoard(x)})}finally{Math.random=R0}}
  function apercus(C){var l=[].map.call(pan(C).querySelectorAll('.gd-g canvas'),function(c,i){var k=LM[i][0],x=c.getContext('2d'),v={c:c},p,j;
      if(k==='boss'||k==='choix'){var neuf=function(){var o=opt(k);o.carte=0;o.names=['',''];p=neufDemo(o,{v:false,W:480,H:270,ox:12,oy:k==='boss'?-196:-190,cs:42});p.G.T[0].luck=5;p.G.T[0].gold=k==='boss'?600:0};neuf();v.pas=function(dt){robotDemo(p,dt,.3);if(p.G.over||p.G.w>9)neuf()};
        v.peint=function(){avec(p,function(){x.setTransform(1,0,0,1,0,0);x.fillStyle=THEME[palier()].bg;x.fillRect(0,0,480,270);drawBoard(x);if(G.choix){x.fillStyle='rgba(20,18,16,.72)';x.fillRect(0,0,480,270);G.choix.forEach(function(id,i){var u=U[id],k=bo((G.ct-i*.08)/.3),X=30+i*145,Y=36+(1-k)*60;x.globalAlpha=cl(k);box(x,X,Y,130,196,9,BL);box(x,X,Y,130,130,9,FT[u.r]);person(x,X+65,Y+70,122,id,G.pt||0,0,1);big(x,u.n.toUpperCase(),X+65,Y+162,26,INK,116);x.globalAlpha=1})}})};for(j=0;j<(k==='boss'?200:90);j++)v.pas(1/20)}
      else{var J=MJ[k],s=J.neuf(1,false,Math.random);v.pas=function(dt){J.auto(s,dt,AR);J.pas(s,dt,AR);if(s.perdu||s.t>40)s=J.neuf(1,false,Math.random)};v.peint=function(){x.setTransform(.5,0,0,.5,0,0);x.translate(0,-48);x.translate(-30,0);x.scale(1.0975,1.0975);J.dessin(s,x,960,540)};for(j=0;j<130;j++)v.pas(1/20)}
      v.peint();return v});
    return function(dt){l.forEach(function(v){v.dt=(v.dt||0)+dt;if(v.dt<1/25)return;var r=v.c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){v.pas(Math.min(.06,v.dt));v.peint()}v.dt=0})}}
  function stopDemo(){cancelAnimationFrame(dr);dr=0;demo=null}
  function lanceDemo(C){stopDemo();var c=pan(C).querySelector('.rx-demo canvas');if(!c)return;var g=c.getContext('2d'),calme=!!window.PP_LEGER||matchMedia('(prefers-reduced-motion:reduce)').matches,n=Math.floor(Math.min(NBN-1,fait(diff))/PER15),l=0,LD={v:false,W:960,H:540,ox:150,oy:-104,cs:66},f=0,vx=null,i;
    function neuf(k){demo=neufDemo(optDemo(k),LD);demo.G.T.forEach(function(T){T.luck=4;T.gold=500});for(var i=0;i<180;i++)robotDemo(demo,1/20,.45)}
    function peint(){avec(demo,function(){g.fillStyle=THEME[palier()].bg;g.fillRect(0,0,960,540);drawBoard(g)});if(f>0&&vx){g.globalAlpha=f;g.drawImage(vx,0,0);g.globalAlpha=1}}
    neuf(n);var minis=apercus(C);
    (function fr(t){if(!demo||!c.isConnected||PP.cur()!==ID)return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;var r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){if(!calme){robotDemo(demo,dt,.6);f=Math.max(0,f-dt*2);if(demo.G.over||demo.G.w>8){vx=document.createElement('canvas');vx.width=960;vx.height=540;vx.getContext('2d').drawImage(c,0,0);neuf(++n);f=1}}peint()}if(calme)return;minis(dt);dr=requestAnimationFrame(fr)})(performance.now())}

  /* ---------- salon ---------- */
  var REG={m:'duo',d:1},MS={duo:['Entraide','Même équipe : vous tapez les mêmes slimes et vous tenez 80 vagues ensemble.'],duel:['1 contre 1','Chacun ses slimes. Tes fusions en envoient chez l\'autre, le premier débordé a perdu.']};
  function dess(k){return k==='duo'?'<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="8" y="1" width="48" height="13" rx="3"/><rect x="8" y="20" width="48" height="13" rx="3"/><g class="s3"><path d="M14 19.500c0-7 7-7 7 0zM28 19.500c0-7 7-7 7 0zM42 19.500c0-7 7-7 7 0z"/></g></svg>':'<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="2" y="4" width="26" height="26" rx="4"/><rect x="36" y="4" width="26" height="26" rx="4"/><path class="s1" d="M9 23c0-9 9-9 9 0z"/><path class="s2" d="M46 23c0-9 9-9 9 0z"/></svg>'}
  function reglages(){return '<span class="gd-ms">'+['duo','duel'].map(function(k){return '<button type="button" data-gd="rg:m:'+k+'" aria-pressed="'+(REG.m===k)+'">'+dess(k)+'<b>'+MS[k][0]+'</b><small>'+MS[k][1]+'</small></button>'}).join('')+'</span><span class="rx-rg"><em>Difficulté</em><span>'+DD.map(function(X,i){return '<button type="button" data-gd="rg:d:'+i+'" aria-pressed="'+(REG.d===i)+'">'+X.n+'</button>'}).join('')+'</span></span>'}
  function regInvite(m){if(!m||!MS[m.m])return '';return '<span class="gd-ms un"><span>'+dess(m.m)+'<b>'+MS[m.m][0]+'</b><small>'+MS[m.m][1]+'</small></span></span><span class="rx-rg"><em>Difficulté</em><span class="rx-dit">'+DD[m.d].n+'</span></span>'}
  function envoieReg(){net.broadcast({t:'gd-set',m:REG.m,d:REG.d})}
  function salon(C){var v=vue();sansRegle();stopDemo();G=null;S=null;panneau='salon';v.classList.remove('av-on','av-solo');retour(C,false);touches(C);C.listen(function(m){onNet(C,m)});attente(C);if(net.isHost)envoieReg();else net.send({t:'gd-q'})}
  function attente(C,t,h){C.stop();C.over(t||'Defend Montreuil à deux',(h||'')+(net.isHost?t?'<span class="av-lk"><button type="button" class="mm-link" data-gd="regl">Changer les réglages</button></span>':'<span class="rx-regs">'+reglages()+'</span>':t?'<i class="rx-att">Le chef du salon peut relancer</i>':'<span class="rx-regs rx-set">'+regInvite(C._set)+'</span><i class="rx-att">Le chef du salon va lancer la partie</i>'),net.isHost?(t?'Rejouer':'Lancer la partie'):false,net.isHost?function(){hostStart(C)}:null)}

  function pvG(){return !G||G.over||!CP||!CP.running?'Lance d\'abord une partie':''}
  if(PP.pouv)PP.pouv.act('garde',{
    mythe:function(){var r=pvG();if(r)return r;var T=G.T[0],id=pick(RK);if(!canPlace(T,id))return 'Plus de place pour un mythique : vends des unités';T.last=place(T,id);got(CP,id,'Pouvoir admin : ')},
    tuer:function(){var r=pvG();if(r)return r;G.T.forEach(function(T){T.e.forEach(function(e){e.hp=0})})},
    vague:function(){var r=pvG();if(r)return r;if(G.choix)return 'Choisis d\'abord une unité';if(G.boss)return 'Bats d\'abord le boss (ou tue tous les slimes)';if(G.nv&&G.w>=G.nv)return 'C\'est la dernière vague';nextWave()}});
  PP.arcade({id:ID,
    setup:function(C){CP=C;C.hud('');if(PP.games[ID])PP.games[ID].restart=function(){if(!derniere||net.inRoom())return false;derniere();return true};
      if(C.mode==='online'&&net.inRoom()){salon(C);return}C.mode='solo';C.over('Defend Montreuil','','Jouer',function(){menu(C)});menu(C)},
    start:function(){},
    key:function(C,code,down){if(!down||!C.running)return;if(S){if(S.J.touche&&!S.fini&&S.carte<=0)S.J.touche(S.s,code,AM);return}if(!G)return;
      if(G.carte>0){if(code==='Space'||code==='Enter')if(G.pt>.4)G.carte=.001;return}
      if(G.choix){var n={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2,KeyP:-1}[code];if(n!=null)act(C,'c:'+n);return}
      if(code==='Escape'){G.T[0].sel=-1;G.rec=false;G.upg=false;return}
      var A={Space:'sum',KeyF:'fus',KeyV:'sel',KeyS:'sel',KeyD:'don',Digit1:'p0',Digit2:'p1',Digit3:'rec',Digit4:'upg',KeyX:'x2',Numpad1:'p0',Numpad2:'p1',Numpad3:'rec',Numpad4:'upg'}[code];if(A){G.bp={k:A,t:G.pt};act(C,A)}},
    /* toucher = choisir une unité ; maintenir et glisser = la déplacer */
    mouse:function(C,t,x,y,e){if(S){if(C.running&&!S.fini&&S.carte<=0)S.J.souris(S.s,t,x,y,AM);return}
      if(!G||G.over||!C.running){DRAG=null;return}var T=G.T[0],tact=e&&e.pointerType==='touch';
      if(!tact){G.mx=x;G.my=y}else G.mx=-1;
      if(G.carte>0){if(t==='down'&&G.pt>.4)G.carte=.001;return}
      if(t==='move'){if(DRAG){DRAG.x=x;DRAG.y=y;if(!DRAG.moved&&Math.hypot(x-DRAG.sx,y-DRAG.sy)>LY.cs*.3){DRAG.moved=true;T.sel=DRAG.o.a}}
        if(!tact){var i0=cellAt(x,y),cu=DRAG&&DRAG.moved?'grabbing':G.choix?([0,1,2].some(function(i){return inR(carteChoix(i),x,y)})||inR(passe(),x,y)?'pointer':''):G.rec?(RK.some(function(m,i){return inR(recBtn(i),x,y)&&canCraft(T,m)})||inR(closeR(),x,y)?'pointer':''):G.upg?([0,1,2,3].some(function(i){return inR(upBtn(i),x,y)})||inR(closeR(),x,y)?'pointer':''):boutons().some(function(b){return b.o&&inR(b.r,x,y)})?'pointer':i0>=0&&T.g[i0]?'grab':'';if(C.cv.style.cursor!==cu)C.cv.style.cursor=cu}return}
      if(t==='up'){if(!DRAG)return;var D=DRAG;DRAG=null;if(T.g[D.o.a]!==D.o)return;if(!D.moved){T.sel=T.sel===D.o.a?-1:D.o.a;son('tick');return}
        var b=cellAt(x,y);if(b<0||T.g[b]===D.o)return;var r=move(T,D.o.a,b);if(r<0){say('Pas la place ici',0);son('lose');return}T.sel=T.g[r]?T.g[r].a:-1;son('pickup');return}
      if(t!=='down'||e&&e.button)return;
      if(G.choix){for(var q=0;q<3;q++)if(inR(carteChoix(q),x,y)){act(C,'c:'+q);return}if(inR(passe(),x,y))act(C,'c:-1');return}
      if(G.rec){recClick(C,x,y);return}if(G.upg){upgClick(C,x,y);return}
      var bs=boutons();for(var k=0;k<bs.length;k++)if(inR(bs[k].r,x,y)){G.bp={k:bs[k].k,t:G.pt};act(C,bs[k].k);return}
      var i=cellAt(x,y);if(i<0||!T.g[i]){if(y<LY.fic[1]||!LY.v&&x<LY.fic[0])T.sel=-1;return}
      DRAG={o:T.g[i],sx:x,sy:y,x:x,y:y,moved:false}},
    step:function(C,dt){if(S){pasMini(C,dt);return}step(C,dt);if(G&&G.x2&&!G.over)step(C,dt)},
    draw:function(C){if(panneau==='menu'||panneau==='niveaux')return;if(S)dessineMini(C);else draw(C)},
    close:function(C){stopDemo();G=null;P=null;S=null;panneau='';sansRegle();retour(C,false)}
  });
  window.addEventListener('resize',function(){if(CP&&PP.cur()===ID&&!S&&LY){LY=null;layout(CP)}});
  /* pour les tests et les réglages */
  PP.gardeSim={film:function(th,L,hp){var o=optDemo(th);o.D.hp=hp;var p=neufDemo(o,L);p.G.T.forEach(function(T){T.luck=8;T.gold=900});return {jeu:p,pas:function(dt){robotDemo(p,dt,.4)},peint:function(g){avec(p,function(){g.fillStyle=THEME[palier()].bg;g.fillRect(0,0,960,540);drawBoard(g)})}}},
    etat:function(){return {G:G,LY:LY,S:S,diff:diff}},person:person,terr:terr,summon:summon,fuse:fuse,bot:bot,stepWorld:stepWorld,enemy:enemy,U:U,hpOf:hpOf,LUCK:LUCK,niveau:niveau,place:place,boutons:boutons,fin:function(w){G.pic=20;G.tb=10;finish(CP,w)},
    /* joue une partie entière sans image, avec un robot à la place du joueur */
    simule:function(o,dt,v,max){var p=neufDemo(o,{v:false,cs:44,ox:0,oy:0}),t=0;while(!p.G.over&&t<max){robotDemo(p,dt,v);t+=dt}var g=p.G;return {win:!!g.win,over:g.over,pic:g.pic,tb:g.tb,w:g.w,t:t,score:g.score||0}},
    opt:function(k,d){var a=diff;diff=d;var o=opt(k);diff=a;o.carte=0;return o},optNiv:function(d,n,hp){var L=niveau(d,n);return {kind:'niv',L:L,d:d,n:n,D:{hp:hp,k:L.k},th:L.th,lim:L.lim,nv:L.nv,ally:L.k==='s'?null:'bot'}}};
})();
