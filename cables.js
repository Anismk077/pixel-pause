/* Pixel Pause — Câbles (refait le 31/12/2026). Des câbles à gauche, des prises à droite : branche chaque câble dans la bonne prise. Menu, salon et fins de partie : malin.js.
   Un panneau s = {L : câbles, R : prises (même id = bonne prise), pl : prise de chaque câble ou -1, sl : la place de chaque prise, sy : la même, animée}.
   Règles r : n (nombre de câbles), monte (un câble de plus tous les x panneaux), forme, mots, calcul, fil (ce qui relie un câble à sa prise),
   bouge (les prises changent de place), noir (les prises s'éteignent), ordre (câbles numérotés), choc (prises électrisées), mix (une règle au hasard à chaque panneau), bonus / malus (secondes) */
(function(){
  'use strict';
  var M=PP_MALIN,T=PP_TERRAIN,Q=PP_GRILLES,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=PP_MATIERE.box,circ=U.circ,cl=U.cl,A;
  var COL=['#e2361b','#2f7fe0','#f3c623','#2fae63','#9a5bd6','#f08a1c','#f08bb0','#38b8cc'],MOTS=['ROUGE','BLEU','JAUNE','VERT','VIOLET','ORANGE','ROSE','CYAN'],GR='#8d857a';
  var DIF=T.dif([{t:'3 ou 4 câbles, tu as le temps'},{t:'4 à 6 câbles par panneau'},{t:'5 à 7 câbles, il faut aller vite'},{t:'6 à 8 câbles, sans une seconde à perdre'}]);
  var WO=[{n:'La maison',c:'#b8690c',s:'ville',t:'Branche chaque câble dans la prise de sa couleur',r:{}},
    {n:'L\'atelier',c:'#5b6270',s:'usine',t:'Nouveau : la forme compte autant que la couleur',r:{forme:1}},
    {n:'Le bateau',c:'#1c7f96',s:'mer',t:'Nouveau : les prises changent de place',r:{bouge:1}},
    {n:'La jungle',c:'#2c8f56',s:'foret',t:'Nouveau : des câbles emmêlés, suis le fil jusqu\'à sa couleur',r:{fil:1}},
    {n:'Le studio',c:'#8a3f7a',s:'fete',t:'Nouveau : lis le mot, pas la couleur de l\'encre',r:{mots:1}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : les prises s\'éteignent, retiens leur place',r:{noir:1}},
    {n:'L\'école',c:'#8a5a3c',s:'desert',t:'Nouveau : des calculs, la prise porte le résultat',r:{calcul:1}},
    {n:'La centrale',c:'#a5301c',s:'volcan',t:'Nouveau : ne touche pas aux prises électrisées',r:{choc:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : des câbles numérotés, à brancher dans l\'ordre',r:{ordre:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Toutes les règles mélangées',r:null}];
  var FIN=[{forme:1,bouge:1},{fil:1,choc:1},{mots:1,noir:1},{calcul:1,ordre:1},{forme:1,noir:1},{mots:1,bouge:1},{fil:1,bouge:1},{calcul:1,choc:1}],SURP=[{},{forme:1},{bouge:1},{fil:1},{mots:1},{noir:1},{calcul:1},{choc:1},{ordre:1}];
  var CLES=['fil','calcul','mots','noir','ordre','choc','bouge','forme'];
  var REG={x:'Branche chaque câble dans la prise de sa couleur',forme:'Regarde la couleur et la forme',bouge:'Quand deux prises clignotent, elles vont changer de place',fil:'Suis chaque fil gris jusqu\'à sa couleur, à gauche',mots:'Lis le mot, pas la couleur de l\'encre',noir:'Retiens les prises, elles vont s\'éteindre',calcul:'Branche chaque calcul dans la prise du résultat',choc:'Attends que les étincelles s\'arrêtent avant de brancher',ordre:'Branche les câbles dans l\'ordre : 1, 2, 3'};
  var NOM={x:'Les couleurs',forme:'Les formes',bouge:'Ça bouge',fil:'Suis le fil',mots:'Les mots piégés',noir:'Dans le noir',calcul:'Les calculs',choc:'Haute tension',ordre:'Dans l\'ordre'};
  function cleR(r){return CLES.filter(function(k){return r[k]})[0]||'x'}

  /* ---------- le panneau ---------- */
  function seq(n){for(var a=[],i=0;i<n;i++)a.push(i);return a}
  /* un ordre différent, où presque rien n'est resté en face */
  function melange(rd,n){var a,k=0;do a=U.mel(rd,seq(n));while(n>2&&++k<9&&a.filter(function(v,i){return v===i}).length>(n>4?1:0));return a}
  function panneau(s){var r=s.r,rd=s.rd,n=Math.min(r.max||8,r.n+(r.monte?Math.floor(s.pts/r.monte):0)),i,l=[],cs=U.mel(rd,seq(8)).slice(0,n);
    s.q=r;if(r.mix){var z;do z=Math.floor(rd()*SURP.length);while(z===s.dq);s.dq=z;s.q=SURP[z];if(s.pts||s.dejaVu)s.dit(NOM[cleR(s.q)]);s.dejaVu=1;if(s.q.fil||s.q.calcul)n=Math.min(n,6);cs=cs.slice(0,n)}
    var q=s.q;s.n=n;
    if(q.forme){/* peu de couleurs, et jamais deux fois la même paire */var p=[],cc=cs.slice(0,Math.max(2,Math.ceil(n/3))),ff=U.mel(rd,seq(6)).slice(0,Math.max(2,Math.ceil(n/2)));cc.forEach(function(c){ff.forEach(function(f){p.push([c,f])})});p=U.mel(rd,p).slice(0,n);n=s.n=p.length;l=p.map(function(o){return {c:o[0],f:o[1]}})}
    else if(q.calcul){var vu={},d=r.dur||0;while(l.length<n){var a=1+Math.floor(rd()*(6+d*5)),b=1+Math.floor(rd()*(5+d*4)),o=rd(),v,t;if(d>.45&&o<.3){a=2+a%8;b=2+b%5;v=a*b;t=a+' × '+b}else if(o<.6){v=a+b;t=a+' + '+b}else{v=a;t=(a+b)+' − '+b}if(vu[v])continue;vu[v]=1;l.push({c:cs[l.length],t:t,v:v})}}
    else l=cs.map(function(c){return {c:c,f:c}});
    if(q.mots){var e=cs.slice();e.push(e.shift());l.forEach(function(o,i){o.t=MOTS[o.c];o.e=e[i]})}
    l.forEach(function(o,i){o.id=i});s.L=l;s.R=l;s.pl=l.map(function(){return -1});s.sl=melange(rd,n);s.sy=s.sl.slice();s.num=q.ordre?melange(rd,n):null;s.tr=null;
    if(q.fil){/* le chemin de chaque fil : sa place dans 5 colonnes, la dernière est celle de sa fiche */s.tr=[melange(rd,n),U.mel(rd,seq(n)),U.mel(rd,seq(n)),seq(n)];s.zo=[0,1,2].map(function(){return U.mel(rd,seq(n))})}
    s.ne=0;s.att=0;s.pr=null;s.tb=r.tb||4.2;s.ec=null;s.nuit=0;s.vu=q.noir?1.8+n*.35:0;s.ch=null;s.tch=.8;s.eti=[];s.ci=0;s.k=0;libre(s)}
  function occ(s,j){return s.pl.indexOf(j)>=0}
  function suivant(s){return s.pl.filter(function(v){return v>=0}).length}
  function libre(s){var i;if(s.pl[s.ci]>=0||s.ci>=s.n)for(i=0;i<s.n;i++)if(s.pl[i]<0){s.ci=i;break}var j=aSlot(s,s.k);if(j<0||occ(s,j))for(i=0;i<s.n;i++)if(!occ(s,aSlot(s,i))){s.k=i;break}}
  function aSlot(s,k){return s.sl.indexOf(k)}
  function electrise(s,j){return s.ch&&s.ch.ph&&s.ch.l.indexOf(j)>=0}
  function neuf(r){var s={r:Object.assign({n:4},r),pts:0,nc:0,gel:0,choc:0};s.rd=T.hasard(s.r.g*53+11);s.bruit=s.dit=s.sec=function(){};panneau(s);return s}
  function branche(s,i,j){if(s.att||s.gel>0||s.pl[i]>=0||j<0||occ(s,j))return;var no=s.num&&s.num[i]!==suivant(s),el=electrise(s,j);
    if(s.R[j].id===s.L[i].id&&!no&&!el){s.pl[i]=j;s.nc++;s.bruit('prise');for(var k=0;k<7;k++)s.eti.push({j:j,x:0,y:0,vx:-40-Math.random()*170,vy:(Math.random()-.5)*230,t:.42,c:COL[s.L[i].c]});libre(s);if(suivant(s)===s.n){s.att=.6;s.bruit('bonus')}return}
    s.err++;s.choc=.45;s.cj=j;if(s.r.vies)s.vies--;s.bruit('choc');s.sec(6);s.vu=Math.max(s.vu,.9);
    if(s.r.malus){s.t+=s.r.malus;s.dit(el?'Court-circuit ! −3 s':no?'Pas dans l\'ordre ! −3 s':'Mauvaise prise ! −3 s','#ff7a5c')}else{s.gel=1.3;s.dit(el?'Court-circuit !':no?'Pas dans l\'ordre !':'Mauvaise prise !','#ff7a5c')}}
  function pas(s,dt){var i,j,l;s.ne+=dt;if(s.gel>0)s.gel-=dt;if(s.choc>0)s.choc-=dt;s.eti=s.eti.filter(function(e){e.x+=e.vx*dt;e.y+=e.vy*dt;return (e.t-=dt)>0});
    for(i=0;i<s.n;i++)s.sy[i]+=(s.sl[i]-s.sy[i])*Math.min(1,dt*9);
    if(s.att>0){if(s.r.tmax&&s.r.but)s.t-=dt;if((s.att-=dt)<=0){s.att=0;s.pts++;if(s.r.bonus)s.t=Math.max(0,s.t-s.r.bonus);if(!s.r.but||s.pts<s.r.but)panneau(s)}return}
    if(s.q.noir){if(s.vu>0){s.vu-=dt;s.nuit=Math.max(0,s.nuit-dt*6)}else s.nuit=Math.min(1,s.nuit+dt*3)}
    if(s.q.bouge){if(!s.ec){if((s.tb-=dt)<=0){l=U.mel(s.rd,seq(s.n).filter(function(j){return !occ(s,j)}));if(l.length>1){s.ec={a:l[0],b:l[1],t:.9};s.bruit('tick')}else s.tb=1}}
      else if(occ(s,s.ec.a)||occ(s,s.ec.b)){s.ec=null;s.tb=1.5}else if((s.ec.t-=dt)<=0){j=s.sl[s.ec.a];s.sl[s.ec.a]=s.sl[s.ec.b];s.sl[s.ec.b]=j;s.ec=null;s.tb=s.r.tb||4.2;s.bruit('eau')}}
    if(s.q.choc){if(!s.ch){if((s.tch-=dt)<=0){l=U.mel(s.rd,seq(s.n).filter(function(j){return !occ(s,j)}));if(l.length)s.ch={l:l.slice(0,l.length>4?2:1),t:.7,ph:0}}}else if((s.ch.t-=dt)<=0){if(!s.ch.ph){s.ch.ph=1;s.ch.t=1.5}else{s.ch=null;s.tch=.6}}}}
  /* le robot tire chaque câble en b.p secondes ; e = la part de fausses prises */
  function robot(s,dt){var b=s.bot,m=s.main,i,j;if(s.att||s.gel>0){s.main=null;return}if(s.ne<.4)return;
    if(!m||s.pl[m.i]>=0){if(s.num)i=s.num.indexOf(suivant(s));else{var l=seq(s.n).filter(function(i){return s.pl[i]<0});i=l[Math.floor(Math.random()*l.length)]}if(i==null||i<0)return;j=s.R.indexOf(s.L[i]);if(Math.random()<b.e){l=seq(s.n).filter(function(q){return !occ(s,q)&&q!==j});if(l.length)j=l[Math.floor(Math.random()*l.length)]}
      s.main=m={i:i,j:j,k:0,p:b.p*(.75+Math.random()*.5)}}
    m.k+=dt/m.p;if(m.k>=1){if(electrise(s,m.j)||s.ch&&s.ch.l.indexOf(m.j)>=0&&s.ch.t<.15){m.k=1;return}s.main=null;branche(s,m.i,m.j)}}

  /* ---------- où sont les choses ---------- */
  function place(s,R){var m=R.w<460?10:18,w=Math.min(R.w-m*2,820),h=Math.min(R.h-m*2,s.n*104+70),x=R.x+(R.w-w)/2,y=R.y+(R.h-h)/2,rh=(h-44)/s.n,pw=Math.min(w<420?88:s.q.mots||s.q.calcul?118:104,w*.27),ph=Math.min(60,rh*.74),fx=s.q.fil?x+w*.55:x;
    return {x:x,y:y,w:w,h:h,rh:rh,pw:pw,ph:ph,fx:fx,cx:fx+pw*(s.q.fil?.62:1)+8,rx:x+w-pw,ry:function(k){return y+26+(k+.5)*rh}}}
  function cableA(s,L,x,y){if(x>L.cx+(L.rx-L.cx)*.45||x<L.x-40)return -1;var b=-1,bd=L.rh*.62;for(var i=0;i<s.n;i++){if(s.pl[i]>=0)continue;var d=Math.abs(y-L.ry(i));if(d<bd){bd=d;b=i}}return b}
  function priseA(s,L,x,y){if(x<L.cx+(L.rx-L.cx)*.55)return -1;var b=-1,bd=L.rh*.62;for(var j=0;j<s.n;j++){if(occ(s,j))continue;var d=Math.abs(y-L.ry(s.sy[j]));if(d<bd){bd=d;b=j}}return b}

  /* ---------- dessin ---------- */
  function forme(g,f,x,y,z,c){g.fillStyle=c;g.beginPath();var i;
    if(f===0)g.arc(x,y,z,0,7);else if(f===1)g.rect(x-z*.85,y-z*.85,z*1.7,z*1.7);else if(f===2){g.moveTo(x,y-z);g.lineTo(x+z,y+z*.8);g.lineTo(x-z,y+z*.8)}else if(f===3){for(i=0;i<10;i++){var a=-1.571+i*.6283,r=i%2?z*.48:z*1.12;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}}
    else if(f===4){g.moveTo(x,y-z*1.15);g.lineTo(x+z*.9,y);g.lineTo(x,y+z*1.15);g.lineTo(x-z*.9,y)}else if(f===5){z*=.95;var q=z*.36;[[-q,-z],[q,-z],[q,-q],[z,-q],[z,q],[q,q],[q,z],[-q,z],[-q,q],[-z,q],[-z,-q],[-q,-q]].forEach(function(p){g.lineTo(x+p[0],y+p[1])})}
    else if(f===6){g.arc(x,y,z,0,6.2832);g.moveTo(x+z*.5,y);g.arc(x,y,z*.5,0,6.2832,true)}else{g.arc(x-z*.1,y,z,.75,5.53);g.quadraticCurveTo(x-z*.35,y,x-z*.1+Math.cos(.75)*z,y+Math.sin(.75)*z)}g.closePath();g.fill()}
  function courbe(g,P,c,w){g.lineCap='round';g.lineJoin='round';[['#141210',w+5],[c,w],['rgba(255,255,255,.28)',w*.25]].forEach(function(o,i){g.strokeStyle=o[0];g.lineWidth=o[1];g.beginPath();g.moveTo(P[0],P[1]-(i===2?w*.18:0));g.bezierCurveTo(P[2],P[3],P[4],P[5],P[6],P[7]-(i===2?w*.18:0));g.stroke()})}
  function cable(g,x0,y0,x1,y1,c,w,mou){var d=Math.max(26,Math.abs(x1-x0)*.45);courbe(g,[x0,y0,x0+d,y0+(mou||0),x1-d,y1+(mou||0),x1,y1],c,w)}
  /* ce qui est écrit sur une fiche ou une prise */
  function signe(g,s,o,x,y,w,h,pr){if(s.q.calcul){big(g,pr?o.v:o.t,x,y+1,Math.min(h*.62,pr?34:30),pr?'#141210':'#fff',w-10)}else if(s.q.mots&&!pr)big(g,o.t,x,y+1,Math.min(h*.5,26),COL[o.e],w-10);else forme(g,o.f,x,y,h*.24,'rgba(20,18,16,.62)')}
  function fiche(g,s,L,i,x,y,p,on){var o=s.L[i],w=L.pw,h=L.ph,c=s.q.fil?(s.pl[i]>=0?COL[o.c]:GR):COL[o.c],de=s.q.mots||s.q.calcul;if(s.q.fil)w=L.pw*.62;
    box(g,x-3,y-h/2+3,w+6,h+3,9,'rgba(20,18,16,.4)');box(g,x-3,y-h/2-3,w+6,h+6,9,on?'#fff':'#141210');box(g,x,y-h/2,w,h,7,de?s.q.mots?'#2a2622':'#3a342c':c);if(!de){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+4,y-h/2+3,w-8,h*.13)}
    if(!s.q.fil)signe(g,s,o,x+w/2,y,w,h,0);else{g.fillStyle='rgba(20,18,16,.3)';for(var k=0;k<3;k++)g.fillRect(x+w/2-10+k*8,y-h*.24,4,h*.48)}
    if(s.num){var q=s.num[i],pr=q===suivant(s);circ(g,x+4,y-h/2+4,14,'#141210');circ(g,x+4,y-h/2+4,11.5,s.pl[i]>=0?'#5fe08a':'#f1ece2');lab(g,q+1,x+4,y-h/2+5,17,'#141210')}}
  function prise(g,s,L,j,p){var o=s.R[j],x=L.rx,y=L.ry(s.sy[j]),w=L.pw,h=L.ph,oc=occ(s,j),k=oc?0:s.nuit,cg=s.ec&&(s.ec.a===j||s.ec.b===j)&&Math.sin(p.h*18)>0,m=s.q.calcul,c=m?'#f1ece2':COL[o.c],e=s.ch&&s.ch.l.indexOf(j)>=0;if(s.choc>0&&s.cj===j)x+=Math.sin(s.choc*60)*5;
    box(g,x-3,y-h/2+3,w+6,h+3,9,'rgba(20,18,16,.4)');box(g,x-3,y-h/2-3,w+6,h+6,9,cg?'#fff':'#141210');box(g,x,y-h/2,w,h,7,k>.5?'#2f2a25':c);
    if(k<=.5){if(!m){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+4,y-h/2+3,w-8,h*.13)}signe(g,s,o,x+w*.6,y,w*.7,h,1)}else big(g,'?',x+w*.6,y+1,h*.5,'#8d857a');
    /* les trous de la prise, et sa lampe */
    box(g,x+7,y-h*.27,w*.17,h*.54,5,'#141210');if(!oc)[-1,1].forEach(function(z){circ(g,x+7+w*.085,y+z*h*.12,3.2,'#6d675e')});circ(g,x+w-9,y-h/2+10,4.5,oc?'#5fe08a':'rgba(20,18,16,.45)');
    if(e){var on=s.ch.ph;g.strokeStyle=on?'#fff36b':'rgba(255,243,107,.55)';g.lineWidth=on?4:2.5;g.lineJoin='round';for(var a=0;a<(on?4:2);a++){var q=p.h*23+a*1.9+j,X=x+w*(.12+.24*a)+Math.sin(q)*5,Y=y-h/2-4;g.beginPath();g.moveTo(X,Y+Math.sin(q*3)*3);for(var b=1;b<5;b++)g.lineTo(X+(b%2?9:-7)+Math.sin(q*b)*4,Y+b*(h+8)/4);g.stroke()}if(on){g.lineWidth=3;U.rr(g,x-4,y-h/2-4,w+8,h+8,10);g.stroke()}}}
  function emmele(g,s,L){var x0=L.x+L.pw*.5,x1=L.fx-3,tr=L.w<620?[s.tr[0],s.tr[1],s.tr[3]]:s.tr,nc=tr.length-1,w=(x1-x0)/nc,k;for(k=0;k<nc;k++)s.zo[k].forEach(function(i){var a=L.ry(tr[k][i]),b=L.ry(tr[k+1][i]),X=x0+k*w;courbe(g,[X,a,X+w*.5,a,X+w*.5,b,X+w,b],s.pl[i]>=0?COL[s.L[i].c]:'#b9b0a0',Math.min(10,L.rh*.15))});
    s.L.forEach(function(o,i){var y=L.ry(s.tr[0][i]),z=Math.min(24,L.rh*.32);circ(g,x0-6,y,z+4,'#141210');circ(g,x0-6,y,z,COL[o.c]);forme(g,o.f,x0-6,y,z*.45,'rgba(20,18,16,.62)')})}
  function peint(g,s,R,p,nu){var L=place(s,R),i,y,fi=s.att>0||s.fini&&s.ok,e=U.bo(cl(s.ne/.35)),cw=Math.min(12,L.rh*.17),cx=L.x+L.w/2,cy=L.y+L.h/2;
    g.save();if(s.choc>0)g.translate(Math.sin(s.choc*70)*4,0);g.translate(cx,cy);g.scale(.9+.1*e,.9+.1*e);g.translate(-cx,-cy);
    box(g,L.x-10,L.y+4,L.w+20,L.h+6,20,'rgba(20,18,16,.32)');box(g,L.x-10,L.y-6,L.w+20,L.h+12,20,'#141210');box(g,L.x-5,L.y-1,L.w+10,L.h+2,16,fi?'#2c7a4a':s.choc>0?'#7a2a1c':'#4a463f');
    /* le dos du panneau : des rainures, quatre vis, un liseré de chantier */
    g.save();U.rr(g,L.x-5,L.y-1,L.w+10,L.h+2,16);g.clip();g.fillStyle='rgba(255,255,255,.035)';for(i=0;i<s.n;i+=2)g.fillRect(L.x-5,L.y+22+i*L.rh,L.w+10,L.rh);for(i=0;i<L.w/22+2;i++){g.fillStyle=i%2?'#f3c623':'#141210';g.beginPath();var q=L.x-10+i*22;g.moveTo(q+8,L.y-1);g.lineTo(q+30,L.y-1);g.lineTo(q+22,L.y+9);g.lineTo(q,L.y+9);g.fill()}g.restore();
    [[14,24],[L.w-14,24],[14,L.h-11],[L.w-14,L.h-11]].forEach(function(v){circ(g,L.x+v[0],L.y+v[1],5,'#8d857a');g.fillStyle='#141210';g.fillRect(L.x+v[0]-3.5,L.y+v[1]-1,7,2)});
    if(s.q.fil)emmele(g,s,L);
    for(i=0;i<s.n;i++)prise(g,s,L,i,p);
    var pr=s.pr,m=s.main,act=pr?pr.i:m?m.i:s.kb&&!s.bot?s.ci:-1,F=L.cx-8,x1=L.rx+7+L.pw*.085;
    for(i=0;i<s.n;i++)if(s.pl[i]>=0)cable(g,F,L.ry(i),x1,L.ry(s.sy[s.pl[i]]),COL[s.L[i].c],cw,10);
    for(i=0;i<s.n;i++){y=L.ry(i);var c=s.q.fil?'#b9b0a0':COL[s.L[i].c];if(s.q.mots)c=COL[s.L[i].e];if(s.pl[i]<0&&i!==act){var bx=F+Math.min(34,(L.rx-F)*.2);cable(g,F,y,bx,y+L.rh*.1,c,cw);bout(g,bx,y+L.rh*.1,cw)}}
    if(s.q.mots||s.q.calcul||1)for(i=0;i<s.n;i++)fiche(g,s,L,i,L.fx,L.ry(i),p,i===act||s.vise===i&&!s.bot&&s.pl[i]<0);
    if(act>=0&&s.pl[act]<0){var X,Y,cc=s.q.fil?'#d9d1c1':s.q.mots?COL[s.L[act].e]:COL[s.L[act].c];y=L.ry(act);if(pr){X=pr.x;Y=pr.y}else if(m){var k=U.eo(cl(m.k*1.15)),y2=L.ry(s.sy[m.j]);X=F+30+(x1-F-40)*k;Y=y+(y2-y)*k-Math.sin(k*3.14)*14}else{var j=aSlot(s,s.k);X=x1-34;Y=L.ry(s.sy[j]);g.strokeStyle='#fff';g.lineWidth=4;U.rr(g,L.rx-5,Y-L.ph/2-5,L.pw+10,L.ph+10,11);g.stroke()}
      if(pr){var v=priseA(s,L,X,Y);if(v>=0){g.strokeStyle='#fff';g.lineWidth=4;g.setLineDash([9,6]);U.rr(g,L.rx-6,L.ry(s.sy[v])-L.ph/2-6,L.pw+12,L.ph+12,12);g.stroke();g.setLineDash([])}}
      if(X<F+12)X=F+12;cable(g,F,y,X,Y,cc,cw,18);bout(g,X,Y,cw*1.15)}
    s.eti.forEach(function(q){g.globalAlpha=cl(q.t*3);g.fillStyle=q.c;var z=7*cl(q.t*3);g.fillRect(L.rx+q.x-z/2,L.ry(s.sy[q.j]==null?0:s.sy[q.j])+q.y-z/2,z,z)});g.globalAlpha=1;
    if(!nu&&!s.bot&&s.kb&&!pr)for(i=0;i<s.n;i++)if(!occ(s,aSlot(s,i))){circ(g,L.rx-20,L.ry(i),11,'#141210');lab(g,i+1,L.rx-20,L.ry(i)+1,14,'#fff')}
    if(s.gel>0&&s.choc<=0){box(g,cx-86,cy-24,172,48,12,'#141210');big(g,'Disjoncté',cx,cy+1,26,CO.Y,150)}
    g.restore()}
  function bout(g,x,y,w){box(g,x-3,y-w*.75-2,w*1.5+6,w*1.5+4,5,'#141210');box(g,x-1,y-w*.75,w*1.5+2,w*1.5,3,'#d9d1c1');g.fillStyle='#8d857a';g.fillRect(x+w*1.5+2,y-w*.45,w*.6,3);g.fillRect(x+w*1.5+2,y+w*.45-3,w*.6,3)}

  /* ---------- niveaux ---------- */
  var DUR={x:1,forme:1.25,bouge:1.15,fil:1.75,mots:1.4,noir:1.25,calcul:1.95,choc:1.3,ordre:1.3};
  var niveau=M.niveaux({mondes:WO,niveau:function(L){var w=L.w,i=L.i,d=L.d,r=Object.assign({},WO[w].r||FIN[(i%12)%FIN.length]),k,f=1;if(w>1&&WO[w].r&&L.k%4===3){var x=WO[1+(i*5+w)%(w-1)].r;if(!(cleR(x)!=='bouge'&&/fil|mots|calcul/.test(cleR(r))&&/fil|mots|calcul|forme/.test(cleR(x))))Object.assign(r,x)}
    r.g=i*67+19;r.dur=d;r.n=w===0?3+Math.floor(L.k/3):Math.min(8,3+Math.floor((w+L.k*.7)/2.6));if(r.fil||r.calcul)r.n=Math.min(7,r.n);
    if(L.boss){r.but=L.z?5:3;r.n=Math.min(6,r.n);L.r=r;L.regle='Le premier à '+r.but+' panneaux gagne';L.but='Répare '+r.but+' panneaux avant le robot';CLES.forEach(function(k){if(r[k])f*=DUR[k]});L.bot={p:(1.75-d*.75-L.z*.1)*Math.sqrt(f),e:.14-d*.08};L.e=['Gagne le duel','Gagne avec 2 panneaux d\'avance','Gagne avec 3 panneaux d\'avance'];return}
    r.but=3+Math.floor(L.k/3);r.monte=3;r.malus=3;CLES.forEach(function(k){if(r[k])f*=DUR[k]});var c=0;for(k=0;k<r.but;k++)c+=Math.min(8,r.n+Math.floor(k/3));r.tmax=Math.round((c*(2.5-d*.95)*f+r.but*1.2)/5+.5)*5;L.r=r;k=cleR(r);L.n=NOM[k];L.regle=REG[k];L.but='Répare '+r.but+' panneaux en '+Q.duree(r.tmax);L.e=['Finis avant la fin du temps','3 erreurs au plus','Aucune erreur']}});
  function etoiles(p){var L=p.L,s=p.to[0];if(L.boss)return p.av>=3?3:p.av>=2?2:1;return !s.err?3:s.err<=3?2:1}

  var TA=[{n:3},{n:4,dur:.3},{n:5,dur:.6},{n:6,dur:.9}];
  function chrono(x,cle,c,t,regle){return {t:t,c:c,cle:cle,regle:regle,v:8,r:function(){return Object.assign({tmax:60,bonus:4,malus:3,monte:3},x)}}}
  var ICM=M.svg('<g class="l" style="--i:0"><rect x="3" y="1" width="11" height="11" rx="2.500"/></g><g class="l" style="--i:1"><circle cx="24" cy="6.500" r="5.500"/></g><g class="l" style="--i:2"><path d="M8.500 15l6 11h-12z"/></g><g class="l" style="--i:3"><path d="M24 14.500l6 6-6 6-6-6z"/></g>');
  function sv(x,y){return M.SV+'<rect class="a" x="2" y="2" width="12" height="9" rx="2"/><rect class="b" x="2" y="23" width="12" height="9" rx="2"/>'+(y||'<path d="M14 6.500c18 0 18 21 36 21M14 27.500c18 0 18-21 36-21" fill="none" stroke="currentColor" stroke-width="3"/>')+(x||'<rect class="b" x="50" y="2" width="12" height="9" rx="2"/><rect class="a" x="50" y="23" width="12" height="9" rx="2"/>')+'</svg>'}
  A=M.jeu({id:'wire',nom:'Câbles',px:'ca',dif:DIF,pm:12,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,u:['panneau','panneaux'],avance:60,avanceN:60,
    neuf:neuf,pas:pas,peint:peint,robot:robot,humain:{p:.75,e:0},regles:function(di){return Object.assign({},TA[di])},etoiles:etoiles,
    apresS:function(s,dt){s.eti=s.eti.filter(function(e){e.x+=e.vx*dt;e.y+=e.vy*dt;return (e.t-=dt)>0});if(s.choc>0)s.choc-=dt},
    demo:function(w){return Object.assign({n:5},WO[w].r||FIN[1])},
    cartes:[{k:'chrono',n:'60 secondes',d:'Chaque panneau réparé rend 4 secondes',ico:M.CHR},{k:'mix',n:'Surprise',d:'Une nouvelle règle à chaque panneau',ico:ICM},{k:'bot',n:'Contre le robot',d:'Le premier à 6 panneaux',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, le premier à 6 panneaux',ico:Q.ICO.duo}],
    minis:[{k:'fil',n:'Suis le fil',d:'Des câbles gris tout emmêlés'},{k:'mots',n:'Les mots piégés',d:'Lis le mot, pas la couleur'},{k:'calcul',n:'Les calculs',d:'La prise porte le résultat'},{k:'noir',n:'Dans le noir',d:'Les prises s\'éteignent'}],
    modes:{chrono:chrono({monte:2},'pts',null,'60 secondes','Un panneau réparé rend 4 secondes, une erreur en coûte 3'),mix:chrono({mix:1,bonus:6},'mix','#7a3fb0','Surprise','Une nouvelle règle à chaque panneau. Un panneau réparé rend 6 secondes'),
      bot:{regle:'Le premier à 6 panneaux gagne',r:function(){return {but:6,monte:3}},bot:function(di){return {p:[1.7,1.25,.95,.72][di],e:[.14,.08,.05,.02][di]}}},duo:{regle:'Le premier à 6 panneaux gagne',r:function(){return {but:6,monte:3,n:4}}},
      fil:chrono({fil:1,bonus:7,max:7},'fil','#2c8f56','Suis le fil','Suis chaque fil gris jusqu\'à sa couleur. Un panneau rend 7 secondes'),mots:chrono({mots:1,bonus:5},'mots','#8a3f7a','Les mots piégés','Lis le mot, pas la couleur de l\'encre. Un panneau rend 5 secondes'),calcul:chrono({calcul:1,bonus:8,max:7},'calcul','#8a5a3c','Les calculs','Branche chaque calcul dans la prise du résultat. Un panneau rend 8 secondes'),noir:chrono({noir:1,bonus:5},'noir','#3a3472','Dans le noir','Retiens les prises, elles s\'éteignent. Un panneau rend 5 secondes')},
    bilanS:function(s){return [[s.nc,'câbles branchés'],[s.err,s.err>1?'erreurs':'erreur']]},coins:function(s){return s.pts},
    stats:function(p){var s=p.to[0];return p.L.boss?[[s.pts+' – '+p.to[1].pts,'panneaux'],[s.err,s.err>1?'erreurs':'erreur']]:[[s.nc,'câbles branchés'],[s.err,s.err>1?'erreurs':'erreur']]},rate:function(p){return p.L.boss?'Le robot a fini avant toi':'Chaque erreur coûte 3 secondes : prends le temps de regarder'},
    touches:function(p){return p.duo?'Chacun son panneau : clic ou doigt · joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> et <kbd>Espace</kbd> · joueur 2 : les flèches et <kbd>Entrée</kbd>':'Tire le câble jusqu\'à sa prise, ou clique le câble puis la prise · clavier : <kbd>←</kbd> <kbd>→</kbd> pour le câble, <kbd>↑</kbd> <kbd>↓</kbd> et <kbd>Espace</kbd> pour la prise, ou son numéro'},
    souris:function(s,t,x,y,R,p,id){var L=place(s,R),pr=s.pr,i,j;s.vise=Q.tactile()?-1:cableA(s,L,x,y);if(pr&&s.pl[pr.i]>=0)pr=s.pr=null;
      if(t==='down'){s.kb=0;if(s.att)return;i=cableA(s,L,x,y);if(pr){j=priseA(s,L,x,y);if(j>=0){s.pr=null;branche(s,pr.i,j);return}s.pr=null;if(i<0||i===pr.i)return}if(i>=0){s.pr={i:i,x:Math.max(x,L.cx+24),y:y,x0:x,y0:y,id:id};s.ci=i;s.bruit('prend')}return}
      if(!pr)return;if(t==='move'){if(pr.id===id||pr.st){if(pr.st||Math.hypot(x-pr.x0,y-pr.y0)>6){pr.x=x;pr.y=y}}return}
      if(t==='up'&&pr.id===id&&!pr.st){j=priseA(s,L,x,y);if(j<0&&Math.hypot(x-pr.x0,y-pr.y0)<16){pr.st=1;return}s.pr=null;if(j>=0)branche(s,pr.i,j)}},
    touche:function(s,a){var m=/^n(\d+)$/.exec(a),i,d;s.kb=1;s.pr=null;libre(s);if(s.att)return;if(m){i=aSlot(s,+m[1]-1);if(i>=0)branche(s,s.ci,i);return}if(a==='ok'){branche(s,s.ci,aSlot(s,s.k));return}
      d=a==='l'||a==='u'?-1:1;if(a==='l'||a==='r'){for(i=0;i<s.n;i++){s.ci=(s.ci+d+s.n)%s.n;if(s.pl[s.ci]<0)break}}else for(i=0;i<s.n;i++){s.k=(s.k+d+s.n)%s.n;if(!occ(s,aSlot(s,s.k)))break}s.bruit('tick')},
    regle:'<p>Tire chaque câble de gauche vers la prise qui lui correspond. Tu peux aussi cliquer le câble, puis cliquer la prise.</p><p>Quand tous les câbles sont branchés, le panneau est réparé et un autre arrive. Une erreur coûte 3 secondes, ou fait sauter le disjoncteur pendant un duel.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Câbles. On joue de 2 à 8, avec les mêmes panneaux pour tous.</p>',
    salon:{titre:'Câbles entre potes',modes:{normal:['Classique','60 secondes, le plus de panneaux réparés gagne',sv()],fil:['Suis le fil','90 secondes, des câbles gris tout emmêlés',sv('','<path d="M14 6.500c9 0 9 21 18 21s9-21 18-21M14 27.500c9 0 9-21 18-21s9 21 18 21" fill="none" stroke="currentColor" stroke-width="3"/>')],calcul:['Les calculs','90 secondes, la prise porte le résultat',M.SV+'<text x="16" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="currentColor">3+4</text><path d="M32 17h12" stroke="currentColor" stroke-width="3"/><rect class="b" x="46" y="6" width="16" height="22" rx="3"/></svg>'],noir:['Dans le noir','60 secondes, les prises s\'éteignent',sv('<rect class="e" fill="#8d857a" x="50" y="2" width="12" height="9" rx="2"/><rect class="e" fill="#8d857a" x="50" y="23" width="12" height="9" rx="2"/>')]},reg:{m:'normal',N:3,d:0}},
    salonR:function(R){var lo=R.m==='fil'||R.m==='calcul',r={tmax:lo?90:60,monte:3};if(R.m!=='normal'&&REG[R.m])r[R.m]=1;return {regle:REG[R.m]||'Répare plus de panneaux que les autres en 60 secondes',r:r}}});
  PP.wire.branche=branche;PP.wire.place=place;
})();
