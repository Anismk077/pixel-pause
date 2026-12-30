/* Pixel Pause — Potions (refait le 30/12/2026), tout à la souris ou au doigt, avec la même interface que Réflexes (classes rx-* de reflex.css).
   Règles, table de fioles, décors et épreuves : potion-jeux.js. Trois façons de jouer une manche :
   - tri : ranger les couleurs tout seul (parcours, rangement sans fin) ;
   - course : chacun sa table avec les mêmes fioles, le plus rapide gagne. On voit la table et la souris des autres, sans pouvoir y toucher
     (robot, 2 joueurs, salon) ;
   - table : une table que joue le robot, pour la démonstration du menu ;
   - ep : une épreuve courte (la dose, le mélange, les bulles…).
   Parcours : 6 mondes de 6 niveaux, le 6e est un duel contre un robot. En salon : « chacun sa table », où chacun mesure son temps
   chez lui (une connexion lente ne fait pas perdre), ou « entraide », où tout le salon fait les niveaux du parcours ensemble (le chef valide les versements). */
(function(){
  'use strict';var setTimeout=PP.apres; /* s'arrête pendant la pause d'un salon */
  var X=PP_POTION,J=X.J,R=X.E,T=X.T,COL=X.COL,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,bo=U.bo,eo=U.eo,$=PP.$,esc=PP.esc,net=PP.net,ID='potion',W=960,H=540;
  var DIF=[{id:'easy',n:'Facile',d:.08,c:'#1f9d5a',t:'4 couleurs à ranger, du temps pour réfléchir',nc:4,bot:3.4},{id:'mid',n:'Moyen',d:.4,c:'#2b6fb8',t:'7 couleurs, et des couches mystères',nc:7,bot:2.6},{id:'hard',n:'Difficile',d:.7,c:'#b8690c',t:'10 couleurs, des fioles gelées et des cadenas',nc:10,bot:2.1},{id:'exp',n:'Expert',d:1,c:'#c42a12',t:'12 couleurs et toutes les difficultés à la fois',nc:12,bot:1.6}];
  var BOT=['Bidule','Turbine','Méga-Bit','Le Patron'],ROB=['Bidule','Zinzin','Turbine','Cobalt','Méga-Bit','Le Patron','Fusible','Boulon','Lunette','Caramel','Mousse','Rouage','Pistache','Mirage','Corail','Moisi','Givre','Magma','Comète','Le Chimiste'];
  var CJ=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'];
  var WO=[{j:['dose','melange'],nc:[3,4,5],o:{},t:'Verse sur la même couleur, ou dans une fiole vide'},{j:['bulles','jumelle'],nc:[5,6,7],o:{hid:.25},t:'Nouveau : des couches mystères, visibles une fois dessus'},{j:['recette','pluie'],nc:[6,7,8],o:{sc:1},t:'Nouveau : un cadenas s\'ouvre quand sa couleur est rangée'},{j:['remue','dose'],nc:[7,8,9],o:{gl:1},t:'Nouveau : la glace fond quand tu finis des potions'},{j:['tri','bulles'],nc:[7,8,9],o:{pe:1},t:'Nouveau : des petites fioles à 2 places'},{j:['recette','remue'],nc:[9,10,12],o:{hid:.3,sc:1,gl:1},t:'Toutes les difficultés à la fois'},
    {j:['pluie','melange','tri'],nc:[7,8,9],o:{},t:'Nouveau : des rangements contre la montre'},{j:['jumelle','bulles','dose'],nc:[7,8,9],o:{un:1},t:'Nouveau : une seule grande fiole vide'},
    {j:['tri','recette','remue'],nc:[8,9,10],o:{hid:.5},t:'Beaucoup plus de couches mystères'},{j:['dose','pluie','jumelle'],nc:[8,9,10],o:{sc:2},t:'Nouveau : deux cadenas à ouvrir'},
    {j:['bulles','melange','remue'],nc:[8,9,10],o:{gl:2},t:'Nouveau : deux fioles gelées'},{j:['recette','tri','pluie'],nc:[9,10,10],o:{pe:1,hid:.3},t:'Petites fioles et couches mystères'},
    {j:['remue','jumelle','melange'],nc:[8,9,10],o:{un:1,sc:1},t:'Peu de place et un cadenas'},{j:['tri','dose','bulles'],nc:[9,10,11],o:{pe:1,gl:1},t:'Petites fioles et de la glace'},
    {j:['pluie','recette','jumelle'],nc:[9,10,11],o:{hid:.5,gl:2},t:'De la glace et des mystères partout'},{j:['melange','remue','tri'],nc:[8,9,10],o:{un:1,hid:.4},t:'Peu de place, et il faut deviner'},
    {j:['bulles','dose','recette'],nc:[10,11,12],o:{gl:3,sc:1},t:'Trois fioles gelées et un cadenas'},{j:['jumelle','pluie','remue'],nc:[10,11,11],o:{pe:1,sc:2},t:'Deux cadenas et des petites fioles'},
    {j:['tri','melange','bulles'],nc:[9,10,11],o:{un:1,gl:1,hid:.4},t:'Peu de place, de la glace et des mystères'},{j:['recette','pluie','dose'],nc:[10,11,12],o:{hid:.4,sc:2,gl:2},t:'Le grand final : tout à la fois'}];
  /* les mondes du parcours : les 6 premiers ont leur décor, les suivants reprennent un décor repeint à leur couleur */
  var MO=X.DEC.map(function(w,i){return {n:w.n,c:w.c,s:['ville','champi','foret','neige','volcan','chateau'][i]}}).concat([['Le désert','#a8590a','desert'],['Le port','#0b7285','mer'],['L\'observatoire','#3b3f9e','nuit'],['La confiserie','#b83274','bonbon'],['La forêt','#2d6a2f','foret'],['Le donjon','#4a4550','chateau'],['Le village','#b3402a','ville'],['L\'oasis','#8a6a00','desert'],['Le lagon','#0a7a66','mer'],['La grotte','#6b3fa0','champi'],['La banquise','#3a74a8','neige'],['Le cratère','#8f1d1d','volcan'],['Les étoiles','#27306e','nuit'],['Le palais','#7a2a8c','chateau']].map(function(m){return {n:m[0],c:m[1],s:m[2]}}));
  var NB=MO.length*6,TD={};
  function decorS(s,g){var w=s.tw;if(!(w>5)){X.decor(g,s.dec);return}if(!TD[w]){var c=document.createElement('canvas'),x;c.width=1440;c.height=810;x=c.getContext('2d');x.scale(1.5,1.5);X.decor(x,w%6);x.globalCompositeOperation='color';x.globalAlpha=.8;x.fillStyle=MO[w].c;x.fillRect(0,0,W,H);TD={};TD[w]=c}g.drawImage(TD[w],0,0,W,H)}
  var SAL=['table'].concat(X.ordre),TBL={n:'La course',c:'#5a3fae',r:'Chacun sa table, mêmes fioles : le premier qui range tout gagne'};
  var S=null,CC=null,diff=Math.max(0,Math.min(3,+PP.store('po-dif')||0)),panneau='menu',HO=null,REG={m:'duel',N:5,d:1,off:{},niv:-1,p:'niv',k:diff,de:''},OU={},demo=null,derniere=null;
  function sfx(n){PP.sfx.play(n)}
  function fr(v){return (+v).toLocaleString('fr-FR')}
  function sec(ms){return (ms/1000).toFixed(1).replace('.',',')+' s'}
  function tactile(){return document.body.classList.contains('pp-touch')||matchMedia('(pointer:coarse)').matches}
  function nomE(k){return k==='table'?TBL.n:J[k].n}
  function coulE(k){return k==='table'?TBL.c:J[k].c}
  function couleur(id){return CJ[Math.max(0,net.slot(id))%CJ.length]}

  /* petits sons d'eau et de verre */
  var ac=null;
  function son(f0,f1,d,v,ty,de){if(PP.sfx.muted||PP.settings.vol<=0)return;try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var t=ac.currentTime+(de||0),o=ac.createOscillator(),g=ac.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*PP.settings.vol/80,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
  function eau(k){for(var i=0;i<k+2;i++){var f=300+i*70+Math.random()*90;son(f,f*1.7,.09,.11,'sine',i*.055)}}
  function verre(){son(1500+Math.random()*200,1400,.14,.07);son(2700,2600,.08,.03)}
  function carillon(){[660,880,1320].forEach(function(f,i){son(f,f,.3,.1,'triangle',i*.07)})}

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/6),i=n%6,M=WO[w],L={w:w,i:i,d:.05+w*.15+i*.02,dec:w%6,c:MO[w].c,g:900+n*31};
    if(w>5){L.tw=w;L.d=Math.min(1.2,.72+(w-6)*.035+i*.02)}
    if(i%2===0){L.t='tri';L.n=i===4?'Le grand rangement':i===2?'Encore des couleurs':'Le rangement';L.nc=M.nc[i>>1];L.o={nc:L.nc};for(var k in M.o)L.o[k]=M.o[k];if(w>5&&i===2){L.n='Contre la montre';L.tl=Math.round(((20+L.nc*8)*(1.15-(w-6)*.015)+(M.o.pe?20:0)+(M.o.hid?15:0)+(M.o.un?10:0)+(M.o.sc?5:0))/5)*5}L.but=L.tl?L.nc+' couleurs à ranger en '+L.tl+' secondes':w>5?butR(L.o):L.nc+' couleurs à ranger';L.e3='peu de coups et sans fiole ajoutée'}
    else if(i<5){L.t='ep';L.ks=w>5&&i===3?M.j.slice():[M.j[i>>1]];L.k=L.ks[0];L.n=L.ks[1]?'Épreuves mélangées':J[L.k].n;L.N=5;L.but='5 manches, 3 vies';L.e3='aucune manche ratée'}
    else{L.t='duel';L.boss=1;L.n='Duel : '+ROB[w];L.nc=w<6?[4,5,5,6,7,8][w]:7+(w%3);L.o={nc:L.nc};L.bot=w<6?[4,3.4,2.9,2.5,2.1,1.7][w]:Math.round((1.75-(w-6)*.035)*100)/100;L.but='Premier à 2 manches';L.e3='gagne sans perdre une manche'}
    return L}
  function etoiles(){var s=PP.text('po-p');return /^[1-3]*$/.test(s)?s.slice(0,NB):''}
  function total(){var t=0;etoiles().split('').forEach(function(x){t+=+x});return t}
  /* étoiles gagnées sur un niveau, seul ou en entraide : renvoie vrai si c'est un niveau de plus */
  function noteNiv(C,n,st){var p=etoiles(),L=niveau(n),neuf=st&&n===p.length;if(st&&(neuf||n<p.length&&st>+p.charAt(n))){PP.text('po-p',neuf?p+st:p.slice(0,n)+st+p.slice(n+1));C.best('et',total())}
    if(neuf)gagne(3+Math.min(L.w,8)*2+(L.boss?10:0),'niveau réussi à Potions');if(st&&(L.boss||n===4))C.win();return neuf}
  function limite(par){return par+Math.max(2,Math.round(par*.14))}

  /* ---------- une partie ---------- */
  function partie(o){var s={live:o.live!==false,ph:'carte',ct:3,dep:1,t:0,n:0,N:1,vies:3,log:[],pts:[0,0],parts:[],mots:[],coups:0,q:PP_REFLEX.rng((Math.random()*1e9)|0),last:performance.now(),iris:[480,300],dec:0,x:480,y:300,sac:[],vu:{}};for(var k in o)s[k]=o[k];return s}
  function oreille(s){return function(q,a,b){if(!s.live)return;if(q==='glou')eau(a.k);if(q==='prend'){verre()}if(q==='non')son(190,120,.12,.12,'triangle');if(q==='potion')carillon();if(q==='ouvre')sfx('pickup');
      if(q==='verrou'){son(150,90,.14,.14,'triangle');var E=s.P.E;s.mots=[{s:b==='g'?'Encore '+(E.gl[a]-R.nbF(E))+' à finir':'Finis d\'abord cette couleur',x:Math.max(150,Math.min(810,s.P.pos[a].x)),y:s.P.pos[a].y-22,t:1.6,c:'#fff',f:1}]}}}
  function mettre(s,E,z){s.P=T.table(E,{z:z,part:s.mot==='table',ou:oreille(s)});return s.P}
  function pige(s){var l=s.g;if(!s.sac.length)s.sac=U.mel(s.q,l);var i=l.length>1&&s.sac[0]===s.der?1:0;if(i>=s.sac.length){s.sac=s.sac.concat(U.mel(s.q,l));i=s.sac[1]===s.der?2:1}return s.sac.splice(i,1)[0]}
  /* nouvelle manche d'épreuve */
  function manche(s,M){s.vieux=s.ph==='bilan'?image(s):null;s.n=M?M.n:s.n+1;var k=M?M.k:pige(s),d=M?M.d:s.mix?Math.min(1.2,s.d+(s.n-1)*.03):s.d,neuf=!s.vu[k];s.k=s.der=k;s.vu[k]=1;s.J=J[k];s.dec=s.J.dec;s.c=s.J.c;s.titre=s.J.n;s.regle=s.J.r(d);s.o=X.manche(k,M?M.s:Math.floor(s.q()*1e9),d);s.dep=M?!!M.dep:s.n===1;s.ct=M?M.ct:s.dep?3:!s.live?1.3:neuf?2.6:1.3;s.court=!neuf&&!s.dep;ph(s,'carte');s.res=null;s.fait=null;s.croix=null;s.R=null;if(s.live&&CC)CC.cv.style.cursor=curseur(maCouleur())}
  function image(s){return {k:s.k,o:s.o,J:s.J,P:s.P,mot:s.mot,dec:s.dec,t:(s.fige||0)+(s.mot==='ep'&&s.ph==='bilan'?s.t:0),O:s.O,salon:s.salon}}
  function ph(s,p){s.ph=p;s.t=0}
  function note(ms,par){var q=ms/par;return q<.75?['FOUDROYANT','#3fe09a']:q<1?['ÉCLAIR','#7fd4ff']:q<1.35?['RAPIDE',CO.Y]:q<1.9?['BIEN',CO.P]:['UN PEU LENT','#ff9a5a']}
  function eclats(s,x,y,c,n){if(window.PP_LEGER)n=n>>1;for(var i=0;i<n;i++){var a=Math.random()*6.283,v=140+Math.random()*420;s.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:1,c:c,s:3+Math.random()*6,k:Math.random()*6})}}
  function bruit(s,n){if(s.live)sfx(n)}
  function secoue(s,k){if(s.live&&CC)CC.shake(k)}
  function dit(s,m,x,y,c){s.mots.push({s:m,x:x,y:y,t:1.3,c:c})}

  /* résultat d'une épreuve */
  function rendu(s,r,x,y){if(!r||s.ph!=='jeu'||s.fait)return;if(x!=null){s.x=x;s.y=y}
    if(r===2){bruit(s,'eat');return}if(r===-2){bruit(s,'hurt');s.croix=[s.x,s.y,s.t];return}
    var ok=r===1,ms=Math.max(1,Math.round(s.t*1000));
    if(s.salon){s.fait={ok:ok,ms:ms,t:s.t};if(ok){bruit(s,'pickup');eclats(s,s.x,s.y,couleur(net.me.id),30)}else{bruit(s,'hurt');secoue(s,8)}net.send({t:'po-h',n:s.sn,ms:ok?ms:-1});return}
    finManche(s,ok,ms,s.t>=s.o.lim?'TROP TARD !':s.k==='dose'?'TROP PLEIN !':'RATÉ !')}
  function finManche(s,ok,ms,why){s.log.push({ok:ok,ms:ok?ms:-1,par:s.o.par,k:s.k});s.res={ok:ok,ms:ms,why:why,g:ok?note(ms,s.o.par):null};s.fige=s.t;ph(s,'bilan');s.dur=ok?1.25:1.7;if(ok){eclats(s,s.x,s.y,s.res.g[1],34);bruit(s,'pickup')}else{if(!s.essai)s.vies--;bruit(s,'lose');secoue(s,10)}}

  /* versements sur une table */
  function verser(s,v,qui){if(!v)return;var P=s.P;if(s.mot==='tri'){s.undo.push(JSON.stringify({E:P.E,m:s.coups}));if(s.undo.length>200)s.undo.shift()}
    var f=T.joue(P,v[0],v[1],qui);if(f==null){if(s.mot==='tri')s.undo.pop();return}
    if(s.mot==='tri'){s.coups++;s.sale=1;if(R.gagne(P.E)){s.gagne=1;ph(s,'finit');return}s.bloque=!R.coup(P.E);if(s.bloque)bruit(s,'hurt');return}
    if(f>=0){s.pts[qui]++;s.dern=0}
    var reste=P.E.nc-P.E.f;if(!reste||s.pts[0]>P.E.nc/2||s.pts[1]>P.E.nc/2){s.gagne=1;ph(s,'finit');return}
    if(!R.coup(P.E))secours(s)}
  function secours(s){var E=s.P.E;if(E.t.length>15)return;plusFiole(E);s.P.ch=null;T.place(s.P);bruit(s,'pickup');var p=s.P.pos[E.t.length-1];T.eclat(s.P,p.x,p.y+60,'#ffffff',30);dit(s,'Une fiole en plus !',480,92,'#fff')}
  function plusFiole(E){E.t.push([]);E.cap.push(4);E.hid.push(0);E.gl.push(0);E.sc.push(-1)}
  /* boutons du rangement */
  var BTN=[['annule',window.PP_LANG==='en'?'Undo':'Annuler','Z'],['refait','Recommencer','R'],['plus','Une fiole','T'],['aide','Indice','H']];
  function bts(s){return s.mot==='tri'?[0,1,2,3]:s.mot==='course'&&s.bt?[0,1]:[]}
  function btx(s,k,n){return (s.mot==='tri'?480:(s.P.z[0]+s.P.z[1])/2)+(k-(n-1)/2)*186}
  function bouton(s,x,y){var l=bts(s);if(y<482||y>530)return -1;for(var k=0;k<l.length;k++)if(Math.abs(x-btx(s,k,l.length))<87)return l[k];return -1}
  function eteint(s,i){return i<2?!s.undo.length:i===2?s.plus:false}
  function action(s,i){if(s.ph!=='jeu'||s.fait||bts(s).indexOf(i)<0||eteint(s,i)){if(s.ph==='jeu')bruit(s,'tick');return}var P=s.P,E;s.sale=1;bruit(s,'ui');if(s.aide&&i<3){net.send({t:'po-b',n:s.sn,i:i});return}
    if(i===0){var u=JSON.parse(s.undo.pop());remet(s,u.E,u.m);montre(s)}
    if(i===1){E=JSON.parse(s.depart);if(s.plus)plusFiole(E);s.undo=[];remet(s,E,0);montre(s)}
    if(i===2){s.plus=1;s.undo=s.undo.map(function(u){u=JSON.parse(u);plusFiole(u.E);return JSON.stringify(u)});plusFiole(P.E);P.ch=null;T.place(P);s.bloque=0;P.sel={};var p=P.pos[P.E.t.length-1];T.eclat(P,p.x,p.y+60,'#fff',30)}
    if(i===3){var c=T.conseil(P);if(c){P.sel={};P.ind={a:c[0],b:c[1],t:3.2};s.mots=[]}else{P.sel={};s.mots=[];dit(s,s.undo.length?'Plus possible de finir d\'ici : annule quelques coups':'Ajoute une fiole vide',480,100,'#fff')}}}
  function remet(s,E,m){var P=s.P,n=P.E.t.length;P.an=[];P.sel={};P.ind=null;P.ch=null;P.E=E;P.v++;P.ver=E.t.map(function(t,i){return R.verrou(E,i)});P.bou=E.t.map(function(t,i){return R.fini(E,i)?1:0});if(E.t.length!==n)T.place(P);s.coups=m;s.bloque=E.t.length&&!R.gagne(E)&&!R.coup(E)?1:0}
  /* en salon, les autres voient ma table se remettre */
  function montre(s){if(s.salon&&s.mot==='course')net.relay({t:'po-c',n:s.sn,e:s.P.E})}

  /* le robot : sa souris prend une fiole, puis verse. Sur sa propre table en duel, sur la seule table dans la démonstration.
     En entraide, c'est le chef qui le fait jouer ; chez les autres, sa souris suit ce que le chef annonce. */
  function robot(s,dt){var b=s.bot,P=s.O?s.O[1]:s.P,E=P.E;if(!b||s.ph!=='jeu')return;b.at-=dt;var i=b.ch?b.ch[b.pas]:-1,p=i>=0?P.pos[i]:null,mx=(P.z[0]+P.z[1])/2,tx=p?p.x+b.dx:mx+Math.sin(s.t*1.3)*100,ty=p?p.y+p.h*.5+b.dy:300+Math.cos(s.t*1.7)*60,k=1-Math.exp(-dt*(b.f<1.9?12:8));b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k;b.clic=Math.max(0,(b.clic||0)-dt*3);if(s.salon&&!net.isHost||b.at>0)return;
    function dit_(m){if(s.salon){m.t='po-bo';m.n=s.sn;net.broadcast(m)}}
    if(!b.ch){b.ch=s.O?T.conseil(P,1):choix(P);b.pas=0;b.dx=(s.q()-.5)*24;b.dy=(s.q()-.5)*50;b.at=b.f*(.5+s.q()*.3);if(!b.ch){b.at=.8;if(!s.O)secours(s)}else dit_({ch:b.ch,pas:0});return}
    b.clic=1;if(b.pas===0){if(R.peut(E,b.ch[0],b.ch[1])){P.sel[s.O?0:1]=b.ch[0];b.pas=1;b.at=b.f*.38;dit_({ch:b.ch,pas:1})}else{b.ch=null;b.at=b.f*.25}return}
    P.sel[s.O?0:1]=-1;var c=b.ch;b.ch=null;b.at=b.f*(.1+s.q()*.2);if(!R.peut(E,c[0],c[1]))return;if(!s.O)verser(s,c,1);else if(s.salon){T.joue(P,c[0],c[1],0);dit_({v:c,e:P.E});if(R.gagne(P.E))aideMarque(1)}else s.duo.joue(1,c)}
  function choix(P){var E=P.E,a,b,k;for(a=0;a<E.t.length;a++)for(b=0;b<E.t.length;b++){k=R.utile(E,a,b);if(k&&E.t[b].length+k===4&&R.uni(E.t[b]))return [a,b]}return T.conseil(P,1)||R.coup(E)}
  /* pilote : joue une épreuve à la souris tout seul (démonstration, images du menu) */
  /* la démonstration joue comme quelqu'un : pour la bonne fiole, elle en regarde quelques-unes avant de trouver */
  function cherche(s){var o=s.o,i,p;if(s.vuO!==o){s.vuO=o;var l=[],ok=0;o.l.forEach(function(f,i){if(f.ok)ok=i;else l.push(i)});s.vuL=U.mel(Math.random,l).slice(0,3).concat([ok])}i=Math.max(0,Math.min(3,Math.floor((s.t-.35)/.75)));p=s.J.xy(o,s.vuL[i]);return {x:p.x,y:p.y,r:p.h*.44,a:i===3&&s.t>3.3}}
  function pilote(s,dt){if(s.ph!=='jeu'||s.fait)return;var o=s.o,j=s.J,b=s.k==='jumelle'?cherche(s):j.but(o,s.t),k=1-Math.exp(-dt*(b.libre?30:s.k==='pluie'?13:s.k==='jumelle'?6:s.k==='bulles'?8:7));s.cx=(s.cx==null?480:s.cx)+(b.x-(s.cx==null?480:s.cx))*k;s.cy=(s.cy==null?320:s.cy)+(b.y-(s.cy==null?320:s.cy))*k;s.wait=(s.wait||0)-dt;s.ap=Math.max(0,(s.ap||0)-dt*4);
    if(j.mv)rendu(s,j.mv(o,s.t,s.cx,s.cy),s.cx,s.cy);if(s.ph!=='jeu')return;var pres=Math.hypot(s.cx-b.x,s.cy-b.y)<(b.r||40)*.55;
    if(s.k==='dose'){if(b.a&&!o.p&&s.wait<=0){j.dn(o,s.t,480,330)}if(!b.a&&o.p){s.wait=.5;rendu(s,j.up(o,s.t),480,330)}s.ap=o.p?1:0;return}
    if(b.a&&pres&&s.wait<=0&&j.dn&&s.k!=='remue'&&s.k!=='pluie'){s.wait={tri:.55,bulles:.5,melange:.85,recette:.6}[s.k]||.5;s.ap=1;rendu(s,j.dn(o,s.t,b.x,b.y),b.x,b.y)}}

  function tard(s){s.tard=1;s.P.sel={};bruit(s,'lose');ph(s,'finit')}
  function pas(s,dt){s.t+=dt;var i;for(i=s.parts.length-1;i>=0;i--){var p=s.parts[i];p.t-=dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=700*dt;if(p.t<=0)s.parts.splice(i,1)}
    for(i=s.mots.length-1;i>=0;i--){s.mots[i].t-=dt;if(!s.mots[i].f)s.mots[i].y-=dt*14;if(s.mots[i].t<=0)s.mots.splice(i,1)}
    if(s.ph!=='carte'){if(s.O)s.O.forEach(function(P){T.pas(P,dt)});else if(s.P)T.pas(s.P,dt)}if(s.pv)for(i in s.pv)s.pv[i]+=((s.pts[i]||0)-s.pv[i])*Math.min(1,dt*8);
    if(s.mot==='ep'&&s.o&&s.J.vis&&(s.ph==='jeu'||s.ph==='bilan'))s.J.vis(s.o,dt); /* les animations finissent même quand la manche est jouée */
    if(s.ph==='carte'){if(s.dep){var r=3-Math.floor(s.t);if(r!==s.cd&&r>0){s.cd=r;bruit(s,'count')}}if(s.t>=s.ct){s.cd=0;ph(s,'jeu');if(s.dep)bruit(s,'go')}return}
    if(s.ph==='jeu'){
      if(s.o&&s.mot==='ep'){if(s.J.pas&&!s.fait){var q=s.J.pas(s.o,dt,s.t);if(q)rendu(s,q,s.k==='pluie'?s.o.x:s.x,s.k==='pluie'?428:s.y)}if(s.ph==='jeu'&&!s.fait&&s.t>=s.o.lim)rendu(s,-1)}
      if(s.tl&&s.t>=s.tl&&!s.gagne&&!s.salon)tard(s);
      if(s.bot)robot(s,dt);return}
    if(s.ph==='finit'&&s.t>=1.5){ph(s,'fini');if(s.fin)s.fin(s);return}
    if(s.ph==='bilan'&&!s.salon&&s.t>=s.dur){if(s.mancheFin&&s.mancheFin(s))return;if(s.vies<=0||s.n>=s.N){ph(s,'fini');if(s.fin)s.fin(s)}else manche(s)}}

  /* ---------- dessin ---------- */
  function coeur(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.8,-s*1.3,0,-s*.45);g.bezierCurveTo(s*.8,-s*1.3,s*1.7,-s*.1,0,s*.95);g.fill();g.restore()}
  function fleche(g,x,y,c,n){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.lineTo(20,12);g.lineTo(11,14);g.lineTo(6.5,22);g.closePath();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=2.4;g.lineJoin='round';g.stroke();g.fill();if(n){g.font='600 14px "Inter Tight", system-ui, sans-serif';var w=g.measureText(n).width+16;box(g,17,20,w,23,8,c);lab(g,n,17+w/2,32,14,'#fff')}g.restore()}
  function joueurs(s){return (net.players||[]).map(function(p){return {id:p.id,n:p.name}})}
  function case_(s,id){var l=joueurs(s),w=Math.min(176,(W-150)/Math.max(1,l.length));for(var i=0;i<l.length;i++)if(l[i].id===id)return [12+i*w+w/2,28];return [480,28]}
  function maCouleur(){return S&&S.salon?couleur(net.me.id):CO.R}
  function P_COL(s,k){return s.O[k].col}
  function haut(s,g){if(!s.live)return;g.fillStyle=CO.K;g.fillRect(0,0,W,56);var i,x;
    if(s.salon&&!s.aide){var l=joueurs(s),w=Math.min(176,(W-150)/Math.max(1,l.length));l.forEach(function(p,i){var c=couleur(p.id),x=12+i*w,me=p.id===net.me.id,mort=s.rat&&s.rat[p.id]<0,ok=s.rat&&s.rat[p.id]>0;g.globalAlpha=mort?.4:1;box(g,x,9,w-8,38,9,me?c:'#2a2622');box(g,x,9,7,38,3.5,ok?CO.Y:c);lab(g,p.n,x+17,29,15,'#fff','left',w-64);big(g,Math.round(s.pv&&s.pv[p.id]||0),x+w-25,28,25,me?'#fff':CO.Y);g.globalAlpha=1});lab(g,'Manche '+s.sn+' / '+s.sN,W-14,29,17,CO.P,'right');return}
    if(s.mot==='course'){var no=s.salon?['Vous',s.bot.n]:s.bot?['Toi',s.bot.n]:['J1','J2'];[0,1].forEach(function(k){var d=k?-1:1,q=k?W-16:16;lab(g,no[k],q,29,19,CO.P,k?'right':'left',120);for(i=0;i<s.but;i++){x=q+d*((s.bot?122:58)+i*28);circ(g,x,28,9.5,i<s.pts[k]?P_COL(s,k):'#3a342c');if(i<s.pts[k])ring(g,x,28,9.5,'#fff',2)}});big(g,s.pts[0]+' – '+s.pts[1],480,28,34,CO.P);return}
    lab(g,s.niv!=null?'Niveau '+(s.niv+1):s.lv?'Niveau '+s.lv:s.titre,16,29,18,CO.P,'left',210);
    if(s.mot==='tri'){var E=s.P.E,n=E.nc,f=[];E.t.forEach(function(t,i){if(R.fini(E,i))f.push(t[0])});var e=Math.min(28,360/n);for(i=0;i<n;i++){x=480+(i-(n-1)/2)*e;circ(g,x,28,i<f.length?10:7,i<f.length?COL[f[i]]:'#3a342c');if(i<f.length)ring(g,x,28,10,'#fff',2)}
      var li=s.lim3,r=s.coups<=li&&!s.plus;lab(g,s.coups+' / '+li+' coups',W-46,29,18,r?CO.P:'#a79c88','right');X.etoile(g,W-26,28,11,r?CO.Y:'#4a443c');return}
    n=s.N;e=Math.min(30,360/n);for(i=0;i<n;i++){x=480+(i-(n-1)/2)*e;var v=s.log[i];if(!v)circ(g,x,28,i===s.log.length?7:5,i===s.log.length?CO.P:'#4a443c');else if(!v.ok){g.strokeStyle='#ff6a4a';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x-6,22);g.lineTo(x+6,34);g.moveTo(x+6,22);g.lineTo(x-6,34);g.stroke()}else circ(g,x,28,9,note(v.ms,v.par)[1])}
    if(!s.essai)for(i=0;i<3;i++)coeur(g,W-26-i*32,28,10,i<s.vies?CO.R:'#3a342c')}
  function scene(s,g,t){if(s.O){tables(s,g);return}
    if(s.mot==='ep'){s.J.draw(g,s.o,t);return}
    decorS(s,g);T.dessine(s.P,g,{coul:function(q){return s.salon?couleur(+q===0?net.me.id:q):+q?'#5b6270':CO.R},vers:function(q){return [q?W-160:160,28]}})}

  /* ---------- la course : plusieurs tables à l'écran ----------
     Toutes les tables ont le même plan que la mienne ; celles des autres sont dessinées dans leur case (tr : échelle et décalage),
     donc la position de leur souris sur leur écran tombe au même endroit de leur table. */
  function cases(n,bt){var b=bt?464:502,z,l=[{k:1,x:0,y:0}],m=n-1,r=null;if(n<=2){l.push({k:1,x:482,y:0});return {z:[10,468,98,b],l:l}}
    z=[10,580,98,b];for(var c=1;c<=2;c++){var li=Math.ceil(m/c),lc=348/c,hc=462/li,k=Math.min((lc-12)/570,(hc-34)/(b-88));if(!r||k>r.k)r={c:c,lc:lc,hc:hc,k:k}}
    for(var i=0;i<m;i++){var x=600+(i%r.c)*r.lc,y=70+Math.floor(i/r.c)*r.hc;l.push({k:r.k,x:x+(r.lc-570*r.k)/2-10*r.k,y:y+26+(r.hc-34-(b-88)*r.k)/2-88*r.k,c:[x+3,y+3,r.lc-6,r.hc-6]})}return {z:z,l:l}}
  function mkO(E,qui,bt,ou){var c=cases(qui.length,bt),d=JSON.stringify(E);return qui.map(function(q,k){var P=T.table(JSON.parse(d),{z:c.z,ou:k&&!q.ou?null:ou});P.tr=c.l[k];P.id=q.id;P.nom=q.n;P.col=q.c;P.deb=d;return P})}
  function tables(s,g){decorS(s,g);var n=s.O.length;if(n<=2){g.fillStyle='rgba(20,18,16,.5)';g.fillRect(479,63,3,H)}
    s.O.forEach(function(P,k){var t=P.tr,z=P.z,x0=t.x+z[0]*t.k,x1=t.x+z[1]*t.k,nb=P.E.t.filter(function(q,i){return R.fini(P.E,i)}).length,et=(P.nom?P.nom+' · ':'')+nb+' / '+P.E.nc;
      if(t.c){box(g,t.c[0],t.c[1],t.c[2],t.c[3],10,'rgba(20,18,16,.42)');lab(g,et,t.c[0]+t.c[2]/2,t.c[1]+14,14,'#fff','center',t.c[2]-14)}
      g.save();g.translate(t.x,t.y);g.scale(t.k,t.k);T.dessine(P,g,{ck:P.col,coul:function(q){return s.aide&&!k?couleur(+q===0?net.me.id:q):P.col}});g.restore();
      if(!t.c){g.font='600 15px "Inter Tight", system-ui, sans-serif';var w=Math.min(210,g.measureText(et).width+26);box(g,(x0+x1)/2-w/2,70,w,25,8,P.col);lab(g,et,(x0+x1)/2,83,15,'#fff','center',w-14)}});
    if(!s.salon||s.aide)return;
    s.O.forEach(function(P,k){if(!k||!PP.curseurs||!PP.curseurs.ou)return;var c=PP.curseurs.ou(P.id);if(!c)return;var t=P.tr,x=Math.max(P.z[0],Math.min(P.z[1]-8,c.x*W)),y=Math.max(76,Math.min(P.z[3]+30,c.y*H));x=t.x+x*t.k;y=t.y+y*t.k;if(c.clic>0)ring(g,x,y,(6+(1-c.clic)*26)*(t.c?.6:1),P.col,3);U.at(g,x,y,t.c?.8:1,function(){fleche(g,0,0,P.col,t.c?'':P.nom)})})}
  function peint(s,g){g.globalAlpha=1;if(!s||!s.o&&!s.P&&!s.O){X.decor(g,0);return}
    var t=s.ph==='jeu'?s.t:(s.fige||0)+(s.mot==='ep'&&s.ph==='bilan'?s.t:0),a=s.ph==='carte'?cl(s.t/.38):1;
    if(s.ph==='carte'){if(a<1){g.save();if(s.vieux)scene(s.vieux,g,s.vieux.t);else{g.fillStyle=CO.K;g.fillRect(0,0,W,H)}g.restore()}carte(s,g,a)}
    else{g.save();scene(s,g,t);g.restore();dessus(s,g,t);if(s.ph==='jeu'&&s.t<.34){g.save();g.translate(0,-H*eo(s.t/.34));carte(s,g,1);g.restore()}}
    haut(s,g)}
  /* carte d'annonce, comme dans Réflexes : un rond de couleur part du dernier clic */
  function carte(s,g,k){var i,p=s.ph==='carte'?s.t:s.ct,a=bo((p-.12)/.3),long=s.dep;g.save();if(k<1){g.beginPath();g.arc(s.iris[0],s.iris[1],eo(k)*1150,0,6.29);g.clip()}g.fillStyle=s.c;g.fillRect(0,0,W,H);
    /* bulles qui montent dans la carte */for(i=0;i<16;i++){var f=(p*(.16+i%4*.05)+i*.37)%1;circ(g,(i*173+60)%W+Math.sin(p*2+i)*14,H+40-f*(H+90),12+i%5*9,'rgba(255,255,255,.09)')}
    if(!s.live){U.at(g,480,285,.7+.3*a,function(){big(g,s.titre.toUpperCase(),0,0,120,'#fff',860)});g.restore();return}
    if(s.court){U.at(g,480,300,.7+.3*a,function(){big(g,s.titre.toUpperCase(),0,0,96,'#fff',860)});g.restore();return}
    g.globalAlpha=cl(p/.25);big(g,s.titre.toUpperCase(),480,(long?150:250)+(1-a)*50,long?84:122,'#fff',860);g.globalAlpha=cl((p-.18)/.25);lab(g,s.regle,480,(long?226:352)+(1-a)*20,long?31:34,'#fff','center',890);
    if(!long){g.globalAlpha=cl((p-.3)/.25);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(330,470,300,8);g.fillStyle='#fff';g.fillRect(330,470,300*cl(1-p/s.ct),8);if(!s.salon)lab(g,'Clique pour passer',480,505,19,'rgba(255,255,255,.85)')}
    if(long){var n=3-Math.floor(Math.min(2.99,p)),h=p%1,z=1+.55*(1-eo(h/.28));g.globalAlpha=1;circ(g,480,385,98,'rgba(0,0,0,.2)');g.beginPath();g.arc(480,385,98,-Math.PI/2,-Math.PI/2+6.283*(1-Math.min(1,p/3)));g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.stroke();g.globalAlpha=cl(h/.1);U.at(g,480,385,z,function(){big(g,n,0,0,128,'#fff')})}
    g.globalAlpha=1;g.restore()}
  function saute(s){if(s.ph!=='carte'||s.salon||s.dep||s.court)return;if(s.t>.6)s.ct=Math.min(s.ct,s.t)}
  function icone(g,i,x,y,c){g.save();g.translate(x,y);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=2.8;g.lineCap='round';g.lineJoin='round';g.beginPath();
    if(i===0){g.moveTo(-7,-3);g.lineTo(3,-3);g.arc(3,2,5,-Math.PI/2,Math.PI/2);g.lineTo(-2,7);g.stroke();g.beginPath();g.moveTo(-2,-9);g.lineTo(-9,-3);g.lineTo(-2,3);g.fill()}
    if(i===1){g.arc(0,0,7.5,-.6,4.4);g.stroke();g.beginPath();g.moveTo(3,-11);g.lineTo(10,-4);g.lineTo(1,-2);g.fill()}
    if(i===2){g.moveTo(-8,0);g.lineTo(8,0);g.moveTo(0,-8);g.lineTo(0,8);g.stroke()}
    if(i===3){g.arc(0,-2,6.5,2.4,.75);g.stroke();g.beginPath();g.moveTo(-3,8);g.lineTo(3,8);g.stroke()}g.restore()}
  function dessus(s,g,t){var i,q;
    var lb=bts(s);if(lb.length&&(s.ph==='jeu'||s.ph==='finit')&&!s.fait){var gl=s.ph==='finit'?eo(s.t/.3)*80:0;lb.forEach(function(i,k){var b=BTN[i],x=btx(s,k,lb.length),of=eteint(s,i),hv=s.hb===i&&!of,al=s.bloque&&!of&&(i===0||i===2),c=al?CO.R:hv?'#3a342c':'#141210',y=506+gl;g.globalAlpha=of?.45:1;box(g,x-87,y-23,174,46,12,'rgba(0,0,0,.25)');box(g,x-87,y-(hv?28:26)+(al?Math.sin(s.t*8)*2:0),174,46,12,c);U.rr(g,x-86,y-(hv?27:25)+(al?Math.sin(s.t*8)*2:0),172,44,11);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;g.stroke();var yy=y-(hv?5:3)+(al?Math.sin(s.t*8)*2:0);icone(g,i,x-60,yy,'#fff');lab(g,b[1],x+12,yy+1,16.5,'#fff','center',116);g.globalAlpha=1})
      if(s.bloque&&s.ph==='jeu')bulle(g,s.mot==='course'?'Bloqué : annule ou recommence':s.plus?'Plus aucun coup possible : annule, ou recommence':'Plus aucun coup possible : annule, ou ajoute une fiole',s.mot==='course'?(s.P.z[0]+s.P.z[1])/2:480,s.mot==='course'?116:86,1)}
    if(s.mot==='ep'&&s.ph==='jeu'&&s.live){var u=cl(1-t/s.o.lim);g.fillStyle='rgba(20,18,16,.25)';g.fillRect(0,56,W,7);g.fillStyle=u<.3?CO.R:CO.Y;g.fillRect(0,56,W*u,7)}
    if(s.tl&&s.ph==='jeu'){u=cl(1-t/s.tl);g.fillStyle='rgba(20,18,16,.25)';g.fillRect(0,56,W,7);g.fillStyle=u<.25?CO.R:CO.Y;g.fillRect(0,56,W*u,7);var rs=Math.max(0,Math.ceil(s.tl-t));if(s.live){box(g,W-86,72,72,34,8,u<.25?CO.R:'rgba(20,18,16,.8)');lab(g,rs+' s',W-50,90,19,'#fff')}}
    if(s.salon&&s.mot==='course'&&!s.aide&&s.ph==='jeu'){u=cl(1-t/s.lim);g.fillStyle='rgba(20,18,16,.25)';g.fillRect(0,56,W,7);g.fillStyle=u<.2?CO.R:CO.Y;g.fillRect(0,56,W*u,7)}
    if(s.croix&&s.ph==='jeu'&&s.t-s.croix[2]<.4){g.strokeStyle='#fff';g.lineCap='round';q=14;var x=s.croix[0]+Math.sin(s.t*80)*4,y=s.croix[1];[13,7].forEach(function(l,k){g.lineWidth=l;g.strokeStyle=k?CO.R:'#fff';g.beginPath();g.moveTo(x-q,y-q);g.lineTo(x+q,y+q);g.moveTo(x+q,y-q);g.lineTo(x-q,y+q);g.stroke()})}
    if(s.mot==='ep'&&s.live&&s.ph!=='jeu'&&s.res&&!(s.salon?s.fait&&s.fait.ok:s.res.ok)&&/melange|jumelle|recette/.test(s.k)){var b=s.J.but(s.o,1e3);q=(b.r||50)+12+6*Math.sin(s.t*9);ring(g,b.x,b.y,q,'#fff',11);ring(g,b.x,b.y,q,CO.G,6)}
    s.parts.forEach(function(p){g.globalAlpha=cl(p.t*1.4);g.save();g.translate(p.x,p.y);g.rotate(p.k+p.t*7);g.fillStyle=p.c;g.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);g.restore()});g.globalAlpha=1;
    if(s.bot&&s.ph!=='fini'){var r=s.bot,rx=r.x+(s.O?s.O[1].tr.x:0);if(r.clic>0)ring(g,rx,r.y,6+(1-r.clic)*26,'rgba(91,98,112,'+r.clic+')',4);fleche(g,rx,r.y,'#5b6270',r.n)}
    if(!s.live&&s.cx!=null&&s.ph==='jeu'){if(s.ap>0)ring(g,s.cx,s.cy,8+(1-s.ap)*26,'rgba(255,255,255,'+s.ap+')',4);U.at(g,s.cx,s.cy,1.5,function(){fleche(g,0,0,CO.R)})}
    s.mots.forEach(function(m){bulle(g,m.s,m.x,m.y,cl(m.t*3))});
    if(s.salon&&s.ph==='jeu'&&s.fait){var e=s.fait;bande(g,cl((s.t-e.t)/.22),e.ok?couleur(net.me.id):CO.K,e.ok?sec(e.ms):'RATÉ !',e.ok?'On attend les autres':s.aide?'Les autres peuvent encore réussir':'Tu es éliminé de cette manche',CO.P)}
    if(s.ph==='bilan'&&s.res&&s.live){r=s.res;var k=cl(s.t/.22),f=s.salon||s.duo?0:cl((s.t-(s.dur-.16))/.16);k*=1-f;if(s.aide)bandeAide(s,g,k);else if(s.salon)podium(s,g,k);else if(s.duo)bande(g,k,s.O[r.w].col,s.bot?(r.w?s.bot.n+' marque !':'Tu marques !'):'J'+(r.w+1)+' MARQUE !',sec(r.ms),CO.P);else if(r.ok)bande(g,k,CO.K,sec(r.ms),r.g[0],r.g[1]);else bande(g,k,CO.R,r.why,s.regle,CO.P)}
    if(!s.live&&s.ph==='bilan'&&s.res.ok)U.at(g,480,300,bo(s.t/.25),function(){big(g,'BRAVO !',4,5,130,'rgba(0,0,0,.35)');big(g,'BRAVO !',0,0,130,'#fff')});
    if(s.ph==='finit'){var z=bo((s.t-.45)/.35);if(z>0){var tx=s.tard?'TROP TARD !':s.mot==='tri'?'RANGÉ !':s.pts[0]>s.pts[1]?'TU GAGNES !':s.bot.n.toUpperCase()+' GAGNE';U.at(g,480,290,z,function(){big(g,tx,5,6,120,'rgba(0,0,0,.4)',880);big(g,tx,0,0,120,'#fff',880)})}}}
  function bandeAide(s,g,k){var r=s.res;if(s.mot==='course'){bande(g,k,s.O[r.w].col,r.w?s.bot.n+' marque !':'Vous marquez !','',CO.P);return}var w=r.l[0];
    if(w)bande(g,k,couleur(w),w===net.me.id?'Tu réussis !':nomDe(s,w)+' réussit !',sec(r.r[w]),'#fff');else bande(g,k,CO.K,'PERSONNE !','Une vie en moins',CO.P)}
  function bulle(g,m,x,y,a){if(a<=0)return;g.globalAlpha=a;g.font='700 18px "Inter Tight", system-ui, sans-serif';var w=g.measureText(m).width+28;x=Math.max(w/2+8,Math.min(W-w/2-8,x));box(g,x-w/2,y-17,w,34,9,'rgba(20,18,16,.9)');lab(g,m,x,y+1,18,'#fff');g.globalAlpha=1}
  function bande(g,k,c,a,b,ca){if(k<=0)return;var y=H-104*eo(k);g.fillStyle=c;g.fillRect(0,y,W,110);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,y,W,3);big(g,/^\d/.test(a)?a:a.toUpperCase(),34,y+53,58,ca,520,'left');lab(g,b,W-34,y+54,22,'rgba(255,255,255,.92)','right',400)}
  function podium(s,g,k){var r=s.res,l=r.l;if(!l.length){bande(g,k,CO.K,'PERSONNE !','Aucune réussite sur cette manche',CO.P);return}var me=l[0]===net.me.id;bande(g,k,couleur(l[0]),me?'TU GAGNES !':nomDe(s,l[0])+' GAGNE !','','#fff');if(k<1)return;
    l.slice(0,3).forEach(function(i,n){var a=eo((s.t-.2-n*.1)/.25);g.globalAlpha=a;lab(g,(n+1)+'. '+nomDe(s,i),W-190+(1-a)*40,H-83+n*31,19,'#fff','right',210);lab(g,sec(r.r[i])+' · +'+(3-n),W-34+(1-a)*40,H-83+n*31,19,'#fff','right');g.globalAlpha=1})}
  function nomDe(s,id){return s.noms&&s.noms[id]||joueurs(s).filter(function(p){return p.id===id}).map(function(p){return p.n})[0]||'?'}

  /* ---------- lancer, finir ---------- */
  function lance(C,mk,f){C.cv.parentNode.querySelectorAll('.av-fete').forEach(function(e){e.remove()});panneau='jeu';stopDemo();vue().classList.remove('av-on');sansRegle();retour(C,true);S=mk();S.fin=f;S.relance=function(){lance(C,mk,f)};if(S.mot==='ep')manche(S);C.cv.style.cursor=curseur(CO.R);cadre(C);touches(C);C.go();
    var st=C.cv.parentNode;st.classList.remove('rx-in');void st.offsetWidth;st.classList.add('rx-in');
    if(tactile()&&window.PP_fs&&!PP_fs.isOn(st))setTimeout(function(){if(!PP_fs.isOn(st)&&panneau==='jeu')PP_fs.toggle(st)},30);else try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
  function curseur(c){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M3 3l23 13.700-10.200 2.500L10.500 28.500z" fill="'+c+'" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>')+'") 3 3, crosshair'}
  function cadre(C){try{var l=PP.avShop.rayons()[0].l[1],id=PP.avShop.worn('cadre',l.l),i=l.l.filter(function(x){return x.id===id})[0],st=C.cv.parentNode;st.dataset.cadre=id;st.style.setProperty('--cad',i.c)}catch(e){}}
  function touches(C){var m=S&&S.mot;C.keysText(m==='tri'?'Souris ou doigt : une fiole, puis une autre · <kbd>Z</kbd> annuler · <kbd>R</kbd> recommencer · <kbd>T</kbd> fiole en plus · <kbd>H</kbd> indice':m==='course'?S.bot||S.salon?'Range ta table avant l\'autre · <kbd>Z</kbd> annuler · <kbd>R</kbd> recommencer':(tactile()?'J1 joue à gauche, J2 joue à droite':'J1 à la souris, table de gauche · J2 au clavier, table de droite : <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> <kbd>Entrée</kbd>'):'Tout se joue à la souris ou au doigt')}
  function stats(l){return '<span class="rx-st">'+l.map(function(x){return '<span><b>'+x[0]+'</b><small>'+x[1]+'</small></span>'}).join('')+'</span>'}
  function barres(s){var m=Math.max.apply(null,s.log.map(function(x){return x.ok?x.ms/x.par:0}).concat([.1]));return '<span class="rx-bar">'+s.log.map(function(x,i){return '<i class="'+(x.ok?'':'ko')+'" style="--h:'+(x.ok?Math.max(14,Math.round(x.ms/x.par/m*100)):100)+'%;--c:'+(x.ok?note(x.ms,x.par)[1]:'#e2361b')+';animation-delay:'+(i*.04).toFixed(2)+'s"><b>'+(x.ok?(x.ms/1000).toFixed(1).replace('.',','):'×')+'</b></i>'}).join('')+'</span>'}
  function chrono(s){var a=s.log.filter(function(x){return x.ok});return {ok:a.length,ko:s.log.length-a.length,ms:a.reduce(function(q,x){return q+x.ms},0),par:a.reduce(function(q,x){return q+x.par},0)}}
  function etl(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function liens(a){return '<span class="av-lk">'+(a||[]).concat([['menu','Menu du jeu']]).map(function(x){return '<button type="button" class="mm-link" data-po="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</span>'}
  function rec(nb,n,v){return nb?'<b class="rx-rec">Nouveau record en '+n+' !</b>':'<small>Record en '+n+' : '+(v||'—')+'</small>'}
  function fete(C){var st=C.cv.parentNode,b=document.createElement('div'),c=[CO.R,CO.Y,CO.B,CO.G,CO.V];b.className='av-fete';for(var i=0;i<40;i++){var e=document.createElement('i');e.className='c';e.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;background:'+c[i%5];b.appendChild(e)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}
  function gagne(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}
  function ecran(C,t,h,b,cb,ok){C.stop();C.over(t,h,b,cb);if(ok){fete(C);sfx('win')}else sfx('lose')}

  /* un rangement : o = couleurs et difficultés, g = graine (le même niveau a toujours les mêmes fioles) */
  function mkTri(o,g,p){var E=R.genere(o,g),ch=R.court(E,10,1500,PP_REFLEX.rng(g)),s=partie(p);s.mot='tri';s.regle='Clique une fiole, puis celle où verser : une seule couleur par fiole';s.undo=[];s.depart=JSON.stringify(E);s.lim3=limite(ch?ch.length:o.nc*4);mettre(s,E,[30,930,62,456]);return s}
  function etTri(s){return s.coups<=s.lim3&&!s.plus?3:s.coups<=s.lim3*1.4?2:1}
  function jouerNiveau(C,n){var L=niveau(n),b={niv:n,titre:'Niveau '+(n+1),c:L.c,dec:L.dec,tw:L.tw,tl:L.tl,d:L.d},mk;
    if(L.t==='tri')mk=function(){var s=mkTri(L.o,L.g,b);if(L.tl)s.regle='Range tout avant la fin du temps';return s};
    if(L.t==='ep')mk=function(){return partie({mot:'ep',niv:n,g:L.ks,N:L.N,d:L.d})};
    if(L.t==='duel')mk=function(){b.titre=L.n;b.bot={n:ROB[L.w],f:L.bot};b.nc=L.nc;b.but=2;return mkDuel(b)};
    lance(C,mk,function(s){var st=0,h='',c=chrono(s);
      if(L.t==='tri'){st=s.tard?0:etTri(s);h=stats([[s.coups,'coups'],[s.lim3,'pour 3 étoiles']])}
      if(L.t==='ep'){st=Math.max(0,s.vies);h=barres(s)}
      if(L.t==='duel'){st=s.pts[0]>s.pts[1]?s.pts[1]?2:3:0;h='<span class="po-sc">Toi <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> '+esc(s.bot.n)+'</span>'}
      var neuf=noteNiv(C,n,st);
      h=(st?PP.parcours.bande({mondes:PMON,etoiles:etoiles(),n:n,gagne:true}):'')+etl(st)+h+'<small>'+(st===3?'Parfait, tu ne peux pas faire mieux':'3 étoiles : '+L.e3)+'</small>';var suiv=st&&n<NB-1;
      ecran(C,st?(n===NB-1&&neuf?'Parcours terminé !':L.boss?'Tu bats '+ROB[L.w]+' !':'Niveau '+(n+1)+' réussi !'):'Niveau '+(n+1)+' raté',h+liens([['niveaux','Voir le parcours']].concat(suiv?[['encore','Rejouer']]:[])),suiv?'Niveau suivant':'Réessayer',function(){jouerNiveau(C,suiv?n+1:n)},st>0)})}

  /* rangement sans fin : la partie en cours est gardée, et on reprend au niveau où on en était avant la refonte */
  function garde(k){try{var o=JSON.parse(PP.text('pot-save-'+DIF[k==null?diff:k].id)||'null');return o&&o.lv>=1?o:null}catch(e){return null}}
  function range(s){if(!s||!s.cle||!s.sale||s.ph!=='jeu'&&s.ph!=='finit')return;s.sale=0;PP.text(s.cle,JSON.stringify(s.gagne?{v:2,lv:s.lv+1}:{v:2,lv:s.lv,E:s.P.E,st:s.depart,mv:s.coups,ex:s.plus?1:0,l3:s.lim3}))}
  /* le niveau où on en est, et les étoiles de ceux d'avant (faits avant le parcours : 1 étoile, à améliorer si on veut) */
  function lvR(k){var q=garde(k);return q?q.lv:(+PP.store('ag-potion-lvl-'+DIF[k==null?diff:k].id)||0)+1}
  function etoR(k){var t=PP.text('po-r-'+DIF[k==null?diff:k].id),n=lvR(k)-1;if(!/^[1-3]*$/.test(t))t='';return (t+'1'.repeat(Math.max(0,n-t.length))).slice(0,n)}
  /* ce qu'il y a dans le niveau lv : toujours les mêmes fioles pour un même niveau et une même difficulté */
  function optR(lv,k){if(k==null)k=diff;var o={nc:Math.min(DIF[k].nc,k?99:3+Math.min(2,lv>>2))};if(k&&lv%3===0)o.hid=.2+k*.1;if(k>1&&lv%4===0)o.sc=1;if(k>1&&lv%5===0)o.gl=1;if(k===1&&lv%7===0)o.sc=1;return {t:'tri',o:o,g:k*100003+lv*137+11,dec:Math.floor((lv-1)/6)%6}}
  function mondesR(nb){var n=Math.floor((nb==null?lvR()-1:nb)/6)+3,l=[];for(var w=0;w<n;w++){var M=PMON[w%6];l.push({n:M.n+(w>5?' '+(Math.floor(w/6)+1):''),c:M.c,s:M.s,t:'Niveaux '+(w*6+1)+' à '+(w*6+6)})}return l}
  function butR(o){var x=[];if(o.un)x.push('peu de place');if(o.pe)x.push('petites fioles');if(o.hid)x.push('couches mystères');if(o.sc)x.push(o.sc>1?o.sc+' cadenas':'un cadenas');if(o.gl)x.push(o.gl>1?o.gl+' fioles gelées':'une fiole gelée');return o.nc+' couleurs'+(x.length?' · '+x.join(' · '):' à ranger')}
  /* niveau lv rangé : on avance si on en était là (neuf), sinon on améliore juste ses étoiles. Renvoie vrai si on avance */
  function noteR(C,k,lv,st,neuf){var D=DIF[k],av,n=lv-1,cur=lvR(k),nb;neuf=neuf||lv===cur;if(!neuf&&lv>cur)return false;
    if(neuf){nb=C.best('lvl-'+D.id,lv);PP.text('pot-save-'+D.id,JSON.stringify({v:2,lv:lv+1}));if(nb)gagne(2+k,'niveau réussi à Potions')}
    av=etoR(k);PP.text('po-r-'+D.id,av.slice(0,n)+Math.max(st,neuf?0:+av.charAt(n)||0)+av.slice(n+1));if(lv>=5)C.win();return !!neuf}
  /* rejouer un ancien niveau ne touche pas à la partie gardée */
  function sansFin(C,lv){var D=DIF[diff],k=diff;
    lance(C,function(){var L=optR(lv),s=mkTri(L.o,L.g,{lv:lv,titre:'Niveau '+lv,c:D.c,dec:L.dec,d:D.d});if(lv!==lvR())return s;
      s.cle='pot-save-'+D.id;var q=garde();if(q&&q.v===2&&q.E){s.depart=q.st;s.plus=q.ex;s.lim3=q.l3;s.coups=q.mv;mettre(s,q.E,[30,930,62,456]);s.bloque=!R.coup(q.E)}else{s.sale=0;PP.text(s.cle,JSON.stringify({v:2,lv:lv}))}return s},
    function(s){var n=lv-1,st=etTri(s),rc=+C.best('lvl-'+D.id)||0,nb=noteR(C,k,lv,st,!!s.cle)&&lv>rc;s.sale=0;
      ecran(C,'Niveau '+lv+' réussi !',PP.parcours.bande({mondes:mondesR(),etoiles:etoR(),n:n,gagne:true})+etl(st)+stats([[s.coups,'coups'],[s.lim3,'pour 3 étoiles']])+(nb&&lv>1?rec(nb,D.n,''):'<small>'+(st===3?'Parfait, tu ne peux pas faire mieux':'3 étoiles : peu de coups et sans fiole ajoutée')+'</small>')+liens([['rang','Voir le parcours'],['encore','Rejouer']]),'Niveau suivant',function(){sansFin(C,lv+1)},true)})}
  /* le parcours du rangement : il s'allonge à mesure qu'on avance, un par difficulté */
  function carteR(C){ouvre(C);stopDemo();panneau='niveaux';teinte(C);PP.parcours.ouvre(pan(C),{id:ID+'-r'+diff,mondes:mondesR(),etoiles:etoR(),vif:true,apercu:function(c,n,t){apercuN(c,n,t,optR(n+1))},jouer:function(n){sansFin(C,n+1)},retour:function(){menu(C)},
      haut:'<div class="rx-dif po-rd" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(D,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-po="rd:'+i+'">'+D.n+'</button>'}).join('')+'</div>',
      niveau:function(n){return {n:'Le rangement',but:butR(optR(n+1).o),e:E_TRI}}});window.scrollTo(0,0)}
  var E_TRI=['Range toutes les couleurs','En peu de coups','En très peu de coups, sans fiole ajoutée'];
  function rapide(C,m){var D=DIF[diff],k=diff,re=function(){rapide(C,m)};
    if(m==='tri'){carteR(C);return}
    if(m==='mix')lance(C,function(){return partie({mot:'ep',mix:1,g:X.ordre,N:8,d:D.d})},function(s){var c=chrono(s),ok=s.vies>0,pts=Math.round(c.ok*100*Math.max(.4,Math.min(1.6,c.par/(c.ms||1)))),nb=ok&&C.best('mix-'+D.id,pts);if(ok&&c.ko<=1)C.win();if(nb)gagne(3+k*2,'record à Potions');
      ecran(C,ok?'Bien joué !':'Perdu à la manche '+s.n,barres(s)+stats([[pts,'points'],[c.ok+' / '+s.N,'réussies']])+rec(nb,D.n,C.best('mix-'+D.id))+liens(),'Rejouer',re,ok)});
    if(m==='bot')lance(C,function(){return mkDuel({titre:BOT[k],c:D.c,dec:Math.floor(Math.random()*6),d:D.d,nc:[4,5,7,8][k],but:2,bot:{n:BOT[k],f:D.bot}})},function(s){var ok=s.pts[0]>s.pts[1];if(ok){C.win();gagne([2,4,6,10][k],BOT[k]+' battu à Potions')}
      ecran(C,ok?'Tu bats '+BOT[k]+' !':BOT[k]+' gagne','<span class="po-sc">Toi <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> '+BOT[k]+'</span>'+liens(),'Revanche',re,ok)});
    if(m==='duo')lance(C,function(){return mkDuel({titre:'2 joueurs',c:D.c,d:D.d,dec:0,nc:[3,4,5,6][k],but:3})},function(s){var w=s.pts[0]>s.pts[1]?0:1;ecran(C,'J'+(w+1)+' gagne !','<span class="po-sc">J1 <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> J2</span>'+liens(),'Revanche',re,true)})}
  function seul(C,g){var D=DIF[diff];lance(C,function(){return partie({mot:'ep',essai:1,g:[g],N:3,d:D.d})},function(s){var c=chrono(s),ok=c.ok===3,moy=Math.round(c.ms/Math.max(1,c.ok)),nb=ok&&C.best('m-'+g+'-'+D.id,moy,true),r=C.best('m-'+g+'-'+D.id);if(nb)gagne(2+diff,'record à '+J[g].n);
    ecran(C,ok?sec(moy)+' de moyenne':'Il en manque '+(3-c.ok),barres(s)+(ok?'':'<small>Réussis les 3 manches pour marquer un temps</small><br>')+rec(nb,D.n,r?sec(r):'')+liens(),'Rejouer',function(){seul(C,g)},ok)})}
  /* duel sur le même écran : les mêmes fioles, chacun sa table. Contre le robot, ou à deux (J1 à la souris et J2 au clavier, ou chacun son côté au doigt) */
  function mkDuel(o){var s,b=o.bot,nc=o.nc;delete o.bot;o.mot='course';o.regle=b?'Range ta table avant lui, premier à 2 manches':tactile()?'Les mêmes fioles : J1 à gauche, J2 à droite':'Les mêmes fioles : J1 à la souris, J2 aux flèches et Entrée';s=partie(o);
    if(b){s.bot={n:b.n,f:b.f,x:240,y:300,dx:0,dy:0,at:.9};s.bt=1}
    s.duo={neuf:function(){s.n++;var E=R.genere({nc:nc},Math.floor(Math.random()*1e9));s.dec=(o.dec+s.n-1)%6;s.O=mkO(E,b?[{n:'Toi',c:CO.R},{n:b.n,c:'#5b6270'}]:[{n:'J1',c:CO.R},{n:'J2',c:CO.B,ou:1}],s.bt,oreille(s));s.P=s.O[0];s.undo=[];s.coups=0;s.bloque=0;s.depart=s.P.deb;if(b){s.bot.ch=null;s.bot.at=1.1}else s.O[1].kb=tactile()?-1:0},
      joue:function(k,v){if(!v)return;var P=s.O[k];if(!k&&s.bt)s.undo.push(JSON.stringify({E:P.E,m:s.coups}));T.joue(P,v[0],v[1],0);if(!k)s.coups++;
        if(R.gagne(P.E)){s.pts[k]++;s.res={w:k,ms:s.t*1000};s.fige=s.t;ph(s,'bilan');s.dur=2.2;bruit(s,k&&b?'lose':'win');eclats(s,k?720:240,300,P.col,50)}
        else if(!R.coup(P.E)){if(!k&&s.bt){s.bloque=1;bruit(s,'hurt')}else{dit(s,'Bloqué, on remet les fioles',k?720:240,116,'#fff');P.E=JSON.parse(P.deb);P.an=[];P.sel={};P.ch=null;P.v++}}},
      ici:function(k,x,y){var P=s.O[k];return T.touche(P,(x-P.tr.x)/P.tr.k,(y-P.tr.y)/P.tr.k)},
      clic:function(k,x,y,gl){s.duo.joue(k,T.clic(s.O[k],0,s.duo.ici(k,x,y),gl))},
      touche:function(c){var P=s.O[1],n=P.pos.length,i=P.kb,l;if(i<0)return;l=P.pos[i].l;if(c==='ArrowRight')P.kb=(i+1)%n;if(c==='ArrowLeft')P.kb=(i+n-1)%n;if(c==='ArrowUp'||c==='ArrowDown'){var m=-1,d=1e9;P.pos.forEach(function(p,j){if(p.l!==l&&Math.abs(p.x-P.pos[i].x)<d){d=Math.abs(p.x-P.pos[i].x);m=j}});if(m>=0)P.kb=m}if(c==='Enter'||c==='NumpadEnter'||c==='Space')s.duo.joue(1,T.clic(P,0,i))}};
    s.duo.neuf();s.mancheFin=function(){if(s.pts[0]>=s.but||s.pts[1]>=s.but)return false;s.vieux=image(s);s.duo.neuf();s.dep=0;s.ct=1.1;s.court=1;s.titre='Manche '+s.n;ph(s,'carte');return true};s.N=0;return s}

  /* ---------- menu ---------- */
  function vue(){return $('v-'+ID)}
  function pan(C){var v=vue(),p=v.querySelector('.av.rx:not(.rx-bas)');if(!p){p=document.createElement('section');p.className='av rx';v.insertBefore(p,v.querySelector('.ag-modes'));p.addEventListener('click',function(e){var b=e.target.closest('[data-po]');if(b&&!b.disabled)agit(C,b.dataset.po)});
      p.addEventListener('pointerover',function(e){var c=e.target.closest('.rx-j');if(c&&e.pointerType==='mouse'&&c!==survol)anime(c)});p.addEventListener('pointerleave',function(){anime(null)})}return p}
  function sansRegle(){var e=vue().querySelector('.rx-bas');if(e)e.hidden=true}
  function regle(h){var v=vue(),e=v.querySelector('.rx-bas');if(!e){e=document.createElement('div');e.className='av rx rx-bas'}e.innerHTML=h;e.hidden=false;function place(){if(v.lastElementChild!==e)v.appendChild(e)}place();setTimeout(place,60);setTimeout(place,1500)}
  function ouvre(C){range(S);sansRegle();C.stop();C.hide();S=null;if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode))PP_fs.toggle(C.cv.parentNode);retour(C,false);vue().classList.add('av-on','av-solo')}
  function retour(C,on){var v=vue(),b=v.querySelector('.av-ret');if(!b){b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.po='menu';b.textContent='← Menu du jeu';v.insertBefore(b,$(ID+'-hud'))}b.hidden=!on}
  /* icônes des modes : elles bougent toutes seules (voir potion.css) */
  var ICO={
    tri:'<svg class="ic-fio" viewBox="0 0 32 28" aria-hidden="true"><g class="a"><path d="M5 2h8v2H12v18a3 3 0 0 1-6 0V4H5z"/><path class="n" d="M7.200 10h3.600v12a1.800 1.800 0 0 1-3.600 0z"/></g><g class="b"><path d="M19 2h8v2H26v18a3 3 0 0 1-6 0V4h-1z"/><path class="n" d="M21.200 15h3.600v7a1.800 1.800 0 0 1-3.600 0z"/></g></svg>',
    mix:'<svg class="ic-cha" viewBox="0 0 32 28" aria-hidden="true"><circle class="o" cx="11" cy="9" r="2"/><circle class="o" cx="16.500" cy="9" r="2.600"/><circle class="o" cx="22" cy="9" r="1.700"/><g class="p"><rect x="3" y="11" width="26" height="4" rx="2"/><path d="M5 15h22c1.500 6-2 10-6 10H11c-4 0-7.500-4-6-10z"/><path class="n" d="M8.500 17.500c0 2 .8 3.700 2 4.600"/></g></svg>',
    bot:'<svg class="ic-bot" viewBox="0 0 32 28" aria-hidden="true"><g class="t"><path d="M15 3h2v3h-2z"/><circle class="a" cx="16" cy="2.600" r="2.100"/><path class="o" d="M3 11.500h2.200v6H3zM26.800 11.500H29v6h-2.200z"/><rect x="6" y="5.500" width="20" height="19" rx="3"/><g class="y"><rect class="n" x="10.500" y="10" width="4" height="5" rx="1"/><rect class="n" x="17.500" y="10" width="4" height="5" rx="1"/></g><rect class="n b" x="11" y="18.500" width="10" height="2.400" rx="1"/></g></svg>',
    duo:'<svg class="ic-duo" viewBox="0 0 32 28" aria-hidden="true"><g><circle cx="9.500" cy="9" r="4"/><path d="M4 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g><g><circle cx="22.500" cy="9" r="4"/><path d="M17 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g></svg>'};
  function carteM(k,n,d,x){return '<button type="button" class="av-c rx-m" data-po="r:'+k+'"><span class="av-i">'+ICO[k]+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span><span class="av-x" data-x="'+k+'">'+(x||'')+'</span></button>'}
  function recs(C){var D=DIF[diff],a=C.best('mix-'+D.id),n=lvR();return {tri:n>1?'Tu es au niveau '+n:'Commence au niveau 1',mix:a?'Record '+fr(a)+' points':'',bot:diff===3?'Face au Patron':'Face à '+BOT[diff],duo:''}}
  function menu(C){ouvre(C);panneau='menu';var p=etoiles(),n=Math.min(NB-1,p.length),L=niveau(n),R0=recs(C),h;
    h='<div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt"><small>Parcours · monde '+(L.w+1)+' · '+MO[L.w].n+'</small><b>Niveau '+(n+1)+'</b><i>'+esc(L.n)+', '+L.but.charAt(0).toLowerCase()+L.but.slice(1)+'</i>'+PP.parcours.bande({mondes:PMON,etoiles:p})+'<div class="av-pg"><em>'+p.length+' / '+NB+' niveaux · '+total()+' ★</em></div><div class="av-hb"><button type="button" class="av-big" data-po="n:'+n+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>'+(p.length?'Continuer':'Commencer')+'</span></button><button type="button" class="av-line" data-po="niveaux">Voir le parcours</button></div></div></div>';
    h+='<section class="av-sec rx-sec"><h3>Partie rapide</h3><div class="rx-dif" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(D,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-po="d:'+i+'">'+D.n+'</button>'}).join('')+'</div><p class="rx-dt" aria-live="polite"><span>'+DIF[diff].t+'</span></p>'+
      '<div class="av-g rx-rap">'+carteM('tri','Le rangement','Un parcours sans fin, ta partie est gardée',R0.tri)+carteM('mix','8 épreuves','Toutes les épreuves mélangées, 3 vies',R0.mix)+carteM('bot','Contre le robot','Chacun sa table, tu vois sa souris',R0.bot)+carteM('duo','2 joueurs',tactile()?'Même écran, chacun son côté':'J1 à la souris, J2 au clavier','')+'</div></section>';
    h+='<section class="av-sec rx-sec"><h3>Les 8 épreuves</h3><div class="rx-g">'+X.ordre.map(function(g,i){return '<button type="button" class="rx-j" data-po="j:'+g+'" data-g="'+g+'" style="--i:'+i+'"><canvas width="480" height="270" aria-hidden="true"></canvas><b>'+J[g].n+'</b><small></small></button>'}).join('')+'</div></section>';
    regle('<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div><p>Clique une fiole pour la prendre, puis clique celle où tu veux verser. Tu peux verser sur la même couleur ou dans une fiole vide. Quand chaque fiole n\'a plus qu\'une couleur, c\'est gagné.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Potions. Soit chacun sa table et le plus rapide gagne, soit vous vous entraidez pour réussir les niveaux ensemble.</p></div></section>');
    pan(C).innerHTML=h;teinte(C);tuiles(C);lanceDemo(C)}
  function teinte(C){var p=pan(C);p.style.setProperty('--rx',DIF[diff].c);p.style.setProperty('--k',diff)}
  function change(C,i){if(i===diff)return;var av=diff;diff=i;PP.store('po-dif',i);var p=pan(C),R0=recs(C);teinte(C);p.querySelectorAll('.rx-dif button').forEach(function(b,k){b.setAttribute('aria-checked',k===i)});p.querySelector('.rx-dt').innerHTML='<span class="'+(i>av?'dr':'ga')+'">'+DIF[i].t+'</span>';
    p.querySelectorAll('[data-x]').forEach(function(e){if(e.textContent!==R0[e.dataset.x]){e.textContent=R0[e.dataset.x];e.classList.remove('rx-chg');void e.offsetWidth;e.classList.add('rx-chg')}});
    p.querySelectorAll('.rx-j').forEach(function(b,k){b.classList.remove('rx-tour');void b.offsetWidth;b.style.setProperty('--i',k%4+(k>>2));b.classList.add('rx-tour');setTimeout(function(){if(b.isConnected&&diff===i)tuile(C,b)},170+(k%4+(k>>2))*45)});
    if(demo&&demo.mot==='ep')demo.d=DIF[i].d}
  function tuiles(C){pan(C).querySelectorAll('.rx-j').forEach(function(b){if(b.querySelector('canvas'))tuile(C,b)})}
  function toile(c){return c._g||(c._g=c.getContext('2d'))}
  function dansTuile(c,f){var x=toile(c);x.save();x.setTransform(.558,0,0,.558,-27.8,-31.2);f(x);x.restore();x.setTransform(1,0,0,1,0,0)}
  /* petites images : le vrai jeu, joué par un robot */
  function apercu(k,d,gr){var s=partie({live:false,mot:'ep',g:[k],N:1e9,d:d,q:PP_REFLEX.rng(gr)});manche(s);ph(s,'jeu');return s}
  var AV={dose:1.35,melange:1.5,recette:.75,bulles:1.1,jumelle:.35,pluie:2.3,remue:1.6,tri:1.9};
  function tuile(C,b){var k=b.dataset.g,c=b.querySelector('canvas');
    var D=DIF[diff],s=apercu(k,D.d,X.ordre.indexOf(k)*13+4),sm=b.querySelector('small');if(sm){var r=C.best('m-'+k+'-'+D.id);sm.textContent=r?'Record '+sec(r):'Pas encore de record'}
    for(var i=0;i<AV[k]*30&&s.ph==='jeu';i++){pilote(s,1/30);if(s.ph==='jeu')pas(s,1/30)}s.parts=[];s.cx=null;dansTuile(c,function(x){x.save();s.J.draw(x,s.o,s.fige||s.t);x.restore()})}
  var survol=null,sr=0;
  function anime(b){cancelAnimationFrame(sr);if(survol&&survol.isConnected&&CC)tuile(CC,survol);survol=b;if(!b)return;var s=null,l=0;(function f(t){if(survol!==b||!b.isConnected||panneau!=='menu')return;var dt=l?Math.max(0,Math.min(.05,(t-l)/1000)):0;l=t;if(!s||s.ph!=='jeu'&&s.t>1.15){var cx=s&&s.cx,cy=s&&s.cy;s=apercu(b.dataset.g,DIF[diff].d,1+Math.floor(Math.random()*1e6));if(cx!=null){s.cx=cx;s.cy=cy}}pilote(s,dt);pas(s,dt);dansTuile(b.querySelector('canvas'),function(x){x.save();s.J.draw(x,s.o,s.ph==='jeu'?s.t:(s.fige||0)+s.t);x.restore();dessus(s,x,s.t)});sr=requestAnimationFrame(f)})(performance.now())}
  /* la démonstration : un rangement, puis des épreuves, à tour de rôle */
  var dr=0;
  function stopDemo(){cancelAnimationFrame(dr);cancelAnimationFrame(sr);dr=0;demo=null;survol=null}
  function neufDemo(n){var D=DIF[diff];if(n%2===0){var s=partie({live:false,mot:'table',titre:'Le rangement',c:'#8a4bd8',dec:(Math.min(NB-1,etoiles().length)/6+n/2|0)%6,ct:.9});s.dep=0;s.bot={n:'',f:.72,x:480,y:300,dx:0,dy:0,at:.4};mettre(s,R.genere({nc:5},Math.floor(Math.random()*1e9)),[30,930,40,520]);s.P.part=false;return s}
    s=partie({live:false,mot:'ep',g:X.ordre.filter(function(k){return k!=='tri'}),N:1e9,d:Math.min(.5,D.d)});s.der=neufDemo.d;manche(s);neufDemo.d=s.k;s.ct=.9;s.cx=480;s.cy=320;return s}
  function pasDemo(s,dt){if(s.mot==='ep'){pilote(s,dt)}pas(s,dt);if(s.mot==='table'&&s.ph==='jeu'&&R.gagne(s.P.E)){s.res={ok:1};ph(s,'bilan');s.dur=99}return s.ph==='bilan'&&s.t>1.2||s.ph==='fini'}
  function lanceDemo(C){stopDemo();var c=pan(C).querySelector('.rx-demo canvas');if(!c)return;var g=toile(c),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,n=0,l=0;demo=neufDemo(n);if(calme)for(var i=0;i<130;i++)pasDemo(demo,1/30);
    (function f(t){if(!demo||!c.isConnected||PP.cur()!==ID)return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;var r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){if(!calme&&pasDemo(demo,dt)){var v=image(demo);demo=neufDemo(++n);demo.vieux=v}peint(demo,g)}if(calme)return;dr=requestAnimationFrame(f)})(performance.now())}

  /* ---------- niveaux : le parcours commun à tous les jeux (parcours.js) ---------- */
  var PMON=MO.map(function(w,i){return {n:w.n,c:w.c,s:w.s,t:WO[i].t}});
  function carteN(C,sel){ouvre(C);stopDemo();panneau='niveaux';PP.parcours.ouvre(pan(C),{id:ID,mondes:PMON,etoiles:etoiles(),ico:ICO.bot,vif:true,apercu:apercuN,sel:sel,jouer:function(n){jouerNiveau(C,n)},retour:function(){menu(C)},
      niveau:function(n){var L=niveau(n);return {n:L.n,but:L.but,boss:!!L.boss,e:L.t==='tri'?E_TRI:L.t==='ep'?['Garde au moins une vie','Rate une seule manche','Ne rate aucune manche']:['Gagne le duel','Gagne 2 à 1','Gagne 2 à 0']}}});window.scrollTo(0,0)}
  /* l'image du niveau choisi : les vraies fioles du niveau, ou l'épreuve, jouées par le robot */
  function apercuN(c,n,t,L){L=L||niveau(n);var v=c._v;if(!v||v.n!==n||v.s.ph!=='jeu'){var s;if(L.t==='tri'){s=partie({live:false,mot:'table',dec:L.dec,tw:L.tw});s.bot={n:'',f:.8,x:480,y:300,dx:0,dy:0,at:.5};mettre(s,R.genere(L.o,L.g),[30,930,50,520]);s.P.part=false;ph(s,'jeu')}else s=apercu(L.k,L.d,n*7+(v?Math.floor(t*10):1));v=c._v={n:n,s:s,l:t-1/30}}
    var dt=Math.max(0,Math.min(.05,t-v.l));v.l=t;s=v.s;if(L.t!=='tri')pilote(s,dt);if(s.ph==='jeu')pas(s,dt);var g=toile(c);g.save();g.setTransform(.5,0,0,.5,0,0);if(L.t==='tri'){decorS(s,g);T.dessine(s.P,g,{coul:function(){return '#5b6270'}})}else s.J.draw(g,s.o,s.ph==='jeu'?s.t:s.fige);dessus(s,g,s.t);g.restore()}
  function agit(C,a){var p=a.split(':');if(p[0]!=='rg')sfx('ui');if(a==='menu')menu(C);else if(a==='regl')attente(C);else if(a==='niveaux')carteN(C);else if(a==='rang')carteR(C);else if(p[0]==='rd'){diff=+p[1];PP.store('po-dif',diff);carteR(C)}else if(a==='encore'&&S&&S.relance)S.relance();else if(p[0]==='n')jouerNiveau(C,+p[1]);else if(p[0]==='d')change(C,+p[1]);else if(p[0]==='r')rapide(C,p[1]);else if(p[0]==='j')seul(C,p[1])}
  document.addEventListener('click',function(e){if(PP.cur()!==ID||!CC)return;var b=e.target.closest('[data-po]');if(!b||b.closest('.av.rx'))return;e.preventDefault();var p=b.dataset.po.split(':');
    if(p[0]==='rg'){if(!net.isHost)return;sfx('ui');if(p[1]==='m')REG.m=p[2];if(p[1]==='p'||p[1]==='k'||p[1]==='de'){REG[p[1]]=p[1]==='k'?+p[2]:p.slice(2).join(':');REG.niv=-1}if(p[1]==='niv'){var ch=choix(),mx=etoDe(ch).length;REG.niv=Math.max(0,Math.min(ch.p==='rang'?mx:Math.min(NB-1,mx),ch.niv+ +p[2]))}if(p[1]==='N')REG.N=+p[2];if(p[1]==='d')REG.d=+p[2];if(p[1]==='j'){if(REG.off[p[2]])delete REG.off[p[2]];else if(Object.keys(REG.off).length<SAL.length-1)REG.off[p[2]]=1;else PP.toast('Garde au moins une épreuve','warn')}peintReg();envoieReg();return}
    agit(CC,b.dataset.po)});

  /* ---------- salon ---------- */
  function reglages(){function r(k,l,v){return '<span class="rx-rg"><em>'+l+'</em><span>'+v.map(function(x){return '<button type="button" data-po="rg:'+k+':'+x[0]+'" aria-pressed="'+(REG[k]===x[0])+'">'+x[1]+'</button>'}).join('')+'</span></span>'}
    return r('m','Mode',[['duel','Chacun sa table'],['aide','On s\'entraide']])+(REG.m==='aide'?r('p','On joue',[['niv','Les niveaux'],['rang','Le rangement']])+(REG.p==='rang'?r('k','Difficulté',DIF.map(function(D,i){return [i,D.n]})):'')+ligneDe()+ligneNiv(choix(),1):r('N','Manches',[[3,'3'],[5,'5'],[10,'10'],[15,'15']])+r('d','Difficulté',DIF.map(function(D,i){return [i,D.n]}))+ligneEp(REG.off,1))}
  /* entraide : où en est chaque joueur du salon. a.p : ses étoiles sur les niveaux, a.r : celles du rangement, une par difficulté */
  function avMoi(){return {p:etoiles(),r:DIF.map(function(D,i){return etoR(i)})}}
  function avNet(a){function ok(x,n){return typeof x==='string'&&/^[1-3]*$/.test(x)?x.slice(0,n):''}return {p:ok(a&&a.p,NB),r:DIF.map(function(D,i){return ok(a&&a.r&&a.r[i],5000)})}}
  function avDe(id){return id===net.me.id?avMoi():avNet(OU[id])}
  function etoDe(c){var a=avDe(c.de);return c.p==='rang'?a.r[c.k]:a.p}
  function deS(){return net.players.some(function(p){return p.id===REG.de})?REG.de:net.me.id}
  function choix(){var c={p:REG.p,k:REG.k,de:deS()};c.niv=nivS(c);return c}
  function nivS(c){var n=etoDe(c).length;return REG.niv>=0?REG.niv:c.p==='rang'?n:Math.min(NB-1,n)}
  /* le niveau joué ensemble : un niveau du parcours, ou un niveau du rangement */
  function niveauS(c){if(c.p!=='rang')return niveau(c.niv);var L=optR(c.niv+1,c.k),D=DIF[c.k];L.w=L.dec;L.c=D.c;L.d=D.d;L.nc=L.o.nc;L.n='Le rangement';L.but=butR(L.o);return L}
  function joueur(id){return net.players.filter(function(p){return p.id===id})[0]}
  function bandeDe(c,e,g){var p=joueur(c.de),h=PP.parcours.bande({mondes:c.p==='rang'?mondesR(Math.max(e.length,c.niv)):PMON,etoiles:e,n:c.niv,gagne:g}),i=h.indexOf('<span class="prc-bm"');return p&&i>0?h.slice(0,i)+'<span class="prc-bm" aria-hidden="true">'+PP.perso.img(p.av,40,'')+'</span></span>':h}
  function ligneDe(){var d=deS();return net.players.length<2?'':'<span class="rx-rg po-de"><em>Parcours de</em><span>'+net.players.map(function(p){var n=etoDe({p:REG.p,k:REG.k,de:p.id}).length;return '<button type="button" data-po="rg:de:'+esc(p.id)+'" aria-pressed="'+(p.id===d)+'">'+PP.perso.img(p.av,34,'')+'<span><b translate="no">'+esc(p.name)+'</b><small>'+(REG.p==='niv'&&n>=NB?'Tout est fini':'Niveau '+(n+1))+'</small></span></button>'}).join('')+'</span></span>'}
  function ligneNiv(c,on){var n=c.niv,L=niveauS(c),e=etoDe(c),mx=c.p==='rang'?e.length:Math.min(NB-1,e.length);return '<span class="rx-rg"><em>Niveau</em><span class="po-nv" style="--c:'+L.c+'">'+(on?'<button type="button" data-po="rg:niv:-1" aria-label="Niveau précédent"'+(n?'':' disabled')+'>−</button>':'')+'<b>'+(n+1)+'</b><span class="po-nt">'+esc(L.n)+'<small>'+MO[L.w].n+' · '+L.but+'</small></span>'+(on?'<button type="button" data-po="rg:niv:1" aria-label="Niveau suivant"'+(n<mx?'':' disabled')+'>+</button>':'')+'</span></span><span class="rx-rg"><em></em>'+bandeDe(c,e)+'</span>'}
  function ligneEp(off,on){return '<span class="rx-rg jx"><em>Épreuves</em><span>'+SAL.map(function(k){return '<button type="button"'+(on?' data-po="rg:j:'+k+'"':' disabled')+' style="--c:'+coulE(k)+'" aria-pressed="'+!off[k]+'">'+nomE(k)+'</button>'}).join('')+'</span></span>'}
  function regInvite(m){if(!m)return '';var off={};(m.off||[]).forEach(function(k){off[k]=1});function d(l,t){return '<span class="rx-rg"><em>'+l+'</em><span class="rx-dit">'+t+'</span></span>'}
    return d('Mode',m.m==='aide'?'On s\'entraide':'Chacun sa table')+(m.m==='aide'?d('On joue',m.p==='rang'?'Le rangement · '+DIF[m.k].n:'Les niveaux')+(joueur(m.de)?d('Parcours de','<b translate="no">'+esc(joueur(m.de).name)+'</b>'):'')+ligneNiv(m,0):d('Partie',m.N+' manches · '+DIF[m.d].n)+ligneEp(off,0))}
  function envoieReg(){var c=choix(),av={};net.players.forEach(function(p){if(p.id===net.me.id||OU[p.id])av[p.id]=avDe(p.id)});net.broadcast({t:'po-set',m:REG.m,p:c.p,k:c.k,de:c.de,niv:c.niv,av:av,N:REG.N,d:REG.d,off:Object.keys(REG.off)})}
  function peintReg(){var e=vue().querySelector('.rx-regs');if(e)e.innerHTML=reglages();e=vue().querySelector('.po-exp');if(e)e.textContent=expl(REG)}
  function expl(m){return EXPL[m&&m.m==='aide'?m.p==='rang'?'rang':'aide':'duel']}
  function envoieAv(){net.send({t:'po-av',a:avMoi()})}
  var EXPL={duel:'Mêmes fioles pour tous, chacun sa table : le plus rapide gagne la manche. Tu vois la table et la souris des autres, mais personne ne touche à la tienne.',aide:'Vous jouez les niveaux ensemble, sur la même table. Pour une épreuve, il suffit qu\'un de vous réussisse. Le niveau compte pour tous ceux qui y sont arrivés.',rang:'Vous rangez les fioles ensemble, sur la même table, et vous avancez dans le parcours. Le niveau compte pour tous ceux qui y sont arrivés.'};
  function salon(C){var v=vue();sansRegle();stopDemo();S=null;HO=null;panneau='salon';v.classList.remove('av-on','av-solo');retour(C,false);C.cv.style.cursor=curseur(couleur(net.me.id));cadre(C);C.keysText('Chacun sa table ou tous ensemble · tu vois la souris de tout le monde');
    C.listen(function(m,from){recoit(C,m,from)});attente(C);if(net.isHost)envoieReg();else{net.send({t:'po-q'});envoieAv()}}
  /* entraide : le niveau suivant part tout seul, sauf si le chef rouvre les réglages ou quitte */
  var AUTO=0;
  function enchaine(C,n){var j=++AUTO;(function va(){if(j!==AUTO||S||panneau!=='salon'||PP.cur()!==ID||!net.inRoom())return;var e=vue().querySelector('.po-dans');if(e)e.innerHTML='<span>Niveau suivant dans '+n+'</span><i style="--p:'+n/5+'"></i>';if(n<=0){if(net.isHost)hote(C);return}n--;setTimeout(va,1000)})()}
  function attente(C,t,h,b,au){AUTO++;C.stop();C.over(t||'Potions entre potes',(h||'<span class="po-exp">'+expl(net.isHost?REG:C._set)+'</span>')+(net.isHost?t?'<span class="av-lk"><button type="button" class="mm-link" data-po="regl">Changer les réglages</button></span>':'<span class="rx-regs">'+reglages()+'</span>':t?au?'':'<i class="rx-att">Le chef du salon lance la suite</i>':'<span class="rx-regs rx-set">'+regInvite(C._set)+'</span><i class="rx-att">Le chef du salon va lancer la partie</i>'),net.isHost?(b||(t?'Rejouer':'Lancer la partie')):false,net.isHost?function(){hote(C)}:null)}
  function hote(C){AUTO++;if(REG.m==='aide'){var c=choix();REG.niv=c.niv;REG.de=c.de;envoieReg();HO={aide:1,niv:c.niv,c:c,L:niveauS(c),n:0,vies:3,log:[],sc:[0,0],par:{},noms:{},pts:{},q:PP_REFLEX.rng((Math.random()*1e9)|0)};aideManche(C);return}
    HO={n:0,N:REG.N,d:REG.d,l:SAL.filter(function(x){return !REG.off[x]}),pts:{},noms:{},vu:{},der:'',sac:[],q:PP_REFLEX.rng((Math.random()*1e9)|0)};hoteManche(C)}
  function hoteManche(C){var h=HO,k;h.n++;
    /* la course revient une manche sur deux */
    var ta=h.l[0]==='table',ep=h.l.filter(function(x){return x!=='table'});if(ta&&(!ep.length||h.n%2===1))k='table';else{if(!h.sac.length)h.sac=U.mel(h.q,ep);k=h.sac[0]===h.der&&h.sac.length>1?h.sac.splice(1,1)[0]:h.sac.shift()}
    net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name});
    var D=DIF[h.d],m={t:'po-r',n:h.n,N:h.N,k:k,s:Math.floor(h.q()*1e9),d:Math.round(Math.min(1.1,D.d+h.n/h.N*.1)*100)/100,pts:h.pts,noms:h.noms,dep:h.n===1?1:0,ct:h.n===1?3:h.vu[k]?1.4:2.8,vu:h.vu[k]?1:0};h.vu[k]=1;h.der=k;h.k=k;h.r={};h.ids=net.players.map(function(p){return p.id});h.un=0;
    if(k==='table'){var nc=[4,5,7,8][h.d],o={nc:nc};if(h.d>1)o.hid=.2;m.E=R.genere(o,m.s);m.lim=60+nc*20;m.ids=h.ids;h.lim=m.lim}else h.lim=X.manche(k,m.s,m.d).lim;
    h.ph='r';h.t0=PP.temps()+m.ct*1000;net.all(m)}
  /* entraide : le chef garde la table, les vies et les manches ; tout le monde demande ses coups */
  function aideManche(C){var h=HO,L=h.L,m;h.n++;h.ids=net.players.map(function(p){return p.id});net.players.forEach(function(p){h.noms[p.id]=p.name;h.par[p.id]=h.par[p.id]||0});h.r={};h.un=0;h.vus=h.vus||{};h.k=L.t==='ep'?L.ks[Math.floor(h.q()*L.ks.length)]:'table';var vu=h.vus[h.k];h.vus[h.k]=1;
    m={t:'po-r',aide:1,niv:h.niv,p:h.c.p,dr:h.c.k,n:h.n,N:5,k:h.k,s:Math.floor(h.q()*1e9),d:L.d,pts:h.pts,noms:h.noms,dep:h.n===1?1:0,ct:h.n===1?3:vu?1.4:2.8,vu:vu?1:0,vies:h.vies,log:h.log,sc:h.sc};
    if(h.k==='table'){h.E=R.genere(L.o,L.t==='tri'?L.g:m.s);h.dep=JSON.stringify(h.E);h.undo=[];h.m=0;h.plus=0;h.lim=1e9;m.E=h.E;if(L.t==='tri'){var ch=R.court(h.E,10,1500,PP_REFLEX.rng(L.g));m.l3=h.l3=limite(ch?ch.length:L.nc*4)}else m.bot={n:ROB[L.w],f:L.bot}}else h.lim=X.manche(h.k,m.s,m.d).lim;
    h.ph='r';h.t0=PP.temps()+m.ct*1000;net.all(m)}
  function aideRes(o){var h=HO;h.ph='w';h.t1=PP.temps()+(h.L.t==='tri'?1600:2600);o.t='po-res';o.n=h.n;o.l=o.l||[];o.r=o.r||{};o.pts=h.pts;net.all(o)}
  function aideMarque(w){var h=HO;if(!h||!h.aide||h.ph!=='r')return;h.sc[w]++;aideRes({w:w})}
  function aideFin(C){var h=HO,L=h.L,st=h.tard?0:L.t==='tri'?etTri({coups:h.m,lim3:h.l3,plus:h.plus}):L.t==='ep'?h.vies:h.sc[0]>1?h.sc[1]?2:3:0;h.ph='fin';var n=h.niv,e=etoDe(h.c);if(st)e=n===e.length?e+st:e.slice(0,n)+Math.max(st,+e.charAt(n)||0)+e.slice(n+1);net.all({t:'po-af',niv:n,p:h.c.p,k:h.c.k,de:h.c.de,e:e,st:st,m:h.m,l3:h.l3,sc:h.sc,par:h.par,noms:h.noms,log:h.log})}
  function aidePas(C,now,e){var h=HO,L=h.L;if(h.ph==='w'){if(now<h.t1)return;if(L.t==='tri'||L.t==='ep'&&(h.vies<=0||h.log.length>=5)||L.t==='duel'&&(h.sc[0]>1||h.sc[1]>1))aideFin(C);else aideManche(C);return}
    if(h.ph==='r'&&L.tl&&e>L.tl+.3){h.tard=1;aideRes({w:1});return}if(h.ph!=='r'||h.k==='table')return;var ici=h.ids.filter(function(i){return net.slot(i)>=0}),w=Object.keys(h.r).filter(function(i){return h.r[i]>0})[0],par=X.manche(h.k,1,L.d).par;
    if(w){h.par[w]=(h.par[w]||0)+1;h.log.push({ok:true,ms:h.r[w],par:par});aideRes({l:[w],r:h.r})}else if(e>h.lim+1.5||ici.length&&ici.every(function(i){return h.r[i]!=null})){h.vies--;h.log.push({ok:false,ms:-1,par:par});aideRes({})}}
  function aideDemande(m,from){var h=HO,E=h.E,u;if(m.t==='po-v'){var a=m.a|0,b=m.b|0,k=R.peut(E,a,b);if(!k)return;h.undo.push(JSON.stringify({E:E,m:h.m}));if(h.undo.length>200)h.undo.shift();R.verse(E,a,b,k);h.m++;h.par[from]=(h.par[from]||0)+1;net.all({t:'po-m',n:h.n,a:a,b:b,qui:from,e:E,m:h.m,nu:h.undo.length});if(R.gagne(E)){if(h.L.t==='tri')aideRes({w:0});else aideMarque(0)}return}
    if(m.i===0){if(!h.undo.length)return;u=JSON.parse(h.undo.pop());h.E=u.E;h.m=u.m}else if(m.i===1){if(!h.undo.length)return;h.E=JSON.parse(h.dep);if(h.plus)plusFiole(h.E);h.undo=[];h.m=0}else if(m.i===2){if(h.plus||h.L.t!=='tri')return;h.plus=1;h.undo=h.undo.map(function(x){x=JSON.parse(x);plusFiole(x.E);return JSON.stringify(x)});plusFiole(E)}else return;
    net.all({t:'po-f',n:h.n,i:m.i,qui:from,e:h.E,m:h.m,nu:h.undo.length,plus:h.plus})}
  function hotePas(C){var h=HO;if(!h||!net.isHost)return;var now=PP.temps(),e=(now-h.t0)/1000;if(h.aide){aidePas(C,now,e);return}
    if(h.ph==='r'){
      var ici=h.ids.filter(function(i){return net.slot(i)>=0}),tous=ici.length&&ici.every(function(i){return h.r[i]!=null});
      if(tous||h.un&&(now-h.un)/1000>(h.k==='table'?ici.length>2?Math.max(8,(h.un-h.t0)/1000*.5):0:Math.max(4,(h.un-h.t0)/1000*.8))||e>h.lim+1.5){var l=Object.keys(h.r).filter(function(i){return h.r[i]>0}).sort(function(a,b){return h.r[a]-h.r[b]});l.forEach(function(i,n){if(n<3)h.pts[i]=(h.pts[i]||0)+3-n});res(C,l,h.r)}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.N){hoteManche(C);return}h.ph='fin';var pts={};net.players.forEach(function(p){pts[p.id]=h.pts[p.id]||0});net.all({t:'po-fin',pts:pts,noms:h.noms})}}
  function res(C,l,r){var h=HO;h.ph='w';h.t1=PP.temps()+3000;net.all({t:'po-res',n:h.n,l:l,r:r,pts:h.pts})}
  function recoit(C,m,from){if(!m)return;var h=HO;
    if(m.t==='rel'){var d=m.d,s=S,P;if(!d||!s||!s.salon||s.sn!==d.n||m.from===net.me.id)return;P=s.O&&!s.aide?s.O.filter(function(q){return q.id===m.from})[0]:s.P;if(!P)return;
      if(d.t==='po-s')P.sel[s.O&&!s.aide?0:m.from]=d.i;
      if(d.t==='po-c'&&s.O&&!s.aide&&P!==s.O[0]&&d.e&&d.e.t){if(s.ph==='carte')ph(s,'jeu');P.sel={};if(d.a!=null)T.joue(P,d.a,d.b,0);else P.an=[];P.E=R.copie(d.e);P.v++}return}
    if(net.isHost&&h&&h.ph==='r'&&m.n===h.n&&h.ids.indexOf(from)>=0){
      if(m.t==='po-h'&&(h.k!=='table'||!h.aide)&&h.r[from]==null){var v=+m.ms;h.r[from]=v>150&&v<4e5?v:-1;if(h.r[from]>0&&!h.un)h.un=PP.temps();net.all({t:'po-k',n:h.n,id:from,ok:h.r[from]>0?1:-1})}
      /* un coup demandé sur la table commune : le premier arrivé chez le chef passe, les autres sont ignorés s'ils ne sont plus possibles */
      if((m.t==='po-v'||m.t==='po-b')&&h.aide&&h.k==='table'&&PP.temps()>h.t0-200){aideDemande(m,from);return}}
    if(m.t==='migrated'||m.t==='closed'||m.t==='kicked'){HO=null;setTimeout(function(){if(PP.cur()===ID){C.mode=net.inRoom()?'online':'solo';C.d.setup(C);C.loop()}},60);return}
    if(m.t==='players'){if(!S&&panneau==='salon'&&net.inRoom())C.cv.style.cursor=curseur(couleur(net.me.id));if(net.isHost){if(!S&&joueur(REG.de)==null&&REG.de){REG.de='';REG.niv=-1}peintReg();envoieReg()}return}
    if(m.t==='po-av'){if(net.isHost&&from!==net.me.id){OU[from]=avNet(m.a);peintReg();envoieReg()}return}
    if(m.t==='po-q'){if(net.isHost)envoieReg();return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='po-set'&&!net.isHost&&DIF[m.d]&&DIF[m.k]){m.niv=Math.max(0,m.niv|0);if(m.p!=='rang')m.niv=Math.min(NB-1,m.niv);C._set=m;OU=m.av||{};if(!OU[net.me.id])envoieAv();var e=vue().querySelector('.rx-set');if(e)e.innerHTML=regInvite(m);e=vue().querySelector('.po-exp');if(e)e.textContent=expl(m);return}
    if(m.t==='po-r'&&(m.k==='table'||J[m.k])){var vx=S&&S.salon&&C.running?S:null;panneau='jeu';
      var s=S=partie({salon:1,mot:m.k!=='table'?'ep':m.aide&&!m.bot?'tri':'course',g:[m.k],d:m.d,N:1e9,vu:m.vu?(function(){var o={};o[m.k]=1;return o})():{}});s.sn=m.n;s.sN=m.N;s.pts=m.pts;s.noms=m.noms;s.rat={};s.pv=vx&&vx.pv||{};net.players.forEach(function(p){if(s.pv[p.id]==null)s.pv[p.id]=m.pts[p.id]||0});
      if(m.k==='table'){s.titre=TBL.n;s.regle=TBL.r;s.c=TBL.c;s.dec=m.s%6;s.lim=m.lim;s.dep=m.dep;s.ct=m.ct;s.court=m.vu&&!m.dep;s.undo=[];s.depart=JSON.stringify(m.E);
        if(m.aide&&!m.bot){s.lim3=m.l3;mettre(s,R.copie(m.E),[30,930,62,456])}
        else{var moi=net.me.id;s.bt=1;s.O=mkO(m.E,m.bot?[{n:'Vous',c:CO.R},{n:m.bot.n,c:'#5b6270'}]:[{id:moi,n:m.noms[moi],c:couleur(moi)}].concat(m.ids.filter(function(i){return i!==moi}).map(function(i){return {id:i,n:m.noms[i],c:couleur(i)}})),1,oreille(s));s.P=s.O[0];if(m.bot){s.bot={n:m.bot.n,f:m.bot.f,x:240,y:300,dx:0,dy:0,at:1};s.but=2;s.pts=m.sc.slice()}}
        if(m.bot)s.regle='Rangez votre table ensemble, avant le robot';else if(m.aide)s.regle='Rangez les couleurs ensemble : une seule couleur par fiole'}else manche(s,m);
      if(m.aide){var L=niveauS({p:m.p,k:m.dr,niv:m.niv});s.aide=1;s.niv=m.niv;s.dec=m.k==='table'?L.dec:s.dec;s.tw=L.tw;s.tl=m.k==='table'?L.tl:0;s.c=m.k==='table'?L.c:s.c;if(m.k==='table')s.titre=m.bot?L.n:'Niveau '+(m.niv+1);s.N=5;s.log=m.log;s.vies=m.vies}
      if(vx){s.vieux=image(vx);s.iris=[vx.x,vx.y]}C.cv.style.cursor=curseur(couleur(net.me.id));if(!C.running||m.dep)C.go();return}
    if(!S||!S.salon||m.n!=null&&m.n!==S.sn)return;
    if(m.t==='po-k')S.rat[m.id]=m.ok;
    if(m.t==='po-m'&&S.P){var q=m.qui===net.me.id?0:m.qui;if(S.ph==='carte')ph(S,'jeu');T.joue(S.P,m.a,m.b,q);S.P.sel[q]=-1;S.P.E=R.copie(m.e);S.coups=m.m;S.undo=new Array(m.nu);if(R.gagne(S.P.E)){if(S.mot==='tri'){S.gagne=1;ph(S,'finit')}}else{S.bloque=!R.coup(S.P.E);if(S.bloque)sfx('hurt')}return}
    if(m.t==='po-f'&&S.P){remet(S,R.copie(m.e),m.m);S.undo=new Array(m.nu);S.plus=m.plus;sfx('pickup');if(m.i===2){var pf=S.P.pos[S.P.E.t.length-1];T.eclat(S.P,pf.x,pf.y+60,'#fff',30)}if(m.qui!==net.me.id)dit(S,nomDe(S,m.qui)+' : '+['un coup annulé','on recommence','une fiole en plus'][m.i],S.O?240:480,S.O?116:92,'#fff');return}
    if(m.t==='po-bo'&&S.bot&&S.O){var bb=S.bot,PB=S.O[1];if(S.ph==='carte')ph(S,'jeu');if(m.v){PB.sel={};T.joue(PB,m.v[0],m.v[1],0);PB.E=R.copie(m.e);bb.ch=null;bb.clic=1}else{bb.ch=m.ch;bb.pas=m.pas;if(m.pas){PB.sel[0]=m.ch[0];bb.clic=1}}return}
    if(m.t==='po-res'&&S.mot==='tri'&&S.aide){if(m.w)tard(S);return}
    if(m.t==='po-res'){S.res={l:(m.l||[]).filter(function(i){return m.r[i]>0}),r:m.r||{},w:m.w,ok:S.aide&&(m.l||[]).length};if(S.aide){if(S.mot==='course')S.pts=[S.pts[0]+(m.w?0:1),S.pts[1]+(m.w?1:0)]}else S.pts=m.pts;S.fige=S.ph==='jeu'?Math.min(S.t,S.o?S.o.lim:1e9):0;ph(S,'bilan');S.dur=99;var w=S.res.l[0];if(w){eclats(S,480,H-60,couleur(w),50);sfx(S.aide||w===net.me.id?'win':'hit')}else sfx(S.aide?S.mot==='course'&&!m.w?'win':'lose':'tick')}
    if(m.t==='po-af'){finAide(C,m);return}
    if(m.t==='po-fin'){var l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),me=net.me.id,ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=l[0]===me&&l.length>1&&!ega;
      if(ga)C.win();if(net.isHost){HO=null;var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&l.length>1&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      S=null;panneau='salon';attente(C,l.length<2?'Partie finie':ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',l.length<2?'<b>'+(m.pts[me]||0)+'</b> points':PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' point'+(m.pts[i]>1?'s':'')}})));if(ga)fete(C);sfx(ga?'win':'hit')}}

  /* fin d'un niveau fait ensemble : les étoiles comptent pour chacun, s'il en est à ce niveau */
  function finAide(C,m){var L=niveauS(m),st=m.st,n=m.niv,rg=m.p==='rang',suite=st&&(rg||n<NB-1),av=rg?lvR(m.k)-1:etoiles().length,ow=joueur(m.de),neuf;S=null;panneau='salon';neuf=rg?noteR(C,m.k,n+1,st):noteNiv(C,n,st);if(net.isHost){HO=null;REG.niv=suite?n+1:n;OU[m.de]=OU[m.de]||avNet();if(rg)OU[m.de].r[m.k]=m.e;else OU[m.de].p=m.e;envoieReg()}else envoieAv();
    var l=Object.keys(m.par).sort(function(a,b){return m.par[b]-m.par[a]}),u=L.t==='ep'?['manche','manches']:['coup','coups'];
    attente(C,st?L.boss?'Vous battez '+ROB[L.w]+' !':'Niveau '+(n+1)+' réussi !':'Niveau '+(n+1)+' raté',(st?bandeDe(m,m.e,true):'')+'<span class="po-fin">'+etl(st)+(L.t==='tri'?stats([[m.m,'coups'],[m.l3,'pour 3 étoiles']]):L.t==='duel'?'<span class="po-sc">Vous <b class="rx-gd">'+m.sc[0]+'</b> – <b class="rx-gd">'+m.sc[1]+'</b> '+ROB[L.w]+'</span>':barres({log:m.log}))+'</span>'+
      '<span class="po-eq">'+l.map(function(i){return '<span style="--c:'+couleur(i)+'"><b translate="no">'+esc(m.noms[i]||'?')+'</b> <i>'+m.par[i]+' '+u[m.par[i]>1?1:0]+'</i></span>'}).join('')+'</span>'+(st&&ow&&m.de!==net.me.id?'<small class="po-av"><span>Parcours de</span> <b translate="no">'+esc(ow.name)+'</b> · <span>'+(neuf?'ton perso avance aussi':av>n?'tu avais déjà fait ce niveau':'tu n\'es pas encore à ce niveau')+'</span></small>':'')+(suite?'<span class="po-dans"></span>':''),suite?'Niveau suivant':'Réessayer',suite);if(suite)enchaine(C,5);
    if(st)fete(C);sfx(st?'win':'lose')}

  /* ---------- souris, doigt, clavier ---------- */
  function clicTable(s,i,glisse){var P=s.P,av=P.sel[0]==null?-1:P.sel[0],v=T.clic(P,0,i,glisse);if(s.salon){if(v&&s.mot==='course'&&!s.aide){coupCourse(s,v);return}if(v)net.send({t:'po-v',n:s.sn,a:v[0],b:v[1]});var ap=P.sel[0]==null?-1:P.sel[0];if(ap!==av)net.relay({t:'po-s',n:s.sn,i:ap})}else if(s.duo)s.duo.joue(0,v);else verser(s,v,0)}
  /* course en salon : je joue chez moi, les autres reçoivent mon coup et ma table */
  function coupCourse(s,v){var P=s.P;s.undo.push(JSON.stringify({E:P.E,m:s.coups}));if(T.joue(P,v[0],v[1],0)==null){s.undo.pop();return}s.coups++;net.relay({t:'po-c',n:s.sn,a:v[0],b:v[1],e:P.E});
    if(R.gagne(P.E)){var ms=Math.max(1,Math.round(s.t*1000));s.fait={ok:true,ms:ms,t:s.t};bruit(s,'win');eclats(s,(P.z[0]+P.z[1])/2,280,P.col,50);net.send({t:'po-h',n:s.sn,ms:ms})}else{s.bloque=!R.coup(P.E);if(s.bloque)bruit(s,'hurt')}}
  function bouge(C,x,y,e){var s=S,P=s.P;if(P&&s.mot!=='ep'){P.tac=e&&e.pointerType==='touch';P.hov=T.touche(P,x,y);s.hb=bouton(s,x,y)}if(s.mot==='ep'&&s.J.mv&&s.ph==='jeu'&&!s.fait)rendu(s,s.J.mv(s.o,s.t,x,y),x,y)}
  PP.arcade({id:ID,
    setup:function(C){CC=C;C.hud('');HO=null;if(PP.games[ID])PP.games[ID].restart=function(){if(!derniere)return false;derniere();return true};
      if(C.mode==='online'&&net.inRoom()){salon(C);return}C.mode='solo';C.over('Potions','','Jouer',function(){menu(C)});menu(C)},
    start:function(){},
    close:function(C){range(S);derniere=S&&S.relance?S.relance:null;stopDemo();S=null;HO=null;panneau='';sansRegle();retour(C,false)},
    mouse:function(C,t,x,y,e){if(!C.running||!S)return;var s=S;if(t==='move'){if(s.duo&&!s.bot){if(e&&e.pointerType!=='touch')s.O[0].hov=s.duo.ici(0,x,y);return}bouge(C,x,y,e);return}
      if(t==='down'){if(e&&e.button)return;s.x=x;s.y=y;s.iris=[x,y];if(s.ph==='carte'){saute(s);return}if(s.ph!=='jeu'||s.fait)return;
        if(s.duo&&!s.bot){var k=tactile()&&x>480?1:0;s.gl=s.gl||{};s.gl[e?e.pointerId:0]=[k,s.duo.ici(k,x,y)];s.duo.clic(k,x,y);return}
        if(s.mot==='ep'){if(s.J.dn)rendu(s,s.J.dn(s.o,s.t,x,y),x,y);return}
        var b=bouton(s,x,y);if(b>=0){action(s,b);return}s.P.kb=-1;s.ds=T.touche(s.P,x,y);clicTable(s,s.ds);return}
      if(t==='up'&&s.ph==='jeu'&&!s.fait){if(s.duo&&!s.bot){var o=s.gl&&s.gl[e?e.pointerId:0];if(!o)return;delete s.gl[e?e.pointerId:0];var i=s.duo.ici(o[0],x,y);if(o[1]>=0&&i>=0&&i!==o[1])s.duo.clic(o[0],x,y,1);return}
        if(s.mot==='ep'){if(s.J.up)rendu(s,s.J.up(s.o,s.t,x,y),s.x,s.y);return}
        i=T.touche(s.P,x,y);if(s.ds>=0&&i>=0&&i!==s.ds)clicTable(s,i,1);s.ds=-1}},
    key:function(C,c,down,e){if(!down||!C.running||!S||e&&(e.ctrlKey||e.metaKey))return;var s=S;if(s.ph==='carte'){if(c==='Space'||c==='Enter')saute(s);return}if(s.ph!=='jeu')return;if(s.duo&&!s.bot){if(!tactile())s.duo.touche(c);return}if(s.mot==='ep'||!s.P||s.fait)return;
      /* les lettres suivent ce qui est écrit sur la touche (AZERTY et QWERTY) */
      var l=c==='KeyW'?'z':e&&e.key&&e.key.length===1?e.key.toLowerCase():'',P=s.P,n=P.pos.length;if(bts(s).length){var a='zrth'.indexOf(l);if(l&&a>=0){action(s,a);return}if(c==='Backspace'){action(s,0);return}}
      if(/^Arrow/.test(c)){if(P.kb<0){P.kb=0;return}if(c==='ArrowRight')P.kb=(P.kb+1)%n;else if(c==='ArrowLeft')P.kb=(P.kb+n-1)%n;else{var d=1e9,m=-1,q=P.pos[P.kb];P.pos.forEach(function(p,j){if(p.l!==q.l&&Math.abs(p.x-q.x)<d){d=Math.abs(p.x-q.x);m=j}});if(m>=0)P.kb=m}return}
      if((c==='Space'||c==='Enter'||c==='NumpadEnter')&&P.kb>=0){clicTable(s,P.kb);return}
      var x=/^(Digit|Numpad)(\d)$/.exec(c);if(x){var i=x[2]==='0'?9:+x[2]-1;if(i<n)clicTable(s,i)}},
    step:function(C){if(!S)return;var n=performance.now(),dt=Math.min(.25,Math.max(0,(n-S.last)/1000)),s=S;s.last=n;pas(s,dt);if(S&&C._lit!==(!!S.salon&&S.ph==='carte'))vue().classList.toggle('po-ch',!!S.salon&&S.mot==='course'&&!S.aide),vue().classList.toggle('rx-lit',C._lit=!!S.salon&&S.ph==='carte');if(S===s&&s.sale&&(s.gs=(s.gs||0)+dt)>.5){s.gs=0;range(s)}if(HO)hotePas(C)},
    draw:function(C){if(panneau==='menu'||panneau==='niveaux')return;peint(S,C.g)}});
  PP.potion={etat:function(){return S},hote:function(){return HO},peint:peint,pas:pas,partie:partie,pilote:pilote,manche:manche,niveau:niveau,neufDemo:neufDemo,pasDemo:pasDemo,choix:choix,mkTri:mkTri,verser:verser};
})();
