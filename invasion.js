/* Pixel Pause — Invasion (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; champs de jeu : champ.js.
   Un champ s = {v : vaisseau, en : ennemis, ti : tes tirs, eb : tirs ennemis, ab : abris, ro : rochers, bo : bonus, boss}. Un ennemi : t = 0 simple, 1 tireur, 2 blindé, 3 plongeur, 4 diviseur, 5 petit.
   r = les règles : vag nombre de vagues, d dureté (0 à 1), ty sortes d'ennemis possibles, abr nombre d'abris, met rochers par seconde, nuit, fou (les rangs changent de vitesse), tmax, inf, sf (vagues à l'infini), boss, serie (boss à la suite) */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,K=PP_CHAMP,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,box=U.box,circ=U.circ,cl=U.cl,PM=12;
  var DIF=T.dif([{t:'Les envahisseurs descendent doucement et tirent peu',d:.08},{t:'Ils tirent plus souvent et certains sont blindés',d:.36},{t:'Ils plongent sur toi et visent mieux',d:.66},{t:'Ils sont rapides, nombreux, et ne te lâchent pas',d:1}]);
  var WO=[{n:'La ville',c:'#2b6fb8',s:'ville',t:'Détruis les envahisseurs avant qu\'ils se posent',r:{ty:[0]}},
    {n:'Le port',c:'#1c7f96',s:'mer',t:'Nouveau : des tireurs, qui visent ton vaisseau',r:{ty:[0,1]}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : des blindés, à toucher plusieurs fois',r:{ty:[0,2]}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : des plongeurs, qui quittent les rangs',r:{ty:[0,3]}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : des rochers tombent du ciel',r:{ty:[0,1],met:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : certains se coupent en deux',r:{ty:[0,4]}},
    {n:'La nuit',c:'#4a42a0',s:'nuit',t:'Nouveau : on ne voit que ce que tu éclaires',r:{ty:[0,1],nuit:1}},
    {n:'La fête',c:'#b03a86',s:'fete',t:'Nouveau : les rangs changent de vitesse sans prévenir',r:{ty:[0,3],fou:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Nouveau : plus aucun abri',r:{ty:[0,1,2],abr:0}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Tous les envahisseurs à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{ty:[1,2,3]},{ty:[0,4,3],met:1},{ty:[1,3],nuit:1},{ty:[2,4],fou:1},{ty:[1,2,4],abr:0},{ty:[0,1,2,3,4],met:1}];
  var REG={x:'Tire sur les envahisseurs et évite leurs tirs',1:'Les tireurs rouges visent ton vaisseau : bouge',2:'Les blindés demandent plusieurs tirs',3:'Les plongeurs quittent les rangs et foncent sur toi',4:'Certains se coupent en deux quand tu les touches',met:'Casse les rochers ou évite-les',nuit:'Ton projecteur éclaire devant toi',fou:'Les rangs changent de vitesse sans prévenir',abr:'Aucun abri : ne reste jamais sur place',boss:'Tire sur le robot et évite ses attaques'},
    NOM={x:'Les premiers rangs',1:'Les tireurs',2:'Les blindés',3:'Les plongeurs',4:'Les diviseurs',met:'La pluie de rochers',nuit:'Dans le noir',fou:'Les rangs fous',abr:'Sans abri'};
  function cleR(r){return r.nuit?'nuit':r.fou?'fou':r.abr===0?'abr':r.met?'met':Math.max.apply(null,r.ty)||'x'}

  /* ---------- niveaux : 10 attaques et 2 robots par monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);
    if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>2&&M.r&&i>6&&i%2&&!r.nuit)r.ty=r.ty.concat(WO[1+(i+w)%(w-1)].r.ty);r.d=.04+d*.82;r.g=n+1;L.e=['Finis le niveau','Perds une vie au plus','Ne perds aucune vie'];
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;L.r={d:r.d,g:n+1,ty:[0],abr:0,boss:{w:w,pv:Math.round(26+d*50)+(i===11?8:0)}};L.but='Détruis le robot '+L.rob;return L}
    r.vag=d<.12&&i<4?1:d>.55&&i>6?3:2;L.r=r;L.n=NOM[cleR(r)];L.but=r.vag>1?'Repousse '+r.vag+' vagues':'Repousse la vague';return L}

  /* ---------- un champ ---------- */
  function sol(s){return s.H-30}
  function neuf(n,live,r,o){var s=K.champ(n,live,r,o);s.v={x:s.W/2,re:0};s.ti=[];s.eb=[];s.en=[];s.ro=[];s.bo=[];s.ab=[];s.wv=0;s.nx=0;s.arme='';s.at=0;s.bou=0;s.inv=1;s.tb=14;abris(s);if(r.boss)robotBoss(s);else vague(s);return s}
  function abris(s){var n=s.r.abr==null?(s.W>700?4:3):s.r.abr,i,x,y;s.ab=[];for(i=0;i<n;i++){var cx=s.W*(i+.5)/n,cy=sol(s)-92;for(y=0;y<4;y++)for(x=0;x<8;x++){if(y===0&&(x<1||x>6)||y===3&&x>2&&x<5)continue;s.ab.push({x:cx-40+x*10,y:cy+y*10,v:2})}}}
  function vague(s){var r=s.r,large=s.W>700,nc=large?10:7,nl=large?4:s.H>800?6:4,ty=r.ty,k,d=dur(s),pas=large?66:62;s.wv++;s.dir=1;s.fx0=0;s.fou=1;s.nt=1.2;
    var f=[function(){return true},function(x,y){return (x+y)%2===0||y<1},function(x,y){return Math.abs(x-(nc-1)/2)<=nc/2-y*.8+.3},function(x,y){return x%3!==1||y%2===0},function(x,y){return y>0&&y<nl-1||x%2===0}][Math.floor(s.rnd()*5)];
    for(var y=0;y<nl;y++)for(var x=0;x<nc;x++){if(!f(x,y))continue;k=ty[Math.floor(s.rnd()*ty.length)];if(k===1&&s.rnd()<.45||k===3&&s.rnd()<.35)k=0;var v=k===2?(d>.5?3:2):1;
      s.en.push({ox:s.W/2+(x-(nc-1)/2)*pas,oy:58+y*44,x:0,y:-60-y*30,t:k,v:v,v0:v,h:0,l:y,ph:s.rnd()*6})}
    s.n0=s.en.length;s.dy=0;s.dx=0}
  function dur(s){return Math.min(1.25,s.r.d+(s.r.sf?(s.wv-1)*.06:0))}
  function robotBoss(s){var B=s.r.boss;s.boss={w:B.w,x:s.W/2,y:-60,pv:B.pv,pm:B.pv,t:0,at:2,k:0,h:0,r:52}}
  function tire(s,p){if(s.v.re>0||s.sort>0)return;var y=sol(s)-20,x=s.v.x,a=s.at>0?s.arme:'';s.v.re=a==='rafale'?.13:.27;if(a==='double')s.ti.push({x:x-11,y:y,vx:0},{x:x+11,y:y,vx:0});else if(a==='large')[-1,0,1].forEach(function(k){s.ti.push({x:x,y:y,vx:k*165})});else s.ti.push({x:x,y:y,vx:0});if(p.live&&!s.muet)Q.son(760,260,.07,.055,'square')}
  function touche(s,p,x){if(s.inv>0||s.fini)return;if(s.bou>0){s.bou=0;s.inv=1.2;p.bruit(s,'casse');K.eclats(s,s.v.x,sol(s),'#7ee0ff',20,300);return}
    s.perdu++;if(!s.r.inf)s.vies--;s.inv=2;s.at=0;s.combo=0;p.bruit(s,'boum');p.secoue(s,10);K.eclats(s,s.v.x,sol(s)-8,CO.R,26,340);K.eclats(s,s.v.x,sol(s)-8,CO.Y,12,220);if(s.r.inf)s.sort=1.2;if(s.vies<=0){s.fini=1;s.ok=0;s.raison='Plus de vies'}}
  var PT=[10,20,30,25,20,10];
  function meurt(s,e,p){var i=s.en.indexOf(e);if(i<0)return;s.en.splice(i,1);s.nb++;s.combo++;s.pts+=PT[e.t]+(e.dv?15:0)+Math.min(20,Math.floor(s.combo/5)*5);K.eclats(s,e.x,e.y,COL[e.t],12,240);if(p.live&&!s.muet)Q.son(300+Math.random()*80,70,.13,.14,'square');
    if(e.t===4)[-1,1].forEach(function(k){s.en.push({ox:e.ox+k*17,oy:e.oy,x:e.x+k*14,y:e.y,t:5,v:1,v0:1,h:0,l:e.l,ph:e.ph})});
    if(s.rnd()<.055)cadeau(s,e.x,e.y)}
  function cadeau(s,x,y){s.bo.push({x:x,y:y,t:0,k:['double','large','rafale','bou','bombe','vie'][Math.floor(s.rnd()*(s.r.inf?5:6))]})}
  var BN={double:'Double tir',large:'Triple tir',rafale:'Rafale',bou:'Bouclier',bombe:'Bombe',vie:'Une vie'},BC={double:'#3fb8ff',large:'#a884ff',rafale:'#ff9a3d',bou:'#47d18c',bombe:'#ff5a47',vie:'#ff7ac0'};
  function prend(s,b,p){p.bruit(s,'bonus');K.dit(s,b.x,sol(s)-50,BN[b.k]);s.pts+=25;if(b.k==='bou')s.bou=1;else if(b.k==='vie')s.vies=Math.min(5,s.vies+1);else if(b.k==='bombe'){s.eb=[];p.bruit(s,'boum');p.secoue(s,8);s.fl=1;s.en.slice().sort(function(a,b){return b.y-a.y}).slice(0,6).forEach(function(e){e.t=e.t===4?5:e.t;meurt(s,e,p)});s.ro.length=0;if(s.boss)blesse(s,p,6)}else{s.arme=b.k;s.at=9}}
  /* le robot : il esquive ce qui tombe sur lui, sinon il s'aligne sur l'ennemi le plus gênant */
  function robot(s,dt){var B=s.bot,v=s.v,y=sol(s),i,k,best=v.x,bm=1e9;s.rt=(s.rt||0)-dt;if(s.rt>0)return s.ri||{f:1};s.rt=.05+(1-B.s)*.16;var cx=v.x,but=null,m=1e9;
    s.en.forEach(function(e){var t=(y-e.y)/760,vx=e.dv?0:s.dir*vit(s),d=Math.abs(e.x+vx*t-v.x)*.7+(y-e.y)*.25-(e.dv?120:0);if(d<m){m=d;but=e.x+vx*t}});if(s.boss)but=s.boss.x;s.bo.forEach(function(b){if(b.y>s.H*.45)but=b.x});if(but==null)but=s.W/2;
    var dg=[];s.eb.forEach(function(b){dg.push([b.x,b.y,b.vx,b.vy,24])});s.ro.forEach(function(r){dg.push([r.x,r.y,r.vx,r.vy,r.r+22])});s.en.forEach(function(e){if(e.dv||e.y>y-110)dg.push([e.x,e.y,e.vx||0,Math.max(120,e.vy||0),40])});if(s.boss&&s.boss.la>0)dg.push([s.boss.lx,y-80,0,260,46]);
    for(k=-7;k<=7;k++){var x=Math.max(24,Math.min(s.W-24,cx+k*34)),c=Math.abs(x-but)*.35+Math.abs(k)*2;for(i=0;i<dg.length;i++){var q=dg[i],t=(y-q[1])/Math.max(40,q[3]);if(t<-.05||t>1.1)continue;var ex=Math.abs(q[0]+q[2]*t-x),pa=Math.abs(x-cx)/(420*B.s+120);if(ex<q[4])c+=(700+(q[4]-ex)*12)*(pa>t+.1?1.3:1)*B.s;/* une balle qu'on croiserait en route */var mx=cx+(x-cx)*Math.min(1,t/Math.max(.01,pa));if(Math.abs(q[0]+q[2]*t-mx)<q[4])c+=500*B.s}if(c<bm){bm=c;best=x}}
    return s.ri={x:best,f:1}}
  function vit(s){var d=dur(s);return (24+d*46)*(1+(s.n0-s.en.length)/Math.max(1,s.n0)*1.5)*s.fou*(s.W<700?.85:1)}
  function pas(s,dt,i,p){var r=s.r,v=s.v,y=sol(s),d=dur(s),k;if(s.bot)i=robot(s,dt);
    ['inv','at','fl','sort'].forEach(function(z){if(s[z]>0)s[z]-=dt});if(v.re>0)v.re-=dt;var ax=v.x;if(!(s.sort>0))K.mene(v,i,dt,s.bot?230+s.bot.s*260:480,24,s.W);v.vx=(v.x-ax)/Math.max(.001,dt);if(i.f||p.live&&Q.tactile()&&!s.bot)tire(s,p);
    /* les rangs */
    if(!s.boss&&!s.en.length){s.pts+=100;if(r.sf||s.wv<r.vag){p.bruit(s,'or');K.dit(s,s.W/2,s.H*.45,'Vague '+s.wv+' repoussée',CO.Y);vague(s);if(r.sf&&s.wv%3===1)abris(s)}else{s.fini=1;s.ok=1;return}}
    if(s.en.length){if(r.fou){s.ft=(s.ft||0)-dt;if(s.ft<=0){s.ft=1+Math.random()*1.6;s.fou=[.25,1,1.9,2.6][Math.floor(Math.random()*4)]}}
      var mi=1e9,ma=-1e9;s.dx+=s.dir*vit(s)*dt;s.en.forEach(function(e){if(!e.dv){mi=Math.min(mi,e.ox+s.dx);ma=Math.max(ma,e.ox+s.dx)}});if(ma>s.W-26&&s.dir>0||mi<26&&s.dir<0){s.dir=-s.dir;s.dy+=13+d*8}}
    s.en.slice().forEach(function(e){if(e.h>0)e.h-=dt*6;var tx=e.ox+s.dx,ty=e.oy+s.dy;
      if(e.dv){e.y+=e.vy*dt;e.x+=e.vx*dt;e.vx+=((v.x-e.x)*1.1-e.vx)*dt*1.4;if(e.y>s.H+30){e.y=-30;e.x=tx;e.dv=0}}
      else{e.x+=(tx-e.x)*Math.min(1,dt*(e.y<0?30:12));e.y+=(ty-e.y)*Math.min(1,dt*3.4);if(e.t===3&&s.t>2.5&&Math.random()<dt*(.05+d*.09)&&s.en.filter(function(z){return z.dv}).length<1+d*3){e.dv=1;e.vy=170+d*130;e.vx=0;p.bruit(s,'lache')}}
      if(Math.abs(e.x-v.x)<30&&Math.abs(e.y-y)<24){meurt(s,e,p);touche(s,p);return}
      if(!e.dv&&e.y>y-34){s.pose=1}});
    if(s.pose){s.pose=0;if(r.inf){s.en=[];touche(s,p);s.pts=Math.max(0,s.pts-100);vague(s)}else{s.fini=1;s.ok=0;s.raison='Ils ont atterri';p.bruit(s,'boum')}return}
    /* leurs tirs */
    s.nt-=dt;if(s.nt<=0&&s.en.length){s.nt=(1.5-d*.85)*(.6+Math.random()*.8);var l=s.en.filter(function(e){return !e.dv&&e.y>20}),e=l[Math.floor(Math.random()*l.length)],ti=l.filter(function(e){return e.t===1});if(ti.length&&Math.random()<.6)e=ti[Math.floor(Math.random()*ti.length)];
      if(e){var vb=195+d*105,vx=0;if(e.t===1){var a=Math.atan2(y-e.y,v.x-e.x);vx=Math.max(-.6,Math.min(.6,Math.cos(a)))*vb}s.eb.push({x:e.x,y:e.y+14,vx:vx,vy:vb,c:e.t===1?1:0})}}
    if(r.met){s.mt=(s.mt==null?2:s.mt)-dt*r.met;if(s.mt<=0){s.mt=(2.3-d)*(.6+Math.random()*.8);var R=15+Math.random()*16;s.ro.push({x:30+Math.random()*(s.W-60),y:-30,vx:(Math.random()-.5)*70,vy:110+d*90+Math.random()*50,r:R,v:R>23?2:1,a:Math.random()*6,va:(Math.random()-.5)*3,g:Math.floor(Math.random()*99)})}}
    s.ro=s.ro.filter(function(o){o.x+=o.vx*dt;o.y+=o.vy*dt;o.a+=o.va*dt;if(Math.hypot(o.x-v.x,o.y-y)<o.r+16){K.eclats(s,o.x,o.y,'#b9ab98',14,240);touche(s,p);return false}for(var k=0;k<s.ab.length;k++){var b=s.ab[k];if(b.v>0&&Math.hypot(b.x+5-o.x,b.y+5-o.y)<o.r)b.v=0}return o.y<s.H+40});
    /* la soucoupe des cadeaux */
    s.tb-=dt;if(s.tb<=0&&!s.ov&&!s.r.nuit){s.tb=16;var g=Math.random()<.5;s.ov={x:g?-30:s.W+30,vx:(g?1:-1)*120}}if(s.ov){s.ov.x+=s.ov.vx*dt;if(s.ov.x<-40||s.ov.x>s.W+40)s.ov=null}
    if(s.boss)pasBoss(s,dt,p,d);if(s.fini)return;
    /* tes tirs */
    s.ti=s.ti.filter(function(t){t.y-=760*dt;t.x+=t.vx*dt;if(t.y<-10)return false;var k,e;
      for(k=0;k<s.en.length;k++){e=s.en[k];if(Math.abs(e.x-t.x)<(e.t===5?13:21)&&Math.abs(e.y-t.y)<17){e.v--;e.h=1;if(e.v<=0)meurt(s,e,p);else if(p.live&&!s.muet)Q.son(900,500,.04,.07,'square');return false}}
      for(k=0;k<s.ro.length;k++){e=s.ro[k];if(Math.hypot(e.x-t.x,e.y-t.y)<e.r+4){K.eclats(s,t.x,t.y,'#b9ab98',6,180);if(--e.v<=0){s.ro.splice(k,1);s.pts+=15;s.nr=(s.nr||0)+1;p.bruit(s,'casse');if(s.rnd()<.12)cadeau(s,e.x,e.y)}return false}}
      if(s.ov&&Math.abs(s.ov.x-t.x)<28&&t.y<36){K.eclats(s,s.ov.x,24,CO.Y,20,300);s.pts+=100;p.bruit(s,'or');cadeau(s,s.ov.x,30);s.ov=null;return false}
      if(s.boss&&s.boss.y>20&&Math.hypot(s.boss.x-t.x,s.boss.y-t.y)<s.boss.r){K.eclats(s,t.x,t.y,CO.Y,4,180);blesse(s,p,1);return false}
      return !mur(s,t.x,t.y)});
    s.eb=s.eb.filter(function(t){t.y+=t.vy*dt;t.x+=t.vx*dt;if(t.y>s.H+10||t.x<-20||t.x>s.W+20)return false;if(Math.abs(t.x-v.x)<20&&t.y>y-16&&t.y<y+14){touche(s,p);return false}return !mur(s,t.x,t.y)});
    s.bo=s.bo.filter(function(b){b.t+=dt;b.y+=140*dt;if(Math.abs(b.x-v.x)<36&&Math.abs(b.y-y)<26){prend(s,b,p);return false}return b.y<s.H+20})}
  function mur(s,x,y){for(var k=0;k<s.ab.length;k++){var b=s.ab[k];if(b.v>0&&x>b.x-3&&x<b.x+13&&y>b.y-3&&y<b.y+13){b.v--;return true}}return false}
  function blesse(s,p,n){var B=s.boss;if(!B||B.pv<=0)return;B.pv-=n;B.h=1;s.pts+=5*n;if(p.live&&!s.muet)Q.son(240,140,.05,.08,'square');if(B.pv<=0){B.pv=0;s.nb++;s.pts+=500;K.eclats(s,B.x,B.y,CO.R,40,480);K.eclats(s,B.x,B.y,CO.Y,40,380);p.bruit(s,'boum');p.secoue(s,14);s.eb=[];if(s.r.serie){s.vies=Math.min(5,s.vies+1);s.wv++;s.r.boss={w:(B.w+1)%10,pv:Math.round(B.pm*1.14)};s.r.d=Math.min(1.2,s.r.d+.07);robotBoss(s)}else{s.fini=1;s.ok=1}}}
  /* quatre attaques : éventail, tirs visés, rayon annoncé, renforts */
  function pasBoss(s,dt,p,d){var B=s.boss,y=sol(s),i;if(!B)return;B.t+=dt;if(B.h>0)B.h-=dt*5;var m=s.W/2-80;B.y+=(100+Math.sin(B.t*1.4)*18-B.y)*Math.min(1,dt*2);if(!(B.la>0))B.x=B.x+(s.W/2+Math.sin(B.t*(.5+d*.35))*m-B.x)*Math.min(1,dt*2);
    if(B.la>0){B.la-=dt;if(B.la<.5&&!B.fe){B.fe=1;p.bruit(s,'boum');p.secoue(s,5)}if(B.la<.5&&Math.abs(s.v.x-B.lx)<34)touche(s,p);if(B.la<=0)B.fe=0}
    B.at-=dt;if(B.at>0||B.y<40)return;var q=[0,1,0,2,1,3][B.k++%(B.w>5?6:B.w>2?4:2)],vb=190+d*95;B.at=1.9-d*.75;p.bruit(s,'tir');
    if(q===0){var n=3+Math.round(d*3);for(i=0;i<n;i++){var a=1.5708+(i-(n-1)/2)*.27;s.eb.push({x:B.x,y:B.y+40,vx:Math.cos(a)*vb,vy:Math.sin(a)*vb})}}
    else if(q===1)[-30,30].forEach(function(z){var a=Math.atan2(y-B.y-40,s.v.x-B.x-z);s.eb.push({x:B.x+z,y:B.y+36,vx:Math.cos(a)*vb*1.12,vy:Math.sin(a)*vb*1.12,c:1})});
    else if(q===2){B.la=1.35;B.lx=B.x;B.at+=.7}
    else{s.dx=0;s.dy=0;s.dir=1;s.n0=6;if(s.en.length<4)for(i=0;i<4;i++)s.en.push({ox:s.W/2+(i-1.5)*90,oy:190,x:B.x,y:B.y,t:0,v:1,v0:1,h:0,l:0,ph:i})}}

  /* ---------- dessin : des petits monstres en pixels ---------- */
  var COL=['#47d18c','#ff5a47','#8fa3bf','#ff9a3d','#a884ff','#c9b0ff'],
    PX=[['..#......#..','...#....#...','..########..','.##.####.##.','############','#.########.#','#.#......#.#','...##..##...'],['....####....','..########..','.##########.','.#..####..#.','.##########.','...#.##.#...','..#......#..','.#........#.'],['.##########.','############','##.######.##','##.######.##','############','############','.##.####.##.','..##....##..'],['.....##.....','....####....','...######...','.##.####.##.','############','##.######.##','#...####...#','.....##.....'],['...######...','.##########.','###.####.###','############','.####..####.','..###..###..','.##......##.','#..........#'],['............','............','...######...','..#.####.#..','..########..','...#.##.#...','..#......#..','............']];
  function monstre(g,e,t){var d=PX[e.t],c=e.h>.3?'#fff':COL[e.t],u=3.1,x,y,b=Math.floor(t*2.6+e.ph)%2;g.save();g.translate(e.x,e.y+(b?1.5:0));if(e.dv)g.rotate(Math.max(-.5,Math.min(.5,-(e.vx||0)/500)));g.fillStyle=c;
    for(y=0;y<8;y++)for(x=0;x<12;){if(d[y][x]!=='#'){x++;continue}var x0=x;while(x<12&&d[y][x]==='#')x++;var o=y>5&&b?(x0<6?1:-1)*u*.6:0;g.fillRect((x0-6)*u+o,(y-4)*u,(x-x0)*u+.4,u+.4)}
    g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-4*u,-2.1*u,8*u,u*.5);if(e.v0>1){g.fillStyle='#141210';for(x=0;x<e.v0;x++){g.globalAlpha=x<e.v?1:.25;g.fillRect(-e.v0*4+x*8+1,u*.4,6,4)}g.globalAlpha=1}g.restore()}
  function vaisseau(g,s,c){var x=s.v.x,y=sol(s),t=Math.max(-1,Math.min(1,(s.v.vx||0)/500));if(s.fini&&!s.ok||s.sort>0||s.inv>0&&s.t>1&&Math.floor(s.t*12)%2)return;g.save();g.translate(x,y);g.rotate(t*.12);var f=8+Math.sin(s.t*40)*4;g.fillStyle='#ff9a3d';g.beginPath();g.moveTo(-6,12);g.lineTo(0,14+f);g.lineTo(6,12);g.fill();
    g.fillStyle=Q.nuance(c,.15);g.beginPath();g.moveTo(-24,13);g.lineTo(-20,-1);g.lineTo(-7,-6);g.lineTo(7,-6);g.lineTo(20,-1);g.lineTo(24,13);g.closePath();g.fill();box(g,-9,-20,18,33,7,'#f1ece2');box(g,-5,-13,10,10,4,'#2b3a4d');box(g,-24,-4,5,15,2,CO.R);box(g,19,-4,5,15,2,CO.R);g.restore();if(s.bou>0){g.strokeStyle='rgba(126,224,255,'+(.6+.3*Math.sin(s.t*6))+')';g.lineWidth=4;g.beginPath();g.arc(x,y-2,34,0,6.3);g.stroke()}}
  function dessBoss(g,B,t){var c=['#47d18c','#3fb8ff','#8fa3bf','#ff9a3d','#d9573f','#5fb4e8','#a884ff','#ff7ac0','#d8b24a','#ff5a47'][B.w],h=cl(B.h),x=B.x,y=B.y,i;if(B.la>0){var f=B.la<.5;g.fillStyle=f?'rgba(255,240,200,.95)':'rgba(255,90,71,'+(.15+.15*Math.sin(t*30))+')';g.fillRect(B.lx-(f?26:30),y+30,f?52:60,900);if(f){g.fillStyle='rgba(255,90,71,.5)';g.fillRect(B.lx-34,y+30,8,900);g.fillRect(B.lx+26,y+30,8,900)}}
    g.save();g.translate(x,y);box(g,-74,-8,30,36,7,Q.nuance(c,-.35));box(g,44,-8,30,36,7,Q.nuance(c,-.35));box(g,-68,24,10,16,3,'#141210');box(g,58,24,10,16,3,'#141210');box(g,-4,-58,8,18,2,'#5b6270');circ(g,0,-58,7,Math.sin(t*6)>0?CO.R:'#7a2a20');box(g,-50,-42,100,84,[26,18,12,8,5][B.w%5],h>.5?'#fff':c);box(g,-50,20,100,8,0,'rgba(20,18,16,.18)');box(g,-37,-28,74,32,7,'#141210');var e=Math.sin(t*1.3)*5,a=B.at<.35||B.la>0;[-17,17].forEach(function(q){box(g,q-8+e,a?-16:-23,16,a?9:22,3,a?CO.R:'#ffe08a')});for(i=-2;i<3;i++)box(g,i*11-4,12,7,14,1,'#141210');g.restore()}
  function peint(g,s,p){var y=sol(s),i,c=p.c;g.fillStyle=Q.nuance(c,-.5);g.fillRect(0,y+17,s.W,30);g.fillStyle=Q.nuance(c,-.25);g.fillRect(0,y+17,s.W,3);
    if(s.ov){g.save();g.translate(s.ov.x,24);circ(g,0,-4,9,'#bfe6ff');box(g,-24,-5,48,12,6,CO.Y);for(i=-1;i<2;i++)circ(g,i*13,1,2.5,CO.R);g.restore()}
    if(s.boss){var B=s.boss;if(B.pv>0)dessBoss(g,B,s.t);box(g,s.W/2-130,10,260,14,6,'rgba(0,0,0,.55)');box(g,s.W/2-127,13,Math.max(0,254*B.pv/B.pm),8,4,CO.R)}
    s.en.forEach(function(e){monstre(g,e,s.t)});
    s.ro.forEach(function(o){g.save();g.translate(o.x,o.y);g.rotate(o.a);g.fillStyle=o.v>1?'#8d8172':'#a4967f';g.beginPath();for(i=0;i<9;i++){var a=i/9*6.283,q=o.r*(.8+((o.g*(i+3))%7)/22);g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();circ(g,-o.r*.25,-o.r*.2,o.r*.2,'rgba(0,0,0,.2)');circ(g,o.r*.3,o.r*.25,o.r*.14,'rgba(0,0,0,.2)');g.restore()});
    if(s.r.nuit&&!s.fini){/* tout est sombre, sauf le faisceau du vaisseau */var x=s.v.x;g.save();g.beginPath();g.rect(0,0,s.W,y+17);g.moveTo(x-16,y);g.lineTo(x-125,0);g.lineTo(x+125,0);g.lineTo(x+16,y);g.closePath();g.fillStyle='rgba(8,8,20,.93)';g.fill('evenodd');g.restore();g.fillStyle='rgba(255,240,190,.09)';g.beginPath();g.moveTo(x-16,y);g.lineTo(x-125,0);g.lineTo(x+125,0);g.lineTo(x+16,y);g.fill();s.en.forEach(function(e){if(Math.abs(e.x-x)>16+109*(y-e.y)/y){box(g,e.x-9,e.y-4,5,5,1,COL[e.t]);box(g,e.x+4,e.y-4,5,5,1,COL[e.t])}})}
    s.ab.forEach(function(b){if(b.v>0){g.fillStyle=b.v>1?Q.nuance(c,.3):Q.nuance(c,-.1);g.fillRect(b.x,b.y,10.300,10.300)}});
    s.ti.forEach(function(t){box(g,t.x-2.500,t.y-9,5,17,2,CO.Y)});s.eb.forEach(function(t){if(t.c){circ(g,t.x,t.y,8,'rgba(255,90,71,.35)');circ(g,t.x,t.y,5,'#ff5a47')}else{box(g,t.x-3,t.y-9,6,17,3,'#fff');box(g,t.x-1,t.y-6,2,10,1,'#ff9a3d')}});
    s.bo.forEach(function(b){var z=Math.sin(b.t*6)*1.5,x=b.x,Y=b.y;circ(g,x,Y,18+z,'rgba(0,0,0,.35)');circ(g,x,Y,16+z,BC[b.k]);g.fillStyle='#fff';if(b.k==='double'){g.fillRect(x-7,Y-8,4,16);g.fillRect(x+3,Y-8,4,16)}else if(b.k==='large'){g.fillRect(x-2,Y-9,4,16);[-1,1].forEach(function(k){g.save();g.translate(x+k*4,Y+6);g.rotate(k*.6);g.fillRect(-2,-14,4,14);g.restore()})}else if(b.k==='rafale'){for(i=0;i<3;i++)g.fillRect(x-2,Y-10+i*7,4,5)}else if(b.k==='bou'){g.beginPath();g.moveTo(x,Y-9);g.lineTo(x+8,Y-5);g.quadraticCurveTo(x+7,Y+6,x,Y+10);g.quadraticCurveTo(x-7,Y+6,x-8,Y-5);g.fill()}else if(b.k==='bombe'){circ(g,x-1,Y+2,7,'#fff');g.fillRect(x+3,Y-9,3,6)}else Q.coeur(g,x,Y,8,'#fff')});
    vaisseau(g,s,c);if(s.at>0){box(g,s.v.x-24,y+21,48*cl(s.at/9),4,2,BC[s.arme])}if(s.fl>0){g.fillStyle='rgba(255,255,255,'+cl(s.fl)*.7+')';g.fillRect(0,0,s.W,s.H)}}
  var G={mondes:WO,pas:pas,peint:peint,score:function(s){return Q.fr(s.pts)},fin:function(s){return Q.fr(s.pts)+' points'},etat:function(s){return s.r.serie?s.nb+' robot'+(s.nb>1?'s':''):s.r.sf||s.r.tmax?Q.fr(s.pts):s.boss?Math.ceil(s.boss.pv/s.boss.pm*100)+' %':s.r.vag>1?'Vague '+s.wv+' / '+s.r.vag:s.en.length+' ennemi'+(s.en.length>1?'s':'')}};

  /* ---------- parties ---------- */
  var A,film={},CM=K.commandes(),MI={roc:['Pluie de rochers',{ty:[0],met:4,seul:1},'#b5562b'],plon:['Les plongeurs',{ty:[3]},'#2c8f56'],nuit:['Dans le noir',{ty:[0,1],nuit:1},'#4a42a0'],boss:['Robots en série',{ty:[0],abr:0,serie:1},'#a5301c']};
  function tyD(d){return [[0,0,0,1],[0,1,2,3],[0,1,2,3,4],[1,2,3,4]][d]}
  function reglesD(d,x){return Object.assign({d:DIF[d].d,ty:tyD(d)},x)}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')}
  function rec(k,d){var b=PP.store('ag-mjinvasion-'+cle(k,d));return b?Q.fr(b)+(k==='boss'?' robot'+(b>1?'s':''):' points'):''}
  function mk(o,l,live){return K.mk(o,l.map(function(x){return neuf(l.length,live,x.r,{n:x.n,bot:x.bot})}),G)}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],B=live?null:{s:.95};
    if(q==='niveau')return mk({regle:x.boss?REG.boss:REG[cleR(x.r)]},[{r:Object.assign({},x.r),bot:B}],live);
    if(q==='menu'){film.i=(film.i||0)+1;var w=(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length,R=Object.assign({d:.4,sf:1,inf:1},WO[w].r||FIN[5]);delete R.nuit;return mk({c:WO[w].c},[{r:R,bot:B}],live)}
    if(q==='mini'){var m=MI[x],r=reglesD(d,m[1]);r.sf=1;if(!live)r.inf=1;if(x==='boss')r.boss={w:0,pv:20+d*8};if(x==='roc')r.met=3+d*1.4;return mk({c:m[2],titre:m[0],regle:x==='boss'?'Bats les robots un par un, tu gagnes une vie à chaque fois':x==='roc'?'Des rochers partout : casse-les ou évite-les':REG[x==='nuit'?'nuit':3],rec:rec(x,d)},[{r:r,bot:B}],live)}
    var c=WO[[0,1,3,5,7][Math.floor(Math.random()*5)]].c,g=1+Math.floor(Math.random()*1e6);
    if(x==='solo')return mk({c:c,titre:'Classique',regle:'Des vagues à l\'infini, tu as 3 vies',rec:rec('solo',d)},[{r:reglesD(d,{sf:1})}],live);
    if(x==='minute')return mk({c:c,titre:'Une minute',regle:'Marque un maximum de points en une minute'},[{r:reglesD(d,{sf:1,inf:1,tmax:60})}],live);
    var du=reglesD(d,{sf:1,inf:1,tmax:75,g:g});
    if(x==='bot')return mk({c:D.c,titre:Q.BOT[d],regle:'75 secondes, le meilleur score gagne'},[{r:du,n:'Toi'},{r:Object.assign({},du),n:Q.BOT[d],bot:{s:[.25,.5,.75,1][d]}}],live);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'75 secondes, le meilleur score gagne'},[{r:du,n:'Joueur 1'},{r:Object.assign({},du),n:'Joueur 2'}],live)}
  function bilan(C,p,q,k){var s=p.ch[0],d=A.diff(),v;if(s.nb)Q.gagne(Math.min(20,k==='boss'?s.nb*3:Math.floor(s.nb/8)),'envahisseurs repoussés');
    if(p.duo)return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[Q.fr(p.ch[0].pts),'joueur 1'],[Q.fr(p.ch[1].pts),'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,'bot',DIF[d],d,p.ok,'Invasion');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[Q.fr(s.pts)+' – '+Q.fr(p.ch[1].pts),'points'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    var n=k==='boss'?s.nb:s.pts,nb=n>0&&C.best(cle(k,d),n);return {t:k==='boss'?n+' robot'+(n>1?'s':'')+' !':Q.fr(n)+' points !',h:Q.stats(k==='boss'?[[Q.fr(s.pts),'points']]:[[s.nb,'envahisseurs'],[s.wv,s.wv>1?'vagues':'vague']])+Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:k==='boss'?s.nb>=3:s.wv>=5}}
  function mo(t,c,x,y,z){/* un monstre en svg */var h='';PX[t].forEach(function(l,j){for(var i=0;i<12;i++)if(l[i]==='#')h+='M'+(x+i*z).toFixed(1)+' '+(y+j*z).toFixed(1)+'h'+z+'v'+z+'h-'+z+'z'});return '<path class="'+c+'" d="'+h+'"/>'}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'mjinvasion',nom:'Invasion',px:'iv',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[560,980],avance:90,avanceN:90,
    cartes:[{k:'solo',n:'Classique',d:'Des vagues à l\'infini, 3 vies',ico:K.ic('ic-bn',mo(0,'',4,4,2))},{k:'minute',n:'Une minute',d:'Un maximum de points',ico:K.ICO.minute},{k:'bot',n:'Contre le robot',d:'75 secondes, le meilleur score',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun ses vagues',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,h=rec('solo',d),m=rec('minute',d);return {solo:h?'Record : '+h:'',minute:m?'Record : '+m:'',bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'boss',n:'Robots en série',d:'L\'un après l\'autre, de plus en plus solides'},{k:'plon',n:'Les plongeurs',d:'Ils quittent tous les rangs pour foncer sur toi'},{k:'roc',n:'Pluie de rochers',d:'Il en tombe partout, casse ou évite'},{k:'nuit',n:'Dans le noir',d:'Ton projecteur éclaire devant toi'}],
    rec:function(C,k){var r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>Ton vaisseau suit la souris ou le doigt. Garde le clic ou Espace appuyé pour tirer. Au doigt, il tire tout seul. Détruis tous les envahisseurs avant qu\'ils se posent.</p><p>Les abris arrêtent les tirs, mais ils s\'usent. Touche la soucoupe jaune qui passe en haut : elle lâche un cadeau, comme le double tir, le triple tir, la rafale, le bouclier ou la bombe.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Invasion. On joue de 2 à 8, chacun son vaisseau, en même temps.</p>',
    fait:fait,bilan:bilan,entree:CM.entree,vide:CM.vide,pointe:function(p,t,x,y,e,C){CM.pointe(p,t,x,y,e,C)},
    etoiles:function(p){var n=p.ch[0].perdu;return n?n>1?1:2:3},
    stats:function(p){var s=p.ch[0];return [[Q.fr(s.pts),'points'],[s.perdu,s.perdu>1?'vies perdues':'vie perdue']]},
    rate:function(p){var s=p.ch[0];return p.L.boss?'Il lui restait '+Math.ceil(s.boss.pv/s.boss.pm*100)+' % de sa vie':s.raison==='Ils ont atterri'?'Ils ont atterri : vise d\'abord les plus bas':'Il restait '+s.en.length+' envahisseurs'},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Q</kbd><kbd>D</kbd> et <kbd>Espace</kbd> · joueur 2 : <kbd>←</kbd><kbd>→</kbd> et <kbd>Entrée</kbd> · au doigt, chacun son côté':'La souris, le doigt ou <kbd>←</kbd><kbd>→</kbd> : bouger · clic ou <kbd>Espace</kbd> gardé appuyé : tirer'},
    salon:{titre:'Invasion entre potes',modes:{points:['Aux points','90 secondes, le meilleur score gagne',SV+mo(0,'a',20,3,2)+'</svg>'],survie:['Survie','3 vies chacun, le meilleur score gagne',SV+mo(3,'c',4,3,2)+mo(1,'a',36,3,2)+'</svg>'],
        roc:['Pluie de rochers','90 secondes sous les rochers',SV+'<circle class="a" cx="14" cy="10" r="8"/><circle class="b d" cx="36" cy="22" r="10"/><circle class="c" cx="55" cy="9" r="6"/></svg>'],boss:['Course aux robots','Trois minutes pour battre le plus de robots',SV+'<path class="c" d="M18 4h28v26H18z"/><path class="b d" d="M23 10h6v7h-6zM35 10h6v7h-6z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'d',l:'Difficulté',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'points',N:1,d:1}},
    sm:Object.assign({max:8,fait:function(m){var M=m.R.m,d=m.R.d,r=reglesD(d,{g:m.g,sf:1,inf:1,tmax:90});if(M==='survie'){delete r.inf;r.tmax=300;r.vies=3}if(M==='roc'){r.met=3.5;r.ty=[0]}if(M==='boss'){r.abr=0;r.serie=1;r.tmax=180;r.boss={w:0,pv:20+d*8}}return mk({regle:M==='survie'?'Tiens le plus longtemps possible avec 3 vies':'Le meilleur score gagne la manche'},[{r:r}],true)}},K.sm)});
})();
