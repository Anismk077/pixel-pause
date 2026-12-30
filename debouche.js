/* Pixel Pause — Débouche moi (refait le 30/12/2026), même interface que Réflexes et Potions (classes rx-* de reflex.css).
   Parkings : debouche-niveaux.js. Dessins (mondes, voitures) : debouche-dessin.js.
   Façons de jouer (s.mot) : niv = parcours (4 difficultés de 10 mondes de 20 niveaux), chr = contre la montre, lim = coups comptés,
   bot = duel contre un robot, duo = 2 joueurs même écran, mj = les 4 mini-jeux (debouche-jeux.js), coop = salon sur le même parking, crs = salon, chacun son parking.
   En salon, le chef valide les coups du parking commun ; dans la course chacun joue chez lui et envoie sa position. */
(function(){
  'use strict';var setTimeout=PP.apres; /* s'arrête pendant la pause d'un salon */
  var D=PP_DEB,LV=PP_DEB_NIV,MJ=PP_DEB_JEUX,MO=D.mondes,SK=D.skins,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,bo=U.bo,eo=U.eo,$=PP.$,esc=PP.esc,net=PP.net,ID='debouche',W=960,H=540,N=6,ROW=2,PER=20;
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'4 à 7 coups par parking, pour apprendre',tps:60,bon:2.6,mg:3},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'8 à 13 coups, il faut prévoir un peu',tps:90,bon:3,mg:4},{id:'hard',n:'Difficile',c:'#b8690c',t:'14 à 19 coups, les parkings sont pleins',tps:150,bon:3.6,mg:5},{id:'exp',n:'Expert',c:'#c42a12',t:'20 coups et plus, pour les vrais',tps:240,bon:4,mg:7}];
  var ROB=[{n:'Bidule',p:'easy',k:120,f:3,e:.24,z:5},{n:'Turbine',p:'mid',k:90,f:2.3,e:.12,z:8},{n:'Méga-Bit',p:'hard',k:90,f:1.7,e:.05,z:12},{n:'Le Patron',p:'hard',k:200,f:1.05,e:0,z:20}];
  var CJ=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'];
  var S=null,CC=null,diff=Math.max(0,Math.min(3,+PP.store('db-dif')||0)),panneau='menu',HO=null,REG={m:'coop',N:5,d:0},demo=null,derniere=null,vuDep=false;
  function sfx(n){PP.sfx.play(n)}
  function sec(ms){return (ms/1000).toFixed(1).replace('.',',')+' s'}
  function tactile(){return document.body.classList.contains('pp-touch')||matchMedia('(pointer:coarse)').matches}
  function couleur(id){return CJ[Math.max(0,net.slot(id))%CJ.length]}
  function gagne(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}

  /* ---------- petits sons : moteur, choc, klaxon ---------- */
  var ac=null;
  function son(f0,f1,d,v,ty,de){if(PP.sfx.muted||PP.settings.vol<=0)return;try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var t=ac.currentTime+(de||0),o=ac.createOscillator(),g=ac.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*PP.settings.vol/80,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
  function pose(){son(210,120,.09,.16,'triangle')}
  function choc(){son(120,70,.1,.2,'square')}
  function moteur(){son(70,230,.7,.12,'sawtooth');son(420,415,.12,.08,'square',.02);son(420,415,.16,.08,'square',.2)}

  /* ---------- voitures achetées (l'ancienne sauvegarde du garage est gardée telle quelle) ---------- */
  function skin(id){return SK.filter(function(s){return s.id===id})[0]}
  function gar(){var o=null;try{o=JSON.parse(PP.text('debouche-garage'))}catch(e){}if(!o||typeof o!=='object')o={};if(!Array.isArray(o.o))o.o=[];if(!skin(o.e)||o.e!=='blanche'&&o.o.indexOf(o.e)<0)o.e='blanche';return o}
  function monSkin(){return skin(gar().e)||SK[0]}

  /* ---------- progression ---------- */
  /* un nom de joueur au milieu, ou « coup » tout seul (= « hit » ailleurs sur le site) : langue.js ne peut pas les traduire */
  function EN(){return !!window.PP_LANGUE&&PP_LANGUE.lang==='en'}
  function coup(n){return EN()?n===1?'move':'moves':n>1?'coups':'coup'}
  function fait(d){return Math.min(200,+(PP.store('ag-debouche-lvl-'+DIF[d].id))||0)}
  function et(d,lv){return Math.min(3,+(PP.store('debouche-st-'+DIF[d].id+'-'+(lv+1)))||0)}
  function somme(d,a,b){var t=0,f=Math.min(b,fait(d));for(var i=a;i<f;i++)t+=Math.max(1,et(d,i));return t}
  function total(){return somme(0,0,200)+somme(1,0,200)+somme(2,0,200)+somme(3,0,200)}
  function etoilesDe(mv,opt,aide){var s=mv<=opt?3:mv<=deux(opt)?2:1;return aide?Math.min(2,s):s}
  function deux(opt){return Math.ceil(opt*1.5)+1}

  /* ---------- le parking ---------- */
  function lit(code,m){var L=[],vu={};for(var i=0;i<36;i++){var q=code.charAt(i);if(q==='.'||vu[q])continue;vu[q]=1;var r=i/6|0,c=i%6,h=c<5&&code.charAt(i+1)===q,l=1;while((h?c+l:r+l)<N&&code.charAt(h?i+l:i+l*6)===q)l++;L.push({id:q,r:r,c:c,vr:r,vc:c,l:l,h:h,t:q==='A',ch:0})}
    L.sort(function(a,b){return a.t?-1:b.t?1:a.id<b.id?-1:1});L.forEach(function(c,i){c.col=D.COL[(i*5+m*7)%12];c.k=(i*3+m)%4;c.up=(i*7+m*3)%5<2});return L}
  function parking(code,m,x,y,cs,sk){return {code:code,g:m,x:x,y:y,cs:cs,cars:lit(code,m),mv:0,hist:[],drag:null,exit:0,porte:0,sel:0,kb:false,kg:false,ind:null,aide:false,skin:sk||SK[0],tenus:{}}}
  function grille(b,sauf){var g=[];for(var r=0;r<N;r++)g.push([null,null,null,null,null,null]);b.cars.forEach(function(o){if(o!==sauf)for(var k=0;k<o.l;k++)g[o.r+(o.h?0:k)][o.c+(o.h?k:0)]=o});return g}
  function place(o){return o.h?o.c:o.r}
  function met(o,v){if(o.h)o.c=v;else o.r=v}
  function libre(b,o){var g=grille(b,o),a=place(o),z=a;function occ(i){return o.h?g[o.r][i]:g[i][o.c]}while(a>0&&!occ(a-1))a--;while(z+o.l<N&&!occ(z+o.l))z++;return [a,z]}
  function places(b){return b.cars.map(place)}
  function remet(b,p,sauf){p.forEach(function(v,i){var o=b.cars[i];if(o&&o!==sauf)met(o,v)})}
  function dehors(b){return b.cars[0].c+b.cars[0].l>=N}
  function ouvert(b){return b.exit||libre(b,b.cars[0])[1]+b.cars[0].l>=N}
  function bouge(b,o,v){if(place(o)===v)return false;b.hist.push({p:places(b),m:b.mv});if(b.hist.length>400)b.hist.shift();b.mv++;met(o,v);b.ind=null;return true}
  function sous(b,x,y){for(var i=b.cars.length-1;i>=0;i--){var o=b.cars[i],p=D.pos(b,o);if(x>=p.x&&x<=p.x+(o.h?o.l:1)*b.cs&&y>=p.y&&y<=p.y+(o.h?1:o.l)*b.cs)return o}return null}
  function animeB(b,dt){var k=1-Math.exp(-dt*19);b.cars.forEach(function(o,i){var r=o.r,c=o.c,t=b.tenus[i],d=b.drag&&b.drag.o===o?b.drag:t,q=k;if(d){if(o.h)c+=d.off;else r+=d.off;if(!t)q=1-Math.exp(-dt*48)}o.vr+=(r-o.vr)*q;o.vc+=(c-o.vc)*q;if(o.ch>0)o.ch=Math.max(0,o.ch-dt*4)});
    b.porte+=((ouvert(b)?1:0)-b.porte)*(1-Math.exp(-dt*9));if(b.exit)b.exit+=dt*(1.600+b.exit*3.400)}
  /* chemin le plus court : on explore toutes les positions, une grille de 36 cases tient dans deux entiers */
  function resout(b,max){var cs=b.cars,n=cs.length,p0=places(b),i;if(p0[0]+cs[0].l>=N)return [];
    function cle(p){var a=0,z=0;for(var i=0;i<n;i++)if(i<8)a=a*6+p[i];else z=z*6+p[i];return a+z*1679616}
    var vu=new Map(),Q=[p0],de=[-1],co=[0],q=0,g=new Uint8Array(36);vu.set(cle(p0),1);
    while(q<Q.length){var p=Q[q];g.fill(0);for(i=0;i<n;i++){var o=cs[i];for(var k=0;k<o.l;k++)g[o.h?o.r*6+p[i]+k:(p[i]+k)*6+o.c]=1}
      for(i=0;i<n;i++){o=cs[i];for(var d=-1;d<2;d+=2){var v=p[i]+d;while(v>=0&&v+o.l<=N){var e=d<0?v:v+o.l-1;if(g[o.h?o.r*6+e:e*6+o.c])break;var np=p.slice();np[i]=v;var c=cle(np);if(!vu.has(c)){vu.set(c,1);Q.push(np);de.push(q);co.push(i*6+v);if(i===0&&v+o.l>=N){var R=[],j=Q.length-1;while(de[j]>=0){R.unshift({i:co[j]/6|0,to:co[j]%6});j=de[j]}return R}}v+=d}}}
      if(++q>(max||4e5))return null}return null}

  /* ---------- une partie ---------- */
  function partie(o){var s={live:true,ph:'carte',ct:1.3,dep:0,t:0,n:0,vies:3,parts:[],mots:[],pts:[0,0],B:[],last:performance.now(),iris:[480,300],m:0,moi:0,q:PP_REFLEX.rng((Math.random()*1e9)|0),sac:[]};for(var k in o)s[k]=o[k];return s}
  function ph(s,p){s.ph=p;s.t=0}
  function bruit(s,n){if(s.live)sfx(n)}
  function dit(s,m,x,y,t){s.mots=s.mots.filter(function(q){return q.s!==m});s.mots.push({s:m,x:x,y:y,t:t||1.400})}
  function eclats(s,x,y,l,n){if(window.PP_LEGER)n=n>>1;for(var i=0;i<n;i++){var a=Math.random()*6.283,v=140+Math.random()*420;s.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,t:1,c:l[i%l.length],s:3+Math.random()*6,k:Math.random()*6})}}
  function fumee(s,x,y){s.parts.push({x:x,y:y,vx:-60-Math.random()*60,vy:(Math.random()-.5)*50,t:.9,f:1,c:'rgba(255,255,255,.6)',s:6+Math.random()*7})}
  var SOLO={x:264,y:86,cs:72,lane:264},DEUX=[{x:28,y:92,cs:64,lane:84},{x:496,y:92,cs:64,lane:90}];
  function zones(s){var z=[[0,0,W,66]];if(s.gauche)z.push([16,150,216,300]);if(s.droite)z.push([728,380,232,160]);s.B.forEach(function(b){z.push([b.x-20,b.y-20,b.cs*6+40,b.cs*6+44],[b.x+b.cs*6,b.y+b.cs*2-6,b.lane+30,b.cs+16])});return z}
  function neufB(s,L,G,sk){var b=parking(L[0],s.m*3+s.n,G.x,G.y,G.cs,sk);b.lane=G.lane;b.opt=L[1];return b}
  function depart(s,dep){var d=dep||!vuDep;if(s.live)vuDep=true;s.dep=d?1:0;s.ct=d?3:1.150;ph(s,'carte')}
  function pige(s,p,k){var L=LV[p];k=Math.min(k||200,L.length);if(!s.sac.length)for(var i=0;i<k;i++)s.sac.push(i);return L[s.sac.splice(Math.floor(s.q()*s.sac.length),1)[0]]}

  /* la voiture atteint la sortie */
  function sort(s,k){var b=s.B[k];if(b.exit)return;b.exit=.001;b.drag=null;b.ind=null;b.kg=false;if(s.live)moteur();if(s.gagnant==null)s.gagnant=k;if(s.surSort)s.surSort(k);else ph(s,'sort')}
  /* un coup terminé sur le parking k */
  function joue(s,k,o,v){var b=s.B[k];if(s.envoi){s.envoi(k,o,v);return}if(!bouge(b,o,v))return;if(s.live)pose();s.tuto=0;if(o.t&&dehors(b)){sort(s,k);return}if(s.surCoup)s.surCoup(k)}
  function annule(s,k){var b=s.B[k],u=b.hist.pop();if(!u||b.exit)return;remet(b,u.p);b.mv=u.m;b.ind=null;bruit(s,'ui');if(s.surRemet)s.surRemet(k)}
  function refait(s,k){var b=s.B[k];if(b.exit||!b.mv)return;var c=lit(b.code,0);b.cars.forEach(function(o,i){o.r=c[i].r;o.c=c[i].c});b.mv=0;b.hist=[];b.ind=null;b.drag=null;b.kg=false;bruit(s,'ui');if(s.surRemet)s.surRemet(k)}
  function conseil(s,b){var r=resout(b);if(!r||!r.length)return;b.ind={o:b.cars[r[0].i],to:r[0].to};b.aide=true;bruit(s,'pickup')}

  /* ---------- robots : ils suivent le chemin le plus court, avec une vraie souris ---------- */
  function robot(s,k,R,dt){var b=s.B[k],r=b.rob||(b.rob={x:b.x+b.cs*3,y:b.y+b.cs*4,at:R.f*.7,a:null,pl:null});r.clic=Math.max(0,(r.clic||0)-dt*3);if(b.exit||b.cars.length<1)return;
    var a=r.a,tx,ty,o;if(a){o=b.cars[a.i];tx=b.x+(o.vc+(o.h?o.l/2:.5))*b.cs+a.dx;ty=b.y+(o.vr+(o.h?.5:o.l/2))*b.cs+a.dy}else{tx=b.x+b.cs*(3+Math.sin(s.t*1.100)*.9);ty=b.y+b.cs*(3+Math.cos(s.t*.8)*.9)}
    if(!(a&&a.p)){var v=1-Math.exp(-dt*9);r.x+=(tx-r.x)*v;r.y+=(ty-r.y)*v}
    if(!a){r.at-=dt;if(r.at>0)return;var c=null;if(s.q()<R.e){var L=[];b.cars.forEach(function(o,i){if(o.t)return;var g=libre(b,o);for(var v=g[0];v<=g[1];v++)if(v!==place(o))L.push({i:i,to:v})});if(L.length){c=L[Math.floor(s.q()*L.length)];r.pl=null}}
      if(!c){if(!r.pl||!r.pl.length)r.pl=resout(b,2e5)||[];c=r.pl.shift()}if(!c){r.at=1;return}r.a={i:c.i,to:c.to,t:0,p:0,dx:(s.q()-.5)*b.cs*.5,dy:(s.q()-.5)*b.cs*.3};return}
    a.t+=dt;if(!a.p){if(a.t>.42){a.p=1;a.t=0;r.clic=1;b.drag={o:o,off:0,lo:0,hi:0,rob:1};var g=libre(b,o);b.drag.lo=g[0]-place(o);b.drag.hi=g[1]-place(o)}return}
    var n=a.to-place(o),q=cl(a.t/(.2+.07*Math.abs(n)));if(b.drag)b.drag.off=n*q*q*(3-2*q);r.x=b.x+(o.vc+(o.h?o.l/2:.5))*b.cs+a.dx;r.y=b.y+(o.vr+(o.h?.5:o.l/2))*b.cs+a.dy;if(q>=1){b.drag=null;r.a=null;r.at=R.f*(.35+s.q()*.6);joue(s,k,o,a.to)}}

  /* ---------- le temps qui passe ---------- */
  function pas(s,dt){s.t+=dt;var i,p;for(i=s.parts.length-1;i>=0;i--){p=s.parts[i];p.t-=dt*(p.f?1.600:1.300);p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.f)p.s+=dt*16;else p.vy+=700*dt;if(p.t<=0)s.parts.splice(i,1)}
    for(i=s.mots.length-1;i>=0;i--){s.mots[i].t-=dt;if(s.mots[i].t<=0)s.mots.splice(i,1)}
    if(s.ph==='carte'){if(s.dep){var r=3-Math.floor(s.t);if(r!==s.cd&&r>0){s.cd=r;bruit(s,'count')}}if(s.t>=s.ct){s.cd=0;ph(s,'jeu');if(s.dep)bruit(s,'go')}return}
    s.B.forEach(function(b){animeB(b,dt);if(b.exit&&b.exit<4&&Math.random()<dt*40){p=D.pos(b,b.cars[0]);fumee(s,p.x,p.y+b.cs/2)}if(b.rc){b.rc.x+=(b.rc.tx-b.rc.x)*(1-Math.exp(-dt*16));b.rc.y+=(b.rc.ty-b.rc.y)*(1-Math.exp(-dt*16))}});
    if(s.pv)for(i in s.pts)s.pv[i]=(s.pv[i]||0)+((s.pts[i]||0)-(s.pv[i]||0))*Math.min(1,dt*8);
    if(s.pas)s.pas(dt);
    if(s.ph==='jeu'){if(s.rob)robot(s,s.mot==='demo'?0:1,s.rob,dt);return}
    if(s.ph==='sort'&&s.t>=1.150){if(s.suite&&s.suite())return;ph(s,'fini');if(s.fin)s.fin(s)}}

  /* ---------- dessin ---------- */
  function coeur(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.8,-s*1.3,0,-s*.45);g.bezierCurveTo(s*.8,-s*1.3,s*1.7,-s*.1,0,s*.95);g.fill();g.restore()}
  function etoile(g,x,y,q,c){g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,v=i%2?q*.48:q;g.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v)}g.closePath();g.fillStyle=c;g.fill()}
  function haut(s,g){if(!s.live)return;g.fillStyle=CO.K;g.fillRect(0,0,W,56);if(s.haut)s.haut(g)}
  function scores(g,s,a,b,n){[0,1].forEach(function(k){var d=k?-1:1,x=k?W-16:16,c=k?b[1]:a[1];lab(g,k?b[0]:a[0],x,29,18,CO.P,k?'right':'left',140);for(var i=0;i<n;i++){x=(k?W-16:16)+d*(166+i*28);circ(g,x,28,9.500,i<s.pts[k]?c:'#3a342c');if(i<s.pts[k])ring(g,x,28,9.500,'#fff',2)}});big(g,s.pts[0]+' – '+s.pts[1],480,28,34,CO.P)}
  function decorS(g,s){if(s.J){D.decor(g,s.m,s.mj,s.J.zones);D.vivant(g,s.m,performance.now()/1000);s.J.dessin(s.j,g,performance.now()/1000);return}D.decor(g,s.m,s.mot+s.B.length+(s.gauche?'g':'')+(s.droite?'d':''),zones(s));D.vivant(g,s.m,s.live?performance.now()/1000:s.tt||0)}
  function scene(s,g){decorS(g,s);var t=performance.now()/1000;s.B.forEach(function(b,k){var a=b.arr!=null?bo(cl((s.t-b.arr)/.45)):1;g.save();if(a<1){var cx=b.x+b.cs*3,cy=b.y+b.cs*3;g.translate(cx,cy);g.scale(.8+.2*a,.8+.2*a);g.translate(-cx,-cy);g.globalAlpha=cl(a*1.500)}D.plateau(g,b,{m:s.m,lane:b.lane,t:t,coul:b.coul});g.restore()})}
  function peint(s,g){g.globalAlpha=1;if(!s||!s.B.length&&!s.J){D.decor(g,0,'vide',[[0,0,W,66]]);return}
    if(s.ph==='carte'){var a=cl(s.t/.38);if(a<1){if(s.vieux)g.drawImage(s.vieux,0,0,W,H);else{g.fillStyle=CO.K;g.fillRect(0,0,W,H)}}carte(s,g,a)}
    else{scene(s,g);dessus(s,g);if(s.ph==='jeu'&&s.t<.34){g.save();g.translate(0,-H*eo(s.t/.34));carte(s,g,1);g.restore()}}
    haut(s,g)}
  function photo(s){var c=document.createElement('canvas');c.width=W;c.height=H;try{peint(s,c.getContext('2d'))}catch(e){}return c}
  /* carte d'annonce : un rond de couleur, la route qui défile et ta voiture qui arrive */
  function carte(s,g,k){var p=s.ph==='carte'?s.t:s.ct,a=bo((p-.12)/.3),i,c=s.c||MO[s.m].c;g.save();if(k<1){g.beginPath();g.arc(s.iris[0],s.iris[1],eo(k)*1150,0,6.290);g.clip()}g.fillStyle=c;g.fillRect(0,0,W,H);
    var y=s.dep?476:418;g.fillStyle='rgba(20,18,16,.34)';g.fillRect(0,y-38,W,76);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(0,y-38,W,4);g.fillRect(0,y+34,W,4);for(i=-1;i<13;i++)box(g,i*90-(p*420)%90,y-3,46,6,3,'#f3c623');
    g.save();g.translate(W*.5+(eo(cl(p/.7))-1)*640+Math.max(0,p-s.ct+.3)*1500,y+Math.sin(p*30)*.8);g.scale(.95,.95);D.voiture(g,130,54,(s.sk||s.B[0].skin).c,(s.sk||s.B[0].skin).s,p,{me:1});g.restore();
    if(!s.live){U.at(g,480,230,.7+.3*a,function(){big(g,s.titre.toUpperCase(),0,0,110,'#fff',860)});g.restore();return}
    var lg=s.dep;g.globalAlpha=cl(p/.25);big(g,s.titre.toUpperCase(),480,(lg?132:210)+(1-a)*50,lg?84:118,'#fff',860);g.globalAlpha=cl((p-.18)/.25);lab(g,s.regle,480,(lg?204:306)+(1-a)*20,lg?28:30,'#fff','center',890);
    if(lg){var n=3-Math.floor(Math.min(2.990,p)),h=p%1,z=1+.55*(1-eo(h/.28));g.globalAlpha=1;circ(g,480,330,84,'rgba(0,0,0,.22)');g.beginPath();g.arc(480,330,84,-Math.PI/2,-Math.PI/2+6.283*(1-Math.min(1,p/3)));g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.stroke();g.globalAlpha=cl(h/.1);U.at(g,480,330,z,function(){big(g,n,0,0,112,'#fff')})}
    g.globalAlpha=1;g.restore()}
  function icone(g,i,x,y,c){g.save();g.translate(x,y);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=2.800;g.lineCap='round';g.lineJoin='round';g.beginPath();
    if(i==='annule'){g.moveTo(-7,-3);g.lineTo(3,-3);g.arc(3,2,5,-Math.PI/2,Math.PI/2);g.lineTo(-2,7);g.stroke();g.beginPath();g.moveTo(-2,-9);g.lineTo(-9,-3);g.lineTo(-2,3);g.fill()}
    if(i==='refait'){g.arc(0,0,7.500,-.6,4.400);g.stroke();g.beginPath();g.moveTo(3,-11);g.lineTo(10,-4);g.lineTo(1,-2);g.fill()}
    if(i==='aide'){g.arc(0,-2,6.500,2.400,.75);g.stroke();g.beginPath();g.moveTo(-3,8);g.lineTo(3,8);g.stroke()}
    if(i==='passe'){g.moveTo(-9,-7);g.lineTo(0,0);g.lineTo(-9,7);g.fill();g.beginPath();g.moveTo(0,-7);g.lineTo(9,0);g.lineTo(0,7);g.fill()}
    if(i==='niveaux'){g.moveTo(-8,7);g.bezierCurveTo(-10,-2,8,4,6,-4);g.stroke();circ(g,-8,7,3.500,c);circ(g,6,-6,4.500,c)}g.restore()}
  /* boutons : colonne à gauche du parking, ou ligne sous le parking quand il y en a deux */
  var BN={annule:[window.PP_LANG==='en'?'Undo':'Annuler','z'],refait:['Recommencer','r'],aide:['Indice','h'],passe:['Passer','p'],niveaux:['Niveaux','m']};
  function boutons(s){if(s.J)return [];var l=s.btn||[],n=l.length,b=s.B[s.moi];return l.map(function(k,i){var o={k:k,off:k==='annule'&&!b.hist.length||k==='refait'&&!b.mv||!!b.exit};if(s.gauche){o.w=190;o.h=50;o.x=22;o.y=b.y+216-(n*62-12)/2+i*62}else{o.w=172;o.h=36;o.x=b.x+b.cs*3-(n*180-8)/2+i*180;o.y=b.y+b.cs*6+15}return o})}
  function dessine(s,g){boutons(s).forEach(function(o){var hv=s.mx>=o.x&&s.mx<=o.x+o.w&&s.my>=o.y&&s.my<=o.y+o.h&&!o.off&&!tactile(),y=o.y-(hv?3:0);g.globalAlpha=o.off?.5:1;box(g,o.x,o.y+4,o.w,o.h,12,'rgba(20,18,16,.35)');box(g,o.x,y,o.w,o.h,12,hv?'#3a342c':'#141210');U.rr(g,o.x+1,y+1,o.w-2,o.h-2,11);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;g.stroke();icone(g,o.k,o.x+27,y+o.h/2,'#fff');lab(g,BN[o.k][0],o.x+46+(o.w-54)/2,y+o.h/2+1,17,'#fff','center',o.w-62);g.globalAlpha=1})}
  function bulle(g,m,x,y,a){if(a<=0)return;g.globalAlpha=a;g.font='700 18px "Inter Tight", system-ui, sans-serif';var w=g.measureText(m).width+30;x=Math.max(w/2+8,Math.min(W-w/2-8,x));box(g,x-w/2,y-19,w,38,10,'rgba(20,18,16,.93)');lab(g,m,x,y+1,18,'#fff');g.globalAlpha=1}
  function bande(g,k,c,a,b,ca){if(k<=0)return;var y=H-104*eo(k);g.fillStyle=c;g.fillRect(0,y,W,110);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,y,W,3);big(g,a.toUpperCase(),34,y+53,58,ca||CO.P,520,'left');lab(g,b,W-34,y+54,22,'rgba(255,255,255,.92)','right',400)}
  function dessus(s,g){if(s.live&&(s.ph==='jeu'||s.ph==='sort'))dessine(s,g);if(s.devant)s.devant(g);
    s.parts.forEach(function(p){g.globalAlpha=cl(p.t*1.400);if(p.f)circ(g,p.x,p.y,p.s,p.c);else{g.save();g.translate(p.x,p.y);g.rotate(p.k+p.t*7);g.fillStyle=p.c;g.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.200);g.restore()}});g.globalAlpha=1;
    s.B.forEach(function(b){var r=b.rob;if(r&&s.ph!=='fini'){if(r.clic>0)ring(g,r.x,r.y,6+(1-r.clic)*26,'rgba(255,255,255,'+r.clic+')',4);D.curseur(g,r.x,r.y,s.live?'#5b6270':CO.R,s.live?s.rob.n:'',s.live?1:1.500)}r=b.rc;if(r&&r.on)D.curseur(g,b.x+r.x*b.cs,b.y+r.y*b.cs,r.c,r.n,b.cs<40?.7:1)});
    s.mots.forEach(function(m){bulle(g,m.s,m.x,m.y,cl(m.t*3))});
    if(s.ph==='sort'&&s.cri&&s.live){var z=bo((s.t-.25)/.35);if(z>0)U.at(g,480,290,z,function(){big(g,s.cri,5,6,112,'rgba(0,0,0,.4)',880);big(g,s.cri,0,0,112,'#fff',880)})}}
  function chrono(g,u){g.fillStyle='rgba(20,18,16,.28)';g.fillRect(0,56,W,7);g.fillStyle=u<.25?CO.R:CO.Y;g.fillRect(0,56,W*cl(u),7)}

  /* ---------- lancer, finir ---------- */
  function lance(C,mk,f){C.cv.parentNode.querySelectorAll('.av-fete').forEach(function(e){e.remove()});panneau='jeu';stopDemo();vue().classList.remove('av-on');sansRegle();retour(C,true);var v=S&&S.B&&S.B.length?photo(S):null;S=mk();S.vieux=v;S.fin=f;S.relance=function(){lance(C,mk,f)};C.cv.style.cursor='';touches(C);C.go();
    var st=C.cv.parentNode;st.classList.remove('rx-in');void st.offsetWidth;st.classList.add('rx-in');
    if(tactile()&&window.PP_fs&&!PP_fs.isOn(st))setTimeout(function(){if(!PP_fs.isOn(st)&&panneau==='jeu')PP_fs.toggle(st)},30);else try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
  function touches(C){var m=S&&S.mot;if(m==='mj'){C.keysText({trace:'Attrape une voiture et trace sa route, à la souris ou au doigt',carre:'Clique les feux, ou les flèches : <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd>',garage:'Clique le garage, ou tape son numéro',cherche:'Clique les voitures pareilles que celles du haut'}[S.mj]);return}C.keysText(m==='duo'?(tactile()?'J1 joue à gauche, J2 joue à droite':'J1 à la souris, parking de gauche · J2 au clavier, parking de droite : <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> choisir, <kbd>Entrée</kbd> attraper et lâcher'):'Attrape une voiture à la souris ou au doigt et fais-la glisser · au clavier : flèches pour choisir, <kbd>Espace</kbd> pour attraper'+(m==='niv'?' · <kbd>Z</kbd> annuler · <kbd>R</kbd> recommencer · <kbd>H</kbd> indice':''))}
  function stats(l){return '<span class="rx-st">'+l.map(function(x){return '<span><b>'+x[0]+'</b><small>'+x[1]+'</small></span>'}).join('')+'</span>'}
  function etl(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function liens(a){return '<span class="av-lk">'+(a||[]).concat([['menu','Menu du jeu']]).map(function(x){return '<button type="button" class="mm-link" data-db="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</span>'}
  function rec(nb,n,v){return nb?'<b class="rx-rec">Nouveau record en '+n+' !</b>':'<small>Record en '+n+' : '+(v||'—')+'</small>'}
  function fete(C){var st=C.cv.parentNode,b=document.createElement('div'),c=[CO.R,CO.Y,CO.B,CO.G,CO.V];b.className='av-fete';for(var i=0;i<40;i++){var e=document.createElement('i');e.className='c';e.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;background:'+c[i%5];b.appendChild(e)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}
  function ecran(C,t,h,b,cb,ok){C.stop();C.over(t,h,b,cb);if(ok){fete(C);sfx('win')}else sfx('lose')}

  /* ---------- le parcours ---------- */
  function mkNiv(d,lv){var w=Math.floor(lv/PER),L=LV[DIF[d].id][lv],s=partie({mot:'niv',d:d,lv:lv,m:w,opt:L[1],titre:'Niveau '+(lv+1),regle:'Sors ta voiture en '+L[1]+' coups pour avoir 3 étoiles',gauche:1,droite:1,btn:['annule','refait','aide','niveaux'],cri:'DÉGAGÉ !'});
    s.n=lv;s.B=[neufB(s,L,SOLO,monSkin())];
    s.haut=function(g){lab(g,'Niveau '+(lv+1),16,29,19,CO.P,'left');lab(g,DIF[d].n,128,29,15,'#bdb4a5','left');big(g,MO[w].n,480,28,28,CO.P,300);var b=s.B[0];big(g,b.mv,W-104,28,32,b.mv<=s.opt&&!b.aide?CO.P:'#a79c88',70,'right');lab(g,coup(b.mv),W-96,31,17,'#bdb4a5','left')};
    /* objectifs : les étoiles qu'on peut encore avoir */
    s.devant=function(g){var b=s.B[0],e=etoilesDe(Math.max(b.mv,1),s.opt,b.aide);box(g,742,398,196,116,12,'rgba(20,18,16,.35)');box(g,742,394,196,116,12,'#141210');[[3,s.opt],[2,deux(s.opt)],[1,0]].forEach(function(q,i){var y=418+i*34,on=e>=q[0];for(var k=0;k<3;k++)etoile(g,764+k*21,y,9,k<q[0]?on?CO.Y:'#6d6455':'#322d26');lab(g,q[1]?q[1]+' coups':'Sortir',924,y+1,16,on?'#fff':'#857b6b','right')});
      if(s.tuto&&s.ph==='jeu')bulle(g,'Fais glisser cette voiture',832,176,cl(s.t*3))};
    if(d===0&&lv===0&&!fait(0))s.tuto=1;s.pas=function(){if(s.tuto&&s.ph==='jeu'&&!s.B[0].ind){conseil(s,s.B[0]);s.B[0].aide=false}};
    s.surSort=function(){eclats(s,696,266,[CO.Y,CO.R,CO.B,CO.G,'#fff'],46);ph(s,'sort')};depart(s);return s}
  function jouerNiveau(C,d,lv){lance(C,function(){return mkNiv(d,lv)},function(s){var b=s.B[0],k=DIF[d].id,st=etoilesDe(b.mv,s.opt,b.aide),av=et(d,lv),neuf=lv+1>fait(d),w=s.m,fin=lv===199,h;
      if(neuf)C.best('lvl-'+k,lv+1);if(st>av){PP.store('debouche-st-'+k+'-'+(lv+1),st);C.best('et',total())}
      C.win();if(st>av)gagne(st-av+(neuf?1:0)+(neuf&&lv%PER===PER-1?20:0),neuf&&lv%PER===PER-1?'monde terminé à Débouche moi':'niveau réussi à Débouche moi');
      h=PP.parcours.bande({mondes:PMON,pm:PER,etoiles:etoiles(d),n:lv,gagne:true})+etl(st)+stats([[b.mv,'coups'],[s.opt,'pour 3 étoiles']])+'<small>'+(st===3?'Parfait, tu ne peux pas faire mieux':b.aide&&b.mv<=s.opt?'Avec un indice, c\'est 2 étoiles au maximum':'Essaie en '+s.opt+' coups pour les 3 étoiles')+'</small>';
      ecran(C,fin?DIF[d].n+' terminé !':neuf&&lv%PER===PER-1?MO[w].n+' : monde terminé !':'Niveau '+(lv+1)+' réussi !',h+liens([['niveaux','Voir le parcours'],['encore','Rejouer']]),fin?'Voir le parcours':'Niveau suivant',function(){if(fin)parcours(C,d);else jouerNiveau(C,d,lv+1)},true)})}

  /* ---------- parties rapides ---------- */
  function rapide(C,m){var X=DIF[diff],re=function(){rapide(C,m)};
    if(m==='chr')lance(C,function(){var s=partie({mot:'chr',titre:'Contre la montre',regle:'Chaque parking libéré te rend du temps',c:X.c,gauche:1,btn:['annule','refait','passe'],score:0,reste:X.tps});
        s.neuf=function(){s.n++;s.m=(s.n-1)%10;s.B=[neufB(s,pige(s,X.id),SOLO,monSkin())];if(s.n>1)s.B[0].arr=s.t};s.neuf();
        s.haut=function(g){lab(g,X.n,16,29,18,'#bdb4a5','left');big(g,Math.max(0,s.reste).toFixed(s.reste<10?1:0).replace('.',','),480,28,36,s.reste<10?'#ff6a4a':CO.P);lab(g,s.score+' parking'+(s.score>1?'s':''),W-16,29,19,CO.P,'right')};
        s.devant=function(g){chrono(g,s.reste/X.tps)};
        s.pas=function(dt){if(s.ph!=='jeu')return;if(s.att){if(s.t>s.att){s.att=0;s.neuf()}return}s.reste-=dt;if(s.reste<10&&Math.ceil(s.reste)!==s.bip){s.bip=Math.ceil(s.reste);bruit(s,'tick')}if(s.reste<=0){s.B[0].drag=null;ph(s,'fini');s.fin(s)}};
        s.surSort=function(){var bn=Math.round(s.B[0].opt*X.bon);s.score++;s.reste=Math.min(X.tps*1.500,s.reste+bn);s.att=s.t+.85;s.gagnant=null;eclats(s,696,266,[CO.Y,CO.G,'#fff'],30);dit(s,'+'+bn+' s',830,200,1.100);bruit(s,'pickup')};
        s.passe=function(){s.reste-=8;dit(s,'−8 s',480,100,1);bruit(s,'tick');s.neuf()};depart(s,1);return s},
      function(s){var nb=s.score&&C.best('chr-'+X.id,s.score),r=C.best('chr-'+X.id);if(nb)gagne(3+diff*2,'record à Débouche moi');if(s.score)C.win();ecran(C,s.score?s.score+' parking'+(s.score>1?'s':'')+' libéré'+(s.score>1?'s':'')+' !':'Temps écoulé',rec(nb,X.n,r)+liens(),'Rejouer',re,!!nb)});
    if(m==='lim')lance(C,function(){var s=partie({mot:'lim',titre:'Coups comptés',regle:'Pas un coup de trop, et tu as 3 vies',c:X.c,gauche:1,btn:['refait','passe'],score:0});
        s.neuf=function(){s.n++;s.m=(s.n-1)%10;var L=pige(s,X.id);s.max=L[1]+Math.max(1,X.mg-Math.floor(s.score/3));s.B=[neufB(s,L,SOLO,monSkin())];if(s.n>1)s.B[0].arr=s.t};s.neuf();
        s.haut=function(g){var b=s.B[0],r=s.max-b.mv;lab(g,s.score+' parking'+(s.score>1?'s':''),16,29,19,CO.P,'left');big(g,r,470,28,36,r<3?'#ff6a4a':CO.P,80,'right');lab(g,coup(r),482,31,18,'#bdb4a5','left');for(var i=0;i<3;i++)coeur(g,W-26-i*32,28,10,i<s.vies?CO.R:'#3a342c')};
        s.pas=function(){if(s.ph==='jeu'&&s.att&&s.t>s.att){s.att=0;if(s.vies<=0){ph(s,'fini');s.fin(s);return}if(s.rate){s.rate=0;var b=s.B[0];refait(s,0);b.fige=0}else s.neuf()}};
        s.perd=function(m){s.vies--;s.rate=1;s.B[0].fige=1;s.att=s.t+.9;dit(s,m,480,300,.9);bruit(s,'hurt');if(CC)CC.shake(8)};
        s.surCoup=function(){if(s.B[0].mv>=s.max)s.perd('Plus de coups !')};s.surSort=function(){s.score++;s.att=s.t+.85;s.gagnant=null;eclats(s,696,266,[CO.Y,CO.G,'#fff'],30);bruit(s,'pickup')};
        s.passe=function(){s.vies--;bruit(s,'hurt');if(s.vies<=0){ph(s,'fini');s.fin(s)}else s.neuf()};s.refaire=function(){if(s.B[0].mv)s.perd('On recommence, une vie en moins')};depart(s,1);return s},
      function(s){var nb=s.score&&C.best('lim-'+X.id,s.score),r=C.best('lim-'+X.id);if(nb)gagne(3+diff*2,'record à Débouche moi');if(s.score)C.win();ecran(C,s.score?s.score+' parking'+(s.score>1?'s':'')+' libéré'+(s.score>1?'s':'')+' !':'Plus de vies',rec(nb,X.n,r)+liens(),'Rejouer',re,!!nb)});
    if(m==='bot')lance(C,function(){return mkDeux('bot')},function(s){var ok=s.pts[0]>s.pts[1],R=ROB[diff];if(ok){C.win();gagne(R.z,R.n+' battu à Débouche moi')}ecran(C,ok?'Tu bats '+R.n+' !':R.n+' gagne','<span class="db-sc">Toi <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> '+R.n+'</span>'+liens(),'Revanche',re,ok)});
    if(m==='duo')lance(C,function(){return mkDeux('duo')},function(s){var w=s.pts[0]>s.pts[1]?0:1;ecran(C,'J'+(w+1)+(EN()?' wins!':' gagne !'),'<span class="db-sc">J1 <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> J2</span>'+liens(),'Revanche',re,true)})}
  /* ---------- les mini-jeux : 3 vies, de plus en plus dur ---------- */
  function mkMini(k){var X=DIF[diff],J=MJ[k],s=partie({mot:'mj',mj:k,J:J,titre:J.n,regle:J.r,sk:monSkin(),score:0});
    var a={pt:function(n,x,y,bo){s.score+=n;eclats(s,x,y,[CO.Y,CO.G,'#fff'],10);s.plus.push({s:'+'+n,x:x,y:y-30,t:1,c:bo?CO.Y:'#fff'});bruit(s,'pickup')},fini:function(){s.att=s.t+1.15;s.ok=1;s.cri=1;if(s.live)son(520,1040,.22,.08,'triangle',.1)},
      rate:function(m,x,y,suite){s.vies--;s.rouge=1;dit(s,m,x,Math.max(110,y-46),1.300);bruit(s,'hurt');if(CC)CC.shake(8);if(!suite||s.vies<=0){s.att=s.t+1.400;s.ok=0}},dit:function(m,x,y){dit(s,m,x,y,1.600)},
      son:function(n){if(n==='clic')son(300,360,.06,.08,'triangle');else if(n==='klaxon'){son(420,415,.14,.07,'square');son(420,415,.2,.07,'square',.2)}else if(n==='sirene'){son(620,840,.25,.05,'triangle');son(840,620,.25,.05,'triangle',.26)}else if(n==='porte')son(150,70,.22,.18,'square');else if(n==='glisse')son(170,250,.14,.06,'triangle');else bruit(s,'count')},moteur:moteur,choc:choc,fumee:function(x,y){fumee(s,x,y)}};s.a=a;s.plus=[];s.n=1;
    s.neuf=function(){s.m=(s.m0+s.n-1)%10;s.j=J.neuf({d:diff,n:s.n,q:s.q,sk:s.sk,m:s.m});s.it=s.n===1?1.700:2.100;s.id=s.it;s.mots=[]};s.m0=Math.floor(Math.random()*4);s.neuf();
    s.haut=function(g){lab(g,J.n,16,29,18,CO.P,'left');lab(g,'Manche '+s.n,300,29,16,'#bdb4a5');lab(g,X.n,820,29,16,'#bdb4a5','right');big(g,s.score,480,28,38,CO.P,140);for(var i=0;i<3;i++)coeur(g,W-26-i*32,28,10+(i===s.vies?(s.rouge||0)*7:0),i<s.vies||i===s.vies&&s.rouge>.5?CO.R:'#3a342c')};
    /* ce que la manche a de nouveau, les points qui s'envolent, et le glissement d'une manche à l'autre */
    s.devant=function(g){var k=cl(s.it/.22)*cl((s.id-s.it-(s.n>1?.35:0))/.22);if(k>0&&s.ph==='jeu'){g.globalAlpha=k*.45;g.fillStyle='#141210';g.fillRect(0,56,W,H);g.globalAlpha=k;var y=298+(1-k)*24;g.fillStyle='#141210';g.fillRect(0,y-66,W,132);g.fillStyle=CO.Y;g.fillRect(0,y-66,W,5);g.fillRect(0,y+61,W,5);big(g,'Manche '+s.n,480,y-24,40,CO.Y);lab(g,s.j.info,480,y+26,27,'#fff','center',900);g.globalAlpha=1}
      s.plus.forEach(function(p){g.globalAlpha=cl(p.t*2.500);big(g,p.s,p.x+2,p.y-(1-p.t)*46+2,36,'rgba(20,18,16,.75)');big(g,p.s,p.x,p.y-(1-p.t)*46,36,p.c);g.globalAlpha=1});
      if(s.att&&s.ok){var z=bo((s.t-s.att+1.150-.1)/.3);if(z>0)U.at(g,480,290,z,function(){big(g,'BRAVO !',4,5,96,'rgba(0,0,0,.45)');big(g,'BRAVO !',0,0,96,'#fff')})}
      if(s.rouge>0){g.fillStyle='rgba(226,54,27,'+(s.rouge*.28)+')';g.fillRect(0,56,W,H)}
      if(s.gl>0&&s.vieux){var u=1-s.gl;u=u*u*(3-2*u);g.drawImage(s.vieux,0,112,W*2,(H-56)*2,-W*u,56,W,H-56);g.fillStyle='#141210';g.fillRect(W-W*u-5,56,10,H)}};
    s.pas=function(dt){s.rouge=Math.max(0,(s.rouge||0)-dt*2.500);s.gl=Math.max(0,(s.gl||0)-dt*2.600);s.plus=s.plus.filter(function(p){return (p.t-=dt*1.100)>0});if(s.ph!=='jeu'||s.gl>0)return;if(s.it>0){s.it-=dt;return}J.pas(s.j,dt,a);if(s.att&&s.t>s.att){s.att=0;if(s.vies<=0){ph(s,'fini');s.fin(s);return}s.vieux=grande(s);if(s.ok)s.n++;s.neuf();s.gl=1}};depart(s,1);return s}
  function grande(s){var c=document.createElement('canvas');c.width=W*2;c.height=H*2;var g=c.getContext('2d');g.scale(2,2);try{peint(s,g)}catch(e){}return c}
  function mini(C,k){lance(C,function(){return mkMini(k)},function(s){var X=DIF[diff],c='mj-'+k+'-'+X.id,nb=s.score&&C.best(c,s.score),r=C.best(c);if(nb)gagne(3+diff*2,'record à Débouche moi');if(s.score)C.win();
      ecran(C,nb?'Nouveau record !':'Partie finie',stats([[s.score,'point'+(s.score>1?'s':'')],[s.n,'manche'+(s.n>1?'s':'')],[r||0,'record']])+liens(),'Rejouer',function(){mini(C,k)},!!nb)})}
  /* deux parkings identiques, le premier sorti marque la manche */
  function mkDeux(mot){var X=DIF[diff],R=ROB[diff],but=mot==='bot'?2:3,s=partie({mot:mot,titre:mot==='bot'?'Contre '+R.n:'2 joueurs',regle:mot==='bot'?'Le même parking pour vous deux : sors le premier':tactile()?'Le même parking : J1 à gauche, J2 à droite':'Le même parking : J1 à la souris, J2 aux flèches et Entrée',c:X.c,btn:mot==='bot'?['annule','refait']:null});
    if(mot==='bot')s.rob=R;
    s.neuf=function(){s.n++;s.m=(s.n*3-3+diff)%10;var L=mot==='bot'?pige(s,R.p,R.k):pige(s,X.id,120),a=monSkin(),b=SK[(SK.indexOf(a)+1+diff)%SK.length];s.B=[neufB(s,L,DEUX[0],a),neufB(s,L,DEUX[1],b)];s.B[0].coul=CO.R;s.B[1].coul=mot==='bot'?'#5b6270':CO.B;s.gagnant=null;if(mot==='duo'&&!tactile())s.B[1].kb=true};s.neuf();
    s.haut=function(g){if(mot==='bot')scores(g,s,['Toi',CO.R],[R.n,'#8d95a5'],but);else scores(g,s,['J1',CO.R],['J2',CO.B],but)};
    s.surSort=function(k){s.pts[k]++;ph(s,'sort');eclats(s,k?720:240,280,[k?'#8d95a5':CO.R,CO.Y,'#fff'],40);bruit(s,mot==='duo'||!k?'pickup':'hurt');s.cri=mot==='duo'?(k?'J2 SORT !':'J1 SORT !'):k?R.n.toUpperCase()+(EN()?' IS OUT!':' SORT !'):'TU SORS !'};
    s.suite=function(){if(s.t<1.900)return true;if(Math.max(s.pts[0],s.pts[1])>=but)return false;s.vieux=photo(s);s.neuf();s.titre='Manche '+s.n;depart(s);return true};depart(s,1);return s}

  /* ---------- menu ---------- */
  function vue(){return $('v-'+ID)}
  function pan(C){var v=vue(),p=v.querySelector('.av.rx:not(.rx-bas)');if(!p){p=document.createElement('section');p.className='av rx';v.insertBefore(p,v.querySelector('.ag-modes'));p.addEventListener('click',function(e){var b=e.target.closest('[data-db]');if(b&&!b.disabled)agit(C,b.dataset.db)})}return p}
  function sansRegle(){var e=vue().querySelector('.rx-bas');if(e)e.hidden=true}
  function regle(h){var v=vue(),e=v.querySelector('.rx-bas');if(!e){e=document.createElement('div');e.className='av rx rx-bas'}e.innerHTML=h;e.hidden=false;function place(){if(v.lastElementChild!==e)v.appendChild(e)}place();setTimeout(place,60);setTimeout(place,1500)}
  function ouvre(C){sansRegle();C.stop();C.hide();S=null;if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode))PP_fs.toggle(C.cv.parentNode);retour(C,false);vue().classList.add('av-on','av-solo')}
  function retour(C,on){var v=vue(),b=v.querySelector('.av-ret');if(!b){b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.db='menu';b.textContent='← Menu du jeu';v.insertBefore(b,$(ID+'-hud'))}b.hidden=!on}
  /* icônes des modes, toujours en mouvement (voir debouche.css) */
  var ICO={
    chr:'<svg class="ic-chr" viewBox="0 0 32 28" aria-hidden="true"><path d="M13 1h6v3h-6zM24 5l2.200 2.200-1.800 1.800-2.200-2.200z"/><circle cx="16" cy="16" r="11"/><circle class="n" cx="16" cy="16" r="8"/><path class="a" d="M15 9.500h2V17h-2z"/></svg>',
    lim:'<svg class="ic-lim" viewBox="0 0 32 28" aria-hidden="true"><rect x="1" y="8" width="17" height="12" rx="3.500"/><rect class="n" x="9.500" y="10" width="4" height="8" rx="1"/><g><path class="f" d="M20 12.500h4V9l6 5-6 5v-3.500h-4z"/></g></svg>',
    bot:'<svg class="ic-bot" viewBox="0 0 32 28" aria-hidden="true"><g class="t"><path d="M15 3h2v3h-2z"/><circle class="a" cx="16" cy="2.600" r="2.100"/><path class="o" d="M3 11.500h2.200v6H3zM26.800 11.500H29v6h-2.200z"/><rect x="6" y="5.500" width="20" height="19" rx="3"/><g class="y"><rect class="n" x="10.500" y="10" width="4" height="5" rx="1"/><rect class="n" x="17.500" y="10" width="4" height="5" rx="1"/></g><rect class="n b" x="11" y="18.500" width="10" height="2.400" rx="1"/></g></svg>',
    duo:'<svg class="ic-duo" viewBox="0 0 32 28" aria-hidden="true"><g><circle cx="9.500" cy="9" r="4"/><path d="M4 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g><g><circle cx="22.500" cy="9" r="4"/><path d="M17 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g></svg>'};
  var ETO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.700.9-4.900 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.400 9.500l6.700-.9z"/></svg>',CAD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.500v11h-13V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z"/></svg>';
  function carteM(k,n,d,x){return '<button type="button" class="av-c rx-m" data-db="r:'+k+'"><span class="av-i">'+ICO[k]+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span><span class="av-x" data-x="'+k+'">'+(x||'')+'</span></button>'}
  function recs(C){var X=DIF[diff],a=C.best('chr-'+X.id),b=C.best('lim-'+X.id),R={chr:a?'Record : '+a:'',lim:b?'Record : '+b:'',bot:diff===3?'Face au Patron':'Face à '+ROB[diff].n,duo:''};Object.keys(MJ).forEach(function(k){var v=C.best('mj-'+k+'-'+X.id);R['mj-'+k]=v?'Record : '+v:'Pas encore joué'});return R}
  function resume(){var d=diff,f=fait(d),n=Math.min(199,f),w=Math.floor(n/PER),L=LV[DIF[d].id][n];return '<small>Parcours '+DIF[d].n.toLowerCase()+' · monde '+(w+1)+' · '+MO[w].n+'</small><b>'+(f>=200?'Tout est fini':'Niveau '+(n+1))+'</b><i>'+(f>=200?'Va chercher les étoiles qui te manquent':'Sors ta voiture en '+L[1]+' coups')+'</i>'+PP.parcours.bande({mondes:PMON,pm:PER,etoiles:etoiles(d)})+'<div class="av-pg"><em>'+f+' / 200 niveaux · '+somme(d,0,f)+' ★</em></div><div class="av-hb">'+(f>=200?'':'<button type="button" class="av-big" data-db="n:'+n+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>'+(f?'Continuer':'Commencer')+'</span></button>')+'<button type="button" class="av-line" data-db="niveaux">Voir le parcours</button></div>'}
  function menu(C){ouvre(C);panneau='menu';var R0=recs(C),h;
    h='<div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt">'+resume()+'</div></div>';
    h+='<section class="av-sec rx-sec"><h3>Difficulté</h3><div class="rx-dif" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(X,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-db="d:'+i+'">'+X.n+'</button>'}).join('')+'</div><p class="rx-dt" aria-live="polite"><span>'+DIF[diff].t+'</span></p></section>';
    h+='<section class="av-sec rx-sec"><h3>Partie rapide</h3><div class="av-g rx-rap">'+carteM('chr','Contre la montre','Libère le plus de parkings possible',R0.chr)+carteM('lim','Coups comptés','Pas un coup de trop, 3 vies',R0.lim)+carteM('bot','Contre le robot','Même parking, tu vois sa souris',R0.bot)+carteM('duo','2 joueurs',tactile()?'Même écran, chacun son côté':'J1 à la souris, J2 au clavier','')+'</div></section>';
    h+='<section class="av-sec rx-sec"><h3>Mini-jeux</h3><div class="rx-g db-g">'+Object.keys(MJ).map(function(k){return '<button type="button" class="rx-j" data-db="mj:'+k+'"><span class="db-v"><canvas width="480" height="270" aria-hidden="true"></canvas></span><b>'+MJ[k].n+'</b><small>'+MJ[k].d+'</small><em data-x="mj-'+k+'">'+R0['mj-'+k]+'</em></button>'}).join('')+'</div></section>';
    regle('<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div><p>Ta voiture a un contour blanc. Fais glisser les autres pour dégager la route, puis sors par la barrière à droite. Les voitures avancent et reculent, elles ne tournent pas. Moins tu fais de coups, plus tu gagnes d\'étoiles.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Débouche moi. Vous pouvez vous entraider sur le même parking, ou faire la course, chacun sur le sien.</p></div></section>');
    pan(C).innerHTML=h;teinte(C);lanceDemo(C)}
  function teinte(C){var p=pan(C);p.style.setProperty('--rx',DIF[diff].c);p.style.setProperty('--k',diff)}
  function change(C,i){if(i===diff)return;var av=diff;diff=i;PP.store('db-dif',i);var p=pan(C),R0=recs(C);teinte(C);p.querySelectorAll('.rx-dif button').forEach(function(b,k){b.setAttribute('aria-checked',k===i)});p.querySelector('.rx-dt').innerHTML='<span class="'+(i>av?'dr':'ga')+'">'+DIF[i].t+'</span>';
    var t=p.querySelector('.av-gt');t.innerHTML=resume();t.classList.remove('rx-chg');void t.offsetWidth;t.classList.add('rx-chg');
    p.querySelectorAll('[data-x]').forEach(function(e){if(e.textContent!==R0[e.dataset.x]){e.textContent=R0[e.dataset.x];e.classList.remove('rx-chg');void e.offsetWidth;e.classList.add('rx-chg')}});}
  function vignette(c,d,lv){var x=c.getContext('2d'),w=Math.floor(lv/PER),b=parking(LV[DIF[d].id][lv][0],w*3+lv,300,96,60,monSkin());x.setTransform(.5,0,0,.5,0,0);x.translate(-60,-50);x.scale(1.125,1.125);D.decorDirect(x,w,[[280,40,400,440],[640,200,400,90]],44);b.mini=1;b.porte=ouvert(b)?1:0;D.plateau(x,b,{m:w,lane:320,t:.4});x.setTransform(1,0,0,1,0,0)}
  /* les images des mini-jeux : le vrai jeu, joué par un robot */
  function apercu(c,k,n){var J=MJ[k],x=c.getContext('2d'),f=document.createElement('canvas'),v={},s,o,m={trace:3,carre:1,garage:0,cherche:7}[k];f.width=960;f.height=540;D.decorDirect(f.getContext('2d'),m,J.zones);
    v.parts=[];function neuf(){o={d:k==='trace'?1:0,n:k==='cherche'?4:k==='garage'?3:k==='carre'?4:3,q:PP_REFLEX.rng(n+=17),sk:monSkin(),m:m};s=J.neuf(o);v.at=0}function rien(){}
    var a={pt:rien,dit:rien,fini:function(){v.at=1.1},rate:function(m,x,y,su){if(!su)v.at=1.1},son:rien,moteur:rien,choc:rien,fumee:rien};neuf();
    v.pas=function(dt){if(v.at&&(v.at-=dt)<=0)neuf();J.auto(s,dt,a);J.pas(s,dt,a)};
    v.peint=function(t){x.setTransform(.5,0,0,.5,0,0);x.translate(-55,-62);x.scale(1.1157,1.1157);x.drawImage(f,0,0,W,H);J.dessin(s,x,t);if(s.cu){v.cx=v.cx==null?s.cu[0]:v.cx+(s.cu[0]-v.cx)*.3;v.cy=v.cy==null?s.cu[1]:v.cy+(s.cu[1]-v.cy)*.3;D.curseur(x,v.cx,v.cy,CO.R,'',2)}else v.cx=null};
    for(var i=0;i<(k==='carre'?240:k==='garage'?80:40);i++)v.pas(1/30);return v}
  function apercus(C){var l=[].map.call(pan(C).querySelectorAll('.db-g canvas'),function(c,i){var v=apercu(c,Object.keys(MJ)[i],i*7+5);v.c=c;v.peint(1);return v});return function(dt,t){l.forEach(function(v){v.dt=(v.dt||0)+dt;if(v.dt<1/31)return;var r=v.c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){v.pas(Math.min(.06,v.dt));v.peint(t)}v.dt=0})}}
  /* la démonstration : un robot libère un parking dans chaque monde */
  var dr=0;
  function stopDemo(){cancelAnimationFrame(dr);dr=0;demo=null}
  function neufDemo(n,lv){var s=partie({live:false,mot:'demo',titre:'',c:null,ct:.9,rob:{n:'',f:.42,e:0},rat:n});s.m=(n+Math.floor(Math.min(199,fait(diff))/PER))%10;s.titre=MO[s.m].n;s.n=n;s.B=[neufB(s,LV.easy[lv!=null?lv:(n*37+11)%200],SOLO,monSkin())];s.cri='';return s}
  function lanceDemo(C){stopDemo();var c=pan(C).querySelector('.rx-demo canvas');if(!c)return;var g=c.getContext('2d'),calme=!!window.PP_LEGER||matchMedia('(prefers-reduced-motion:reduce)').matches,n=0,l=0,minis=apercus(C);demo=neufDemo(0);demo.ph='jeu';demo.t=1;
    (function f(t){if(!demo||!c.isConnected||PP.cur()!==ID)return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;var r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){if(!calme){pas(demo,dt);if(demo.ph==='fini'){var v=photo(demo);demo=neufDemo(++n);demo.vieux=v}}peint(demo,g)}if(calme)return;minis(dt,t/1000);dr=requestAnimationFrame(f)})(performance.now())}

  /* les niveaux : le parcours commun à tous les jeux (parcours.js), un par difficulté */
  var DEC=['ville','foret','desert','mer','champi','neige','mer','ville','nuit','volcan'],PMON=MO.map(function(M,i){return {n:M.n,c:M.c,t:M.t,s:DEC[i]}});
  function etoiles(d){for(var i=0,f=fait(d),t='';i<f;i++)t+=Math.max(1,et(d,i));return t}
  function parcours(C,d,w,ch){ouvre(C);panneau='niveaux';if(d!==diff){diff=d;PP.store('db-dif',d)}teinte(C);var f=fait(d),k=DIF[d].id,sel=null,i;
    if(w!=null&&f>=w*PER)for(sel=w*PER,i=sel;i<sel+PER;i++)if(i>=f){sel=i;break}
    PP.parcours.ouvre(pan(C),{id:ID+'-'+k,pm:PER,mondes:PMON,etoiles:etoiles(d),sel:sel,haut:'<div class="rx-dif db-pd'+(ch?' rx-chg':'')+'" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(X,i){return '<button type="button" role="radio" aria-checked="'+(i===d)+'" data-db="pd:'+i+'">'+X.n+'</button>'}).join('')+'</div>',
      niveau:function(n){var o=LV[k][n][1];return {n:LV[k][n][0].replace(/[^A-Za-z]/g,'').split('').filter(function(q,i,t){return t.indexOf(q)===i}).length-1+' voitures à déplacer',but:'Sors ta voiture en '+o+' coups',e:['Sors ta voiture','En '+deux(o)+' coups au plus','En '+o+' coups, sans indice']}},
      apercu:function(c,n){vignette(c,d,n)},jouer:function(n){jouerNiveau(C,d,n)},retour:function(){menu(C)}});
    if(!ch)window.scrollTo(0,0)}

  function agit(C,a){var p=a.split(':');if(p[0]!=='rg')sfx('ui');if(a==='menu')menu(C);else if(a==='regl')attente(C);else if(a==='niveaux')parcours(C,S&&S.mot==='niv'?S.d:diff,S&&S.mot==='niv'?S.m:null);else if(p[0]==='mj')mini(C,p[1]);else if(a==='encore'&&S&&S.relance)S.relance();else if(p[0]==='n')jouerNiveau(C,diff,+p[1]);else if(p[0]==='pd'){if(+p[1]!==diff)parcours(C,+p[1],null,1)}else if(p[0]==='d')change(C,+p[1]);else if(p[0]==='r')rapide(C,p[1])}
  document.addEventListener('click',function(e){if(PP.cur()!==ID||!CC)return;var b=e.target.closest('[data-db]');if(!b||b.closest('.av.rx'))return;e.preventDefault();var p=b.dataset.db.split(':');
    if(p[0]==='rg'){if(!net.isHost)return;sfx('ui');REG[p[1]]=p[1]==='m'?p[2]:+p[2];peintReg();envoieReg();return}agit(CC,b.dataset.db)});

  /* ---------- salon ---------- */
  var MS={coop:['Entraide','Tout le monde sur le même parking : bougez les voitures ensemble, avec la souris de chacun.'],crs:['Course','Chacun a son parking, le même pour tous. Le premier sorti marque 3 points, le deuxième 2, le troisième 1.']};
  function reglages(){function r(k,l,v){return '<span class="rx-rg"><em>'+l+'</em><span>'+v.map(function(x){return '<button type="button" data-db="rg:'+k+':'+x[0]+'" aria-pressed="'+(REG[k]===x[0])+'">'+x[1]+'</button>'}).join('')+'</span></span>'}
    return '<span class="db-ms">'+['coop','crs'].map(function(k){return '<button type="button" data-db="rg:m:'+k+'" aria-pressed="'+(REG.m===k)+'">'+dess(k)+'<b>'+MS[k][0]+'</b><small>'+MS[k][1]+'</small></button>'}).join('')+'</span>'+r('N','Parkings',[[3,'3'],[5,'5'],[10,'10'],[15,'15']])+r('d','Difficulté',DIF.map(function(X,i){return [i,X.n]}))}
  function dess(k){return k==='coop'?'<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="15" y="1" width="34" height="32" rx="4"/><path class="s1" d="M20 7l9 5.500-4.200 1-2 4z"/><path class="s2" d="M34 15l9 5.500-4.200 1-2 4z"/></svg>':'<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="2" y="4" width="27" height="26" rx="4"/><rect x="35" y="4" width="27" height="26" rx="4"/><path class="s1" d="M10 11l9 5.500-4.200 1-2 4z"/><path class="s2" d="M43 11l9 5.500-4.200 1-2 4z"/></svg>'}
  function regInvite(m){if(!m||!MS[m.m])return '';return '<span class="db-ms un"><span>'+dess(m.m)+'<b>'+MS[m.m][0]+'</b><small>'+MS[m.m][1]+'</small></span></span><span class="rx-rg"><em>Partie</em><span class="rx-dit">'+m.N+' parkings · '+DIF[m.d].n+'</span></span>'}
  function envoieReg(){net.broadcast({t:'db-set',m:REG.m,N:REG.N,d:REG.d})}
  function peintReg(){var e=vue().querySelector('.rx-regs');if(e)e.innerHTML=reglages()}
  function salon(C){var v=vue();sansRegle();stopDemo();S=null;HO=null;panneau='salon';v.classList.remove('av-on','av-solo');retour(C,false);C.keysText('Entraidez-vous sur le même parking, ou faites la course chacun sur le vôtre');
    C.listen(function(m,from){recoit(C,m,from)});attente(C);if(net.isHost)envoieReg();else net.send({t:'db-q'})}
  function attente(C,t,h){C.stop();C.over(t||'Débouche moi entre potes',(h||'')+(net.isHost?t?'<span class="av-lk"><button type="button" class="mm-link" data-db="regl">Changer les réglages</button></span>':'<span class="rx-regs">'+reglages()+'</span>':t?'<i class="rx-att">Le chef du salon lance la suite</i>':'<span class="rx-regs rx-set">'+regInvite(C._set)+'</span><i class="rx-att">Le chef du salon va lancer la partie</i>'),net.isHost?(t?'Rejouer':'Lancer la partie'):false,net.isHost?function(){hote(C)}:null)}
  /* le chef : il choisit les parkings, valide les coups du parking commun et compte les points */
  function hote(C){var k='debouche-duo-'+DIF[REG.d].id;HO={m:REG.m,n:0,N:REG.N,d:REG.d,pts:{},noms:{},cp:{},mv:0,op:0,lv:Math.min(199,+(PP.store(k))||0),cle:k,q:PP_REFLEX.rng((Math.random()*1e9)|0),sac:[]};hoteManche(C)}
  function hoteManche(C){var h=HO;h.n++;net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name});
    if(h.n>1&&h.m==='coop')h.lv=(h.lv+1)%200;var L=LV[DIF[h.d].id],lv=h.m==='coop'?h.lv:L.indexOf(pige(h,DIF[h.d].id));
    h.r={};h.ids=net.players.map(function(p){return p.id});h.un=0;h.lim=60+L[lv][1]*9;h.b=parking(L[lv][0],0,0,0,72);h.b.cp={};h.ph='r';var ct=h.n===1?3:1.300;h.t0=PP.temps()+ct*1000;h.msg={t:'db-r',mo:h.m,n:h.n,N:h.N,d:h.d,lv:lv,dep:h.n===1?1:0,ct:ct,ids:h.ids,pts:h.pts,noms:h.noms,lim:h.lim};net.all(h.msg)}
  function hotePas(C){var h=HO;if(!h||!net.isHost)return;var now=PP.temps(),e=(now-h.t0)/1000;
    if(h.ph==='r'&&h.m==='crs'){var ici=h.ids.filter(function(i){return net.slot(i)>=0});if(ici.length&&ici.every(function(i){return h.r[i]})||h.un&&now-h.un>30000||e>h.lim+1){var l=Object.keys(h.r).sort(function(a,b){return h.r[a]-h.r[b]});l.forEach(function(i,n){if(n<3)h.pts[i]=(h.pts[i]||0)+3-n});h.ph='w';h.t1=now+3400;net.all({t:'db-res',n:h.n,l:l,r:h.r,pts:h.pts})}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.N){hoteManche(C);return}h.ph='fin';var pts={};net.players.forEach(function(p){pts[p.id]=h.pts[p.id]||0});net.all({t:'db-fin',mo:h.m,N:h.N,d:h.d,mv:h.mv,op:h.op,pts:pts,noms:h.noms})}}
  function hoteCoup(m,from){var h=HO,b=h.b,ok=0;if(b.fini)return;
    if(m.t==='db-v'){var o=b.cars[m.i|0],v=m.p|0;if(o){var r=libre(b,o);if(v>=r[0]&&v<=r[1]&&bouge(b,o,v)){ok=1;h.pts[from]=(h.pts[from]||0)+1}}}
    if(m.t==='db-u'){var u=b.hist.pop();if(u){remet(b,u.p);b.mv=u.m}}
    if(m.t==='db-rs'){var c=lit(b.code,0);b.cars.forEach(function(o,i){o.r=c[i].r;o.c=c[i].c});b.mv=0;b.hist=[]}
    var ind=null;if(m.t==='db-i'){var q=resout(b);if(q&&q[0])ind=q[0]}
    b.fini=dehors(b);net.all({t:'db-m',n:h.n,p:places(b),mv:b.mv,q:from,i:ok?m.i:-1,ind:ind,k:m.t,pts:h.pts,f:b.fini?1:0});
    if(b.fini){h.mv+=b.mv;h.op+=LV[DIF[h.d].id][h.lv][1];if(h.lv+1>(+(PP.store(h.cle))||0))PP.store(h.cle,h.lv+1);h.ph='w';h.t1=PP.temps()+2600}}
  function nomDe(s,id){return s.noms&&s.noms[id]||(net.players||[]).filter(function(p){return p.id===id}).map(function(p){return p.name})[0]||'?'}
  /* bandeau du salon : tout le monde, à sa couleur */
  function hautSalon(s,g){var l=(net.players||[]),w=Math.min(176,(W-170)/Math.max(1,l.length)),i;l.forEach(function(p,i){var c=couleur(p.id),x=12+i*w,me=p.id===net.me.id;box(g,x,9,w-8,38,9,me?c:'#2a2622');box(g,x,9,7,38,3.500,s.rat[p.id]?CO.Y:c);lab(g,p.name,x+17,29,15,'#fff','left',w-64);big(g,Math.round(s.pv[p.id]||0),x+w-25,28,25,me?'#fff':CO.Y)});lab(g,'Parking '+s.sn+' / '+s.sN,W-14,29,17,CO.P,'right')}
  function mkCoop(m){var L=LV[DIF[m.d].id][m.lv],me=net.me.id,s=partie({mot:'coop',salon:1,m:Math.floor(m.lv/PER),titre:'Niveau '+(m.lv+1),regle:'Même parking pour tous : entraidez-vous !',gauche:1,droite:1,btn:['annule','refait','aide'],cri:'DÉGAGÉ !'});s.n=m.lv;s.B=[neufB(s,L,SOLO,monSkin())];
    s.haut=function(g){hautSalon(s,g)};s.devant=function(g){var b=s.B[0];box(g,742,434,196,80,12,'rgba(20,18,16,.35)');box(g,742,430,196,80,12,'#141210');big(g,b.mv,800,471,42,CO.P,90);lab(g,coup(b.mv),832,458,17,'#fff','left');lab(g,'record '+L[1],832,482,15,'#bdb4a5','left')};
    s.envoi=function(k,o,v){var b=s.B[0],i=b.cars.indexOf(o);bouge(b,o,v);pose();net.send({t:'db-v',n:s.sn,i:i,p:v})};return s}
  function mkCourse(m){var L=LV[DIF[m.d].id][m.lv],me=net.me.id,ids=m.ids.filter(function(i){return net.slot(i)>=0||i===me}),joue_=ids.indexOf(me)>=0,l=(joue_?[me]:[]).concat(ids.filter(function(i){return i!==me})),n=l.length,s=partie({mot:'crs',salon:1,m:(m.lv+m.n)%10,titre:'Course',regle:'Chacun son parking : sors le premier',btn:joue_?['annule','refait']:null,lim:m.lim});if(!joue_)s.moi=-1;
    var G=[];if(n<=2)G=[DEUX[0],DEUX[1]];else{G=[{x:28,y:92,cs:64,lane:84}];var a=n-1,cx=a<=2?1:a<=4?2:3,li=Math.ceil(a/cx),lw=440/cx,lh=462/li,cs=Math.floor(Math.min((lw-34)/6.400,(lh-46)/6));for(var i=0;i<a;i++)G.push({x:510+(i%cx)*lw+(lw-cs*6)/2-4,y:72+Math.floor(i/cx)*lh+30,cs:cs,lane:cs*.45})}
    s.n=m.lv;s.B=l.slice(0,G.length).map(function(id,i){var b=neufB(s,L,G[i],id===me?monSkin():SK[0]);b.coul=couleur(id);b.id=id;b.nom=nomDe({noms:m.noms},id);if(id!==me)b.rc={x:3,y:3,tx:3,ty:3,on:0,c:couleur(id),n:b.nom};return b});
    s.haut=function(g){hautSalon(s,g)};s.devant=function(g){chrono(g,1-(s.ph==='jeu'?s.t:s.lim)/s.lim);s.B.forEach(function(b,i){var x=b.x+b.cs*3;if(n>2&&i||n<=2&&i&&joue_||!joue_){lab(g,b.nom+' · '+b.mv,x,n>2?b.y-b.cs*.2-12:b.y+b.cs*6+34,n>2?15:18,s.m===8||s.m===9||s.m===4?'#fff':CO.K,'center',b.cs*6)}if(s.rat[b.id]&&s.ph==='jeu')U.at(g,x,b.y+b.cs*3,bo(cl((s.t-b.ft)/.3)),function(){box(g,-b.cs*2.200,-b.cs*.8,b.cs*4.400,b.cs*1.600,b.cs*.25,b.coul);big(g,sec(s.rat[b.id]),0,0,b.cs*.95,'#fff',b.cs*4)})})
      if(s.un&&s.ph==='jeu'&&joue_&&!s.rat[me]){var r=30-(s.t-s.un);if(r>0)bulle(g,'Dépêche-toi : '+Math.ceil(r)+' s',508,H-29,1)}
      if(s.ph==='bilan')podium(s,g,cl(s.t/.22))};
    s.surSort=function(k){if(k===s.moi){s.rat[me]=Math.max(1,Math.round(s.t*1000));s.B[0].ft=s.t;eclats(s,400,260,[couleur(me),CO.Y,'#fff'],40);bruit(s,'pickup');net.send({t:'db-h',n:s.sn,ms:s.rat[me]})}};
    s.surCoup=s.surRemet=function(k){if(k===s.moi){var b=s.B[0];net.relay({t:'db-p',n:s.sn,p:places(b),mv:b.mv})}};return s}
  function podium(s,g,k){var r=s.res,l=r.l;if(!l.length){bande(g,k,CO.K,'Personne !','Aucune voiture n\'est sortie');return}bande(g,k,couleur(l[0]),l[0]===net.me.id?'Tu gagnes !':nomDe(s,l[0])+(EN()?' wins!':' gagne !'),'','#fff');if(k<1)return;l.slice(0,3).forEach(function(i,n){var a=eo((s.t-.2-n*.1)/.25);g.globalAlpha=a;lab(g,(n+1)+'. '+nomDe(s,i),W-190+(1-a)*40,H-83+n*31,19,'#fff','right',210);lab(g,sec(r.r[i])+' · +'+(3-n),W-34+(1-a)*40,H-83+n*31,19,'#fff','right');g.globalAlpha=1})}
  function recoit(C,m,from){if(!m)return;var h=HO,me=net.me.id;
    if(m.t==='rel'){var d=m.d,q=m.from;if(!d||!S||!S.salon||d.n!==S.sn||q===me)return;var b;
      if(S.mot==='coop'){b=S.B[0];if(d.t==='db-d'){if(d.i>=0&&b.cars[d.i])b.tenus[d.i]={off:d.o,c:couleur(q),q:q,t:performance.now()};else for(var i in b.tenus)if(b.tenus[i].q===q)delete b.tenus[i]}return}
      b=S.B.filter(function(x){return x.id===q})[0];if(!b)return;
      if(d.t==='db-p'&&Array.isArray(d.p)){b.tenus={};remet(b,d.p);b.mv=d.mv|0;if(dehors(b)&&!b.exit)b.exit=.001}
      if(d.t==='db-c'&&b.rc){b.rc.tx=d.x;b.rc.ty=d.y;b.rc.on=d.on;b.tenus={};if(d.i>=0&&b.cars[d.i])b.tenus[d.i]={off:d.o,c:b.coul}}return}
    if(net.isHost&&h&&h.ph==='r'&&m.n===h.n){
      if(h.m==='coop'&&/^db-(v|u|rs|i)$/.test(m.t)){if(PP.temps()>h.t0-300)hoteCoup(m,from);return}
      if(m.t==='db-h'&&h.m==='crs'&&h.ids.indexOf(from)>=0&&!h.r[from]){var v=+m.ms;if(v>200&&v<4e6){h.r[from]=v;if(!h.un)h.un=PP.temps();net.all({t:'db-k',n:h.n,id:from,ms:v})}return}}
    if(m.t==='migrated'||m.t==='closed'||m.t==='kicked'){HO=null;setTimeout(function(){if(PP.cur()===ID){C.mode=net.inRoom()?'online':'solo';C.d.setup(C);C.loop()}},60);return}
    if(m.t==='players'){if(net.isHost)envoieReg();if(S&&S.mot==='coop')for(i in S.B[0].tenus)if(net.slot(S.B[0].tenus[i].q)<0)delete S.B[0].tenus[i];return}
    if(m.t==='db-q'){if(net.isHost){envoieReg();if(h&&h.ph==='r'&&PP.temps()>h.t0){var x={};for(var k in h.msg)x[k]=h.msg[k];x.re=1;x.dep=0;x.ct=.8;x.pts=h.pts;if(h.m==='coop'){x.p=places(h.b);x.mv=h.b.mv}net.broadcast(x)}}return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='db-set'&&!net.isHost&&DIF[m.d]&&MS[m.m]){C._set=m;var e=vue().querySelector('.rx-set');if(e)e.innerHTML=regInvite(m);return}
    if(m.t==='db-r'&&MS[m.mo]&&DIF[m.d]&&LV[DIF[m.d].id][m.lv]){if(m.re&&S&&S.salon&&S.sn===m.n&&C.running)return;var vx=S&&S.salon&&C.running?S:null,ph0=vx?photo(vx):null;panneau='jeu';
      var s=S=m.mo==='coop'?mkCoop(m):mkCourse(m);s.sn=m.n;s.sN=m.N;s.pts=m.pts;s.noms=m.noms;s.rat={};s.pv=vx?vx.pv:{};s.dep=m.dep;s.ct=m.ct;s.vieux=ph0;if(vx)s.iris=vx.iris;if(m.p){remet(s.B[0],m.p);s.B[0].mv=m.mv}if(!C.running||m.dep)C.go();return}
    if(!S||!S.salon||m.n!=null&&m.n!==S.sn)return;s=S;
    if(m.t==='db-m'&&s.mot==='coop'){b=s.B[0];if(s.ph==='carte')ph(s,'jeu');var dg=b.drag;remet(b,m.p,dg&&dg.o);b.mv=m.mv;s.pts=m.pts;if(m.i>=0){delete b.tenus[m.i];if(m.q!==me){pose();if(PP.souris&&PP.souris.plus)PP.souris.plus(m.q,1)}}if(dg){var r=libre(b,dg.o);dg.lo=r[0]-place(dg.o);dg.hi=r[1]-place(dg.o);dg.off=Math.max(dg.lo,Math.min(dg.hi,dg.off))}
      if(!m.f)b.hist=b.mv?[1]:[];b.ind=m.ind&&b.cars[m.ind.i]?{o:b.cars[m.ind.i],to:m.ind.to}:null;if(m.ind)bruit(s,'pickup');if(m.k==='db-rs'||m.k==='db-u')bruit(s,'ui');
      if(m.f&&!b.exit){b.exit=.001;b.drag=null;moteur();ph(s,'sort');s.suite=function(){return true};eclats(s,696,266,[CO.Y,CO.R,CO.B,CO.G,'#fff'],46);bruit(s,'win')}}
    if(m.t==='db-k'){s.rat[m.id]=m.ms;if(s.un==null)s.un=s.t;s.B.forEach(function(b){if(b.id===m.id&&b.ft==null)b.ft=s.t});if(m.id!==me)bruit(s,'hit')}
    if(m.t==='db-res'){s.res={l:m.l||[],r:m.r||{}};s.pts=m.pts;s.B.forEach(function(b){b.drag=null});ph(s,'bilan');var w=s.res.l[0];if(w){eclats(s,480,H-60,[couleur(w),'#fff'],50);bruit(s,w===me?'win':'hit')}else bruit(s,'tick')}
    if(m.t==='db-fin'){var P=m.pts,l=Object.keys(P).sort(function(a,b){return P[b]-P[a]}),coop=m.mo==='coop';S=null;panneau='salon';if(net.isHost)HO=null;
      if(coop){C.win();gagne(2*m.N,'entraide à Débouche moi');attente(C,m.N+' parkings libérés !',stats([[m.mv,'coups à vous tous'],[m.op,'au minimum']])+'<span class="db-eq">'+l.map(function(i){return '<span style="--c:'+couleur(i)+'"><b>'+esc(m.noms[i]||'?')+'</b> '+P[i]+' coup'+(P[i]>1?'s':'')+'</span>'}).join('')+'</span>');fete(C);sfx('win');return}
      var ega=l.length>1&&P[l[0]]===P[l[1]],ga=l[0]===me&&l.length>1&&!ega;if(ga){C.win();gagne(10,'course gagnée à Débouche moi')}if(net.isHost){var gp=l.filter(function(i){return P[i]>0});if(PP.soiree&&l.length>1&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return P[i]}))}
      attente(C,l.length<2?'Partie finie':ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+(EN()?' wins the game!':' gagne la partie !'),l.length<2?'<b>'+(P[me]||0)+'</b> points':PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:P[i],t:P[i]+' point'+(P[i]>1?'s':'')}})));if(ga)fete(C);sfx(ga?'win':'hit')}}
  /* pendant la course, ma souris et la voiture que je tiens sont envoyées sur mon parking */
  function envoiSouris(s){var t=performance.now();if(t-(s.et||0)<(net.relais?130:60))return;var b=s.B[0],d=b.drag,i=d?b.cars.indexOf(d.o):-1,o=d?Math.round(d.off*50)/50:0,k;
    if(s.mot==='coop'){k=i+':'+o;if(k===s.ek)return;s.ek=k;s.et=t;net.relay({t:'db-d',n:s.sn,i:i,o:o});return}
    if(s.moi<0||s.mx==null)return;var x=Math.round((s.mx-b.x)/b.cs*50)/50,y=Math.round((s.my-b.y)/b.cs*50)/50,on=x>-1&&x<7.200&&y>-1&&y<7?1:0;k=[x,y,i,o,on].join();if(k===s.ek||!on&&s.eo===0)return;s.ek=k;s.eo=on;s.et=t;net.relay({t:'db-c',n:s.sn,x:x,y:y,on:on,i:i,o:o})}

  /* ---------- souris, doigt, clavier ---------- */
  function attrape(s,k,x,y,pid){var b=s.B[k],o;if(!b||b.exit||b.fige||b.drag||!(o=sous(b,x,y)))return;if(b.tenus[b.cars.indexOf(o)]){dit(s,'Un pote tient déjà cette voiture',480,100);return}
    var r=libre(b,o),p=place(o);b.kg=false;if(s.mot!=='duo')b.kb=false;b.sel=b.cars.indexOf(o);b.drag={o:o,x:x,y:y,off:0,lo:r[0]-p,hi:r[1]-p,pid:pid};son(260,300,.05,.06,'triangle')}
  function tire(s,k,x,y){var b=s.B[k],d=b.drag;if(!d||d.rob)return;var v=((d.o.h?x-d.x:y-d.y))/b.cs,o=d.o;
    if(o.t&&place(o)+d.hi+o.l>=N&&v>=d.hi+.1){d.off=d.hi;lache(s,k);return}
    if(v<d.lo-.12||v>d.hi+.12){if(!d.ch){d.ch=1;choc();var g=grille(b,o),q=v<d.lo?place(o)+d.lo-1:place(o)+d.hi+o.l,w=q>=0&&q<N?o.h?g[o.r][q]:g[q][o.c]:null;if(w)w.ch=1}v=v<d.lo?d.lo-.1:d.hi+.1}else if(v>d.lo+.2&&v<d.hi-.2)d.ch=0;d.off=v}
  function lache(s,k){var b=s.B[k],d=b.drag;if(!d||d.rob)return;var o=d.o,n=Math.max(d.lo,Math.min(d.hi,Math.round(d.off)));b.drag=null;if(n)joue(s,k,o,place(o)+n)}
  function clavier(s,k,dx,dy){var b=s.B[k];if(!b||b.exit||b.fige)return;b.kb=true;var o=b.cars[b.sel];if(b.kg){var d=o.h?dx:dy,r=libre(b,o),v=place(o)+d;if(!d)return;if(v<r[0]||v>r[1]){choc();o.ch=.6;return}
      /* plusieurs cases de suite avec la même voiture = un seul coup, comme à la souris */
      if(b.kp!=null&&s.mot!=='coop'){met(o,v);pose();if(v===b.kp){var u=b.hist.pop();b.mv=u.m;b.kp=null}if(o.t&&dehors(b)){sort(s,k);return}if(s.surRemet)s.surRemet(k);return}
      b.kp=place(o);joue(s,k,o,v);return}
    var cx=o.c+(o.h?o.l/2:.5),cy=o.r+(o.h?.5:o.l/2),m=-1,bd=1e9;b.cars.forEach(function(q,i){if(q===o)return;var x=q.c+(q.h?q.l/2:.5)-cx,y=q.r+(q.h?.5:q.l/2)-cy,a=x*dx+y*dy;if(a<=.2)return;var c=a+(Math.abs(x*dy)+Math.abs(y*dx))*2.200;if(c<bd){bd=c;m=i}});if(m>=0){b.sel=m;son(500,520,.03,.05,'triangle')}}
  function prend(s,k){var b=s.B[k];if(!b||b.exit||b.fige)return;b.kb=true;b.kg=!b.kg;b.kp=null;son(b.kg?260:200,b.kg?320:170,.06,.08,'triangle');if(!b.kg&&s.surCoup&&s.mot==='lim')s.surCoup(k)}
  function action(s,a){var k=s.moi,b=s.B[k];if(!b||s.ph!=='jeu'||b.exit||b.fige||s.btn.indexOf(a)<0)return;b.kg=false;
    if(s.mot==='coop'){if(a==='annule'&&b.mv||a==='refait'&&b.mv||a==='aide')net.send({t:{annule:'db-u',refait:'db-rs',aide:'db-i'}[a],n:s.sn});return}
    if(a==='annule')annule(s,k);if(a==='refait'){if(s.refaire)s.refaire();else refait(s,k)}if(a==='aide')conseil(s,b);if(a==='passe'&&!s.att)s.passe();if(a==='niveaux'){sfx('ui');parcours(CC,s.d,s.m)}}
  PP.arcade({id:ID,
    setup:function(C){CC=C;C.hud('');HO=null;if(PP.games[ID])PP.games[ID].restart=function(){if(!derniere)return false;derniere();return true};
      if(C.mode==='online'&&net.inRoom()){salon(C);return}C.mode='solo';C.over('Débouche moi','','Jouer',function(){menu(C)});menu(C)},
    start:function(){},
    close:function(C){derniere=S&&S.relance?S.relance:null;stopDemo();S=null;HO=null;panneau='';sansRegle();retour(C,false)},
    mouse:function(C,t,x,y,e){if(!C.running||!S)return;var s=S,pid=e?e.pointerId:0,k;if(!e||e.pointerType!=='touch'||t==='down'){s.mx=x;s.my=y}else if(s.salon){s.mx=x;s.my=y}
      if(s.J){if(t==='down'&&e&&e.button)return;if(t==='down')s.iris=[x,y];if(s.ph==='jeu'&&s.it>0&&!s.gl){if(t==='down'&&s.id-s.it>.6)s.it=Math.min(s.it,.22);return}if(t==='down'&&s.ph==='jeu')s.pid=pid;if(s.ph==='jeu'&&!s.att&&!s.gl&&(t==='down'||s.pid===pid||e&&e.pointerType!=='touch'))s.J.souris(s.j,t,x,y,s.a);if(t==='move'&&e&&e.pointerType!=='touch'){var cu=s.ph==='jeu'&&!s.att&&s.J.clic(s.j,x,y)?'pointer':'';if(C.cv.style.cursor!==cu)C.cv.style.cursor=cu}return}
      if(t==='move'){if(s.ph==='jeu')s.B.forEach(function(b,k){if(b.drag&&b.drag.pid===pid)tire(s,k,x,y)});if(e&&e.pointerType!=='touch'&&s.ph==='jeu'){var b=s.B[s.moi],o=b&&!b.exit&&sous(b,x,y),c=b&&b.drag&&!b.drag.rob?'grabbing':o?'grab':boutons(s).some(function(q){return !q.off&&x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h})?'pointer':'';if(C.cv.style.cursor!==c)C.cv.style.cursor=c}return}
      if(t==='up'){s.B.forEach(function(b,k){if(b.drag&&b.drag.pid===pid)lache(s,k)});return}
      if(e&&e.button)return;s.iris=[x,y];if(s.ph==='carte'){if(!s.salon&&!s.dep&&s.t>.4)s.ct=Math.min(s.ct,s.t);return}if(s.ph!=='jeu'||s.moi<0)return;
      if(s.btn){var q=boutons(s).filter(function(q){return x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h})[0];if(q){if(!q.off)action(s,q.k);return}}
      k=s.mot==='duo'?tactile()&&x>470?1:0:s.moi;attrape(s,k,x,y,pid)},
    key:function(C,c,down,e){if(!down||!C.running||!S||e&&(e.ctrlKey||e.metaKey))return;var s=S;if(s.ph==='carte'){if((c==='Space'||c==='Enter')&&!s.salon&&!s.dep&&s.t>.4)s.ct=Math.min(s.ct,s.t);return}if(s.ph!=='jeu'||s.moi<0)return;if(s.J){if(s.J.touche&&!s.att&&!(s.it>0)&&!s.gl)s.J.touche(s.j,c,s.a);return}
      var k=s.mot==='duo'?tactile()?-1:1:s.moi,d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c];if(k<0)return;if(d){clavier(s,k,d[0],d[1]);return}if(c==='Space'||c==='Enter'||c==='NumpadEnter'){prend(s,k);return}if(!s.btn)return;
      /* les lettres suivent ce qui est écrit sur la touche ; U et Retour annulent aussi (manette) */
      var l=e&&e.key&&e.key.length===1?e.key.toLowerCase():c.replace('Key','').toLowerCase();if(c==='KeyU'||c==='Backspace')l='z';for(var a in BN)if(BN[a][1]===l&&s.btn.indexOf(a)>=0)action(s,a)},
    step:function(C){if(!S)return;var n=performance.now(),s=S,dt=Math.min(.25,Math.max(0,(n-s.last)/1000));s.last=n;pas(s,dt);if(S===s&&s.salon&&s.ph==='jeu')envoiSouris(s);if(HO)hotePas(C)},
    draw:function(C){if(panneau==='menu'||panneau==='niveaux')return;peint(S,C.g)}});
  /* dans la course, chacun voit sa souris sur son propre parking : souris.js n'affiche rien par-dessus */
  PP.debouche={sansSouris:function(){return !!(S&&S.mot==='crs')},etat:function(){return S},hote:function(){return HO},peint:peint,pas:pas,partie:partie,neufDemo:neufDemo,mkNiv:mkNiv,apercu:apercu,resout:resout,parking:parking};
  /* le garage est dans l'onglet Boutique (shop.js) */
  function ecrit(o){PP.text('debouche-garage',JSON.stringify({o:o.o,e:o.e}));if(S&&S.B&&S.B[0]&&S.mot!=='crs')S.B[0].skin=monSkin()}
  var IMG={};
  PP.dbGarage={list:SK.map(function(s){return {id:s.id,n:s.n,d:'',p:s.p}}),owns:function(id){return id==='blanche'||gar().o.indexOf(id)>=0},equipped:function(){return gar().e},
    equip:function(id){if(!skin(id)||!PP.dbGarage.owns(id))return false;var o=gar();o.e=id;ecrit(o);return true},
    buy:function(id){var s=skin(id);if(!s)return false;if(PP.dbGarage.owns(id))return PP.dbGarage.equip(id);var z=Math.max(0,Math.round(+(PP.zg&&PP.zg.coins?PP.zg.coins():PP.store('zg'))||0));if(z<s.p)return false;PP.store('zg',z-s.p);try{PP.zg.refresh()}catch(e){}var o=gar();o.o.push(id);o.e=id;ecrit(o);return true},
    icon:function(id){var s=skin(id)||SK[0];if(!IMG[s.id]){var c=document.createElement('canvas');c.width=300;c.height=150;var g=c.getContext('2d');g.translate(150,75);g.scale(1.900,1.900);D.voiture(g,130,54,s.c,s.s,1.200,{me:1});IMG[s.id]=c.toDataURL()}return '<img src="'+IMG[s.id]+'" alt="" width="150" height="75" style="max-width:100%;height:auto">'}};
})();
