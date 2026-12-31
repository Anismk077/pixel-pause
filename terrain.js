/* Pixel Pause — ce que Tour de Briques, Air Hockey, Paquet Snake et Tanks ont en commun (31/12/2026), par-dessus grilles.js :
   le déroulé d'une partie (carte d'annonce, jeu, fin), le terrain couché ou debout, le bandeau du haut, et les manches en salon.

   PP_TERRAIN.jeu(d) crée un jeu. d reprend les réglages de PP_GRILLES (id, nom, px, dif, mondes, niveau, cartes, minis…) et ajoute :
     debout, couche      : [largeur, hauteur] de la toile sur un téléphone vertical, et sinon
     fait(quoi, x, live) : une partie p ; quoi = 'niveau' (x = la fiche du niveau), 'rapide' ou 'mini' (x = la clé), 'menu' (démonstration)
     p.sim(dt)           : le jeu avance ; il s'arrête avec fini(p, gagné)
     p.peint(g,W,H,nu)   : dessine (nu = démonstration, sans bandeau)
     etoiles(p), stats(p), rate(p) : la fin d'un niveau ;   bilan(C,p,quoi,k) : la fin d'une partie rapide → {t, h, ok, b}
     entree(C,p)         : les commandes des joueurs de cet écran, une par numéro dans p.loc
     sm                  : le salon, voir plus bas */
window.PP_TERRAIN=(function(){
  'use strict';
  var Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,HB=56,AW=960,AH=484;
  function hasard(s){s=s|0;return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function partie(o){var p={ph:'carte',ct:2.7,compte:1,t:0,h:0,live:true,c:'#2c8f56',titre:'',regle:'',fx:[],mots:[],loc:[0],inp:[],rnd:Math.random,ev:[]};for(var k in o)p[k]=o[k];return p}
  /* un son : joué ici, et noté pour être rejoué chez les invités d'un salon */
  function bruit(p,k){if(p.ev.length<12)p.ev.push(k);joue(p,k)}
  function joue(p,k){if(!p.live)return;var s=Q.son;
    if(k==='pose')s(180,80,.1,.3,'triangle');else if(k==='parfait'){var i=Math.min(8,p.combo||1);s(440*Math.pow(1.122,i),440*Math.pow(1.122,i),.16,.14,'triangle');s(660*Math.pow(1.122,i),660*Math.pow(1.122,i),.2,.1,'triangle',.07)}
    else if(k==='rate')s(260,70,.4,.24,'sawtooth');else if(k==='lache')s(500,300,.08,.08);else if(k==='bande')s(320,220,.04,.1,'triangle');else if(k==='choc'){s(900,420,.05,.16,'square');s(180,90,.06,.2,'triangle')}
    else if(k==='mange'){s(520,880,.08,.16,'square');s(880,1200,.07,.1,'square',.06)}else if(k==='or')[784,988,1318].forEach(function(f,i){s(f,f,.1,.12,'triangle',i*.06)});else if(k==='tir')s(420,110,.12,.2,'square');else if(k==='rebond')s(700,500,.03,.06,'triangle');
    else if(k==='boum'){s(140,40,.4,.4,'sawtooth');s(90,35,.5,.3,'triangle')}else if(k==='casse')s(240,90,.12,.18,'square');else if(k==='bonus')[523,784].forEach(function(f,i){s(f,f*1.2,.1,.13,'triangle',i*.08)});else if(k==='but')[523,659,784,1046].forEach(function(f,i){s(f,f,.14,.12,'triangle',i*.07)});else if(k==='non')[330,262,196].forEach(function(f,i){s(f,f*.95,.2,.16,'triangle',i*.12)});else PP.sfx.play(k)}
  function secoue(p,k){if(p.live&&p.C)p.C.shake(k)}
  function dit(p,t,c){p.mots=[{s:t,c:c||'#fff',t:1.3,a:0}]}
  function eclats(p,x,y,c,n,v){if(p.fx.length>160)return;for(var i=0;i<n;i++){var a=Math.random()*6.28,q=(.3+Math.random()*.7)*(v||240);p.fx.push({x:x,y:y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,t:1,c:c,r:3+Math.random()*4})}}
  function effets(p,dt){var i;for(i=p.fx.length-1;i>=0;i--){var f=p.fx[i];f.t-=dt*1.7;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-2.4*dt;f.vy*=1-2.4*dt;if(f.t<=0)p.fx.splice(i,1)}for(i=p.mots.length-1;i>=0;i--){p.mots[i].t-=dt;p.mots[i].a+=dt;if(p.mots[i].t<=0)p.mots.splice(i,1)}}
  function peintFx(p,g){p.fx.forEach(function(f){g.globalAlpha=cl(f.t);g.fillStyle=f.c;g.fillRect(f.x-f.r/2,f.y-f.r/2,f.r,f.r)});g.globalAlpha=1}
  function fini(p,ok,why){if(p.ph!=='jeu')return;p.ok=ok;p.why=why;p.tf=p.t;p.ph='finit';p.t=0;if(p.live&&!p.salon)joue(p,ok?'but':'non')}
  function pas(p,dt){p.t+=dt;p.h+=dt;effets(p,dt);
    if(p.ph==='carte'){if(p.live&&p.compte){var n=Math.ceil(p.ct-p.t);if(n!==p.cd&&n>0&&n<=3){p.cd=n;PP.sfx.play('tick')}}if(p.t>=p.ct){p.ph='jeu';p.t=0;if(p.live)PP.sfx.play('go')}return}
    if(p.ph==='jeu'){p.sim(dt);return}
    if(p.apres)p.apres(dt);if(p.t>1.6&&!p.clos&&!p.salon){p.clos=1;if(p.fin)p.fin(p)}}

  /* ---------- le terrain : 960 × 484, tourné d'un quart de tour sur un téléphone vertical (ton côté est alors en bas) ---------- */
  function vue(g,W,H,nu,f){g.save();if(H>W){g.translate(0,HB+AW);g.rotate(-Math.PI/2)}else g.translate(0,nu?28:HB);f(g,H>W);g.restore()}
  function dans(C,x,y){return C.H>C.W?[HB+AW-y,x]:[x,y-HB]}
  /* une direction de l'écran devient une direction du terrain */
  function dir(C,x,y){return C.H>C.W?[-y,x]:[x,y]}
  /* un texte ou une icône qui reste droit même si le terrain est tourné */
  function droit(g,v,x,y,f){g.save();g.translate(x,y);if(v)g.rotate(Math.PI/2);f(g);g.restore()}
  function motif(g,W,H,t){g.fillStyle='rgba(255,255,255,.07)';for(var i=-1;i<10;i++){var x=i*150+(t*26)%150;g.beginPath();g.moveTo(x,0);g.lineTo(x+60,0);g.lineTo(x+60-H*.35,H);g.lineTo(x-H*.35,H);g.fill()}}
  /* bandeau : titre à gauche, une étiquette au centre [texte, couleur, couleur du texte], et à droite un texte, des cœurs {v, sur} ou des étoiles {e, t} */
  function haut(p,g,W,c,d){var v=W<700;g.fillStyle='#141210';g.fillRect(0,0,W,HB);lab(g,p.salon?'Manche '+p.sn+' / '+p.sN:p.titre,16,29,18,'#d8d0c1','left',v?128:240);
    if(c){g.font='400 27px Anton, Impact, sans-serif';var s=Q.trad(c[0]),w=Math.min(v?200:420,g.measureText(s).width+34);box(g,W/2-w/2,8,w,40,9,c[1]||'#3a342c');big(g,s,W/2,29,27,c[2]||'#fff',w-20)}
    if(!d)return;if(typeof d==='string'){lab(g,d,W-16,29,19,'#fff','right',v?130:250);return}
    var i;if(d.sur){for(i=0;i<d.sur;i++)Q.coeur(g,W-24-(d.sur-1-i)*30,28,10,i<d.v?CO.R:'#3a342c');if(d.t&&!v)lab(g,d.t,W-34-d.sur*30,29,18,'#fff','right',220)}
    else{for(i=0;i<3;i++)Q.etoile(g,W-22-(2-i)*26,28,11,i<d.e?CO.Y:'#4a443c');if(d.t&&!v)lab(g,d.t,W-104,29,17,'#fff','right',240)}}
  function dessus(p,g,W,H,nu){if(!nu)p.mots.forEach(function(m){var k=U.bo(m.a/.22),a=cl(m.t*4);g.globalAlpha=a;var z=p.ou?p.ou(W,H):[W/2,HB+56];U.at(g,z[0],z[1],k,function(){g.font='400 34px Anton, Impact, sans-serif';var s=Q.trad(m.s),w=Math.min(W-30,g.measureText(s).width+44);box(g,-w/2,-27,w,54,12,'rgba(20,18,16,.94)');big(g,s,0,0,34,m.c,w-24)});g.globalAlpha=1});
    if(nu)return;
    if(p.ph==='finit'&&!p.salon&&p.t>.35){var a=p.annonceFin?p.annonceFin():[p.ok?'Réussi !':'Perdu',''];Q.bande(g,W,H,cl((p.t-.35)/.22),p.ok?p.c:CO.K,a[0],a[1]||'')}
    if(p.rg){var l=p.rg,r0=l[0],m=r0&&r0.id===net.me.id||l.some(function(x){return x.id===net.me.id&&x.pt&&x.pt===r0.pt});Q.bande(g,W,H,cl(p.rt/.22),r0&&r0.pt?Q.couleur(m?net.me.id:r0.id):CO.K,!r0||!r0.pt?'Personne ne gagne':m?'Tu gagnes !':p.equipe&&l[1]&&l[1].pt===r0.pt?r0.n+' '+Q.trad('et')+' '+l[1].n+' gagnent !':r0.n+' gagne !',l.slice(0,3).map(function(x){return x.n+' +'+x.pt}).join('   '))}
    else if(p.salon&&p.moi>=0&&p.dehors&&p.dehors())Q.bande(g,W,H,1,CO.K,'Éliminé','On attend la fin de la manche');
    if(p.ph==='carte')Q.annonce(g,W,H,{t:p.t,ct:p.ct,c:p.c,titre:p.salon?p.nomMode:p.titre,regle:p.regle,compte:1,motif:function(g){motif(g,W,H,p.t)}})}

  function jeu(d){
    var ID=d.id,S=null,CC=null,HO=null,A,NB=d.mondes.length*d.pm,sm=d.sm,px=d.px;
    function taille(C){var v=Q.droit(),z=v?d.debout||[AH,AW+HB]:d.couche||[960,540];if(C.W!==z[0]||C.H!==z[1]){C.W=z[0];C.H=z[1];C.cv.width=z[0];C.cv.height=z[1]}}
    function peint(p,g,W,H,nu){g.globalAlpha=1;p.peint(g,W,H,nu);dessus(p,g,W,H,nu)}
    function part(C,mk,fin){CC=C;A.lance(C,function(){S=mk();S.C=C;S.fin=fin;taille(C);C.keysText(d.touches(S))})}
    function niveauP(L,live){var p=d.fait('niveau',L,live);p.L=L;p.c=L.c;p.titre=L.boss?L.rob:'Niveau '+(L.i+1);return p}
    function jouer(C,n){var L=d.niveau(n);part(C,function(){return niveauP(L,true)},function(p){A.finNiveau(C,n,p.ok?d.etoiles(p):0,Q.stats(d.stats(p)),d.rate(p));if(d.apres)d.apres(C,p)})}
    function autre(quoi){return function(C,k){part(C,function(){var p=d.fait(quoi,k,true);return p},function(p){var b=d.bilan(C,p,quoi,k);if(b.v)C.win();A.ecran(C,b.t,b.h+A.liens(),b.b||'Rejouer',null,b.ok);if(d.apres)d.apres(C,p)})}}
    function film(q,x){var p=q==='niveau'?niveauP(d.niveau(x),false):d.fait(q,x,false),i,fin=0;p.live=false;p.ph='jeu';p.t=0;p.fin=function(){fin=1};
      for(i=0;i<(q==='niveau'?d.avanceN||0:d.avance||60);i++){pas(p,1/30);if(p.ph!=='jeu'){p=d.fait(q,x,false);p.live=false;p.ph='jeu';p.fin=function(){fin=1};break}}
      return {p:p,pas:function(dt){pas(p,dt);return fini0()},peint:function(g){peint(p,g,960,540,1)}};function fini0(){return fin||p.h>50}}

    /* ---------- salon ----------
       sm.max joueurs. sm.chef : le chef fait tourner la partie et envoie son état ; sinon chacun joue chez lui avec le même tirage.
         sm.fait(m, moi) → p (m = {R: réglages, ids, noms, g: graine}) ; sm.classe(p) → [{id, pt}] du premier au dernier quand la manche est finie
         chef : sm.photo(p) → état à envoyer, sm.lit(p, état), sm.lisse(p, dt) chez les invités, sm.part(p, i) quand quelqu'un quitte
         chacun chez soi : sm.etat(p) → mon état, p.ps = ceux des autres, sm.finie(R, ps) → vrai si la manche est finie, sm.ordre(R, ps, ids) */
    function lanceSalon(C,R){HO={R:Object.assign({},R),n:0,pts:{},noms:{}};manche(C)}
    function manche(C){var h=HO,l=net.players.slice(0,sm.max);if(l.length<2){HO=null;A.attente(C);PP.toast('Il faut être au moins 2','warn');return}
      h.n++;h.ids=l.map(function(p){return p.id});l.forEach(function(p){if(h.pts[p.id]==null)h.pts[p.id]=0;h.noms[p.id]=p.name});h.ph='j';h.tb=0;h.ps={};h.out=[];h.ids.forEach(function(i){h.ps[i]={n:h.noms[i]}});
      net.all({t:px+'-go',n:h.n,N:h.R.N,R:h.R,ids:h.ids,noms:h.noms,g:1+Math.floor(Math.random()*1e9),w:Math.floor(Math.random()*d.mondes.length)})}
    function fintour(l){var h=HO;l.forEach(function(x){h.pts[x.id]=(h.pts[x.id]||0)+x.pt;x.n=h.noms[x.id]});h.ph='w';h.t1=PP.temps()+4300;net.all({t:px+'-end',n:h.n,l:l})}
    /* les points d'une manche : 3, 2, 1 à partir de trois joueurs, 1 au gagnant à deux */
    function points(ids){var q=ids.length>2?3:1;return ids.map(function(i,k){return {id:i,pt:Math.max(0,q-k)}})}
    function hotePas(C,dt){var h=HO,now=PP.temps(),p=S;if(!h||!net.isHost)return;
      if(h.ph==='j'){var la=h.ids.filter(function(i){return net.slot(i)>=0});
        if(sm.chef){if(!p)return;h.ids.forEach(function(i,k){if(net.slot(i)<0&&!(h.out.indexOf(i)>=0)){h.out.push(i);sm.part(p,k)}});
          if(now-h.tb>(net.relais?70:40)&&p.ph!=='carte'){h.tb=now;var f=sm.photo(p);if(f){f.e=p.ev;p.ev=[];net.broadcast({t:px+'-s',n:h.n,s:f})}}
          if(p.ph==='finit'||la.length<2){net.broadcast({t:px+'-s',n:h.n,s:Object.assign(sm.photo(p,1),{e:p.ev})});p.ev=[];fintour(sm.classe(p))}}
        else{h.ids.forEach(function(i){if(net.slot(i)<0)h.ps[i].x=1});if(now-h.tb>250){h.tb=now;net.all({t:px+'-all',n:h.n,ps:h.ps})}if(sm.finie(h.R,h.ps)||la.length<2&&h.ids.length>1)fintour(points(sm.ordre(h.R,h.ps,h.ids)))}
        return}
      if(h.ph==='w'&&now>=h.t1){if(h.n<h.R.N&&net.players.length>1){manche(C);return}h.ph='fin';net.all({t:px+'-fin',pts:h.pts,noms:h.noms})}}
    function recoit(C,m,from){CC=C;var h=HO,p=S,i;
      if(net.isHost&&h&&h.ph==='j'&&m.n===h.n){i=h.ids.indexOf(from==='host'?net.me.id:from);if(i>=0){if(m.t===px+'-i'&&p&&sm.chef&&i!==p.moi&&m.i&&typeof m.i==='object')p.inp[i]=sm.propre(m.i);if(m.t===px+'-st'&&m.s&&typeof m.s==='object'&&!h.ps[h.ids[i]].x)h.ps[h.ids[i]]=Object.assign(sm.propre(m.s),{n:h.noms[h.ids[i]]})}}
      if(from!=='host'&&!net.isHost)return;
      if(m.t===px+'-go'&&m.ids&&m.R){var moi=m.ids.indexOf(net.me.id);p=S=sm.fait(m,moi);p.C=C;p.salon=1;p.moi=moi;p.loc=moi<0?[]:[moi];p.sn=m.n;p.sN=m.N;p.R=m.R;p.equipe=sm.equipe;p.nomMode=d.salon.modes[m.R.m][0];p.c=d.mondes[m.w%d.mondes.length].c;p.ct=m.n===1?3.4:2.6;p.ids=m.ids;p.st=0;p.ps={};if(moi<0)p.regle='Tu regardes la partie, '+sm.max+' joueurs au plus';taille(C);C.keysText(d.touches(p));A.mancheSalon(C);return}
      if(m.t===px+'-fin'){HO=null;S=null;var l=Object.keys(m.pts).sort(function(a,b){return m.pts[b]-m.pts[a]}),ega=l.length>1&&m.pts[l[0]]===m.pts[l[1]],ga=!ega&&l[0]===net.me.id,duo=sm.equipe&&ega&&l.length>2&&m.pts[l[0]]&&m.pts[l[2]]<m.pts[l[0]]?m.noms[l[0]]+' '+Q.trad('et')+' '+m.noms[l[1]]:'';if(duo&&l.indexOf(net.me.id)<2&&l.indexOf(net.me.id)>=0)ga=true;if(ga)C.win();if(net.isHost){var gp=l.filter(function(i){return m.pts[i]>0});if(PP.soiree&&gp.length)PP.soiree.add(gp.map(function(i){return m.noms[i]}),gp.map(function(i){return m.pts[i]}))}
        A.attente(C,ga?'Tu gagnes la partie !':duo?duo+' gagnent la partie !':ega?'Égalité !':m.noms[l[0]]+' gagne la partie !',PP.podium(l.map(function(i){return {id:i,n:m.noms[i],k:m.pts[i],t:m.pts[i]+' point'+(m.pts[i]>1?'s':'')}})));if(ga)Q.fete(C);PP.sfx.play(ga?'win':'hit');return}
      if(!p||!p.salon||m.n!==p.sn)return;
      if(m.t===px+'-s'&&!net.isHost&&m.s){if(p.ph==='carte'){p.ph='jeu';p.t=0}sm.lit(p,m.s);(m.s.e||[]).forEach(function(k){joue(p,k)})}
      if(m.t===px+'-all')p.ps=m.ps;
      if(m.t===px+'-end'){p.rg=m.l;p.rt=0;p.ph='finit';p.t=0;PP.sfx.play(m.l[0]&&m.l[0].pt&&m.l[0].id===net.me.id?'win':'hit')}}
    function pasSalon(C,p,dt){if(p.rg)p.rt+=dt;
      if(sm.chef){if(net.isHost)pas(p,dt);else{p.t+=dt;p.h+=dt;effets(p,dt);if(p.ph==='carte'&&p.compte){var n=Math.ceil(p.ct-p.t);if(n!==p.cd&&n>0&&n<=3){p.cd=n;PP.sfx.play('tick')}if(p.t>=p.ct){p.ph='jeu';p.t=0;PP.sfx.play('go')}}
          if(p.ph==='jeu')sm.lisse(p,dt);if(p.moi>=0&&p.ph==='jeu'){var i=d.entree(C,p)[0],k=JSON.stringify(i);p.inp[p.moi]=i;p.tI=(p.tI||0)+dt;p.tV=(p.tV||0)+dt;if(k!==p.kI&&p.tI>(net.relais?.06:.033)||p.tV>.5){p.kI=k;p.tI=p.tV=0;net.send({t:px+'-i',n:p.sn,i:i})}}}}
      else{pas(p,dt);if(p.ph!=='carte'&&!p.rg&&p.moi>=0&&(p.st+=dt)>.25){p.st=0;net.send({t:px+'-st',n:p.sn,s:sm.etat(p)})}}}

    A=Q(Object.assign({},d,{jouer:jouer,rapide:autre('rapide'),mini:autre('mini'),film:film,recoit:recoit,vide:function(){S=null;HO=null;if(d.vide)d.vide()},salon:Object.assign({lance:lanceSalon},d.salon)}));
    d.A=A;
    function passe(){if(S&&S.ph==='carte'&&!S.salon&&S.t>.4){S.ct=Math.min(S.ct,S.t+.15);S.compte=0}}
    A.def({
      key:function(C,c,on,e){if(!S||e&&(e.ctrlKey||e.metaKey))return;if(on&&S.ph==='carte'&&(c==='Space'||c==='Enter')){passe();return}if(d.touche&&C.running)d.touche(S,c,on,C,e)},
      mouse:function(C,t,x,y,e){if(!S)return;if(t==='down'&&S.ph==='carte'){passe();return}if(d.pointe&&C.running)d.pointe(S,t,x,y,e||{},C)},
      step:function(C,dt){var p=S;if(p){taille(C);if(p.ph==='jeu'&&d.entree&&p.loc.length&&(!p.salon||net.isHost||!sm.chef)){var l=d.entree(C,p);p.loc.forEach(function(i,k){p.inp[i]=l[k]})}if(p.salon)pasSalon(C,p,dt);else pas(p,dt)}if(HO)hotePas(C,dt)},
      draw:function(C){if(A.panneau==='menu'||A.panneau==='niveaux')return;if(S)peint(S,C.g,C.W,C.H);else{C.g.fillStyle='#1b1815';C.g.fillRect(0,0,C.W,C.H)}}});
    PP[ID==='snake'?'serpent':ID]={etat:function(){return S},hote:function(){return HO},niveau:d.niveau,niveauP:niveauP,fait:d.fait,film:film,peint:peint,pas:pas,NB:NB,d:d};
    return A}
  /* une croix ou un stick au doigt : on pose le doigt n'importe où, on glisse */
  return {jeu:jeu,partie:partie,hasard:hasard,bruit:bruit,secoue:secoue,dit:dit,eclats:eclats,peintFx:peintFx,fini:fini,vue:vue,dans:dans,dir:dir,droit:droit,motif:motif,haut:haut,points:function(ids){var q=ids.length>2?3:1;return ids.map(function(i,k){return {id:i,pt:Math.max(0,q-k)}})},AW:AW,AH:AH,HB:HB,
    /* le parcours : au niveau 6 et au niveau 12 de chaque monde, un duel contre le robot du monde */
    dif:function(t){return [['easy','Facile','#1f9d5a'],['mid','Moyen','#2b6fb8'],['hard','Difficile','#b8690c'],['exp','Expert','#c42a12']].map(function(x,i){return Object.assign({id:x[0],n:x[1],c:x[2]},t[i])})},
    vic:function(C,k,D){var v=C.best('v-'+k+'-'+D.id);return v?v+' victoire'+(v>1?'s':''):''},
    /* fin d'un match contre des robots : on compte les victoires par difficulté */
    victoire:function(C,k,D,i,ok,nom){var c='v-'+k+'-'+D.id,v=(C.best(c)||0)+(ok?1:0);if(ok){C.best(c,v);C.best('vic',(C.best('vic')||0)+1);Q.gagne([2,4,6,10][i],'victoire à '+nom)}return [v,'victoire'+(v>1?'s':'')+' en '+D.n]}};
})();
