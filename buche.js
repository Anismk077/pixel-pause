/* Pixel Pause — Bûche (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; records et têtes : action.js.
   Une cible ronde tourne, on plante des couteaux dedans depuis le bas, sans toucher ceux qui y sont déjà. Rayon de base : 100 unités. r = les règles :
     vi vitesse, pre (couteaux déjà plantés), chg (change de sens), bal (la cible se balance), acc (accélère et freine), fer (plaques de métal), nuit, tps (temps par cible), pet (la cible rapetisse), pom (pommes)
   genre : 'passe' (p.nb cibles, 3 vies), 'loin' (le plus de couteaux), 'temps' (le plus en p.lim secondes), 'course' (le premier à finir p.nb cibles). Dans 'temps' et 'course', une erreur fait seulement attendre. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,X=PP_ACTION,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,PI2=Math.PI*2,VOL=.09,LAR=.17;
  var DIF=T.dif([{t:'La cible tourne doucement',v:.8,m:0,s:.35},{t:'Elle tourne plus vite',v:1.05,m:1,s:.6},{t:'Vite, avec déjà des couteaux dedans',v:1.3,m:2,s:.82},{t:'Un éclair, et presque pas de place',v:1.55,m:4,s:.97}]);
  var WO=[{n:'La forêt',c:'#2c8f56',s:'foret',o:'bois',t:'Plante tous les couteaux sans toucher les autres',r:{}},
    {n:'La ferme',c:'#8a6a1c',s:'desert',o:'bois',t:'Nouveau : des couteaux déjà plantés',r:{pre:2}},
    {n:'Le verger',c:'#3f8f2e',s:'champi',o:'past',t:'Nouveau : la cible change de sens',r:{chg:1}},
    {n:'La plage',c:'#1c86a8',s:'mer',o:'past',t:'Nouveau : la cible se balance',r:{bal:1}},
    {n:'La fromagerie',c:'#b8860c',s:'ville',o:'from',t:'Nouveau : elle accélère et elle freine',r:{acc:1}},
    {n:'L\'usine',c:'#566377',s:'usine',o:'roue',t:'Nouveau : le métal renvoie les couteaux',r:{fer:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',o:'bois',t:'Nouveau : la cible ne s\'éclaire que par éclairs',r:{nuit:1}},
    {n:'Le stade',c:'#b03a2a',s:'fete',o:'donut',t:'Nouveau : un temps limite pour chaque cible',r:{tps:1}},
    {n:'La confiserie',c:'#a8488c',s:'bonbon',o:'donut',t:'Nouveau : la cible rapetisse à chaque couteau',r:{pet:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',o:'boucl',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{fer:1,chg:1},{pet:1,acc:1},{nuit:1,bal:1},{tps:1,fer:1,pre:1},{bal:1,chg:1},{nuit:1,fer:1,acc:1}];
  var ORD=['nuit','fer','bal','pet','tps','chg','acc','pre'],REG={x:'Plante tous les couteaux sans toucher les autres',pre:'Des couteaux sont déjà plantés, évite-les',chg:'La cible change de sens sans prévenir',bal:'La cible se balance, attends qu\'elle passe au milieu',acc:'La cible accélère, puis elle freine',fer:'Le métal renvoie les couteaux',nuit:'La cible ne s\'éclaire que par éclairs',tps:'Chaque cible a son temps limite',pet:'La cible rapetisse à chaque couteau'},
    NOM={x:'À la volée',pre:'Déjà occupé',chg:'Demi-tour',bal:'Le balancier',acc:'Par à-coups',fer:'Blindage',nuit:'Dans le noir',tps:'Contre la montre',pet:'De plus en plus petit'};
  function cleR(r){return ORD.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>1&&M.r&&(i===8||i===10))Object.assign(r,WO[1+(i+w)%(w-1)].r);
    r.vi=.72+d*.55+(i%3)*.05;r.pre=(r.pre||0)+Math.round(d*1.6);r.n=5+Math.round(d*3.4)+i%3-(r.pet?1:0);r.pom=1;r.g=n*31+7;r.o=M.o;L.r=r;
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.nb=i===11?4:3;L.bot=.15+d*.75;delete r.tps;L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Finis '+L.nb+' cibles avant le robot';L.e=['Gagne le duel','Gagne avec 3 couteaux d\'avance','Gagne avec 8 couteaux d\'avance'];return L}
    L.nb=3;L.n=NOM[cleR(r)];L.but='Finis 3 cibles de '+r.n+' à '+(r.n+2)+' couteaux';L.e=['Finis les 3 cibles','Rate un seul couteau au plus','Ne rate aucun couteau'];return L}

  /* ---------- une cible ---------- */
  function ec(a,b){var d=Math.abs(a-b)%PI2;return d>Math.PI?PI2-d:d}
  function cible(p,j){var r=p.r,k=j.b,f=T.hasard((r.g||1)*77+k*13+3),dur=p.genre==='loin'||p.genre==='temps'?Math.min(1,k/14):0,c={t:0,a:f()*PI2,k:[],pom:[],fer:[],x:0,s:f()<.5?-1:1,R:1,ph:f()*6},i,a,e,ok,boss=p.genre==='loin'&&k%5===4;
    c.o=r.o||['bois','past','from','roue','donut','boucl'][k%6];c.r=Object.assign({},r);
    if(p.genre==='loin'||r.var){var V=['x','chg','acc','bal','fer','pet','nuit'];if(!r.fixe&&k>1){var z=V[Math.floor(f()*Math.min(V.length,2+k/2))];if(z!=='x')c.r[z]=1;if(boss)c.r[V[1+Math.floor(f()*4)]]=1}}
    c.n=(r.n||6)+(p.genre==='passe'||p.genre==='course'?Math.min(2,k):Math.round(dur*4)+(boss?2:0));c.boss=boss;c.v=(1.55*(r.vi||1))*(1+dur*.55)*(boss?1.12:1);
    function libre(a,m){return c.k.every(function(x){return ec(x,a)>m})&&c.fer.every(function(x){return ec(x[0],a)>x[1]+m*.6})}
    if(c.r.fer)for(i=0;i<1+Math.floor(f()*2);i++){a=f()*PI2;if(c.fer.every(function(x){return ec(x[0],a)>1.3}))c.fer.push([a,.26+f()*.16])}
    for(i=0;i<Math.round((r.pre||0)+dur*2);i++)for(e=0;e<20;e++){a=f()*PI2;if(libre(a,.42)){c.k.push(a);break}}
    c.pre=c.k.length;for(i=0;i<(r.pom||0);i++)for(e=0;e<20;e++){a=f()*PI2;if(libre(a,.3)&&c.pom.every(function(x){return ec(x,a)>.4})){c.pom.push(a);break}}
    c.res=c.n;if(c.r.tps)c.tm=c.tx=4+c.n*(1.25-(p.d0||0)*.3);j.c=c;j.neuf=.001}
  /* ce que la cible fera dans h secondes : son angle et son décalage */
  function vit(c,t){var r=c.r,v=c.v*c.s;if(r.acc)v*=.95+.85*Math.sin(t*1.9+c.ph);if(r.chg){var u=(t+c.ph)%5.4;v*=u<2.8?1:u<3.1?1-(u-2.8)/.15:u<5.1?-1:-1+(u-5.1)/.15}return v}
  function decal(c,t){return c.r.bal?Math.sin(t*1.7+c.ph)*105:0}
  function futur(c,h){return c.a+vit(c,c.t+h/2)*h}
  /* l'angle, sur la cible, du point touché par un couteau lancé au milieu ; null = à côté */
  function impact(c,a,x){var R=100*c.R,d=-x/R;if(Math.abs(d)>.86)return null;return Math.PI/2-Math.asin(d)-a}
  function etat(c,a,z){if(a==null)return 'cote';var m=LAR/c.R*(z||1);for(var i=0;i<c.fer.length;i++)if(ec(c.fer[i][0],a)<c.fer[i][1])return 'fer';for(i=0;i<c.k.length;i++)if(ec(c.k[i],a)<m*1.02)return 'couteau';return null}

  function place(c){for(var a=0;a<PI2;a+=.03)if(!etat(c,a,1.22))return true;return false}

  /* ---------- une partie ---------- */
  function lanceur(o){return Object.assign({b:0,h:0,pts:0,er:0,ok:1,vies:1,stun:0,vol:null,th:.6,cd:0,sec:0},o)}
  function mk(o,l){var p=T.partie(Object.assign({genre:'loin',r:{},ecl:[]},o));p.r=Object.assign({vi:1},p.r);if(!p.r.g)p.r.g=Math.floor(Math.random()*1e6);p.j=l.map(lanceur);p.j.forEach(function(j){cible(p,j)});
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};p.apres=function(dt){eclats(p,dt);p.j.forEach(function(j){j.neuf=Math.min(1,j.neuf+dt*3)})};p.dehors=function(){return p.ph==='finit'};
    p.annonceFin=function(){var a=p.j[0],b=p.j[1];return p.duo?['Joueur '+(p.ga+1)+' gagne !','']:p.genre==='course'&&b?[p.ok?'Tu gagnes !':b.nom+' gagne !',X.dit(a.h,['couteau','couteaux'])+' contre '+b.h]:p.genre==='passe'?[p.ok?'Bien visé !':WHY[p.why]||'Perdu',X.dit(a.er,['couteau raté','couteaux ratés'])]:[p.why==='temps'?'Temps écoulé !':WHY[p.why]||'Perdu',X.dit(p.pom?a.pts:a.h,p.pom?['pomme','pommes']:['couteau','couteaux'])]};p.ou=function(W,H){return [W/2,T.HB+(p.salon&&H>W?80:40)]};return p}
  var WHY={couteau:'Couteau contre couteau !',fer:'Ça rebondit !',cote:'À côté !',tps:'Trop lent !'};
  function lance(p,j){if(!j||!j.ok||j.vol||j.stun>0||j.cd>0||p.ph!=='jeu'||j.neuf<.6||j.c.res<=0)return;j.vol={t:0};j.c.res--;if(j.bot==null)T.bruit(p,'lache')}
  function dieu(p,j){return p.live&&!p.salon&&j.bot==null&&PP.pouv&&PP.pouv.on('mjbuche','god')}
  function erreur(p,j,why){if(dieu(p,j)){j.c.res++;return}j.er++;j.why=why;j.tomb=j.tomb||[];j.tomb.push({x:0,y:0,vx:(Math.random()-.5)*420,vy:330,a:0,va:(Math.random()<.5?-1:1)*(9+Math.random()*7),t:0});j.rouge=1;if(j.bot==null){T.bruit(p,why==='fer'?'choc':'rate');T.secoue(p,8)}
    if(p.genre==='passe'||p.genre==='loin'){j.vies--;if(j.vies<=0){j.ok=0;return}if(j.bot==null)T.dit(p,WHY[why],'#ff7a5c');j.stun=.35}else j.stun=p.genre==='course'?1.1:.9;j.c.res++}
  function plante(p,j,a){var c=j.c;c.k.push(a);j.h++;j.sec=1;if(j.bot==null)T.bruit(p,'pose');c.pom=c.pom.filter(function(x){if(ec(x,a)>.24/c.R)return true;j.pts++;j.pp=(j.pp||0)+1;p.ecl.push.apply(p.ecl,bouts(j,'#e2361b',9));if(j.bot==null){T.bruit(p,'or');T.dit(p,'Pomme !','#ff9a7a')}return false});if(c.r.pet)c.R=Math.max(.62,c.R-.045);
    /* plus aucune place : la cible est finie, pour ne jamais rester coincé */
    if(c.res>0&&!place(c)){j.h+=c.res;c.res=0;if(j.bot==null)T.dit(p,'Cible pleine !',CO.Y)}
    if(c.res<=0||p.pom&&!c.pom.length){j.b++;j.cas={t:0,c:c};p.ecl.push.apply(p.ecl,bouts(j,'#e8c48a',22));if(j.bot==null)T.bruit(p,'casse');if((p.genre==='passe'||p.genre==='course')&&j.b>=p.nb){j.fin=1;return}cible(p,j)}}
  function bouts(j,co,n){var l=[];for(var i=0;i<n;i++){var a=Math.random()*PI2,v=60+Math.random()*320;l.push({j:j,x:Math.cos(a)*40,y:Math.sin(a)*40,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,t:1,co:co,s:4+Math.random()*7})}return l}
  function eclats(p,dt){p.ecl=p.ecl.filter(function(e){e.t-=dt*1.3;e.vy+=900*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;return e.t>0});p.j.forEach(function(j){j.sec=Math.max(0,j.sec-dt*7);j.rouge=Math.max(0,(j.rouge||0)-dt*3);if(j.cas&&(j.cas.t+=dt*1.6)>1)j.cas=null;if(j.tomb)j.tomb=j.tomb.filter(function(e){e.t+=dt;e.vy+=1100*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.a+=e.va*dt;return e.t<1.2})})}
  function robot(p,j,dt){j.th-=dt;if(j.th>0||j.vol||j.stun>0||j.neuf<.6)return;var c=j.c,B=j.bot,m=LAR/c.R*(1.3+(1-B)*.4),h=VOL,a=impact(c,futur(c,h),decal(c,c.t+h)),ok=a!=null&&Math.abs(decal(c,c.t+h))<62*c.R&&c.fer.every(function(f){return ec(f[0],a)>f[1]+.07})&&c.k.every(function(x){return ec(x,a)>m});
    if(p.pom&&ok&&!c.pom.some(function(x){return ec(x,a)<.2}))return;if(ok||Math.random()<(1-B)*(1-B)*.012){lance(p,j);j.th=.1+(1-B)*(.35+Math.random()*.75)}}
  function sim(p,dt){var a=p.j[0],b=p.j[1];eclats(p,dt);
    p.j.forEach(function(j){var c=j.c;if(!j.ok||j.fin)return;j.neuf=Math.min(1,j.neuf+dt*3.2);c.a+=vit(c,c.t+dt/2)*dt;c.t+=dt;c.x=decal(c,c.t);j.stun=Math.max(0,j.stun-dt);
      if(c.tm!=null&&j.neuf>=1){c.tm-=dt;if(c.tm<=0){c.tm=c.tx;erreur(p,j,'tps');j.c.res--;if(!j.ok)return}}
      if(j.bot!=null)robot(p,j,dt);if(j.vol){j.vol.t+=dt/VOL;if(j.vol.t>=1){j.vol=null;j.cd=.05;var an=impact(c,c.a,c.x),e=etat(c,an);if(e)erreur(p,j,e);else plante(p,j,((an%PI2)+PI2)%PI2)}}j.cd=Math.max(0,j.cd-dt)});
    if(p.ph!=='jeu')return;p.why=a.why;
    if(p.salon){if(!a.ok||a.fin||p.lim&&p.t>=p.lim){p.ph='finit';p.t=0}return}
    if(p.genre==='course'&&b){if(a.fin||b.fin){p.ga=a.fin?0:1;p.av=Math.abs(a.h-b.h);T.fini(p,p.duo?true:!!a.fin,'course')}return}
    if(p.lim){if(p.t>=p.lim)T.fini(p,true,'temps');return}
    if(a.fin)T.fini(p,true);else if(!a.ok)T.fini(p,p.genre==='loin',a.why)}

  /* ---------- dessin (en unités : la cible fait 100 de rayon) ---------- */
  function couteau(g,co,al){g.globalAlpha=al==null?1:al; /* pointe en (0,0), manche vers le bas */
    g.fillStyle='#dfe4ea';g.beginPath();g.moveTo(0,0);g.lineTo(8,14);g.lineTo(8,46);g.lineTo(-8,46);g.lineTo(-8,14);g.fill();g.fillStyle='#aab2bc';g.beginPath();g.moveTo(0,0);g.lineTo(8,14);g.lineTo(8,46);g.lineTo(0,46);g.fill();box(g,-11,44,22,6,2,'#141210');box(g,-7.5,50,15,36,5,co);g.fillStyle='rgba(20,18,16,.25)';g.fillRect(0,50,7.500,34);circ(g,0,59,2.200,'#f1ece2');circ(g,0,74,2.200,'#f1ece2');g.globalAlpha=1}
  function rondelle(g,c,R){var o=c.o,i,a;g.save();g.scale(R,R);
    if(o==='past'){circ(g,0,0,100,'#1f6b34');circ(g,0,0,93,'#e9f2d5');circ(g,0,0,86,'#e8433a');circ(g,-10,-12,60,'#f05a4d');g.fillStyle='#141210';for(i=0;i<20;i++){a=i*2.4;var q=26+(i*17)%52;g.save();g.translate(Math.cos(a)*q,Math.sin(a)*q);g.rotate(a);g.beginPath();g.ellipse(0,0,5,2.8,0,0,7);g.fill();g.restore()}}
    else if(o==='from'){circ(g,0,0,100,'#c98a12');circ(g,0,0,92,'#f6c744');[[34,-30,17],[-40,-24,13],[-14,38,20],[46,28,11],[-58,24,9],[4,-60,10],[8,0,8]].forEach(function(z){circ(g,z[0],z[1],z[2],'#d89c1e');circ(g,z[0]+2,z[1]+2.5,z[2]-3,'#c58814')})}
    else if(o==='roue'){for(i=0;i<16;i++){g.save();g.rotate(i*PI2/16);box(g,-9,-101,18,16,3,'#39404b');g.restore()}circ(g,0,0,94,'#4d5665');circ(g,0,0,82,'#7e8999');circ(g,0,0,70,'#5b6474');for(i=0;i<6;i++){a=i*PI2/6;circ(g,Math.cos(a)*48,Math.sin(a)*48,14,'#39404b')}circ(g,0,0,22,'#d9a441');circ(g,0,0,10,'#39404b')}
    else if(o==='donut'){circ(g,0,0,100,'#b9762f');circ(g,0,0,90,'#f08bbf');for(i=0;i<26;i++){a=i*2.4;q=40+(i*13)%44;g.save();g.translate(Math.cos(a)*q,Math.sin(a)*q);g.rotate(a*3);box(g,-6,-2,12,4,2,['#fff','#f3c623','#2f7fe0','#3dbb6c'][i%4]);g.restore()}circ(g,0,0,30,'#b9762f');circ(g,0,0,23,'#5a2f49')}
    else if(o==='boucl'){circ(g,0,0,100,'#3a3029');circ(g,0,0,93,'#b7443a');g.fillStyle='#e8d9b8';for(i=0;i<4;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,86,i*PI2/4,i*PI2/4+PI2/8);g.fill()}circ(g,0,0,26,'#3a3029');circ(g,0,0,20,'#d9a441');for(i=0;i<8;i++){a=i*PI2/8;circ(g,Math.cos(a)*89,Math.sin(a)*89,4,'#d9a441')}}
    else{circ(g,0,0,100,'#5d3a22');circ(g,0,0,91,'#d9ad74');[74,56,38,20].forEach(function(z,i){g.strokeStyle='#b98548';g.lineWidth=4;g.beginPath();g.ellipse(i%2?2:-2,1,z,z*.97,i,0,7);g.stroke()});circ(g,0,0,7,'#a8713a');g.strokeStyle='#a8713a';g.lineWidth=4;g.beginPath();g.moveTo(26,10);g.lineTo(84,26);g.stroke()}
    c.fer.forEach(function(f){g.strokeStyle='#39404b';g.lineWidth=20;g.beginPath();g.arc(0,0,95,f[0]-f[1],f[0]+f[1]);g.stroke();g.strokeStyle='#c4ccd6';g.lineWidth=12;g.beginPath();g.arc(0,0,95,f[0]-f[1]+.03,f[0]+f[1]-.03);g.stroke();[-1,0,1].forEach(function(z){var a=f[0]+z*f[1]*.7;circ(g,Math.cos(a)*95,Math.sin(a)*95,2.6,'#39404b')})});g.restore()}
  function panneau(p,g,j,x0,y0,w,h,nu){var v=h>w*1.1,s=Math.min(w*.3,h*.225)/100,cx=x0+w/2,cy=y0+h*(v?.36:.37),yk=y0+h-(v?h*.13:h*.03)-90*s,c=j.c,i,co=j.co;
    g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();if(j.rouge>0){g.fillStyle='rgba(226,54,27,'+j.rouge*.25+')';g.fillRect(x0,y0,w,h)}
    /* la trajectoire */
    g.fillStyle='rgba(255,255,255,.13)';for(i=0;i<12;i++){var yy=cy+104*s+i*(yk-cy-104*s)/12;g.fillRect(cx-1.5,yy,3,6)}
    g.translate(cx,cy);g.scale(s,s);
    var ne=j.neuf<1?Math.sin(j.neuf*Math.PI/2):1,R=c.R*ne,al=1;if(c.r.nuit){var u=(c.t*.62+c.ph)%1.5;al=u<.55?1:u<.75?1-(u-.55)*4.4:.12}
    if(!j.fin){g.save();g.translate(c.x,-(j.sec||0)*7);g.fillStyle='rgba(20,18,16,.25)';g.beginPath();g.arc(5,9,R*100+3,0,7);g.fill();g.save();g.rotate(c.a);if(al<1){circ(g,0,0,R*100,'#0d0c1a')}g.globalAlpha=al;
      c.pom.forEach(function(a){g.save();g.rotate(a);g.translate(R*100+13,0);g.rotate(Math.PI/2);circ(g,0,0,15,'#c9281a');circ(g,-4,-4,5,'#ff8a76');g.fillStyle='#5a3a22';g.fillRect(-1.5,-21,3,8);g.fillStyle='#3dbb6c';g.beginPath();g.ellipse(6,-18,6,3,-.5,0,7);g.fill();g.restore()});
      c.k.forEach(function(a,i){g.save();g.rotate(a);g.translate(R*100-24,0);g.rotate(-Math.PI/2);couteau(g,i<c.pre?'#5b5348':co,al);g.restore()});g.globalAlpha=al;rondelle(g,c,R);g.restore();g.globalAlpha=1;g.restore()}
    if(j.cas){var z=j.cas;g.save();g.globalAlpha=1-z.t;[-1,1].forEach(function(q){g.save();g.beginPath();g.translate(z.c.x+q*z.t*150,z.t*z.t*260);g.rotate(z.c.a+q*z.t*1.5);g.rect(q<0?-170:0,-170,170,340);g.clip();rondelle(g,z.c,z.c.R);z.c.k.forEach(function(a){g.save();g.rotate(a);g.translate(z.c.R*100-24,0);g.rotate(-Math.PI/2);couteau(g,co,1-z.t);g.restore()});g.restore()});g.restore()}
    var bk=(yk-cy)/s;p.ecl.forEach(function(e){if(e.j!==j)return;g.globalAlpha=cl(e.t);g.fillStyle=e.co;g.fillRect(e.x-e.s/2,e.y-e.s/2,e.s,e.s)});g.globalAlpha=1;(j.tomb||[]).forEach(function(e){g.save();g.translate(e.x,100+e.y);g.rotate(e.a);g.translate(0,-40);couteau(g,co,cl(1.4-e.t));g.restore()});
    if(j.ok&&!j.fin&&(j.vol||c.res>0)){var ky=j.vol?bk+(76-bk)*j.vol.t:bk+(j.cd>0?30:0);g.save();g.translate(0,ky);couteau(g,co,j.stun>0?.4:1);g.restore()}
    g.restore();
    /* la réserve */
    if(!j.fin&&j.ok){var n=c.n,ms=Math.min(1,(h-30)/(n*24)/1),mx=x0+(w>520?w*.5-Math.max(190,w*.27):32);for(i=0;i<n;i++){g.save();g.translate(mx,y0+h-20-i*22*ms-8);g.rotate(Math.PI/2);g.scale(.42*ms+.05,.42*ms+.05);g.translate(0,-43);if(i<c.res)couteau(g,co,1);else{g.globalAlpha=.35;box(g,-8,4,16,80,5,'#141210');g.globalAlpha=1}g.restore()}}
    if(c.tm!=null&&!j.fin){var tw=Math.min(220,w*.6);box(g,cx-tw/2,cy-150*s-10,tw,10,5,'rgba(20,18,16,.6)');box(g,cx-tw/2+2,cy-150*s-8,Math.max(6,(tw-4)*c.tm/c.tx),6,3,c.tm<3?CO.R:CO.Y)}
    if(j.stun>0&&!p.vm&&p.genre!=='loin'){box(g,cx-54,yk-34,108,26,8,'rgba(20,18,16,.85)');U.lab(g,'Raté, attends',cx,yk-21,13,'#fff')}}
  function peint(p,g,W,H,nu){var y=nu?0:T.HB,v=H>W,a=p.j[0],b=p.j[1],L=p.L,d=null,i,ti=p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0,h=H-y;g.fillStyle=Q.nuance(p.c,-.45);g.fillRect(0,0,W,H);
    g.save();g.beginPath();g.rect(0,y,W,h);g.clip();for(i=0;i<Math.ceil(W/80)+1;i++){g.fillStyle=Q.nuance(p.c,i%2?-.42:-.48);g.fillRect(i*80,y,80,h);g.fillStyle='rgba(20,18,16,.18)';g.fillRect(i*80,y,3,h);g.fillRect(i*80+30,y+(i*137)%h,20,4)}g.restore();
    if(b){if(v){panneau(p,g,a,0,y+h/2,W,h/2,nu);panneau(p,g,b,0,y,W,h/2,nu);g.fillStyle='#141210';g.fillRect(0,y+h/2-3,W,6)}else{panneau(p,g,a,0,y,W/2,h,nu);panneau(p,g,b,W/2,y,W/2,h,nu);g.fillStyle='#141210';g.fillRect(W/2-3,y,6,h)}if(!nu){[[a,0,v?y+h/2:y],[b,v?0:W/2,y]].forEach(function(z){X.visage(g,z[0].a,z[1]+30,z[2]+32,17,z[0].co);U.lab(g,z[0].nom,z[1]+56,z[2]+25,14,'#fff','left');U.lab(g,'Cible '+Math.min(p.nb,z[0].b+1)+' / '+p.nb,z[1]+56,z[2]+42,12,'rgba(255,255,255,.75)','left')})}}
    else panneau(p,g,a,0,y,W,h,nu);
    if(nu)return;var c=b?null:p.genre==='passe'||p.nb?['Cible '+Math.min(p.nb,a.b+1)+' / '+p.nb,'#3a342c',CO.Y]:[p.pom?a.pts:a.h,'#3a342c',CO.Y];
    if(p.genre==='passe'){var et=a.er===0?3:a.er===1?2:1;d={e:et,t:a.er?X.dit(a.er,['raté','ratés']):'Sans faute'}}else if(p.lim)d=Q.duree(Math.ceil(Math.max(0,p.lim-ti)));else if(p.rec)d='Record : '+p.rec;else if(b)d='Premier à '+p.nb+' cibles';
    T.haut(p,g,W,c,d);if(!c)p.j.forEach(function(j,i){var x=W/2+(i?2:-72);box(g,x,8,70,40,9,j.co);big(g,j.h,x+35,29,27,'#fff')});
    if(p.vm>1){var hx=W-20-p.vm*30;box(g,hx-10,H-46,20+p.vm*30,36,9,'rgba(20,18,16,.8)');for(i=0;i<p.vm;i++)Q.coeur(g,hx+14+i*30,H-29,9,i<a.vies?CO.R:'#4a443c')}
    if(p.salon)X.tableau(g,p,W,H,Object.keys(p.ps).map(function(i){var s=p.ps[i];return i===net.me.id?[i,p.pom?a.pts:a.h,!a.ok]:[i,s.h,s.x&&!s.f]}))}

  /* ---------- parties ---------- */
  var A,UC=['couteau','couteaux'],UP=['pomme','pommes'],S=X.scores({id:'mjbuche',nom:'Bûche',dif:DIF,u:{loin:UC,minute:UC,change:UC,metal:UC,nuit:UC,pommes:UP}}),fi=0;
  var MI={change:['Demi-tour','#3f8f2e',{chg:1,acc:1,fixe:1,o:'past'},'La cible change de sens et de vitesse'],metal:['Blindage','#566377',{fer:1,fixe:1,o:'roue'},REG.fer],nuit:['Dans le noir','#3a3472',{nuit:1,fixe:1,o:'bois'},REG.nuit],pommes:['Les pommes','#b03a2a',{pom:4,n:9,fixe:1,o:'bois'},'Touche un maximum de pommes en une minute']};
  function rD(d,x){return Object.assign({vi:DIF[d].v,pre:DIF[d].m,n:6,pom:1},x)}
  function fait(q,x,live){var d=A?A.diff():0,moi={a:X.moi(),bot:live?null:.93,co:CO.R};
    if(q==='niveau')return x.boss?mk({genre:'course',nb:x.nb,r:x.r,regle:'Le premier qui finit '+x.nb+' cibles gagne, une erreur fait attendre'},[Object.assign(moi,{nom:'Toi'}),{a:X.hasard(x.w),bot:x.bot,nom:x.rob,co:CO.B}]):mk({genre:'passe',nb:x.nb,r:x.r,d0:x.d,vm:3,regle:REG[cleR(x.r)]},[Object.assign(moi,{vies:3})]);
    if(q==='menu'){var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+fi++)%WO.length];return mk({c:M.c,r:Object.assign({vi:.9,n:7,pom:1,fixe:1,o:M.o},M.r,{nuit:0,tps:0})},[Object.assign(moi,{vies:9})])}
    if(q==='mini'){var m=MI[x];return mk({c:m[1],titre:m[0],regle:m[3],pom:x==='pommes'?1:0,genre:x==='pommes'?'temps':'loin',lim:x==='pommes'?60:0,r:rD(live?d:0,m[2]),rec:S.rec(x,d)},[moi])}
    var c=WO[[0,1,3,5][Math.floor(Math.random()*4)]].c;
    if(x==='loin')return mk({c:c,titre:'Sans fin',regle:'Une seule vie, et chaque cible est plus dure',r:rD(d,{}),rec:S.rec('loin',d)},[moi]);
    if(x==='minute')return mk({c:'#b8690c',titre:'Une minute',regle:'Plante un maximum de couteaux en une minute',genre:'temps',lim:60,r:rD(d,{}),rec:S.rec('minute',d)},[moi]);
    if(x==='bot')return mk({c:c,titre:'Contre '+Q.BOT[d],regle:'Le premier qui finit 4 cibles gagne, une erreur fait attendre',genre:'course',nb:4,r:rD(d,{var:1})},[Object.assign(moi,{nom:'Toi'}),{a:X.hasard(d),bot:DIF[d].s,nom:Q.BOT[d],co:CO.B}]);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le premier qui finit 4 cibles gagne',genre:'course',nb:4,r:rD(d,{var:1})},[{a:X.moi(),nom:'Joueur 1',co:CO.R},{a:X.hasard(1),nom:'Joueur 2',co:CO.B}])}
  function bilan(C,p,q,k){var d=A.diff(),a=p.j[0],b=p.j[1];if(p.duo)return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[a.h,'joueur 1'],[b.h,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot')return S.match(C,k,d,p,[[a.h+' – '+b.h,'couteaux']]);
    var s=p.pom?a.pts:a.h;if(a.h>9)Q.gagne(Math.min(15,Math.floor(a.h/9)),'couteaux à Bûche');return S.fin(C,k,d,s,[[a.b,a.b>1?'cibles':'cible']],s>=(p.pom?18:45))}
  function moiJ(p,k){return p.duo?p.j[k]:p.salon&&p.moi<0?null:p.j[0]}
  var K1={Space:1,KeyQ:1,KeyA:1,KeyS:1,KeyD:1,KeyZ:1,KeyW:1},K2={Enter:1,ArrowUp:1,ArrowDown:1,ArrowLeft:1,ArrowRight:1,NumpadEnter:1};
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'mjbuche',nom:'Bûche',px:'buc',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[540,980],avance:90,avanceN:60,
    cartes:[{k:'loin',n:'Sans fin',d:'Une seule vie, des cibles toujours plus dures',ico:'<svg class="ic-j" viewBox="0 0 32 28" aria-hidden="true"><circle style="--i:3" cx="16" cy="14" r="12"/><circle style="--i:2" cx="16" cy="14" r="7"/><circle style="--i:1" cx="16" cy="14" r="3"/></svg>'},{k:'minute',n:'Une minute',d:'Un maximum de couteaux',ico:'<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true"><path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g></svg>'},{k:'bot',n:'Contre le robot',d:'Le premier qui finit 4 cibles',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Côte à côte sur le même écran',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0;return {loin:S.carte('loin',d),minute:S.carte('minute',d),bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'change',n:'Demi-tour',d:'La cible change de sens et de vitesse'},{k:'metal',n:'Blindage',d:'Vise entre les plaques de métal'},{k:'nuit',n:'Dans le noir',d:'Retiens où sont les couteaux'},{k:'pommes',n:'Les pommes',d:'Un maximum de pommes en une minute'}],
    rec:function(C,k){return S.mini(k,A.diff())},
    regle:'<p>Touche l\'écran, clique ou appuie sur <kbd>Espace</kbd> pour lancer un couteau. Il part tout droit vers la cible.</p><p>Il ne doit toucher ni un autre couteau ni le métal. Une pomme touchée est un petit bonus. Dans un duel, une erreur te fait seulement attendre une seconde.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Bûche. On joue de 2 à 8 sur les mêmes cibles.</p>',
    fait:fait,bilan:bilan,vide:function(){},
    etoiles:function(p){var a=p.j[0];return p.L.boss?p.av>=8?3:p.av>=3?2:1:a.er===0?3:a.er===1?2:1},
    stats:function(p){var a=p.j[0];return p.L.boss?[[a.h+' – '+p.j[1].h,'couteaux']]:[[a.h,'couteaux'],[a.er,a.er>1?'ratés':'raté'],[a.pp||0,a.pp>1?'pommes':'pomme']]},
    rate:function(p){return p.L.boss?'Le robot a fini avant toi':WHY[p.why]||''},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Espace</kbd> · joueur 2 : <kbd>Entrée</kbd> · au doigt, chacun son côté':'<kbd>Espace</kbd>, clic ou doigt pour lancer'},
    touche:function(p,c,on){if(!on)return;if(K1[c])lance(p,moiJ(p,0));else if(K2[c])lance(p,moiJ(p,1))},
    pointe:function(p,t,x,y,e,C){if(t!=='down')return;if(e.preventDefault&&e.pointerType!=='mouse')e.preventDefault();lance(p,moiJ(p,p.duo&&(C.H>C.W?y<T.HB+(C.H-T.HB)/2:x>C.W/2)?1:0))},
    salon:{titre:'Bûche entre potes',modes:{course:['La course','Le premier qui finit 4 cibles gagne',SV+'<circle class="a" cx="14" cy="17" r="12"/><circle class="c" cx="50" cy="17" r="12"/><path class="b d" d="M32 1l5 9v20h-10V10z"/></svg>'],loin:['Sans fin','2 vies, des cibles toujours plus dures',SV+'<circle class="c" cx="32" cy="13" r="12"/><path class="b" d="M29 24h6v10h-6zM8 4l7 5-7 5-3-5zM56 4l3 5-3 5-7-5z"/></svg>'],
        minute:['Une minute','Un maximum de couteaux',SV+'<circle class="c" cx="32" cy="17" r="16"/><path class="b e" d="M30 5h4v11l8 5-2 3-10-6z"/></svg>'],pommes:['Les pommes','Un maximum de pommes en une minute',SV+'<circle class="a" cx="12" cy="20" r="9"/><circle class="a" cx="32" cy="20" r="9"/><circle class="a" cx="52" cy="20" r="9"/><path class="b" d="M11 6h3v6h-3zM31 6h3v6h-3zM51 6h3v6h-3z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Difficulté',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'course',N:3,d:0}},
    sm:{max:8,fait:function(m,moi){var M=m.R.m,r=rD(m.R.d,{g:m.g%1e6+1});if(M==='course')r.var=1;if(M==='pommes')Object.assign(r,MI.pommes[2]);return mk({genre:M==='course'?'course':M==='loin'?'loin':'temps',nb:M==='course'?4:0,pom:M==='pommes'?1:0,vm:M==='loin'?2:0,lim:M==='course'?120:M==='loin'?180:60,r:r,regle:{course:'Le premier qui finit 4 cibles gagne, une erreur fait attendre',loin:'Plante plus de couteaux que les autres, tu as 2 vies',minute:'Plante un maximum de couteaux en une minute',pommes:MI.pommes[3]}[M]},[{a:X.moi(),vies:2,co:moi<0?CO.R:Q.couleur(m.ids[moi])}])},
      etat:function(p){var a=p.j[0],f=p.ph==='finit';return {h:p.pom?a.pts:a.h,b:a.b,q:Math.round((p.tf||p.t)*10),x:f?1:0,f:f&&a.ok?1:0}},propre:function(s){return {h:X.borne(s.h,0,9999)|0,b:X.borne(s.b,0,999)|0,q:X.borne(s.q,0,1e5),x:s.x?1:0,f:s.f?1:0}},
      finie:function(R,ps){var l=Object.keys(ps);return l.every(function(i){return ps[i].x})||R.m==='course'&&l.some(function(i){return ps[i].b>=4})},ordre:function(R,ps,ids){return ids.slice().sort(function(a,b){return (R.m==='course'?(ps[b].b||0)-(ps[a].b||0):0)||(ps[b].h||0)-(ps[a].h||0)||(ps[a].q||0)-(ps[b].q||0)})}}});
  if(PP.pouv)PP.pouv.mini('mjbuche',{});
})();
