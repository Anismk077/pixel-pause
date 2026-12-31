/* Pixel Pause — Pong néon (refait le 31/12/2026). Déroulé, terrain, menu et salon : terrain.js et grilles.js.
   Le terrain fait 960 × 484. Une partie p = {ra : raquettes (eq 0 à gauche, 1 à droite), ba : balles, sc : points}. r = les règles :
     n points pour gagner, bal nombre de balles, plots, mob (plots qui bougent), vite (elle accélère plus), pet hauteur des raquettes, bri (des briques protègent chaque côté), fant (balle cachée au milieu),
     eff (balle à effet), bonus. mot : 'match', 'mur' (renvoie la balle contre un mur) ou 'cib' (touche les cibles).
   En salon le chef fait tourner la partie ; chez les autres, leur raquette suit leur souris tout de suite. */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,K=PP_CHAMP,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,lab=U.lab,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,W=960,H=484,RB=10,EP=16,EQ=['#ff5a47','#3fb8ff'],HR=104;
  var DIF=T.dif([{t:'Le robot est lent et rate souvent',v:230,s:.1,b:400},{t:'Le robot suit bien la balle',v:340,s:.45,b:470},{t:'Le robot est rapide et joue dans les coins',v:470,s:.75,b:540},{t:'Le robot ne rate presque rien, il faut le piéger',v:620,s:1,b:610}]);
  var WO=[{n:'La ville',c:'#2b6fb8',s:'ville',t:'Fais passer la balle derrière la raquette d\'en face',r:{}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : des plots au milieu font dévier la balle',r:{plots:2}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : deux balles en même temps',r:{bal:2}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : les raquettes sont plus petites',r:{pet:70}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Nouveau : des briques protègent chaque côté',r:{bri:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : la balle accélère beaucoup plus vite',r:{vite:1}},
    {n:'La nuit',c:'#4a42a0',s:'nuit',t:'Nouveau : la balle disparaît au milieu',r:{fant:1}},
    {n:'La fête',c:'#7a3fb0',s:'fete',t:'Nouveau : des bonus à toucher avec la balle',r:{bonus:1}},
    {n:'L\'usine',c:'#5b6270',s:'usine',t:'Nouveau : les plots bougent et la balle prend de l\'effet',r:{plots:3,mob:1,eff:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Toutes les tables, contre les plus forts',r:null}],NB=WO.length*PM;
  var FIN=[{plots:3,mob:1},{bal:2,bri:1},{fant:1,eff:1},{pet:74,vite:1},{bonus:1,plots:2},{bri:1,vite:1}];
  function cleR(r){return ['fant','bal','bonus','bri','mob','plots','pet','vite','eff'].filter(function(k){return k==='bal'?r.bal>1:r[k]})[0]||'x'}
  var REG={x:'Renvoie la balle, et fais-la passer derrière le robot',plots:'Les plots font dévier la balle, sers-t\'en',bal:'Deux balles en même temps, garde un œil sur les deux',pet:'Les raquettes sont petites, place-toi tôt',bri:'Casse les briques d\'en face pour ouvrir le passage',vite:'La balle accélère à chaque renvoi',fant:'La balle disparaît au milieu, devine où elle ressort',bonus:'Touche les bonus avec la balle, ils sont pour toi',mob:'Les plots bougent, attention aux rebonds',eff:'Bouge ta raquette en frappant pour donner de l\'effet'},
    NOM={x:'Un match',plots:'Les plots',bal:'Deux balles',pet:'Petites raquettes',bri:'Les briques',vite:'Balle rapide',fant:'Balle fantôme',bonus:'Les bonus',mob:'Les plots qui bougent',eff:'La balle à effet'};

  /* ---------- niveaux : par monde, 6 matchs, 2 murs, 2 fois les cibles, et les duels 6 et 12 ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=M.r?Object.assign({},M.r):Object.assign({},FIN[i%6]);
    if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);L.r=r;L.bot={v:215+d*330,s:.05+d*.8};r.v=390+d*170;
    if(i===2||i===9){L.t='mur';L.nb=12+Math.round(d*18)+(i>5?3:0);L.r={v:r.v,vite:r.vite,fant:r.fant,eff:r.eff,pet:r.pet,bal:1};L.n='Le mur';L.but='Renvoie la balle '+L.nb+' fois';L.e=['Tiens jusqu\'au bout','Perds une vie au plus','Ne perds aucune vie'];return L}
    if(i===4||i===8){L.t='cib';L.nb=8+Math.round(d*6)+(i>5?2:0);L.lim=90;L.t3=Math.round(L.nb*(4.2-d*.4));L.t2=Math.round(L.t3*1.5);L.r={v:r.v,plots:r.plots,mob:r.mob,eff:r.eff,pet:r.pet};L.n='Les cibles';L.but='Touche '+L.nb+' cibles en '+Q.duree(L.lim);L.e=['Touche toutes les cibles','Finis en '+Q.duree(L.t2)+' au plus','Finis en '+Q.duree(L.t3)+' au plus'];return L}
    L.t='match';if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];r.n=i===11?7:6;L.bot.v+=45;L.bot.s=Math.min(1,L.bot.s+.1);L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob}else{r.n=4;L.n=NOM[cleR(r)]}
    L.but='Le premier à '+r.n+' points';L.k3=r.n>4||r.bal>1?1:0;L.k2=L.k3+1;L.e=['Gagne le match','Laisse '+L.k2+' point'+(L.k2>1?'s':'')+' au plus',L.k3?'Laisse un point au plus':'Ne laisse aucun point'];return L}

  /* ---------- une partie ---------- */
  function raq(eq,y,o){return Object.assign({eq:eq,x:eq?W-40:40,y:y,h:HR,vy:0,lu:0},o)}
  function mk(o){var p=T.partie(Object.assign({mot:'match',r:{},sc:[0,0],ba:[],ra:[],plots:[],bo:[],bl:[],cib:[],vies:3,perdu:0,nb:0,wt:.4,sv:0},o)),r=p.r,i,k;
    if(!p.ra.length){p.ra=[raq(0,H/2)];if(p.mot==='match')p.ra.push(raq(1,H/2,{bot:p.bot}))}
    p.ra.forEach(function(a){a.h0=a.h=r.pet||HR});
    if(r.plots)[[.5,.28],[.5,.72],[.5,.5]].slice(0,r.plots).forEach(function(q,k){p.plots.push({x:W*q[0]+(r.mob?(k-1)*110:0),y:H*q[1],r:24,k:k})});
    if(r.bri)for(k=0;k<2;k++)for(i=0;i<6;i++)p.bl.push({eq:k,x:k?W-14:0,y:i*H/6,h:H/6,v:1});
    if(p.mot==='cib')cible(p);sert(p);p.sim=function(dt){sim(p,dt)};p.peint=function(g,LW,LH,nu){peint(p,g,LW,LH,nu)};p.annonceFin=function(){return annFin(p)};return p}
  function sert(p){var n=p.r.bal||1;p.ba=[];for(var i=0;i<n;i++)p.ba.push(neuve(p,p.mot==='match'?(i?1-p.sv:p.sv):0,i));p.wt=p.live?.75:.3}
  /* la balle part vers le côté s */
  function neuve(p,s,i){var a=(Math.random()-.5)*.9,v=(p.r.v||470)*.82;if(Math.abs(a)<.12)a=.2;return {x:p.mot==='match'?W/2:W*.55,y:H/2+(i?90:p.plots.length?-10:0),vx:(s?1:-1)*Math.cos(a)*v,vy:Math.sin(a)*v,v:v,e:0,n:0,tr:[]}}
  function cible(p){while(p.cib.length<3){var y=50+Math.random()*(H-100);if(p.cib.every(function(c){return Math.abs(c.y-y)>80}))p.cib.push({x:W-46,y:y,r:34,t:0,m:p.nb>4?Math.random()*2:0});else if(Math.random()<.05)break}}
  /* où la balle passera à la hauteur x, avec ses rebonds */
  function passe(q,x,reb){var t=(x-q.x)/q.vx,y=q.y+q.vy*t,a=RB,b=H-RB;if(reb){var L=b-a;y=((y-a)%(2*L)+2*L)%(2*L);y=a+(y>L?2*L-y:y)}return y}
  function robot(p,a,dt){var B=a.bot,d=a.eq?1:-1,b=null,m=1e9;p.ba.forEach(function(q){var t=q.vx*d>0?(a.x-q.x)/q.vx:3+Math.abs(a.x-q.x)/500;if(t<m){m=t;b=q}});var y=H/2,v=B.v;
    if(b&&b.vx*d>0){if(a.bk!==b.n+'/'+(b.vx>0)){a.bk=b.n+'/'+(b.vx>0);/* plus la balle va vite, plus il risque de la rater */var g=Math.random()<.5?-1:1;a.er=Math.random()<(.3-.25*B.s)*Math.pow(b.v/(p.r.v||470),1.6)?g*(a.h*.5+RB+8+Math.random()*40):g*Math.random()*a.h*.2;a.vi=(Math.random()<.5?-1:1)*(.15+Math.random()*.55)*B.s}
        var loin=Math.abs(a.x-b.x);y=loin<W*(.42+B.s*.45)?passe(b,a.x-d*EP,B.s>.3)+a.er+(Math.abs(a.er)<a.h*.3?a.vi*a.h*.45:0):H/2+(b.y-H/2)*.5;
        if(p.r.fant&&Math.abs(b.x-W/2)<130)y+=a.er*.5}
    else v*=.55;
    if(a.duo!=null){var z=a.duo?H*.75:H*.25;if(Math.abs(y-z)>H*.36)y=z}
    var e=y-a.y,q=v*dt;a.y+=Math.abs(e)<6?0:Math.max(-q,Math.min(q,e))}
  function mene(a,i,dt){if(!i)return;if(i.dy)a.y+=i.dy*620*dt;else if(i.y!=null){var d=i.y-a.y,q=2300*dt;a.y+=Math.max(-q,Math.min(q,d*Math.min(1,dt*26)))}}
  function borne(a){a.y=Math.max(a.h/2+4,Math.min(H-a.h/2-4,a.y))}
  function sim(p,dt){var r=p.r,i,n,h;p.ra.forEach(function(a,k){var y=a.y;if(a.bot)robot(p,a,dt);else mene(a,p.inp[k],dt);if(a.bon>0&&(a.bon-=dt)<=0)a.h=a.h0;if(a.gl>0)a.gl-=dt;borne(a);if(a.gl>0)a.y=y+(a.y-y)*.35;a.vy=a.vy*.6+(a.y-y)/Math.max(dt,.001)*.4;if(a.lu>0)a.lu-=dt*4});
    if(r.mob)p.plots.forEach(function(q,k){q.y=H/2+Math.sin(p.h*(.7+k*.2)+k*2.1)*150});
    if(p.lim&&p.t>=p.lim){T.fini(p,!!p.mini,'temps');return}
    if(p.wt>0){p.wt-=dt;return}if(r.bonus)bonus(p,dt);p.cib.forEach(function(c){c.t+=dt;if(c.m){c.y0=c.y0==null?c.y:c.y0;c.y=Math.max(40,Math.min(H-40,c.y0+Math.sin(c.t*c.m)*40))}});
    for(i=p.ba.length-1;i>=0;i--){var q=p.ba[i];if(q.e){q.vy+=q.e*dt;q.e*=1-1.1*dt;var l=Math.hypot(q.vx,q.vy);q.vx*=q.v/l;q.vy*=q.v/l}if(Math.abs(q.vx)<q.v*.42){q.vx=(q.vx<0?-1:1)*q.v*.45;q.vy=(q.vy<0?-1:1)*q.v*.89}
      n=Math.max(1,Math.ceil(q.v*dt/7));h=dt/n;for(var s=0;s<n;s++){q.x+=q.vx*h;q.y+=q.vy*h;
        if(q.y<RB){q.y=RB;q.vy=Math.abs(q.vy);q.e*=-.3;T.bruit(p,'bande')}if(q.y>H-RB){q.y=H-RB;q.vy=-Math.abs(q.vy);q.e*=-.3;T.bruit(p,'bande')}
        for(var k=0;k<p.ra.length;k++)frappe(p,q,p.ra[k]);
        p.plots.forEach(function(o){var dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy)||1,m=o.r+RB;if(d<m){dx/=d;dy/=d;var v=q.vx*dx+q.vy*dy;q.x=o.x+dx*m;q.y=o.y+dy*m;if(v<0){q.vx-=2*v*dx;q.vy-=2*v*dy}o.h=1;T.bruit(p,'choc');T.eclats(p,q.x,q.y,CO.Y,5,160)}});
        p.bl.forEach(function(b){if(b.v<=0||q.y<b.y-4||q.y>b.y+b.h+4)return;if(b.eq?q.x>W-14-RB&&q.vx>0:q.x<14+RB&&q.vx<0){b.v=0;q.vx=-q.vx;T.bruit(p,'casse');T.eclats(p,b.eq?W-10:10,q.y,EQ[b.eq],16,260)}});
        if(p.mot!=='match'&&q.x>W-RB-(p.mot==='mur'?14:4)&&q.vx>0){q.x=W-RB-(p.mot==='mur'?14:4);q.vx=-q.vx;T.bruit(p,'bande');if(p.mot==='mur')p.mh=1}
        if(p.mot==='cib'){for(k=0;k<p.cib.length;k++){var c=p.cib[k];if(Math.hypot(q.x-c.x,q.y-c.y)<c.r+RB){p.cib.splice(k,1);p.nb++;T.bruit(p,'or');T.eclats(p,c.x,c.y,CO.Y,22,320);q.vx=-Math.abs(q.vx);if(p.but&&p.nb>=p.but){T.fini(p,true);return}cible(p);break}}}
        if(q.x<-30||q.x>W+30)break}
      q.tr.push([q.x,q.y]);if(q.tr.length>10)q.tr.shift();if(q.x<-30||q.x>W+30){sortie(p,q,i);if(p.ph!=='jeu'||p.wt>0)return}}
    if(p.mh>0)p.mh-=dt*4;p.plots.forEach(function(o){if(o.h>0)o.h-=dt*4})}
  function frappe(p,q,a){var d=a.eq?-1:1;if(q.vx*d>0||Math.abs(q.x-a.x)>EP/2+RB||Math.abs(q.y-a.y)>a.h/2+RB*.8)return;var o=Math.max(-1,Math.min(1,(q.y-a.y)/(a.h/2))),g=o*.98;
    q.n++;q.v=Math.min(p.r.vite?1150:930,q.v*(p.r.vite?1.09:1.035)+4);if(q.n===1)q.v=Math.max(q.v,(p.r.v||470)*.95);q.vx=d*Math.cos(g)*q.v;q.vy=Math.sin(g)*q.v;q.x=a.x+d*(EP/2+RB);q.e=p.r.eff?Math.max(-900,Math.min(900,-a.vy*1.6)):0;q.par=a.eq;a.lu=1;T.bruit(p,'choc');T.eclats(p,q.x,q.y,EQ[a.eq],7,220);
    if(q.sup){q.v=Math.min(1200,q.v*1.35);q.vx*=1.35;q.vy*=1.35;q.sup=0}if(p.sup&&p.sup[a.eq]){p.sup[a.eq]=0;q.v*=1.4;q.vx*=1.4;q.vy*=1.4;T.dit(p,'Super frappe !',CO.Y)}
    if(p.mot==='mur'){p.nb++;if(p.but&&p.nb>=p.but)T.fini(p,true)}}
  function sortie(p,q,i){var s=q.x<0?1:0;T.eclats(p,s?10:W-10,q.y,EQ[1-s],30,420);T.secoue(p,8);
    if(p.mot!=='match'){p.perdu++;if(p.mot==='mur')p.vies--;T.bruit(p,'rate');if(p.vies<=0){T.fini(p,false,'vies');return}if(p.ba.length>1&&p.mot==='mur'){p.ba.splice(i,1);p.ba.push(neuve(p,0,0));return}sert(p);return}
    p.sc[s]++;T.bruit(p,p.duo||s===(p.moiEq||0)?'but':'rate');T.dit(p,p.duo||p.salon?(s?'Point bleu':'Point rouge'):s?'Point pour le robot':'Point pour toi',EQ[s]);if(p.sc[s]>=p.r.n){T.fini(p,p.duo||p.salon?true:s===0,'points');return}
    p.sv=1-s;if(p.ba.length>1)p.ba[i]=neuve(p,p.sv,0);else sert(p)}
  var BO=['Grande raquette','Raquette gelée','Super frappe'];
  function bonus(p,dt){p.tb=(p.tb==null?2.5:p.tb)-dt;if(p.tb<=0&&p.bo.length<2){p.tb=5;p.bo.push({x:W/2+(Math.random()-.5)*360,y:70+Math.random()*(H-140),k:Math.floor(Math.random()*3),t:9})}
    p.bo=p.bo.filter(function(b){b.t-=dt;if(b.t<0)return false;var q=p.ba.filter(function(q){return q.par!=null&&Math.hypot(q.x-b.x,q.y-b.y)<42})[0];if(!q)return true;var e=q.par;T.bruit(p,'bonus');T.eclats(p,b.x,b.y,CO.Y,14,220);T.dit(p,BO[b.k],EQ[e]);
      p.ra.forEach(function(a){if(b.k===0&&a.eq===e){a.h=a.h0*1.55;a.bon=9}if(b.k===1&&a.eq!==e)a.gl=4});if(b.k===2){p.sup=p.sup||[0,0];p.sup[e]=1}return false})}

  /* ---------- dessin ---------- */
  function lueur(g,x,y,r,c){var s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,c);s.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2)}
  function rgba(c,a){var n=parseInt(c.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'}
  function peint(p,g,LW,LH,nu){var c=p.c,i;g.fillStyle=Q.nuance(c,-.82);g.fillRect(0,0,LW,LH);
    T.vue(g,LW,LH,nu,function(g,v){g.save();if(!v||nu){g.beginPath();g.rect(0,0,W,H);g.clip()}g.fillStyle=Q.nuance(c,-.76);g.fillRect(0,0,W,H);
      g.strokeStyle=rgba(c,.28);g.lineWidth=1.5;g.beginPath();for(i=1;i<16;i++){g.moveTo(i*60,0);g.lineTo(i*60,H)}for(i=1;i<8;i++){g.moveTo(0,i*60.5);g.lineTo(W,i*60.5)}g.stroke();
      lueur(g,0,H/2,330,'rgba(255,90,71,.2)');if(p.mot==='match')lueur(g,W,H/2,330,'rgba(63,184,255,.2)');
      if(p.mot==='match'){for(i=0;i<12;i++)box(g,W/2-3,i*41+8,6,24,3,'rgba(255,255,255,.22)');[0,1].forEach(function(e){T.droit(g,v,W/2+(e?120:-120),H/2,function(g){g.globalAlpha=.16;big(g,p.sc[e],0,0,150,EQ[e]);g.globalAlpha=1})})}
      if(p.r.fant){g.fillStyle='rgba(20,18,30,.75)';g.fillRect(W/2-125,0,250,H);for(i=0;i<9;i++)box(g,W/2-125+(i%3)*95,((i*83+p.h*14)%H),50,5,2,'rgba(255,255,255,.07)')}
      if(p.mot==='mur'){g.fillStyle=Q.nuance(c,.1);g.fillRect(W-14,0,14,H);for(i=0;i<12;i++){g.fillStyle='rgba(20,18,16,.35)';g.fillRect(W-14,i*41,14,3)}if(p.mh>0){g.fillStyle='rgba(255,255,255,'+cl(p.mh)*.7+')';g.fillRect(W-14,0,14,H)}}
      p.bl.forEach(function(b){if(b.v>0){box(g,b.x+2,b.y+3,10,b.h-6,3,EQ[b.eq]);box(g,b.x+4,b.y+6,2,b.h-12,1,'rgba(255,255,255,.5)')}});
      p.cib.forEach(function(z){var r=z.r*Math.min(1,z.t*4);circ(g,z.x,z.y,r,CO.R);circ(g,z.x,z.y,r*.68,'#fff');circ(g,z.x,z.y,r*.36,CO.R)});
      p.plots.forEach(function(o){var h=cl(o.h||0);circ(g,o.x,o.y,o.r+h*5,Q.nuance(c,.2));circ(g,o.x,o.y,o.r-6,h>.2?'#fff':CO.Y);circ(g,o.x,o.y,7,Q.nuance(c,-.5))});
      p.bo.forEach(function(b){var z=1+Math.sin(p.h*5+b.x)*.06;g.globalAlpha=b.t<2?.4+.6*Math.abs(Math.sin(p.h*8)):1;circ(g,b.x,b.y,27*z,'#141210');circ(g,b.x,b.y,23*z,[CO.G,'#5fb4e8',CO.R][b.k]);T.droit(g,v,b.x,b.y,function(g){g.fillStyle='#fff';if(b.k===0){box(g,-3,-14,7,28,3,'#fff')}else if(b.k===1){for(i=0;i<3;i++){g.save();g.rotate(i*1.047);g.fillRect(-1.5,-13,3,26);g.restore()}}else{g.beginPath();g.moveTo(4,-14);g.lineTo(-9,3);g.lineTo(-1,3);g.lineTo(-4,14);g.lineTo(9,-3);g.lineTo(1,-3);g.fill()}});g.globalAlpha=1});
      p.ba.forEach(function(q){var a=p.r.fant?cl((Math.abs(q.x-W/2)-105)/45):1;if(a<=0)return;var k=q.par==null?'#ffffff':EQ[q.par];q.tr.forEach(function(t,i){g.globalAlpha=a*(.03+i*.045);circ(g,t[0],t[1],RB*(.35+i*.065),k)});g.globalAlpha=a;lueur(g,q.x,q.y,34,rgba(k,.45));circ(g,q.x,q.y,RB,'#fff');g.globalAlpha=1});
      p.ra.forEach(function(a){var k=EQ[a.eq],h=cl(a.lu),x=a.x+(a.eq?1:-1)*h*5;if(a.no)k=Q.nuance(k,.3);lueur(g,x,a.y,a.h*.8,rgba(EQ[a.eq],.22+h*.25));box(g,x-EP/2,a.y-a.h/2,EP,a.h,8,a.gl>0?'#bfe6ff':h>.4?'#fff':k);box(g,x-3,a.y-a.h/2+8,4,a.h-16,2,'rgba(255,255,255,.55)');if(p.sup&&p.sup[a.eq]&&Math.sin(p.h*14)>0)box(g,x-EP/2-3,a.y-a.h/2-3,EP+6,a.h+6,10,'rgba(255,210,63,.45)');
        if(p.salon&&!nu&&a.n)T.droit(g,v,v?a.x+(a.eq?-34:34):Math.max(60,Math.min(W-60,a.x+(a.eq?-20:20))),v?a.y:a.y-a.h/2-16,function(g){g.font='700 15px "Inter Tight", system-ui, sans-serif';var w=g.measureText(a.n).width+14;box(g,-w/2,-11,w,22,6,'rgba(20,18,16,.8)');lab(g,a.n,0,1,15,'#fff')})});
      T.peintFx(p,g);g.restore()});
    if(nu)return;var ce=null,d='';
    if(p.mot==='match')d=p.L?{e:p.sc[1]<=p.L.k3?3:p.sc[1]<=p.L.k2?2:1}:p.duo?'':'Premier à '+p.r.n;else{ce=[p.nb+(p.but?' / '+p.but:''),'#3a342c',CO.Y];d=p.mot==='mur'?{v:p.vies,sur:3,t:p.rec?'Record : '+p.rec:''}:Q.duree(Math.ceil(Math.max(0,p.lim-(p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0))))}
    T.haut(p,g,LW,ce,d);if(p.mot==='match'){var x=LW/2;box(g,x-62,8,60,40,9,'#c42a12');box(g,x+2,8,60,40,9,'#1f6fae');big(g,p.sc[0],x-32,29,30,'#fff');big(g,p.sc[1],x+32,29,30,'#fff')}}
  function annFin(p){if(p.mot!=='match')return [p.why==='temps'&&p.mini?'Temps écoulé !':p.ok?'Réussi !':'Perdu',p.mot==='mur'?p.nb+' renvois':p.nb+' cible'+(p.nb>1?'s':'')];var g=p.sc[0]>p.sc[1]?0:1;return [p.duo?(g?'Bleu':'Rouge')+' gagne !':p.ok?'Tu gagnes !':(p.nom||'Le robot')+' gagne !',p.sc[0]+' – '+p.sc[1]]}

  /* ---------- parties ---------- */
  var A,film={},MI={bal:['Deux balles',{bal:2},'#1c7f96'],fant:['Balle fantôme',{fant:1},'#4a42a0']};
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],B={v:D.v,s:D.s};function moi(p){if(!live)p.ra[0].bot={v:620,s:1};return p}
    if(q==='niveau'){if(x.t==='mur')return moi(mk({mot:'mur',r:x.r,but:x.nb,regle:'Renvoie la balle '+x.nb+' fois, tu as 3 vies'}));if(x.t==='cib')return moi(mk({mot:'cib',r:x.r,but:x.nb,lim:x.lim,regle:'Le bord de la raquette envoie la balle de côté'}));return moi(mk({r:x.r,bot:x.bot,nom:x.boss?x.rob:'Le robot',regle:REG[cleR(x.r)]}))}
    if(q==='menu'){film.i=(film.i||0)+1;var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length];return moi(mk({c:M.c,r:Object.assign({n:9,v:540},M.r&&!M.r.fant?M.r:{}),bot:{v:560,s:.75}}))}
    if(q==='mini'){if(x==='mur')return moi(mk({mot:'mur',mini:1,c:'#b8690c',titre:'Le mur',regle:'Renvoie la balle le plus longtemps possible, tu as 3 vies',r:{v:D.b,vite:d>1,pet:[120,104,88,74][d]},rec:rec('mur',d)}));if(x==='cib')return moi(mk({mot:'cib',mini:1,lim:60,c:'#2c8f56',titre:'Les cibles',regle:'Touche un maximum de cibles en une minute',r:{v:D.b+40,pet:[130,110,92,76][d]},rec:rec('cib',d)}));
      return moi(mk({c:MI[x][2],titre:MI[x][0],r:Object.assign({n:7,v:D.b},MI[x][1]),bot:B,nom:Q.BOT[d],regle:REG[x]}))}
    var c=WO[[0,1,2,3,5][Math.floor(Math.random()*5)]].c;
    if(x==='duo')return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le premier à 7 points gagne',r:{n:7,v:470},ra:[raq(0,H/2),raq(1,H/2)]});
    if(x==='bonus')return mk({c:'#7a3fb0',titre:'Avec bonus',regle:REG.bonus,r:{n:7,bonus:1,v:D.b},bot:B,nom:Q.BOT[d]});
    if(x==='bri')return mk({c:'#6b5637',titre:'Les briques',regle:REG.bri,r:{n:5,bri:1,v:D.b},bot:B,nom:Q.BOT[d]});
    return mk({c:c,titre:'Contre '+Q.BOT[d],regle:'Le premier à 7 points gagne',r:{n:7,v:D.b},bot:B,nom:Q.BOT[d]})}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')}
  function rec(k,d){var b=PP.store('ag-pong-'+cle(k,d));return b?b+(k==='mur'?' renvoi':' cible')+(b>1?'s':''):''}
  function bilan(C,p,q,k){var d=A.diff();if(p.duo){var g=p.sc[0]>p.sc[1];return {t:(g?'Rouge':'Bleu')+' gagne !',h:Q.stats([[p.sc[0],'rouge'],[p.sc[1],'bleu']]),b:'Revanche',ok:true}}
    if(p.mot!=='match'){var nb=p.nb>0&&C.best(cle(k,d),p.nb);if(nb)Q.gagne(2+d*2,'record à Pong');return {t:p.nb+(k==='mur'?' renvoi':' cible')+(p.nb>1?'s':'')+' !',h:Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:p.nb>=20}}
    var v=T.victoire(C,k,DIF[d],d,p.ok,'Pong');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[p.sc[0]+' – '+p.sc[1],'points'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
  var VI=[null,null],DO={};
  function entree(C,p){var Z=C.keys;function un(k,a){var y=0,v=C.H>C.W;if(a!==1){if(Z.KeyW||Z.KeyZ||v&&(Z.KeyA||Z.KeyQ))y--;if(Z.KeyS||v&&Z.KeyD)y++}if(a!==0){if(Z.ArrowUp||v&&Z.ArrowLeft)y--;if(Z.ArrowDown||v&&Z.ArrowRight)y++}if(y){VI[k]=null;return {dy:y}}return VI[k]!=null?{y:Math.round(VI[k])}:{}}return p.duo?[un(0,0),un(1,1)]:[un(0,2)]}
  function pointe(p,t,x,y,e,C){var q=T.dans(C,x,y),k=0,i=e.pointerId;if(e.pointerType==='touch'){if(t==='up'){delete DO[i];return}if(t==='down')DO[i]=p.duo&&q[0]>W/2?1:0;if(DO[i]==null)return;k=DO[i]}else if(p.duo)return;VI[k]=q[1]}

  /* ---------- salon ---------- */
  var MODR={normal:{},bal:{bal:2},bonus:{bonus:1},bri:{bri:1}},SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'pong',nom:'Pong néon',px:'pg',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,avance:50,
    cartes:[{k:'bot',n:'Contre le robot',d:'Le premier à 7 points',ico:Q.ICO.bot},{k:'bonus',n:'Avec bonus',d:'Grande raquette, gel, super frappe',ico:K.ic('ic-bn','<path d="M18 1L6 16h8l-3 11 15-16h-9z"/>')},{k:'bri',n:'Les briques',d:'Casse le mur d\'en face pour marquer',ico:K.ic('ic-j','<rect x="3" y="2" width="6" height="7" rx="1" style="--i:0"/><rect x="3" y="11" width="6" height="7" rx="1" style="--i:1"/><rect x="3" y="20" width="6" height="7" rx="1" style="--i:2"/><circle cx="22" cy="14" r="4" style="--i:1"/>')},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son côté',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,D=DIF[d];return {bot:T.vic(C,'bot',D)||'Face à '+Q.BOT[d],bonus:T.vic(C,'bonus',D),bri:T.vic(C,'bri',D)}},
    titre:'Mini-jeux',minis:[{k:'mur',n:'Le mur',d:'Seul contre un mur, de plus en plus vite'},{k:'cib',n:'Les cibles',d:'Une minute pour viser juste'},{k:'bal',n:'Deux balles',d:'Deux balles à surveiller, le premier à 7'},{k:'fant',n:'Balle fantôme',d:'Elle disparaît au milieu de la table'}],
    rec:function(C,k){if(k==='mur'||k==='cib'){var r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'}return T.vic(C,k,A.dif())||'Pas encore gagné'},
    regle:'<p>Ta raquette suit la souris ou le doigt. Renvoie la balle et fais-la passer derrière la raquette d\'en face pour marquer un point.</p><p>Le bord de la raquette envoie la balle de côté, le milieu l\'envoie tout droit. Elle accélère à chaque renvoi : après une frappe, reviens vite au milieu.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Pong néon. On joue à 2, ou à 3 et 4 en équipes.</p>',
    fait:fait,bilan:bilan,entree:entree,pointe:pointe,vide:function(){VI=[null,null];DO={}},
    etoiles:function(p){var L=p.L;return L.t==='mur'?Math.max(1,p.vies):L.t==='cib'?(p.tf<=L.t3?3:p.tf<=L.t2?2:1):p.sc[1]<=L.k3?3:p.sc[1]<=L.k2?2:1},
    stats:function(p){var L=p.L;return L.t==='mur'?[[p.nb,'renvois'],[p.vies,'vie'+(p.vies>1?'s':'')]]:L.t==='cib'?[[p.nb+' / '+L.nb,'cibles'],[Q.duree(L.t3),'pour 3 étoiles']]:[[p.sc[0]+' – '+p.sc[1],'points']]},
    rate:function(p){return p.L.t==='mur'?'Il te manquait '+(p.L.nb-p.nb)+' renvois':p.L.t==='cib'?'Il te manquait '+(p.L.nb-p.nb)+' cibles':'Vise les coins avec le bord de ta raquette'},
    touches:function(p){return p.duo?'Rouge : <kbd>Z</kbd><kbd>S</kbd> · bleu : <kbd>↑</kbd><kbd>↓</kbd> · au doigt, chacun son côté':'Ta raquette suit la souris ou le doigt · clavier : <kbd>Z</kbd><kbd>S</kbd> ou <kbd>↑</kbd><kbd>↓</kbd>'},
    salon:{titre:'Pong entre potes',modes:{normal:['Classique','Une balle, deux côtés',SV+'<path class="a" d="M6 6h5v18H6z"/><circle class="b d" cx="32" cy="17" r="5"/><path class="c" d="M53 10h5v18h-5z"/></svg>'],bal:['Deux balles','Deux fois plus de points',SV+'<path class="a" d="M6 6h5v18H6z"/><circle class="b d" cx="26" cy="10" r="5"/><circle class="b d" cx="38" cy="25" r="5"/><path class="c" d="M53 10h5v18h-5z"/></svg>'],
        bonus:['Avec bonus','Grande raquette, gel, super frappe',SV+'<path class="b e" d="M36 1L20 19h10l-4 14 18-20H33z"/></svg>'],bri:['Les briques','Casse le mur d\'en face pour marquer',SV+'<path class="a" d="M3 2h7v9H3zM3 13h7v9H3zM3 24h7v9H3z"/><circle class="b d" cx="32" cy="17" r="5"/><path class="c" d="M54 2h7v9h-7zM54 13h7v9h-7zM54 24h7v9h-7z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'b',l:'Points par manche',v:[[5,'5'],[7,'7'],[11,'11']]}],reg:{m:'normal',N:1,b:7}},
    sm:{max:4,chef:1,equipe:1,fait:function(m,moi){var n=m.ids.length,l=m.ids.map(function(id,i){var e=i%2;return raq(e,n>2?H/2+(i<2?-70:70):H/2,{n:m.noms[id],id:id,no:i>1?1:0,x:i>1?(e?W-130:130):(e?W-40:40)})});if(n===3)l.push(raq(1,H/2+70,{x:W-130,bot:{v:420,s:.55},no:1,n:'Robot'}));
        var p=mk({ra:l,r:Object.assign({n:m.R.b,v:n>2?520:480},MODR[m.R.m]),regle:moi<0?'':'Tu es à '+(moi%2?'droite':'gauche')+', le premier à '+m.R.b+' points gagne'});p.moiEq=moi%2;return p},
      propre:function(i){var o={};['y','dy'].forEach(function(k){if(typeof i[k]==='number'&&isFinite(i[k]))o[k]=Math.max(k==='dy'?-1:-20,Math.min(k==='dy'?1:600,i[k]))});return o},
      photo:function(p){var a=Math.round;return {q:p.ba.map(function(q){return [a(q.x),a(q.y),a(q.vx),a(q.vy),q.par==null?-1:q.par]}),m:p.ra.map(function(m){return [a(m.y),a(m.h),m.gl>0?1:0,m.lu>.5?1:0]}),b:p.sc,w:p.wt>0?1:0,k:p.bl.map(function(b){return b.v}).join(''),z:p.bo.map(function(b){return [a(b.x),a(b.y),b.k,+b.t.toFixed(1)]}),u:p.sup||0,mo:p.mots[0]?[p.mots[0].s,p.mots[0].c,+p.mots[0].t.toFixed(2)]:0}},
      lit:function(p,s){var o=p.ba;p.wt=s.w;p.ba=s.q.map(function(q,i){var v=o[i],n={x:q[0],y:q[1],vx:q[2],vy:q[3],par:q[4]<0?null:q[4],tr:[]};if(v&&Math.hypot(v.x-n.x,v.y-n.y)<80){n.tr=v.tr;n.x=v.x+(n.x-v.x)*.45;n.y=v.y+(n.y-v.y)*.45}return n});
        s.m.forEach(function(m,i){var t=p.ra[i];if(!t)return;t.ty=m[0];t.h=m[1];t.gl=m[2];if(m[3])t.lu=1});if(s.b[0]+s.b[1]>p.sc[0]+p.sc[1]){var g=s.b[0]>p.sc[0];T.eclats(p,g?W-10:10,H/2,EQ[g?0:1],28,400)}p.sc=s.b;p.bl.forEach(function(b,i){b.v=+s.k.charAt(i)||0});p.bo=s.z.map(function(b){return {x:b[0],y:b[1],k:b[2],t:b[3]}});p.sup=s.u||null;if(s.mo&&(!p.mots[0]||p.mots[0].s!==s.mo[0]))p.mots=[{s:s.mo[0],c:s.mo[1],t:s.mo[2],a:0}]},
      lisse:function(p,dt){if(!p.wt)p.ba.forEach(function(q){q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y<RB||q.y>H-RB){q.vy=-q.vy;q.y=Math.max(RB,Math.min(H-RB,q.y))}q.tr.push([q.x,q.y]);if(q.tr.length>10)q.tr.shift()});p.ra.forEach(function(a,i){if(a.lu>0)a.lu-=dt*4;if(i===p.moi){var y=a.y;mene(a,p.inp[i],dt);borne(a);if(a.gl)a.y=y+(a.y-y)*.35;if(a.ty!=null&&Math.abs(a.ty-a.y)>170)a.y=a.ty}else if(a.ty!=null)a.y+=(a.ty-a.y)*Math.min(1,dt*22)})},
      part:function(p,i){p.ra[i].bot={v:400,s:.5};p.ra[i].n='Robot'},
      classe:function(p){var g=p.sc[0]===p.sc[1]?-1:p.sc[0]>p.sc[1]?0:1;return p.ra.filter(function(m){return m.id}).map(function(m){return {id:m.id,pt:m.eq===g?1:0}}).sort(function(a,b){return b.pt-a.pt})}}});
})();
