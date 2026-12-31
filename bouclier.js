/* Pixel Pause — Bouclier (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; records et têtes : action.js.
   Chaque joueur j a son ciel (j.W × j.H, sans le bandeau) : 4 maisons, un canon au milieu, et des missiles e = {x, y, vx, vy, k (sorte), ci (place visée)}. On touche le ciel, un obus y va et explose ; tout ce qui passe dans l'explosion saute aussi.
   Sortes : n normal, r rapide, d triple (se sépare), z zigzag, b blindé (2 coups), o soucoupe (traverse et lâche des missiles), c cadeau (à ne pas laisser passer).
   r = les règles : vi vitesse, n missiles par vague, nv vagues, s sortes en plus, nuit, vent, rec secondes pour recharger un obus. genre : 'passe' (tenir r.nv vagues), 'boss' (abattre la soucoupe), 'loin' (tenir le plus longtemps), 'temps' (p.lim secondes), 'duel' (le dernier qui a une maison) */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,X=PP_ACTION,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,box=U.box,circ=U.circ,cl=U.cl,net=PP.net,PM=12,MAX=8,SOL=44,OB=1050,EXR=46;
  var DIF=T.dif([{t:'Les missiles descendent doucement',v:.85,n:7,s:.25,rec:.72},{t:'Plus de missiles, et plus vite',v:1.08,n:9,s:.5,rec:.76},{t:'Le ciel se remplit, vise juste',v:1.3,n:11,s:.74,rec:.8},{t:'Une pluie de feu, sans répit',v:1.55,n:14,s:.93,rec:.84}]);
  var WO=[{n:'Le désert',c:'#b8690c',s:'desert',t:'Touche le ciel devant un missile pour l\'arrêter',r:{s:''}},
    {n:'La côte',c:'#1c86a8',s:'mer',t:'Nouveau : des missiles rapides, en jaune',r:{s:'r'}},
    {n:'La montagne',c:'#4a7fa5',s:'neige',t:'Nouveau : des missiles qui se séparent en trois',r:{s:'d'}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Nouveau : des missiles qui zigzaguent',r:{s:'z'}},
    {n:'La ville',c:'#6a55a8',s:'ville',t:'Nouveau : des soucoupes qui lâchent des missiles',r:{s:'o'}},
    {n:'L\'usine',c:'#566377',s:'usine',t:'Nouveau : des missiles blindés, il faut deux explosions',r:{s:'b'}},
    {n:'La nuit',c:'#3a3472',s:'nuit',t:'Nouveau : on ne voit que la lumière des missiles',r:{s:'r',nuit:1}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : le vent pousse les missiles',r:{s:'d',vent:1}},
    {n:'La fête',c:'#a8488c',s:'fete',t:'Nouveau : le canon recharge lentement, ne gaspille rien',r:{s:'z',lent:1}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Tous les pièges à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{s:'rd',vent:1},{s:'bz'},{s:'ro',nuit:1},{s:'bd',lent:1},{s:'zo',vent:1},{s:'rdb',nuit:1}];
  var REG={x:'Touche le ciel devant un missile pour l\'arrêter',r:'Les missiles jaunes sont rapides',d:'Certains missiles se séparent en trois, tire tôt',z:'Certains missiles zigzaguent',o:'Les soucoupes lâchent des missiles',b:'Les missiles blindés résistent à une explosion',nuit:'Tu ne vois que la lumière des missiles',vent:'Le vent pousse les missiles',lent:'Le canon recharge lentement, ne gaspille rien'},
    NOM={x:'Premiers tirs',r:'Les rapides',d:'Trois d\'un coup',z:'Zigzag',o:'Les soucoupes',b:'Les blindés',nuit:'Alerte de nuit',vent:'Grand vent',lent:'Un obus à la fois'};
  function cleR(r){return r.nuit?'nuit':r.vent?'vent':r.lent?'lent':(r.s||'x').slice(-1)}

  /* ---------- niveaux ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=Object.assign({},M.r||FIN[i%6]);if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>1&&M.r&&(i===8||i===10)){var z=WO[1+(i+w)%(w-1)].r;r=Object.assign({},z,r,{s:r.s+z.s})}
    r.vi=.8+d*.5;r.g=n*41+9;r.rec=.72;if(r.lent)r.rec=1.15;L.r=r;
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];r.hp=Math.round(9+d*7+(i===11?3:0));r.n=4;L.n=(i===11?'Le vaisseau géant de ':'Le vaisseau de ')+L.rob;L.but='Abats le vaisseau, '+r.hp+' coups';L.e=['Abats le vaisseau','Garde 2 maisons debout','Garde les 4 maisons'];return L}
    r.nv=2+(i>5?1:0);r.n=Math.round(7+d*11+i%3-(r.lent?1:0)-(r.s==='d'?1:0));L.n=NOM[cleR(r)];L.but='Tiens '+r.nv+' vagues';L.e=['Garde une maison debout','Garde 3 maisons debout','Garde les 4 maisons'];return L}

  /* ---------- le ciel ---------- */
  function place(j,i){return j.W*[.1,.3,.7,.9,.5][i]}
  function solY(j){return j.H-SOL}
  function vague(p,j,k){var r=p.r,f=T.hasard(r.g*53+k*97+1),dur=r.nv?k*.12:k*.12,n=Math.round((r.n||6)*(1+(r.nv?k*.16:k*.13))),l=[],i,S=r.s||'',esp=Math.max(.12,(.98-Math.min(1.6,dur)*.3)/(r.vi||1)*(r.serre||1)/(1+Math.max(0,dur-1)*.5));if(!r.nv&&!r.fixe)S='rdzob'.slice(0,Math.min(5,Math.floor(k*.8)));
    for(i=0;i<n;i++){var s='n',u=f();if(S&&u<(r.tout||.42))s=S[Math.floor(f()*S.length)];if(s==='o'&&i&&l.some(function(e){return e.k==='o'})&&!r.tout)s='n';l.push({q:.4+i*esp+f()*esp*.6,k:s,u:.04+f()*.92,ci:Math.floor(f()*4.6),g:f()})}
    if(k%3===2&&!p.lim)l.push({q:1+f()*n*esp*.7,k:'c',u:.15+f()*.7,ci:4,g:f()});j.att=l.sort(function(a,b){return a.q-b.q});j.vt=0;j.vi=(r.vi||1)*(1+Math.min(3,dur)*.4);j.an=1.6}
  function entre(p,j,e,x,y){var H=solY(j),ci=e.ci>4?4:e.ci,v=H/(6/(j.vi||1)),o={k:e.k,x:x==null?e.u*j.W:x,y:y==null?-14:y,ci:ci,hp:e.k==='b'?2:1,g:e.g||Math.random(),t:0,id:(j.nid=(j.nid||0)+1)};
    if(e.k==='o'){var s=o.g<.5?1:-1;o.x=s>0?-40:j.W+40;o.y=H*(.12+o.g*.18);o.vx=s*j.W/7;o.vy=0;o.ti=1.2;j.e.push(o);return}
    if(e.k==='c'){o.vx=0;o.vy=v*.8;j.e.push(o);return}
    if(e.k==='r')v*=1.75;if(e.k==='b')v*=.75;var ty=H-o.y,te=ty/v;o.vx=(place(j,ci)-o.x)/te;o.vy=v;o.cx=place(j,ci);if(e.k==='d')o.sp=H*(.3+o.g*.16);if(p.r.vent&&e.k!=='z'){o.w=(o.g<.5?-1:1)*(40+o.g*60)*j.W/600}o.x0=o.x;o.y0=o.y;j.e.push(o)}
  /* où sera ce missile dans h secondes */
  function futur(j,e,h){var y=e.y+e.vy*h,x=e.x+e.vx*h;if(e.w){var H=solY(j),a=cl((e.y-e.y0)/(H-e.y0)),b=cl((y-e.y0)/(H-e.y0));x+=e.w*(Math.sin(b*Math.PI)-Math.sin(a*Math.PI))}if(e.k==='z'){x+=(Math.sin((e.t+h)*3.4+e.g*6)-Math.sin(e.t*3.4+e.g*6))*j.W*.075}return [x,y]}

  /* ---------- une partie ---------- */
  function tireur(o){return Object.assign({W:960,H:484,m:[1,1,1,1],e:[],o:[],x:[],am:MAX,ch:0,h:0,k:0,env:0,ok:1,cx:480,cy:200,an:0,vise:-Math.PI/2,th:.8,rec:0,tou:{}},o)}
  function mk(o,l){var p=T.partie(Object.assign({genre:'loin',r:{},vues:{}},o));p.r=Object.assign({vi:1,n:6,rec:.55},p.r);if(p.r.g==null)p.r.g=Math.floor(Math.random()*1e6);p.j=l.map(tireur);
    p.j.forEach(function(j){if(p.r.hp){j.b={hp:p.r.hp,x:.5,y:.15,t:0,ti:2.2,tou:0};j.att=[];j.vi=p.r.vi;j.vt=0}else vague(p,j,0)});
    p.sim=function(dt){sim(p,dt)};p.peint=function(g,W,H,nu){peint(p,g,W,H,nu)};p.apres=function(dt){p.j.forEach(function(j){explose(p,j,dt,1)})};p.dehors=function(){return p.ph==='finit'};
    p.annonceFin=function(){var a=p.j[0],b=p.j[1],k=X.dit(a.h,['missile arrêté','missiles arrêtés']);return p.duo?['Joueur '+(p.ga+1)+' gagne !','']:p.genre==='duel'&&b?[p.ok?'Tu gagnes !':b.nom+' gagne !',k]:p.genre==='boss'?[p.ok?'Vaisseau abattu !':'Tout est détruit',X.dit(nm(a),['maison debout','maisons debout'])]:p.genre==='passe'?[p.ok?'Tu as tenu !':'Tout est détruit',X.dit(nm(a),['maison debout','maisons debout'])]:[p.why==='temps'?'Temps écoulé !':'Tout est détruit',k]};p.ou=function(W,H){return [W/2,T.HB+(H>W?90:60)]};return p}
  function nm(j){return j.m[0]+j.m[1]+j.m[2]+j.m[3]}
  function canon(j){return [j.W/2,solY(j)-26]}
  function tire(p,j,x,y){if(!j||!j.ok||p.ph!=='jeu')return;y=Math.max(8,Math.min(solY(j)-46,y));x=Math.max(4,Math.min(j.W-4,x));j.cx=x;j.cy=y;var c=canon(j);j.vise=Math.atan2(y-c[1],x-c[0]);if(j.am<1){j.vide=.35;if(j.bot==null)T.bruit(p,'tick');return}j.am--;j.rec=1;var d=Math.hypot(x-c[0],y-c[1]);j.o.push({x:c[0],y:c[1],a:c,b:[x,y],t:0,d:Math.max(.05,d/OB)});if(j.bot==null)T.bruit(p,'tir')}
  function boom(p,j,x,y,r,co,ch){j.x.push({x:x,y:y,r:r,t:0,co:co,ch:ch||0,n:0})}
  function dieu(p,j){return p.live&&!p.salon&&j.bot==null&&PP.pouv&&PP.pouv.on('mjbouclier','god')}
  function envoie(p,j,n){j.env+=n;if(p.salon||p.j.length<2)return;var q=p.j[1-p.j.indexOf(j)];recoit(p,q,n)}
  function recoit(p,j,n){if(!j.ok)return;for(var i=0;i<n;i++){entre(p,j,{k:Math.random()<.3?'r':'n',u:.05+Math.random()*.9,ci:Math.floor(Math.random()*4.4),g:Math.random()},null,-14-i*50);j.e[j.e.length-1].en=1}j.al=1}
  function tue(p,j,e,x){if(e.k==='c'){j.e.splice(j.e.indexOf(e),1);var v=j.m.indexOf(0);if(v>=0){j.m[v]=1;if(j.bot==null)T.dit(p,'Maison réparée !','#9be37c')}else{j.am=MAX;if(j.bot==null)T.dit(p,'Obus au maximum !',CO.Y)}if(j.bot==null)T.bruit(p,'bonus');boom(p,j,e.x,e.y,30,'#9be37c',x.ch+1);return}
    if(e.vu===x)return;e.vu=x;e.hp--;if(e.hp>0){e.bl=.3;if(j.bot==null)T.bruit(p,'choc');return}j.e.splice(j.e.indexOf(e),1);j.h++;x.n++;var ch=x.ch+1;boom(p,j,e.x,e.y,e.k==='o'?52:27,e.k==='r'?CO.Y:e.k==='o'?'#c78bff':'#ff9a4d',ch);if(j.bot==null)T.bruit(p,'casse');
    if(ch>=2){if(j.bot==null)T.dit(p,ch+' d\'un coup !',CO.Y);if(p.genre==='duel')envoie(p,j,1)}if(p.genre==='duel'&&j.h%5===0)envoie(p,j,1)}
  function ray(x){return x.r*(x.t<.16?x.t/.16:x.t<.5?1:Math.max(0,1-(x.t-.5)/.28))}
  function explose(p,j,dt,mort){j.x.forEach(function(x){x.t+=dt});j.x=j.x.filter(function(x){return x.t<.78});j.o.forEach(function(o){o.t+=dt/o.d;o.x=o.a[0]+(o.b[0]-o.a[0])*Math.min(1,o.t);o.y=o.a[1]+(o.b[1]-o.a[1])*Math.min(1,o.t);if(o.t>=1)boom(p,j,o.b[0],o.b[1],EXR,CO.O)});j.o=j.o.filter(function(o){return o.t<1});j.rec=Math.max(0,j.rec-dt*5);j.vide=Math.max(0,(j.vide||0)-dt);j.al=Math.max(0,(j.al||0)-dt)}
  function robot(p,j,dt){j.th-=dt;if(j.th>0||j.am<1)return;var B=j.bot,c=canon(j),best=null,bs=-1e9,H=solY(j);j.e.forEach(function(e){if(e.y<H*(.06+(e.g||0)*.3)&&e.k!=='o'||e.vise>p.h||e.y>H-70&&e.k!=='o')return;var s=e.y+(e.k==='r'?90:0)+(e.k==='d'&&e.y<e.sp?120:0)-(e.k==='c'&&j.m.indexOf(0)<0?300:0)+(e.ci<4&&j.m[e.ci]?60:-60);if(s>bs){bs=s;best=e}});
    if(j.b&&(!best&&j.am>3||best&&best.y<H*.5&&j.am>2&&Math.random()<.5)){var q=vaisseau(j,j.b.t);var h0=Math.hypot(q[0]-c[0],q[1]-c[1])/OB+.1,z=vaisseau(j,j.b.t+h0);tire(p,j,z[0]+(Math.random()-.5)*60*(1-B),z[1]);j.th=.35+(1-B)*.6;return}
    if(!best)return;if(j.am<3&&best.y<H*.45)return;var h=.3,k,f;for(k=0;k<4;k++){f=futur(j,best,h);h=Math.hypot(f[0]-c[0],f[1]-c[1])/OB+.13}var er=(1-B)*190;tire(p,j,f[0]+(Math.random()-.5)*er,f[1]+(Math.random()-.5)*er);best.vise=p.h+h+.35;j.th=.12+(1-B)*(.7+Math.random()*1.1)}
  function vaisseau(j,t){return [j.W*(.5+.36*Math.sin(t*.7)),solY(j)*(.16+.05*Math.sin(t*1.9))]}
  function sim(p,dt){var a=p.j[0],b=p.j[1];
    p.j.forEach(function(j){if(!j.ok){explose(p,j,dt);return}if(j.bot!=null)robot(p,j,dt);else curseur(p,j,dt);
      if(j.am<MAX){j.ch+=dt/p.r.rec;if(j.ch>=1){j.ch=0;j.am++}}j.an=Math.max(0,j.an-dt);j.vt+=dt;while(j.att.length&&j.att[0].q<=j.vt)entre(p,j,j.att.shift());
      if(j.b){var B=j.b,z;B.t+=dt;B.tou=Math.max(0,B.tou-dt);z=vaisseau(j,B.t);B.px=z[0];B.py=z[1];B.ti-=dt;if(B.ti<=0){var S='nn'+(p.r.s||'').replace('o','r'),k=S[Math.floor(Math.random()*S.length)];entre(p,j,{k:k,ci:Math.floor(Math.random()*4.4),g:Math.random()},z[0],z[1]+20);B.ti=Math.max(.5,(1.35-(p.L?p.L.d:0)*.55)*(.7+.5*B.hp/p.r.hp)*(.7+Math.random()*.6))}}
      explose(p,j,dt);var H=solY(j);
      j.e.slice().forEach(function(e){if(j.e.indexOf(e)<0)return;var f=futur(j,e,dt);e.x=f[0];e.y=f[1];e.t+=dt;e.bl=Math.max(0,(e.bl||0)-dt);
        if(e.k==='o'){e.ti-=dt;if(e.ti<=0&&e.x>20&&e.x<j.W-20){e.ti=1.7/(j.vi||1);entre(p,j,{k:'n',ci:Math.floor(Math.random()*4.4),g:Math.random()},e.x,e.y+12)}if(e.x<-60||e.x>j.W+60)j.e.splice(j.e.indexOf(e),1);return}
        if(e.sp&&e.y>e.sp){e.sp=0;j.e.splice(j.e.indexOf(e),1);[0,1,2].forEach(function(i){entre(p,j,{k:'n',ci:(e.ci+i)%5,g:Math.random()},e.x,e.y)});if(j.bot==null)T.bruit(p,'lache');return}
        for(var i=0;i<j.x.length;i++){var x=j.x[i];if(Math.hypot(e.x-x.x,e.y-x.y)<ray(x)+9&&ray(x)>4){tue(p,j,e,x);return}}
        if(e.y>=H-16){j.e.splice(j.e.indexOf(e),1);if(e.k==='c')return;boom(p,j,e.x,H-8,44,CO.R,-9);if(j.bot==null){T.bruit(p,'boum');T.secoue(p,9)}if(e.ci<4&&j.m[e.ci]&&!dieu(p,j)){j.m[e.ci]=0;if(j.bot==null)T.dit(p,'Maison détruite !','#ff7a5c')}else if(e.ci>=4){j.am=Math.max(0,j.am-3)}}});
      if(j.b){j.x.forEach(function(x){if(!x.bo&&x.ch===0&&Math.hypot((j.b.px-x.x)*.75,(j.b.py-x.y)*1.5)<ray(x)+30&&ray(x)>8){x.bo=1;j.b.hp--;j.b.tou=.25;if(j.bot==null){T.bruit(p,'choc');T.secoue(p,4)}if(j.b.hp<=0&&!j.fin){j.fin=1;for(var q=0;q<7;q++)boom(p,j,j.b.px+(Math.random()-.5)*170,j.b.py+(Math.random()-.5)*60,40+Math.random()*50,[CO.O,CO.Y,CO.R][q%3],-9);if(j.bot==null)T.bruit(p,'boum')}}})}
      if(!nm(j)){j.ok=0;j.fint=p.t}else if(!j.b&&!j.att.length&&!j.e.length){j.k++;if(p.r.nv&&j.k>=p.r.nv)j.fin=1;else{vague(p,j,j.k);j.vt=-.6;if(j.bot==null)T.bruit(p,'parfait')}}});
    if(p.salon)envois(p);if(p.ph!=='jeu')return;
    if(p.salon){if(!a.ok||p.lim&&p.t>=p.lim){p.ph='finit';p.t=0}return}
    if(p.genre==='duel'){if(!a.ok||!b.ok){p.ga=a.ok?0:1;T.fini(p,p.duo?true:!!a.ok)}return}
    if(p.lim&&p.t>=p.lim){T.fini(p,true,'temps');return}
    if(a.fin)T.fini(p,true);else if(!a.ok)T.fini(p,p.genre==='loin'||p.genre==='temps')}
  function curseur(p,j,dt){var k=p.loc.length>1?p.j.indexOf(j):0,h=KEY[k],vx=(h.r?1:0)-(h.l?1:0),vy=(h.d?1:0)-(h.u?1:0);if(!p.live||!vx&&!vy){j.vk=0;return}j.kb=1;j.vk=Math.min(1,(j.vk||.35)+dt*2.4);var v=j.W*.95*j.vk*dt;j.cx=Math.max(6,Math.min(j.W-6,j.cx+vx*v));j.cy=Math.max(10,Math.min(solY(j)-46,j.cy+vy*v))}
  /* en salon : les missiles que les autres nous envoient */
  function envois(p){var l=Object.keys(p.ps||{}).sort(),me=net.me.id,a=p.j[0];if(p.genre!=='duel')return;l.forEach(function(id){if(id===me)return;var s=p.ps[id],v=s.v||0,d=p.vues[id]||0,c=l.filter(function(z){return z!==id});if(v<=d)return;p.vues[id]=v;for(var i=d;i<Math.min(v,d+6);i++)if(c[i%c.length]===me)recoit(p,a,1)})}

  /* ---------- dessin ---------- */
  function maison(g,x,y,i,ok,nuit,c){if(!ok){g.fillStyle='#3a342c';g.beginPath();g.moveTo(x-34,y);g.lineTo(x-28,y-13);g.lineTo(x-14,y-7);g.lineTo(x-4,y-18);g.lineTo(x+10,y-6);g.lineTo(x+24,y-13);g.lineTo(x+34,y);g.fill();var t=(performance.now()/1000+i)%2;g.globalAlpha=.3*(1-t/2);circ(g,x-4,y-20-t*16,6+t*5,'#8a8175');g.globalAlpha=1;return}
    var P=[[[-32,26,22],[-8,44,20],[14,30,20]],[[-34,34,24],[-8,24,18],[12,48,22]],[[-30,48,20],[-8,30,22],[16,22,20]],[[-34,22,20],[-12,38,24],[14,42,20]]][i],co=['#e2361b','#f3c623','#2f7fe0','#3dbb6c'];P.forEach(function(b,k){var f=co[(i+k)%4];if(nuit)f=Q.nuance(f,-.45);box(g,x+b[0],y-b[1],b[2],b[1]+4,3,f);g.fillStyle='rgba(20,18,16,.22)';g.fillRect(x+b[0]+b[2]-5,y-b[1]+3,5,b[1]);g.fillStyle='#fff3b0';for(var q=0;q<Math.floor((b[1]-8)/11);q++)for(var z=0;z<2;z++)g.fillRect(x+b[0]+4+z*7,y-b[1]+6+q*11,4,5)})}
  function soucoupe(g,x,y,s,co,t,visage){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(140,220,255,.85)';g.beginPath();g.arc(0,-4,15,Math.PI,0);g.fill();if(visage!=null)X.visage(g,visage,0,-7,9,co);g.fillStyle=Q.nuance(co,-.3);g.beginPath();g.ellipse(0,3,36,10,0,0,7);g.fill();g.fillStyle=co;g.beginPath();g.ellipse(0,0,36,9,0,0,7);g.fill();for(var i=-2;i<=2;i++)circ(g,i*12,2,2.6,(Math.floor(t*6)+i)%2?'#fff3b0':'#141210');g.restore()}
  function missile(g,e,al){var a=Math.atan2(e.vy,e.vx||.001),co={n:CO.R,r:CO.Y,d:'#c78bff',z:'#3fd0c9',b:'#aab2bc'}[e.k]||CO.R,s=e.k==='b'?1.35:e.k==='r'?.9:1.1;if(e.en)co='#ff7ad1';g.save();g.translate(e.x,e.y);g.rotate(a);g.scale(s,s);g.globalAlpha=al;g.fillStyle='#ffb347';g.beginPath();g.moveTo(-9,-3.500);g.lineTo(-17-Math.random()*6,0);g.lineTo(-9,3.500);g.fill();g.fillStyle='#141210';g.fillRect(-10,-6,5,12);box(g,-9,-4,17,8,3,co);g.fillStyle='#fff';g.beginPath();g.moveTo(6,-4);g.lineTo(13,0);g.lineTo(6,4);g.fill();if(e.k==='d'){g.fillStyle='#fff';g.fillRect(-4,-4,2,8);g.fillRect(1,-4,2,8)}if(e.k==='b'&&e.hp>1){g.fillStyle='#39404b';g.fillRect(-5,-5,3,10);g.fillRect(1,-5,3,10)}g.restore();g.globalAlpha=1}
  function taille(j,w,h){if(j.W===w&&j.H===h)return;var a=w/j.W,b=(h-SOL)/(j.H-SOL);function z(o){o.x*=a;o.y*=b}j.e.forEach(function(e){z(e);e.vx*=a;e.vy*=b;if(e.y0!=null)e.y0*=b;if(e.sp)e.sp*=b;if(e.w)e.w*=a});j.x.forEach(z);j.o=[];j.cx*=a;j.cy*=b;j.W=w;j.H=h}
  function ciel(p,g,j,x0,y0,w,h,nu){taille(j,w,h);var c=p.c,nuit=p.r.nuit,H=solY(j),i,t=p.h;g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.translate(x0,y0);
    var cs=nuit?'#0f0d1f':Q.nuance(c,-.62);[0,1,2,3].forEach(function(i){g.fillStyle=nuit?['#0b0a18','#0e0c1f','#121026','#17142f'][i]:Q.nuance(c,-.66+i*.09);g.fillRect(0,h*i/4,w,h/4+1)});
    for(i=0;i<34;i++){g.globalAlpha=.25+.3*Math.abs(Math.sin(t*.8+i));g.fillStyle='#fff';g.fillRect((i*137.5)%w,(i*71.3)%(h*.7),2+i%2,2+i%2)}g.globalAlpha=1;circ(g,w*.84,h*.16,26,nuit?'#d8d6ea':Q.nuance(c,.35));circ(g,w*.84+9,h*.16-6,22,nuit?'#0b0a18':Q.nuance(c,-.66));
    [[.55,60],[.38,34]].forEach(function(z,k){g.fillStyle=nuit?['#141128','#1a1633'][k]:Q.nuance(c,-.5+k*.12);g.beginPath();g.moveTo(0,h);for(var q=0;q<=16;q++)g.lineTo(q*w/16,H-z[1]*(.55+.45*Math.sin(q*1.7+k*2+w)));g.lineTo(w,h);g.fill()});
    if(p.r.vent){g.fillStyle='rgba(255,255,255,.12)';for(i=0;i<9;i++)g.fillRect(((i*131+t*210)%(w+80))-60,(i*83)%(H*.9),54,2.5)}
    g.fillStyle=nuit?'#221d3d':Q.nuance(c,-.2);g.fillRect(0,H,w,h-H);g.fillStyle=nuit?'#2d2750':Q.nuance(c,.05);g.fillRect(0,H,w,6);
    for(i=0;i<4;i++)maison(g,place(j,i),H+2,i,j.m[i],nuit);
    /* le canon */
    var k=canon(j);g.save();g.translate(k[0],k[1]);g.rotate(j.vise+Math.PI/2);box(g,-7,-34+j.rec*8,14,36,4,'#141210');box(g,-5,-32+j.rec*8,10,30,3,j.co);g.restore();g.fillStyle='#141210';g.beginPath();g.arc(k[0],H+2,34,Math.PI,0);g.fill();g.fillStyle=j.co;g.beginPath();g.arc(k[0],H+2,30,Math.PI,0);g.fill();if(j.a!=null)X.visage(g,j.a,k[0],H-10,13,j.co);
    for(i=0;i<MAX;i++){var ax=k[0]-(MAX-1)*7+i*14,pl=i<j.am;box(g,ax-4,H+16,8,14,3,pl?(j.vide>0?CO.R:CO.Y):'rgba(20,18,16,.55)');if(i===j.am&&j.am<MAX){g.fillStyle='rgba(243,198,35,.6)';g.fillRect(ax-4,H+30-14*j.ch,8,14*j.ch)}}
    if(j.vide>0)U.lab(g,'Recharge…',k[0],H-46,13,CO.R);
    /* missiles et leur trace */
    j.e.forEach(function(e){if(e.k==='o'||e.k==='c')return;var L=Math.min(150,e.y+20),sp=Math.hypot(e.vx,e.vy)||1,co=e.k==='r'?'243,198,35':e.k==='d'?'199,139,255':e.k==='z'?'63,208,201':e.en?'255,122,209':'255,120,90';for(var q=0;q<7;q++){g.globalAlpha=(nuit?.1:.42)*(1-q/7);g.fillStyle='rgb('+co+')';var b=futur(j,e,-(q+1)*L/7/sp);circ(g,b[0],b[1],3.600-q*.35,'rgb('+co+')')}g.globalAlpha=1});
    j.e.forEach(function(e){if(e.k==='o')soucoupe(g,e.x,e.y,.9,'#8a5bd0',t+e.g);else if(e.k==='c'){box(g,e.x-13,e.y-8,26,20,3,'#3dbb6c');g.fillStyle='#fff';g.fillRect(e.x-3,e.y-8,6,20);g.fillRect(e.x-13,e.y-1,26,5);g.fillStyle='#f1ece2';g.beginPath();g.arc(e.x,e.y-26,18,Math.PI,0);g.fill();g.strokeStyle='#f1ece2';g.lineWidth=1.5;g.beginPath();g.moveTo(e.x-17,e.y-26);g.lineTo(e.x-10,e.y-8);g.moveTo(e.x+17,e.y-26);g.lineTo(e.x+10,e.y-8);g.stroke()}
      else if(nuit){var pr=j.x.some(function(x){return Math.hypot(e.x-x.x,e.y-x.y)<150});missile(g,e,pr||e.y>H*.72?1:.12);if(!pr){g.globalAlpha=.5+.5*Math.sin(t*9+e.g*6);circ(g,e.x,e.y,4,e.k==='r'?CO.Y:'#ff6a4d');g.globalAlpha=1}}else missile(g,e,e.bl>0&&Math.sin(t*60)>0?.4:1)});
    if(j.b&&!j.fin){var B=j.b;if(B.px==null){var z=vaisseau(j,0);B.px=z[0];B.py=z[1]}soucoupe(g,B.px,B.py,w<600?1.9:2.3,B.tou>0?'#ffffff':CO.B,t,B.a);var bw=Math.min(300,w*.6);box(g,w/2-bw/2,10,bw,12,6,'rgba(20,18,16,.7)');box(g,w/2-bw/2+2,12,Math.max(8,(bw-4)*B.hp/p.r.hp),8,4,CO.R)}
    j.o.forEach(function(o){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.moveTo(o.a[0],o.a[1]);g.lineTo(o.x,o.y);g.stroke();circ(g,o.x,o.y,4.500,'#fff');g.strokeStyle='rgba(255,255,255,.7)';g.beginPath();g.moveTo(o.b[0]-6,o.b[1]-6);g.lineTo(o.b[0]+6,o.b[1]+6);g.moveTo(o.b[0]+6,o.b[1]-6);g.lineTo(o.b[0]-6,o.b[1]+6);g.stroke()});
    j.x.forEach(function(x){var r=ray(x);if(r<=0)return;g.globalAlpha=.9;circ(g,x.x,x.y,r,x.co);circ(g,x.x,x.y,r*.68,'#fff3b0');g.globalAlpha=1;circ(g,x.x,x.y,r*.36,'#fff')});
    if(!nu&&j.bot==null&&p.ph!=='finit'&&(j.kb||j.so)){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(j.cx,j.cy,13,0,7);g.moveTo(j.cx-20,j.cy);g.lineTo(j.cx-7,j.cy);g.moveTo(j.cx+7,j.cy);g.lineTo(j.cx+20,j.cy);g.moveTo(j.cx,j.cy-20);g.lineTo(j.cx,j.cy-7);g.moveTo(j.cx,j.cy+7);g.lineTo(j.cx,j.cy+20);g.stroke()}
    if(!nu&&j.an>0&&!j.b&&(p.ph==='jeu')){g.globalAlpha=cl(j.an*2);big(g,'Vague '+(j.k+1)+(p.r.nv?' / '+p.r.nv:''),w/2,h*.42,w<500?28:36,'#fff');g.globalAlpha=1}
    if(j.al>0&&!nu){g.globalAlpha=cl(j.al*2);U.lab(g,'Missiles envoyés par l\'adversaire !',w/2,h*.1+24,14,'#ff7ad1');g.globalAlpha=1}
    if(!j.ok){g.fillStyle='rgba(20,18,16,.45)';g.fillRect(0,0,w,h)}g.restore()}
  function peint(p,g,W,H,nu){var y=nu?0:T.HB,v=H>W,a=p.j[0],b=p.j[1],L=p.L,d=null,c,h=H-y,ti=p.ph==='jeu'?p.t:p.ph==='carte'?0:p.tf||0;g.fillStyle='#141210';g.fillRect(0,0,W,H);
    p.cad=b?v?[[0,y+h/2,W,h/2],[0,y,W,h/2]]:[[0,y,W/2-2,h],[W/2+2,y,W/2-2,h]]:[[0,y,W,h]];p.j.forEach(function(j,i){var q=p.cad[i];ciel(p,g,j,q[0],q[1],q[2],q[3],nu);if(b&&!nu)U.lab(g,j.nom,q[0]+12,q[1]+18,14,'#fff','left')});if(b&&v){g.fillStyle='#141210';g.fillRect(0,y+h/2-3,W,6)}if(nu)return;
    c=b?null:p.genre==='passe'?['Vague '+Math.min(p.r.nv,a.k+1)+' / '+p.r.nv,'#3a342c',CO.Y]:p.genre==='boss'?['Vaisseau : '+Math.max(0,a.b.hp),'#3a342c',CO.Y]:[a.h,'#3a342c',CO.Y];var n=nm(a);
    if(p.genre==='passe'||p.genre==='boss')d={e:n===4?3:n>=(L.boss?2:3)?2:n?1:0,t:X.dit(n,['maison','maisons'])};else if(p.lim&&!p.salon)d=Q.duree(Math.ceil(Math.max(0,p.lim-ti)));else if(b)d='Le dernier debout';else if(p.rec)d='Record : '+p.rec;
    T.haut(p,g,W,c,d);if(!c)p.j.forEach(function(j,i){var x=W/2+(i?2:-72);box(g,x,8,70,40,9,j.co);big(g,j.h,x+35,29,27,'#fff')});
    if(p.salon)X.tableau(g,p,W,H,Object.keys(p.ps).map(function(i){var s=p.ps[i];return i===net.me.id?[i,a.h,!a.ok]:[i,s.h,s.x&&!s.f]}))}

  /* ---------- parties ---------- */
  var A,UM=['missile','missiles'],S=X.scores({id:'mjbouclier',nom:'Bouclier',dif:DIF,u:{loin:UM,pluie:UM,minute:UM,ovnis:UM,nuit:UM,blinde:UM}}),fi=0,KEY=[{},{}];
  var MI={minute:['La pluie','#1c86a8',{s:'r',n:26,serre:.42,rec:.36,fixe:1},'Arrête un maximum de missiles en une minute'],ovnis:['Les soucoupes','#6a55a8',{s:'o',tout:.6,fixe:1},'Des soucoupes, encore des soucoupes'],nuit:['Alerte de nuit','#3a3472',{s:'rd',nuit:1,fixe:1},REG.nuit],blinde:['Les blindés','#566377',{s:'b',tout:.7,fixe:1,rec:.6},REG.b]};
  function rD(d,x){return Object.assign({vi:DIF[d].v,n:DIF[d].n,rec:DIF[d].rec},x)}
  function fait(q,x,live){var d=A?A.diff():0,moi={a:X.moi(),bot:live?null:.93,co:CO.R};KEY=[{},{}];
    if(q==='niveau'){var p=mk({genre:x.boss?'boss':'passe',r:x.r,regle:x.boss?'Touche le vaisseau, et protège tes maisons':REG[cleR(x.r)]},[moi]);if(x.boss)p.j[0].b.a=X.hasard(x.w);p.L=x;return p}
    if(q==='menu'){var M=WO[(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+fi++)%WO.length];return mk({c:M.c,r:Object.assign({vi:.9,n:9,fixe:1},M.r,{nuit:0,rec:.4})},[moi])}
    if(q==='mini'){var m=MI[x];return mk({c:m[1],titre:m[0],regle:m[3],genre:x==='minute'?'temps':'loin',lim:x==='minute'?60:0,r:rD(live?d:0,m[2]),rec:S.rec(x,d)},[moi])}
    var c=WO[[0,1,3,4][Math.floor(Math.random()*4)]].c;
    if(x==='loin')return mk({c:c,titre:'Les vagues',regle:'Tiens le plus longtemps possible',r:rD(d,{}),rec:S.rec('loin',d)},[moi]);
    if(x==='pluie')return mk({c:'#a5301c',titre:'Une seule maison',regle:'Il ne te reste qu\'une maison, protège-la',r:rD(d,{}),rec:S.rec('pluie',d)},[Object.assign(moi,{m:[0,1,0,0]})]);
    if(x==='bot')return mk({c:c,titre:'Contre '+Q.BOT[d],regle:'Fais sauter plusieurs missiles d\'un coup pour en envoyer en face',genre:'duel',r:rD(d,{})},[Object.assign(moi,{nom:'Toi'}),{a:X.hasard(d),bot:DIF[d].s,nom:Q.BOT[d],co:CO.B}]);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le dernier qui a une maison gagne',genre:'duel',r:rD(d,{})},[{a:X.moi(),nom:'Joueur 1',co:CO.R,kb:1},{a:X.hasard(1),nom:'Joueur 2',co:CO.B,kb:1}])}
  function bilan(C,p,q,k){var d=A.diff(),a=p.j[0],b=p.j[1];if(p.duo)return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[a.h,'joueur 1'],[b.h,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot')return S.match(C,k,d,p,[[a.h+' – '+b.h,'missiles arrêtés']]);
    if(a.h>9)Q.gagne(Math.min(15,Math.floor(a.h/8)),'missiles à Bouclier');return S.fin(C,k,d,a.h,p.lim?null:[[a.k+1,'vagues']],a.h>=50)}
  var CODE=[{KeyZ:'u',KeyW:'u',KeyS:'d',KeyQ:'l',KeyA:'l',KeyD:'r',Space:'x'},{ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',Enter:'x',NumpadEnter:'x'}];
  function touche(p,c,on){for(var i=0;i<2;i++){var k=CODE[i][c];if(!k)continue;var n=p.duo?i:0,j=p.salon&&p.moi<0?null:p.j[n];if(k==='x'){if(on&&j){j.kb=1;tire(p,j,j.cx,j.cy)}}else KEY[n][k]=on}}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'mjbouclier',nom:'Bouclier',px:'bou',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[540,980],avance:150,avanceN:120,
    cartes:[{k:'loin',n:'Les vagues',d:'Tiens le plus longtemps possible',ico:'<svg class="ic-bn" viewBox="0 0 32 28" aria-hidden="true"><path d="M16 0l13 5v9c0 7-6 12-13 14C9 26 3 21 3 14V5z"/></svg>'},{k:'pluie',n:'Une seule maison',d:'Protège la dernière maison debout',ico:'<svg class="ic-bn" viewBox="0 0 32 28" aria-hidden="true"><path d="M16 1l14 13h-4v13h-7v-8h-6v8H6V14H2z"/></svg>'},{k:'bot',n:'Contre le robot',d:'Envoie-lui des missiles',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Chacun son ciel, sur le même écran',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0;return {loin:S.carte('loin',d),pluie:S.carte('pluie',d),bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'minute',n:'La pluie',d:'Un maximum de missiles en une minute'},{k:'ovnis',n:'Les soucoupes',d:'Elles traversent et lâchent des missiles'},{k:'nuit',n:'Alerte de nuit',d:'Tu ne vois que des lumières'},{k:'blinde',n:'Les blindés',d:'Il faut deux explosions pour chacun'}],
    rec:function(C,k){return S.mini(k,A.diff())},
    regle:'<p>Touche ou clique le ciel : le canon y envoie un obus qui explose. Vise un peu devant le missile. Il saute s\'il passe dans l\'explosion, et il fait sauter ses voisins.</p><p>Le canon a 8 obus et se recharge tout seul. Un colis vert répare une maison. Dans un duel, faire sauter plusieurs missiles d\'un coup en envoie chez l\'adversaire.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Bouclier. On joue de 2 à 8.</p>',
    fait:fait,bilan:bilan,vide:function(){KEY=[{},{}]},
    etoiles:function(p){var n=nm(p.j[0]);return n===4?3:n>=(p.L.boss?2:3)?2:1},
    stats:function(p){var a=p.j[0],n=nm(a);return [[n+' / 4',n>1?'maisons':'maison'],[a.h,a.h>1?'missiles arrêtés':'missile arrêté'],[Q.duree(p.tf),'temps']]},
    rate:function(p){return p.L.boss?'Il restait '+Math.max(1,p.j[0].b.hp)+' coups au vaisseau':'Vague '+(p.j[0].k+1)+' sur '+p.r.nv},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> + <kbd>Espace</kbd> · joueur 2 : flèches + <kbd>Entrée</kbd> · au doigt, chacun son ciel':'Clique ou touche le ciel · au clavier : flèches + <kbd>Espace</kbd>'},
    touche:touche,
    pointe:function(p,t,x,y,e,C){if(!p.cad||p.salon&&p.moi<0)return;var i=p.duo&&!(x>=p.cad[0][0]&&x<=p.cad[0][0]+p.cad[0][2]&&y>=p.cad[0][1]&&y<=p.cad[0][1]+p.cad[0][3])?1:0,j=p.j[i],q=p.cad[i];if(t==='down'&&e.preventDefault&&e.pointerType!=='mouse')e.preventDefault();if(y<T.HB)return;if(e.pointerType==='mouse'){j.so=1;j.cx=x-q[0];j.cy=Math.min(solY(j)-46,y-q[1])}if(t==='down')tire(p,j,x-q[0],y-q[1])},
    salon:{titre:'Bouclier entre potes',modes:{duel:['Le dernier debout','Tes explosions envoient des missiles aux autres',SV+'<path class="b" d="M4 24h12v10H4zM48 24h12v10H48z"/><path class="a d" d="M10 2l5 9-5 6-5-6z"/><path class="c d" d="M54 2l5 9-5 6-5-6z"/></svg>'],loin:['Les vagues','Le plus de missiles arrêtés',SV+'<path class="c" d="M32 1l15 5v11c0 8-7 14-15 17-8-3-15-9-15-17V6z"/><path class="b" d="M32 8l8 3v7c0 5-4 8-8 10z"/></svg>'],
        minute:['La pluie','Un maximum en une minute',SV+'<path class="a" d="M8 2h5v12H8zM28 8h5v12h-5zM50 1h5v12h-5z"/><path class="b" d="M18 16h5v12h-5zM40 18h5v12h-5z"/></svg>'],maison:['Une seule maison','Le dernier qui garde la sienne gagne',SV+'<path class="a" d="M32 2l18 15h-5v15H19V17h-5z"/><path class="b" d="M28 21h8v11h-8z"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'d',l:'Difficulté',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'duel',N:3,d:0}},
    sm:{max:8,fait:function(m,moi){var M=m.R.m,r=rD(m.R.d,{g:m.g%1e6});if(M==='minute')Object.assign(r,MI.minute[2]);KEY=[{},{}];return mk({genre:M==='duel'?'duel':'loin',lim:M==='minute'?60:240,r:r,regle:{duel:'Fais sauter plusieurs missiles d\'un coup pour en envoyer aux autres',loin:'Arrête plus de missiles que les autres',minute:MI.minute[3],maison:'Garde ta maison plus longtemps que les autres'}[M]},[{a:X.moi(),m:M==='maison'?[0,1,0,0]:[1,1,1,1],co:moi<0?CO.R:Q.couleur(m.ids[moi])}])},
      etat:function(p){var a=p.j[0],f=p.ph==='finit';return {h:a.h,v:a.env,n:nm(a),q:Math.round((f?a.fint||p.lim:p.t)*10),x:f?1:0,f:f&&a.ok?1:0}},propre:function(s){return {h:X.borne(s.h,0,9999)|0,v:X.borne(s.v,0,9999)|0,n:X.borne(s.n,0,4)|0,q:X.borne(s.q,0,1e5),x:s.x?1:0,f:s.f?1:0}},
      finie:function(R,ps){var l=Object.keys(ps),v=l.filter(function(i){return !ps[i].x});return !v.length||(R.m==='duel'||R.m==='maison')&&l.length>1&&v.length<2},ordre:function(R,ps,ids){return ids.slice().sort(function(a,b){var A=ps[a],B=ps[b];return (R.m==='duel'||R.m==='maison'?(A.x&&!A.f?1:0)-(B.x&&!B.f?1:0)||(B.q||0)-(A.q||0):0)||(B.h||0)-(A.h||0)})}}});
  if(PP.pouv)PP.pouv.mini('mjbouclier',{});
})();
