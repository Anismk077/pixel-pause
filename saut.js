/* Pixel Pause — Saute-Pixel (refait le 31/12/2026). Moteur, niveaux et robot : saut-moteur.js. Dessin : saut-dessin.js. Menu, parcours et salon : grilles.js.
   Une partie P = {s : le terrain en cours (moteur), ph : 'carte' | 'jeu' | 'finit', suite : le terrain d'après quand il y en a plusieurs}.
   En salon, chacun joue chez lui sur le même terrain et envoie sa position ; le chef compte les arrivées et enchaîne les manches. */
(function(){
  'use strict';
  var X=PP_SAUT,D=PP_SAUT_D,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,cl=U.cl,net=PP.net,ID='saut',PM=12,T=X.T,P=null,HO=null,CC=null,A;
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'5 cœurs et des terrains tranquilles',pv:5,d:0},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'4 cœurs, plus de bestioles et de pièges',pv:4,d:.22},{id:'hard',n:'Difficile',c:'#b8690c',t:'3 cœurs, et les boss sont plus solides',pv:3,d:.48},{id:'exp',n:'Expert',c:'#c42a12',t:'2 cœurs, et tout est au maximum',pv:2,d:.75}];
  var WO=[{c:'#3f8f3a',s:'foret',t:'Cours, saute, et écrase les bestioles'},{c:'#b8552c',s:'desert',t:'Nouveau : des ponts qui s\'écroulent et des rochers qui roulent'},{c:'#3f7fae',s:'neige',t:'Nouveau : ça glisse, et le plafond tombe'},{c:'#2f7d5c',s:'champi',t:'Nouveau : des champignons géants pour rebondir'},{c:'#17819a',s:'mer',t:'Nouveau : on nage, au milieu des méduses'},
    {c:'#5b6270',s:'usine',t:'Nouveau : des tapis roulants et des scies'},{c:'#4a7fd0',s:'fete',t:'Nouveau : le vent te soulève'},{c:'#4a3f86',s:'chateau',t:'Nouveau : des blocs qui apparaissent et disparaissent'},{c:'#a5301c',s:'volcan',t:'Nouveau : des geysers de lave et des pierres qui tombent'},{c:'#352f7a',s:'nuit',t:'Nouveau : on saute plus haut, entre les lasers'}];
  WO.forEach(function(w,i){w.n=X.MO[i].n});var NB=WO.length*PM,NOM=['Premiers pas','En route','Ça grimpe','Les détours','Attention aux trous','La tour','Au pas de course','Les pièges','La poursuite','La longue route','La dernière ligne droite'];

  /* ---------- niveaux : 6 = une tour où ça monte, 9 = une poursuite, 12 = le boss du monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,d=n/(NB-1),L={i:n,w:w,c:WO[w].c,d:d,k:i===5?'tour':i===8?'fuite':i===11?'boss':'course'};
    if(L.k==='boss'){L.boss=1;L.n=X.BOSS[X.MO[w].boss].n;L.but='Bats le boss du monde';L.e=['Bats le boss','Perds 2 cœurs au plus','Ne perds aucun cœur'];return L}
    L.n=NOM[i];L.but=L.k==='tour'?'Grimpe tout en haut, vite, ça monte':L.k==='fuite'?'Arrive au drapeau avant d\'être rattrapé':'Arrive au drapeau';
    var W=84+d*70;L.t3=Math.round((L.k==='tour'?30+d*22:W*T/330*2.2+8)/5)*5;L.e=['Arrive au drapeau','Trouve les 3 cristaux',L.k==='fuite'?'Trouve les 3 cristaux sans perdre de cœur':'Trouve les 3 cristaux en '+Q.duree(L.t3)+' au plus'];if(L.k==='tour')L.e[0]='Grimpe tout en haut';return L}
  function terrain(L){var o={w:L.w,d:L.d,g:L.i,k:L.k==='fuite'?'course':L.k,neuf:L.i%PM===0,sansEau:L.k==='fuite'};return X.neuf(X.niveau(o),{pv:L.boss?4:3,fuite:L.k==='fuite'?150+L.d*60:0})}
  var PMON=WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}});
  function etoilesDe(p){var L=p.L,s=p.s,t=s.touche||0;if(L.boss)return t?t<3?2:1:3;return s.cri<3?1:(L.k==='fuite'?t>0:s.t>L.t3)?2:3}

  /* ---------- sons ---------- */
  function oreille(e,a,b){var t=Q.son,pl=PP.sfx.play;
    if(e==='saut')t(330,620,.12,.09,'triangle');else if(e==='mur')t(380,760,.11,.09,'triangle');else if(e==='double')t(520,1040,.14,.09,'triangle');else if(e==='nage')t(240,420,.12,.07);
    else if(e==='champi')t(180,900,.24,.12);else if(e==='ressort'){t(160,1200,.3,.12,'triangle')}else if(e==='pose')t(140,80,.06,.1,'triangle');else if(e==='plonge')t(900,200,.16,.07,'triangle');else if(e==='boum'){t(120,38,.24,.3,'triangle');if(CC)CC.shake(5)}
    else if(e==='piece'){t(988,988,.05,.05,'square');t(1319,1319,.16,.05,'square',.05)}else if(e==='cristal'){[784,988,1175,1568].forEach(function(f,i){t(f,f,.18,.09,'triangle',i*.06)});if(CC)CC.pop(a+' / 3','#7defff','40px')}
    else if(e==='baton'){pl('pickup');if(CC)CC.pop(X.BAT[a].n+' !','#f3c623','30px')}else if(e==='drapeau'){[523,784].forEach(function(f,i){t(f,f,.14,.1,'triangle',i*.1)})}else if(e==='mot'){if(CC)CC.pop(a,b,'30px')}else if(e==='bonus')[523,659,784,1046].forEach(function(f,i){t(f,f,.09,.08,'square',i*.06)});
    else if(e==='boite')t(500,900,.18,.09,'triangle');else if(e==='cogne')t(170,120,.06,.15,'triangle');else if(e==='casse'){t(260,90,.1,.14,'sawtooth');t(180,60,.14,.12,'square',.03)}else if(e==='craque')t(300,210,.05,.05,'square');else if(e==='croule')t(160,60,.2,.12,'triangle');else if(e==='brise')t(1500,500,.12,.07,'square');
    else if(e==='ecrase')t(420,140,.12,.15,'square');else if(e==='bat')t(520,120,.14,.12,'square');else if(e==='coup')t(700,300,.08,.05,'triangle');else if(e==='touche')pl('hit');else if(e==='flamme')t(700,240,.16,.08,'sawtooth');
    else if(e==='mal'){t(400,130,.24,.17,'square');if(CC)CC.shake(7)}else if(e==='tombe'){t(520,70,.42,.15,'triangle');if(CC)CC.shake(6)}else if(e==='tir')t(620,320,.1,.05,'square');else if(e==='vise')t(880,880,.12,.06,'square');else if(e==='eclair'){t(1200,60,.26,.16,'sawtooth')}
    else if(e==='boss')[196,185,175,131].forEach(function(f,i){t(f,f,.2,.14,'sawtooth',i*.17)});else if(e==='vaincu'){[523,659,784,1046,1319].forEach(function(f,i){t(f,f,.2,.11,'square',i*.09)});if(CC)CC.shake(10)}else if(e==='fin'&&a&&!(P&&P.s&&P.s.vaincu))[659,784,1046].forEach(function(f,i){t(f,f,.16,.1,'square',i*.1)})}
  function partie(o){var p={ph:'carte',ct:1.75,t:0,h:0,c:'#b8690c',titre:'',regle:'',live:true,pieces:0};for(var k in o)p[k]=o[k];return p}
  /* poser un terrain dans la partie */
  function met(p,s){p.s=s;p.h0=s.ps.map(function(q){return q.pv});if(p.live)s.ev=function(e,a,b){if(p===P){oreille(e,a,b);if(p.quand)p.quand(e,a)}};return p}
  function pv(k){return !!PP.pouv&&PP.pouv.on(ID,k)}

  function pas(p,dt){p.t+=dt;p.h+=dt;var s=p.s;
    if(p.ph==='carte'){if(p.live&&p.salon){var n=Math.ceil(p.ct-p.t);if(n!==p.cd&&n>0&&n<=3){p.cd=n;PP.sfx.play('tick')}}if(p.t>=p.ct){p.ph='jeu';p.t=0;if(p.live&&p.salon)PP.sfx.play('go')}return}
    if(p.live&&!p.salon){s.dieu=pv('god');if(s.dieu)s.ps.forEach(function(q){q.star=Math.max(q.star,.2)});if(pv('vies'))s.ps.forEach(function(q,i){if(!q.out)q.pv=Math.max(q.pv,p.h0[i])})}
    if(p.robot&&!s.fini)s.ps.forEach(function(q){X.robot(s,q,dt)});if(p.avant)p.avant(dt);X.pas(s,dt);if(p.apres)p.apres(dt);
    if(p.ph==='jeu'){if(s.fini&&!p.salon){p.ph='finit';p.t=0}return}
    if(p.ph==='finit'&&p.t>(s.ok?1.5:1.35)&&!p.fini){if(s.ok&&p.suite&&p.suite(p)){p.ph='carte';p.t=0;return}p.fini=1;if(p.fin)p.fin(p)}}

  /* ---------- dessin ---------- */
  var ZO=.8,HV=650; /* téléphone vertical : le terrain en haut, les boutons en bas */
  function vue(p,g,W,H,o){if(H>W){g.save();g.beginPath();g.rect(0,0,W,HV);g.clip();g.scale(ZO,ZO);D.peint(p.s,g,W/ZO,HV/ZO,o);g.restore();return}if(p.zo&&p.zo!==1){g.save();g.scale(p.zo,p.zo);D.peint(p.s,g,W/p.zo,H/p.zo,o);g.restore();return}D.peint(p.s,g,W,H,o)}
  function chiffres(p){return listeC(p).map(function(q){q.w=62+Math.max(String(q[1]).length*13,34)+14;return q})}
  function listeC(p){var s=p.s,L=p.L,l=[],te=['Temps',Q.duree(s.t)];
    if(p.salon){l.push(te);l.push(['Place',p.place||'–',CO.Y]);return l}
    if(L){if(!L.boss&&L.k!=='fuite')te[2]=s.t>L.t3?'#ff8a6a':'#fff';l.push(te);return l}
    if(p.mk==='lave'||p.mk==='droit')l.push(['Mètres',Q.fr(metres(p))]);else if(p.mk==='rebond')l.push(['Rebonds',s.ko]);else if(p.mk==='pieces'){var r=Math.max(0,Math.ceil(s.o.temps-s.t));l.push(['Reste',Q.duree(r),r<11?'#ff6a4a':'#fff'])}else if(p.mk==='chrono'||p.mk==='boss')l.push(['Temps',Q.duree((p.t0||0)+s.t)]);else l.push(['Points',Q.fr(s.score)]);
    if(p.rec&&!Q.droit())l.push(['Record',p.rec,CO.Y]);return l}
  function peint(p,g,W,H,nu){g.globalAlpha=1;var s=p.s,v=H>W,h=v?HV:H;s.bas=!nu&&p.live&&!v&&doigt()?84:0;
    vue(p,g,W,H,{nu:nu,cri:!!p.L&&!p.L.boss&&!p.salon,etoiles:p.L&&!p.salon?p.ph==='jeu'||p.ph==='finit'?etoilesDe(p):3:null,droite:nu?null:chiffres(p),barre:s.L.k==='course'&&!s.o.auto||s.L.haut&&s.L.H<100,autres:p.salon?amis(p):p.fant?fantome(p):null,al:p.al,noms:p.duo?['J1','J2']:null,coul:p.duo?[CO.R,'#3a6ad8']:null,sansP:p.mk==='rebond'||p.mk==='boss'});
    if(v){box(g,0,HV,W,H-HV,0,'#141210')}
    if(!nu&&p.live&&(v||doigt()))boutons(g,p,v);
    if(p.conseil>0&&p.ph==='jeu')phrase(g,p,W,v?HV-46:H-(doigt()?150:46));
    if(p.ph==='finit'&&!nu&&p.t>.45){var ok=s.ok,bk=cl((p.t-.45)/.22);g.save();if(v){g.beginPath();g.rect(0,0,W,HV);g.clip()}Q.bande(g,W,h,bk,ok?p.c:CO.K,ok?s.vaincu?'Boss battu !':s.L.k==='pieces'?'Terminé !':'Bravo !':s.why==='temps'?'Temps écoulé':'Perdu','');g.restore()}
    if(p.salon&&p.ph==='jeu'&&s.fini&&!p.rg)Q.bande(g,W,h,cl(s.ft/.22),CO.K,s.ok?'Arrivé !':'Éliminé','On attend la fin de la manche');
    if(p.rg){var r0=p.rg[0],m=r0&&r0.id===net.me.id;Q.bande(g,W,h,cl(p.rt/.22),r0?Q.couleur(r0.id):CO.K,m?'Tu gagnes !':r0?r0.n+' gagne !':'Manche finie',p.rg.slice(0,3).map(function(x,i){return x.n+' +'+Math.max(0,p.rg.length>2?3-i:1-i)}).join('   '))}
    if(p.ph==='carte')Q.annonce(g,W,H,{t:p.t,ct:p.ct,c:p.c,titre:p.titre,regle:p.regle,compte:!!p.salon,motif:function(g){g.save();if(v)g.scale(H/540,H/540);D.ciel(s,g,v?W*540/H:W,540,1);g.restore();g.globalAlpha=.5;g.fillStyle=D.fon(p.c,.35);g.fillRect(0,0,W,H);g.globalAlpha=1}})}
  function phrase(g,p,W,y){var t=Q.trad(p.dit);g.globalAlpha=Math.min(1,p.conseil*2);g.font='700 19px "Inter Tight", system-ui, sans-serif';var w=Math.min(W-24,g.measureText(t).width+36);box(g,(W-w)/2,y-20,w,40,10,'rgba(27,24,21,.88)');lab(g,t,W/2,y+1,19,'#fff','center',w-20);g.globalAlpha=1}

  /* ---------- boutons au doigt ---------- */
  function doigt(){return document.body.classList.contains('pp-touch')}
  function places(v){return v?[['g',12,694,116,150],['d',138,694,116,150],['b',75,856,116,92],['f',290,694,100,110],['h',402,694,126,254]]:[['g',12,396,112,132],['d',134,396,112,132],['b',256,448,84,80],['f',684,432,108,96],['h',804,386,144,142]]}
  function boutons(g,p,v){places(v).forEach(function(b){var on=p.bt&&p.bt[b[0]]>0,k=b[0],x=b[1]+b[3]/2,y=b[2]+b[4]/2,J=p.s.ps[0];g.globalAlpha=v?1:on?.92:.5;box(g,b[1],b[2]+(on&&v?3:0),b[3],b[4],18,on?'#fff':v?'#2a2520':'#1b1815');g.globalAlpha=v?1:.95;var c=on?CO.K:'#fff';g.strokeStyle=c;g.fillStyle=c;g.lineWidth=8;g.lineCap='round';g.lineJoin='round';g.beginPath();
      if(k==='g'||k==='d'){var d=k==='g'?-1:1;g.moveTo(x-d*9,y-20);g.lineTo(x+d*11,y);g.lineTo(x-d*9,y+20);g.stroke()}else if(k==='b'){g.moveTo(x-17,y-8);g.lineTo(x,y+9);g.lineTo(x+17,y-8);g.stroke()}else if(k==='h'){g.moveTo(x-22,y+2);g.lineTo(x,y-20);g.lineTo(x+22,y+2);g.stroke();lab(g,'Saut',x,y+34,19,c)}
      else{if(J.fl)D.ico(g,'flam',x,y-12,1.5,p.h);else{g.lineWidth=7;g.moveTo(x-14,y+4);g.lineTo(x+14,y-26);g.stroke();g.lineWidth=4;g.beginPath();g.arc(x-4,y-8,25,-.1,1.5);g.stroke()}lab(g,J.fl?'Feu':'Frappe',x,y+33,16,c,'center',b[3]-8)}});g.globalAlpha=1}
  /* appuyer sur un geste : g, d (courir), h (sauter), b (descendre, plonger), e (frapper), f (feu si on l'a, sinon frapper) */
  function geste(i,k,on){var p=P;if(!p||!p.live||!p.s)return;var s=p.s,q=s.ps[i];if(!q)return;if(k==='g'||k==='d'){var a=p.ap||(p.ap=[{},{}]);a[i][k]=on?++p_n:0;q.c.g=a[i].g>(a[i].d||0)?1:0;q.c.d=a[i].d>(a[i].g||0)?1:0;return}
    if(k==='h'){q.c.h=on?1:0;if(on&&p.ph==='jeu')X.saute(s,q);return}if(k==='b'){q.c.b=on?1:0;if(on&&p.ph==='jeu')X.plonge(s,q);return}if(!on||p.ph!=='jeu')return;if(k==='e')X.frappe(s,q);if(k==='f')X.action(s,q);if(p.salon)tapeAmi(p,q)}
  var p_n=0,TC={},CL={KeyA:[0,'g'],KeyD:[0,'d'],KeyW:[0,'h'],Space:[0,'h'],KeyS:[0,'b'],KeyE:[0,'e'],KeyF:[0,'f']},FL={ArrowLeft:'g',ArrowRight:'d',ArrowUp:'h',ArrowDown:'b',Enter:'f',KeyP:'e',KeyM:'f'};
  function doigts(C){var cv=C.cv;if(cv._saut)return;cv._saut=1;
    function pos(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*C.W,y:(e.clientY-r.top)/r.height*C.H}}
    function quel(q){var b=null;places(C.H>C.W).forEach(function(z){if(q.x>=z[1]-6&&q.x<=z[1]+z[3]+6&&q.y>=z[2]-14&&q.y<=z[2]+z[4]+14)b=z[0]});return b}
    function met1(id,k){var a=TC[id];if(a===k)return;if(!P)return;var bt=P.bt||(P.bt={});if(a){bt[a]=Math.max(0,(bt[a]||0)-1);if(!bt[a])geste(0,a,0)}TC[id]=k;if(k){bt[k]=(bt[k]||0)+1;geste(0,k,1)}}
    cv.addEventListener('pointerdown',function(e){if(PP.cur()!==ID||e.pointerType==='mouse'||!P||!C.running)return;e.preventDefault();if(P.ph==='carte')passe();try{cv.setPointerCapture(e.pointerId)}catch(x){}var k=quel(pos(e));if(k)met1(e.pointerId,k);else TC[e.pointerId]=null});
    cv.addEventListener('pointermove',function(e){if(!(e.pointerId in TC)||!P)return;var k=quel(pos(e)),a=TC[e.pointerId];if(k&&k!==a&&(!a||'gdb'.indexOf(a)>=0&&'gdb'.indexOf(k)>=0))met1(e.pointerId,k)});
    ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(e){if(e.pointerId in TC){met1(e.pointerId,null);delete TC[e.pointerId]}})})}
  function passe(){if(P&&P.ph==='carte'&&!P.salon&&P.t>.35)P.ct=Math.min(P.ct,P.t+.12)}

  /* ---------- lancer ---------- */
  function taille(C){var v=Q.droit(),W=v?540:960,H=v?960:540;if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
  function touches(C,duo){C.keysText(duo?'Joueur 1 : <kbd>Q</kbd><kbd>D</kbd> courir · <kbd>Z</kbd> ou <kbd>Espace</kbd> sauter · <kbd>S</kbd> plonger · <kbd>F</kbd> frapper ou lancer le feu — Joueur 2 : <kbd>←</kbd><kbd>→</kbd> courir · <kbd>↑</kbd> sauter · <kbd>↓</kbd> plonger · <kbd>Entrée</kbd> frapper ou lancer le feu':'<kbd>←</kbd><kbd>→</kbd> ou <kbd>Q</kbd><kbd>D</kbd> courir · <kbd>Espace</kbd> ou <kbd>↑</kbd> sauter (plus tu restes appuyé, plus tu montes) · contre un mur, saute encore · <kbd>↓</kbd> en l\'air : plonger · <kbd>E</kbd> frapper · <kbd>F</kbd> feu')}
  function part(C,mk,fin){CC=C;doigts(C);TC={};A.lance(C,function(){P=mk();P.fin=fin;taille(C);touches(C,P.duo)})}
  function coins(p){var c=Math.min(15,Math.floor((p.pieces+p.s.pieces)/20));if(c>0)Q.gagne(c,'pièces à Saute-Pixel')}
  /* des conseils au bon moment, dans les premiers niveaux seulement */
  var CON={0:[[.02,'Reste appuyé pour sauter plus haut'],[.3,'Saute sur les bestioles pour les écraser'],[.62,'Les 3 cristaux bleus donnent des étoiles']],1:[[.02,'Contre un mur, saute encore pour grimper'],[.4,'En l\'air, appuie sur bas pour plonger']],2:[[.02,'Avec un bâton, tu peux frapper les bestioles']]};
  function mkNiveau(L,o){var p=partie(Object.assign({titre:L.boss?L.n:'Niveau '+(L.i+1),regle:L.boss?'Évite ses attaques, puis saute-lui dessus':L.k==='tour'?L.but:L.k==='fuite'?'Cours ! Si ça te touche, tu repars au dernier drapeau':L.i%PM===0?WO[L.w].t.replace('Nouveau : ',''):L.n+', '+L.but.charAt(0).toLowerCase()+L.but.slice(1),c:L.c,L:L},o));met(p,terrain(L));
    var l=CON[L.i];if(l&&p.live){l=l.slice();p.apres=function(dt){p.conseil=Math.max(0,(p.conseil||0)-dt);if(l.length&&p.s.ps[0].x/(p.s.L.fin[0]*T)>=l[0][0]){p.dit=l.shift()[1];p.conseil=4.5}}}return p}
  function ou(s){var q=s.ps[0];return Math.max(0,Math.min(99,Math.round(100*(s.L.haut?1-(q.y+q.h-s.L.fin[1]*T)/((s.L.dep[1]-s.L.fin[1])*T):q.x/(s.L.fin[0]*T)))))}
  function jouerNiveau(C,n){var L=niveau(n);part(C,function(){return mkNiveau(L)},function(p){var s=p.s;A.finNiveau(C,n,s.ok?etoilesDe(p):0,Q.stats(L.boss?[[s.touche||0,'cœurs perdus'],[Q.duree(s.t),'temps']]:[[s.cri+' / 3','cristaux'],[s.pieces,'pièces'],[Q.duree(s.t),'temps']]),L.boss?s.boss&&s.boss.pv<s.boss.max?'Il lui restait '+Math.ceil(s.boss.pv)+' vie'+(s.boss.pv>1?'s':''):'Attends qu\'il soit fatigué ou sonné, puis saute-lui dessus':'Tu en étais à '+ou(s)+' %');coins(p)})}

  /* ---------- partie rapide ---------- */
  function cle(k){return k+'-'+A.dif().id}
  function rec(C,k,f){var r=C.best(cle(k));return r?f(r):''}
  function sec(v){return String(v).replace('.',',')+' s'}
  function suitAvec(p,L,o){var s=p.s,g=s.ps.map(function(q){var a=X.garde(q);a.out=0;a.pv=Math.max(1,a.pv);return a}),sc=s.score;p.pieces+=s.pieces;p.t0=(p.t0||0)+s.t;p.kos=(p.kos||0)+s.ko;met(p,X.neuf(L,Object.assign({garde:g},o)));p.s.score=sc}
  /* l'aventure : un terrain puis un boss dans chaque monde, avec les mêmes cœurs du début à la fin */
  function aventure(C,duo){var d=A.diff(),B=DIF[d],K=duo?'duo-'+B.id:'av-'+B.id,n=duo?2:1;
    function lieu(e){var w=Math.floor(e/2),z=Math.min(1,B.d+w*.045);return X.niveau({w:w,d:z,g:500+d*40+e,k:e%2?'boss':'course'})}
    function dis(p){var w=Math.floor(p.e/2);p.c=WO[w].c;if(p.e%2){p.titre=X.BOSS[X.MO[w].boss].n;p.regle='Évite ses attaques, puis saute-lui dessus'}else{p.titre=WO[w].n;p.regle='Monde '+(w+1)+' sur 10, trouve le drapeau'}}
    part(C,function(){var p=partie({duo:duo,e:0,mk:'av',al:duo?[D.moi(),D.J2]:null,rec:duo?'':rec(C,'av',Q.fr)});dis(p);met(p,X.neuf(lieu(0),{pv:B.pv,n:n,points:1,pvb:d>1?1:0}));
      p.suite=function(p){if(p.e>=19)return false;p.e++;suitAvec(p,lieu(p.e),{pv:B.pv,n:n,points:1,pvb:d>1?1:0});if(p.e%2===0)p.s.ps.forEach(function(q){q.pv=Math.min(5,q.pv+1)});p.h0=p.s.ps.map(function(q){return q.pv});dis(p);return true};return p},
    function(p){var s=p.s,ok=s.ok,w=Math.floor(p.e/2),nb=C.best(K,s.score);if(ok)C.win();coins(p);A.ecran(C,ok?'Les 10 mondes sont à toi !':'Perdu au monde '+(w+1),Q.stats([[Q.fr(s.score),'points'],[p.pieces+s.pieces,'pièces'],[(p.kos||0)+s.ko,'bestioles battues']])+Q.record(nb&&s.score,Q.fr(C.best(K)||0))+A.liens(),'Rejouer',null,ok||nb&&s.score>0)})}
  function boss(C){var d=A.diff(),B=DIF[d],K=cle('boss');function lieu(e){return X.niveau({w:e,d:Math.min(1,.05+e*.08+B.d*.3),g:700+e,k:'boss'})}function dis(p){p.c=WO[p.e].c;p.titre=X.BOSS[X.MO[p.e].boss].n;p.regle='Boss '+(p.e+1)+' sur 10, tu regagnes 1 cœur après chaque boss'}
    part(C,function(){var o={pv:B.pv,pvb:d>1?1:0},p=partie({e:0,mk:'boss',rec:rec(C,'boss',function(r){return r+' / 10'})});dis(p);met(p,X.neuf(lieu(0),o));p.suite=function(p){if(p.e>=9)return false;p.e++;suitAvec(p,lieu(p.e),o);p.s.ps[0].pv=Math.min(5,p.s.ps[0].pv+1);p.h0=[p.s.ps[0].pv];dis(p);return true};return p},
    function(p){var v=p.e+(p.s.ok?1:0),nb=v&&C.best(K,v),t=(p.t0||0)+p.s.t;if(p.s.ok)C.win();if(v)Q.gagne(v,'boss battus à Saute-Pixel');A.ecran(C,p.s.ok?'Les 10 boss sont battus !':X.BOSS[X.MO[p.e].boss].n+' t\'a battu',Q.stats([[v+' / 10','boss battus'],[Q.duree(t),'temps']])+Q.record(nb,(C.best(K)||0)+' / 10')+A.liens(),'Rejouer',null,p.s.ok||!!nb)})}
  /* contre la montre : toujours le même terrain, avec le fantôme de ta meilleure course */
  function lisF(d){try{return JSON.parse(localStorage.getItem('saut-fant-'+d))}catch(e){return null}}
  function chrono(C){var d=A.diff(),K=cle('chrono'),W0=[0,3,6,9][d];part(C,function(){var F=lisF(d),p=partie({mk:'chrono',c:WO[W0].c,titre:'Contre la montre',regle:F?'Bats ton fantôme : c\'est ta meilleure course':'Arrive au drapeau le plus vite possible',rec:rec(C,'chrono',sec),fant:F,tr:[]});met(p,X.neuf(X.niveau({w:W0,d:.12+B0(d)*.7,g:810+d,k:'course',long:120}),{inf:1}));p.apres=function(){var s=p.s,q=s.ps[0];while(!s.fini&&p.tr.length<s.t*10)p.tr.push([Math.round(q.x),Math.round(q.y),q.f>0?1:0,q.s?1:0])};return p},
    function(p){var v=Math.round(p.s.t*10)/10,nb=C.best(K,v,true);if(nb)try{localStorage.setItem('saut-fant-'+d,JSON.stringify(p.tr))}catch(e){}C.win();coins(p);A.ecran(C,'Arrivé !',Q.stats([[sec(v),'temps'],[p.s.pieces,'pièces']])+Q.record(nb,sec(C.best(K)||v))+A.liens(),'Rejouer',null,true)})}
  function B0(d){return DIF[d].d}
  function fantome(p){var i=p.s.t*10,a=p.fant[Math.floor(i)],b=p.fant[Math.floor(i)+1]||a;if(!a)return null;var k=i%1,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k;return [{x:x,y:y,f:a[2]?1:-1,s:a[3],vx:(b[0]-a[0])*10,vy:(b[1]-a[1])*10,an:x*.042,al:['#dfe6ff','#aab6e8','#8fa0ea','#7486d8','#ffffff',2,0,CO.R],n:'Toi',c:'#5a6ac8'}]}
  function rapide(C,k){if(k==='aventure')aventure(C);if(k==='duo')aventure(C,1);if(k==='boss')boss(C);if(k==='chrono')chrono(C)}

  /* ---------- mini-jeux ---------- */
  var NMI={lave:'La lave monte',pieces:'Chasse aux pièces',rebond:'Sans toucher le sol',droit:'Tout droit'},WMI={lave:8,pieces:0,rebond:6,droit:1};
  function metres(p){var s=p.s,q=s.ps[0];p.m=Math.max(p.m||0,p.mk==='lave'?s.L.dep[1]-(q.y+q.h)/T:q.x/T-2);return Math.max(0,Math.floor(p.m))}
  function sMini(k,d){var B=DIF[d],g=1+Math.floor(Math.random()*1e6);if(k==='lave')return X.neuf(X.niveau({w:8,d:.1+B.d*.9,g:g,k:'tour',long:420,monte:52+B.d*46}),{pv:Math.min(3,B.pv),acc:.55+B.d*.4});if(k==='pieces')return X.neuf(X.niveau({w:0,d:B.d,g:g,k:'pieces'}),{temps:60,dur:d/3});if(k==='rebond')return X.neuf(X.niveau({w:6,d:B.d,g:g,k:'rebond'}),{pv:1,dur:d/3});
    var s=X.neuf(X.niveau({w:[1,2,5,9][d],d:.05+B.d*.8,g:g,k:'course',doux:1,long:900}),{pv:Math.min(3,B.pv),auto:1,fuite:210+B.d*50});return s}
  function valMini(k,v){return k==='pieces'?v+' pièces attrapées':k==='rebond'?v+' rebonds':Q.fr(v)+' m'}
  function mkMini(k,o){var p=partie(Object.assign({mk:k,titre:NMI[k],c:WO[WMI[k]].c,regle:{lave:'Grimpe le plus haut possible, la lave ne s\'arrête jamais',pieces:'60 secondes pour attraper un maximum de pièces',rebond:'Rebondis de bestiole en bestiole, le plus longtemps possible',droit:'Tu cours tout seul : saute au bon moment'}[k]},o));met(p,sMini(k,A?A.diff():0));if(k==='droit')p.avant=function(){p.s.vit=1+Math.min(.45,p.s.t/160)};return p}
  function mini(C,k){var K='m-'+k+'-'+A.dif().id;part(C,function(){return mkMini(k,{rec:C.best(K)?valMini(k,C.best(K)).replace(/ (pièces|rebonds)$/,''):''})},function(p){var s=p.s,v=k==='pieces'?s.pieces:k==='rebond'?s.ko:metres(p),nb=v>0&&C.best(K,v);if(k!=='rebond')coins(p);if(nb)Q.gagne(2+A.diff()*2,'record à Saute-Pixel');if(v>={lave:80,pieces:25,rebond:25,droit:250}[k])C.win();
      A.ecran(C,s.ok&&k!=='pieces'?'Jusqu\'au bout !':valMini(k,v),Q.stats(k==='pieces'?[[s.ko,'bestioles battues']]:[[Q.duree(s.t),'temps'],[k==='rebond'?s.score:s.pieces,k==='rebond'?'points':'pièces']])+Q.record(nb,C.best(K)?valMini(k,C.best(K)):'—')+A.liens(),'Rejouer',null,!!nb)})}

  /* ---------- démonstrations : le robot joue au vrai jeu ---------- */
  function film(q,x){var p,i,L;if(q==='niveau'){L=niveau(x);p=mkNiveau(L,{live:false});p.zo=L.k==='tour'?1:L.boss?1:1.3}else if(q==='mini'){p=mkMini(x,{live:false});p.zo=x==='droit'?1.4:1}
    else{i=film.i=(film.i||0)+1;var w=i===1?Math.floor(Math.min(NB-1,A.etoiles().length)/PM):(i*3+1)%10;p=mkNiveau(niveau(w*PM+(i%4===3?11:i%3)),{live:false})}
    p.s.vw=960/(p.zo||1);p.s.vh=540/(p.zo||1);p.ph='jeu';p.robot=1;p.s.ps.forEach(function(k){if(x!=='rebond')k.pv=9});for(i=0;i<(x==='rebond'?6:45);i++)pas(p,1/30);
    return {p:p,pas:function(dt){if(!p.fini)pas(p,dt);return p.s.fini&&p.s.ft>1.5||p.h>(q==='menu'?26:40)},peint:function(g){peint(p,g,960,540,1)}}}

  /* ---------- salon ---------- */
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={course:['Course','Le même terrain pour tous, le premier au drapeau gagne',SV+'<path class="c" d="M2 28h60v4H2z"/><path class="b" d="M50 4h2v24h-2z"/><path class="a d" d="M52 4h10l-3 4 3 4H52z"/><circle class="a" cx="12" cy="22" r="5"/><circle class="b" cx="28" cy="16" r="5"/></svg>'],lave:['La lave monte','Grimpe, le dernier en vie gagne',SV+'<path class="c" d="M8 16h16v3H8zM36 9h18v3H36zM20 2h14v3H20z"/><circle class="b" cx="44" cy="4" r="4"/><path class="a" d="M0 26q8-5 16 0t16 0 16 0 16 0v8H0z"/></svg>']};
  var OPT=[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Difficulté',v:DIF.map(function(B,i){return [i,B.n]})}];
  function hote(C,R){HO={R:R,n:0,pts:{},noms:{}};hoteManche(C)}
  function hoteManche(C){var h=HO,ps={};if(net.players.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}h.n++;net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name;ps[p.id]={n:p.name,pr:0,fin:0,dead:0}});h.ps=ps;h.out=[];h.ph='j';h.t0=PP.temps();h.lim=0;h.der=h.w;do h.w=Math.floor(Math.random()*WO.length);while(h.w===h.der);net.all({t:'sx-go',n:h.n,N:h.R.N,m:h.R.m,d:h.R.d,g:1+Math.floor(Math.random()*1e6),w:h.w,ps:ps})}
  function hotePas(C){var h=HO,now=PP.temps();if(!h||!net.isHost)return;var ids=Object.keys(h.ps),co=h.R.m==='course';
    if(h.ph==='j'){ids.forEach(function(i){if(net.slot(i)<0&&!h.ps[i].dead){h.ps[i].dead=1;h.out.push(i)}});var fi=ids.filter(function(i){return h.ps[i].fin}),al=ids.filter(function(i){return !h.ps[i].dead&&!h.ps[i].fin});if(fi.length&&!h.lim){h.lim=now+(co?15000:1500);if(co&&al.length)net.all({t:'sx-lim',n:h.n})}
      if(!al.length||!co&&al.length+fi.length<2||h.lim&&now>=h.lim||now-h.t0>(co?210000:300000)){fi.sort(function(a,b){return h.ps[a].fin-h.ps[b].fin});al.sort(function(a,b){return h.ps[b].pr-h.ps[a].pr});var l=fi.concat(al,h.out.slice().reverse()),q=l.length>2?3:1;l.forEach(function(i,k){if(k<q)h.pts[i]+=q-k});h.ph='w';h.t1=now+4500;net.all({t:'sx-end',n:h.n,l:l.map(function(i){return {id:i,n:h.ps[i].n}})})}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&net.players.length>1){hoteManche(C);return}h.ph='fin';net.all({t:'sx-fin',pts:h.pts,noms:h.noms})}}
  function recoit(C,m,from){CC=C;var h=HO;if(m.t==='rel'){ami(m.d,m.from);return}
    if(net.isHost&&h&&h.ph==='j'&&m.t==='sx-st'&&m.n===h.n&&h.ps[from]){var q=h.ps[from];if(!q.dead&&!q.fin){q.pr=+m.pr||0;if(m.fin)q.fin=+m.fin;else if(m.dead){q.dead=1;h.out.push(from)}}return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='sx-go'&&MOD[m.m]&&m.ps){var co=m.m==='course',B=DIF[m.d]||DIF[0],w=m.w%WO.length,p=P=partie({salon:m.m,titre:MOD[m.m][0],regle:(co?'Le premier au drapeau gagne. Saute sur les autres pour les assommer !':'Le dernier en vie gagne. Saute sur les autres pour les assommer !'),c:WO[w].c,noms:m.ps,am:{},sn:m.n,sN:m.N,ct:m.n===1?3.4:2.8,st:0,al:null});
      met(p,co?X.neuf(X.niveau({w:w,d:.08+B.d*.8,g:m.g,k:'course'}),{inf:1,net:1}):X.neuf(X.niveau({w:w,d:.1+B.d*.8,g:m.g,k:'tour',long:200,monte:70+B.d*40}),{pv:1,net:1,acc:1.4}));if(!m.ps[net.me.id]){p.s.ps[0].out=1;p.s.fini=true}TC={};taille(C);doigts(C);touches(C);A.mancheSalon(C);return}
    p=P;if(!p||!p.salon)return;
    if(m.n===p.sn){if(m.t==='sx-lim'&&!p.s.fini){p.dit='Le premier est arrivé, plus que 15 secondes !';p.conseil=4;PP.sfx.play('tick')}if(m.t==='sx-end'){p.rg=m.l;p.rt=0;if(!p.s.fini){p.s.fini=true;p.s.ok=false}PP.sfx.play(m.l[0]&&m.l[0].id===net.me.id?'win':'hit')}}
    if(m.t==='sx-fin'){HO=null;P=null;var l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=!ega&&l[0]===net.me.id;if(ga)C.win();if(net.isHost){var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      A.attente(C,ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' point'+(m.pts[i]>1?'s':'')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}
  /* la position des autres, envoyée directement 10 fois par seconde */
  function ami(d,de){var p=P;if(!d||!p||!p.salon||d.n!==p.sn)return;
    if(d.t==='sx-p'&&p.noms[de]){var q=p.am[de]||(p.am[de]={x:+d.x,y:+d.y,an:0,id:de});q.tx=+d.x||0;q.ty=+d.y||0;q.vx=+d.vx||0;q.vy=+d.vy||0;q.f=d.f>0?1:-1;q.s=d.s;q.eau=d.e;q.son=d.o?.2:0;q.pr=+d.pr||0;q.fin=d.fi;q.dead=d.de;q.bat=d.b>=0&&X.BAT[d.b]?{k:d.b,n:1}:null;if(Array.isArray(d.al))q.al=D.allure({skin:d.al[0],hairCol:d.al[1],topCol:d.al[2],botCol:d.al[3],shoeCol:d.al[4]}).slice(0,5).concat([d.al[5]|0,d.al[6]|0,/^#[0-9a-f]{6}$/i.test(d.al[7])?d.al[7]:CO.R]);if(Math.hypot(q.tx-q.x,q.ty-q.y)>400){q.x=q.tx;q.y=q.ty}}
    if(d.t==='sx-bam'&&d.id===net.me.id){var j=p.s.ps[0];if(!p.s.fini&&!j.mort&&!j.out&&!(j.inv>0)){j.son=.75;j.inv=2.2;if(d.f)j.vx=d.f*300;p.s.trem=8;oreille('mal');CC.pop('Aïe !',Q.couleur(de),'34px')}}}
  function amis(p){return Object.keys(p.am).filter(function(i){return !p.am[i].dead}).map(function(i){var q=p.am[i];q.n=p.noms[i].n;q.c=Q.couleur(i);return q})}
  function bam(p,q,f){q.ko=1.6;net.relay({t:'sx-bam',n:p.sn,id:q.id,f:f||0});PP.sfx.play('hit')}
  function tapeAmi(p,j){if(!(j.sw>0)||!j.zone)return;amis(p).forEach(function(q){if(!q.ko&&!q.fin&&X.sur(j.zone,{x:q.x,y:q.y,w:28,h:46}))bam(p,q,j.f)})}
  function pasSalon(p,dt){if(p.rg)p.rt+=dt;p.conseil=Math.max(0,(p.conseil||0)-dt);var s=p.s,j=s.ps[0],l=Object.keys(p.am).map(function(i){return p.am[i]});l.forEach(function(q){var k=Math.min(1,dt*14);q.tx+=q.vx*dt*.5;q.x+=(q.tx-q.x)*k;q.y+=(q.ty-q.y)*k;q.an+=Math.abs(q.vx)*dt*.042;q.ko=Math.max(0,(q.ko||0)-dt)});if(p.ph!=='jeu')return;
    /* sauter sur un pote l'assomme */
    if(!s.fini&&!j.mort&&!j.out)l.forEach(function(q){if(q.dead||q.fin||q.ko||!(j.vy>60))return;if(Math.abs(q.x-j.x)<30&&j.y+j.h>q.y-4&&j.y+j.h<q.y+20){X.rebond(s,j);bam(p,q)}});
    var hau=s.L.haut,pr=hau?s.L.dep[1]*T-j.y-j.h:j.x;p.mp=Math.max(p.mp||0,pr);if(s.ok&&!p.tf)p.tf=s.arr||s.t;var mort=j.out&&!s.ok;
    if(mort&&j.mort<=0){/* éliminé : on regarde celui qui est le plus haut */var b=null;l.forEach(function(q){if(!q.dead&&(!b||q.pr>b.pr))b=q});if(b){j.x=b.x;j.y=b.y}}
    var moi=p.tf?1e7-p.tf:mort?-1:hau?pr:p.mp,av=l.filter(function(q){return (q.fin?1e7-q.fin:q.dead?-1:q.pr)>moi}).length+1;p.place=mort?'–':av===1?'1er':av+'e';
    if((p.st-=dt)<=0){p.st=.1;p.nb=(p.nb||0)+1;var d={t:'sx-p',n:p.sn,x:Math.round(j.x),y:Math.round(j.y),vx:Math.round(j.vx),vy:Math.round(j.vy),f:j.f,s:j.s||j.on?1:0,e:j.eau?1:0,o:j.son>0?1:0,b:j.bat?j.bat.k:-1,pr:Math.round(hau?pr:p.mp),fi:p.tf||0,de:mort||j.mort>0?1:0};if(p.nb%12===1)d.al=D.moi();net.relay(d);if(p.nb%3===1||p.tf&&!p.dt||mort&&!p.dt){if(p.tf||mort)p.dt=1;net.send({t:'sx-st',n:p.sn,pr:d.pr,fin:p.tf||0,dead:mort?1:0})}}}

  /* ---------- le jeu ---------- */
  function svg(l){return '<svg class="ic-sp" viewBox="0 0 32 28" aria-hidden="true">'+l+'</svg>'}
  var ICO={aventure:svg('<path d="M0 24h32v4H0z"/><path d="M24 4h2v20h-2z"/><path class="f" d="M26 4h6l-2 3 2 3h-6z"/><g class="s"><rect x="4" y="17" width="6" height="7" rx="1.500"/><circle cx="7" cy="14" r="3.600"/></g>'),chrono:svg('<path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g>'),
    boss:svg('<g class="b"><path d="M9 9 7 1l5 4 4-5 4 5 5-4-2 8z"/><path fill-rule="evenodd" d="M2 28C2 15 8 9 16 9s14 6 14 19zM8 17l7 3a4 4 0 0 1-7-3zm16 0-7 3a4 4 0 0 0 7-3z"/></g>'),duo:Q.ICO.duo};
  var CAR=[{k:'aventure',n:'L\'aventure',d:'10 mondes et 10 boss avec les mêmes cœurs',ico:ICO.aventure},{k:'chrono',n:'Contre la montre',d:'Le même terrain, contre ton fantôme',ico:ICO.chrono},{k:'boss',n:'Tous les boss',d:'Les 10 boss à la suite',ico:ICO.boss}];if(!Q.tactile())CAR.push({k:'duo',n:'2 joueurs',d:'L\'aventure à deux, même clavier',ico:ICO.duo});
  A=Q({id:ID,nom:'Saute-Pixel',px:'sx',dif:DIF,pm:PM,mondes:PMON,niveau:niveau,cols:CAR.length,cartes:CAR,
    recs:function(C){return {aventure:rec(C,'av',function(r){return 'Record : '+Q.fr(r)+' points'}),chrono:rec(C,'chrono',function(r){return 'Record : '+sec(r)}),boss:rec(C,'boss',function(r){return 'Record : '+r+' / 10'}),duo:rec(C,'duo',function(r){return 'Record : '+Q.fr(r)+' points'})}},
    titre:'Mini-jeux',minis:[{k:'lave',n:NMI.lave,d:'Grimpe sans jamais t\'arrêter'},{k:'pieces',n:NMI.pieces,d:'60 secondes, un maximum de pièces'},{k:'rebond',n:NMI.rebond,d:'Rebondis sur les bestioles volantes'},{k:'droit',n:NMI.droit,d:'Tu cours tout seul, saute au bon moment'}],
    rec:function(C,k){var r=C.best('m-'+k+'-'+A.dif().id);return r?'Record : '+valMini(k,r):'Pas encore joué'},
    film:film,jouer:jouerNiveau,rapide:rapide,mini:mini,vide:function(){P=null;HO=null;TC={}},recoit:recoit,
    regle:'<p>Cours jusqu\'au drapeau. Plus tu restes appuyé, plus tu sautes haut. Contre un mur, saute encore pour grimper, et en l\'air appuie sur bas pour plonger. Saute sur les bestioles pour les écraser, mais jamais sur celles qui ont des piquants.</p><p>Tape les blocs à étoile par en dessous : ils cachent des pièces, des cœurs, la flamme, la plume qui donne le double saut, le trèfle qui attire les pièces et l\'étoile qui rend invincible. Les bâtons par terre servent à frapper. Tu gagnes 1 zgegcoin toutes les 20 pièces.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Saute-Pixel. On joue de 2 à 8, à la course ou poursuivis par la lave.</p>',
    salon:{titre:'Saute-Pixel entre potes',modes:MOD,opts:OPT,reg:{m:'course',N:3,d:0},lance:hote}});
  A.def({
    key:function(C,c,d,e){var p=P;if(!p||e&&(e.ctrlKey||e.metaKey)||e&&d&&e.repeat)return;if(d&&!C.running)return;if(d&&p.ph==='carte'&&(c==='Space'||c==='Enter'))passe();var q=CL[c];if(q){geste(q[0],q[1],d);return}q=FL[c];if(q&&(p.duo||c.indexOf('Arrow')===0||c==='Enter'))geste(p.duo?1:0,q,d)},
    mouse:function(C,t){if(t==='down')passe()},
    step:function(C,dt){if(P){taille(C);pas(P,dt);if(P&&P.salon)pasSalon(P,dt)}if(HO)hotePas(C)},
    draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;if(P)peint(P,C.g,C.W,C.H);else{C.g.fillStyle='#1b1815';C.g.fillRect(0,0,C.W,C.H)}}});
  /* pouvoirs d'admin (pouvoirs.js) */
  function enJeu(){return P&&P.live&&P.ph==='jeu'&&!P.s.fini&&CC&&CC.running&&!P.salon}
  if(PP.pouv)PP.pouv.act(ID,{monde:function(){if(!enJeu())return 'Lance d\'abord une partie';X.finir(P.s,true,'arrive')},feu:function(){if(!enJeu())return 'Lance d\'abord une partie';P.s.ps.forEach(function(q){q.fl=1})}});
  PP.saut={etat:function(){return P},hote:function(){return HO},niveau:niveau,mkNiveau:mkNiveau,mkMini:mkMini,film:film,peint:peint,pas:pas,NB:NB};
})();
