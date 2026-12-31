/* Pixel Pause — Coup de Bâton (refait le 31/12/2026). Lieux, voyous, boss et robot : baton-moteur.js. Dessin : baton-persos.js, baton-decors.js et baton-dessin.js. Menu, parcours et salon : grilles.js.
   Une partie P = {s : la bagarre en cours (moteur), ph : 'carte' | 'jeu' | 'finit', suite : la bagarre d'après quand il y en a plusieurs}.
   En salon, l'ordinateur du chef calcule tout et envoie 15 photos par seconde ; les autres envoient leurs touches et voient leur personnage répondre tout de suite. */
(function(){
  'use strict';
  var X=PP_BATON,D=PP_BATON_D,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,cl=X.cl,net=PP.net,ID='baton',PM=X.PM,NB=X.NB,P=null,HO=null,CC=null,A,seq=0;
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'4 vies, et les voyous tapent doucement',v:4,d:0,dur:.8,pvb:.85},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'3 vies, et des bandes plus nombreuses',v:3,d:.2,dur:1,pvb:1},{id:'hard',n:'Difficile',c:'#b8690c',t:'2 vies, et les boss encaissent plus',v:2,d:.45,dur:1.2,pvb:1.15},{id:'exp',n:'Expert',c:'#c42a12',t:'1 vie, et ils ne pardonnent rien',v:1,d:.7,dur:1.45,pvb:1.35}];
  var LI=X.LIEUX,WO=[{c:'#b8432c',s:'ville',t:'Tape, saute, esquive, et attention aux voitures'},{c:'#3f8f3a',s:'foret',t:'Nouveau : des coureurs et leurs chiens'},{c:'#4a6a94',s:'usine',t:'Nouveau : des lanceurs, renvoie leurs bouteilles d\'un coup de bâton'},{c:'#c07a18',s:'desert',t:'Nouveau : des boucliers, casse leur garde avec un coup fort'},{c:'#17819a',s:'mer',t:'Nouveau : des matelots qui frappent de loin avec leur rame'},
    {c:'#7a3fa0',s:'fete',t:'Nouveau : des farceurs au pétard, éloigne-toi quand ça siffle'},{c:'#3f7fae',s:'neige',t:'Nouveau : des lugeurs qui foncent, et des boules de neige géantes'},{c:'#2f7d5c',s:'champi',t:'Nouveau : des rats par dizaines, et de l\'eau verte qui jaillit'},{c:'#a5441c',s:'volcan',t:'Nouveau : des soudeurs et leur chalumeau'},{c:'#352f7a',s:'nuit',t:'Nouveau : des ninjas qui esquivent, et le Boss tout en haut'}];
  WO.forEach(function(w,i){w.n=LI[i].n});
  var NOM=['Premiers coups','L\'embuscade','On avance','Contre la montre','Le camion à pizzas','Le petit chef','Toujours plus','Casse la voiture','Tiens bon','La grande bande','Le dernier barrage'];
  var BUT={rue:'Bats tout le monde et va au bout',arene:'Bats toutes les bandes',temps:'Va au bout avant la fin du temps',garde:'Protège le camion à pizzas',pchef:'Trouve le petit chef et bats-le',casse:'Démolis la voiture à temps',tient:'Reste debout jusqu\'à la fin',boss:'Bats le boss du quartier'};

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,d=n/(NB-1),k=X.SORTE[i],L={i:n,w:w,c:WO[w].c,d:d,k:k,boss:k==='boss'?1:0,n:k==='boss'?X.BOSS[LI[w].boss].n:NOM[i],but:BUT[k]};L.v3=Math.round((k==='boss'?70:50)+d*60);
    var sv='Sans perdre une seule vie',v3='Perds '+L.v3+' points de vie au plus';L.e=k==='casse'?['Démolis la voiture','Avec 5 secondes d\'avance','Avec 10 secondes d\'avance']:k==='garde'?['Protège le camion','Garde la moitié du camion','Garde presque tout le camion']:k==='temps'?['Va au bout à temps',sv,'Avec 15 secondes d\'avance']:[k==='boss'?'Bats le boss':k==='tient'?'Reste debout':'Bats tout le monde',sv,v3];return L}
  function etoilesDe(p){var L=p.L,s=p.s,k=L.k,sv=!s.perdus;if(k==='casse')return s.temps>=10?3:s.temps>=5?2:1;if(k==='garde'){var r=s.obj.pv/s.obj.max;return r>=.8?3:r>=.5?2:1}if(k==='temps')return sv?s.temps>=15?3:2:1;return sv?s.mal<=L.v3?3:2:1}

  /* ---------- sons ---------- */
  function oreille(e,a,b,c){var t=Q.son,pl=PP.sfx.play;
    if(e==='vent')t(520,190,.09,.045,'triangle');else if(e==='gros')t(420,110,.16,.08,'sawtooth');else if(e==='tour'){t(240,760,.26,.09,'sawtooth');t(760,240,.3,.07,'sawtooth',.26)}
    else if(e==='coup'){t(210+Math.random()*50,75,.09,.24,'triangle');t(900,240,.045,.07,'square')}else if(e==='gros2'){t(170,42,.2,.34,'triangle');t(620,110,.09,.11,'square')}else if(e==='battu')t(480,90,.26,a?.2:.1,'square');
    else if(e==='saut')t(300,560,.12,.08,'triangle');else if(e==='esq')t(820,280,.13,.06,'triangle');else if(e==='pose')t(130,75,.06,.1,'triangle');else if(e==='sol')t(115,48,.12,.2,'triangle');
    else if(e==='mal'){pl('hit');t(330,120,.16,.12,'square')}else if(e==='ko')t(420,60,.5,.17,'triangle');else if(e==='vie')[392,523,659].forEach(function(f,i){t(f,f,.12,.09,'triangle',i*.08)});else if(e==='releve')[523,784].forEach(function(f,i){t(f,f,.14,.1,'triangle',i*.09)});
    else if(e==='parfait'){t(660,1320,.18,.1,'triangle');t(990,1980,.2,.05,'sine',.06)}else if(e==='bloc'){t(1300,900,.08,.09,'square')}else if(e==='bong'||e==='tole'){t(520,470,e==='bong'?.5:.12,.14,'triangle');t(1290,1200,.14,.05,'square')}else if(e==='renvoi')t(500,1400,.12,.1,'square');
    else if(e==='casse'){t(260,80,.12,.15,'sawtooth');t(1500,400,.06,.05,'square',.02)}else if(e==='boum'){t(130,32,.42,.36,'triangle');t(90,40,.3,.2,'sawtooth')}
    else if(e==='combo'){[659,784,988].forEach(function(f,i){t(f,f,.09,.08,'square',i*.05)})}else if(e==='duo')[262,392,523,784].forEach(function(f,i){t(f,f*1.5,.3,.12,'sawtooth',i*.05)});
    else if(e==='boss')[196,185,175,131].forEach(function(f,i){t(f,f,.2,.14,'sawtooth',i*.17)});else if(e==='rage')t(90,220,.5,.22,'sawtooth');else if(e==='sonne')[1200,1500,1200].forEach(function(f,i){t(f,f,.09,.05,'sine',i*.09)});
    else if(e==='vise')t(880,880,.1,.05,'square');else if(e==='fonce')t(140,420,.4,.12,'sawtooth');else if(e==='bond')t(180,640,.24,.1,'triangle');else if(e==='flamme')t(480,190,.36,.09,'sawtooth');else if(e==='jette')t(600,300,.1,.05,'square');else if(e==='meche')t(2400,1900,.24,.03,'square');else if(e==='sifflet')t(1900,2300,.24,.07,'square');else if(e==='laser')t(1400,70,.4,.17,'sawtooth');
    else if(e==='piege'){t(740,740,.1,.07,'square');t(740,740,.1,.07,'square',.16)}else if(e==='miam')[440,554,659].forEach(function(f,i){t(f,f,.07,.08,'triangle',i*.06)});else if(e==='pris'||e==='boost')pl('pickup');else if(e==='piece'){t(988,988,.05,.05,'square');t(1319,1319,.16,.05,'square',.05)}
    else if(e==='avance')[587,784].forEach(function(f,i){t(f,f,.12,.08,'triangle',i*.12)});else if(e==='vague'&&a>0)t(330,440,.14,.07,'triangle');else if(e==='fin'&&a)[523,659,784,1046].forEach(function(f,i){t(f,f,.17,.1,'square',i*.1)})}
  /* chaque nouvelle vague s'annonce, sauf dans la rue où c'est toi qui avances */
  function annonce(p,e,a){var s=p.s;if(e==='vague'&&p.mk==='surv')dit(s,'Vague '+(a+1));else if(e==='vague'&&s.long<=X.W&&!s.L.boss&&s.L.vagues.length&&!s.o.infini)dit(s,'Bande '+(a+1)+' / '+s.L.vagues.length);else if(e==='vague'&&p.mk==='camion')dit(s,'Bande '+(a+1));else if(e==='choix')dit(s,'Choisis ton cadeau',2.4)}
  function dit(s,m,t){s.msg=m;s.msgT=t||1.3}
  function partie(o){var p={ph:'carte',ct:1.75,t:0,h:0,c:'#b8690c',titre:'',regle:'',live:true,kos:0,ms:0,tn:null};for(var k in o)p[k]=o[k];return p}
  function tenues(p){if(!p.tn){var S=window.PP_SAUT_D,l=[S.moi(),S.J2];p.tn=p.s.hs.map(function(h,i){return PP_BATON_P.tenueJ(p.bot&&i?['#e0a87c','#1f1a24','#8a8f9c','#3a3f4c','#f3c623',3,0,'#f3c623']:l[i]||l[1],i)})}return p.tn}
  /* poser une bagarre dans la partie */
  function met(p,s){p.s=s;if(p.live)s.ev=function(e,a,b,c){if(p!==P)return;if(e!=='fx'&&e!=='fxb'&&e!=='secoue')oreille(e,a,b,c);annonce(p,e,a);if(p.file)p.file.push([e,a,b,c])};else s.ev=function(e,a){annonce(p,e,a)};return p}
  function pv(k){return !!PP.pouv&&PP.pouv.on(ID,k)}

  function pas(p,dt){p.t+=dt;p.h+=dt;var s=p.s;
    if(p.ph==='carte'){if(p.live&&p.salon){var n=Math.ceil(p.ct-p.t);if(n!==p.cd&&n>0&&n<=3){p.cd=n;PP.sfx.play('tick')}}if(p.t>=p.ct){p.ph='jeu';p.t=0;if(p.live&&p.salon)PP.sfx.play('go')}return}
    if(p.conseil>0)p.conseil-=dt;if(p.invite){X.glisse(s,dt,p.moi);return}
    if(p.live&&!p.salon){s.o.dieu=pv('god');s.o.ja=pv('jauge');s.o.un=pv('one')}
    if(p.robot)s.hs.forEach(function(h){X.robot(s,h,dt,p.robot)});else if(p.bot&&s.hs[1])X.robot(s,s.hs[1],dt,.62);
    if(p.avant)p.avant(dt);X.pas(s,dt);
    if(p.salon)return;if(p.ph==='jeu'){if(s.fini){p.ph='finit';p.t=0}return}
    if(p.ph==='finit'&&p.t>(s.ok?2.1:1.7)&&!p.fini){if(p.suite&&(s.ok||p.duel)&&p.suite(p)){p.ph='carte';p.t=0;return}p.fini=1;if(p.fin)p.fin(p)}}

  /* ---------- dessin ---------- */
  var HV=650; /* téléphone vertical : la rue en haut, les boutons en bas */
  function vagueDe(s){return Math.max(1,s.vg)}
  function chiffres(p){var s=p.s,L=p.L,l=[],r=Math.ceil(s.temps),te=['Reste',Q.duree(r),r<11&&!s.fini?'#ff6a4a':'#fff'];
    if(p.salon==='duel'||p.duel){l.push(['Manche',p.man+' / '+p.N]);if(p.duel)l.push(['Score',p.sc[0]+' - '+p.sc[1],D.OR]);return l}
    if(L){if(s.L.temps)l.push(te);return l}
    if(p.mk==='voit'||p.mk==='roul')l.push(te);if(p.mk==='voit')l.push(['Voitures',s.nb||0,D.OR]);else if(p.mk==='roul')l.push(['Battus',s.ko,D.OR]);else if(p.mk==='camion')l.push(['Bande',vagueDe(s),D.OR]);else if(p.mk==='tient')l.push(['Temps',Q.duree(s.t),D.OR]);
    else if(p.mk==='surv')l.push(['Vague',vagueDe(s),D.OR]);else if(p.mk==='boss')l.push(['Boss',(p.e+1)+' / 10',D.OR]);else l.push(['Points',Q.fr(s.score),D.OR]);
    if(p.rec&&!Q.droit()&&s.n<3)l.push(['Record',p.rec]);return l}
  function peint(p,g,W,H,nu){g.globalAlpha=1;var s=p.s,v=H>W,h=v?HV:H,db=doigt()&&!nu&&p.live;
    if(v){g.save();g.beginPath();g.rect(0,0,W,HV);g.clip()}
    D.peint(s,g,W,h,{tn:tenues(p),nu:nu,zo:p.zo,moi:p.salon?p.moi:p.bot?0:null,noms:p.noms||(p.duo?['J1','J2']:p.bot?['Toi','Robot']:null),etoiles:p.L&&!nu?etoilesDe(p):null,droite:nu?null:chiffres(p),bas:db&&!v?404:0});if(v)g.restore();
    if(v)box(g,0,HV,W,H-HV,0,'#141210');if(db)boutons(g,p,v);
    if(p.conseil>0&&p.ph==='jeu'&&!s.boss)phrase(g,p,W,v?HV-40:doigt()?112:H-36);
    if(p.ph==='finit'&&!nu&&p.t>.5&&!p.fini){var ok=s.ok,k=cl((p.t-.5)/.22,0,1),ga=p.duel&&s.gagne>=0;g.save();if(v){g.beginPath();g.rect(0,0,W,HV);g.clip()}Q.bande(g,W,h,k,p.duel?ga?PP_BATON_P.CJ[s.gagne]:CO.K:ok?p.c:CO.K,p.duel?ga?'Joueur '+(s.gagne+1)+' gagne !':'Égalité !':ok?s.boss?'Boss battu !':s.o.infini?'Terminé !':'Bien joué !':s.why==='temps'?'Temps écoulé':s.why==='camion'?'Le camion est cassé':'Tu es K.-O.','');g.restore()}
    if(p.rg)Q.bande(g,W,h,cl(p.rt/.22,0,1),p.rg.c,p.rg.a,p.rg.b);
    if(p.ph==='carte')Q.annonce(g,W,H,{t:p.t,ct:p.ct,c:p.c,titre:p.titre,regle:p.regle,compte:!!p.salon,motif:function(g){g.save();if(v){g.scale(H/540,H/540)}PP_BATON_F.fond(g,s,140,v?W*540/H:W,1,1,0);g.restore();g.globalAlpha=.62;g.fillStyle=PP_BATON_P.fon(p.c,.35);g.fillRect(0,0,W,H);g.globalAlpha=1}})}
  function phrase(g,p,W,y){var t=Q.trad(p.dit);g.globalAlpha=Math.min(1,p.conseil*2);g.font='700 19px "Inter Tight", system-ui, sans-serif';var w=Math.min(W-24,g.measureText(t).width+36);box(g,(W-w)/2,y-20,w,40,10,'rgba(27,24,21,.88)');lab(g,t,W/2,y+1,19,'#fff','center',w-20);g.globalAlpha=1}

  /* ---------- au doigt : un manche à gauche, quatre boutons à droite ---------- */
  function doigt(){return document.body.classList.contains('pp-touch')}
  var RM=62;
  function manche(v){return v?[132,806]:[112,428]}
  function places(v){return v?[['a',424,848,66,'Coup'],['s',302,884,46,'Saut'],['e',318,766,46,'Esquive'],['t',444,722,46,'Tour']]:[['a',872,452,58,'Coup'],['s',752,482,43,'Saut'],['e',764,382,43,'Esquive'],['t',872,340,43,'Tour']]}
  function boutons(g,p,v){var m=p.ma,o=manche(v),bx=m?m.x0:o[0],by=m?m.y0:o[1],h=p.s.hs[p.moi||0];
    g.globalAlpha=v?1:.55;g.beginPath();g.arc(bx,by,v?88:76,0,6.29);g.fillStyle=v?'#2a2520':'#1b1815';g.fill();g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.35)';g.stroke();g.globalAlpha=v?1:.85;g.fillStyle='rgba(255,255,255,.7)';for(var i=0;i<4;i++){g.save();g.translate(bx,by);g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(v?74:63,0);g.lineTo(v?60:50,-9);g.lineTo(v?60:50,9);g.fill();g.restore()}
    g.beginPath();g.arc(bx+(m?m.dx:0),by+(m?m.dy:0),34,0,6.29);g.fillStyle='#fff';g.fill();
    places(v).forEach(function(b){var on=p.bt&&p.bt[b[0]]>0,pr=b[0]==='t'&&h&&h.ja>=1,x=b[1],y=b[2]+(on?3:0);g.globalAlpha=v?1:on?.95:.72;g.beginPath();g.arc(x,y,b[3],0,6.29);g.fillStyle=on?'#fff':pr?D.OR:b[0]==='a'?'#d63a1e':v?'#2a2520':'#1b1815';g.fill();g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.35)';g.stroke();
      if(b[0]==='t'&&h&&h.ja<1&&h.ja>0){g.beginPath();g.arc(x,y,b[3]-4,-Math.PI/2,-Math.PI/2+h.ja*6.283);g.lineWidth=6;g.strokeStyle=D.OR;g.stroke()}g.globalAlpha=1;lab(g,b[4],x,y+1,b[0]==='a'?25:b[4].length>5?17:19,on||pr?CO.K:'#fff','center',b[3]*2-14)});g.globalAlpha=1}
  /* une commande : g d h b (marcher), a (coup), s (saut), e (esquive), t (tourniquet) */
  var ORD=0,OPP={g:'d',d:'g',h:'b',b:'h'};
  function geste(i,k,on){var p=P;if(!p||!p.live||!p.s||p.robot||p.salon&&p.moi==null)return;var q=p.s.hs[i];if(!q)return;
    if(OPP[k]){/* deux flèches opposées : la dernière pressée gagne */var a=p.ap||(p.ap={}),x=a[i]||(a[i]={}),o=OPP[k];x[k]=on?++ORD:0;q.c[k]=x[k]>(x[o]||0)?1:0;q.c[o]=(x[o]||0)>x[k]?1:0}
    else if(p.ph!=='jeu'){if(!on)q.c[k]=0;return}else if(p.invite){q.c[k]=on?1:0}else X.geste(p.s,i,k,on);
    if(p.invite){envoie(p,on&&!OPP[k]?k:'')}}
  function envoie(p,k){var c=p.s.hs[p.moi].c;p.st=.4;net.send({t:'cb-in',n:p.sn,c:(c.g?1:0)|(c.d?2:0)|(c.h?4:0)|(c.b?8:0)|(c.a?16:0),k:k})}
  function dirs(p,x,y){var i=p.moi||0,r=Math.hypot(x,y),l={g:0,d:0,h:0,b:0};if(r>14){var a=x/r,b=y/r;if(a<-.4)l.g=1;if(a>.4)l.d=1;if(b<-.42)l.h=1;if(b>.42)l.b=1}var o=p.di||{};p.di=l;'gdhb'.split('').forEach(function(k){if((o[k]||0)!==l[k])geste(i,k,l[k])})}
  function passe(){if(P&&P.ph==='carte'&&!P.salon&&P.t>.35)P.ct=Math.min(P.ct,P.t+.12)}
  function doigts(C){var cv=C.cv;if(cv._baton)return;cv._baton=1;var T={};
    function pos(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*C.W,y:(e.clientY-r.top)/r.height*C.H}}
    function quel(q){var b=null,m=1e9;places(C.H>C.W).forEach(function(z){var d=Math.hypot(q.x-z[1],q.y-z[2])/z[3];if(d<1.32&&d<m){m=d;b=z[0]}});return b}
    function bt(k,on){var b=P.bt||(P.bt={});b[k]=Math.max(0,(b[k]||0)+(on?1:-1));if(on||!b[k])geste(P.moi||0,k,on)}
    cv.addEventListener('pointerdown',function(e){if(PP.cur()!==ID||e.pointerType==='mouse'||!P||!C.running)return;e.preventDefault();if(P.ph==='carte')passe();try{cv.setPointerCapture(e.pointerId)}catch(x){}var q=pos(e),v=C.H>C.W,k=quel(q);if(k){T[e.pointerId]=k;bt(k,1)}else if(!P.ma&&q.x<C.W*(v?.5:.55)&&(!v||q.y>HV-40)){var o=manche(v);if(Math.hypot(q.x-o[0],q.y-o[1])>70)o=[Math.max(80,q.x),Math.min(C.H-80,q.y)];P.ma={x0:o[0],y0:o[1],dx:0,dy:0,id:e.pointerId};T[e.pointerId]='ma';bouge(q)}});
    function bouge(q){var m=P.ma,x=q.x-m.x0,y=q.y-m.y0,r=Math.hypot(x,y),k=r>RM?RM/r:1;m.dx=x*k;m.dy=y*k;dirs(P,x,y)}
    cv.addEventListener('pointermove',function(e){if(T[e.pointerId]==='ma'&&P&&P.ma)bouge(pos(e))});
    ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(e){var k=T[e.pointerId];delete T[e.pointerId];if(!k||!P)return;if(k==='ma'){if(P.ma){P.ma=null;dirs(P,0,0)}}else bt(k,0)})})}

  /* ---------- clavier ---------- */
  var SOLO={ArrowLeft:'g',ArrowRight:'d',ArrowUp:'h',ArrowDown:'b',KeyA:'g',KeyD:'d',KeyW:'h',KeyS:'b',Space:'a',KeyJ:'a',KeyK:'s',ShiftLeft:'s',ShiftRight:'s',KeyL:'e',KeyI:'t',KeyE:'t'},
    J1={KeyA:'g',KeyD:'d',KeyW:'h',KeyS:'b',KeyF:'a',KeyG:'s',KeyH:'e',KeyR:'t'},J2={ArrowLeft:'g',ArrowRight:'d',ArrowUp:'h',ArrowDown:'b',KeyK:'a',KeyL:'s',KeyO:'e',KeyP:'t',Numpad1:'a',Numpad2:'s',Numpad3:'e',Numpad0:'t'};
  function taille(C){var v=Q.droit(),W=v?540:960,H=v?960:540;if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
  function touches(C,duo){C.keysText(duo?'Joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> bouger · <kbd>F</kbd> coup · <kbd>G</kbd> saut · <kbd>H</kbd> esquive · <kbd>R</kbd> tourniquet — Joueur 2 : <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> bouger · <kbd>K</kbd> coup · <kbd>L</kbd> saut · <kbd>O</kbd> esquive · <kbd>P</kbd> tourniquet (ou <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>0</kbd> du pavé numérique)':'<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> bouger · <kbd>Espace</kbd> ou <kbd>J</kbd> coup (reste appuyé : coup fort) · <kbd>K</kbd> ou <kbd>Maj</kbd> saut · <kbd>L</kbd> esquive · <kbd>I</kbd> ou <kbd>E</kbd> tourniquet')}

  /* ---------- lancer ---------- */
  function part(C,mk,fin){CC=C;doigts(C);A.lance(C,function(){P=mk();P.fin=fin;taille(C);touches(C,P.duo)})}
  function coins(p){var c=Math.min(15,Math.floor((p.kos+p.s.ko)/10));if(c>0)Q.gagne(c,'voyous battus à Coup de Bâton')}
  /* des conseils au bon moment, dans les premiers niveaux seulement : [seconde, phrase] */
  var CON={0:[[.6,'Quatre coups de suite, et le dernier envoie valser'],[9,'Reste appuyé sur Coup, puis lâche : coup fort'],[19,'Un « ! » au-dessus d\'un voyou ? Esquive !'],[30,'Jauge jaune pleine : lance le tourniquet']],1:[[.6,'Saute, puis tape : tu retombes sur eux'],[9,'Casse les caisses : il y a à manger, ou une arme'],[19,'Tape les bidons rouges, mais de loin']],2:[[.6,'Esquive juste avant le coup : la jauge monte d\'un cran']]};
  function mkNiveau(L,o){var p=partie(Object.assign({titre:L.boss?L.n:'Niveau '+(L.i+1),regle:L.i%PM===0?WO[L.w].t.replace('Nouveau : ',''):L.boss?'Évite les zones rouges, et tape quand le boss est sonné':L.n+', '+L.but.charAt(0).toLowerCase()+L.but.slice(1),c:L.c,L:L},o)),b=p.live&&L.i<6?1:0;met(p,X.neuf(X.plan({w:L.w,d:L.d,k:L.k,g:L.i+1}),{vies:b?3:2,dur:b?.85:1}));
    var l=CON[L.i];if(l&&p.live){l=l.slice();p.avant=function(){if(l.length&&p.s.t>=l[0][0]){p.dit=l.shift()[1];p.conseil=5}}}return p}
  function jouerNiveau(C,n){var L=niveau(n);part(C,function(){return mkNiveau(L)},function(p){var s=p.s,b=s.boss,k=L.k;A.finNiveau(C,n,s.ok?etoilesDe(p):0,Q.stats(k==='casse'?[[Q.duree(s.temps),'restant'],[s.best,'coups d\'affilée']]:[[s.ko,'voyous battus'],[s.best,'coups d\'affilée'],[Math.round(s.mal),'vie perdue']]),b&&!b.ko?'Il lui restait '+Math.max(1,Math.round(b.pv/b.max*100))+' % de vie':s.why==='temps'?'Le temps est écoulé, enchaîne plus vite':s.why==='camion'?'Reste près du camion et repousse ceux qui le tapent':'Esquive quand un « ! » s\'allume, et casse les caisses pour te soigner');coins(p)})}

  /* ---------- partie rapide ---------- */
  function cle(k){return k+'-'+A.dif().id}
  function rec(C,k,f){var r=C.best(cle(k));return r?f(r):''}
  /* passer à la bagarre suivante en gardant sa vie, sa jauge, son arme et ses cadeaux */
  function suitAvec(p,L,o,soin){var s=p.s,vies=s.vies,g=s.hs.map(function(h){var a=X.garder(h);a.pv=h.out||h.ko?a.max*.5:Math.min(a.max,a.pv+soin);return a});p.kos+=s.ko;p.ms+=s.t;met(p,X.neuf(L,Object.assign({},o,{garde:g,vies:vies,score:s.score})))}
  function etape(e,B){var w=Math.floor(e/2)%10,d=Math.min(1,B.d*.8+w*.055);return X.plan({w:w,d:d,k:e%2?'boss':'rue',g:900+e,nv:e%2?1:2+(w>4?1:0)})}
  function ditEtape(p){var w=Math.floor(p.e/2)%10;p.c=WO[w].c;if(p.e%2){p.titre=X.BOSS[LI[w].boss].n;p.regle='Évite les zones rouges, et tape quand le boss est sonné'}else{p.titre=WO[w].n;p.regle='Quartier '+(w+1)+' sur 10, bats tout le monde'}}
  /* l'aventure : une rue puis un boss dans chaque quartier, avec les mêmes vies du début à la fin. q : 'av', 'duo' ou 'bot' */
  function aventure(C,q){var B=DIF[A.diff()],K=cle(q),n=q==='av'?1:2,o={n:n,dur:B.dur,pvb:B.pvb};
    part(C,function(){var p=partie({duo:q==='duo',bot:q==='bot',e:0,mk:q,rec:rec(C,q,Q.fr)});ditEtape(p);met(p,X.neuf(etape(0,B),Object.assign({vies:B.v+(n>1?1:0)},o)));
      p.suite=function(p){if(p.e>=19)return false;p.e++;suitAvec(p,etape(p.e,B),o,p.e%2?25:60);if(p.e%2===0)p.s.vies=p.s.vies0=Math.min(6,p.s.vies+1);ditEtape(p);return true};return p},
    function(p){var s=p.s,ok=s.ok,w=Math.floor(p.e/2),nb=s.score&&C.best(K,s.score);if(ok)C.win();coins(p);A.ecran(C,ok?'Les 10 quartiers sont à toi !':'Perdu au quartier '+(w+1),Q.stats([[Q.fr(s.score),'points'],[p.kos+s.ko,'voyous battus'],[w+(ok?1:0)+' / 10','boss battus']])+equipe(p)+Q.record(nb,Q.fr(C.best(K)||0))+A.liens(),'Rejouer',null,ok||!!nb)})}
  function equipe(p){var h=p.s.hs;return h.length>1?'<small>'+(p.bot?'Toi':'Joueur 1')+' : '+h[0].kos+' battus · '+(p.bot?'Robot':'Joueur 2')+' : '+h[1].kos+' battus</small>':''}
  function boss(C){var B=DIF[A.diff()],K=cle('boss'),o={dur:B.dur,pvb:B.pvb};function lieu(e){var L=X.plan({w:e,d:Math.min(1,B.d*.8+e*.05),k:'boss',g:700+e,nv:1});L.vagues=[];L.trig=[420];L.long=1500;return L}
    function dis(p){p.c=WO[p.e].c;p.titre=X.BOSS[LI[p.e].boss].n;p.regle='Boss '+(p.e+1)+' sur 10, tu te soignes un peu après chaque boss'}
    part(C,function(){var p=partie({e:0,mk:'boss',rec:rec(C,'boss',function(r){return r+' / 10'})});dis(p);met(p,X.neuf(lieu(0),Object.assign({vies:B.v},o)));p.suite=function(p){if(p.e>=9)return false;p.e++;suitAvec(p,lieu(p.e),o,55);dis(p);return true};return p},
    function(p){var v=p.e+(p.s.ok?1:0),nb=v&&C.best(K,v);if(p.s.ok)C.win();if(v)Q.gagne(v,'boss battus à Coup de Bâton');A.ecran(C,p.s.ok?'Les 10 boss sont battus !':X.BOSS[LI[p.e].boss].n+' t\'a battu',Q.stats([[v+' / 10','boss battus'],[Q.duree(p.ms+p.s.t),'temps']])+Q.record(nb,(C.best(K)||0)+' / 10')+A.liens(),'Rejouer',null,p.s.ok||!!nb)})}
  function planSurv(B,w){return X.plan({w:w,d:B.d*.7,k:'arene',g:1+Math.floor(Math.random()*1e6),pieges:true})}
  function survie(C){var B=DIF[A.diff()],K=cle('surv');part(C,function(){var w=Math.floor(Math.random()*10);return met(partie({mk:'surv',c:WO[w].c,titre:'Survie',regle:'Un cadeau à choisir toutes les 3 vagues, un boss toutes les 5',rec:rec(C,'surv',function(r){return 'Vague '+r})}),X.neuf(planSurv(B,w),{survie:1,vies:Math.max(0,B.v-2),dur:B.dur,pvb:B.pvb}))},
    function(p){var v=vagueDe(p.s),nb=C.best(K,v);if(v>=10)C.win();coins(p);if(nb)Q.gagne(2+A.diff()*2,'record à Coup de Bâton');A.ecran(C,'Tu tombes à la vague '+v,Q.stats([[p.s.ko,'voyous battus'],[p.s.best,'coups d\'affilée'],[Q.duree(p.s.t),'temps']])+Q.record(nb,'vague '+(C.best(K)||1))+A.liens(),'Rejouer',null,!!nb)})}
  /* un contre un sur le même clavier : 5 manches, le premier à 3 */
  function sDuel(n){var w=Math.floor(Math.random()*10);return X.neuf(X.plan({w:w,d:.3,k:'arene',g:1+Math.floor(Math.random()*1e6),pieges:true}),{duel:1,n:n,vies:0})}
  function duel(C){part(C,function(){var p=partie({duel:1,duo:1,mk:'duel',N:5,man:1,sc:[0,0],titre:'Manche 1',regle:'Le premier à 3 manches gagne. Ramasse les armes qui tombent !'});function pose(){met(p,sDuel(2));p.c=WO[p.s.w].c}pose();
      p.suite=function(){var g=p.s.gagne;if(g>=0)p.sc[g]++;if(p.sc[0]>2||p.sc[1]>2)return false;if(g>=0)p.man++;p.titre='Manche '+p.man;p.regle='Joueur 1 : '+p.sc[0]+' · Joueur 2 : '+p.sc[1];pose();return true};return p},
    function(p){var g=p.sc[0]>p.sc[1]?1:2;A.ecran(C,'Le joueur '+g+' gagne !',Q.stats([[p.sc[0]+' - '+p.sc[1],'manches']])+A.liens(),'Revanche',null,true)})}
  function rapide(C,k){({aventure:function(){aventure(C,'av')},duo:function(){aventure(C,'duo')},bot:function(){aventure(C,'bot')},boss:function(){boss(C)},surv:function(){survie(C)},duel:function(){duel(C)}})[k]()}

  /* ---------- mini-jeux ---------- */
  var NMI={voit:'La casse',camion:'Le camion à pizzas',roul:'Bâton surprise',tient:'Seul contre tous'},WMI={voit:3,camion:0,roul:5,tient:9},RMI={voit:'50 secondes pour démolir un maximum de voitures',camion:'Protège le camion le plus longtemps possible',roul:'60 secondes, et ton arme change toutes les 6 secondes',tient:'Une seule vie, et ils arrivent sans arrêt'};
  function valMini(k,v){return k==='voit'?v+(v>1?' voitures démolies':' voiture démolie'):k==='camion'?v+(v>1?' bandes repoussées':' bande repoussée'):k==='roul'?v+(v>1?' voyous battus':' voyou battu'):Q.duree(v)}
  function court(k,v){return k==='tient'?Q.duree(v):String(v)}
  function mkMini(k,o){var B=DIF[A?A.diff():0],p=partie(Object.assign({mk:k,titre:NMI[k],regle:RMI[k],c:WO[WMI[k]].c},o)),L=X.plan({w:WMI[k],d:B.d,k:{voit:'casse',camion:'garde',roul:'tient',tient:'tient'}[k],g:5,pieges:k==='tient'});if(k==='voit')L.temps=50;if(k==='roul')L.temps=60;if(k==='tient')L.temps=1e5;if(k==='camion')L.vagues=[];
    met(p,X.neuf(L,{infini:k!=='roul',vies:k==='tient'?0:k==='roul'?9:2,dur:B.dur,pvb:k==='roul'?.7:B.pvb}));
    if(k==='roul')p.avant=function(){var n=Math.floor(p.s.t/6),h=p.s.hs[0];if(n!==p.ra){p.ra=n;var a;do a=1+Math.floor(Math.random()*7);while(a===h.arme);h.arme=a;dit(p.s,X.ARMES[a].n+' !')}h.ar=99};return p}
  function mini(C,k){var K='m-'+k+'-'+A.dif().id;part(C,function(){return mkMini(k,{rec:C.best(K)?court(k,C.best(K)):''})},function(p){var s=p.s,v=k==='voit'?s.nb||0:k==='camion'?Math.max(0,s.vg-1):k==='roul'?s.ko:Math.floor(s.t),nb=v>0&&C.best(K,v);coins(p);if(nb)Q.gagne(2+A.diff()*2,'record à Coup de Bâton');if(v>={voit:5,camion:6,roul:25,tient:90}[k])C.win();
      A.ecran(C,valMini(k,v),Q.stats(k==='voit'?[[s.best,'coups d\'affilée']]:[[s.ko,'voyous battus'],[s.best,'coups d\'affilée']])+Q.record(nb,C.best(K)?valMini(k,C.best(K)):'—')+A.liens(),'Rejouer',null,!!nb)})}

  /* ---------- démonstrations : le robot joue au vrai jeu ---------- */
  function film(q,x){var p,i,d=2;if(q==='niveau')p=mkNiveau(niveau(x),{live:false});else if(q==='mini')p=mkMini(x,{live:false});else{i=film.i=(film.i||0)+1;var w=i===1?Math.floor(Math.min(NB-1,A.etoiles().length)/PM):(i*3+1)%10;p=mkNiveau(niveau(w*PM+[9,11,1][i%3]),{live:false})}
    var s=p.s;p.ph='jeu';p.robot=.82;p.zo=q==='menu'?1.15:1.35;if(s.L.k==='boss'){/* directement au boss */s.vg=s.L.trig.length-1;s.camX=s.L.trig[s.vg]-300;s.hs[0].x=s.camX+280;s.pr=s.pr.filter(function(r){return r.x>s.camX});d=1}if(s.L.temps&&s.L.temps<1e4)s.temps=s.L.temps;
    function soin(){s.hs.forEach(function(h){if(h.pv<45&&!h.ko)h.pv=45})}for(i=0;i<d*30;i++){soin();pas(p,1/30)}
    return {p:p,pas:function(dt){soin();if(!p.fini)pas(p,dt);return p.s.fini&&p.s.ft>1.6||p.h>(q==='menu'?34:44)},peint:function(g){peint(p,g,960,540,1)}}}

  /* ---------- salon : le chef calcule la bagarre pour tout le monde ---------- */
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={coop:['Aventure','10 quartiers et 10 boss, les vies sont partagées',SV+'<circle class="a" cx="16" cy="9" r="5"/><path class="a" d="M8 32V20q0-5 8-5t8 5v12z"/><circle class="b" cx="32" cy="9" r="5"/><path class="b" d="M24 32V20q0-5 8-5t8 5v12z"/><path class="c" d="M42 14 56 1l4 3-14 14zM0 32h64v2H0z"/></svg>'],
    surv:['Survie','Des vagues sans fin, un boss toutes les 5',SV+'<path class="c" d="M0 32h64v2H0z"/><circle class="a" cx="32" cy="10" r="5"/><path class="a" d="M24 32V20q0-5 8-5t8 5v12z"/><path class="b d" d="M2 18h12l-4-5h5l6 7-6 7h-5l4-5H2zM62 18H50l4-5h-5l-6 7 6 7h5l-4-5h12z"/></svg>'],
    duel:['Duel','Chacun pour soi, le dernier debout gagne',SV+'<path class="a" d="M12 2 40 28l-4 4L8 7z"/><path class="b" d="M52 2 24 28l4 4L56 7z"/></svg>']};
  var OPT=[{k:'d',l:'Difficulté',v:DIF.map(function(B,i){return [i,B.n]})},{k:'w',l:'Départ',v:[[0,WO[0].n],[3,WO[3].n],[6,WO[6].n]]},{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]}];
  function hote(C,R){if(R.m==='duel'&&net.players.length<2){PP.toast('Il faut être au moins 2 pour le duel','warn');A.attente(C);return}HO={R:Object.assign({},R),e:R.m==='coop'?R.w*2:0,man:0,pts:{},noms:{},gar:{},vies:DIF[R.d].v+1,score:0,kos:{}};etapeH()}
  /* une nouvelle étape : tous les présents (4 au plus) y sont, même ceux qui viennent d'arriver */
  function etapeH(){var h=HO,R=h.R,l=net.players.slice(0,4),w=R.m==='coop'?Math.floor(h.e/2):Math.floor(Math.random()*10);h.man++;h.ids=l.map(function(q){h.noms[q.id]=q.name;if(h.pts[q.id]==null)h.pts[q.id]=0;return q.id});h.ph='j';h.g=1+Math.floor(Math.random()*1e6);
    net.all({t:'cb-go',n:++seq,m:R.m,d:R.d,e:h.e,w:w,g:h.g,N:R.N,man:h.man,ids:h.ids,noms:l.map(function(q){return q.name}),v:h.vies})}
  function sSalon(m,ga){var B=DIF[m.d]||DIF[0],n=m.ids.length;if(m.m==='coop')return X.neuf(etape(m.e,B),{n:n,vies:m.v,dur:B.dur,pvb:B.pvb,garde:ga,score:HO?HO.score:0});if(m.m==='surv')return X.neuf(X.plan({w:m.w,d:B.d*.7,k:'arene',g:m.g,pieges:true}),{n:n,survie:1,vies:Math.max(1,B.v-1),dur:B.dur,pvb:B.pvb});return X.neuf(X.plan({w:m.w,d:.3,k:'arene',g:m.g,pieges:true}),{duel:1,n:n,vies:0})}
  function alSur(l){var S=window.PP_SAUT_D;return S.allure({skin:l[0],hairCol:l[1],topCol:l[2],botCol:l[3],shoeCol:l[4]}).slice(0,5).concat([l[5]|0,0,CO.R])}
  function manche1(C,m){var w=m.w%10,co=m.m==='coop',ga=null,h=HO;if(net.isHost&&h&&co)ga=m.ids.map(function(i){return h.gar[i]});
    var p=P=partie({salon:m.m,sn:m.n,ids:m.ids,noms:m.noms,invite:!net.isHost,man:m.man,N:m.N,e:m.e,mk:m.m,c:WO[w].c,titre:MOD[m.m][0],ct:m.man===1?3.4:2.8,st:0,pt:0,rt:0,file:net.isHost?[]:null,titreOk:1});p.moi=m.ids.indexOf(net.me.id);
    if(co)ditEtape(p);else if(m.m==='duel'){p.titre='Manche '+m.man;p.regle='Le dernier debout gagne. Ramasse les armes qui tombent !'}else p.regle='Un cadeau à choisir toutes les 3 vagues, un boss toutes les 5';
    met(p,sSalon(m,ga));p.s.hs.forEach(function(q,i){q.n=m.noms[i]});tenues(p);var S=window.PP_SAUT_D;p.tn=m.ids.map(function(i,k){return PP_BATON_P.tenueJ(i===net.me.id?S.moi():AL[i]||[S.J2[0],S.J2[1],PP_BATON_P.CJ[k],S.J2[3],S.J2[4],k,0,CO.R],k)});
    if(p.moi<0)p.moi=null;taille(C);doigts(C);touches(C);A.mancheSalon(C);net.relay({t:'cb-al',al:S.moi()})}
  var AL={};
  function recoit(C,m,from){CC=C;var p=P,h=HO;
    if(m.t==='rel'){var d=m.d;if(!d)return;if(d.t==='cb-al'&&Array.isArray(d.al)){AL[m.from]=alSur(d.al);if(p&&p.salon){var k=p.ids.indexOf(m.from);if(k>=0)p.tn[k]=PP_BATON_P.tenueJ(AL[m.from],k)}}
      if(d.t==='cb-ph'&&m.from==='host'&&p&&p.invite&&d.n===p.sn){if(p.ph==='carte'){p.ph='jeu';p.t=0}X.colle(p.s,d.f);(d.ev||[]).forEach(function(e){if(e[0]==='fx'&&Array.isArray(e[3])){X.mot(p.s,e[1],e[2],e[3][0],e[3][1],e[3][2],e[3][3]);if(!e[3][3])X.etin(p.s,e[1],e[2],e[3][0],'#ffe27a',8)}else if(e[0]==='fxb')p.s.fx.push({x:e[1],y:e[2],z:30,t:0,b:e[3]});else if(e[0]==='secoue')p.s.trem=Math.max(p.s.trem,+e[1]||0);else{oreille(e[0],e[1],e[2],e[3]);annonce(p,e[0],e[1])}})}return}
    if(m.t==='cb-in'){if(!net.isHost||!p||!p.salon||m.n!==p.sn)return;var i=p.ids.indexOf(from),q=p.s.hs[i];if(!q||from==='host')return;q.c.g=m.c&1?1:0;q.c.d=m.c&2?1:0;q.c.h=m.c&4?1:0;q.c.b=m.c&8?1:0;q.c.a=m.c&16?1:0;if(p.ph==='jeu'&&/^[aset]$/.test(m.k))X.geste(p.s,i,m.k,1);return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='cb-go'&&MOD[m.m]&&Array.isArray(m.ids)&&Array.isArray(m.noms)){seq=Math.max(seq,m.n);manche1(C,m);return}
    if(m.t==='cb-rg'&&p&&p.salon&&m.n===p.sn){var g=m.g,mo=g>=0&&p.ids[g]===net.me.id;p.rt=0;p.rg=p.salon==='duel'?{c:g>=0?PP_BATON_P.CJ[g]:CO.K,a:g<0?'Égalité !':mo?'Tu gagnes !':p.noms[g]+' gagne !',b:m.s||''}:{c:m.ok?p.c:CO.K,a:m.ok?'Bravo l\'équipe !':'Toute l\'équipe est K.-O.',b:''};if(p.salon==='duel')PP.sfx.play(mo?'win':'hit');return}
    if(m.t==='cb-end'&&m.r)finSalon(C,m.r)}
  /* le chef : photos aux autres, départs, et la suite quand l'étape est finie */
  function pasSalon(p,dt){if(p.rg)p.rt+=dt;if(p.invite){if(p.moi!=null&&p.ph==='jeu'&&(p.st-=dt)<=0)envoie(p,'');return}var h=HO,s=p.s;if(!net.isHost||!h||p.ph!=='jeu')return;
    p.ids.forEach(function(i,k){var q=s.hs[k];if(net.slot(i)<0&&!q.parti){q.parti=1;q.ko=1;q.out=1;q.pv=0;if(!s.o.duel&&!s.fini&&s.hs.every(function(z){return z.out}))X.fin(s,false,'ko')}});
    if((p.pt-=dt)<=0){/* une connexion lente reçoit moins de photos plutôt que du retard */p.pt=net.charge()>60000?.2:1/15;net.relay({t:'cb-ph',n:p.sn,f:X.photo(s),ev:p.file.splice(0,40)})}
    if(!s.fini||h.ph!=='j'&&h.ph!=='w')return;
    if(h.ph==='j'&&s.ft>.7){h.ph='w';p.ids.forEach(function(i,k){h.kos[i]=(h.kos[i]||0)+s.hs[k].kos-(h.gar[i]&&h.R.m==='coop'?h.gar[i].kos:0)});if(s.o.duel&&s.gagne>=0)h.pts[p.ids[s.gagne]]++;net.all({t:'cb-rg',n:p.sn,ok:s.ok?1:0,g:s.gagne==null?-1:s.gagne,s:s.o.duel?p.ids.map(function(i,k){return p.noms[k]+' '+h.pts[i]}).join('   '):''})}
    if(h.ph==='w'&&s.ft>3.4){var fin=true;if(s.o.duel)fin=h.man>=h.R.N||net.players.length<2;else if(h.R.m==='coop'&&s.ok&&h.e<19){fin=false;h.e++;h.score=s.score;h.vies=Math.min(8,s.vies+(h.e%2===0?1:0));p.ids.forEach(function(i,k){var q=s.hs[k],a=X.garder(q);a.pv=q.out||q.ko?a.max*.5:Math.min(a.max,a.pv+(h.e%2?25:60));h.gar[i]=a})}
      if(!fin){etapeH();return}h.ph='fin';var du=h.R.m==='duel',ids=Object.keys(h.pts);net.all({t:'cb-end',r:{m:h.R.m,ok:s.ok?1:0,q:Math.floor(h.e/2)+1,vg:vagueDe(s),sc:s.score,l:ids.map(function(i){return {id:i,n:h.noms[i],k:du?h.pts[i]:h.kos[i]||0}}).sort(function(a,b){return b.k-a.k})}})}}
  function finSalon(C,r){HO=null;P=null;var l=(r.l||[]).slice(0,8),du=r.m==='duel',ega=du&&l.length>1&&l[0].k===l[1].k,ga=du?!ega&&l[0]&&l[0].id===net.me.id:r.m==='coop'?!!r.ok:r.vg>=10,t=du?ega?'Égalité !':ga?'Tu gagnes la partie !':l[0].n+' gagne la partie !':r.m==='surv'?'Tombés à la vague '+r.vg:r.ok?'Les 10 quartiers sont à vous !':'Perdus au quartier '+r.q;
    if(ga)C.win();if(net.isHost&&du&&PP.soiree){var gp=l.filter(function(q){return q.k>0});if(gp.length)PP.soiree.add(gp.map(function(q){return q.n}),gp.map(function(q){return q.k}))}if(!du){var m0=l.filter(function(q){return q.id===net.me.id})[0];if(m0&&m0.k>=10)Q.gagne(Math.min(15,Math.floor(m0.k/10)),'voyous battus à Coup de Bâton')}
    A.attente(C,t,(r.m==='coop'?'<small>'+Q.fr(r.sc)+' points ensemble</small>':'')+PP.podium(l.map(function(q){return {id:q.id,n:q.n,k:q.k,t:du?q.k+' manche'+(q.k>1?'s':''):q.k+' battu'+(q.k>1?'s':'')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}

  /* ---------- le jeu ---------- */
  function svg(l){return '<svg class="ic-cb" viewBox="0 0 32 28" aria-hidden="true">'+l+'</svg>'}
  var ICO={aventure:svg('<path d="M0 25h32v3H0z"/><circle cx="11" cy="6" r="4"/><path d="M5 25v-8a6 6 0 0 1 12 0v8z"/><g class="k"><path d="M15 15 27 2l3 2.600L18 18z"/></g>'),surv:svg('<circle cx="16" cy="8" r="4"/><path d="M11 27v-8a5 5 0 0 1 10 0v8z"/><g class="g"><path d="M-1 15h4v-4l4 6-4 6v-4h-4z"/></g><g class="d"><path d="M33 15h-4v-4l-4 6 4 6v-4h4z"/></g>'),
    boss:svg('<g class="b"><path d="M9 9 7 1l5 4 4-5 4 5 5-4-2 8z"/><path fill-rule="evenodd" d="M2 28C2 15 8 9 16 9s14 6 14 19zM8 17l7 3a4 4 0 0 1-7-3zm16 0-7 3a4 4 0 0 0 7-3z"/></g>'),duel:svg('<g class="k"><path d="M4 1 26 22l-4 4L1 5z"/></g><g class="l"><path d="M28 1 6 22l4 4L31 5z"/></g>'),duo:Q.ICO.duo,bot:Q.ICO.bot};
  var CAR=[{k:'aventure',n:'L\'aventure',d:'10 quartiers et 10 boss avec les mêmes vies',ico:ICO.aventure},{k:'surv',n:'Survie',d:'Des vagues sans fin et des cadeaux à choisir',ico:ICO.surv},{k:'boss',n:'Tous les boss',d:'Les 10 boss à la suite',ico:ICO.boss}],DUO=!Q.tactile();
  if(DUO)CAR.push({k:'duo',n:'2 joueurs',d:'L\'aventure en équipe, même clavier',ico:ICO.duo},{k:'duel',n:'Duel',d:'L\'un contre l\'autre, même clavier',ico:ICO.duel});CAR.push({k:'bot',n:'Avec un robot',d:'L\'aventure avec un équipier qui te relève',ico:ICO.bot});
  function pts(r){return 'Record : '+Q.fr(r)+' points'}
  A=Q({id:ID,nom:'Coup de Bâton',px:'cb',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:DUO?3:4,cartes:CAR,
    recs:function(C){return {aventure:rec(C,'av',pts),duo:rec(C,'duo',pts),bot:rec(C,'bot',pts),surv:rec(C,'surv',function(r){return 'Record : vague '+r}),boss:rec(C,'boss',function(r){return 'Record : '+r+' / 10'}),duel:''}},
    titre:'Mini-jeux',minis:[{k:'voit',n:NMI.voit,d:'Démolis un maximum de voitures'},{k:'camion',n:NMI.camion,d:'Protège-le le plus longtemps possible'},{k:'roul',n:NMI.roul,d:'Ton arme change toutes les 6 secondes'},{k:'tient',n:NMI.tient,d:'Une seule vie, tiens le plus longtemps'}],
    rec:function(C,k){var r=C.best('m-'+k+'-'+A.dif().id);return r?'Record : '+valMini(k,r):'Pas encore joué'},
    film:film,jouer:jouerNiveau,rapide:rapide,mini:mini,vide:function(){P=null;HO=null},recoit:recoit,
    regle:'<p>Avance dans la rue et bats tous les voyous. Quatre coups de suite envoient valser, et si tu restes appuyé puis que tu lâches, tu donnes un coup fort qui casse les gardes. Saute puis tape pour retomber sur eux. Quand un « ! » s\'allume au-dessus d\'un voyou, il va frapper : esquive au dernier moment et ta jauge monte.</p><p>Jauge pleine, le tourniquet balaie tout autour de toi. Les caisses et les poubelles cachent à manger ou une des 7 armes, les bidons rouges explosent, et un coup de bâton renvoie les bouteilles. Un boss prévient toujours avec une zone rouge au sol ; après trois grosses attaques il est sonné, c\'est le moment de taper.</p><p class="av-k">À deux : quand ton équipier est K.-O., reste près de lui pour le relever. Et si vos deux jauges sont pleines, un tourniquet côte à côte devient un coup à deux qui touche tout l\'écran. À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Coup de Bâton. On joue jusqu\'à 4, en aventure, en survie ou en duel.</p>',
    salon:{titre:'Coup de Bâton entre potes',modes:MOD,opts:OPT,reg:{m:'coop',d:0,w:0,N:3},lance:hote}});
  A.def({
    key:function(C,c,d,e){var p=P;if(!p||e&&(e.ctrlKey||e.metaKey)||e&&d&&e.repeat)return;if(d&&!C.running)return;if(d&&p.ph==='carte'&&(c==='Space'||c==='Enter'))passe();if(p.duo){if(J1[c])geste(0,J1[c],d);if(J2[c])geste(1,J2[c],d);return}if(p.salon&&p.moi==null)return;if(SOLO[c])geste(p.moi||0,SOLO[c],d)},
    mouse:function(C,t){if(t==='down')passe()},
    step:function(C,dt){if(P){taille(C);pas(P,dt);if(P&&P.salon)pasSalon(P,dt)}},
    draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;if(P)peint(P,C.g,C.W,C.H);else{C.g.fillStyle='#1b1815';C.g.fillRect(0,0,C.W,C.H)}}});
  /* changer d'onglet touche enfoncée : plus personne ne marche tout seul */
  window.addEventListener('blur',function(){if(!P||!P.live)return;P.ap={};P.di={};P.s.hs.forEach(function(h,i){if(P.salon&&i!==P.moi||P.bot&&i)return;h.c.g=h.c.d=h.c.h=h.c.b=h.c.a=0})});
  /* pouvoirs d'admin (pouvoirs.js) */
  function enJeu(){return P&&P.live&&P.ph==='jeu'&&!P.s.fini&&CC&&CC.running&&!P.salon}
  if(PP.pouv)PP.pouv.act(ID,{suite:function(){if(!enJeu())return 'Lance d\'abord une partie';if(P.duel)return 'Pas en duel';X.fin(P.s,true,'')},arme:function(){if(!enJeu())return 'Lance d\'abord une partie';P.s.hs.forEach(function(h){h.arme=6;h.ar=99})},vies:function(){if(!enJeu())return 'Lance d\'abord une partie';P.s.vies=Math.min(8,P.s.vies+3)}});
  PP.baton={etat:function(){return P},hote:function(){return HO},niveau:niveau,mkNiveau:mkNiveau,mkMini:mkMini,film:film,peint:peint,pas:pas,NB:NB};
})();
