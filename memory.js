/* Pixel Pause — Memory (refait le 30/12/2026), à la souris, au doigt ou au clavier, avec la même interface que Réflexes et Potions (classes rx-* de reflex.css).
   Cartes, règles, table, décors et épreuves : memory-jeux.js. Les façons de jouer une manche (s.mot) :
   - seul : une table à finir en peu de coups (parcours, grand jeu) ;
   - vs : chacun son tour sur la même table (robot dont on voit la souris, 2 joueurs) ;
   - ep : une épreuve courte (la suite, la disparue, le bonneteau…) ;
   - en salon : course (chacun sa table, on voit celles des autres en petit), tour (chacun son tour sur la même table), eq (tous ensemble).
   Le chef du salon valide les cartes des tables communes ; dans la course chacun mesure son temps chez lui. */
(function(){
  'use strict';var setTimeout=PP.apres; /* s'arrête pendant la pause d'un salon */
  var X=PP_MEMORY,J=X.J,R=X.E,T=X.T,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,ring=U.ring,cl=U.cl,bo=U.bo,eo=U.eo,$=PP.$,esc=PP.esc,net=PP.net,ID='memory',W=960,H=540;
  var DIF=[{id:'easy',n:'Facile',d:.08,c:'#1f9d5a',t:'8 paires, tu vois les cartes au début',o:{n:8,ap:2.2,garde:.4},rk:'coups-facile',bot:.35},{id:'mid',n:'Moyen',d:.4,c:'#2b6fb8',t:'12 paires, sans aide',o:{n:12},rk:'coups',bot:.55},{id:'hard',n:'Difficile',d:.7,c:'#b8690c',t:'18 paires, une grande table',o:{n:18},rk:'coups-dur',bot:.7},{id:'exp',n:'Expert',d:1,c:'#c42a12',t:'24 paires, et deux cartes échangent leur place après 2 erreurs',o:{n:24,sw:1},rk:'coups-extreme',bot:.88}];
  var BOT=['Bidule','Turbine','Méga-Bit','Le Patron'],ROB=['Bidule','Zinzin','Boulon','Zigzag','Turbine','Cobalt','Octet','Titan','Méga-Bit','Le Patron'];
  var CJ=['#e2361b','#2f7fe0','#1f9d5a','#c98a00','#8a4bd8','#d6458c','#0d8f98','#5b6270'];
  /* les 10 mondes de 12 niveaux : dec = le décor de la table, s = celui du parcours, j = quatre épreuves, o = six tables, t = ce qu'il y a de nouveau */
  var PM=12,WO=[{dec:0,s:'ville',j:['place','eclair','grille','place'],o:[{n:4,ap:1.6,garde:0.5},{n:5,ap:1.7200000000000002,garde:0.48},{n:6,ap:1.84,garde:0.46},{n:7,ap:1.96,garde:0.44},{n:8,ap:2.08,garde:0.42},{n:9,ap:2.2,garde:0.4}],t:'Retourne deux cartes pareilles pour gagner la paire'},
    {dec:1,s:'mer',j:['suite','nouvelle','eclair','suite'],o:[{n:6},{n:7},{n:8},{n:9},{n:10},{n:11}],t:'Nouveau : tu ne vois plus les cartes au début'},
    {dec:2,s:'foret',j:['disparue','place','nouvelle','disparue'],o:[{n:7,om:1},{n:8,om:1},{n:9,om:1},{n:10,om:1},{n:11,om:1},{n:12,om:1}],t:'Nouveau : chaque dessin va avec son ombre'},
    {dec:8,s:'bonbon',j:['change','eclair','bonneteau','grille'],o:[{n:3,g:3},{n:4,g:3},{n:5,g:3},{n:6,g:3},{n:7,g:3},{n:8,g:3}],t:'Nouveau : il faut trouver trois cartes pareilles'},
    {dec:3,s:'nuit',j:['change','suite','disparue','change'],o:[{n:8,sw:1},{n:9,sw:1},{n:10,sw:1},{n:11,sw:1},{n:12,sw:1},{n:13,sw:1}],t:'Nouveau : après 2 erreurs de suite, deux cartes échangent leur place'},
    {dec:7,s:'desert',j:['bonneteau','nouvelle','place','bonneteau'],o:[{n:8,pi:2},{n:9,pi:2},{n:10,pi:3},{n:11,pi:3},{n:12,pi:4},{n:14,pi:4}],t:'Nouveau : une bombe coûte 2 coups'},
    {dec:4,s:'neige',j:['grille','suite','change','grille'],o:[{n:9,gl:5},{n:10,gl:6},{n:11,gl:7},{n:12,gl:8},{n:13,gl:9},{n:14,gl:10}],t:'Nouveau : trouve une paire à côté d\'une carte gelée pour la libérer'},
    {dec:6,s:'ville',j:['eclair','disparue','nouvelle','place'],o:[{n:14},{n:15},{n:16},{n:17},{n:18},{n:19}],t:'Nouveau : de très grandes tables'},
    {dec:9,s:'volcan',j:['bonneteau','suite','grille','eclair'],o:[{n:7,g:3,sw:1},{n:8,g:3,pi:2},{n:8,g:3,gl:6},{n:9,g:3,sw:1},{n:9,g:3,pi:3},{n:10,g:3,sw:1,pi:2}],t:'Nouveau : des trios avec des bombes et de la glace'},
    {dec:5,s:'chateau',j:['change','bonneteau','disparue','suite'],o:[{n:12,om:1,sw:1},{n:14,om:1,gl:7},{n:14,pi:3,gl:8},{n:16,om:1,pi:3},{n:17,sw:1,pi:3,gl:8},{n:20,om:1,sw:1,pi:4}],t:'Tout à la fois : ombres, bombes, glace et échanges'}],NB=WO.length*PM;
  var PMON=WO.map(function(w){return {n:X.DEC[w.dec].n,c:X.DEC[w.dec].c,s:w.s,t:w.t}});
  var SAL=['table'].concat(X.ordre),TBL={n:'Les paires',c:'#b8560c'},MOD=[['course','Course'],['tour','Chacun son tour'],['eq','En équipe']];
  var S=null,CC=null,diff=Math.max(0,Math.min(3,+PP.store('me-dif')||0)),panneau='menu',HO=null,REG={m:'course',N:3,d:1,off:{},niv:Math.max(1,+PP.store('me-eq')||1)},demo=null,derniere=null;
  function sfx(n){PP.sfx.play(n)}
  function fr(v){return (+v).toLocaleString('fr-FR')}
  function sec(ms){return (ms/1000).toFixed(1).replace('.',',')+' s'}
  function tactile(){return document.body.classList.contains('pp-touch')||matchMedia('(pointer:coarse)').matches}
  function nomE(k){return k==='table'?TBL.n:J[k].n}
  function coulE(k){return k==='table'?TBL.c:J[k].c}
  function couleur(id){return CJ[Math.max(0,net.slot(id))%CJ.length]}

  /* petits sons de cartes */
  var ac=null;
  function son(f0,f1,d,v,ty,de){if(PP.sfx.muted||PP.settings.vol<=0)return;try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var t=ac.currentTime+(de||0),o=ac.createOscillator(),g=ac.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*PP.settings.vol/80,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
  function flip(){son(420+Math.random()*60,900,.07,.1,'triangle');son(1500,700,.05,.04,'sine',.05)}
  function carillon(k){[660,880,1320].forEach(function(f,i){son(f*(1+k*.06),f*(1+k*.06),.28,.1,'triangle',i*.06)})}

  /* ---------- niveaux ---------- */
  /* le nombre de coups pour 3 étoiles : un peu plus que quelqu'un qui n'oublie rien */
  function limite(o){return Math.ceil(o.n*(o.g===3?2.5:o.ap?1.5:1.9)+(o.pi||0)+(o.sw?1:0))}
  /* un monde : table, épreuve, table, épreuve, table, petit duel, table, épreuve, table, épreuve, grande table, puis le grand duel */
  var SUITE=['t0','e0','t1','e1','t2','v0','t3','e2','t4','e3','t5','v1'];
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],x=SUITE[i],z=+x[1],c=X.DEC[M.dec].c,L={w:w,i:i,d:.04+n/(NB-1)*1.02,dec:M.dec,c:c};
    if(x[0]==='t'){L.t='seul';L.o=M.o[z];L.lim=limite(L.o);L.n=z===5?'La grande table':L.o.g===3?'Les trios':L.o.om?'Les ombres':'Les paires';L.but=L.o.n+(L.o.g===3?' trios':' paires')+' à trouver'+(L.o.pi?', '+L.o.pi+' bombes':'');L.e3='finis en '+L.lim+' coups ou moins'}
    else if(x[0]==='e'){L.t='ep';L.k=M.j[z];L.n=J[L.k].n;L.N=w<3?5:w<7?6:7;L.but=L.N+' manches, 3 vies';L.e3='aucune manche ratée'}
    else{L.t='vs';L.boss=1;L.rob=ROB[w];L.gr=z;L.n=(z?'Grand duel : ':'Duel : ')+L.rob;L.o={n:Math.floor(z?8+w*.8:6+w*.6)};if(z&&w>1&&w!==3)for(var k in M.o[0])if(k==='om'||k==='sw')L.o[k]=1;L.bot=.27+w*.045+z*.06;L.but='Trouve plus de paires que lui';L.e3='gagne avec 4 paires d\'avance'}
    return L}
  function etoiles(){var s=PP.text('me-p');return /^[1-3]*$/.test(s)&&s.length<=NB?s:''}
  function total(){var t=0;etoiles().split('').forEach(function(x){t+=+x});return t}

  /* ---------- une partie ---------- */
  function partie(o){var s={live:o.live!==false,ph:'carte',ct:3,dep:1,t:0,n:0,N:1,vies:3,log:[],pts:[0,0],parts:[],mots:[],q:PP_REFLEX.rng((Math.random()*1e9)|0),last:performance.now(),iris:[480,300],dec:0,x:480,y:300,sac:[],vu:{},serie:0};for(var k in o)s[k]=o[k];return s}
  function oreille(s){return function(q){if(!s.live)return;if(q==='tourne')flip();if(q==='paire')carillon(Math.min(6,s.serie||0));if(q==='rate')son(220,130,.16,.12,'triangle');if(q==='echange'){son(300,700,.2,.08);son(700,300,.2,.08,'sine',.15);dit(s,'Deux cartes échangent leur place !',480,96,1.5)}if(q==='piege'){bruit(s,'hurt');secoue(s,9);dit(s,'Une bombe ! 2 coups de plus',480,96,1.5)}if(q==='fonte')son(1200,2400,.3,.06);if(q==='montre'||q==='cache')son(500,900,.12,.08,'triangle')}}
  function mettre(s,E,o){o=o||{};s.P=T.table(E,{z:o.z,mx:o.mx,ap:o.ap,dos:s.dec,ou:oreille(s),vite:o.vite});return s.P}
  function pige(s){var l=s.g;if(!s.sac.length)s.sac=U.mel(s.q,l);var i=l.length>1&&s.sac[0]===s.der?1:0;if(i>=s.sac.length){s.sac=s.sac.concat(U.mel(s.q,l));i=s.sac[1]===s.der?2:1}return s.sac.splice(i,1)[0]}
  /* nouvelle manche d'épreuve */
  function manche(s,M){s.vieux=s.ph==='bilan'?image(s):null;s.n=M?M.n:s.n+1;var k=M?M.k:pige(s),d=M?M.d:s.mix?Math.min(1.2,s.d+(s.n-1)*.03):s.d,neuf=!s.vu[k];s.k=s.der=k;s.vu[k]=1;s.J=J[k];s.dec=s.J.dec;s.c=s.J.c;s.titre=s.J.n;s.regle=s.J.r(d);s.o=X.manche(k,M?M.s:Math.floor(s.q()*1e9),d);if(s.o.P)s.o.P.ou=oreille(s);s.dep=M?!!M.dep:s.n===1;s.ct=M?M.ct:s.dep?3:!s.live?1.3:neuf?2.6:1.3;s.court=!neuf&&!s.dep;ph(s,'carte');s.res=null;s.fait=null;s.R=null;if(s.live&&CC)CC.cv.style.cursor=curseur(maCouleur())}
  function image(s){return {k:s.k,o:s.o,J:s.J,P:s.P,mot:s.mot,dec:s.dec,t:s.fige||0,salon:s.salon,au:s.au}}
  function ph(s,p){s.ph=p;s.t=0}
  function note(ms,par){var q=ms/par;return q<.75?['MÉMOIRE D\'ÉLÉPHANT','#3fe09a']:q<1?['EXCELLENT','#7fd4ff']:q<1.35?['TRÈS BIEN',CO.Y]:q<1.9?['BIEN',CO.P]:['UN PEU LENT','#ff9a5a']}
  function eclats(s,x,y,c,n){if(window.PP_LEGER)n=n>>1;for(var i=0;i<n;i++){var a=Math.random()*6.283,v=140+Math.random()*420;s.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:1,c:c,s:3+Math.random()*6,k:Math.random()*6})}}
  function bruit(s,n){if(s.live)sfx(n)}
  function secoue(s,k){if(s.live&&CC)CC.shake(k)}
  function dit(s,m,x,y,t){s.mots=s.mots.filter(function(q){return Math.abs(q.y-y)>30});s.mots.push({s:m,x:x,y:y,t:t||1.3})}

  /* résultat d'une épreuve */
  function rendu(s,r,x,y){if(!r||s.ph!=='jeu'||s.fait)return;if(x!=null){s.x=x;s.y=y}
    if(r===2){if(s.k!=='eclair')bruit(s,'eat');return}
    var ok=r===1,ms=Math.max(1,Math.round(s.t*1000));
    if(s.salon){finCourse(s,ok,ms);return}
    finManche(s,ok,ms,s.t>=s.o.lim?'TROP TARD !':'RATÉ !')}
  function finCourse(s,ok,ms){s.fait={ok:ok,ms:ms,t:s.t};if(ok){bruit(s,'pickup');eclats(s,s.x,s.y,couleur(net.me.id),30)}else{bruit(s,'hurt');secoue(s,8)}net.send({t:'me-h',n:s.sn,ms:ok?ms:-1})}
  function finManche(s,ok,ms,why){s.log.push({ok:ok,ms:ok?ms:-1,par:s.o.par,k:s.k});s.res={ok:ok,ms:ms,why:why,g:ok?note(ms,s.o.par):null};s.fige=s.t;ph(s,'bilan');s.dur=ok?1.25:2;if(ok){eclats(s,s.x,s.y,s.res.g[1],34);bruit(s,'pickup')}else{if(!s.essai)s.vies--;bruit(s,'lose');secoue(s,10)}}

  /* retourner une carte sur une table à soi, ou à deux sur le même écran */
  function retourne(s,i,qui){var P=s.P,E=P.E;if(i<0||s.ph!=='jeu'||!T.pret(P)||s.fait)return;
    if(s.mot==='vs'&&(s.tour!==qui||s.passe))return;
    if(E.fr[i]&&!E.e[i]){P.c[i].sh=1;bruit(s,'tick');if(s.live&&!s.bot)dit(s,'Gelée : trouve une paire juste à côté',480,96,1.6);return}
    var av=E.ou[qui]&&E.ou[qui].length,r=R.joue(E,i,qui);if(!r)return;
    if(r.q==='paire'){s.serie++;if(s.mot==='vs'){s.pts[qui]++;s.pq=[qui,1]}}if(r.q==='rate')s.serie=0;
    T.montre(P,r,s.mot==='vs'?cv(s,qui):null);if(s.bot&&!(s.live&&s.triche))R.voit(E,s.bot.m,[i],s.bot.garde,s.q);
    if(s.mot==='course')net.relay({t:'me-f',n:s.sn,i:i});
    if(r.q==='rate'&&s.mot==='vs')s.passe=1;
    if(R.gagne(E)){if(s.mot==='course'){s.gt=s.t;finCourse(s,true,Math.max(1,Math.round((s.t-P.prete)*1000)));return}s.gagne=1;ph(s,'finit')}
    return r}
  function cv(s,k){return k?(s.bot?'#5b6270':CO.B):CO.R}
  function changeTour(s){s.passe=0;s.tour=1-s.tour;s.tt=0;s.serie=0;R.ferme(s.P.E,function(){return true});if(s.bot)s.bot.at=.35;bruit(s,'tick');annonce(s,s.bot?(s.tour?'Au tour de '+s.bot.n:'À toi !'):'À J'+(s.tour+1)+' !',cv(s,s.tour))}
  function annonce(s,m,c){s.an={s:m,c:c,t:0}}

  /* le robot : sa souris va vers une carte, attend un peu, puis clique */
  function robot(s,dt){var b=s.bot,P=s.P,E=P.E;b.clic=Math.max(0,(b.clic||0)-dt*3);var moi=s.tour===1&&!s.passe&&s.ph==='jeu'&&T.pret(P);
    if(moi&&b.i==null){b.i=R.choix(E,b.m,1,s.q);b.dx=(s.q()-.5)*P.w*.4;b.dy=(s.q()-.5)*P.h*.4;b.at=.42+s.q()*.35}if(!moi)b.i=null;
    var p=b.i>=0&&b.i!=null?P.pl[E.p[b.i]]:null,tx=p?p.x+b.dx:480+Math.sin(performance.now()/1900)*230,ty=p?p.y+b.dy:478+Math.sin(performance.now()/1300)*24,k=1-Math.exp(-dt*(p?11:3));b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k;if(!p)return;b.at-=dt;if(b.at>0)return;
    b.clic=1;var i=b.i;b.i=null;retourne(s,i,1)}
  /* pilote : joue tout seul (démonstration, images du menu) */
  function pilote(s,dt){if(s.ph!=='jeu'||s.fait||!s.J)return;var o=s.o,j=s.J,b=j.but(o,s.t),k=1-Math.exp(-dt*10);s.cx=(s.cx==null?480:s.cx)+(b.x-(s.cx==null?480:s.cx))*k;s.cy=(s.cy==null?320:s.cy)+(b.y-(s.cy==null?320:s.cy))*k;s.wait=(s.wait||0)-dt;s.ap=Math.max(0,(s.ap||0)-dt*4);
    if(b.a&&s.wait<=0&&Math.hypot(s.cx-b.x,s.cy-b.y)<(b.r||40)*.5){s.wait=s.k==='grille'?.22:.4;s.ap=1;rendu(s,j.dn(o,s.t,b.x,b.y),b.x,b.y)}}

  function pas(s,dt){s.t+=dt;var i;for(i=s.parts.length-1;i>=0;i--){var p=s.parts[i];p.t-=dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=700*dt;if(p.t<=0)s.parts.splice(i,1)}
    for(i=s.mots.length-1;i>=0;i--){s.mots[i].t-=dt;if(s.mots[i].t<=0)s.mots.splice(i,1)}if(s.an&&(s.an.t+=dt)>1.15)s.an=null;
    if(s.P&&s.ph!=='carte'&&s.mot!=='ep'){s.P.bloc=s.mot==='vs'&&(s.passe||s.tour===1&&!!s.bot)||s.mot==='tour'&&s.tour!==net.me.id||!!s.fait;T.pas(s.P,dt);for(i in s.au)T.pas(s.au[i].P,dt)}
    if(s.pv)for(i in s.pv)s.pv[i]+=((s.pts[i]||0)-s.pv[i])*Math.min(1,dt*8);
    if(s.ph==='carte'){if(s.dep){var r=3-Math.floor(s.t);if(r!==s.cd&&r>0){s.cd=r;bruit(s,'count')}}if(s.t>=s.ct){s.cd=0;ph(s,'jeu');if(s.dep)bruit(s,'go')}return}
    if(s.ph==='jeu'){
      if(s.o&&s.mot==='ep'){if(s.J.pas)s.J.pas(s.o,dt,s.t);if(!s.fait&&s.t>=s.o.lim)rendu(s,-1)}
      if(s.mot==='course'&&!s.fait&&s.t>=s.lim)finCourse(s,false,0);
      if(s.mot==='vs'&&s.passe&&!s.P.E.at.length)changeTour(s);
      if(s.bot)robot(s,dt);return}
    if(s.ph==='finit'&&s.t>=1.7){ph(s,'fini');if(s.fin)s.fin(s);return}
    if(s.ph==='bilan'&&!s.salon&&s.t>=s.dur){if(s.vies<=0||s.n>=s.N){ph(s,'fini');if(s.fin)s.fin(s)}else manche(s)}}

  /* ---------- dessin ---------- */
  function coeur(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.8,-s*1.3,0,-s*.45);g.bezierCurveTo(s*.8,-s*1.3,s*1.7,-s*.1,0,s*.95);g.fill();g.restore()}
  function etoile(g,x,y,r,c){g.fillStyle=c;g.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
  function fleche(g,x,y,c,n){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.lineTo(20,12);g.lineTo(11,14);g.lineTo(6.5,22);g.closePath();g.fillStyle=c;g.strokeStyle='#fff';g.lineWidth=2.4;g.lineJoin='round';g.stroke();g.fill();if(n){g.font='600 14px "Inter Tight", system-ui, sans-serif';var w=g.measureText(n).width+16;box(g,17,20,w,23,8,c);lab(g,n,17+w/2,32,14,'#fff')}g.restore()}
  function joueurs(s){return (net.players||[]).map(function(p){return {id:p.id,n:p.name}})}
  function maCouleur(){return S&&S.salon?couleur(net.me.id):CO.R}
  function haut(s,g){if(!s.live)return;g.fillStyle=CO.K;g.fillRect(0,0,W,56);var i,x,E=s.P&&s.P.E;
    if(s.salon){var l=joueurs(s),rs=s.mot==='eq'?330:150,w=Math.min(176,(W-rs)/Math.max(1,l.length));l.forEach(function(p,i){var c=couleur(p.id),x=12+i*w,me=p.id===net.me.id,mort=s.rat&&s.rat[p.id]<0,ok=s.rat&&s.rat[p.id]>0,to=s.mot==='tour'&&s.tour===p.id;g.globalAlpha=mort?.4:1;box(g,x,9,w-8,38,9,to||s.mot!=='tour'&&me?c:'#2a2622');box(g,x,9,7,38,3.5,ok?CO.Y:c);if(to){U.rr(g,x,9,w-8,38,9);g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}lab(g,p.n,x+17,29,15,'#fff','left',w-64);big(g,Math.round(s.pv&&s.pv[p.id]||0),x+w-25,28,25,to||me&&s.mot!=='tour'?'#fff':CO.Y);g.globalAlpha=1});
      if(s.mot==='eq'){lab(g,'Niveau '+s.niv,W-304,29,17,CO.P,'left',92);var re=Math.max(0,s.max-E.rate),k=cl(re/s.max);box(g,W-206,21,120,15,7,'#3a342c');if(k>0)box(g,W-206,21,Math.max(14,120*k),15,7,k<.3?CO.R:k<.55?CO.Y:'#3fe09a');lab(g,re+' ♥',W-14,29,18,CO.P,'right')}
      else lab(g,'Manche '+s.sn+' / '+s.sN,W-14,29,17,CO.P,'right');return}
    if(s.mot==='vs'){[0,1].forEach(function(k){var c=cv(s,k),on=s.tour===k&&s.ph==='jeu'&&!s.passe,n=s.bot?(k?s.bot.n:'Toi'):'J'+(k+1),x0=k?W-262:12;box(g,x0,8,250,40,10,on?c:'#2a2622');if(on){U.rr(g,x0,8,250,40,10);g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}lab(g,n,k?W-28:28,29,18,'#fff',k?'right':'left',130);big(g,s.pts[k],k?x0+30:x0+220,28,30,on?'#fff':CO.Y)});lab(g,E.f+' / '+E.n+' paires',480,29,18,CO.P);return}
    lab(g,s.niv!=null?'Niveau '+(s.niv+1):s.titre,16,29,18,CO.P,'left',210);
    if(s.mot==='seul'){if(s.ph==='jeu'&&(i=T.regarde(s.P))){box(g,340,9,280,38,9,CO.Y);lab(g,'Mémorise les cartes',480,26,18,CO.K);g.fillStyle='rgba(20,18,16,.75)';g.fillRect(352,39,256*i,4);x=s.lim3;lab(g,'0 / '+x+' coups',W-46,29,18,CO.P,'right');etoile(g,W-26,28,11,CO.Y);return}var n=E.n,e=Math.min(26,400/n);for(i=0;i<n;i++){x=480+(i-(n-1)/2)*e;U.rr(g,x-e*.3,17,e*.6,22,3);g.fillStyle=i<E.f?'#3fe09a':'#3a342c';g.fill()}
      var r=E.coups<=s.lim3;lab(g,E.coups+' / '+s.lim3+' coups',W-46,29,18,r?CO.P:'#a79c88','right');etoile(g,W-26,28,11,r?CO.Y:'#4a443c');return}
    n=s.N;e=Math.min(30,360/n);for(i=0;i<n;i++){x=480+(i-(n-1)/2)*e;var v=s.log[i];if(!v)circ(g,x,28,i===s.log.length?7:5,i===s.log.length?CO.P:'#4a443c');else if(!v.ok){g.strokeStyle='#ff6a4a';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x-6,22);g.lineTo(x+6,34);g.moveTo(x+6,22);g.lineTo(x-6,34);g.stroke()}else circ(g,x,28,9,note(v.ms,v.par)[1])}
    if(!s.essai)for(i=0;i<3;i++)coeur(g,W-26-i*32,28,10,i<s.vies?CO.R:'#3a342c')}
  /* dans la course, les tables des autres sont en petit à droite, avec leur souris */
  function autres(s,g){var l=Object.keys(s.au).filter(function(i){return net.slot(i)>=0});if(!l.length)return;var c=l.length>3?2:1,r=Math.ceil(l.length/c),lw=246/c,lh=464/r,k=Math.min((lw-10)/676,(lh-34)/470);
    l.forEach(function(id,i){var a=s.au[id],P=a.P,w=676*k,h=470*k,x=704+(i%c)*lw+(lw-w)/2,y=64+Math.floor(i/c)*lh+(lh-h-26)/2,co=couleur(id),nm=nomDe(s,id);box(g,x-4,y,w+8,h+30,9,'rgba(20,18,16,.82)');box(g,x-4,y,w+8,25,9,co);g.fillStyle=co;g.fillRect(x-4,y+14,w+8,11);lab(g,nm,x+5,y+13,c>1?12:14,'#fff','left',w-46);lab(g,P.E.f+'/'+P.E.n,x+w-4,y+13,c>1?12:14,'#fff','right');
      g.save();g.beginPath();g.rect(x-4,y+25,w+8,h+5);g.clip();g.translate(x,y+27);g.scale(k,k);g.translate(-14,-64);T.dessine(P,g,{petit:1,coul:function(){return co}});if(a.x!=null&&performance.now()-a.tm<4000&&!R.gagne(P.E)){a.vx+=(a.x-a.vx)*.25;a.vy+=(a.y-a.vy)*.25;U.at(g,a.vx,a.vy,1/k*.8,function(){fleche(g,0,0,co)})}g.restore();
      if(R.gagne(P.E)){box(g,x+w/2-32,y+h/2+4,64,30,8,'#1f9d5a');lab(g,'FINI',x+w/2,y+h/2+20,17,'#fff')}})}
  function scene(s,g,t){if(s.mot==='ep'){s.J.draw(g,s.o,t);return}X.decor(g,s.dec);if(!s.P)return;
    T.dessine(s.P,g,{coul:s.mot==='vs'?function(q){return cv(s,+q)}:s.mot==='tour'||s.mot==='eq'?couleur:null,ck:maCouleur()});if(s.mot==='course')autres(s,g)}
  function peint(s,g){g.globalAlpha=1;if(!s||!s.o&&!s.P){X.decor(g,0);return}
    var t=s.ph==='jeu'?s.t:s.fige||0,a=s.ph==='carte'?cl(s.t/.38):1;
    if(s.ph==='carte'){if(a<1){g.save();if(s.vieux)scene(s.vieux,g,s.vieux.t);else{g.fillStyle=CO.K;g.fillRect(0,0,W,H)}g.restore()}annonceCarte(s,g,a)}
    else{g.save();scene(s,g,t);g.restore();dessus(s,g,t);if(s.ph==='jeu'&&s.t<.34){g.save();g.translate(0,-H*eo(s.t/.34));annonceCarte(s,g,1);g.restore()}}
    haut(s,g)}
  /* carte d'annonce, comme dans Réflexes : un rond de couleur part du dernier clic */
  function annonceCarte(s,g,k){var i,p=s.ph==='carte'?s.t:s.ct,a=bo((p-.12)/.3),long=s.dep;g.save();if(k<1){g.beginPath();g.arc(s.iris[0],s.iris[1],eo(k)*1150,0,6.29);g.clip()}g.fillStyle=s.c;g.fillRect(0,0,W,H);
    /* des cartes qui volent dans le fond */for(i=0;i<14;i++){var f=(p*(.1+i%4*.035)+i*.37)%1;g.save();g.translate((i*173+60)%W,H+80-f*(H+170));g.rotate(p*(i%2?.5:-.5)+i);U.rr(g,-26,-32,52,64,8);g.fillStyle='rgba(255,255,255,.09)';g.fill();g.restore()}
    if(!s.live){U.at(g,480,285,.7+.3*a,function(){big(g,s.titre.toUpperCase(),0,0,120,'#fff',860)});g.restore();return}
    if(s.court){U.at(g,480,300,.7+.3*a,function(){big(g,s.titre.toUpperCase(),0,0,96,'#fff',860)});g.restore();return}
    g.globalAlpha=cl(p/.25);big(g,s.titre.toUpperCase(),480,(long?150:250)+(1-a)*50,long?84:122,'#fff',860);g.globalAlpha=cl((p-.18)/.25);lab(g,s.regle,480,(long?226:352)+(1-a)*20,long?31:34,'#fff','center',890);
    if(!long){g.globalAlpha=cl((p-.3)/.25);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(330,470,300,8);g.fillStyle='#fff';g.fillRect(330,470,300*cl(1-p/s.ct),8);if(!s.salon)lab(g,'Clique pour passer',480,505,19,'rgba(255,255,255,.85)')}
    if(long){var n=3-Math.floor(Math.min(2.99,p)),h=p%1,z=1+.55*(1-eo(h/.28));g.globalAlpha=1;circ(g,480,385,98,'rgba(0,0,0,.2)');g.beginPath();g.arc(480,385,98,-Math.PI/2,-Math.PI/2+6.283*(1-Math.min(1,p/3)));g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.stroke();g.globalAlpha=cl(h/.1);U.at(g,480,385,z,function(){big(g,n,0,0,128,'#fff')})}
    g.globalAlpha=1;g.restore()}
  function saute(s){if(s.ph!=='carte'||s.salon||s.dep||s.court)return;if(s.t>.6)s.ct=Math.min(s.ct,s.t)}
  function dessus(s,g,t){var i,u;
    if(s.ph==='jeu'&&s.live&&(s.mot==='ep'||s.mot==='course')){u=cl(1-t/(s.mot==='ep'?s.o.lim:s.lim));g.fillStyle='rgba(20,18,16,.25)';g.fillRect(0,56,W,7);g.fillStyle=u<.25?CO.R:CO.Y;g.fillRect(0,56,W*u,7)}
    if(s.mot==='tour'&&s.ph==='jeu'&&s.tt!=null){u=cl(1-(PP.temps()-s.tt)/12000);g.fillStyle='rgba(20,18,16,.25)';g.fillRect(0,56,W,6);g.fillStyle=couleur(s.tour);g.fillRect(0,56,W*u,6)}
    s.parts.forEach(function(p){g.globalAlpha=cl(p.t*1.4);g.save();g.translate(p.x,p.y);g.rotate(p.k+p.t*7);g.fillStyle=p.c;g.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);g.restore()});g.globalAlpha=1;
    if(s.bot&&s.ph!=='fini'){var r=s.bot;if(r.clic>0)ring(g,r.x,r.y,6+(1-r.clic)*26,'rgba(255,255,255,'+r.clic+')',4);fleche(g,r.x,r.y,'#5b6270',r.n)}
    if(!s.live&&s.cx!=null&&s.ph==='jeu'&&s.mot==='ep'){if(s.ap>0)ring(g,s.cx,s.cy,8+(1-s.ap)*26,'rgba(255,255,255,'+s.ap+')',4);U.at(g,s.cx,s.cy,1.5,function(){fleche(g,0,0,CO.R)})}
    if(s.an&&s.live&&s.ph==='jeu'){var q=s.an,e=q.t<.25?bo(q.t/.25):1-eo((q.t-.85)/.3);if(e>0){g.globalAlpha=cl(e);U.at(g,480,300,.6+.4*e,function(){g.font='400 74px Anton, Impact, sans-serif';var w=Math.min(860,g.measureText(q.s.toUpperCase()).width+80);box(g,-w/2,-58,w,116,20,'rgba(20,18,16,.25)');box(g,-w/2,-64,w,116,20,q.c);big(g,q.s.toUpperCase(),0,-6,74,'#fff',w-50)});g.globalAlpha=1}}
    s.mots.forEach(function(m){bulle(g,m.s,m.x,m.y,cl(m.t*3))});
    if(s.salon&&s.ph==='jeu'&&s.fait){e=s.fait;bande(g,cl((s.t-e.t-(e.ok&&s.mot==='course'?.5:0))/.22),e.ok?couleur(net.me.id):CO.K,e.ok?sec(e.ms):'RATÉ !',e.ok?'On attend les autres':'Tu es éliminé de cette manche',CO.P)}
    if(s.ph==='bilan'&&s.res&&s.live){r=s.res;var k=cl(s.t/.22),f=s.salon?0:cl((s.t-(s.dur-.16))/.16);k*=1-f;if(s.salon)podium(s,g,k);else if(r.ok)bande(g,k,CO.K,sec(r.ms),r.g[0],r.g[1]);else bande(g,k,CO.R,r.why,s.regle,CO.P)}
    if(!s.live&&s.ph==='bilan'&&s.res&&s.res.ok)U.at(g,480,300,bo(s.t/.25),function(){big(g,'BRAVO !',4,5,130,'rgba(0,0,0,.35)');big(g,'BRAVO !',0,0,130,'#fff')});
    if(s.ph==='finit'&&!s.salon){var z=bo((s.t-.55)/.35);if(z>0){var tx=s.mot==='seul'?'BRAVO !':s.pts[0]>s.pts[1]?(s.bot?'TU GAGNES !':'J1 GAGNE !'):(s.bot?s.bot.n.toUpperCase():'J2')+' GAGNE !';U.at(g,480,290,z,function(){big(g,tx,5,6,120,'rgba(0,0,0,.4)',880);big(g,tx,0,0,120,'#fff',880)})}}}
  function bulle(g,m,x,y,a){if(a<=0)return;g.globalAlpha=a;g.font='700 18px "Inter Tight", system-ui, sans-serif';var w=g.measureText(m).width+28;x=Math.max(w/2+8,Math.min(W-w/2-8,x));box(g,x-w/2,y-17,w,34,9,'rgba(20,18,16,.94)');lab(g,m,x,y+1,18,'#fff');g.globalAlpha=1}
  function bande(g,k,c,a,b,ca){if(k<=0)return;var y=H-104*eo(k);g.fillStyle=c;g.fillRect(0,y,W,110);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,y,W,3);big(g,/^\d/.test(a)?a:a.toUpperCase(),34,y+53,58,ca,520,'left');lab(g,b,W-34,y+54,22,'rgba(255,255,255,.92)','right',420)}
  function podium(s,g,k){var r=s.res,l=r.l;if(!l.length){bande(g,k,CO.K,'PERSONNE !','Aucune réussite sur cette manche',CO.P);return}var me=l[0]===net.me.id;bande(g,k,couleur(l[0]),me?'TU GAGNES !':nomDe(s,l[0])+' GAGNE !','','#fff');if(k<1)return;
    l.slice(0,3).forEach(function(i,n){var a=eo((s.t-.2-n*.1)/.25);g.globalAlpha=a;lab(g,(n+1)+'. '+nomDe(s,i),W-190+(1-a)*40,H-83+n*31,19,'#fff','right',210);lab(g,r.tb?r.r[i]+' paire'+(r.r[i]>1?'s':''):sec(r.r[i])+' · +'+(3-n),W-34+(1-a)*40,H-83+n*31,19,'#fff','right');g.globalAlpha=1})}
  function nomDe(s,id){return s.noms&&s.noms[id]||joueurs(s).filter(function(p){return p.id===id}).map(function(p){return p.n})[0]||'?'}

  /* ---------- lancer, finir ---------- */
  function lance(C,mk,f){C.cv.parentNode.querySelectorAll('.av-fete').forEach(function(e){e.remove()});panneau='jeu';stopDemo();vue().classList.remove('av-on','sr-non');sansRegle();retour(C,true);S=mk();S.fin=f;S.relance=function(){lance(C,mk,f)};if(S.mot==='ep')manche(S);C.cv.style.cursor=curseur(CO.R);touches(C);C.go();
    var st=C.cv.parentNode;st.classList.remove('rx-in');void st.offsetWidth;st.classList.add('rx-in');
    if(tactile()&&window.PP_fs&&!PP_fs.isOn(st))setTimeout(function(){if(!PP_fs.isOn(st)&&panneau==='jeu')PP_fs.toggle(st)},30);else try{st.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
  function curseur(c){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M3 3l23 13.700-10.200 2.500L10.500 28.500z" fill="'+c+'" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>')+'") 3 3, crosshair'}
  function touches(C){C.keysText(S&&S.mot!=='ep'?'Souris ou doigt : clique une carte pour la retourner · clavier : <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> puis <kbd>Espace</kbd>':'Tout se joue à la souris ou au doigt')}
  function stats(l){return '<span class="rx-st">'+l.map(function(x){return '<span><b>'+x[0]+'</b><small>'+x[1]+'</small></span>'}).join('')+'</span>'}
  function barres(s){var m=Math.max.apply(null,s.log.map(function(x){return x.ok?x.ms/x.par:0}).concat([.1]));return '<span class="rx-bar">'+s.log.map(function(x,i){return '<i class="'+(x.ok?'':'ko')+'" style="--h:'+(x.ok?Math.max(14,Math.round(x.ms/x.par/m*100)):100)+'%;--c:'+(x.ok?note(x.ms,x.par)[1]:'#e2361b')+';animation-delay:'+(i*.04).toFixed(2)+'s"><b>'+(x.ok?(x.ms/1000).toFixed(1).replace('.',','):'×')+'</b></i>'}).join('')+'</span>'}
  function chrono(s){var a=s.log.filter(function(x){return x.ok});return {ok:a.length,ko:s.log.length-a.length,ms:a.reduce(function(q,x){return q+x.ms},0),par:a.reduce(function(q,x){return q+x.par},0)}}
  function etl(n){return '<span class="av-st">'+[1,2,3].map(function(i){return '<i class="'+(i<=n?'on':'')+'" style="animation-delay:'+i*.18+'s">★</i>'}).join('')+'</span>'}
  function liens(a){return '<span class="av-lk">'+(a||[]).concat([['menu','Menu du jeu']]).map(function(x){return '<button type="button" class="mm-link" data-me="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</span>'}
  function rec(nb,n,v){return nb?'<b class="rx-rec">Nouveau record en '+n+' !</b>':'<small>Record en '+n+' : '+(v||'—')+'</small>'}
  function fete(C){var st=C.cv.parentNode,b=document.createElement('div'),c=[CO.R,CO.Y,CO.B,CO.G,CO.V];b.className='av-fete';for(var i=0;i<40;i++){var e=document.createElement('i');e.className='c';e.style.cssText='left:'+(Math.random()*100)+'%;animation-delay:'+(Math.random()*.7).toFixed(2)+'s;--r:'+Math.round(Math.random()*720-360)+'deg;background:'+c[i%5];b.appendChild(e)}st.appendChild(b);setTimeout(function(){b.remove()},3200)}
  function gagne(n,w){try{PP.zg.earn(n,w,true)}catch(e){}}
  function ecran(C,t,h,b,cb,ok){C.stop();C.over(t,h,b,cb);if(ok){fete(C);sfx('win')}else sfx('lose')}
  function score(s,n){return '<span class="po-sc">'+(s.bot?'Toi':'J1')+' <b class="rx-gd">'+s.pts[0]+'</b> – <b class="rx-gd">'+s.pts[1]+'</b> '+esc(n)+'</span>'}

  function regleT(o){return o.g===3?'Trouve les 3 cartes pareilles, en peu de coups':o.om?'Chaque dessin va avec son ombre':o.pi?'Trouve les paires, et retiens où sont les bombes':o.gl?'Trouve une paire à côté de la glace pour la faire fondre':o.sw?'2 erreurs de suite, et deux cartes échangent leur place':'Trouve les paires en peu de coups'}
  function mkSeul(o,g,p){var s=partie(p);s.mot='seul';s.regle=regleT(o);s.lim3=limite(o);mettre(s,R.genere(o,g),{ap:o.ap});return s}
  function etSeul(s){var c=s.P.E.coups;return c<=s.lim3?3:c<=Math.ceil(s.lim3*1.4)?2:1}
  function mkVs(o,p){var s=partie(p);s.mot='vs';s.tour=0;s.regle=p.rn?'Chacun son tour : une paire trouvée et tu rejoues':'Chacun son tour, une paire trouvée et on rejoue';if(p.rn)s.bot={n:p.rn,garde:p.rg,m:{},x:480,y:480,dx:0,dy:0,at:0,i:null};mettre(s,R.genere(o,Math.floor(Math.random()*1e9)));return s}
  function jouerNiveau(C,n){var L=niveau(n),b={niv:n,titre:'Niveau '+(n+1),c:L.c,dec:L.dec,d:L.d},mk;
    if(L.t==='seul')mk=function(){return mkSeul(L.o,Math.floor(Math.random()*1e9),b)};
    if(L.t==='ep')mk=function(){return partie({mot:'ep',niv:n,g:[L.k],N:L.N,d:L.d})};
    if(L.t==='vs')mk=function(){b.titre=L.n;b.rn=L.rob;b.rg=L.bot;return mkVs(L.o,b)};
    lance(C,mk,function(s){var st=0,h='';
      if(L.t==='seul'){st=etSeul(s);h=stats([[s.P.E.coups,'coups'],[s.lim3,'pour 3 étoiles']])}
      if(L.t==='ep'){st=Math.max(0,s.vies);h=barres(s)}
      if(L.t==='vs'){var e=s.pts[0]-s.pts[1];st=e>=4?3:e>=2?2:e>0?1:0;h=score(s,s.bot.n)}
      var p=etoiles(),neuf=st&&n===p.length;if(st&&(neuf||st>+p.charAt(n))){PP.text('me-p',neuf?p+st:p.slice(0,n)+st+p.slice(n+1));C.best('et',total())}
      if(neuf)gagne(3+L.w+(L.gr?10:L.boss?4:0),'niveau réussi à Memory');if(st&&(L.boss||L.i===10))C.win();
      h=(st?PP.parcours.bande({mondes:PMON,pm:PM,etoiles:etoiles(),n:n,gagne:true}):'')+etl(st)+h+'<small>'+(st===3?'Parfait, tu ne peux pas faire mieux':'3 étoiles : '+L.e3)+'</small>';var suiv=st&&n<NB-1;
      ecran(C,st?(n===NB-1&&neuf?'Parcours terminé !':L.boss?'Tu bats '+L.rob+' !':'Niveau '+(n+1)+' réussi !'):'Niveau '+(n+1)+' raté',h+liens([['niveaux','Voir le parcours']].concat(suiv?[['encore','Rejouer']]:[])),suiv?'Niveau suivant':'Réessayer',function(){jouerNiveau(C,suiv?n+1:n)},st>0)})}

  function rapide(C,m){var D=DIF[diff],k=diff,re=function(){rapide(C,m)};
    if(m==='grand')lance(C,function(){return mkSeul(D.o,Math.floor(Math.random()*1e9),{titre:'Le grand jeu',c:D.c,dec:Math.floor(Math.random()*X.DEC.length),d:D.d})},function(s){var c=s.P.E.coups,nb=C.best(D.rk,c,true),st=etSeul(s);if(st>1)C.win();if(nb)gagne(3+k*2,'record à Memory');
      ecran(C,'Bravo !',etl(st)+stats([[c,'coups'],[s.lim3,'pour 3 étoiles']])+rec(nb,D.n,(C.best(D.rk)||'—')+' coups')+liens(),'Rejouer',re,true)});
    if(m==='mix')lance(C,function(){return partie({mot:'ep',mix:1,g:X.ordre,N:8,d:D.d})},function(s){var c=chrono(s),ok=s.vies>0,pts=Math.round(c.ok*100*Math.max(.4,Math.min(1.6,c.par/(c.ms||1)))),nb=ok&&C.best('mix-'+D.id,pts);if(ok&&c.ko<=1)C.win();if(nb)gagne(3+k*2,'record à Memory');
      ecran(C,ok?'Bien joué !':'Perdu à la manche '+s.n,barres(s)+stats([[pts,'points'],[c.ok+' / '+s.N,'réussies']])+rec(nb,D.n,C.best('mix-'+D.id))+liens(),'Rejouer',re,ok)});
    if(m==='bot')lance(C,function(){return mkVs({n:[7,9,11,15][k]},{titre:BOT[k],c:D.c,dec:Math.floor(Math.random()*X.DEC.length),d:D.d,rn:BOT[k],rg:D.bot})},function(s){var ok=s.pts[0]>s.pts[1];if(ok){C.win();gagne([2,4,6,10][k],BOT[k]+' battu à Memory')}
      ecran(C,ok?'Tu bats '+BOT[k]+' !':BOT[k]+' gagne',score(s,BOT[k])+liens(),'Revanche',re,ok)});
    if(m==='duo')lance(C,function(){return mkVs({n:[7,11,15,21][k]},{titre:'2 joueurs',c:D.c,dec:Math.floor(Math.random()*X.DEC.length),d:D.d})},function(s){var w=s.pts[0]>s.pts[1]?0:1;ecran(C,'J'+(w+1)+' gagne !',score(s,'J2')+liens(),'Revanche',re,true)})}
  function seul(C,g){var D=DIF[diff];lance(C,function(){return partie({mot:'ep',essai:1,g:[g],N:3,d:D.d})},function(s){var c=chrono(s),ok=c.ok===3,moy=Math.round(c.ms/Math.max(1,c.ok)),nb=ok&&C.best('m-'+g+'-'+D.id,moy,true),r=C.best('m-'+g+'-'+D.id);if(nb)gagne(2+diff,'record à '+J[g].n);
    ecran(C,ok?sec(moy)+' de moyenne':'Il en manque '+(3-c.ok),barres(s)+(ok?'':'<small>Réussis les 3 manches pour marquer un temps</small><br>')+rec(nb,D.n,r?sec(r):'')+liens(),'Rejouer',function(){seul(C,g)},ok)})}

  /* ---------- menu ---------- */
  function vue(){return $('v-'+ID)}
  function pan(C){var v=vue(),p=v.querySelector('.av.rx:not(.rx-bas)');if(!p){p=document.createElement('section');p.className='av rx';v.insertBefore(p,v.querySelector('.ag-modes'));p.addEventListener('click',function(e){var b=e.target.closest('[data-me]');if(b&&!b.disabled)agit(C,b.dataset.me)});
      p.addEventListener('pointerover',function(e){var c=e.target.closest('.rx-j');if(c&&e.pointerType==='mouse'&&c!==survol)anime(c)});p.addEventListener('pointerleave',function(){anime(null)})}return p}
  function sansRegle(){var e=vue().querySelector('.rx-bas');if(e)e.hidden=true}
  function regle(h){var v=vue(),e=v.querySelector('.rx-bas');if(!e){e=document.createElement('div');e.className='av rx rx-bas'}e.innerHTML=h;e.hidden=false;function place(){if(v.lastElementChild!==e)v.appendChild(e)}place();setTimeout(place,60);setTimeout(place,1500)}
  function ouvre(C){sansRegle();C.stop();C.hide();S=null;if(window.PP_fs&&PP_fs.isOn(C.cv.parentNode))PP_fs.toggle(C.cv.parentNode);retour(C,false);vue().classList.remove('sr-non');vue().classList.add('av-on','av-solo')}
  function retour(C,on){var v=vue(),b=v.querySelector('.av-ret');if(!b){b=document.createElement('button');b.type='button';b.className='av-back av-ret';b.dataset.me='menu';b.textContent='← Menu du jeu';v.insertBefore(b,$(ID+'-hud'))}b.hidden=!on}
  /* icônes des modes : elles bougent toutes seules (voir memory.css) */
  var ICO={
    grand:'<svg class="ic-pai" viewBox="0 0 32 28" aria-hidden="true"><g class="a"><rect x="3" y="4" width="12" height="20" rx="2"/><path class="n" d="M9 9.500l1.500 3 3.200.4-2.400 2.200.7 3.200L9 16.800l-3 1.500.7-3.200-2.400-2.200 3.200-.4z"/></g><g class="b"><rect x="17" y="4" width="12" height="20" rx="2"/><path class="n" d="M23 9.500l1.500 3 3.200.4-2.400 2.200.7 3.200-3-1.500-3 1.500.7-3.200-2.400-2.200 3.200-.4z"/></g></svg>',
    mix:'<svg class="ic-mix" viewBox="0 0 32 28" aria-hidden="true"><rect x="4" y="2" width="11" height="11" rx="2"/><rect x="17" y="2" width="11" height="11" rx="2"/><rect x="17" y="15" width="11" height="11" rx="2"/><rect x="4" y="15" width="11" height="11" rx="2"/></svg>',
    bot:'<svg class="ic-bot" viewBox="0 0 32 28" aria-hidden="true"><g class="t"><path d="M15 3h2v3h-2z"/><circle class="a" cx="16" cy="2.600" r="2.100"/><path class="o" d="M3 11.500h2.200v6H3zM26.800 11.500H29v6h-2.200z"/><rect x="6" y="5.500" width="20" height="19" rx="3"/><g class="y"><rect class="n" x="10.500" y="10" width="4" height="5" rx="1"/><rect class="n" x="17.500" y="10" width="4" height="5" rx="1"/></g><rect class="n b" x="11" y="18.500" width="10" height="2.400" rx="1"/></g></svg>',
    duo:'<svg class="ic-duo" viewBox="0 0 32 28" aria-hidden="true"><g><circle cx="9.500" cy="9" r="4"/><path d="M4 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g><g><circle cx="22.500" cy="9" r="4"/><path d="M17 25v-4.500a5.500 5.500 0 0 1 11 0V25z"/></g></svg>'};
  function carteM(k,n,d,x){return '<button type="button" class="av-c rx-m" data-me="r:'+k+'"><span class="av-i">'+ICO[k]+'</span><span class="av-n">'+n+'</span><span class="av-d">'+d+'</span><span class="av-x" data-x="'+k+'">'+(x||'')+'</span></button>'}
  function recs(C){var D=DIF[diff],a=C.best('mix-'+D.id),g=C.best(D.rk);return {grand:g?'Record '+g+' coups':'',mix:a?'Record '+fr(a)+' points':'',bot:diff===3?'Face au Patron':'Face à '+BOT[diff],duo:''}}
  function menu(C){ouvre(C);panneau='menu';var p=etoiles(),n=Math.min(NB-1,p.length),L=niveau(n),R0=recs(C),h;
    h='<div class="av-hero rx-hero"><div class="rx-demo"><canvas width="960" height="540" aria-hidden="true"></canvas></div><div class="av-gt"><small>Parcours · monde '+(L.w+1)+' · '+PMON[L.w].n+'</small><b>Niveau '+(n+1)+'</b><i>'+esc(L.n)+', '+L.but.charAt(0).toLowerCase()+L.but.slice(1)+'</i>'+PP.parcours.bande({mondes:PMON,pm:PM,etoiles:p})+'<div class="av-pg"><em>'+p.length+' / '+NB+' niveaux · '+total()+' ★</em></div><div class="av-hb"><button type="button" class="av-big" data-me="n:'+n+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg><span>'+(p.length?'Continuer':'Commencer')+'</span></button><button type="button" class="av-line" data-me="niveaux">Voir le parcours</button></div></div></div>';
    h+='<section class="av-sec rx-sec"><h3>Partie rapide</h3><div class="rx-dif" role="radiogroup" aria-label="Difficulté"><i class="rx-pil" aria-hidden="true"></i>'+DIF.map(function(D,i){return '<button type="button" role="radio" aria-checked="'+(i===diff)+'" data-me="d:'+i+'">'+D.n+'</button>'}).join('')+'</div><p class="rx-dt" aria-live="polite"><span>'+DIF[diff].t+'</span></p>'+
      '<div class="av-g rx-rap">'+carteM('grand','Le grand jeu','Toutes les paires, en peu de coups',R0.grand)+carteM('mix','8 épreuves','Toutes les épreuves mélangées, 3 vies',R0.mix)+carteM('bot','Contre le robot','Chacun son tour, tu vois sa souris',R0.bot)+carteM('duo','2 joueurs','Même écran, chacun son tour','')+'</div></section>';
    h+='<section class="av-sec rx-sec"><h3>Les 8 épreuves</h3><div class="rx-g">'+X.ordre.map(function(g,i){return '<button type="button" class="rx-j" data-me="j:'+g+'" data-g="'+g+'" style="--i:'+i+'"><canvas width="480" height="270" aria-hidden="true"></canvas><b>'+J[g].n+'</b><small></small></button>'}).join('')+'</div></section>';
    regle('<section class="av-sec av-how rx-sec"><h3>Comment jouer</h3><div><p>Clique une carte pour la retourner, puis une autre. Si elles sont pareilles, la paire est gagnée. Sinon elles se recachent : retiens où elles sont. Tu n\'as pas besoin d\'attendre, tu peux cliquer tout de suite sur une autre carte.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Memory. Vous pouvez faire la course, chacun sur sa table, jouer chacun son tour, ou finir les niveaux tous ensemble.</p></div></section>');
    pan(C).innerHTML=h;teinte(C);tuiles(C);lanceDemo(C)}
  function teinte(C){var p=pan(C);p.style.setProperty('--rx',DIF[diff].c);p.style.setProperty('--k',diff)}
  function change(C,i){if(i===diff)return;var av=diff;diff=i;PP.store('me-dif',i);var p=pan(C),R0=recs(C);teinte(C);p.querySelectorAll('.rx-dif button').forEach(function(b,k){b.setAttribute('aria-checked',k===i)});p.querySelector('.rx-dt').innerHTML='<span class="'+(i>av?'dr':'ga')+'">'+DIF[i].t+'</span>';
    p.querySelectorAll('[data-x]').forEach(function(e){if(e.textContent!==R0[e.dataset.x]){e.textContent=R0[e.dataset.x];e.classList.remove('rx-chg');void e.offsetWidth;e.classList.add('rx-chg')}});
    p.querySelectorAll('.rx-j').forEach(function(b,k){b.classList.remove('rx-tour');void b.offsetWidth;b.style.setProperty('--i',k%4+(k>>2));b.classList.add('rx-tour');setTimeout(function(){if(b.isConnected&&diff===i)tuile(C,b)},170+(k%4+(k>>2))*45)});
    if(demo&&demo.mot==='ep')demo.d=DIF[i].d}
  function tuiles(C){pan(C).querySelectorAll('.rx-j').forEach(function(b){if(b.querySelector('canvas'))tuile(C,b)})}
  function toile(c){return c._g||(c._g=c.getContext('2d'))}
  function dansTuile(c,f){var x=toile(c);x.save();x.setTransform(.558,0,0,.558,-27.8,-31.2);f(x);x.restore();x.setTransform(1,0,0,1,0,0)}
  /* petites images : le vrai jeu, joué par un robot */
  function apercu(k,d,gr){var s=partie({live:false,mot:'ep',g:[k],N:1e9,d:d,q:PP_REFLEX.rng(gr)});manche(s);ph(s,'jeu');return s}
  /* l'image d'une table de niveau : quelques cartes déjà retournées */
  function apercuTable(L,n){var P=T.table(R.genere(L.o,L.g),{z:[70,890,84,516],dos:L.dec,vite:1}),E=P.E,q=PP_REFLEX.rng(n+3),m={},i,k;E.v.forEach(function(v,i){m[i]=1});for(i=0;i<(E.g===3?3:4);i++){k=R.choix(E,m,0,q);if(k>=0)R.joue(E,k,0)}k=R.choix(E,{},0,q);if(k>=0)R.joue(E,k,0);E.v.forEach(function(v,i){if(E.pi||v<0&&!m.b){m.b=1;E.e[i]=3}P.c[i].a=E.e[i]?1:0});return P}
  var AV={place:1,suite:.8,disparue:4,bonneteau:2.3,change:1,grille:1,nouvelle:5.2,eclair:6};
  function peintNiveau(c,n){var L=niveau(n);if(L.t==='seul'){var P=c._P||(c._P=apercuTable(L,n));dansTuile(c,function(x){X.decor(x,L.dec);T.dessine(P,x)})}else if(L.t==='ep')fixe(c,L.k,Math.min(.6,L.d))}
  function fixe(c,k,d){var s=apercu(k,d,X.ordre.indexOf(k)*13+4);for(var i=0;i<AV[k]*30&&s.ph==='jeu';i++){pilote(s,1/30);if(s.ph==='jeu')pas(s,1/30)}s.cx=null;dansTuile(c,function(x){x.save();s.J.draw(x,s.o,s.ph==='jeu'?s.t:s.fige);x.restore()})}
  function tuile(C,b){var k=b.dataset.g,D=DIF[diff],sm=b.querySelector('small'),r=C.best('m-'+k+'-'+D.id);sm.textContent=r?'Record '+sec(r):'Pas encore de record';fixe(b.querySelector('canvas'),k,D.d)}
  var survol=null,sr=0;
  function anime(b){cancelAnimationFrame(sr);if(survol&&survol.isConnected&&CC)tuile(CC,survol);survol=b;if(!b)return;var s=null,l=0;(function f(t){if(survol!==b||!b.isConnected||panneau!=='menu')return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;if(!s||s.ph!=='jeu'&&s.t>.7)s=apercu(b.dataset.g,DIF[diff].d,1+Math.floor(Math.random()*1e6));if(s.ph==='jeu')pilote(s,dt);if(s.ph==='jeu')pas(s,dt);else s.t+=dt;dansTuile(b.querySelector('canvas'),function(x){x.save();s.J.draw(x,s.o,s.ph==='jeu'?s.t:s.fige);x.restore();if(s.ph==='jeu')dessus(s,x,s.t)});sr=requestAnimationFrame(f)})(performance.now())}
  /* la démonstration : une table, puis des épreuves, à tour de rôle */
  var dr=0;
  function stopDemo(){cancelAnimationFrame(dr);cancelAnimationFrame(sr);dr=0;demo=null;survol=null}
  function demoTable(o,dec,z){var s=partie({live:false,mot:'vs',titre:'Memory',c:'#b8560c',dec:dec,ct:.9});s.dep=0;s.tour=1;s.bot={n:'',garde:.9,m:{},x:480,y:480,dx:0,dy:0,at:0,i:null};mettre(s,R.genere(o,Math.floor(Math.random()*1e9)),{z:z||[50,910,72,516]});return s}
  function neufDemo(n){var D=DIF[diff];if(n%2===0)return demoTable({n:6},WO[(Math.floor(Math.min(NB-1,etoiles().length)/PM)+(n>>1))%WO.length].dec,[122,838,72,520]);
    var s=partie({live:false,mot:'ep',g:X.ordre.filter(function(k){return k!=='eclair'}),N:1e9,d:Math.min(.4,D.d)});s.der=neufDemo.d;manche(s);neufDemo.d=s.k;s.ct=.9;s.cx=480;s.cy=480;return s}
  function pasDemo(s,dt){if(s.mot==='ep')pilote(s,dt);pas(s,dt);if(s.mot==='vs'&&s.tour===0&&!s.passe){s.tour=1}if(s.mot==='vs'&&s.ph==='finit'){s.res={ok:1};ph(s,'bilan');s.dur=99;s.fige=0}return s.ph==='bilan'&&s.t>1.2||s.ph==='fini'}
  function lanceDemo(C){stopDemo();var c=pan(C).querySelector('.rx-demo canvas');if(!c)return;var g=toile(c),calme=matchMedia('(prefers-reduced-motion:reduce)').matches,n=0,l=0;demo=neufDemo(n);if(calme)for(var i=0;i<170;i++)pasDemo(demo,1/30);
    (function f(t){if(!demo||!c.isConnected||PP.cur()!==ID)return;var dt=l?Math.min(.05,(t-l)/1000):0;l=t;var r=c.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){if(!calme&&pasDemo(demo,dt)){var v=image(demo);demo=neufDemo(++n);demo.vieux=v}peint(demo,g)}if(calme)return;dr=requestAnimationFrame(f)})(performance.now())}

  /* les niveaux : le parcours commun à tous les jeux (parcours.js), avec une image du vrai jeu qui bouge */
  function carteN(C,sel){ouvre(C);stopDemo();panneau='niveaux';PP.parcours.ouvre(pan(C),{id:ID,mondes:PMON,pm:PM,etoiles:etoiles(),ico:ICO.bot,vif:true,apercu:apercuN,sel:sel,jouer:function(n){jouerNiveau(C,n)},retour:function(){menu(C)},
      niveau:function(n){var L=niveau(n);return {n:L.n,but:L.but,boss:L.boss,e:L.t==='seul'?['Finis la table','Finis en '+Math.ceil(L.lim*1.4)+' coups au plus','Finis en '+L.lim+' coups au plus']:L.t==='ep'?['Garde au moins une vie','Une erreur au plus','Aucune erreur']:['Gagne le duel','Gagne avec 2 paires d\'avance','Gagne avec 4 paires d\'avance']}}});
    window.scrollTo(0,0)}
  /* l'image d'un niveau : un robot joue la vraie table ou la vraie épreuve ; elle reste fixe pour un niveau bloqué */
  function apercuN(c,n,t){var L=niveau(n),a=c._a;if(!a&&t>.5){peintNiveau(c,n);return}if(!a)a=c._a={t:0,fin:1};var dt=Math.max(0,Math.min(.05,t-a.t)),s;a.t=t;
    if(a.fin){a.fin=0;a.s=L.t==='seul'?demoTable(L.o,L.dec):apercu(L.k,Math.min(.5,L.d),n+1+Math.floor(t*7));a.s.ph='jeu'}s=a.s;if(pasDemo(s,dt)||s.t>25)a.fin=1;dansTuile(c,function(x){peint(s,x)})}
  function agit(C,a){var p=a.split(':');if(p[0]!=='rg')sfx('ui');if(a==='menu')menu(C);else if(a==='regl')attente(C);else if(a==='niveaux')carteN(C);else if(a==='encore'&&S&&S.relance)S.relance();else if(p[0]==='n')jouerNiveau(C,+p[1]);else if(p[0]==='d')change(C,+p[1]);else if(p[0]==='r')rapide(C,p[1]);else if(p[0]==='j')seul(C,p[1])}
  document.addEventListener('click',function(e){if(PP.cur()!==ID||!CC)return;var b=e.target.closest('[data-me]');if(!b||b.closest('.av.rx'))return;e.preventDefault();var p=b.dataset.me.split(':');
    if(p[0]==='rg'){if(!net.isHost)return;sfx('ui');if(p[1]==='N')REG.N=+p[2];if(p[1]==='d')REG.d=+p[2];if(p[1]==='m')REG.m=p[2];if(p[1]==='niv')REG.niv=1;if(p[1]==='j'){if(REG.off[p[2]])delete REG.off[p[2]];else if(Object.keys(REG.off).length<SAL.length-1)REG.off[p[2]]=1;else PP.toast('Garde au moins une épreuve','warn')}attente(CC);envoieReg();return}
    agit(CC,b.dataset.me)});

  /* ---------- salon ---------- */
  var EXP={course:'Chacun sa table : tu vois celles des autres en petit, avec leur souris. Le premier qui finit marque 3 points, le deuxième 2, le troisième 1.',tour:'La même table pour tous. Chacun son tour, et une paire trouvée te fait rejouer.',eq:'Tous ensemble sur la même table, et tout le monde joue en même temps. Finissez les niveaux sans perdre tous vos cœurs !'};
  /* en équipe : 10 mondes de 6 niveaux, puis on recommence avec plus de cartes */
  function bandeEq(niv,ga){var i=(niv-1)%60;return '<span class="me-bande">'+PP.parcours.bande({mondes:PMON,pm:6,etoiles:'3'.repeat(i+(ga?1:0)),n:i,gagne:!!ga})+'</span>'}
  function reglages(){function r(k,l,v){return '<span class="rx-rg"><em>'+l+'</em><span>'+v.map(function(x){return '<button type="button" data-me="rg:'+k+':'+x[0]+'" aria-pressed="'+(REG[k]===x[0])+'">'+x[1]+'</button>'}).join('')+'</span></span>'}
    var h=r('m','Mode',MOD);if(REG.m==='eq')return h+bandeEq(REG.niv)+'<span class="rx-rg"><em>Niveau</em><span><span class="rx-dit">Vous êtes au niveau '+REG.niv+'</span>'+(REG.niv>1?'<button type="button" data-me="rg:niv">Repartir du niveau 1</button>':'')+'</span></span>';
    h+=r('N','Manches',[[1,'1'],[3,'3'],[5,'5'],[10,'10']])+r('d','Difficulté',DIF.map(function(D,i){return [i,D.n]}));if(REG.m==='course')h+='<span class="rx-rg jx"><em>Épreuves</em><span>'+SAL.map(function(k){return '<button type="button" style="--c:'+coulE(k)+'" data-me="rg:j:'+k+'" aria-pressed="'+!REG.off[k]+'">'+nomE(k)+'</button>'}).join('')+'</span></span>';return h}
  function regInvite(m){if(!m)return '';var off=m.off||[],n=MOD.filter(function(x){return x[0]===m.m})[0][1];return '<span class="rx-rg"><em>Mode</em><span class="rx-dit">'+n+'</span></span>'+(m.m==='eq'?bandeEq(m.niv):'')+'<span class="rx-rg"><em>Partie</em><span class="rx-dit">'+(m.m==='eq'?'Niveau '+m.niv:m.N+' manche'+(m.N>1?'s':'')+' · '+DIF[m.d].n)+'</span></span>'+(m.m==='course'?'<span class="rx-rg jx"><em>Épreuves</em><span>'+SAL.map(function(k){return '<button type="button" disabled style="--c:'+coulE(k)+'" aria-pressed="'+(off.indexOf(k)<0)+'">'+nomE(k)+'</button>'}).join('')+'</span></span>':'')}
  function envoieReg(){net.broadcast({t:'me-set',m:REG.m,niv:REG.niv,N:REG.N,d:REG.d,off:Object.keys(REG.off)})}
  function salon(C){var v=vue();sansRegle();stopDemo();S=null;HO=null;panneau='salon';v.classList.remove('av-on','av-solo','sr-non');retour(C,false);C.cv.style.cursor=curseur(couleur(net.me.id));C.keysText('Le chef du salon choisit le mode : la course, chacun son tour, ou tous ensemble');
    C.listen(function(m,from){recoit(C,m,from)});attente(C);if(net.isHost)envoieReg();else net.send({t:'me-q'})}
  function attente(C,t,h,b){C.stop();var m=net.isHost?REG.m:C._set?C._set.m:'course';C.over(t||'Memory entre potes',(h||'<span class="me-exp">'+EXP[m]+'</span>')+(net.isHost?t?'<span class="av-lk"><button type="button" class="mm-link" data-me="regl">Changer les réglages</button></span>':'<span class="rx-regs">'+reglages()+'</span>':t?'<i class="rx-att">Le chef du salon lance la suite</i>':'<span class="rx-regs rx-set">'+regInvite(C._set)+'</span><i class="rx-att">Le chef du salon va lancer la partie</i>'),net.isHost?(b||(t?'Rejouer':'Lancer la partie')):false,net.isHost?function(){hote(C)}:null)}
  function hote(C){HO={m:REG.m,n:0,N:REG.m==='eq'?1:REG.N,d:REG.d,l:SAL.filter(function(x){return !REG.off[x]}),pts:{},noms:{},vu:{},der:'',sac:[],q:PP_REFLEX.rng((Math.random()*1e9)|0),prem:0};hoteManche(C)}
  /* en équipe : les règles des 10 mondes, avec de plus en plus de cartes */
  function tableEq(niv){var w=Math.floor((niv-1)/6)%WO.length,i=(niv-1)%6,b=WO[w].o[i],o={co:1};for(var k in b)if(k!=='ap'&&k!=='garde')o[k]=b[k];o.n=Math.min(o.g===3?10:22,o.n+3+Math.floor((niv-1)/60)*3);return {o:o,dec:WO[w].dec,max:Math.ceil(o.n*(o.g===3?2:1.4))+2+(o.pi||0)*2}}
  function hoteManche(C){var h=HO,k;h.n++;
    if(h.m==='course'){var ta=h.l[0]==='table',ep=h.l.filter(function(x){return x!=='table'});if(ta&&(!ep.length||h.n%2===1))k='table';else{if(!h.sac.length)h.sac=U.mel(h.q,ep);k=h.sac[0]===h.der&&h.sac.length>1?h.sac.splice(1,1)[0]:h.sac.shift()}}else k=h.m;
    net.players.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name});
    var D=DIF[h.d],np=net.players.length,m={t:'me-r',n:h.n,N:h.N,k:k,s:Math.floor(h.q()*1e9),d:Math.round(Math.min(1.1,D.d+h.n/h.N*.1)*100)/100,pts:h.pts,noms:h.noms,dep:h.n===1?1:0,ct:h.n===1?3:h.vu[k]?1.4:2.8,vu:h.vu[k]?1:0};h.vu[k]=1;h.der=k;h.k=k;h.r={};h.ids=net.players.map(function(p){return p.id});h.un=0;h.tb={};h.E=null;h.tf=0;h.passe=0;
    if(k==='table'){m.o={n:[6,8,10,12][h.d]};m.ids=h.ids;m.lim=25+m.o.n*9;m.dec=m.s%X.DEC.length;h.lim=m.lim}
    else if(k==='tour'){m.o={n:Math.min(24,[8,10,14,18][h.d]+Math.max(0,np-2)*2)};m.dec=m.s%X.DEC.length;h.E=R.genere(m.o,m.s);m.tr=h.ids[h.prem++%h.ids.length];h.tr=m.tr}
    else if(k==='eq'){var q=tableEq(REG.niv);m.o=q.o;m.dec=q.dec;m.max=h.max=q.max;m.niv=REG.niv;h.E=R.genere(m.o,m.s)}
    else h.lim=X.manche(k,m.s,m.d).lim;
    h.ph='r';h.t0=PP.temps()+m.ct*1000;h.tt=h.t0+900;h.last=PP.temps();net.all(m)}
  /* à qui de jouer ensuite */
  function suivant(h){var l=net.players.map(function(p){return p.id}),i=l.indexOf(h.tr);return l[(i+1)%l.length]}
  function passeTour(h){R.ferme(h.E,function(){return true});var L=h.E.ou[h.tr]||[];L.forEach(function(i){h.E.e[i]=0});h.E.ou={};h.tr=suivant(h);h.passe=0;h.tt=PP.temps();net.all({t:'me-t',n:h.n,tr:h.tr,e:R.copie(h.E)})}
  function hotePas(C){var h=HO;if(!h||!net.isHost)return;var now=PP.temps(),e=(now-h.t0)/1000;
    if(h.ph==='r'){
      if(h.E){var dt=Math.min(.3,(now-h.last)/1000);h.last=now;if(h.tf){if(now>h.tf){h.tf=0;if(h.k==='eq')finEq(C,h);else res(C,Object.keys(h.tb).sort(function(a,b){return h.tb[b]-h.tb[a]}),h.tb,1)}return}
        if(h.k==='eq'){R.vieillit(h.E,dt);return}
        if(h.passe&&now>h.passe||net.slot(h.tr)<0||!h.passe&&now-h.tt>12000)passeTour(h);return}
      var ici=h.ids.filter(function(i){return net.slot(i)>=0}),tous=ici.length&&ici.every(function(i){return h.r[i]!=null});
      if(tous||h.un&&(now-h.un)/1000>Math.max(8,(h.un-h.t0)/1000*.8)||e>h.lim+1.5){var l=Object.keys(h.r).filter(function(i){return h.r[i]>0}).sort(function(a,b){return h.r[a]-h.r[b]});l.forEach(function(i,n){if(n<3)h.pts[i]=(h.pts[i]||0)+3-n});res(C,l,h.r,0)}return}
    if(h.ph==='w'&&now>=h.t1){if(h.n<h.N){hoteManche(C);return}h.ph='fin';var pts={};net.players.forEach(function(p){pts[p.id]=h.pts[p.id]||0});net.all({t:'me-fin',pts:pts,noms:h.noms,m:h.m})}}
  function res(C,l,r,tb){var h=HO;h.ph='w';h.t1=PP.temps()+3000;net.all({t:'me-res',n:h.n,l:l,r:r,tb:tb,pts:h.pts})}
  function finEq(C,h){var ok=R.gagne(h.E);h.ph='fin';if(ok){REG.niv++;PP.store('me-eq',REG.niv)}net.all({t:'me-eq',n:h.n,ok:ok?1:0,niv:ok?REG.niv-1:REG.niv,tb:h.tb,noms:h.noms,re:Math.max(0,h.max-h.E.rate),max:h.max});HO=null;envoieReg()}
  /* le chef valide une carte demandée sur une table commune */
  function hoteCarte(h,from,i){var E=h.E,now=PP.temps();if(h.tf||now<h.t0+500)return;if(h.k==='tour'&&(from!==h.tr||h.passe))return;
    var r=R.joue(E,i,from);if(!r)return;if(r.q==='paire'){h.tb[from]=(h.tb[from]||0)+1;h.pts[from]=(h.pts[from]||0)+1;if(r.aide){h.tb[r.aide]=(h.tb[r.aide]||0)+1;h.pts[r.aide]=(h.pts[r.aide]||0)+1}}
    h.tt=now;if(r.q==='rate'&&h.k==='tour')h.passe=now+1000;if(R.gagne(E)||h.k==='eq'&&E.rate>=h.max)h.tf=now+1500;
    net.all({t:'me-m',n:h.n,i:i,qui:from,e:R.copie(E),pts:h.pts})}
  function recoit(C,m,from){if(!m)return;var h=HO,s=S;
    if(m.t==='rel'){var d=m.d,a=d&&s&&s.au&&s.au[m.from];if(!a||d.n!==s.sn||m.from===net.me.id)return;
      if(d.t==='me-f'){var r0=R.joue(a.P.E,d.i|0,0);if(r0)T.montre(a.P,r0,couleur(m.from))}
      if(d.t==='me-c'){a.x=+d.x||0;a.y=+d.y||0;if(a.vx==null){a.vx=a.x;a.vy=a.y}a.tm=performance.now()}return}
    if(net.isHost&&h&&h.ph==='r'&&m.n===h.n&&h.ids.indexOf(from)>=0){
      if(m.t==='me-h'&&!h.E&&h.r[from]==null){var v=+m.ms;h.r[from]=v>150&&v<4e5?v:-1;if(h.r[from]>0&&!h.un)h.un=PP.temps();net.all({t:'me-k',n:h.n,id:from,ok:h.r[from]>0?1:-1})}
      if(m.t==='me-v'&&h.E)hoteCarte(h,from,m.i|0)}
    if(m.t==='migrated'||m.t==='closed'||m.t==='kicked'){HO=null;setTimeout(function(){if(PP.cur()===ID){C.mode=net.inRoom()?'online':'solo';C.d.setup(C);C.loop()}},60);return}
    if(m.t==='players'){if(!S&&panneau==='salon'&&net.inRoom())C.cv.style.cursor=curseur(couleur(net.me.id));if(net.isHost)envoieReg();return}
    if(m.t==='me-q'){if(net.isHost)envoieReg();return}
    if(from!=='host'&&!net.isHost)return;
    if(m.t==='me-set'&&!net.isHost&&DIF[m.d]&&EXP[m.m]){C._set=m;var e=vue().querySelector('.rx-set'),x=vue().querySelector('.me-exp');if(e)e.innerHTML=regInvite(m);if(x)x.textContent=EXP[m.m];return}
    if(m.t==='me-r'){debut(C,m);return}
    if(!s||!s.salon||m.n!=null&&m.n!==s.sn)return;
    if(m.t==='me-k')s.rat[m.id]=m.ok;
    if(m.t==='me-m'&&s.P){if(s.ph==='carte')ph(s,'jeu');s.dem=null;var r=R.joue(s.P.E,m.i,m.qui);s.P.E=m.e;s.P.t=Math.max(s.P.t,s.P.prete);T.montre(s.P,r,couleur(m.qui));s.pts=m.pts;s.tt=PP.temps();if(r&&r.q==='paire'){s.serie++;s.pr[m.qui]=(s.pr[m.qui]||0)+1;if(m.qui!==net.me.id&&PP.souris&&PP.souris.plus)PP.souris.plus(m.qui,1);if(r.aide)dit(s,'Paire à deux : '+nomDe(s,m.qui)+' et '+nomDe(s,r.aide),480,96,1.6)}else if(r&&r.q==='rate')s.serie=0;
      if(R.gagne(m.e)||s.mot==='eq'&&m.e.rate>=s.max)s.clos=1}
    if(m.t==='me-t'&&s.P){s.P.E=m.e;s.tour=m.tr;s.tt=PP.temps();s.serie=0;s.dem=null;sfx(m.tr===net.me.id?'go':'tick');annonce(s,m.tr===net.me.id?'À toi !':'À '+nomDe(s,m.tr),couleur(m.tr))}
    if(m.t==='me-res'){s.res={l:(m.l||[]).filter(function(i){return m.r[i]>0}),r:m.r||{},tb:m.tb};s.pts=m.pts;s.fige=s.ph==='jeu'?Math.min(s.t,s.o?s.o.lim:1e9):0;ph(s,'bilan');s.dur=99;var w=s.res.l[0];if(w){eclats(s,480,H-60,couleur(w),50);sfx(w===net.me.id?'win':'hit')}else sfx('tick')}
    if(m.t==='me-eq'){s.ph='fini';S=null;panneau='salon';vue().classList.remove('sr-non');var l=Object.keys(m.tb).sort(function(a,b){return m.tb[b]-m.tb[a]}),tr=m.re/m.max,st=!m.ok?0:tr>.5?3:tr>.2?2:1;if(m.ok)C.win();
      attente(C,m.ok?'Niveau '+m.niv+' réussi !':'Niveau '+m.niv+' raté',bandeEq(m.niv,m.ok)+etl(st)+'<span class="me-eq">'+l.map(function(i){return '<span style="--c:'+couleur(i)+'"><b>'+esc(m.noms[i]||'?')+'</b>'+m.tb[i]+' paire'+(m.tb[i]>1?'s':'')+'</span>'}).join('')+'</span>',m.ok?'Niveau suivant':'Réessayer');if(m.ok)fete(C);sfx(m.ok?'win':'lose')}
    if(m.t==='me-fin'){l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]});var me=net.me.id,ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=l[0]===me&&l.length>1&&!ega,u=m.m==='tour'?' paire':' point';
      if(ga)C.win();if(net.isHost){HO=null;var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&l.length>1&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
      S=null;panneau='salon';vue().classList.remove('sr-non');attente(C,l.length<2?'Partie finie':ega?'Égalité !':ga?'Tu gagnes la partie !':m.noms[l[0]]+' gagne la partie !',l.length<2?'<b>'+(m.pts[me]||0)+'</b>'+u+'s':PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+u+(m.pts[i]>1?'s':'')}})));if(ga)fete(C);sfx(ga?'win':'hit')}}
  /* une manche de salon commence */
  function debut(C,m){if(['table','tour','eq'].indexOf(m.k)<0&&!J[m.k])return;var vx=S&&S.salon&&C.running?S:null,o={};o[m.k]=1;panneau='jeu';
    var s=S=partie({salon:1,mot:J[m.k]?'ep':m.k==='table'?'course':m.k,g:[m.k],d:m.d,N:1e9,vu:m.vu?o:{}});s.sn=m.n;s.sN=m.N;s.pts=m.pts;s.noms=m.noms;s.rat={};s.pv=vx?vx.pv:{};s.pr=vx?vx.pr:{};net.players.forEach(function(p){if(s.pv[p.id]==null)s.pv[p.id]=m.pts[p.id]||0});
    /* dans la course on ne montre pas les souris sur la grande image : elles sont sur les petites tables, et une épreuve ne se copie pas */
    vue().classList.toggle('sr-non',m.k!=='tour'&&m.k!=='eq');
    if(J[m.k])manche(s,m);else{s.dec=m.dec;s.dep=m.dep;s.ct=m.ct;s.court=m.vu&&!m.dep;s.c=X.DEC[m.dec].c;
      if(m.k==='table'){s.titre='La course';s.regle='Chacun sa table : finis toutes les paires avant les autres';s.lim=m.lim;s.au={};var z=m.ids.length>1?[20,692,72,526]:null;m.ids.forEach(function(id,i){var E=R.genere(m.o,m.s+i*7919);if(id===net.me.id)mettre(s,E,{z:z});else s.au[id]={P:T.table(E,{z:[20,692,72,526],dos:m.dec,vite:1})}});if(!s.P){mettre(s,R.genere(m.o,m.s+99),{z:z});s.fait={ok:false,ms:0,t:0}}}
      if(m.k==='tour'){s.titre='Chacun son tour';s.regle=nomDe(s,m.tr)+' commence, une paire trouvée et tu rejoues';s.tour=m.tr;mettre(s,R.genere(m.o,m.s))}
      if(m.k==='eq'){s.titre='Niveau '+m.niv;s.niv=m.niv;s.max=m.max;s.regle='Tous ensemble ! '+regleT(m.o);mettre(s,R.genere(m.o,m.s))}}
    if(vx){s.vieux=image(vx);s.iris=[vx.x,vx.y]}C.cv.style.cursor=curseur(couleur(net.me.id));if(!C.running||m.dep)C.go()}

  /* ---------- souris, doigt, clavier ---------- */
  function clicTable(s,i){if(i<0)return;if(s.mot==='tour'||s.mot==='eq'){var E=s.P.E;if(s.clos||!T.pret(s.P))return;if(s.mot==='tour'&&s.tour!==net.me.id){dit(s,'C\'est au tour de '+nomDe(s,s.tour),480,96);return}if(E.fr[i]&&!E.e[i]){s.P.c[i].sh=1;dit(s,'Gelée : trouvez une paire juste à côté',480,96,1.6);return}if(R.peut(E,i,net.me.id)){s.P.c[i].up=1.5;net.send({t:'me-v',n:s.sn,i:i})}return}
    retourne(s,i,s.mot==='vs'?(s.bot?0:s.tour):0)}
  function voisin(P,i,c){if(i<0)return 0;var pl=P.pl,E=P.E,a=pl[E.p[i]],m=i,d=1e9;E.v.forEach(function(v,j){var b=pl[E.p[j]],dx=b.x-a.x,dy=b.y-a.y,h=c==='ArrowLeft'||c==='ArrowRight',s=c==='ArrowRight'||c==='ArrowDown'?1:-1,p=(h?dx:dy)*s,q=Math.abs(h?dy:dx);if(p<5||h&&q>5)return;var k=p+q*2;if(k<d){d=k;m=j}});return m}
  var dc=0;
  PP.arcade({id:ID,
    setup:function(C){CC=C;C.hud('');HO=null;if(PP.games[ID])PP.games[ID].restart=function(){if(!derniere)return false;derniere();return true};
      if(C.mode==='online'&&net.inRoom()){salon(C);return}C.mode='solo';C.over('Memory','','Jouer',function(){menu(C)});menu(C)},
    start:function(){},
    close:function(C){derniere=S&&S.relance?S.relance:null;stopDemo();S=null;HO=null;panneau='';sansRegle();retour(C,false);vue().classList.remove('sr-non')},
    mouse:function(C,t,x,y,e){if(!C.running||!S)return;var s=S,P=s.P;
      if(t==='move'){if(s.mot==='ep'){if(s.J.mv)s.J.mv(s.o,s.t,x,y);return}if(!P)return;P.tac=e&&e.pointerType==='touch';P.hov=T.touche(P,x,y);if(s.mot==='course'&&s.ph==='jeu'&&!s.fait&&!P.tac&&performance.now()-dc>(net.relais?150:70)){dc=performance.now();net.relay({t:'me-c',n:s.sn,x:Math.round(x),y:Math.round(y)})}return}
      if(t==='down'){if(e&&e.button)return;s.x=x;s.y=y;s.iris=[x,y];if(s.ph==='carte'){saute(s);return}if(s.ph!=='jeu'||s.fait)return;
        if(s.mot==='ep'){rendu(s,s.J.dn(s.o,s.t,x,y),x,y);return}P.kb=-1;clicTable(s,T.touche(P,x,y))}},
    key:function(C,c,down,e){if(!down||!C.running||!S||e&&(e.ctrlKey||e.metaKey))return;var s=S;if(s.ph==='carte'){if(c==='Space'||c==='Enter')saute(s);return}if(s.ph!=='jeu'||s.fait)return;var P=s.mot==='ep'?s.o.P:s.P;if(!P)return;
      if(/^Arrow/.test(c)){P.kb=voisin(P,P.kb,c);return}if((c==='Space'||c==='Enter'||c==='NumpadEnter')&&P.kb>=0){var p=P.pl[P.E.p[P.kb]];s.x=p.x;s.y=p.y;if(s.mot==='ep')rendu(s,s.J.dn(s.o,s.t,p.x,p.y),p.x,p.y);else clicTable(s,P.kb)}},
    step:function(C){if(!S)return;var n=performance.now(),dt=Math.min(.25,Math.max(0,(n-S.last)/1000)),s=S;s.last=n;pas(s,dt);if(S&&C._lit!==(!!S.salon&&S.ph==='carte'))vue().classList.toggle('rx-lit',C._lit=!!S.salon&&S.ph==='carte');if(HO)hotePas(C)},
    draw:function(C){if(panneau==='menu'||panneau==='niveaux')return;peint(S,C.g)}});
  PP.memory={etat:function(){return S},hote:function(){return HO},peint:peint,pas:pas,partie:partie,manche:manche,pilote:pilote,niveau:niveau,neufDemo:neufDemo,demoTable:demoTable,pasDemo:pasDemo,mkSeul:mkSeul,mkVs:mkVs,retourne:retourne,limite:limite,tableEq:tableEq,peintNiveau:peintNiveau};
})();
