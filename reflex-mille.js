/* Pixel Pause — Dans le mille en 1 contre 1 (30/12/2026), une façon de jouer à part dans Réflexes.
   La cible surgit n'importe où, chacun a une fléchette : on marque selon l'anneau touché (10 au centre), +3 pour le premier à la toucher.
   La cible dorée compte double, la noire est un piège (−5). Contre le robot, ou dans un salon (à 2 c'est un 1 contre 1, à plus tout le monde joue).
   L'arbitre tourne chez le chef du salon (ou en local contre le robot) et envoie : ml-r une cible, ml-k un tir, ml-res les points, ml-fin la fin.
   Chacun mesure son temps chez lui. Dessins de la cible et du stand : J.mille dans reflex-jeux.js. A : les outils de reflex.js. */
window.PP_MILLE=function(X,A){
  'use strict';
  var J=X.J.mille,U=X.u,CO=X.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,bo=U.bo,eo=U.eo,W=960,H=540;
  var ANN=[[.28,10],[.46,7],[.63,5],[.79,3],[1.03,1]];
  /* robot : [réaction min, max, écart au centre, chance de tomber dans le piège] */
  var ROB=[[1,1.55,.5,.45],[.8,1.18,.38,.25],[.55,.82,.24,.1],[.4,.56,.13,.02]];
  function ordre(q,N){var l=[],b;while(l.length<N){b=U.mel(q,['normal','bouge','petit','piege','or','bouge','normal','petit','piege','normal']);if(b[0]==='piege'){b.push(b.shift())}l=l.concat(b)}l.length=N;l[0]='normal';l[N-1]='or';return l}
  function points(k,x,y){var q=Math.hypot(x,y),i;for(i=0;i<5;i++)if(q<=ANN[i][0])return k==='piege'?-5:ANN[i][1]*(k==='or'?2:1);return 0}
  function cible(m){var o=X.manche('mille',m.s,m.d);J.genre(o,m.k);return o}

  /* ---------- l'arbitre ---------- */
  function arbitre(o){var q=X.rng((Math.random()*1e9)|0);return {N:o.N,d:o.d,ids:o.ids,noms:o.noms,pts:o.ids.reduce(function(a,i){a[i]=0;return a},{}),n:0,q:q,l:ordre(q,o.N),ph:'r',t:0,rel:o.rel||0}}
  function suivante(a,env){a.n++;var m={t:'ml-r',n:a.n,N:a.N,k:a.l[a.n-1],s:Math.floor(a.q()*1e9),d:Math.round(Math.min(1.1,a.d+a.n/a.N*.15)*100)/100,ct:a.n===1?3:0,pts:a.pts,noms:a.noms},o=cible(m);a.k=m.k;a.tirs={};a.ph='r';a.t=0;a.max=m.ct+o.t0+o.lim+.25+a.rel;env(m)}
  function tir(a,id,m,env){if(a.ph!=='r'||m.n!==a.n||a.ids.indexOf(id)<0||a.tirs[id])return;var x=+m.x,y=+m.y,ms=+m.ms;if(!isFinite(x)||!isFinite(y)||!(ms>0))return;a.tirs[id]={x:x,y:y,ms:ms,p:points(a.k,x,y)};env({t:'ml-k',n:a.n,id:id,x:x,y:y,ms:ms,p:a.tirs[id].p})}
  function arbitrer(a,dt,env,la){a.t+=dt;
    if(a.ph==='r'){var tous=a.ids.every(function(i){return a.tirs[i]||la&&!la(i)});if(tous&&a.fini==null)a.fini=a.t;if(a.t<a.max&&!(tous&&a.t-a.fini>.35))return;a.fini=null;
      var g={},p=null;a.ids.forEach(function(i){var r=a.tirs[i];g[i]=r?r.p:0;if(r&&r.p>0&&(!p||r.ms<a.tirs[p].ms))p=i});if(p)g[p]+=3;a.ids.forEach(function(i){a.pts[i]=Math.max(0,a.pts[i]+g[i])});a.ph='w';a.t=0;a.att=2.1;env({t:'ml-res',n:a.n,g:g,p:p,pts:a.pts});return}
    if(a.ph==='w'&&a.t>=a.att){if(a.n<a.N)suivante(a,env);else{a.ph='fin';env({t:'ml-fin',pts:a.pts,noms:a.noms})}}}

  /* ---------- ce que voit un joueur ---------- */
  function debut(s){s.J=J;s.regle='Une fléchette par cible : vise le centre, avant l\'autre';s.L={mot:'La dorée compte double',plus:'La noire est un piège'};s.tirs={};s.pv={};s.gains=null;s.ph='carte';s.t=0;s.ct=3;s.dep=1;s.fige=0;
    if(s.ids){s.arb=arbitre({N:s.N,d:s.d,ids:s.ids,noms:s.noms});s.env=function(m){recoit(s,m)};suivante(s.arb,s.env)}}
  function recoit(s,m){
    if(m.t==='ml-r'){s.vieuxo=s.o&&s.n?s.o:null;s.n=m.n;s.N=m.N;s.k=m.k;s.d=m.d;s.o=cible(m);s.tirs={};s.res=null;s.pts=copie(m.pts);s.noms=m.noms;Object.keys(m.pts).forEach(function(i){if(s.pv[i]==null)s.pv[i]=m.pts[i]});s.gel=0;s.son=0;s.t=0;s.fige=0;s.iris=[480,300];
      if(m.ct){s.ph='carte';s.ct=m.ct;s.dep=1}else s.ph='jeu';
      if(s.robots)Object.keys(s.robots).forEach(function(i){var b=s.robots[i],R=ROB[b.lv],a=Math.random()*6.283,e=R[2]*Math.sqrt(-2*Math.log(1-Math.random()*.95))*.75;b.go=s.o.t0+R[0]+Math.random()*(R[1]-R[0]);b.ex=Math.cos(a)*e;b.ey=Math.sin(a)*e;b.non=m.k==='piege'&&Math.random()>R[3];b.ix=200+Math.random()*560;b.iy=200+Math.random()*200});return}
    if(m.n!==s.n&&m.t!=='ml-fin')return;
    if(m.t==='ml-k'){if(m.id!==s.moi||!s.tirs[m.id])plante(s,m.id,m)}
    if(m.t==='ml-res'){s.res={g:m.g,p:m.p};s.pts=copie(m.pts);s.fige=s.ph==='jeu'?s.t:s.o.t0;s.ph='bilan';s.t=0;var g=m.g[s.moi]||0;A.bruit(s,g>=10?'win':g>0?'pickup':g<0?'hurt':'tick')}
    if(m.t==='ml-fin'){s.pts=copie(m.pts);s.ph='fini';if(s.fin)s.fin(s)}}
  function copie(o){var r={};for(var k in o)r[k]=o[k];return r}
  function plante(s,id,r){var p=J.pos(s.o,s.t),x=p.x+r.x*p.r,y=p.y+r.y*p.r;s.tirs[id]={x:r.x,y:r.y,p:r.p,t:s.tz,sx:x,sy:y};A.eclats(s,x,y,r.p>=10?CO.Y:r.p<0?CO.K:coul(s,id),r.p>=10?30:12);if(r.p<0){A.bruit(s,'crash');A.secoue(s,10)}else if(r.p>0)A.bruit(s,'hit')}
  function lance(s,id,x,y){var t=A.rt(s),o=s.o,p=J.pos(o,t),r={n:s.n,x:Math.round((x-p.x)/p.r*1000)/1000,y:Math.round((y-p.y)/p.r*1000)/1000,ms:Math.max(1,Math.round((t-o.t0)*1000))};plante(s,id,{x:r.x,y:r.y,p:points(s.k,r.x,r.y)});if(s.arb)tir(s.arb,id,r,s.env);else s.envoi(r)}
  function clic(s,x,y){if(s.ph!=='jeu'||s.tirs[s.moi]||s.spec)return;var t=A.rt(s);if(s.gel>t)return;if(t<s.o.t0){s.gel=t+.45;s.mots.push({x:x,y:y-14,t:.9,s:'Trop tôt',c:'#fff'});A.bruit(s,'hurt');return}if(t>s.o.t0+s.o.lim)return;lance(s,s.moi,x,y)}
  function coul(s,id){return s.couls?s.couls(id):id==='moi'?CO.R:'#46506e'}
  function pas(s,dt){s.t+=dt;s.tz+=dt;A.poussiere(s,dt);for(var i in s.pv)s.pv[i]+=((s.pts[i]||0)-s.pv[i])*Math.min(1,dt*7);
    if(s.ph==='carte'){var r=3-Math.floor(s.t);if(r!==s.cd&&r>0){s.cd=r;A.bruit(s,'count')}if(s.t>=s.ct){s.ph='jeu';s.t=0;s.cd=0;A.bruit(s,'go')}}
    else if(s.ph==='jeu'&&!s.son&&s.t>=s.o.t0){s.son=1;A.bruit(s,s.k==='or'?'boost':'tick')}
    if(s.robots)Object.keys(s.robots).forEach(function(i){robot(s,i,s.robots[i],dt)});
    if(s.arb&&s.ph!=='fini')arbitrer(s.arb,dt,s.env)}
  function robot(s,i,b,dt){var x=b.ix+Math.sin(s.tz*2+b.lv)*60,y=b.iy+Math.cos(s.tz*1.6)*40,v=5;b.ct=Math.max(0,(b.ct||0)-dt);
    if(s.ph==='jeu'&&s.t>s.o.t0+.18&&!s.tirs[i]){var p=J.pos(s.o,s.t);if(b.non){x=p.x+(p.x>480?-1:1)*(p.r+70);y=p.y+30}else{x=p.x+b.ex*p.r;y=p.y+b.ey*p.r;v=11}
      if(!b.non&&s.t>=b.go&&s.t<s.o.t0+s.o.lim){b.x=x;b.y=y;b.ct=.3;lance(s,i,x,y)}}
    else if(s.tirs[i]){x=b.x;y=b.y}var k=1-Math.exp(-dt*v);b.x+=(x-b.x)*k;b.y+=(y-b.y)*k}

  /* ---------- dessin ---------- */
  function peint(s,g){g.globalAlpha=1;if(!s.o){g.fillStyle=CO.K;g.fillRect(0,0,W,H);return}
    var t=s.ph==='jeu'?s.t:s.fige,plein=s.ph==='carte'&&s.t>.38;
    if(s.ph==='carte'&&!plein){g.fillStyle=CO.K;g.fillRect(0,0,W,H)}
    if(s.ph!=='carte'){J.fond(g,s.o,t,s.tz);if(t>=s.o.t0){J.montre(g,s.o,t,s.tz,!s.res);darts(s,g,t)}J.devant(g,s.tz);dessus(s,g,t)}
    if(s.ph==='carte')A.carte(s,g,J.c,cl(s.t/.38));else if(s.n===1&&s.ph==='jeu'&&s.t<.34){g.save();g.translate(0,-H*eo(s.t/.34));A.carte(s,g,J.c,1);g.restore()}
    haut(s,g)}
  function darts(s,g,t){var p=J.pos(s.o,t);Object.keys(s.tirs).forEach(function(i){var r=s.tirs[i],k=eo((s.tz-r.t)/.11),d=Math.hypot(r.x,r.y)<=1.03;J.flechette(g,d?p.x+r.x*p.r:r.sx,d?p.y+r.y*p.r:r.sy,k,coul(s,i))})}
  function dessus(s,g,t){var o=s.o,p=J.pos(o,Math.max(t,o.t0));
    if(s.ph==='jeu'&&t<o.t0){var a=cl(t/.2)*cl((.95-t)/.25);if(a>0){g.globalAlpha=a;big(g,s.n===s.N?'DERNIÈRE CIBLE':'CIBLE '+s.n,480,292,74,'#fff');g.globalAlpha=1}}
    if(s.ph==='jeu'&&t>=o.t0){var u=cl(1-(t-o.t0)/o.lim);g.fillStyle='rgba(20,18,16,.35)';g.fillRect(0,56,W,7);g.fillStyle=CO.Y;g.fillRect(0,56,W*u,7)}
    if(t>=o.t0&&!s.res&&s.k!=='normal'&&s.k!=='bouge'&&s.k!=='petit'){var ty=p.y-p.r-26;if(ty<92)ty=p.y+p.r+28;U.at(g,p.x,ty,bo((t-o.t0)/.25),function(){var x=s.k==='or'?'POINTS x2':'PIÈGE';box(g,-66,-17,132,34,8,s.k==='or'?CO.Y:CO.K);lab(g,x,0,1,20,s.k==='or'?CO.K:'#ff8a70')})}
    s.parts.forEach(function(q){g.globalAlpha=cl(q.t*1.4);g.save();g.translate(q.x,q.y);g.rotate(q.k+q.t*7);g.fillStyle=q.c;g.fillRect(-q.s,-q.s*.6,q.s*2,q.s*1.2);g.restore()});g.globalAlpha=1;
    s.mots=s.mots.filter(function(m){m.t-=.016;m.y-=.6;g.globalAlpha=cl(m.t*2);lab(g,m.s,m.x,m.y,21,m.c);g.globalAlpha=1;return m.t>0});
    if(s.robots&&!s.res)Object.keys(s.robots).forEach(function(i){var b=s.robots[i];if(b.ct)U.ring(g,b.x,b.y,8+(1-b.ct/.3)*30,'rgba(255,255,255,'+b.ct/.3+')',4);A.fleche(g,b.x,b.y,coul(s,i),s.noms[i]||'')});
    if(s.res){var k2=s.t,cot=[[],[]];/* les points, de chaque côté de la cible pour ne pas cacher les fléchettes */
      Object.keys(s.tirs).map(function(i){var r=s.tirs[i],d=Math.hypot(r.x,r.y)<=1.03;return {i:i,x:d?p.x+r.x*p.r:r.sx,y:d?p.y+r.y*p.r:r.sy}}).sort(function(a,b){return a.x-b.x}).forEach(function(e,n,l){cot[l.length<2?(p.x>W/2?0:1):n<l.length/2?0:1].push(e)});
      cot.forEach(function(l,c){var y=0,x=Math.max(56,Math.min(W-56,p.x+(c?1:-1)*(p.r+52)));l.sort(function(a,b){return a.y-b.y}).forEach(function(e,n){var v=s.res.g[e.i]||0;y=Math.max(n?y+46:112,Math.min(e.y,400-(l.length-1-n)*46));U.at(g,x,y,bo((k2-.05-(n+c)*.1)/.25),function(){box(g,-42,-21,84,42,9,coul(s,e.i));big(g,(v>0?'+':v<0?'−':'')+Math.abs(v),0,1,29,'#fff')})})});
      var id=null,m=0,eg=0;Object.keys(s.res.g).forEach(function(i){var v=s.res.g[i];if(v>m){m=v;id=i;eg=0}else if(v===m&&m)eg=1});var me=id===s.moi,b=id&&s.res.g[id]-(s.res.p===id?3:0)>=(s.k==='or'?20:10),tx=[b?'En plein centre':'',s.res.p===id&&id?'le plus rapide, +3':''].filter(Boolean);
      if(s.live)A.bande(g,cl(s.t/.22),!id?CO.K:eg?CO.K:coul(s,id),!id?s.k==='piege'?Object.keys(s.tirs).length?'PIÉGÉ !':'PERSONNE N\'EST TOMBÉ DANS LE PIÈGE':'PERSONNE !':eg?'ÉGALITÉ SUR CETTE CIBLE':me?'TU MARQUES '+m+' !':(s.noms[id]||'?')+' marque '+m,id&&!eg?tx.length>1?'En plein centre et le plus rapide':b?'En plein centre':s.res.p===id?'Le plus rapide':'Le mieux placé':'',CO.P)}}
  /* le tableau : deux grands camps à deux, une rangée à plus */
  function haut(s,g){g.fillStyle=CO.K;g.fillRect(0,0,W,56);var l=Object.keys(s.pts||{}).sort(function(a,b){return (b===s.moi)-(a===s.moi)}),n=l.length,mx=Math.max.apply(null,l.map(function(i){return s.pts[i]}).concat([1]));
    if(n<=2){l.forEach(function(i,k){var c=coul(s,i),x=k?W-330:0,sg=k?-1:1,x0=k?W-20:20;box(g,x,0,330,56,0,c);g.fillStyle='rgba(20,18,16,.22)';g.fillRect(k?W-96:0,0,96,56);big(g,Math.round(s.pv[i]||0),k?W-48:48,28,38,'#fff');lab(g,s.noms[i]||'?',k?W-112:112,29,20,'#fff',k?'right':'left',200)});lab(g,'Cible '+Math.max(1,s.n)+' / '+s.N,480,20,17,CO.P);for(var j=0;j<s.N;j++)circ(g,480+(j-(s.N-1)/2)*Math.min(20,240/s.N),42,j===s.n-1?5:3.5,j<s.n-1?CO.Y:j===s.n-1?'#fff':'#4a443c');return}
    var w=Math.min(190,(W-130)/n);l.forEach(function(i,k){var x=8+k*w;box(g,x,8,w-8,40,8,coul(s,i));lab(g,s.noms[i]||'?',x+12,29,15,'#fff','left',w-72);big(g,Math.round(s.pv[i]||0),x+w-30,28,25,s.pts[i]===mx&&mx>0?CO.Y:'#fff')});lab(g,'Cible '+Math.max(1,s.n)+' / '+s.N,W-14,29,17,CO.P,'right')}
  return {debut:debut,recoit:recoit,pas:pas,peint:peint,clic:clic,arbitre:arbitre,suivante:suivante,arbitrer:arbitrer,tir:tir,points:points,robot:function(lv){return {lv:lv,x:480,y:300}}}
};
