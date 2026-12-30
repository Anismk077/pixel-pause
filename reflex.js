/* Pixel Pause — Réflexes (refait le 30/12/2026).
   13 mini-jeux (reflex-jeux.js) joués de plusieurs façons :
   - Parcours : 12 mondes de 10 niveaux (table WO), le 10e est un duel contre un robot dont on voit la souris ;
   - Partie rapide (4 difficultés) : 10 manches mélangées, survie, contre le robot, 2 joueurs sur le même clavier ;
   - chaque mini-jeu tout seul, avec un record par difficulté ;
   - en salon : tout le monde voit la même manche et la souris des autres (souris.js), le premier qui clique juste gagne la manche.
   Chaque partie commence par 3, 2, 1. Chaque manche : carte d'annonce, jeu, résultat, avec une transition entre chaque.
   En salon, le chef choisit les manches et désigne le gagnant ; chacun mesure son temps chez lui (une connexion lente ne fait pas perdre). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var X=window.PP_REFLEX,J=X.J,U=X.u,CO=X.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,bo=U.bo,eo=U.eo,$=PP.$,esc=PP.esc,net=PP.net,ID='reflex',W=960,H=540;
  var DIF=[{id:'facile',n:'Facile',d:.08,c:'#1f9d5a',t:'Du temps pour réagir, aucun piège',bot:[1.95,.16]},{id:'solo',n:'Normal',d:.4,c:'#2b6fb8',t:'Ça accélère, avec quelques pièges',bot:[1.4,.1]},{id:'dur',n:'Difficile',d:.7,c:'#b8690c',t:'Cibles qui bougent, pièges, règles inversées',bot:[1.08,.06]},{id:'extreme',n:'Extrême',d:1,c:'#c42a12',t:'Tout va très vite, le moindre doute et c\'est raté',bot:[.84,.03]}];
  var BOT=['Bidule','Turbine','Méga-Bit','Le Patron'];
  var CJ=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'];
  /* les mondes : 2 mini-jeux (j) et 10 niveaux (l). Une lettre = la sorte de niveau, une 2e lettre = une surprise (TW).
     a, b : un mini-jeu · m : les deux · x : avec les anciens · v : turbo · s : une seule vie · r : rafale · e : série à la suite · p : petit duel · D : duel du monde */
  var WO=[{n:'Échauffement',j:['signal','cible'],c:'#1f9d5a',l:'a b m bP s bB r v e D'},{n:'Bon œil',j:['intrus','couleur'],c:'#8a4bd8',l:'a b m bE r x aG e p D'},{n:'Main sûre',j:['aiguille','mille'],c:'#0d8f98',l:'a b bB m s xN v aT p D'},
    {n:'Sang-froid',j:['jumeaux','fleche'],c:'#2b6fb8',l:'a b x e m bT r s xP D'},{n:'Tête bien faite',j:['calcul','ordre'],c:'#c07a00',l:'a b m bN s x bB p e D'},{n:'Mains d\'or',j:['lampes','chute'],c:'#c42a12',l:'a b bE r aN x v sG p D'},
    {n:'Départ canon',j:['taupe','fleche'],c:'#a8481f',l:'a b aE s bI xT r e xN D'},{n:'La chasse',j:['cible','taupe'],c:'#c2367f',l:'aI b sB m aN p bT v xG D'},{n:'Détective',j:['intrus','calcul'],c:'#4a4fb0',l:'a bT r aN s xE e bG v D'},
    {n:'Méninges',j:['couleur','ordre'],c:'#c9476a',l:'aE b m bI xN s p aB r D'},{n:'Mécanique',j:['mille','chute'],c:'#5b6b7a',l:'a bI v aT xG s rE e xI D'},{n:'Légende',j:['jumeaux','lampes'],c:'#6f4a2f',l:'aB bN xT rP sG bI e xN p D'}],PM=10,NB=WO.length*PM;
  var ROB=['Bidule','Zinzin','Ressort','Turbine','Boulon','Cobalt','Fusible','Pixel-X','Méga-Bit','Titan','Ultra-Bit','Le Patron'];
  /* les surprises : [nom, règle, temps en plus, mini-jeux où elle marche (rien = tous)] */
  var VISE=['cible','mille','intrus','couleur','taupe','calcul','ordre','lampes','chute'],TW={P:['Petit écran','L\'image est toute petite',1.1],B:['Ça bouge','L\'image se promène, suis-la',1.25],T:['Ça tangue','L\'image penche d\'un côté puis de l\'autre',1.15],E:['Tête en bas','Toute l\'image est à l\'envers',1.2,['couleur','taupe','chute']],
    N:['Dans le noir','Ta souris est la lampe, cherche',1.75,VISE],G:['Nuages','Des nuages passent devant l\'image',1.4,VISE.concat('jumeaux')],I:['Souris folle','Ta souris part dans l\'autre sens',1.8,VISE.concat('fleche')]};
  var DUO=['signal','aiguille','jumeaux','fleche'];
  /* Dans le mille en 1 contre 1 : reflex-mille.js. HM : l'arbitre, chez le chef du salon */
  var MI=window.PP_MILLE(X,{bruit:bruit,secoue:secoue,eclats:eclats,poussiere:poussiere,carte:carte,bande:bande,fleche:fleche,rt:rt}),HM=null;
  var S=null,CC=null,diff=Math.min(3,PP.store('rx-dif')||0),panneau='menu',HO=null,REG={N:10,d:1,off:{},j:0},demo=null;
  function sfx(n){PP.sfx.play(n)}
  function fr(v){return (+v).toLocaleString('fr-FR')}
  function tactile(){return document.body.classList.contains('pp-touch')||matchMedia('(pointer:coarse)').matches}

  /* ---------- niveaux du parcours ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,k=WO[w].l.split(' ')[i],t=k[1]||'',a=WO[w].j,vus=a.slice(),q,L;k=k[0];for(q=0;q<w;q++)WO[q].j.forEach(function(g){if(vus.indexOf(g)<0)vus.push(g)});
    if((t==='N'||t==='I')&&tactile())t='B'; /* au doigt il n'y a pas de souris à cacher ni à inverser */
    var d=.03+w*.076+i*.006,U1=k==='a'?[a[0]]:k==='b'?[a[1]]:/[mre]/.test(k)?a.slice():vus,N={a:5+(w>4),b:5+(w>4),m:6+(w>>2),x:8+(w>5)*2,v:10,s:5+(w>>2),r:15}[k];
    if(t&&TW[t][3])U1=U1.filter(function(g){return TW[t][3].indexOf(g)>=0});
    L={w:w,i:i,k:k,tw:t,g:U1,N:N,d:d,vies:3,plus:t?TW[t][1]:'',but:N+' manches, 3 vies',e:['Garde au moins une vie','Une erreur au plus','Aucune erreur, et rapide']};
    if(k==='a'||k==='b')L.n=t?TW[t][0]:J[U1[0]].n;
    if(k==='m')L.n='Les deux mélangés';if(k==='x')L.n='Avec les anciens';
    if(k==='v'){L.n='Turbo';L.turbo=1;L.d=d+.08;L.mot='Turbo : moins de temps';L.but=N+' manches avec moins de temps, 3 vies'}
    if(k==='s'){L.n='Sans faute';L.vies=1;L.mot='Une seule vie';L.but=N+' manches, une seule vie';L.e=['Finis sans une seule erreur','Sans erreur et rapide','Sans erreur et très rapide']}
    if(k==='r'){L.n='Rafale';L.rafale=1;L.mot='Rafale : ça enchaîne';L.but=N+' manches très rapides, 3 vies'}
    if(k==='e'){L.n='La série';L.serie=5+(w>>2);L.N=L.serie*2+4;L.mot='Une erreur remet la série à zéro';L.but='Réussis '+L.serie+' manches d\'affilée';L.e=['Réussis la série','Une seule erreur en route','Du premier coup']}
    if(k==='p'){L.n='Petit duel';L.duel=3;L.rob='Puce';L.f=2-w*.095;L.er=.16-w*.01;L.but='Gagne 3 manches avant le robot';L.e=['Gagne le duel','Laisse-lui 1 point au plus','Ne lui laisse aucun point']}
    if(k==='D'){L.boss=1;L.duel=5;L.rob=ROB[w];L.n='Duel : '+ROB[w];L.f=2.1-w*.11;L.er=.14-w*.01;L.but='Gagne 5 manches avant le robot';L.e=['Gagne le duel','Laisse-lui 3 points au plus','Laisse-lui 1 point au plus']}
    return L}
  /* une étoile par caractère : la liste s'allonge avec le parcours, les anciennes étoiles restent à leur place */
  function etoiles(){var s=PP.text('rx-p');return /^[1-3]*$/.test(s)?s.slice(0,NB):''}
  function total(){var t=0;etoiles().split('').forEach(function(x){t+=+x});return t}

  /* ---------- les surprises : l'image est réduite, penchée ou retournée (mat), ou quelque chose passe devant ---------- */
  function mat(tw,t,d){d=cl(d||0);return tw==='E'?{k:1,a:Math.PI,x:480,y:298}:tw==='P'?{k:.56-.1*d,a:0,x:480,y:298}:tw==='B'?{k:.62,a:0,x:480+Math.sin(t*(.8+d*.6))*165,y:298+Math.sin(t*(1.3+d*.7)+1)*82}:tw==='T'?{k:.72,a:Math.sin(t*(1.1+d*.6))*(.24+.2*d),x:480,y:298}:null}
  function vers(m,x,y){if(!m)return [x,y];var c=Math.cos(m.a)*m.k,s=Math.sin(m.a)*m.k;x-=480;y-=298;return [m.x+c*x-s*y,m.y+s*x+c*y]}
  function depuis(m,x,y){if(!m)return [x,y];var c=Math.cos(m.a)/m.k,s=Math.sin(m.a)/m.k;x-=m.x;y-=m.y;return [480+c*x+s*y,298-s*x+c*y]}
  function terrain(g,j,o,t,tw,tt,d){var m=mat(tw,tt,d);g.save();if(m){if(m.k<1){g.fillStyle='#1d1a17';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.035)';for(var i=-3;i<14;i+=2){g.beginPath();g.moveTo(i*90,H);g.lineTo(i*90+90,H);g.lineTo(i*90+390,0);g.lineTo(i*90+300,0);g.fill()}}
      g.translate(m.x,m.y);g.rotate(m.a);g.scale(m.k,m.k);g.translate(-480,-298);if(m.k<1)box(g,-12,44,W+24,H-32,20,j.c);g.beginPath();g.rect(0,56,W,H-56);g.clip()}j.draw(g,o,t);g.restore()}
  /* ce qui passe devant : le noir (la souris éclaire) ou les nuages. al : 1 = caché, 0 = on voit tout */
  function voile(g,tw,tt,d,x,y,al){if(al<=0)return;g.save();g.globalAlpha=al;
    if(tw==='N'){var r=125-35*cl(d),G=g.createRadialGradient(x,y,r*.7,x,y,r);G.addColorStop(0,'rgba(14,12,10,0)');G.addColorStop(1,'rgba(14,12,10,.985)');g.fillStyle=G;g.fillRect(0,0,W,H)}
    if(tw==='G')for(var i=0;i<6;i++){var v=(95+i%3*38)*(i%2?-1:1),L=1420,cx=(((i*517+tt*v)%L)+L)%L-230,cy=132+(i*151)%370;[['rgba(60,80,110,.22)',9],['#f4f7fb',0]].forEach(function(c){g.fillStyle=c[0];g.beginPath();g.arc(cx-66,cy+12+c[1],44,0,7);g.arc(cx-14,cy-16+c[1],62,0,7);g.arc(cx+56,cy+4+c[1],50,0,7);g.rect(cx-66,cy+10+c[1],122,46);g.fill()})}
    g.restore()}

  /* ---------- une partie ---------- */
  /* o : m (mode), N (manches), d (difficulté), g (mini-jeux possibles) */
  function partie(o){var s={m:o.m,N:o.N,d:o.d,g:o.g,L:o.L,n:0,ph:'attente',t:0,vies:3,tz:0,suite:0,px:480,py:300,log:[],pts:[0,0],parts:[],mots:[],res:null,q:X.rng((Math.random()*1e9)|0),live:o.live!==false,last:performance.now(),der:'',x:480,y:300};for(var k in o)s[k]=o[k];return s}
  function pige(s){var l=s.g.length>1?s.g.filter(function(x){return x!==s.der}):s.g;if(!s.sac||!s.sac.length)s.sac=U.mel(s.q,s.g);for(var i=0;i<s.sac.length;i++)if(l.indexOf(s.sac[i])>=0)return s.sac.splice(i,1)[0];return l[Math.floor(s.q()*l.length)]}
  /* le temps de lire : une règle jamais vue dans la partie reste affichée selon sa longueur, ensuite c'est un simple rappel */
  function lire(vu,g,d,der,vite){var r=J[g].r(d),neuf=!vu[r];vu[r]=1;return neuf?Math.min(3.6,1.8+r.length*.036):g===der?1.1:vite?Math.max(1.2,2.1-vite*.03):2.1}
  function dureeCarte(s,g,d){if(s.m==='demo')return 1.1;if(s.L&&s.L.rafale&&s.vu&&s.vu[J[g].r(d)])return .6;var c=lire(s.vu=s.vu||{},g,d,s.der,s.m==='survie'?s.n:0);return s.n===1&&s.live?3:s.m==='seul'?.6:c}
  function manche(s,M){s.n=M?M.n:s.n+1;var g=M?M.g:pige(s),d=M?M.d:s.m==='survie'?Math.min(1.2,s.d+(s.n-1)*.035):s.d;s.dep=M?s.n===1||!!M.depart:s.n===1&&s.live;s.ct=M?(s.dep?3:cl((+M.ct||2.1)/4)*4):dureeCarte(s,g,d);
    s.vieux=s.o?[s.J,s.o,s.fige||0]:null;s.o=X.manche(g,M?M.s:Math.floor(s.q()*1e9),d);if(s.L&&s.L.turbo)s.o.lim=Math.max(s.o.par*1.3/1000,s.o.lim*.8);if(s.tw){s.o.lim*=TW[s.tw][2];s.o.par=Math.round(s.o.par*TW[s.tw][2])}s.J=J[g];var avant=s.regle;s.regle=s.J.r(d);s.meme=g===s.der&&s.n>1&&avant===s.regle;s.der=g;s.ph='carte';s.t=0;s.res=null;s.envoye=null;s.gel=0;s.croix=null;s.b=0;s.iris=[s.x,s.y];s.kill=null;
    if(s.bot){var b=s.bot;b.o=X.manche(g,s.o.graine,d);b.mort=false;b.fait=false;var par=s.o.par*b.f*(.82+s.q()*.42);b.rate=s.q()<b.e;b.t1=s.o.t0+(J[g].any?par:Math.max(.2,par/1000*.42)*1000)/1000;b.pas=(par/1000)/Math.max(1,s.o.n||1);b.fin=s.o.t0+par/1000;b.k=0;b.dx=(s.q()-.5)*.8;b.dy=(s.q()-.5)*.8;if(g==='aiguille')b.fin=s.o.t0+Math.min(1.9*s.o.hw,(.4+s.q()*1.2)*s.o.hw)/s.o.w+(s.q()<.35*b.f/2?2*Math.PI/s.o.w:0)}}
  function rt(s){return s.t+(s.ph==='jeu'&&s.live?Math.min(.25,(performance.now()-s.last)/1000):0)}
  function note(ms,par){var q=ms/par;return q<.72?['FOUDROYANT','#3fe09a']:q<.9?['ÉCLAIR','#7fd4ff']:q<1.15?['RAPIDE',CO.Y]:q<1.6?['BIEN',CO.P]:['UN PEU LENT','#ff9a5a']}
  function eclats(s,x,y,c,n){if(window.PP_LEGER)n=n>>1;for(var i=0;i<n;i++){var a=Math.random()*6.283,v=140+Math.random()*420;s.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:1,c:c,s:3+Math.random()*6,k:Math.random()*6})}}
  function bruit(s,n){if(s.live)sfx(n)}
  function secoue(s,k){if(s.live&&CC)CC.shake(k)}

  /* quelqu'un a cliqué (ou appuyé) pendant une manche. qui : 0 = moi (ou J1), 1 = J2 */
  function joue(s,x,y,touche,qui){if(s.ph!=='jeu'||s.envoye)return;var t=rt(s),o=s.o,j=s.J;if(s.gel>t)return;if(t>o.t0+o.lim+.05)return;
    var m=s.tw?mat(s.tw,s.t,s.d):null,v=m&&!touche?depuis(m,x,y):[x,y],r=touche&&!j.keys?(j.any?j.hit(o,t):0):j.hit(o,t,v[0],v[1],touche);if(!r)return;
    if(touche){var c=j.but(o,t);v=vers(m,c.x,c.y);x=v[0];y=v[1]}
    s.x=x;s.y=y;if(r===2){bruit(s,'eat');eclats(s,x,y,CO.Y,8);return}
    if(r===-2){s.gel=t+.35;s.croix=[x,y,s.t];bruit(s,'hurt');return}
    var ms=Math.max(1,Math.round((t-o.t0)*1000)),tot=t<o.t0;
    if(s.m==='salon'){s.envoye={ok:r>0,ms:r>0?ms:-1,tot:tot,t:s.t};if(r>0){bruit(s,'pickup');eclats(s,x,y,couleur(net.me.id),26)}else{bruit(s,'hurt');secoue(s,8)}net.send({t:'rf-h',n:s.n,ms:r>0?ms:-1});return}
    if(s.m==='duo'){fin(s,r>0?qui:1-qui,r>0?ms:0,r>0?'':tot?'trop tôt':'raté',qui);return}
    if(s.bot){fin(s,r>0?0:1,r>0?ms:0,r>0?'':tot?'trop tôt':'raté',0);return}
    solo(s,r>0,ms,tot?'TROP TÔT !':'RATÉ !')}
  function solo(s,ok,ms,why){s.log.push(ok?{ms:ms,par:s.o.par,g:s.o.g}:{ms:-1,par:s.o.par,g:s.o.g});s.res={ok:ok,ms:ms,why:why,g:ok?note(ms,s.o.par):null};s.ph='bilan';s.fige=s.t;s.t=0;s.dur=s.m==='seul'?1.15:s.m==='survie'?.8:ok?s.L&&s.L.rafale?.55:1.15:1.6;if(ok)s.suite++;else s.suite=0;
    if(ok){eclats(s,s.x,s.y,s.res.g[1],34);bruit(s,'pickup')}else{if(s.m!=='seul'&&s.m!=='demo'&&!(s.L&&s.L.serie))s.vies--;bruit(s,'lose');secoue(s,10);s.dur=Math.max(s.dur,1.25)}}
  /* manche à deux (robot ou même clavier) : w = qui marque (-1 personne) */
  function fin(s,w,ms,why,qui){if(w>=0)s.pts[w]++;s.res={w:w,ms:ms,why:why,qui:qui,ok:w===0};s.log.push({w:w,ms:w===0&&ms?ms:-1,par:s.o.par});s.ph='bilan';s.fige=s.t;s.t=0;s.dur=1.5;var c=w<0?'#8a8378':camp(s,w);if(ms)eclats(s,s.x,s.y,c,34);
    bruit(s,w<0?'tick':s.m==='duo'||w===0?'pickup':'hurt');if(s.bot&&w===1)secoue(s,6)}
  function camp(s,i){return s.m==='duo'?[CO.R,CO.B][i]:[CO.R,'#5b6270'][i]}
  function nomC(s,i){return s.m==='duo'?['J1','J2'][i]:['Toi',s.bot.n][i]}
  function fini(s){if(s.L&&s.L.serie)return s.suite>=s.L.serie||s.N-s.n<s.L.serie-s.suite;if(s.m==='survie')return s.vies<=0;if(s.m==='duo'||s.bot)return Math.max(s.pts[0],s.pts[1])>=s.but;if(s.m==='niv'||s.m==='mix')return s.vies<=0||s.n>=s.N;return s.n>=s.N}

  function poussiere(s,dt){for(var i=s.parts.length-1;i>=0;i--){var p=s.parts[i];p.t-=dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=700*dt;if(p.t<=0)s.parts.splice(i,1)}}
  function pas(s,dt){if(s.m==='mille'){MI.pas(s,dt);return}s.t+=dt;s.tz+=dt;var i;poussiere(s,dt);
    if(s.pv)for(i in s.pv)s.pv[i]+=((s.pts[i]||0)-s.pv[i])*Math.min(1,dt*8);
    if(s.ph==='carte'){if(s.dep){var r=3-Math.floor(s.t);if(r!==s.cd&&r>0){s.cd=r;bruit(s,'count')}}if(s.t>=s.ct){s.cd=0;s.ph='jeu';s.t=0;s.son=0;if(s.dep)bruit(s,'go')}return}
    if(s.ph==='jeu'){var o=s.o;if(!s.son&&s.t>=o.t0){s.son=1;bruit(s,'tick')}if(s.J.faux){var f=s.J.faux(o,s.t);if(f&&f!==s.fx&&s.o.d>.6)bruit(s,'tick');s.fx=f}
      if(s.bot&&!s.envoye)botPas(s,dt);if(s.ph!=='jeu')return;
      if(s.m!=='salon'&&s.t>o.t0+o.lim){if(s.m==='duo'||s.bot)fin(s,-1,0,'personne',0);else solo(s,false,-1,'TROP LENT !')}return}
    if(s.ph==='bilan'&&s.m!=='salon'&&s.t>=s.dur){if(fini(s)){s.ph='fini';if(s.fin)s.fin(s)}else manche(s)}}
  /* le robot : sa souris va vers la cible, il clique quand son temps est venu */
  function botPas(s,dt){var b=s.bot,o=b.o,j=s.J,t=s.t;if(b.mort||b.fait)return;var c=j.but(o,t),q=c.r||40,etapes=o.n&&(o.g==='ordre'||o.g==='lampes');if(t>=o.t0+Math.min(.16,b.pas*.3)||j.any){var tx=c.x+b.dx*q*.7,ty=c.y+b.dy*q*.7,k=1-Math.exp(-dt*(b.f<1.2?17:11));b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k}
      else{b.x+=(480+Math.sin(t*2.1)*60-b.x)*dt*3;b.y+=(300+Math.cos(t*1.7)*40-b.y)*dt*3}
    var quand=etapes?o.t0+b.pas*(b.k+1):b.fin;if(t<quand)return;
    if(b.rate){b.mort=true;b.clic=s.clk||0;s.mots.push({x:b.x,y:b.y-26,t:1.2,s:b.n+' rate !',c:'#5b6270'});return}
    var r=j.any?1:j.hit(o,t,c.x,c.y);b.ct=.35;if(s.m==='demo'){joue(s,c.x,c.y,null,0);b.k++;return}
    if(r===2){b.k++;return}b.x=c.x+b.dx*q*.5;b.y=c.y+b.dy*q*.5;b.fait=true;s.x=b.x;s.y=b.y;fin(s,1,Math.round((t-o.t0)*1000),'',1)}

  /* ---------- dessin ---------- */
  function coeur(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.8,-s*1.3,0,-s*.45);g.bezierCurveTo(s*.8,-s*1.3,s*1.7,-s*.1,0,s*.95);g.fill();g.restore()}
  function fleche(g,x,y,c,n){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.lineTo(20,12);g.lineTo(11,14);g.lineTo(6.5,22);g.closePath();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=2.4;g.lineJoin='round';g.stroke();g.fill();if(n){g.font='600 14px "Inter Tight", system-ui, sans-serif';var w=g.measureText(n).width+16;box(g,17,20,w,23,8,c);lab(g,n,17+w/2,32,14,'#fff')}g.restore()}
  function couleur(id){return CJ[Math.max(0,net.slot(id))%CJ.length]}
  function haut(s,g){if(s.m==='demo')return;g.fillStyle=CO.K;g.fillRect(0,0,W,56);var i,x;
    if(s.m==='salon'){var l=joueurs(s),w=Math.min(176,(W-150)/Math.max(1,l.length));l.forEach(function(p,i){var c=couleur(p.id),x=12+i*w,me=p.id===net.me.id,mort=s.rat&&s.rat[p.id];g.globalAlpha=mort?.4:1;box(g,x,9,w-8,38,9,me?c:'#2a2622');box(g,x,9,7,38,3.5,c);lab(g,p.n,x+17,29,15,'#fff','left',w-62);big(g,Math.round(s.pv&&s.pv[p.id]||0),x+w-24,28,25,me?'#fff':CO.Y);g.globalAlpha=1});
      lab(g,s.tb?'Balle de match':'Manche '+s.n+' / '+s.N,W-14,29,17,CO.P,'right');return}
    if(s.m==='duo'||s.bot&&s.m!=='demo'){[0,1].forEach(function(k){var d=k?-1:1,x0=k?W-16:16,c=camp(s,k);lab(g,nomC(s,k)+(s.m==='duo'?(k?' · L':' · A'):''),x0,29,18,CO.P,k?'right':'left',150);for(var i=0;i<s.but;i++){var x=x0+d*(176+i*27);circ(g,x,28,9,i<s.pts[k]?c:'#3a342c');if(i<s.pts[k])ring(g,x,28,9,'#fff',2)}});
      big(g,s.pts[0]+' – '+s.pts[1],480,28,34,CO.P);return}
    lab(g,s.J?s.J.n:'',16,29,18,CO.P,'left',220);
    if(s.m==='survie')big(g,'MANCHE '+s.n,480,28,30,CO.P);
    else if(s.L&&s.L.serie){var q=s.L.serie;for(i=0;i<q;i++){x=480+(i-(q-1)/2)*38;circ(g,x,28,13,i<s.suite?'#3fe09a':'#3a342c');lab(g,i+1,x,29,14,i<s.suite?CO.K:'#8d857a')}lab(g,'Essai '+Math.min(s.N,s.n)+' / '+s.N,W-16,29,16,CO.P,'right');return}
    else{var n=s.N,e=Math.min(30,360/n);for(i=0;i<n;i++){x=480+(i-(n-1)/2)*e;var v=s.log[i];if(!v){circ(g,x,28,i===s.log.length?7:5,i===s.log.length?CO.P:'#4a443c')}else if(v.ms<0){g.strokeStyle='#ff6a4a';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x-6,22);g.lineTo(x+6,34);g.moveTo(x+6,22);g.lineTo(x-6,34);g.stroke()}else circ(g,x,28,9,note(v.ms,v.par)[1])}}
    if(s.m!=='seul')for(i=0;i<(s.L&&s.L.vies||3);i++)coeur(g,W-26-i*32,28,10,i<s.vies?CO.R:'#3a342c')}
  function joueurs(s){return (net.players||[]).map(function(p){return {id:p.id,n:p.name}})}
  /* pour les dessins : o.zk = secondes depuis le clic juste, o.zt = le moment de ce clic, o.zf = secondes depuis la fin sans réussite */
  function anime2(s){var o=s.o,e=s.envoye,r=s.res,ok=e&&e.ok,b=s.ph==='bilan'||s.ph==='fini';if(s.ph==='carte')return;o.zk=o.zt=o.zf=null;
    if(s.ph==='jeu'){if(ok){o.zk=s.t-e.t;o.zt=e.t}return}if(!b||!r)return;
    if(ok){o.zk=s.t+Math.max(0,(s.fige||0)-e.t);o.zt=e.t}else if(s.m==='salon'?r.w:r.w!=null?r.w>=0&&!r.why:r.ok){o.zk=s.t;o.zt=s.fige}else o.zf=s.t}
  function peint(s,g){if(s&&s.m==='mille'){MI.peint(s,g);return}
    
    g.globalAlpha=1;if(!s||!s.o){g.fillStyle='#e9e1d1';g.fillRect(0,0,W,H);return}
    anime2(s);var c=s.J.c,t=s.ph==='jeu'?s.t:s.fige||0;
    var plein=s.ph==='carte'&&s.t>.38;
    if(!plein){
      /* début de carte : l'ancienne manche reste dessous pendant que la nouvelle couleur arrive */
      if(s.ph==='carte'){if(s.vieux){terrain(g,s.vieux[0],s.vieux[1],s.vieux[2],s.tw,s.vieux[2],s.d)}else{g.fillStyle=CO.K;g.fillRect(0,0,W,H)}}
      else{terrain(g,s.J,s.o,t,s.tw,t,s.d);if(s.tw)voile(g,s.tw,s.tz,s.d,s.px,s.py,s.ph==='jeu'?1:1-cl(s.t/.3))}}
    if(s.ph==='jeu'||s.ph==='bilan'||s.ph==='fini')dessus(s,g,t);
    if(s.ph==='carte')carte(s,g,c,cl(s.t/.38));
    else if(s.ph==='jeu'&&s.t<.34){g.save();g.translate(0,-H*eo(s.t/.34));carte(s,g,c,1);g.restore();}
    if(s.tw==='I'&&s.ph!=='fini')fleche(g,s.px,s.py,CO.R,'');
    haut(s,g)}
  /* la carte d'annonce : un rond de couleur part de l'endroit du dernier clic, puis le titre et la règle */
  function carte(s,g,c,k){var i;g.save();if(k<1){g.beginPath();g.arc(s.iris[0],s.iris[1],eo(k)*1150,0,6.29);g.clip()}g.fillStyle=c;g.fillRect(0,0,W,H);
    g.fillStyle='rgba(255,255,255,.07)';var dx=(s.t*60)%120;for(i=-6;i<12;i++){g.beginPath();g.moveTo(i*120+dx,H);g.lineTo(i*120+dx+60,H);g.lineTo(i*120+dx+330,0);g.lineTo(i*120+dx+270,0);g.fill()}
    var p=s.ph==='carte'?s.t:s.ct,a=bo((p-.12)/.3),long=s.dep;
    if(s.meme&&!long){U.at(g,480,300,.7+.3*a,function(){big(g,(s.m==='seul'?'Essai '+s.n+' / '+s.N:s.J.n).toUpperCase(),0,0,96,'#fff',860)});g.restore();return}
    if(!s.live){U.at(g,480,285,.7+.3*a,function(){big(g,s.J.n.toUpperCase(),0,0,120,'#fff',860)});g.restore();return}
    g.globalAlpha=cl(p/.25);big(g,s.J.n.toUpperCase(),480,(long?150:250)+(1-a)*50,long?84:122,'#fff',860);g.globalAlpha=cl((p-.18)/.25);lab(g,s.regle,480,(long?226:352)+(1-a)*20,long?32:36,'#fff','center',880);
    if(!long){g.globalAlpha=cl((p-.3)/.25);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(330,470,300,8);g.fillStyle='#fff';g.fillRect(330,470,300*cl(1-p/s.ct),8);if(passe(s))lab(g,'Clique pour passer',480,505,19,'rgba(255,255,255,.85)')}
    if(s.tb&&!long)lab(g,'Égalité ! Balle de match',480,430,24,CO.Y);
    if(s.L&&!s.live)s.L=null;if(s.L&&long){var l=[s.L.mot,s.L.plus].filter(Boolean),ww=l.map(function(x){g.font='600 22px "Inter Tight", system-ui, sans-serif';return g.measureText(x).width+34}),x0=480-(ww.reduce(function(a,b){return a+b},0)+(l.length-1)*12)/2;g.globalAlpha=cl((p-.3)/.25);l.forEach(function(x,j){box(g,x0,494,ww[j],38,10,CO.K);lab(g,x,x0+ww[j]/2,514,22,CO.Y);x0+=ww[j]+12})}
    if(long){var n=3-Math.floor(Math.min(2.99,p)),f=p%1,z=1+.55*(1-eo(f/.28));g.globalAlpha=1;circ(g,480,385,98,'rgba(0,0,0,.2)');g.beginPath();g.arc(480,385,98,-Math.PI/2,-Math.PI/2+6.283*(1-Math.min(1,p/3)));g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.stroke();
      g.globalAlpha=cl(f/.1);U.at(g,480,385,z,function(){big(g,n,0,0,128,'#fff')})}
    g.globalAlpha=1;g.restore()}
  /* seul, on peut passer la consigne d'un clic (jamais tout de suite : un clic en retard ne doit pas la sauter) */
  function passe(s){return s.live&&!s.dep&&s.m!=='salon'&&s.m!=='duo'&&s.m!=='demo'&&s.ct>1.5}
  function saute(s){if(s.ph!=='carte'||!passe(s))return false;if(s.t>.8)s.ct=Math.min(s.ct,s.t);return true}
  function dessus(s,g,t){var o=s.o,i,q;
    if(s.m==='duo'&&s.ph==='jeu'){g.fillStyle='rgba(226,54,27,.07)';g.fillRect(0,56,480,H);g.fillStyle='rgba(47,127,224,.09)';g.fillRect(480,56,480,H)}
    /* temps restant */
    if(s.ph==='jeu'&&t>=o.t0&&s.m!=='salon'&&s.m!=='demo'){var u=cl(1-(t-o.t0)/o.lim);g.fillStyle='rgba(20,18,16,.18)';g.fillRect(0,56,W,7);g.fillStyle=u<.3?CO.Y:s.J.c===CO.R?CO.P:CO.R;g.fillRect(0,56,W*u,7)}
    if(s.croix&&s.ph==='jeu'&&s.t-s.croix[2]<.35){g.strokeStyle=CO.R;g.lineWidth=7;g.lineCap='round';q=13;var x=s.croix[0]+Math.sin(s.t*80)*4,y=s.croix[1];g.beginPath();g.moveTo(x-q,y-q);g.lineTo(x+q,y+q);g.moveTo(x+q,y-q);g.lineTo(x-q,y+q);g.stroke()}
    /* raté : on montre où il fallait cliquer */
    if(s.ph!=='jeu'&&s.res&&!s.J.any&&(s.m==='salon'?!(s.envoye&&s.envoye.ok):!s.res.ok)&&s.m!=='demo'){var b=s.J.but(o,Math.max(t,o.t0)),m=s.tw?mat(s.tw,t,s.d):null,z=vers(m,b.x,b.y);q=(b.r||50)*(m?m.k:1)+10+6*Math.sin(s.t*9);ring(g,z[0],z[1],q,'#fff',11);ring(g,z[0],z[1],q,CO.G,6)}
    s.parts.forEach(function(p){g.globalAlpha=cl(p.t*1.4);g.save();g.translate(p.x,p.y);g.rotate(p.k+p.t*7);g.fillStyle=p.c;g.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);g.restore()});g.globalAlpha=1;
    if(s.bot&&s.ph!=='fini'){var bt=s.bot;g.globalAlpha=bt.mort?.35:1;if(s.ph==='bilan'&&s.res.w===1&&!s.res.why)ring(g,bt.x,bt.y,8+cl(s.t/.4)*36,'rgba(91,98,112,'+(1-cl(s.t/.4))+')',5);fleche(g,bt.x,bt.y,s.m==='demo'?CO.R:'#5b6270',s.m==='demo'?'':bt.n);g.globalAlpha=1}
    s.mots=s.mots.filter(function(m){m.t-=.016;m.y-=.6;g.globalAlpha=cl(m.t*2);lab(g,m.s,m.x,m.y,19,m.c);g.globalAlpha=1;return m.t>0});
    if(s.m==='salon'&&s.ph==='jeu'&&s.envoye){var e=s.envoye;bande(g,cl((s.t-e.t)/.22),e.ok?couleur(net.me.id):CO.K,e.ok?fr(e.ms)+' ms':e.tot?'TROP TÔT !':'RATÉ !',e.ok?'Les autres ont-ils fait mieux ?':'Tu es éliminé de cette manche',CO.P)}
    if(s.ph==='bilan'&&s.res&&s.m!=='demo'){var r=s.res,k=cl(s.t/.22),f=s.m==='salon'?0:cl((s.t-(s.dur-.16))/.16);k*=1-f;
      if(s.m==='salon')podium(s,g,k);
      else if(s.m==='duo'||s.bot)bande(g,k,r.w<0?CO.K:camp(s,r.w),r.w<0?'PERSONNE !':s.bot&&r.w===0?'TU MARQUES !':nomC(s,r.w)+' MARQUE !',r.w<0?'Trop lent des deux côtés':r.why?nomC(s,r.qui)+' : '+r.why:fr(r.ms)+' ms',CO.P);
      else if(r.ok)bande(g,k,CO.K,fr(Math.round(r.ms*eo(s.t/.35)))+' ms',r.g[0],r.g[1]);
      else bande(g,k,CO.R,r.why,s.J.any?s.regle:'Il fallait cliquer ici',CO.P)}
    if(s.m==='demo'&&s.ph==='bilan'&&s.res.ok){U.at(g,480,300,bo(s.t/.25),function(){big(g,s.res.ms+' ms',4,5,120,'rgba(0,0,0,.35)');big(g,s.res.ms+' ms',0,0,120,'#fff')})}}
  /* bande de résultat qui glisse en bas de l'image */
  function bande(g,k,c,a,b,ca){if(k<=0)return;var y=H-104*eo(k);g.fillStyle=c;g.fillRect(0,y,W,110);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,y,W,3);big(g,String(a).replace(/ ms$/,'')===a?a.toUpperCase():a,34,y+53,58,ca,540,'left');lab(g,b,W-34,y+54,22,'rgba(255,255,255,.92)','right',360)}
  function podium(s,g,k){var r=s.res;if(!r.w){bande(g,k,CO.K,'PERSONNE !','Aucun clic juste sur cette manche',CO.P);return}
    var c=couleur(r.w),me=r.w===net.me.id;bande(g,k,c,me?'TU GAGNES !':nomDe(s,r.w)+' GAGNE !','','#fff');if(k<1)return;
    var l=Object.keys(r.r).filter(function(i){return r.r[i]>0}).sort(function(a,b){return r.r[a]-r.r[b]}).slice(0,3);l.forEach(function(i,n){var a=eo((s.t-.2-n*.1)/.25);g.globalAlpha=a;lab(g,(n+1)+'. '+nomDe(s,i),W-150+(1-a)*40,H-83+n*31,19,'#fff','right',220);lab(g,fr(r.r[i])+' ms',W-34+(1-a)*40,H-83+n*31,19,'#fff','right');g.globalAlpha=1})}
  function nomDe(s,id){return s.noms&&s.noms[id]||joueurs(s).filter(function(p){return p.id===id}).map(function(p){return p.n})[0]||'?'}

  /* ---------- lancer, finir ---------- */
  function lance(C,o,f){X.marge=tactile()?20:0;C.cv.parentNode.querySelectorAll('.av-fete').forEach(function(e){e.remove()});panneau='jeu';stopDemo();vue(C).classList.remove('av-on');sansRegle(C);retour(C,true);o.fin=f;S=partie(o);S.relance=function(){lance(C,o,f)};window.scrollTo(0,0);C._rx=S;if(S.m==='mille')MI.debut(S);else manche(S);C.cv.style.cursor=o.tw==='I'?'none':curseur(CO.R);cadre(C);clavier(C);C.go();
    var st=C.cv.parentNode;st.classList.remove('rx-in');void st.offsetWidth;st.classList.add('rx-in');
    if(tactile()&&window.PP_fs&&!PP_fs.isOn(st))setTimeout(function(){if(!PP_fs.isOn(st)&&panneau==='jeu')PP_fs.toggle(st)},30);else try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
  function curseur(c){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M3 3l23 13.700-10.200 2.500L10.500 28.500z" fill="'+c+'" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>')+'") 3 3, crosshair'}
  function cadre(C){try{var l=PP.avShop.rayons()[0].l[1],id=PP.avShop.worn('cadre',l.l),i=l.l.filter(function(x){return x.id===id})[0],st=C.cv.parentNode;st.dataset.cadre=id;st.style.setProperty('--cad',i.c)}catch(e){}}
  function clavier(C){if(S&&S.m==='mille'){C.keysText('Souris ou doigt · une seule fléchette par cible');return}C.keysText(S&&S.m==='duo'?(tactile()?'J1 touche à gauche, J2 touche à droite':'J1 <kbd>A</kbd> · J2 <kbd>L</kbd> · La flèche : J1 <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd>, J2 <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd>'):'Souris ou doigt · <kbd>Espace</kbd> marche aussi dans Le signal, Pile dedans et Les jumeaux')}
  function chrono(s){var a=s.log.filter(function(x){return x.ms>0});return {ok:a.length,ko:s.log.length-a.length,ms:a.reduce(function(q,x){return q+x.ms},0),par:a.reduce(function(q,x){return q+x.par},0),moy:a.length?Math.round(a.reduce(function(q,x){return q+x.ms},0)/a.length):0,best:a.length?Math.min.apply(null,a.map(function(x){return x.ms})):0}}
  function barres(s){var m=Math.max.apply(null,s.log.map(function(x){return x.ms>0?x.ms/x.par:0}).concat([.1]));return '<span class="rx-bar">'+s.log.slice(-20).map(function(x,i){return '<i class="'+(x.ms>0?'':'ko')+'" style="--h:'+(x.ms>0?Math.max(14,Math.round(x.ms/x.par/m*100)):100)+'%;--c:'+(x.ms>0?note(x.ms,x.par)[1]:'#e2361b')+';animation-delay:'+(i*.04).toFixed(2)+'s"><b>'+(x.ms>0?x.ms:'×')+'</b></i>'}).join('')+'</span>'}
  function stats(l){return '<span class="rx-st">'+l.map(function(x){return '<span><b>'+x[0]+'</b><small>'+x[1]+'</small></span>'}).join('')+'</span>'}
  function etl(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function liens(a){return '<span class="av-lk">'+(a||[]).concat([['menu','Menu du jeu']]).map(function(x){return '<button type="button" class="mm-link" data-rx="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</span>'}
  function fete(C){var st=C.cv.parentNode,b=document.createElement('div'),c=[CO.R,CO.Y,CO.B,CO.G,CO.V];b.className='av-fete';for(var i=0;i<40;i++){var e=document.createElement('i');e.className='c';e.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;background:'+c[i%5];b.appendChild(e)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}
  function gagne(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}
  function ecran(C,t,h,b,cb,ok){C.stop();C.over(t,h,b,cb);if(ok){fete(C);sfx('win')}else sfx('lose')}

  function jouerNiveau(C,n){var L=niveau(n);lance(C,{m:'niv',L:L,niv:n,N:L.duel?9:L.N,d:L.d,g:L.g,tw:L.tw,vies:L.vies,but:L.duel,bot:L.duel?nouvBot(L.rob,L.f,L.er):null},function(s){
    var st=0,c=chrono(s),r=c.ms/(c.par||1),h,x;
    if(L.duel){if(s.pts[0]>=L.duel)st=s.pts[1]<=(L.boss?1:0)?3:s.pts[1]<=(L.boss?3:1)?2:1}else if(L.serie){if(s.suite>=L.serie)st=c.ko?c.ko<2?2:1:3}else if(s.vies>0)st=L.vies===1?r<=1.15?3:r<=1.5?2:1:c.ko===0&&r<=1.15?3:c.ko<=1?2:1;
    var p=etoiles(),neuf=st&&n===p.length;if(st&&(neuf||st>+p.charAt(n))){PP.text('rx-p',neuf?p+st:p.slice(0,n)+st+p.slice(n+1));C.best('et',total())}
    if(neuf)gagne(3+(L.w>>1)+(L.boss?10:0),'niveau réussi à Réflexes');if(st&&L.boss)C.win();
    if(L.duel)x='Toi <b>'+s.pts[0]+'</b> – <b>'+s.pts[1]+'</b> '+esc(s.bot.n)+'<br><small>'+(st===3?'Écrasé, il n\'a rien vu venir':st?L.boss?'3 étoiles si le robot marque 1 point au plus':'3 étoiles si le robot ne marque aucun point':'Le premier à '+L.duel+' gagne')+'</small>';
    else if(L.serie)x=barres(s)+'<small>'+(st===3?'Du premier coup, bravo':st?'3 étoiles : réussis la série du premier coup':'La série n\'est pas finie. Une erreur la remet à zéro')+'</small>';
    else x=barres(s)+(st?'Ton temps <b>'+(c.ms/1000).toFixed(1).replace('.',',')+' s</b> · temps d\'or <b>'+(c.par*1.15/1000).toFixed(1).replace('.',',')+' s</b><br><small>'+(st===3?'Sans faute et ultra rapide':c.ko?'3 étoiles : aucune erreur et sous le temps d\'or':'3 étoiles : passe sous le temps d\'or')+'</small>':'<small>'+(L.vies===1?'Une seule vie ici. Prends ton temps':'Plus de vies. Regarde bien avant de cliquer')+'</small>');
    h=(st?PP.parcours.bande({mondes:PMON,pm:PM,etoiles:etoiles(),n:n,gagne:true}):'')+etl(st)+x;
    var fin=n===NB-1,suite=st&&!fin;ecran(C,st?(fin&&neuf?'Parcours terminé !':L.duel?'Tu bats '+s.bot.n+' !':'Niveau '+(n+1)+' réussi !'):'Niveau '+(n+1)+' raté',h+liens([['niveaux','Voir le parcours']].concat(suite?[['encore','Rejouer']]:[])),suite?'Niveau suivant':'Réessayer',function(){jouerNiveau(C,suite?n+1:n)},st>0)})}
  function nouvBot(n,f,e){return {n:n,f:f,e:Math.max(.02,e),x:480,y:320}}
  function rapide(C,m){var D=DIF[diff];
    if(m==='mix')lance(C,{m:'mix',N:10,d:D.d,g:X.ordre},function(s){var c=chrono(s),ok=s.vies>0,pts=Math.round(c.ok*100*Math.max(.4,Math.min(1.6,c.par/(c.ms||1)))),nb=ok&&C.best('mix-'+D.id,pts);if(ok&&c.ko<=1)C.win();if(nb)gagne(3+diff*2,'record à Réflexes');
      ecran(C,ok?'Bien joué !':'Perdu à la manche '+s.n,barres(s)+stats([[pts,'points'],[c.moy?c.moy+' ms':'—','en moyenne'],[c.ok+' / '+s.N,'réussies']])+(nb?'<b class="rx-rec">Nouveau record en '+D.n+' !</b>':'<small>Record en '+D.n+' : '+(C.best('mix-'+D.id)||'—')+'</small>')+liens(),'Rejouer',function(){rapide(C,m)},ok)});
    if(m==='survie')lance(C,{m:'survie',N:999,d:D.d*.8,g:X.ordre},function(s){var n=chrono(s).ok,a=C.best('surv'),nb=n>0&&C.best('surv-'+D.id,n);if(n>(a||0))C.best('surv',n);if(n>=15)C.win();if(nb)gagne(Math.min(15,2+(n>>2)),'record de survie à Réflexes');
      ecran(C,n+' manche'+(n>1?'s':'')+' tenue'+(n>1?'s':''),barres(s)+(nb?'<b class="rx-rec">Nouveau record en '+D.n+' !</b>':'<small>Record en '+D.n+' : '+(C.best('surv-'+D.id)||0)+'</small>')+liens(),'Rejouer',function(){rapide(C,m)},!!nb)});
    if(m==='bot')lance(C,{m:'bot',N:9,but:5,d:D.d,g:X.ordre,bot:nouvBot(BOT[diff],D.bot[0],D.bot[1])},function(s){var ok=s.pts[0]>s.pts[1];if(ok){C.win();gagne([2,4,6,10][diff],BOT[diff]+' battu à Réflexes')}
      ecran(C,ok?'Tu bats '+BOT[diff]+' !':BOT[diff]+' gagne','Toi <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> '+BOT[diff]+liens(),'Revanche',function(){rapide(C,m)},ok)});
    if(m==='duo')lance(C,{m:'duo',N:9,but:5,d:D.d,g:tactile()?DUO.slice(0,3):DUO},function(s){var w=s.pts[0]>s.pts[1]?0:1;ecran(C,'J'+(w+1)+' gagne !','J1 <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> J2'+liens(),'Revanche',function(){rapide(C,m)},true)})}
  function seul(C,g){var D=DIF[diff];lance(C,{m:'seul',N:5,d:D.d,g:[g],un:g},function(s){var c=chrono(s),ok=c.ok>=4,nb=ok&&C.best('m-'+g+'-'+D.id,c.moy,true);if(ok&&g==='signal'&&D.id==='solo')C.best('ms',c.moy,true);if(nb)gagne(2+diff,'record à '+J[g].n);
    ecran(C,ok?(c.moy?c.moy+' ms':'')+' de moyenne':'Trop d\'erreurs',barres(s)+(ok?stats([[c.best+' ms','ton meilleur'],[c.ok+' / 5','réussis'],[note(c.moy,s.o.par)[0].toLowerCase(),'ton niveau']]):'<small>Il faut 4 essais réussis sur 5 pour compter</small><br>')+(nb?'<b class="rx-rec">Nouveau record en '+D.n+' !</b>':'')+liens(),'Rejouer',function(){seul(C,g)},ok)})}

  /* ---------- menu ---------- */
  /* Dans le mille : seul, contre le robot, ou entre potes en salon */
  function duelMille(C){var D=DIF[diff];lance(C,{m:'mille',N:10,d:.12+D.d*.6,moi:'moi',ids:['moi','bot'],noms:{moi:'Toi',bot:BOT[diff]},pts:{moi:0,bot:0},robots:{bot:MI.robot(diff)}},function(s){var a=s.pts.moi,b=s.pts.bot,ok=a>b,nb=a>0&&C.best('ml-'+D.id,a);if(ok){C.win();gagne([2,4,6,10][diff],BOT[diff]+' battu à Dans le mille')}
    ecran(C,ok?'Tu bats '+BOT[diff]+' !':a===b?'Égalité !':BOT[diff]+' gagne','Toi <b class="rx-gd">'+a+'</b> – <b class="rx-gd">'+b+'</b> '+BOT[diff]+(nb?'<b class="rx-rec">Nouveau record en '+D.n+' !</b>':'<br><small>Record en '+D.n+' : '+(C.best('ml-'+D.id)||'—')+'</small>')+liens([['mille','Dans le mille']]),'Revanche',function(){duelMille(C)},ok)})}
  function menuMille(C){ouvre(C);stopDemo();panneau='mille';window.scrollTo(0,0);var D=DIF[diff],a=C.best('ml-'+D.id),b=C.best('m-mille-'+D.id);
    pan(C).innerHTML='<div class="av-h rx-mh"><button type="button" class="av-back" data-rx="menu">← Menu</button><h3>Dans le mille</h3></div><div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt"><small>1 contre 1</small><b>Vise le centre</b><i>La cible surgit n\'importe où. Une fléchette chacun : 10 points au centre, et +3 pour le plus rapide.</i><ul class="rx-ml"><li><em class="o"></em><span>La dorée compte double</span></li><li><em class="n"></em><span>La noire est un piège : 5 points en moins</span></li></ul></div></div>'+
      '<section class="av-sec rx-sec"><h3>Jouer</h3><div class="rx-dif" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(F,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-rx="d:'+i+'">'+F.n+'</button>'}).join('')+'</div><div class="av-g rx-rap rx-m3">'+
      carteP('md','bot','1 contre 1, robot','Face à '+BOT[diff],a?'Record '+a+' points':'')+carteP('mp','duo','1 contre 1, potes','Dans un salon, en même temps','')+carteP('j:mille','mix','Seul','5 cibles, le plus vite possible',b?'Record '+b+' ms':'')+'</div></section>';
    teinte(C);var c=pan(C).querySelector('canvas'),g=toile(c),s=null,l=0;(function f(t){if(!c.isConnected||panneau!=='mille'||PP.cur()!==ID)return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;if(!s||s.ph==='fini'){s=partie({m:'mille',live:false,N:10,d:.5,moi:'moi',ids:['moi','bot'],noms:{moi:'Toi',bot:'Bidule'},pts:{},robots:{moi:MI.robot(2),bot:MI.robot(1)}});MI.debut(s);s.ph='jeu';s.t=0;s.arb.max-=3}var r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){MI.pas(s,dt);if(s.ph!=='fini')MI.peint(s,g)}requestAnimationFrame(f)})(performance.now())}
  function carteP(a,i,n,d,x){return '<button type="button" class="av-c rx-m" data-rx="'+a+'"><span class="av-i">'+ICO[i]+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span><span class="av-x">'+x+'</span></button>'}
  function potesMille(){REG.j=1;if(net.inRoom()){PP.go(ID);return}PP.toast('Crée un salon, invite ton pote, puis lance Réflexes : Dans le mille est déjà choisi');PP.go('room')}
  function vue(C){return $('v-'+ID)}
  function pan(C){var v=vue(C),p=v.querySelector('.av:not(.rx-bas)');if(!p){p=document.createElement('section');p.className='av rx';v.insertBefore(p,v.querySelector('.ag-modes'));p.addEventListener('click',function(e){var b=e.target.closest('[data-rx]');if(b&&!b.disabled)agit(C,b.dataset.rx)});
      p.addEventListener('pointerover',function(e){var c=e.target.closest('.rx-j');if(c&&e.pointerType==='mouse'&&c!==survol)anime(c)});p.addEventListener('pointerleave',function(){anime(null)})}return p}
  function sansRegle(C){var e=vue(C).querySelector('.rx-bas');if(e)e.hidden=true}
  function ouvre(C){sansRegle(C);C.stop();C.hide();S=null;C._rx=null;if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode))PP_fs.toggle(C.cv.parentNode);retour(C,false);vue(C).classList.add('av-on','av-solo')}
  function retour(C,on){var v=vue(C),b=v.querySelector('.av-ret');if(!b){b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.rx='menu';b.textContent='← Menu du jeu';v.insertBefore(b,$(ID+'-hud'))}b.hidden=!on}
  /* icônes des modes : elles bougent toutes seules (voir .ic-* dans reflex.css), un peu plus vite au survol */
  var ICO={
    mix:'<svg class="ic-mix" viewBox="0 0 32 28"><rect x="3" y="2" width="11.500" height="11" rx="2.500"/><rect x="17.500" y="2" width="11.500" height="11" rx="2.500"/><rect x="17.500" y="15.500" width="11.500" height="11" rx="2.500"/><rect x="3" y="15.500" width="11.500" height="11" rx="2.500"/></svg>',
    survie:'<svg class="ic-sur" viewBox="0 0 32 28"><path class="c" d="M16 26C2 16 4 3 11 3c3 0 5 3 5 3s2-3 5-3c7 0 9 13-5 23z"/><path class="p" pathLength="1" d="M5 14.500h6l2-5 4 9 2.500-4H27"/></svg>',
    bot:'<svg class="ic-bot" viewBox="0 0 32 28"><g class="t"><path d="M15 3h2v3h-2z"/><circle class="a" cx="16" cy="2.600" r="2.100"/><path class="o" d="M3 11.500h2.200v6H3zM26.800 11.500H29v6h-2.200z"/><rect x="6" y="5.500" width="20" height="19" rx="3"/><g class="y"><rect class="n" x="10.500" y="10" width="4" height="5" rx="1"/><rect class="n" x="17.500" y="10" width="4" height="5" rx="1"/></g><rect class="n b" x="11" y="18.500" width="10" height="2.400" rx="1"/></g></svg>',
    duo:'<svg class="ic-duo" viewBox="0 0 32 28"><g><circle cx="9.500" cy="9" r="4"/><path d="M4 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g><g><circle cx="22.500" cy="9" r="4"/><path d="M17 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g></svg>'};
  function carteM(k,n,d,x){return '<button type="button" class="av-c rx-m" data-rx="r:'+k+'"><span class="av-i">'+ICO[k]+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span><span class="av-x" data-x="'+k+'">'+(x||'')+'</span></button>'}
  function recs(C){var D=DIF[diff],a=C.best('mix-'+D.id),b=C.best('surv-'+D.id);return {mix:a?'Record '+fr(a)+' points':'',survie:b?'Record '+b+' manches':'',bot:diff===3?'Face au Patron':'Face à '+BOT[diff],duo:''}}
  /* « Comment jouer » : tout en bas de la page, après le classement */
  function regle(C,h){var v=vue(C),e=v.querySelector('.rx-bas');if(!e){e=document.createElement('div');e.className='av rx rx-bas'}e.innerHTML=h;e.hidden=false;function place(){if(v.lastElementChild!==e)v.appendChild(e)}place();setTimeout(place,60);setTimeout(place,1500)}
  function menu(C){ouvre(C);panneau='menu';var p=etoiles(),n=Math.min(NB-1,p.length),L=niveau(n),w=L.w,R=recs(C),h;
    h='<div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt"><small>Parcours · monde '+(w+1)+' · '+WO[w].n+'</small><b>Niveau '+(n+1)+'</b><i><span>'+esc(L.n)+'</span> · <span>'+esc(L.but)+'</span></i>'+PP.parcours.bande({mondes:PMON,pm:PM,etoiles:p})+'<div class="av-pg"><em>'+p.length+' / '+NB+' niveaux · '+total()+' ★</em></div><div class="av-hb"><button type="button" class="av-big" data-rx="n:'+n+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>'+(p.length?'Continuer':'Commencer')+'</span></button><button type="button" class="av-line" data-rx="niveaux">Voir le parcours</button></div></div></div>';
    h+='<section class="av-sec rx-sec"><h3>Partie rapide</h3><div class="rx-dif" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(D,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-rx="d:'+i+'">'+D.n+'</button>'}).join('')+'</div><p class="rx-dt" aria-live="polite"><span>'+DIF[diff].t+'</span></p>'+
      '<div class="av-g rx-rap">'+carteM('mix','10 manches','Tous les mini-jeux mélangés, 3 vies',R.mix)+carteM('survie','Survie','Ça accélère jusqu\'à ce que tu craques',R.survie)+carteM('bot','Contre le robot','Tu vois sa souris, clique avant lui',R.bot)+carteM('duo','2 joueurs',tactile()?'Même écran, chacun son côté':'Même clavier, A contre L','')+'</div></section>';
    h+='<section class="av-sec rx-sec"><h3>Les 13 mini-jeux</h3><div class="rx-g">'+['mille'].concat(X.ordre.filter(function(g){return g!=='mille'})).map(function(g,i){return '<button type="button" class="rx-j'+(i?'':' gr')+'" data-rx="'+(i?'j:'+g:'mille')+'" data-g="'+g+'" style="--i:'+i+'"><canvas width="'+(i?480:960)+'" height="'+(i?270:540)+'" aria-hidden="true"></canvas><b>'+J[g].n+'</b><small></small></button>'}).join('')+'</div></section>';
    regle(C,'<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div><p>Chaque manche est un petit défi : lis la règle, attends le bon moment et clique le plus vite possible. Cliquer trop tôt ou au mauvais endroit, c\'est raté.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Réflexes. Vous voyez tous le même écran avec la souris de chacun, et le premier qui clique juste gagne la manche.</p></div></section>');
    pan(C).innerHTML=h;teinte(C);tuiles(C);lanceDemo(C)}
  function teinte(C){var p=pan(C),D=DIF[diff];p.style.setProperty('--rx',D.c);p.style.setProperty('--k',diff)}
  /* changer de difficulté : la pastille glisse, la couleur change, les cartes se retournent et la démo passe à la nouvelle vitesse */
  function change(C,i){if(i===diff)return;if(panneau==='mille'){diff=i;PP.store('rx-dif',i);menuMille(C);return}var av=diff;diff=i;PP.store('rx-dif',i);var p=pan(C),R=recs(C);teinte(C);p.querySelectorAll('.rx-dif button').forEach(function(b,k){b.setAttribute('aria-checked',k===i)});
    var t=p.querySelector('.rx-dt');t.innerHTML='<span class="'+(i>av?'dr':'ga')+'">'+DIF[i].t+'</span>';
    p.querySelectorAll('[data-x]').forEach(function(e){if(e.textContent!==R[e.dataset.x]){e.textContent=R[e.dataset.x];e.classList.remove('rx-chg');void e.offsetWidth;e.classList.add('rx-chg')}});
    p.querySelectorAll('.rx-j').forEach(function(b,k){b.classList.remove('rx-tour');void b.offsetWidth;b.style.setProperty('--i',k%4+(k>>2));b.classList.add('rx-tour');setTimeout(function(){if(b.isConnected&&diff===i)tuile(C,b)},170+(k%4+(k>>2))*45)});
    if(demo){demo.d=DIF[i].d;demo.bot.f=DIF[i].bot[0];demo.x=480;demo.y=300;demo.n=1;manche(demo)}}
  function tuiles(C){pan(C).querySelectorAll('.rx-j').forEach(function(b){tuile(C,b)})}
  function toile(c){if(!c._g){c._g=c.getContext('2d')}return c._g}
  function tuile(C,b,t,o){var g=b.dataset.g,c=b.querySelector('canvas'),x=toile(c),D=DIF[diff];if(!o){o=X.manche(g,{signal:3,fleche:9,taupe:12,cible:5,mille:4}[g]||7,D.d);var r=C.best('m-'+g+'-'+D.id),sm=b.querySelector('small');if(sm&&g==='mille')sm.textContent='1 contre 1 ou seul';else if(sm)sm.textContent=r?'Record '+r+' ms':'Pas encore de record'}
    var z=c.width/480;x.save();x.setTransform(.558*z,0,0,.558*z,-27.8*z,-31.2*z);J[g].draw(x,o,t==null?o.t0+Math.min(.3,o.lim*.35):t);x.restore();x.setTransform(1,0,0,1,0,0)}
  /* la carte survolée joue toute seule */
  var survol=null,sr=0;
  function anime(b){if(b&&b.classList.contains('fixe'))b=null;cancelAnimationFrame(sr);if(survol&&survol.isConnected&&CC){tuile(CC,survol)}survol=b;if(!b)return;var o=null,t0=0;(function f(t){if(survol!==b||!b.isConnected||panneau!=='menu'&&panneau!=='niveaux')return;if(!o||(t-t0)/1000>o.t0+Math.min(1.1,o.lim)){o=X.manche(b.dataset.g,Math.floor(Math.random()*1e6),DIF[diff].d);o.t0=Math.max(.3,o.t0);t0=t}tuile(CC,b,(t-t0)/1000,o);sr=requestAnimationFrame(f)})(performance.now())}
  var dr=0;
  function stopDemo(){cancelAnimationFrame(dr);dr=0;demo=null;survol=null}
  function lanceDemo(C){stopDemo();var c=pan(C).querySelector('.rx-demo canvas');if(!c)return;var g=toile(c),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;demo=partie({m:'demo',N:1e9,d:DIF[diff].d,g:X.ordre,live:false,bot:nouvBot('',DIF[diff].bot[0],0)});demo.bot.e=0;manche(demo);var l=0;
    (function f(t){if(!demo||!c.isConnected||PP.cur()!==ID)return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;var r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){pas(demo,dt);if(demo.ph==='bilan'&&demo.t>1)manche(demo);peint(demo,g)}if(calme&&demo.ph==='jeu'&&demo.t>demo.o.t0+.2)return;dr=requestAnimationFrame(f)})(performance.now())}
  /* les niveaux : le parcours commun à tous les jeux (parcours.js), avec une image du vrai jeu qui bouge */
  var DECO=['foret','ville','mer','neige','desert','volcan','champi','fete','nuit','bonbon','usine','chateau'],PMON=WO.map(function(w,i){return {n:w.n,c:w.c,s:DECO[i],t:w.j.map(function(g){return J[g].n}).join(' et ')}});
  function carteN(C,sel){ouvre(C);stopDemo();panneau='niveaux';PP.parcours.ouvre(pan(C),{id:ID,mondes:PMON,pm:PM,etoiles:etoiles(),ico:ICO.bot,vif:true,apercu:apercuN,sel:sel,jouer:function(n){jouerNiveau(C,n)},retour:function(){menu(C)},
      niveau:niveau});
    window.scrollTo(0,0)}
  /* un niveau mélangé montre ses mini-jeux l'un après l'autre */
  function apercuN(c,n,t){var L=niveau(n),l=L.g.slice(0,2).concat(L.g.slice(2).reverse()),k=Math.floor(t/2.6),o=c._o,x=toile(c),px=480+Math.sin(t*1.7)*310,py=300+Math.sin(t*2.3)*140;if(!o||c._k!==k){c._k=k;o=c._o=X.manche(l[k%l.length],({signal:3,fleche:9,taupe:12,cible:5,mille:4}[l[k%l.length]]||7)+k*31,Math.min(.5,L.d));o.t0=Math.min(.9,Math.max(.5,o.t0))}
    x.save();x.setTransform(.558,0,0,.558,-27.8,-31.2);terrain(x,J[o.g],o,Math.min(t%2.6,o.t0+o.lim*.9),L.tw,t,L.d);if(L.tw)voile(x,L.tw,t,L.d,px,py,1);if(L.tw==='I')fleche(x,px,py,CO.R,'');x.restore()}
  function agit(C,a){var p=a.split(':');if(p[0]!=='rg')sfx('ui');if(a==='menu')menu(C);else if(a==='regl')attente(C);else if(a==='niveaux')carteN(C);else if(a==='mille')menuMille(C);else if(a==='md')duelMille(C);else if(a==='mp')potesMille();else if(a==='encore'&&S&&S.relance)S.relance();else if(p[0]==='n')jouerNiveau(C,+p[1]);else if(p[0]==='d')change(C,+p[1]);else if(p[0]==='r')rapide(C,p[1]);else if(p[0]==='j')seul(C,p[1])}
  /* boutons hors du panneau : fin de partie, retour, réglages du salon */
  document.addEventListener('click',function(e){if(PP.cur()!==ID||!CC)return;var b=e.target.closest('[data-rx]');if(!b||b.closest('.av.rx'))return;e.preventDefault();var p=b.dataset.rx.split(':');
    if(p[0]==='rg'){if(!net.isHost)return;sfx('ui');if(p[1]==='N')REG.N=+p[2];if(p[1]==='d')REG.d=+p[2];if(p[1]==='j'&&/^[01]$/.test(p[2]))REG.j=+p[2];else if(p[1]==='j'){if(REG.off[p[2]])delete REG.off[p[2]];else if(Object.keys(REG.off).length<X.ordre.length-1)REG.off[p[2]]=1;else PP.toast('Garde au moins un mini-jeu','warn')}peintReg();envoieReg();return}
    agit(CC,b.dataset.rx)});

  /* ---------- salon ---------- */
  function reglages(){function r(k,l,v){return '<span class="rx-rg"><em>'+l+'</em><span>'+v.map(function(x){return '<button type="button" data-rx="rg:'+k+':'+x[0]+'" aria-pressed="'+(REG[k]===x[0])+'">'+x[1]+'</button>'}).join('')+'</span></span>'}
    return r('j','Jeu',[[0,'Tous les mini-jeux'],[1,'Dans le mille']])+r('N',REG.j?'Cibles':'Manches',[[5,'5'],[10,'10'],[15,'15'],[20,'20']])+r('d','Difficulté',DIF.map(function(D,i){return [i,D.n]}))+(REG.j?'':'<span class="rx-rg jx"><em>Mini-jeux</em><span>'+X.ordre.map(function(g){return '<button type="button" style="--c:'+J[g].c+'" data-rx="rg:j:'+g+'" aria-pressed="'+!REG.off[g]+'">'+J[g].n+'</button>'}).join('')+'</span></span>')}
  function intro(){var j=net.isHost?REG.j:CC&&CC._set&&CC._set.j;return j?'La cible surgit n\'importe où, une fléchette chacun : 10 points au centre et +3 pour le plus rapide. À 2, c\'est un 1 contre 1.':'Vous voyez tous le même écran, avec la souris de chacun. Le premier qui clique juste gagne la manche. Trop tôt ou à côté : éliminé jusqu\'à la suivante.'}
  function peintIntro(){var e=vue().querySelector('.rx-int');if(e)e.textContent=intro()}
  /* ce que voient les invités : les réglages du chef, en direct, sans pouvoir les changer */
  function regInvite(m){if(!m)return '';var off=m.off||[];if(m.j)return '<span class="rx-rg"><em>Partie</em><span class="rx-dit"><b>Dans le mille</b><br><span>'+m.N+' cibles · '+DIF[m.d].n+'</span></span></span>';return '<span class="rx-rg"><em>Partie</em><span class="rx-dit">'+m.N+' manches · '+DIF[m.d].n+'</span></span><span class="rx-rg jx"><em>Mini-jeux</em><span>'+X.ordre.map(function(g){return '<button type="button" disabled style="--c:'+J[g].c+'" aria-pressed="'+(off.indexOf(g)<0)+'">'+J[g].n+'</button>'}).join('')+'</span></span>'}
  function envoieReg(){net.broadcast({t:'rf-set',j:REG.j,N:REG.N,d:REG.d,off:Object.keys(REG.off)})}
  function peintReg(){var e=vue().querySelector('.rx-regs');if(e)e.innerHTML=reglages();peintIntro()}
  function salon(C){var v=vue(C);sansRegle(C);stopDemo();S=null;HO=null;HM=null;C._rx=null;panneau='salon';v.classList.remove('av-on','av-solo');retour(C,false);C.cv.style.cursor=curseur(couleur(net.me.id));cadre(C);
    C.keysText('Tout le monde voit le même écran et la souris de chacun · le premier qui clique juste gagne la manche');
    C.listen(function(m,from){recoit(C,m,from)});attente(C);if(net.isHost)envoieReg();else net.send({t:'rf-q'})}
  function attente(C,t,h){C.stop();C.over(t||'Réflexes entre potes',(h||'<span class="rx-int">'+intro()+'</span>')+(net.isHost?t?'<span class="av-lk"><button type="button" class="mm-link" data-rx="regl">Changer les réglages</button></span>':'<span class="rx-regs">'+reglages()+'</span>':t?'<i class="rx-att">Le chef du salon lance la suite</i>':'<span class="rx-regs rx-set">'+regInvite(C._set)+'</span><i class="rx-att">Le chef du salon va lancer la partie</i>'),net.isHost?(t?'Rejouer':'Lancer la partie'):false,net.isHost?function(){hote(C)}:null)}
  function hoteMille(C){var n={};net.players.forEach(function(p){n[p.id]=p.name});HM=MI.arbitre({N:REG.N,d:.12+DIF[REG.d].d*.6,ids:net.players.map(function(p){return p.id}),noms:n,rel:net.relais?1.2:.5});HM.h=PP.temps();MI.suivante(HM,net.all.bind(net))}
  function hote(C){if(REG.j){HO=null;hoteMille(C);return}HM=null;var g=X.ordre.filter(function(x){return !REG.off[x]});HO={n:0,N:REG.N,d:DIF[REG.d].d,g:g,pts:{},noms:{},ph:'r',der:'',q:X.rng((Math.random()*1e9)|0),tb:0};net.players.forEach(function(p){HO.pts[p.id]=0;HO.noms[p.id]=p.name});hoteManche(C)}
  function hoteManche(C){var h=HO;h.n++;var g=pige(h);h.der=g;net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name});
    var d=Math.min(1.1,h.d+h.n/h.N*.12),m={t:'rf-r',n:h.n,N:h.N,g:g,s:Math.floor(h.q()*1e9),d:Math.round(d*100)/100,tb:h.tb,pts:h.pts,noms:h.noms,depart:h.n===1?1:0,qui:h.tb?h.ex:null},o=X.manche(g,m.s,m.d);
    m.ct=Math.round(lire(h.vu=h.vu||{},g,d,h.avant,0)*100)/100;h.avant=g;h.r={};h.ids=(h.tb?h.ex:net.players.map(function(p){return p.id})).slice();h.best=0;h.ph='r';h.t0=performance.now();h.max=((m.depart?3:m.ct)+o.t0+o.lim+(net.relais?1.6:.8))*1000;net.all(m)}
  /* on attend un tout petit peu après le premier clic juste : un joueur plus rapide mais avec une connexion lente garde sa victoire */
  function hotePas(C){var h=HO;if(!h||!net.isHost)return;var now=performance.now();
    if(h.ph==='r'){var ici=h.ids.filter(function(i){return net.slot(i)>=0}),tous=ici.every(function(i){return h.r[i]!=null});
      if(tous||(h.best&&now-h.best>(net.relais?700:320))||now-h.t0>h.max){var w=null;Object.keys(h.r).forEach(function(i){if(h.r[i]>0&&(!w||h.r[i]<h.r[w]))w=i});if(w)h.pts[w]=(h.pts[w]||0)+1;h.ph='w';h.t1=now+(tous&&!w?2100:2500);net.all({t:'rf-res',n:h.n,w:w,r:h.r,pts:h.pts})}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n>=h.N){var l=net.players.map(function(p){return p.id}),mx=Math.max.apply(null,l.map(function(i){return h.pts[i]||0})),ex=l.filter(function(i){return (h.pts[i]||0)===mx});if(ex.length>1&&l.length>1&&h.tb<5){h.tb++;h.ex=ex;hoteManche(C);return}
        h.ph='fin';var pts={};l.forEach(function(i){pts[i]=h.pts[i]||0});net.all({t:'rf-fin',pts:pts,noms:h.noms})}else hoteManche(C)}}
  function recoit(C,m,from){if(!m)return;
    if(m.t==='ml-h'){if(net.isHost&&HM)MI.tir(HM,from,m,net.all.bind(net));return}
    if(/^ml-/.test(m.t)){if(from!=='host'&&!net.isHost)return;
      if(m.t==='ml-r'&&(!S||S.m!=='mille'||m.ct)){S=partie({m:'mille',N:m.N,moi:net.me.id,couls:couleur,envoi:function(r){r.t='ml-h';net.send(r)},pts:{},spec:m.pts[net.me.id]==null});MI.debut(S);C._rx=S;C.keysText('Une seule fléchette par cible · le centre vaut 10 points, le plus rapide gagne 3 points de plus');C.go()}
      if(!S||S.m!=='mille')return;MI.recoit(S,m);
      if(m.t==='ml-res'&&m.p&&m.p!==net.me.id&&PP.curseurs&&PP.curseurs.plus)PP.curseurs.plus(m.p,m.g[m.p]);
      if(m.t==='ml-fin'){S=null;C._rx=null;HM=null;finSalon(C,m,'point',{})}return}
    if(net.isHost&&HO){if(m.t==='rf-h'&&HO.ph==='r'&&m.n===HO.n&&HO.ids.indexOf(from)>=0&&HO.r[from]==null){var v=+m.ms;HO.r[from]=v>0&&v<60000?v:-1;if(v>0){if(!HO.best)HO.best=performance.now()}else net.all({t:'rf-k',n:m.n,id:from})}}
    if(m.t==='migrated'||m.t==='closed'||m.t==='kicked'){HO=null;HM=null;setTimeout(function(){if(PP.cur()===ID){C.mode=net.inRoom()?'online':'solo';C.d.setup(C);C.loop()}},60);return}
    if(m.t==='players'){if(!S&&panneau==='salon'&&net.inRoom())C.cv.style.cursor=curseur(couleur(net.me.id));if(net.isHost&&C._reg!==0)envoieReg();return}
    if(m.t==='rf-q'){if(net.isHost)envoieReg();return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='rf-set'&&!net.isHost&&DIF[m.d]){C._set=m;var e=vue().querySelector('.rx-set');if(e)e.innerHTML=regInvite(m);peintIntro();return}
    if(m.t==='rf-r'&&J[m.g]){if(!S||!C.running||m.depart){S=partie({m:'salon',N:m.N,d:m.d,g:X.ordre});S.pv={};C._rx=S;C.go()}
      S.N=m.N;S.tb=m.tb;S.pts=m.pts;S.noms=m.noms;S.rat={};net.players.forEach(function(p){if(S.pv[p.id]==null)S.pv[p.id]=m.pts[p.id]||0});manche(S,m);if(m.qui&&m.qui.indexOf(net.me.id)<0)S.envoye={ok:false,ms:-1,spec:1,t:9e9};return}
    if(!S||S.m!=='salon')return;
    if(m.t==='rf-k'&&m.n===S.n)S.rat[m.id]=1;
    if(m.t==='rf-res'&&m.n===S.n){S.res={w:m.w,r:m.r||{},ok:m.w===net.me.id};S.mx=S.mx||{};Object.keys(S.res.r).forEach(function(i){var v=S.res.r[i];if(v>0&&!(S.mx[i]<=v))S.mx[i]=v});S.pts=m.pts;S.fige=Math.min(S.ph==='jeu'?S.t:S.o.t0,S.o.t0+S.o.lim);S.ph='bilan';S.t=0;if(m.w){eclats(S,480,H-60,couleur(m.w),50);sfx(m.w===net.me.id?'win':'hit');if(m.w!==net.me.id&&PP.curseurs&&PP.curseurs.plus)PP.curseurs.plus(m.w,1)}else sfx('tick')}
    if(m.t==='rf-fin'){var mx=S.mx||{};HO=null;S=null;C._rx=null;finSalon(C,m,'manche',mx)}}
  function finSalon(C,m,u,mx){var l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),me=net.me.id,g=l[0]===me&&l.length>1&&m.pts[l[0]]>m.pts[l[1]],ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]];
    if(g)C.win();if(net.isHost){var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&l.length>1&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
    attente(C,l.length<2?'Partie finie':ega?'Égalité !':g?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',l.length<2?'':PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' '+u+(m.pts[i]>1?'s':'')+(mx[i]?'<small>record '+Math.round(mx[i])+' ms</small>':'')}})));if(g)fete(C);sfx(g?'win':'hit')}

  /* ---------- branchement ---------- */
  PP.arcade({id:ID,
    setup:function(C){CC=C;C._reg=1;X.marge=tactile()?20:0;C.hud('');HO=null;if(PP.games[ID])PP.games[ID].restart=function(){if(!derniere)return false;derniere();return true};
      if(C.mode==='online'&&net.inRoom()){salon(C);return}C.over('Réflexes','','Jouer',function(){menu(C)});menu(C)},
    start:function(){},
    close:function(C){if(S&&S.relance)derniere=S.relance;else derniere=null;stopDemo();S=null;HO=null;HM=null;C._rx=null;panneau='';retour(C,false)},
    mouse:function(C,t,x,y,e){if(!S)return;if(S.tw==='I'){x=W-x;y=H-y}S.px=x;S.py=y;if(t!=='down'||!C.running)return;if(e&&e.button)return;if(S.m==='mille'){MI.clic(S,x,y);return}if(saute(S))return;if(S.m==='duo'){if(tactile())joue(S,x,y,'Space',x<480?0:1);return}joue(S,x,y,null,0)},
    key:function(C,k,down,e){if(!down||!C.running||!S||S.m==='mille')return;if((k==='Space'||k==='Enter')&&!(e&&e.repeat)&&saute(S))return;if(S.ph!=='jeu')return;var fl=S.J.keys;
      if(S.m==='duo'){if(fl){if(/^Arrow/.test(k))joue(S,480,300,k,1);else if(/^Key[WASDZQ]$/.test(k))joue(S,480,300,k,0)}else if(k==='KeyA'||k==='KeyQ')joue(S,240,300,'Space',0);else if(k==='KeyL')joue(S,720,300,'Space',1);return}
      if(fl)joue(S,480,300,k,0);else if(k==='Space'||k==='Enter')joue(S,480,300,'Space',0)},
    step:function(C){if(!S)return;var n=performance.now(),dt=Math.min(.25,Math.max(0,(n-S.last)/1000)),v=1;S.last=n;pas(S,dt*v);if(S&&S.m==='salon'&&C._lit!==(S.ph==='carte'))vue().classList.toggle('rx-lit',C._lit=S.ph==='carte');if(HO)hotePas(C);if(HM&&net.isHost){var h=PP.temps();MI.arbitrer(HM,Math.max(0,h-HM.h)/1000,net.all.bind(net),function(i){return net.slot(i)>=0});HM&&(HM.h=h)}},
    draw:function(C){if(panneau==='menu'||panneau==='niveaux'||panneau==='mille')return;peint(S,C.g)}});
  var derniere=null;
  PP.reflex={mille:MI,etat:function(){return S},joue:joue,peint:peint,partie:partie,manche:manche,pas:pas,niveau:niveau,versS:function(s,x,y){return vers(s.tw?mat(s.tw,s.t,s.d):null,x,y)},ecran:function(x,y){var v=vers(S.tw?mat(S.tw,S.t,S.d):null,x,y);return S.tw==='I'?[W-v[0],H-v[1]]:v}};
})();
