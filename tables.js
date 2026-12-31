/* Pixel Pause — ce que Blackjack, Poker, La Roue et Roulette russe ont en commun (31/12/2026), par-dessus grilles.js et terrain.js :
   la réserve de jetons, les cartes, les jetons, les boutons dessinés, le déroulé d'une partie et la table en salon.

   PP_TABLES.jeu(d) crée un jeu. d reprend les réglages de PP_GRILLES et ajoute :
     fait(quoi, x, live) → p     p.T = la table (ce que tout le monde partage), p.titre, p.regle, p.c
     avance(T, dt)               fait vivre la table (robots, donne, chronos) : seulement chez le chef ou en solo
     agir(T, i, a, x)            le joueur i fait l'action a
     vue(T, id)                  ce qu'un joueur a le droit de voir (copie), pour le salon
     peint(p, g, W, H, nu)       dessine ; les boutons s'ajoutent avec bouton(p, …)
     effet(p, e)                 un événement de T.ev vient d'arriver : son, annonce
     etoiles(p), stats(p), rate(p), bilan(C, p, quoi, k), table(m) → T (salon), part(T, i) (quelqu'un quitte)
   Une table T : j = les places {id, n, st (jetons), hors (jetons gardés hors de la table), bot}, ev/en = événements, v = version, fin = {ok, …} quand c'est terminé.
   Jetons virtuels seulement, aucun argent réel : les zgegcoins achetés sur la page Soutenir ne se misent pas. */
window.PP_TABLES=(function(){
  'use strict';
  var Q=PP_GRILLES,X=PP_TERRAIN,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,eo=U.eo,net=PP.net,HB=X.HB,TAU=Math.PI*2;

  /* ---------- la réserve : jetons gratuits, ou zgegcoins gagnés sur le site ---------- */
  function ZG(){return PP.text('cs-cur')==='zg'}
  var BANK={zg:ZG,nom:function(){return ZG()?'zgegcoins':'jetons'},
    get:function(){if(ZG())return PP.zg.libre();if(!PP.store('cs-init')){PP.store('cs-init',1);PP.store('cs-chips',1000)}return Math.max(0,Math.round(PP.store('cs-chips')))},
    set:function(v){v=Math.max(0,Math.round(v));if(ZG()){PP.store('zg',v+PP.zg.achetes());PP.zg.refresh();return}PP.store('cs-chips',v)},
    add:function(d){if(d)BANK.set(BANK.get()+d)},
    /* de quoi jouer : à sec, on repart avec 1000 jetons gratuits */
    plein:function(min){if(BANK.get()>=min)return;if(ZG()){PP.text('cs-cur','');PP.toast('Pas assez de zgegcoins : tu joues avec les jetons gratuits','warn');if(BANK.get()>=min)return}BANK.set(1000);PP.toast('1000 jetons gratuits, offerts par la maison','ok')},
    /* les jetons donnés par un pouvoir d'admin ne comptent pas dans le record */
    record:function(C){var n=BANK.get()-PP.store('cs-adm');if(!ZG()&&n>0)C.best('chips',n)}};

  /* ---------- cartes : {r: 2 à 14 (15 = joker), s: 0 pique, 1 cœur, 2 carreau, 3 trèfle, id} ; x = cachée ---------- */
  var RN={11:'V',12:'D',13:'R',14:'A'},ROU='#d3301b',NOI='#1b1815',CID=1;
  var PIP={2:[[0,-1],[0,1]],3:[[0,-1],[0,0],[0,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]],7:[[-1,-1],[1,-1],[0,-.5],[-1,0],[1,0],[-1,1],[1,1]],8:[[-1,-1],[1,-1],[0,-.5],[-1,0],[1,0],[0,.5],[-1,1],[1,1]],9:[[-1,-1],[1,-1],[-1,-.34],[1,-.34],[0,0],[-1,.34],[1,.34],[-1,1],[1,1]],10:[[-1,-1],[1,-1],[0,-.67],[-1,-.34],[1,-.34],[-1,.34],[1,.34],[0,.67],[-1,1],[1,1]]};
  function paquet(n,o){var d=[],k,s,r,i;o=o||{};for(k=0;k<(n||1);k++){for(s=0;s<4;s++)for(r=o.min||2;r<=14;r++)d.push({r:r,s:s,id:CID++});for(i=0;i<(o.jok||0);i++)d.push({r:15,s:i%4,id:CID++})}return U.mel(Math.random,d)}
  function rang(r){return RN[r]||String(r)}
  function L2(fr,en){return PP.lang&&PP.lang!=='fr'?en:fr}
  function lettre(r){return L2(rang(r),{11:'J',12:'Q',13:'K'}[r]||rang(r))}
  function enseigne(g,s,x,y,r,c){c=c||(s===1||s===2?ROU:NOI);if(s===1){Q.coeur(g,x,y,r*.92,c);return}g.fillStyle=c;
    if(s===2){g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+r*.3,y-r*.35,x+r*.78,y);g.quadraticCurveTo(x+r*.3,y+r*.35,x,y+r);g.quadraticCurveTo(x-r*.3,y+r*.35,x-r*.78,y);g.quadraticCurveTo(x-r*.3,y-r*.35,x,y-r);g.fill();return}
    if(s===0){g.save();g.translate(x,y-r*.12);g.scale(1,-1);Q.coeur(g,0,0,r*.86,c);g.restore()}else{circ(g,x,y-r*.48,r*.42,c);circ(g,x-r*.5,y+r*.2,r*.42,c);circ(g,x+r*.5,y+r*.2,r*.42,c);circ(g,x,y+r*.05,r*.25,c)}
    g.beginPath();g.moveTo(x-r*.09,y);g.quadraticCurveTo(x-r*.06,y+r*.72,x-r*.36,y+r*.95);g.lineTo(x+r*.36,y+r*.95);g.quadraticCurveTo(x+r*.06,y+r*.72,x+r*.09,y);g.fill()}
  function couronne(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.moveTo(x-r,y+r*.55);g.lineTo(x-r,y-r*.45);g.lineTo(x-r*.45,y+r*.02);g.lineTo(x,y-r*.7);g.lineTo(x+r*.45,y+r*.02);g.lineTo(x+r,y-r*.45);g.lineTo(x+r,y+r*.55);g.fill()}
  /* une carte dont le coin est en x, y ; w = largeur, la hauteur vaut 1,4 × w */
  function carte(g,c,x,y,w){var h=w*1.4,q=Math.max(4,w*.1),j,col=c&&(c.s===1||c.s===2)?ROU:NOI;box(g,x+w*.03,y+w*.05,w,h,q,'rgba(0,0,0,.24)');
    if(!c||c.x){box(g,x,y,w,h,q,'#fbf8f1');box(g,x+w*.06,y+w*.06,w*.88,h-w*.12,q*.7,'#c42a12');g.save();U.rr(g,x+w*.06,y+w*.06,w*.88,h-w*.12,q*.7);g.clip();g.fillStyle='rgba(255,255,255,.13)';var e=w*.22;for(var i=-3;i<10;i++){g.beginPath();g.moveTo(x+i*e,y);g.lineTo(x+i*e+e*.45,y);g.lineTo(x+i*e+e*.45-h*.5,y+h);g.lineTo(x+i*e-h*.5,y+h);g.fill()}g.restore();circ(g,x+w/2,y+h/2,w*.2,'#fbf8f1');big(g,'P',x+w/2,y+h/2,w*.26,'#c42a12');return}
    box(g,x,y,w,h,q,'#fbf8f1');
    if(c.r===15){big(g,'JOKER',x+w/2,y+h*.2,w*.27,'#8a4bd8');Q.etoile(g,x+w/2,y+h*.58,w*.32,'#8a4bd8');Q.etoile(g,x+w/2,y+h*.58,w*.19,'#f3c623');return}
    var pt=w<56,z=pt?w*.5:w*.3;big(g,lettre(c.r),x+w*(pt?.32:.19),y+h*(pt?.24:.145),z,col,w*(pt?.5:.3));
    if(pt){enseigne(g,c.s,x+w*.58,y+h*.66,w*.3);return}
    enseigne(g,c.s,x+w*.19,y+h*.32,w*.105);
    var cx=x+w*.6,cy=y+h*.52;if(c.r===14)enseigne(g,c.s,cx-w*.04,cy,w*.31);
    else if(c.r>10){box(g,x+w*.37,y+h*.12,w*.53,h*.77,q*.6,c.r===11?'#dfe9f5':c.r===12?'#f7dfe3':'#f8ebc6');couronne(g,x+w*.635,y+h*.27,w*(c.r===11?.1:.15),c.r===11?'#2f6fb8':c.r===12?'#c2477f':'#e0a800');big(g,lettre(c.r),x+w*.635,y+h*.53,w*.46,col);enseigne(g,c.s,x+w*.635,y+h*.77,w*.12)}
    else{var l=PIP[c.r],rp=w*(c.r>8?.085:c.r>6?.095:.11);for(j=0;j<l.length;j++)enseigne(g,c.s,cx+w*.05+l[j][0]*w*.17,cy+l[j][1]*h*.34,rp)}}
  /* une carte de la partie : elle arrive du sabot, glisse à sa place et se retourne quand on la découvre */
  function pose(p,g,c,x,y,w,o){o=o||{};var k=c.id,e=p.pos[k];if(!e)e=p.pos[k]={x:o.dx!=null?o.dx:p.W-70,y:o.dy!=null?o.dy:-90,w:w,f:c.x?0:1,neuf:1};var a=Q.calme()?1:1-Math.exp(-p.dd*13);e.x+=(x-e.x)*a;e.y+=(y-e.y)*a;e.w+=(w-e.w)*a;e.f+=((c.x?0:1)-e.f)*Math.min(1,a*1.1);if(Math.abs(e.f-(c.x?0:1))<.02)e.f=c.x?0:1;e.vu=p.h;
    var r=Math.abs(e.f*2-1),yy=e.y-(1-r)*12;if(o.gris)g.globalAlpha*=.42;
    if(r>.98)carte(g,e.f<.5?null:c,e.x,yy,e.w);else{g.save();g.translate(e.x+e.w/2,yy);g.scale(Math.max(.03,r),1);carte(g,e.f<.5||c.x?null:c,-e.w/2,0,e.w);g.restore()}
    if(o.gris)g.globalAlpha/=.42;if(o.or){U.rr(g,e.x-2,yy-2,e.w+4,e.w*1.4+4,e.w*.12);g.strokeStyle=CO.Y;g.lineWidth=4;g.stroke()}}

  /* ---------- jetons ---------- */
  var JC=[[1000,'#1b1815'],[500,'#7a3fb0'],[100,'#2b6fb8'],[50,'#1f9d5a'],[25,'#c98a00'],[0,'#d3301b']];
  function jetonC(v){return JC.filter(function(x){return v>=x[0]})[0][1]}
  function court(v){return v>=1e6?(v/1e6).toFixed(1).replace('.0','').replace('.',',')+' M':v>=10000?Math.floor(v/1000)+' k':String(v)}
  function jeton(g,x,y,r,c,t){circ(g,x,y+r*.12,r,'rgba(0,0,0,.28)');circ(g,x,y,r,c);g.strokeStyle='#fbf8f1';g.lineWidth=r*.2;for(var i=0;i<6;i++){g.beginPath();g.arc(x,y,r*.88,i*TAU/6-.2,i*TAU/6+.2);g.stroke()}circ(g,x,y,r*.66,'rgba(255,255,255,.16)');if(t)big(g,t,x,y,r*.68,'#fff',r*1.15)}
  /* une petite pile, avec sa valeur à droite (ou dessous) */
  function pile(g,x,y,v,r,al){if(!v)return;var n=v>=500?4:v>=100?3:v>=50?2:1,i,c=jetonC(v);for(i=0;i<n;i++)jeton(g,x,y-i*r*.26,r,c);var t=court(v);g.font='400 '+Math.round(r*1.35)+'px Anton, Impact, sans-serif';var w=g.measureText(t).width;if(al==='bas'){box(g,x-w/2-8,y+r+5,w+16,r*1.5,6,'rgba(20,18,16,.72)');big(g,t,x,y+r+5+r*.74,Math.round(r*1.2),'#fff')}else big(g,t,x+r+8+w/2,y-n*r*.1,Math.round(r*1.35),'#fff')}

  /* ---------- la salle : tapis, bandeau, boutons ---------- */
  function tapis(g,W,H,c,t){g.fillStyle=c;g.fillRect(0,0,W,H);g.save();g.globalAlpha=.055;for(var i=0;i<12;i++){var y=((i*137+(t||0)*9)%(H+160))-80;enseigne(g,i%4,(i*211+70)%W,y,44+i%3*16,'#fff')}g.restore()}
  function bouton(p,g,x,y,w,h,t,fn,o){o=o||{};var off=!!o.off,hov=!off&&p.mx>=x&&p.mx<=x+w&&p.my>=y&&p.my<=y+h&&!Q.tactile(),c=o.c||'#1b1815',kb=o.k&&!Q.tactile()&&!o.sub?KN[o.k[0]]:'';
    if(!off)box(g,x,y+4,w,h,11,'rgba(0,0,0,.35)');box(g,x,y+(hov?-1:0),w,h,11,off?'rgba(20,18,16,.45)':hov?Q.nuance(c,.16):c);if(o.sel){U.rr(g,x+1.5,y+1.5,w-3,h-3,10);g.strokeStyle=CO.Y;g.lineWidth=3;g.stroke()}
    var sb=o.sub||'',tc=off?'rgba(255,255,255,.55)':o.tc||'#fff';if(sb){lab(g,t,x+w/2,y+h/2-10,o.z||21,tc,'center',w-16);lab(g,sb,x+w/2,y+h/2+15,15,tc,'center',w-14)}else lab(g,t,x+w/2-(kb==='Espace'?24:0),y+h/2+1,o.z||22,tc,'center',w-(kb==='Espace'?76:kb?50:16));
    if(kb&&w>=110){g.globalAlpha=off?.35:.6;lab(g,kb,x+w-10,y+h-13,13,tc,'right');g.globalAlpha=1}if(!off)p.ui.push({x:x,y:y,w:w,h:h,fn:fn,k:o.k})}
  var KN={Space:'Espace',KeyH:'H',KeyS:'S',KeyD:'D',KeyP:'P',KeyF:'F',KeyC:'C',KeyR:'R',KeyT:'T'};
  function zone(p,x,y,w,h,fn,k){p.ui.push({x:x,y:y,w:w,h:h,fn:fn,k:k})}
  function dit(p,t,c,s){p.mots=[{s:t,c:c||'#fff',t:1.5,a:0,z:s}]}
  function mots(p,g,W,H,x,y){p.mots.forEach(function(m){g.globalAlpha=cl(m.t*4);U.at(g,x==null?W/2:x,y||H/2,U.bo(m.a/.22),function(){var z=m.z||40;g.font='400 '+z+'px Anton, Impact, sans-serif';var s=Q.trad(m.s),w=Math.min(W-30,g.measureText(s).width+z*1.2);box(g,-w/2,-z*.8,w,z*1.6,13,'rgba(20,18,16,.94)');big(g,s,0,0,z,m.c,w-24)});g.globalAlpha=1})}
  /* les jetons à miser : l = valeurs, m = mise en cours, max = réserve, f(mise) */
  function mise(p,g,x,y,W2,l,m,max,min,f,r){var n=l.length,e=W2/n;r=r||Math.min(30,e*.43);l.forEach(function(v,i){var cx=x+e*(i+.5),off=m+v>max;g.globalAlpha=off?.32:1;jeton(g,cx,y,r*(p.mx>cx-r&&p.mx<cx+r&&p.my>y-r&&p.my<y+r&&!off?1.08:1),jetonC(v),court(v));g.globalAlpha=1;zone(p,cx-e/2,y-r-6,e,r*2+12,function(){PP.sfx.play('ui');f(m+v>max?Math.max(m,max):m+v)},['Digit'+(i+1)])})}
  /* jetons gratuits ou zgegcoins : seulement sur une table libre, entre deux coups */
  function monnaie(p,g,x,y,w,h){if(!p.reserve||p.salon||p.nu)return;var z=ZG();bouton(p,g,x,y,w,h||40,z?'Zgegcoins':'Jetons gratuits',function(){PP.text('cs-cur',z?'':'zg');if(BANK.get()<20){PP.text('cs-cur','');PP.toast('Il te faut au moins 20 zgegcoins gagnés sur le site','warn');BANK.plein(20)}else if(!z)PP.toast('Tu mises tes zgegcoins : ce que tu perds est perdu. Ceux que tu as achetés ne se misent pas.','warn');var j=p.T.j[p.loc[0]];j.st=p.lst=BANK.get();j.mise=Math.min(j.mise||0,j.st);p.T.v++},{z:17,c:z?'#7a3fb0':'#3a342c'})}
  /* les places autour d'une table ovale, la place i0 en bas : [[x, y], …] */
  function autour(n,i0,cx,cy,rx,ry){var l=[];for(var i=0;i<n;i++){var a=Math.PI/2+(i-i0)*TAU/n;l.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,a])}return l}
  function ovale(g,cx,cy,rx,ry,c){g.save();g.translate(cx,cy);g.scale(1,ry/rx);circ(g,0,14,rx+22,'rgba(0,0,0,.25)');circ(g,0,0,rx+22,'#5a3a22');circ(g,0,0,rx+13,'#7d5433');circ(g,0,0,rx,c);ring(g,0,0,rx*.88,'rgba(255,255,255,.16)',3);g.restore()}

  /* ---------- la table ---------- */
  function table(o){return Object.assign({v:1,en:0,ev:[],j:[],t:0,ph:'',vit:1,fin:null},o)}
  function ev(T,k,i,x){T.ev.push({n:++T.en,k:k,i:i==null?-1:i,x:x});if(T.ev.length>8)T.ev.shift();T.v++}
  function place(id,n,st,o){return Object.assign({id:id,n:n,st:st,st0:st},o)}
  function copie(T){return JSON.parse(JSON.stringify(T))}
  function partie(o){var p={ph:'carte',ct:2.6,t:0,h:0,dd:.016,live:true,c:'#1f6b47',titre:'',regle:'',mots:[],ui:[],pos:{},mx:-1,my:-1,loc:[0],en:0,W:960,H:540};for(var k in o)p[k]=o[k];return p}
  function moi(p){return p.loc.length?p.loc[0]:-1}

  function jeu(d){
    var ID=d.id,S=null,CC=null,HO=null,A,px=d.px,NB=d.mondes.length*d.pm;
    if(PP.pouv)PP.pouv.act(ID,{jetons:function(){BANK.get();PP.store('cs-chips',PP.store('cs-chips')+10000);PP.store('cs-adm',PP.store('cs-adm')+10000);if(S&&S.reserve&&!ZG()&&S.loc.length&&(!S.salon||net.isHost)){S.T.j[S.loc[0]].st+=10000;S.lst+=10000;S.T.v++}}});
    function taille(C){var v=Q.droit(),W=v?540:960,H=v?900:540;if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
    function joue(p,i,a,x){if(p.salon&&!net.isHost)net.send({t:px+'-a',n:p.sn,a:a,x:x});else d.agir(p.T,i,a,x)}
    function suit(p){var T=p.T;if(!T)return;T.ev.forEach(function(e){if(e.n>p.en){p.en=e.n;d.effet(p,e)}});
      if(p.reserve&&p.live&&p.loc.length){var j=T.j[p.loc[0]];var s=j&&j.st+(j.hors||0);if(j&&p.lst!=null&&s!==p.lst){BANK.add(s-p.lst);BANK.record(CC)}if(j)p.lst=s}}
    function pas(p,dt){p.t+=dt;p.h+=dt;p.dd+=dt;for(var i=p.mots.length-1;i>=0;i--){p.mots[i].t-=dt;p.mots[i].a+=dt;if(p.mots[i].t<=0)p.mots.splice(i,1)}
      if(p.ph==='carte'){if(p.t>=p.ct){p.ph='jeu';p.t=0;if(p.live)PP.sfx.play('go')}return}
      if(!p.T)return;if(p.salon&&!net.isHost){if(p.T.t>0)p.T.t-=dt;suit(p);return}
      if(p.ph==='jeu'){d.avance(p.T,dt*(p.vit||1),p);suit(p);if(p.T.fin&&!p.salon){p.ph='finit';p.t=0}return}
      if(p.t>(d.attenteFin||1.9)&&!p.clos){p.clos=1;if(p.fin)p.fin(p)}}
    function peint(p,g,W,H,nu){p.W=W;p.H=H;p.ui=[];p.nu=nu;g.globalAlpha=1;if(p.T)d.peint(p,g,W,H,nu);else{tapis(g,W,H,p.c,p.h);lab(g,'On attend les jetons de tout le monde',W/2,H/2,24,'#fff','center',W-60)}p.dd=0;
      if(nu)return;if(p.ph==='finit'&&p.t>.5&&!p.clos){var a=d.annonce(p);Q.bande(g,W,H,cl((p.t-.5)/.22),p.T.fin.ok?p.c:CO.K,a[0],a[1]||'')}
      if(p.ph==='carte'){p.ui=[];Q.annonce(g,W,H,{t:p.t,ct:p.ct,c:p.c,titre:p.titre,regle:p.regle,motif:function(g){tapis(g,W,H,p.c,p.h*6)}})}}
    function part(C,mk,fin){CC=C;A.lance(C,function(){S=mk();S.C=C;S.fin=fin;if(S.reserve)S.lst=S.T.j[S.loc[0]].st;taille(C);C.keysText(d.touches(S))})}
    function niveauP(L,live){var p=d.fait('niveau',L,live);p.L=L;p.c=L.c;p.titre=L.boss?L.rob:'Niveau '+(L.n0+1);return p}
    function fiche(n){var L=d.niveau(n);L.n0=n;return L}
    function jouer(C,n){part(C,function(){return niveauP(fiche(n),true)},function(p){A.finNiveau(C,n,p.T.fin.ok?d.etoiles(p):0,Q.stats(d.stats(p)),d.rate(p))})}
    function autre(q){return function(C,k){part(C,function(){return d.fait(q,k,true)},function(p){var b=d.bilan(C,p,q,k);if(b.v)C.win();A.ecran(C,b.t,b.h+A.liens(),b.b||'Rejouer',null,b.ok)})}}
    function film(q,x){var p=q==='niveau'?niveauP(fiche(x),false):d.fait(q,x,false),fin=0;p.live=false;p.ph='jeu';p.t=0;p.reserve=false;p.fin=function(){fin=1};p.T.j.forEach(function(j){if(!j.bot)j.bot=.6});for(var i=0;i<(q==='niveau'?20:d.avanceF||40);i++)pas(p,1/15);return {p:p,pas:function(dt){pas(p,dt);return fin||p.h>70},peint:function(g){peint(p,g,960,540,1)}}}

    /* ---------- salon : le chef tient la table, chacun reçoit ce qu'il a le droit de voir ---------- */
    function lanceSalon(C,R){var l=net.players.slice(0,d.max);if(l.length<2){A.attente(C);PP.toast('Il faut être au moins 2','warn');return}
      HO={n:(HO?HO.n:0)+1,R:Object.assign({},R),ids:l.map(function(p){return p.id}),noms:l.map(function(p){return p.name}),b:{},t0:PP.temps(),env:-1};net.all({t:px+'-go',n:HO.n,R:HO.R,ids:HO.ids,noms:HO.noms,w:Math.floor(Math.random()*d.mondes.length)})}
    function hotePas(C){var h=HO,p=S;if(!h||!net.isHost||!p||!p.salon)return;var now=PP.temps();
      if(!p.T){if(p.ph==='carte')return;var ok=h.ids.every(function(i){return h.b[i]!=null||net.slot(i)<0});if(h.R.jet==='res'&&!ok&&now-h.t0<7000)return;
        var T=d.table(h.R,h.ids.map(function(i,k){var v=h.R.jet==='res'?h.b[i]||1000:1000;return place(i,h.noms[k],v)}));T.salon=1;p.T=T;return}
      var T1=p.T;T1.j.forEach(function(j,i){if(!j.bot&&!j.parti&&net.slot(j.id)<0){j.parti=1;d.part(T1,i);T1.v++}});
      if(T1.v!==h.env){h.env=T1.v;net.players.forEach(function(q){if(q.id!==net.me.id)net.to(q.id,{t:px+'-s',n:h.n,R:h.R,T:d.vue(T1,q.id)})})}
      if(T1.fin&&!h.t1)h.t1=now+3200;if(T1.fin&&now>h.t1){HO={n:h.n};net.all({t:px+'-fin',l:T1.j.filter(function(j){return !j.bot}).map(function(j){return {id:j.id,n:j.n,k:h.R.jet==='res'?j.st-j.st0:j.st}})})}}
    function spect(C,m){var p=S=partie({salon:1,sn:m.n,R:m.R,titre:d.salon.modes[m.R.m][0],T:null,loc:[]});p.C=C;p.ph='jeu';p.c=d.mondes[0].c;taille(C);A.mancheSalon(C)}
    function recoit(C,m,from){CC=C;var p=S,h=HO,i;
      if(net.isHost&&h&&p&&p.salon){var f=from==='host'?net.me.id:from;if(m.t===px+'-b'&&h.ids&&h.b[f]==null)h.b[f]=Math.max(10,Math.min(1e6,Math.round(+m.v)||1000));
        if(m.t===px+'-a'&&p.T&&!p.T.fin&&m.n===h.n){i=p.T.j.map(function(j){return j.id}).indexOf(f);if(i>=0&&typeof m.a==='string')d.agir(p.T,i,m.a,m.x)}}
      if(from!=='host'&&!net.isHost)return;
      if(m.t===px+'-go'&&m.ids&&m.R&&d.salon.modes[m.R.m]){var k=m.ids.indexOf(net.me.id),D=d.salon.modes[m.R.m];p=S=partie({salon:1,sn:m.n,R:m.R,titre:D[0],regle:k<0?'La table est pleine, tu regardes la partie':D[1],c:d.mondes[m.w%d.mondes.length].c,ct:3,loc:k<0?[]:[k],reserve:m.R.jet==='res',T:null});p.C=C;
        if(p.reserve&&k>=0){BANK.plein(20);net.send({t:px+'-b',v:Math.min(d.plafond||1e6,BANK.get())})}taille(C);C.keysText(d.touches(p));A.mancheSalon(C);return}
      if(m.t===px+'-s'&&!net.isHost&&m.T){if(!p||!p.salon||p.sn!==m.n){spect(C,m);p=S;p.en=m.T.en}var t0=!p.T;p.T=m.T;if(p.ph==='carte'){p.ph='jeu';p.t=0}if(t0&&p.loc.length)p.lst=p.reserve?p.T.j[p.loc[0]].st0:null;suit(p);return}
      if(m.t===px+'-fin'&&m.l){var l=m.l.sort(function(a,b){return b.k-a.k}),eg=l.length>1&&l[0].k===l[1].k,ga=!eg&&l[0].id===net.me.id,res=p&&p.R&&p.R.jet==='res';S=null;if(ga)C.win();
        if(net.isHost&&PP.soiree&&!eg)PP.soiree.add([l[0].n]);A.attente(C,eg?'Égalité !':ga?'Tu gagnes la partie !':l[0].n+' gagne la partie !',PP.podium(l.map(function(x){return {id:x.id,n:x.n,k:x.k,t:(res&&x.k>0?'+':'')+Q.fr(x.k)+' jetons'}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}

    A=Q(Object.assign({},d,{niveau:fiche,jouer:jouer,rapide:autre('rapide'),mini:autre('mini'),film:film,recoit:recoit,vide:function(){S=null;if(HO)HO={n:HO.n}},salon:Object.assign({lance:lanceSalon},d.salon)}));
    d.A=A;
    A.def({
      key:function(C,c,on,e){var p=S;if(!on||!p||!C.running||e&&(e.ctrlKey||e.metaKey))return;if(c==='Enter'||c==='NumpadEnter')c='Space';if(p.ph==='carte'){if(c==='Space'&&!p.salon&&p.t>.4)p.ct=Math.min(p.ct,p.t+.18);return}for(var i=p.ui.length-1;i>=0;i--){var b=p.ui[i];if(b.k&&b.k.indexOf(c)>=0){b.fn();return}}},
      mouse:function(C,t,x,y,e){var p=S;if(!p)return;p.mx=x;p.my=y;if(t!=='down'||e&&e.button||!C.running)return;if(p.ph==='carte'){if(!p.salon&&p.t>.4)p.ct=Math.min(p.ct,p.t+.18);return}for(var i=p.ui.length-1;i>=0;i--){var b=p.ui[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.fn();return}}},
      step:function(C,dt){if(S){taille(C);pas(S,dt)}if(HO&&HO.ids)hotePas(C)},
      draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;var c=C.cv,p=S;if(p){peint(p,C.g,C.W,C.H);var s=p.ui.some(function(b){return p.mx>=b.x&&p.mx<=b.x+b.w&&p.my>=b.y&&p.my<=b.y+b.h})&&C.running?'pointer':'';if(c.style.cursor!==s)c.style.cursor=s}else tapis(C.g,C.W,C.H,'#1b1815',0)}});
    PP[ID]={etat:function(){return S},hote:function(){return HO},niveau:fiche,niveauP:niveauP,fait:d.fait,film:film,peint:peint,pas:pas,joue:joue,NB:NB,d:d};
    d.joue=joue;return A}

  /* le bandeau : titre, étiquette au centre, et les jetons du joueur à droite */
  function haut(p,g,W,c,dr){X.haut({titre:p.titre,salon:0},g,W,c,dr)}
  function etoilesN(p,n,t){return {e:n,t:t}}
  return {jeu:jeu,BANK:BANK,paquet:paquet,rang:rang,L2:L2,enseigne:enseigne,carte:carte,pose:pose,jeton:jeton,jetonC:jetonC,court:court,pile:pile,tapis:tapis,bouton:bouton,zone:zone,mise:mise,monnaie:monnaie,autour:autour,ovale:ovale,table:table,ev:ev,place:place,copie:copie,partie:partie,moi:moi,dit:dit,mots:mots,haut:haut,etoilesN:etoilesN,HB:HB,
    jetonsSalon:{k:'jet',l:'Jetons',v:[['egal','1000 chacun'],['res','Ta réserve']]},
    ICO:{table:'<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><g class="r"><rect x="6" y="4" width="13" height="19" rx="2"/><rect class="n" x="9" y="8" width="7" height="11" rx="1"/></g><g class="t"><rect x="16" y="6" width="12" height="18" rx="2"/></g></svg>',jeton:'<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><g class="r"><path fill-rule="evenodd" d="M16 2a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm0 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"/><path class="n" d="M14.500 2h3v5h-3zM14.500 21h3v5h-3zM4 12.500h5v3H4zM23 12.500h5v3h-5z"/></g><circle cx="16" cy="14" r="4"/></svg>',
      robs:function(n){return '<svg class="ic-r" viewBox="0 0 32 28" aria-hidden="true">'+(n===2?[4,18]:[0.5,11.5,22.500]).map(function(x,i){return '<g style="--i:'+i+'"><rect x="'+x+'" y="9" width="'+(n===2?11:9)+'" height="12" rx="2"/><path d="M'+(x+(n===2?4.7:3.7))+' 5h1.600v4h-1.600z"/><rect class="n" x="'+(x+1.8)+'" y="12.500" width="2" height="3"/><rect class="n" x="'+(x+(n===2?7.2:5.2))+'" y="12.500" width="2" height="3"/></g>'}).join('')+'</svg>'}}};
})();
