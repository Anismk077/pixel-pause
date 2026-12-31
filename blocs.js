/* Pixel Pause — Blocs (refait le 31/12/2026). Moteur, robot et dessin de la grille : blocs-jeux.js. Menu, parcours et salon : grilles.js.
   Une partie S = {s : ma grille, r : celle du robot (duel), ou ps : celles des autres (salon)}. En salon chacun joue chez lui avec les mêmes pièces ;
   le chef distribue les lignes envoyées, compte les K.O. et enchaîne les manches. */
(function(){
  'use strict';
  var X=PP_BLOCS,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,circ=U.circ,cl=U.cl,net=PP.net,ID='blocs',PM=12,S=null,HO=null,CC=null,A;
  var DIF=[{id:'easy',n:'Facile',c:'#1f9d5a',t:'Les pièces tombent doucement au début',v:1,pps:.42,e:.22},{id:'mid',n:'Moyen',c:'#2b6fb8',t:'Départ à la vitesse 4',v:4,pps:.7,e:.1},{id:'hard',n:'Difficile',c:'#b8690c',t:'Départ à la vitesse 8',v:8,pps:1.05,e:.04},{id:'exp',n:'Expert',c:'#c42a12',t:'Départ à la vitesse 12, ça tombe très vite',v:12,pps:1.6,e:0}];
  /* les records d'avant la refonte sont ceux de Facile (départ à la vitesse 1) */
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')}
  var WO=[{n:'Le chantier',c:'#b8690c',s:'ville',t:'Remplis des lignes entières pour les effacer',k:'lignes'},
    {n:'La carrière',c:'#8a5a3c',s:'desert',t:'Nouveau : nettoie les lignes grises du bas',k:'gris'},
    {n:'La marée',c:'#1c7f96',s:'mer',t:'Nouveau : une ligne monte toutes les quelques secondes',k:'monte'},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : attrape les étoiles cachées dans les lignes grises',k:'etoiles'},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : tu n\'as qu\'un nombre limité de pièces',k:'compte'},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : efface plusieurs lignes d\'un coup',k:'gros'},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : la grille s\'éteint après chaque pièce',k:'nuit'},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : le chrono tourne et ça tombe vite',k:'vite'},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : plus d\'ombre pour viser, plus de réserve',k:'sans'},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les défis, à fond',k:''}],NB=WO.length*PM,NOM={lignes:'Des lignes',gris:'Le nettoyage',monte:'Ça monte',etoiles:'Les étoiles',compte:'Pièces comptées',gros:'Gros coups',nuit:'Dans le noir',vite:'Contre la montre',sans:'Sans aide'};
  var LIG=['','','Deux lignes','Trois lignes','Quatre lignes'];

  /* ---------- niveaux ---------- */
  /* un monde : 5 fois la nouveauté, 5 défis déjà vus, et deux duels contre le robot (niveaux 6 et 12) */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},v=1+Math.round(d*6);
    if(i===5||i===11){var z=i===11?1:0;L.t='duel';L.boss=1;L.rob=Q.ROB[w];L.n=(z?'Grand duel contre ':'Duel contre ')+L.rob;L.but='Fais déborder la grille du robot';L.v=1+Math.round(d*5);L.bot={pps:.28+d*.7+z*.05,e:.3-d*.24};L.t3=80+Math.round(d*8)*5+z*10;L.t2=L.t3+50;L.e=['Gagne le duel','Gagne en '+Q.duree(L.t2)+' au plus','Gagne en '+Q.duree(L.t3)+' au plus'];return L}
    var av=WO.slice(0,Math.min(w,9)).map(function(m){return m.k}),k=i%2===0||!w?M.k:av[(w*3+i)%av.length];if(!k)k=av[(i*5+2)%av.length];var j=(i<5?i:i-1)/9,o={v:v,fixe:1,graine:n+1},p;L.t=k;L.n=NOM[k];
    if(k==='lignes'||k==='nuit'||k==='sans'||k==='vite'||k==='monte'||k==='compte')p=k==='nuit'?4+Math.round(d*8+j*2):k==='monte'?6+Math.round(d*12+j*3):k==='lignes'?(w?10+Math.round(d*14):3+i):8+Math.round(d*10+j*3);
    if(p)o.but={k:'lignes',n:p};
    if(k==='gris'){o.gris=2+Math.round(d*4+j*2);o.but={k:'gris'}}if(k==='etoiles'){o.gris=3+Math.round(d*3+j);o.nbE=2+Math.round(d*2+j);o.but={k:'etoiles'}}
    if(k==='monte')o.monte=Math.round(15-d*5-j*1.5);if(k==='nuit')o.nuit=1;if(k==='sans'){o.sansF=1;o.sansR=1}if(k==='vite'){o.v=v+3;o.tmax=Math.round(p*(5.2-d*1.4)+18)}
    if(k==='gros'){var m=d>.75&&j>.5?4:j>.45?3:2;o.but={k:'gros',m:m,n:m===4?1:m===3?1+Math.round(d):2+Math.round(d*2)}}
    if(k==='compte')o.pmax=Math.ceil(p*2.5*(1.75-d*.35))+4;
    L.o=o;L.v=o.v;var q=k==='gris'||k==='etoiles'?o.gris*3.7+6:k==='gros'?o.but.n*[0,0,11,17,30][o.but.m]+8:p*2.5+6; /* pièces pour bien faire */
    if(k==='gris'||k==='etoiles'||k==='gros'||k==='compte'){L.p3=Math.round(q*(k==='compte'?1:1.15));L.p2=Math.round(q*(k==='compte'?1.2:1.65));if(o.pmax){L.p2=Math.min(L.p2,o.pmax-2);L.p3=Math.min(L.p3,L.p2-2)}}
    else{L.t3=Math.round((q*(1.75-d*.55)+6)/5)*5;L.t2=Math.round(L.t3*1.5/5)*5;if(o.tmax){L.t2=Math.min(L.t2,o.tmax-6);L.t3=Math.min(L.t3,L.t2-8)}}
    L.but=k==='gris'?'Nettoie '+o.gris+' lignes grises':k==='etoiles'?'Attrape '+o.nbE+' étoiles':k==='gros'?LIG[o.but.m]+' d\'un coup'+(o.but.n>1?', '+o.but.n+' fois':''):k==='monte'?'Efface '+p+' lignes pendant que ça monte':k==='nuit'?'Efface '+p+' lignes dans le noir':k==='sans'?'Efface '+p+' lignes sans ombre ni réserve':k==='vite'?'Efface '+p+' lignes en '+Q.duree(o.tmax):k==='compte'?'Efface '+p+' lignes avec '+o.pmax+' pièces':'Efface '+p+' lignes';
    L.e=['Finis le niveau'].concat(L.p3?['Finis en '+L.p2+' pièces au plus','Finis en '+L.p3+' pièces au plus']:['Finis en '+Q.duree(L.t2)+' au plus','Finis en '+Q.duree(L.t3)+' au plus']);return L}
  var PMON=WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}});

  /* ---------- sons et effets ---------- */
  function oreille(e,a){var t=Q.son;
    if(e==='bouge')t(520,520,.03,.05,'square');if(e==='tourne')t(760,980,.04,.06,'square');if(e==='tombe'){t(220,60,.12,.34,'triangle')}if(e==='reserve')t(400,800,.08,.13);
    if(e==='pose'){if(!a.n)t(180,90,.08,.24,'triangle');else{var b=[0,523,587,659,784][a.n];for(var i=0;i<a.n+1;i++)t(b*Math.pow(1.26,i),b*Math.pow(1.26,i),.1,.11,'square',i*.055)}if(a.ts)t(300,900,.16,.1,'sawtooth');if(CC&&(a.n>3||a.net||a.ts===2&&a.n)){CC.shake(8);CC.pop(a.net?'Grille nette !':a.n>3?'Quatre lignes !':'T-spin !','#f3c623','56px')}}
    if(e==='vitesse')[523,659,784,1046].forEach(function(f,i){t(f,f,.1,.1,'square',i*.07)});if(e==='danger')t(220,200,.12,.08,'square');if(e==='monte')t(110,70,.18,.2,'triangle');if(e==='recoit'){PP.sfx.play('hit');if(CC)CC.shake(5)}
    if(e==='envoie')t(500,1400,.18,.09,'triangle');if(e==='fin'&&!a){[392,330,262,196].forEach(function(f,i){t(f,f*.97,.28,.2,'triangle',i*.16)});if(CC)CC.shake(8)}}
  function partie(o){var p={ph:'carte',ct:2.8,t:0,h:0,c:'#b8690c',titre:'',regle:'',live:true};for(var k in o)p[k]=o[k];return p}
  /* deux grilles qui s'envoient des lignes */
  function relie(p,o,bot){var g=Math.floor(Math.random()*1e9);p.s=X.neuf(Object.assign({duel:1,rnd:X.hasard(g)},o));p.r=X.neuf(Object.assign({duel:1,rnd:X.hasard(g)},o,{bot:Object.assign({},bot),sobre:1}));p.s.ev=function(e,a){if(e==='envoie')p.r.pend=Math.min(20,p.r.pend+a);if(p.live)oreille(e,a)};p.r.ev=function(e,a){if(e==='envoie'){p.s.pend=Math.min(20,p.s.pend+a);if(p.live)PP.sfx.play('tick')}};return p}

  function pas(p,dt){p.t+=dt;p.h+=dt;var s=p.s;
    if(p.ph==='carte'){if(p.live&&p.compte!==0){var n=Math.ceil(p.ct-p.t);if(n!==p.cd&&n>0&&n<=3){p.cd=n;PP.sfx.play('tick')}}if(p.t>=p.ct){p.ph='jeu';p.t=0;if(p.live)PP.sfx.play('go')}return}
    if(p.ph==='jeu'){X.pas(s,dt);if(p.r)X.pas(p.r,dt);if(p.r&&p.r.fini&&!s.fini)X.fin(s,true);
      if(s.fini&&!p.salon){if(p.r&&!p.r.fini)X.fin(p.r,true);p.ph='finit';p.t=0}return}
    if(p.ph==='finit'){X.effets(s,dt);if(p.r)X.effets(p.r,dt);if(p.t>(s.ok?1.3:1.7)&&!p.fini){p.fini=1;if(p.fin)p.fin(p)}}}

  /* ---------- dessin ---------- */
  /* écran large : réserve et objectif à gauche, pièces suivantes à droite. Téléphone vertical : tout à droite, et de vrais boutons en bas */
  function place(W,H,nb){if(H>W)return {v:1,x:14,y:70,cs:37,dx:396,dw:130,by:832};if(nb)return {x:222,y:26,cs:24.4,gx:24,gw:172,dx:488,dw:112,ax:622,aw:322};return {x:357,y:26,cs:24.4,gx:158,gw:174,dx:628,dw:174}}
  function carteN(g,x,y,w,h,t){box(g,x,y,w,h,14,'#1b1815');if(t)lab(g,t,x+w/2,y+19,15,'#bdb4a5','center',w-16)}
  function barre(g,x,y,w,k){box(g,x,y,w,12,6,'#3a342c');if(k>0)box(g,x,y,Math.max(12,w*cl(k)),12,6,CO.Y)}
  /* l'objectif ou le score : [grand chiffre, petit mot, avancement] */
  function objectif(p){var s=p.s;if(s.but){var c=X.cible(s),a=Math.min(c,X.avance(s)),m=s.but.k==='lignes'?'lignes':s.but.k==='gris'?'lignes grises':s.but.k==='etoiles'?'étoiles':LIG[s.but.m].toLowerCase();return [a+' / '+c,m,a/c]}if(s.duel)return [s.env,'lignes envoyées',null];return [Q.fr(Math.round(s.vu)),'points',null]}
  function infos(p){var s=p.s,l=[];if(s.pmax)l.push(['À poser',s.pmax-s.pieces,s.pmax-s.pieces<6]);if(s.tmax)l.push(['Reste',Q.duree(Math.ceil(s.tmax-s.t)),s.tmax-s.t<11]);else l.push(['Temps',Q.duree(s.t)]);if(!s.but||s.but.k!=='lignes')l.push(['Lignes',s.lignes]);if(s.but&&!s.pmax)l.push(['Posées',s.pieces]);l.push(['Vitesse',s.v]);return l}
  /* les étoiles qu'on a encore : elles s'éteignent quand on dépasse */
  function restant(p){var L=p.L,s=p.s;if(!L)return null;var v=L.p3?s.pieces:s.t,a=L.p3||L.t3,b=L.p2||L.t2;return [v<=a?3:v<=b?2:1,v<=a?a:v<=b?b:0,!!L.p3]}
  function etoiles3(g,p,x,y,w){var e=restant(p);if(!e)return;for(var i=0;i<3;i++)Q.etoile(g,x+w/2+(i-1)*34,y,14,i<e[0]?CO.Y:'#4a443c');if(e[1])lab(g,e[2]?'jusqu\'à '+e[1]+' pièces':'jusqu\'à '+Q.duree(e[1]),x+w/2,y+28,15,'#bdb4a5','center',w-14)}
  function autres(p){if(p.r)return [{n:p.rn,g:X.code(p.r),ln:p.r.lignes,mort:p.r.fini&&!p.r.ok,c:'#5b6270',s:p.r}];if(!p.ps)return [];return Object.keys(p.ps).filter(function(i){return i!==net.me.id}).map(function(i){var q=p.ps[i];return {n:q.n,g:q.g,ln:q.ln,mort:q.dead,c:Q.couleur(i)}})}
  function rivaux(g,l,x,y,w,h){var n=l.length;if(!n)return;var best=0,co=1,c,cs;for(c=1;c<=n;c++){cs=Math.min((w-c*14)/c/10,(h/Math.ceil(n/c)-46)/20);if(cs>best){best=cs;co=c}}cs=Math.min(best,18);var bw=cs*10,bh=cs*20,li=Math.ceil(n/co);l.forEach(function(q,i){var X0=x+(w/co)*(i%co+.5)-bw/2,Y0=y+(h/li)*(Math.floor(i/co)+.5)-bh/2+10;box(g,X0-4,Y0-32,bw+8,30,8,q.c);lab(g,q.n,X0+6,Y0-16,cs>9?16:12,'#fff','left',bw-30);lab(g,q.ln||0,X0+bw-4,Y0-16,cs>9?16:12,'#fff','right');
      if(q.s)X.grille(g,q.s,{x:X0,y:Y0+6,cs:cs*.96});else X.petite(g,q.g||'',X0,Y0+4,cs,q.mort)})}
  function touchesBas(L,W){var w=(W-28-4*8)/5;return ['g','t','p','d','r'].map(function(k,i){return {k:k,x:14+i*(w+8),y:L.by,w:w,h:112}})}
  function dessinB(g,b,on,s){box(g,b.x,b.y+(on?3:0),b.w,b.h,16,on?'#fff':'#1b1815');var x=b.x+b.w/2,y=b.y+b.h/2-10+(on?3:0),c=on?CO.K:'#fff';g.strokeStyle=c;g.fillStyle=c;g.lineWidth=7;g.lineCap='round';g.lineJoin='round';g.beginPath();
    if(b.k==='g'||b.k==='d'){var d=b.k==='g'?-1:1;g.moveTo(x-d*9,y-18);g.lineTo(x+d*10,y);g.lineTo(x-d*9,y+18);g.stroke()}else if(b.k==='t'){g.arc(x,y,17,-.4,4.2);g.stroke();g.beginPath();g.moveTo(x+6,y-19);g.lineTo(x+27,y-15);g.lineTo(x+15,y+2);g.fill()}else if(b.k==='p'){g.moveTo(x,y-20);g.lineTo(x,y+8);g.moveTo(x-13,y-3);g.lineTo(x,y+10);g.lineTo(x+13,y-3);g.moveTo(x-17,y+21);g.lineTo(x+17,y+21);g.stroke()}else if(s.res)X.mini(g,s.res,x,y,15,s.peutR?1:.4);else{g.lineWidth=5;g.strokeRect(x-15,y-15,30,30)}
    lab(g,{g:'Gauche',d:'Droite',t:'Tourner',p:'Poser',r:'Réserve'}[b.k],b.x+b.w/2,b.y+b.h-17,15,on?CO.K:'#bdb4a5','center',b.w-6)}
  function peint(p,g,W,H,nu){g.globalAlpha=1;var s=p.s,l=autres(p),L=place(W,H,l.length),i;X.fond(g,W,H,p.c,p.h);
    if(L.v){box(g,0,0,W,56,0,'#141210');lab(g,p.titre,14,29,18,'#d8d0c1','left',150);var ob=objectif(p);big(g,ob[0],W/2,28,34,'#fff',150);lab(g,ob[1],W/2+86,29,16,'#d8d0c1','left',160);
      X.grille(g,s,L);var y=62;carteN(g,L.dx,y,L.dw,84,'Réserve');if(s.sansR)lab(g,'fermée',L.dx+L.dw/2,y+54,16,'#8d857a');else X.mini(g,s.res,L.dx+L.dw/2,y+54,19,s.peutR?1:.35);y+=94;carteN(g,L.dx,y,L.dw,216,'Suivantes');for(i=0;i<3;i++)X.mini(g,s.q[i],L.dx+L.dw/2,y+62+i*58,i?17:21);y+=226;
      var a=infos(p),h=a.length*40+12;carteN(g,L.dx,y,L.dw,h);a.forEach(function(q,k){lab(g,q[0],L.dx+12,y+27+k*40,15,'#bdb4a5','left');big(g,q[1],L.dx+L.dw-12,y+26+k*40,25,q[2]?'#ff6a4a':'#fff',56,'right')});y+=h+10;
      if(l.length)rivaux(g,l,L.dx-2,y,L.dw+4,820-y);else if(p.L){carteN(g,L.dx,y,L.dw,84);etoiles3(g,p,L.dx,y+32,L.dw)}
      if(p.live)touchesBas(L,W).forEach(function(b){if(b.k==='r'&&s.sansR)g.globalAlpha=.4;dessinB(g,b,p.bt&&p.bt[b.k]>0,s);g.globalAlpha=1});etiquettes(g,s,L.x+185,L.y+150,1)}
    else{carteN(g,L.gx,18,L.gw,108,'Réserve');if(s.sansR)lab(g,'fermée',L.gx+L.gw/2,78,18,'#8d857a');else X.mini(g,s.res,L.gx+L.gw/2,78,23,s.peutR?1:.35);
      ob=objectif(p);var yy=228;carteN(g,L.gx,yy,L.gw,ob[2]==null?92:112,p.salon?'Manche '+p.sn+' / '+p.sN:p.titre);big(g,ob[0],L.gx+L.gw/2,yy+50,42,'#fff',L.gw-20);lab(g,ob[1],L.gx+L.gw/2,yy+(ob[2]==null?77:81),16,'#d8d0c1','center',L.gw-16);if(ob[2]!=null)barre(g,L.gx+14,yy+93,L.gw-28,ob[2]);yy+=(ob[2]==null?92:112)+10;
      a=infos(p);h=a.length*31+14;carteN(g,L.gx,yy,L.gw,h);a.forEach(function(q,k){lab(g,q[0],L.gx+16,yy+24+k*31,16,'#bdb4a5','left');big(g,q[1],L.gx+L.gw-16,yy+23+k*31,23,q[2]?'#ff6a4a':'#fff',84,'right')});
      X.grille(g,s,L);var dn=l.length?3:5;h=l.length?250:366;carteN(g,L.dx,18,L.dw,h,'Suivantes');for(i=0;i<dn;i++)X.mini(g,s.q[i],L.dx+L.dw/2,i?84+i*(l.length?62:64):78,i?(l.length?17:19):l.length?22:26);
      if(!nu){if(p.L){carteN(g,L.dx,18+h+10,L.dw,88);etoiles3(g,p,L.dx,18+h+44,L.dw)}else if(p.rec){carteN(g,L.dx,18+h+10,L.dw,88,'Record');big(g,p.rec,L.dx+L.dw/2,18+h+62,30,CO.Y,L.dw-20)}}
      rivaux(g,l,L.ax,6,L.aw,526);etiquettes(g,s,L.gx+L.gw/2,150,0)}
    if(p.ph==='finit'&&!nu&&p.t>.35){var ok=s.ok;Q.bande(g,W,H,cl((p.t-.35)/.22),ok?p.c:CO.K,ok?(p.r?'Tu gagnes !':s.but?'Réussi !':'Terminé !'):'Perdu',ok?'':s.why==='haut'?'La grille a débordé':s.why==='pieces'?'Plus de pièces':s.why==='temps'?'Le temps est écoulé':'')}
    if(p.salon&&p.ph==='jeu'&&s.fini&&!p.rg)Q.bande(g,W,H,cl(s.goT/.22),CO.K,s.ok?'Fini !':'Éliminé','On attend la fin de la manche');
    if(p.rg){var r0=p.rg[0],m=r0&&r0.id===net.me.id;Q.bande(g,W,H,cl(p.rt/.22),r0?Q.couleur(r0.id):CO.K,m?'Tu gagnes !':r0?r0.n+' gagne !':'Manche finie',p.rg.slice(0,3).map(function(x,i){return x.n+' +'+Math.max(0,p.rg.length>2?3-i:1-i)}).join('   '))}
    if(p.ph==='carte')Q.annonce(g,W,H,{t:p.t,ct:p.ct,c:p.c,titre:p.titre,regle:p.regle,compte:1,motif:function(g){X.fond(g,W,H,p.c,p.t*9)}})}
  function etiquettes(g,s,x,y,v){s.labels.forEach(function(q,i){var tx=Q.trad(q.t).toUpperCase(),a=Math.min(1,q.a*6)*(q.a>1.6?Math.max(0,1-(q.a-1.6)/.5):1),z=Math.round((i?17:24)*q.z*(v?1.3:1));g.globalAlpha=a*(i?.85:1);if(v){g.lineWidth=6;g.strokeStyle='#1b1815';g.lineJoin='round';g.font='400 '+z+'px Anton, Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(tx,x,y+z*.075)}big(g,tx,x,y+(1-U.eo(q.a*5))*14,z,q.c,v?340:178);g.globalAlpha=1;y+=z+9})}

  /* ---------- lancer, finir ---------- */
  function taille(C){var v=Q.droit(),W=v?540:960,H=v?960:540;if(C.W!==W||C.H!==H){C.W=W;C.H=H;C.cv.width=W;C.cv.height=H}}
  function part(C,mk,fin){CC=C;doigts(C);A.lance(C,function(){S=mk();S.fin=fin;if(!S.r)S.s.ev=oreille;taille(C);touches(C)})}
  function touches(C){C.keysText('<kbd>←</kbd><kbd>→</kbd> déplacer · <kbd>↑</kbd> tourner · <kbd>E</kbd> tourner dans l\'autre sens · <kbd>R</kbd> demi-tour · <kbd>↓</kbd> descendre · <kbd>Espace</kbd> poser d\'un coup · <kbd>C</kbd> réserve · au doigt : glisse pour bouger, touche pour tourner, glisse vite vers le bas pour poser')}
  var REG0={lignes:'Remplis des lignes entières pour les effacer',gris:'Fais disparaître toutes les lignes grises du bas',monte:'Une ligne monte quand la barre sous la grille est pleine',etoiles:'Efface les lignes qui ont une étoile',compte:'Tes pièces sont comptées, n\'en gâche pas',gros:'Efface plusieurs lignes avec une seule pièce',nuit:'La grille s\'éteint après chaque pièce, retiens-la',vite:'Le chrono tourne, efface les lignes à temps',sans:'Pas d\'ombre pour viser, et la réserve est fermée',duel:'2 lignes ou plus d\'un coup, et tu en envoies au robot'};
  function mkNiveau(L,o){o=Object.assign({titre:'Niveau '+(L.i+1),c:L.c,L:L,regle:REG0[L.t]},o);if(L.t==='duel'){var p=partie(Object.assign(o,{rn:L.rob,titre:L.rob}));return relie(p,{v:L.v},L.bot)}p=partie(o);p.regle=L.t==='gros'?L.but+', avec une seule pièce'+(L.o.but.n>1?' à chaque fois':''):REG0[L.t];p.s=X.neuf(L.o);return p}
  function etoilesDe(p){var L=p.L;if(!p.s.ok)return 0;return restant(p)[0]}
  function jouerNiveau(C,n){var L=niveau(n);part(C,function(){return mkNiveau(L)},function(p){var s=p.s,c=X.cible(s);A.finNiveau(C,n,etoilesDe(p),Q.stats(L.p3?[[s.pieces,'pièces posées'],[L.p3,'pour 3 étoiles']]:[[Q.duree(s.t),'temps'],[Q.duree(L.t3),'pour 3 étoiles']]),L.t==='duel'?'Efface 2 lignes ou plus d\'un coup pour lui en envoyer':'Tu en étais à '+X.avance(s)+' sur '+c);coins(s)})}
  function coins(s){var c=Math.min(15,Math.floor(s.lignes/10));if(c>0)Q.gagne(c,'lignes à Blocs')}
  function rapide(C,k){var d=A.diff(),D=DIF[d],c=WO[(d*3+k.length)%WO.length].c,b=C.best(cle({marathon:'pts',sprint:'sprint',chrono:'chrono'}[k],d));
    if(k==='bot'){var v0='bot-'+D.id;part(C,function(){return relie(partie({titre:Q.BOT[d],rn:Q.BOT[d],c:D.c,regle:REG0.duel}),{v:Math.max(1,D.v-3)},{pps:D.pps,e:D.e})},function(p){var ok=p.s.ok,v=(C.best(v0)||0)+(ok?1:0);if(ok){C.win();C.best(v0,v);Q.gagne([3,5,8,12][d],Q.BOT[d]+' battu à Blocs')}coins(p.s);A.ecran(C,ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',Q.stats([[p.s.env,'lignes envoyées'],[v,'victoire'+(v>1?'s':'')+' en '+D.n]])+A.liens(),'Revanche',null,ok)});return}
    var o={v:D.v};if(k==='sprint'){o.but={k:'lignes',n:30};o.fixe=1}if(k==='chrono')o.tmax=120;
    part(C,function(){var p=partie({titre:{marathon:'Marathon',sprint:'Sprint',chrono:'2 minutes'}[k],c:c,rec:b?(k==='sprint'?String(b).replace('.',',')+' s':Q.fr(b)):null,regle:{marathon:'Tiens le plus longtemps possible, ça accélère toutes les 10 lignes',sprint:'Efface 30 lignes le plus vite possible',chrono:'2 minutes pour marquer un maximum de points'}[k]});p.s=X.neuf(o);return p},function(p){var s=p.s,nb,K;coins(s);
      if(k==='sprint'){K=cle('sprint',d);var sec=Math.round(s.t*10)/10;nb=s.ok&&C.best(K,sec,true);if(s.ok)C.win();var r=C.best(K);A.ecran(C,s.ok?'30 lignes !':'Perdu à '+s.lignes+' lignes',Q.stats([[String(sec).replace('.',',')+' s','temps'],[s.pieces,'pièces posées']])+Q.record(nb,r?String(r).replace('.',',')+' s':'—')+A.liens(),'Rejouer',null,s.ok);return}
      K=cle(k==='chrono'?'chrono':'pts',d);nb=s.score>0&&C.best(K,s.score);if(s.score>=5000)C.win();A.ecran(C,k==='chrono'&&s.ok?'Temps écoulé !':'Partie terminée',Q.stats([[Q.fr(s.score),'points'],[s.lignes,'lignes'],[s.v,'vitesse']])+Q.record(nb,Q.fr(C.best(K)||0))+A.liens(),'Rejouer',null,!!nb||k==='chrono'&&s.ok)})}
  /* les défis : on va le plus loin possible, chaque manche est un peu plus dure */
  var NMI={gris:'Le nettoyage',monte:'Ça monte',etoiles:'Chasse aux étoiles',nuit:'Dans le noir'};
  function optMini(k){var d=A.diff(),v=DIF[d].v;return k==='gris'?{v:v,fixe:1,gris:[5,8,11,13][d],but:{k:'gris'}}:k==='monte'?{v:v,monte:[12,9,7,5][d]}:k==='etoiles'?{v:v,fixe:1,tmax:180,gris:[6,8,10,12][d],nbE:[5,6,8,10][d],but:{k:'etoiles'}}:{v:v,nuit:1}}
  function valMini(C,k,v){return k==='gris'?v+' pièces':k==='monte'||k==='nuit'?v+' lignes':String(v).replace('.',',')+' s'}
  function mini(C,k){var D=A.dif(),K='m-'+k+'-'+D.id,W0={gris:1,monte:2,etoiles:3,nuit:6}[k];part(C,function(){var p=partie({titre:NMI[k],c:WO[W0].c,regle:{gris:REG0.gris+', en peu de pièces',monte:'Tiens le plus longtemps possible, une ligne monte sans arrêt',etoiles:'Attrape toutes les étoiles en 3 minutes au plus',nuit:REG0.nuit}[k],rec:C.best(K)?valMini(C,k,C.best(K)):null});p.s=X.neuf(optMini(k));return p},function(p){var s=p.s,bas=k==='gris'||k==='etoiles',v=k==='gris'?s.pieces:k==='etoiles'?Math.round(s.t*10)/10:s.lignes,ok=bas?s.ok:s.lignes>0,nb=ok&&C.best(K,v,bas);coins(s);if(nb)Q.gagne(2+A.diff()*2,'record à Blocs');if(bas?s.ok:s.lignes>=20)C.win();
      var r=C.best(K);A.ecran(C,bas&&!s.ok?'Perdu':bas?'Bravo !':s.lignes+' lignes',Q.stats(bas?[[X.avance(s)+' / '+X.cible(s),k==='gris'?'lignes grises':'étoiles'],[k==='gris'?s.pieces:Q.duree(s.t),k==='gris'?'pièces posées':'temps']]:[[Q.duree(s.t),'temps'],[s.pieces,'pièces posées']])+Q.record(nb,r?valMini(C,k,r):'—')+A.liens(),'Rejouer',null,ok&&(bas||!!nb))})}

  /* ---------- démonstrations ---------- */
  function avant(p,n){for(var i=0;i<n&&!p.s.fini;i++)pas(p,1/20)}
  function film(q,x){var p,L,i,n=0;if(q==='niveau'){L=niveau(x);p=mkNiveau(L,{live:false});p.L=null}
    else if(q==='mini'){var d=A.diff();p=partie({live:false,titre:'',c:WO[{gris:1,monte:2,etoiles:3,nuit:6}[x]].c});p.s=X.neuf(Object.assign(optMini(x),{v:1+d*2}));n=x==='gris'||x==='etoiles'?40:260}
    else{i=film.i=(film.i||0)+1;p=partie({live:false,titre:'Blocs',c:WO[(Math.floor(Math.min(NB-1,A.etoiles().length)/PM)+i-1)%WO.length].c});p.s=X.neuf({v:3});n=420}
    p.live=false;p.ph='jeu';p.s.bot={pps:q==='menu'?1.5:1.3,e:0};if(!p.r)p.s.ev=function(){};avant(p,n);var fini=0;p.fin=function(){fini=1};
    return {p:p,pas:function(dt){pas(p,dt);return fini||p.h>70},peint:function(g){if(q==='menu')peint(p,g,960,540,1);else serre(p,g)}}}
  /* petite image : la grille en grand, coupée en haut, avec ce qui change la règle */
  function serre(p,g){var s=p.s,l=autres(p);X.fond(g,960,540,p.c,p.h);if(l.length){X.grille(g,s,{x:200,y:20,cs:25});X.grille(g,p.r,{x:510,y:20,cs:25});return}var cs=43;g.save();g.translate(0,540-20*cs-26);X.grille(g,s,{x:265,y:0,cs:cs});g.restore();if(s.q[0]){box(g,752,40,150,120,18,'rgba(27,24,21,.85)');X.mini(g,s.q[0],827,100,32)}if(s.pmax||s.tmax){box(g,60,40,150,120,18,'rgba(27,24,21,.85)');big(g,s.pmax?s.pmax-s.pieces:Q.duree(s.tmax-s.t),135,88,54,'#fff',130);lab(g,s.pmax?'à poser':'reste',135,138,22,'#bdb4a5')}}

  /* ---------- salon ---------- */
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">',MOD={combat:['Combat','Tes lignes montent chez les autres, le dernier en vie gagne',SV+'<path class="a" d="M4 20h20v10H4z"/><path class="c" d="M40 20h20v10H40z"/><path class="b d" d="M28 4h8v8h-8z"/></svg>'],course:['Course','Le premier à 20 lignes gagne',SV+'<path class="a" d="M4 24h46v6H4z"/><path class="c" d="M4 14h34v6H4z"/><path class="b" d="M4 4h56v6H4z"/></svg>']};
  var OPT=[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},{k:'d',l:'Vitesse',v:DIF.map(function(D,i){return [i,D.n]})}];
  function hote(C,R){HO={R:R,n:0,pts:{},noms:{}};hoteManche(C)}
  function hoteManche(C){var h=HO,ps={};if(net.players.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}h.n++;net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name;ps[p.id]={n:p.name,g:'',sc:0,ln:0,se:0,dead:0}});h.ps=ps;h.out=[];h.ph='j';h.tb=PP.temps();net.all({t:'bl-go',n:h.n,N:h.R.N,m:h.R.m,v:DIF[h.R.d].v,g:Math.floor(Math.random()*1e9),ps:ps,w:Math.floor(Math.random()*WO.length)})}
  function hotePas(C){var h=HO,now=PP.temps();if(!h||!net.isHost)return;var ids=Object.keys(h.ps);
    if(h.ph==='j'){ids.forEach(function(i){if(net.slot(i)<0&&!h.ps[i].dead){h.ps[i].dead=1;h.out.push(i)}});if(now-h.tb>250){h.tb=now;net.all({t:'bl-all',n:h.n,ps:h.ps})}
      var al=ids.filter(function(i){return !h.ps[i].dead}),but=h.R.m==='course'&&al.filter(function(i){return h.ps[i].ln>=20});if(al.length<=(h.R.m==='course'?0:1)||but&&but.length){var l=al.sort(function(a,b){return h.ps[b].ln-h.ps[a].ln}).concat(h.R.m==='course'?h.out.slice().sort(function(a,b){return h.ps[b].ln-h.ps[a].ln}):h.out.slice().reverse()),q=l.length>2?3:1;l.forEach(function(i,k){if(k<q)h.pts[i]+=q-k});h.ph='w';h.t1=now+4500;net.all({t:'bl-end',n:h.n,l:l.map(function(i){return {id:i,n:h.ps[i].n}}),ps:h.ps})}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&net.players.length>1){hoteManche(C);return}h.ph='fin';net.all({t:'bl-fin',pts:h.pts,noms:h.noms})}}
  function etat(p){var s=p.s;p.st=0;net.send({t:'bl-st',n:p.sn,g:X.code(s),ln:s.lignes,se:s.env,dead:s.fini&&!s.ok?1:0})}
  function recoit(C,m,from){CC=C;var h=HO;
    if(net.isHost&&h&&h.ph==='j'&&m.n===h.n&&h.ps[from]){var q=h.ps[from];
      if(m.t==='bl-st'&&!q.dead){q.g=String(m.g).slice(0,200);q.ln=m.ln|0;q.se=m.se|0;if(m.dead){q.dead=1;h.out.push(from)}}
      if(m.t==='bl-atk'&&h.R.m==='combat'){var tg=Object.keys(h.ps).filter(function(i){return i!==from&&!h.ps[i].dead});if(tg.length)net.all({t:'bl-hit',n:h.n,id:tg[Math.floor(Math.random()*tg.length)],a:Math.min(20,m.a|0),by:q.n})}}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='bl-go'&&MOD[m.m]&&m.ps){var M=WO[m.w%WO.length],co=m.m==='course',p=S=partie({salon:1,titre:MOD[m.m][0],regle:co?'Le premier à 20 lignes gagne la manche':'2 lignes ou plus d\'un coup, et tu en envoies chez un autre',c:M.c,ps:m.ps,sn:m.n,sN:m.N,st:0,ct:m.n===1?3.4:2.6});p.s=X.neuf({v:m.v,rnd:X.hasard(m.g),duel:co?0:1,but:co?{k:'lignes',n:20}:null,fixe:co?1:0});p.vv=m.v;p.s.ev=function(e,a){oreille(e,a);if(e==='envoie')net.send({t:'bl-atk',n:p.sn,a:a});if(e==='fin')etat(p)};if(!m.ps[net.me.id])p.s.fini=true;taille(C);doigts(C);touches(C);A.mancheSalon(C);return}
    p=S;if(!p||!p.salon)return;
    if(m.n===p.sn){if(m.t==='bl-all')p.ps=m.ps;if(m.t==='bl-hit'&&m.id===net.me.id&&!p.s.fini){p.s.pend=Math.min(20,p.s.pend+m.a);PP.sfx.play('tick')}
      if(m.t==='bl-end'){p.ps=m.ps;p.rg=m.l;p.rt=0;if(!p.s.fini){p.s.fini=true;p.s.ok=true;p.s.cur=null}PP.sfx.play(m.l[0]&&m.l[0].id===net.me.id?'win':'hit')}}
    if(m.t==='bl-fin'){HO=null;S=null;var l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=!ega&&l[0]===net.me.id;if(ga)C.win();if(net.isHost){var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      A.attente(C,ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' point'+(m.pts[i]>1?'s':'')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit')}}
  /* en combat la vitesse monte aussi avec le temps, pour qu'une manche finisse toujours */
  function pasSalon(p,dt){if(p.rg)p.rt+=dt;if(p.ph!=='jeu')return;if((p.st+=dt)>.25&&!p.s.fini)etat(p);if(p.s.duel){var v=Math.min(16,p.vv+Math.floor(p.s.t/30));if(v>p.s.v0){p.s.v0=v;if(v>p.s.v)p.s.v=v}}}

  /* ---------- doigt, clavier ---------- */
  function joueur(){return S&&S.live&&S.ph==='jeu'&&!S.s.fini?S.s:null}
  /* au doigt : glisser pour bouger, toucher pour tourner, glisser vite vers le bas pour poser, vers le haut pour la réserve. En vertical, des boutons aussi */
  function doigts(C){var cv=C.cv;if(cv._bl)return;cv._bl=1;var T={};
    function pos(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*C.W,y:(e.clientY-r.top)/r.height*C.H,t:performance.now()}}
    cv.addEventListener('pointerdown',function(e){if(PP.cur()!==ID||e.pointerType==='mouse'||!S||!C.running)return;e.preventDefault();var p=pos(e),s=joueur(),b=null;if(C.H>C.W)touchesBas(place(C.W,C.H,0),C.W).forEach(function(q){if(p.x>=q.x-4&&p.x<=q.x+q.w+4&&p.y>=q.y-6)b=q.k});
      if(!s){if(S.ph==='carte')passe();return}S.bt=S.bt||{};if(b){try{cv.setPointerCapture(e.pointerId)}catch(x){}S.bt[b]=1;T[e.pointerId]={b:b};if(b==='g')X.fleche(s,-1);if(b==='d')X.fleche(s,1);if(b==='t')X.tourne(s,1);if(b==='p')X.tombe(s);if(b==='r')X.reserve(s);return}
      T[e.pointerId]={x0:p.x,y0:p.y,x:p.x,y:p.y,t:p.t,cur:s.cur}});
    cv.addEventListener('pointermove',function(e){var q=T[e.pointerId],s=joueur();if(!q||q.b||!s)return;var p=pos(e),cs=C.H>C.W?37:24.4,k=cs*.95;if(q.cur!==s.cur){q.cur=s.cur;q.y=p.y;q.x=p.x;q.y0=p.y;q.t=p.t;q.m=1}while(Math.abs(p.x-q.x)>=k){var d=p.x>q.x?1:-1;X.bouge(s,d);q.x+=d*k;q.m=1}while(p.y-q.y>=k&&p.t-q.t>130){X.descend(s);q.y+=k;q.m=1}});
    function fin(e){var q=T[e.pointerId],s=joueur();delete T[e.pointerId];if(!q)return;if(q.b){if(S&&S.bt)S.bt[q.b]=0;if(S&&S.s){if(q.b==='g')S.s.keys.g=0;if(q.b==='d')S.s.keys.d=0}return}if(!s||e.type!=='pointerup')return;var p=pos(e),dt=p.t-q.t,dy=p.y-q.y0,dx=p.x-q.x0;if(dy>45&&dt<240&&dy>Math.abs(dx)*1.4)X.tombe(s);else if(dy<-45&&dt<300&&-dy>Math.abs(dx)*1.4)X.reserve(s);else if(!q.m&&dt<300&&Math.hypot(dx,dy)<22)X.tourne(s,p.x<C.W*.12?-1:1)}
    ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,fin)})}
  function passe(){if(S&&S.ph==='carte'&&!S.salon&&S.t>.4){S.ct=Math.min(S.ct,S.t+.15);S.compte=0}}
  function pieces(l){return '<svg class="ic-bl" viewBox="0 0 32 28" aria-hidden="true">'+l+'</svg>'}
  function rc(x,y,c){return '<rect x="'+x+'" y="'+y+'" width="6.400" height="6.400" rx="1.2"'+(c||'')+'/>'}
  var ICO={marathon:pieces('<g>'+rc(2,20.8)+rc(9.2,20.8)+rc(23.6,20.8)+rc(2,13.6)+rc(23.6,13.6)+'</g><g class="t">'+rc(16.4,20.8)+rc(16.4,13.6)+rc(16.4,6.4)+rc(9.2,13.6)+'</g>'),sprint:pieces([0,1,2,3].map(function(i){return '<g class="l" style="--i:'+i+'"><rect x="2" y="'+(1.500+i*6.7)+'" width="28" height="5.200" rx="1.4"/></g>'}).join('')),chrono:pieces('<path fill-rule="evenodd" d="M13 0h6v3h-1.500v1.600A11.500 11.500 0 1 1 14.500 4.600V3H13zM16 7.300a8.600 8.600 0 1 0 0 17.200 8.600 8.600 0 0 0 0-17.200z"/><g style="transform:translateY(1.900px)"><path class="r" d="M14.800 14V8.500h2.400V14a1.200 1.200 0 0 1-2.400 0z"/></g>'),bot:Q.ICO.bot};
  A=Q({id:ID,nom:'Blocs',px:'bl',dif:DIF,pm:PM,mondes:PMON,niveau:niveau,cols:4,
    cartes:[{k:'marathon',n:'Marathon',d:'Ça accélère toutes les 10 lignes',ico:ICO.marathon},{k:'sprint',n:'Sprint',d:'30 lignes, le plus vite possible',ico:ICO.sprint},{k:'chrono',n:'2 minutes',d:'Un maximum de points',ico:ICO.chrono},{k:'bot',n:'Contre le robot',d:'Tes lignes montent dans sa grille',ico:ICO.bot}],
    recs:function(C){var d=A?A.diff():0,m=C.best(cle('pts',d)),s=C.best(cle('sprint',d)),c=C.best(cle('chrono',d)),v=C.best('bot-'+DIF[d].id);return {marathon:m?'Record : '+Q.fr(m)+' points':'',sprint:s?'Record : '+String(s).replace('.',',')+' s':'',chrono:c?'Record : '+Q.fr(c)+' points':'',bot:v?v+' victoire'+(v>1?'s':''):'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'gris',n:'Le nettoyage',d:'Efface toutes les lignes grises en peu de pièces'},{k:'monte',n:'Ça monte',d:'Une ligne monte sans arrêt, tiens bon'},{k:'etoiles',n:'Chasse aux étoiles',d:'Attrape-les toutes, le plus vite possible'},{k:'nuit',n:'Dans le noir',d:'La grille s\'éteint, retiens où sont tes pièces'}],
    rec:function(C,k){var r=C.best('m-'+k+'-'+A.dif().id);return r?'Record : '+valMini(C,k,r):'Pas encore joué'},
    film:film,jouer:jouerNiveau,rapide:rapide,mini:mini,vide:function(){S=null;HO=null},recoit:recoit,
    regle:'<p>Tourne les pièces et range-les pour remplir des lignes entières : elles disparaissent. Si les pièces arrivent en haut, c\'est perdu. L\'ombre montre où la pièce va se poser, et la réserve garde une pièce pour plus tard.</p><p>Plusieurs lignes d\'un coup rapportent beaucoup plus, et dans un duel elles montent dans la grille de l\'autre. Tu gagnes 1 zgegcoin toutes les 10 lignes.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Blocs. On joue de 2 à 8, en combat ou en course.</p>',
    salon:{titre:'Blocs entre potes',modes:MOD,opts:OPT,reg:{m:'combat',N:3,d:0},lance:hote}});
  A.def({
    key:function(C,c,d,e){var p=S;if(!p||e&&(e.ctrlKey||e.metaKey)&&!/^Control/.test(c))return;var s=p.s,g=c==='ArrowLeft'||c==='KeyA',r=c==='ArrowRight'||c==='KeyD',b=c==='ArrowDown'||c==='KeyS';if(!s)return;
      if(!d){if(g)s.keys.g=0;if(r)s.keys.d=0;if(b)s.keys.b=0;return}if(!C.running)return;if(p.ph==='carte'){if(c==='Space'||c==='Enter')passe();if(b)s.keys.b=0;return}if(!joueur())return;
      if(g)X.fleche(s,-1);else if(r)X.fleche(s,1);else if(b)s.keys.b=1;else if(c==='ArrowUp'||c==='KeyW'||c==='KeyX')X.tourne(s,1);else if(c==='ControlLeft'||c==='ControlRight'||c==='KeyE')X.tourne(s,-1);else if(c==='KeyR')X.tourne(s,2);else if(c==='Space')X.tombe(s);else if(c==='KeyC'||c==='ShiftLeft'||c==='ShiftRight')X.reserve(s)},
    mouse:function(C,t){if(t==='down')passe()},
    step:function(C,dt){if(S){taille(C);pas(S,dt);if(S&&S.salon)pasSalon(S,dt)}if(HO)hotePas(C)},
    draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;if(S)peint(S,C.g,C.W,C.H);else X.fond(C.g,C.W,C.H,'#1b1815',0)}});
  PP.blocs={etat:function(){return S},hote:function(){return HO},niveau:niveau,mkNiveau:mkNiveau,film:film,peint:peint,pas:pas,NB:NB,partie:partie};
})();
