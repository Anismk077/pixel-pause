/* Pixel Pause — Casse-Briques Néon (refait le 31/12/2026). Déroulé, menu et salon : terrain.js et grilles.js ; champs de jeu : champ.js.
   Un champ s = {br : briques (k 'n' normale, 'x' explosive, 'm' métal ; v = coups restants), pal : raquette, ba : balles, bo : bonus qui tombent, las : lasers, boss}. r = les règles :
     v vitesse de la balle, lar largeur de la raquette, dur part de briques solides, exp part d'explosives, met métal, cad part de cadeaux, desc secondes entre deux descentes du mur,
     nuit, mob (rangées qui glissent), vif (la balle accélère), multi balles au départ, but, tmax, inf, sf (écrans à la suite) */
(function(){
  'use strict';
  var T=PP_TERRAIN,Q=PP_GRILLES,K=PP_CHAMP,U=PP_REFLEX.u,CO=PP_REFLEX.c,big=U.big,box=U.box,circ=U.circ,cl=U.cl,PM=12,NC=12,RB=9,BH=26,TOP=34;
  var DIF=T.dif([{t:'Balle lente et grande raquette',v:340,l:150,s:26},{t:'La balle va plus vite, avec des briques solides',v:420,l:128,s:15},{t:'Balle rapide et raquette courte',v:500,l:108,s:8},{t:'Balle très rapide et toute petite raquette',v:590,l:88,s:2}]);
  var WO=[{n:'La ville',c:'#2b6fb8',s:'ville',t:'Casse toutes les briques avec la balle',r:{}},
    {n:'Le chantier',c:'#b8690c',s:'usine',t:'Nouveau : des briques à casser en deux coups',r:{dur:.35}},
    {n:'La fête',c:'#b03a86',s:'fete',t:'Nouveau : des briques cadeaux, attrape ce qui tombe',r:{cad:.16}},
    {n:'Le volcan',c:'#a5301c',s:'volcan',t:'Nouveau : des briques qui explosent',r:{exp:.14}},
    {n:'Le château',c:'#6b5637',s:'chateau',t:'Nouveau : des briques en métal, impossibles à casser',r:{met:1}},
    {n:'La banquise',c:'#3f7fae',s:'neige',t:'Nouveau : le mur descend, fais vite',r:{desc:1}},
    {n:'La plage',c:'#1c7f96',s:'mer',t:'Nouveau : les rangées glissent',r:{mob:1}},
    {n:'La nuit',c:'#4a42a0',s:'nuit',t:'Nouveau : la balle éclaire les briques autour d\'elle',r:{nuit:1}},
    {n:'Le désert',c:'#b5562b',s:'desert',t:'Nouveau : la balle accélère à chaque renvoi',r:{vif:1}},
    {n:'La forêt',c:'#2c8f56',s:'foret',t:'Tous les murs à la fois',r:null}],NB=WO.length*PM;
  var FIN=[{dur:.4,exp:.1},{met:1,cad:.14},{desc:1,exp:.14},{mob:1,dur:.35},{nuit:1,cad:.14},{vif:1,met:1}];
  var REG={x:'Casse toutes les briques sans perdre la balle',dur:'Les briques claires demandent plusieurs coups',cad:'Attrape les cadeaux avec ta raquette',exp:'Touche une bombe : elle casse tout autour',met:'Le métal ne casse pas, passe à côté',desc:'Le mur descend : casse-le avant qu\'il t\'atteigne',mob:'Les rangées glissent, attends le bon moment',nuit:'La balle éclaire les briques autour d\'elle',vif:'La balle accélère à chaque renvoi',boss:'Renvoie la balle sur le robot, évite ses tirs'};
  var NOM={x:'Le mur',dur:'Le mur solide',cad:'Les cadeaux',exp:'Les bombes',met:'Le métal',desc:'Le mur qui descend',mob:'Les rangées qui glissent',nuit:'Dans le noir',vif:'De plus en plus vite'};
  function cleR(r){return ['nuit','desc','vif','mob','met','exp','dur','cad'].filter(function(k){return r[k]})[0]||'x'}
  /* les dessins : 12 colonnes, une ligne par rangée */
  var DE=['############|############|############|############','#.#.#.#.#.#.|.#.#.#.#.#.#|#.#.#.#.#.#.|.#.#.#.#.#.#|#.#.#.#.#.#.','.....##.....|....####....|...######...|..########..|.##########.|############',
    '.###....###.|#####..#####|############|.##########.|..########..|....####....|.....##.....','##..##..##..|##..##..##..|##..##..##..|##..##..##..|############','..########..|.##########.|##..####..##|##..####..##|############|.##......##.|..########..',
    '############|#..........#|#.########.#|#.#......#.#|#.########.#|#..........#|############','#.##.##.##.#|############|####....####|###......###|###......###|###......###','.....##.....|.....##.....|############|############|.....##.....|.....##.....',
    '##........##|####....####|.####..####.|..########..|...######...|..########..|.####..####.|####....####','.##..##..##.|############|.##..##..##.|############|.##..##..##.','...##..##...|..##....##..|.##......##.|##........##|.##......##.|..##....##..|...##..##...',
    '#...........|###.........|#####.......|#######.....|#########...|###########.','...######...|..#......#..|.#..#..#..#.|.#........#.|.#.#....#.#.|.#..####..#.|..#......#..|...######...','############|............|############|............|############'];
  var COU=['#ff5a47','#ff9a3d','#ffd23f','#47d18c','#3fb8ff','#a884ff','#ff7ac0','#7be0d0'];

  /* ---------- niveaux : 10 murs et 2 robots par monde ---------- */
  function niveau(n){var w=Math.floor(n/PM),i=n%PM,M=WO[w],d=n/(NB-1),L={i:n,w:w,c:M.c,d:d},r=M.r?Object.assign({},M.r):Object.assign({},FIN[i%6]);
    if(w&&M.r&&i%4===3)r=Object.assign({},WO[(i+w)%w].r);if(w>1&&M.r&&i>6&&i%2)Object.assign(r,WO[1+(i+w)%(w-1)].r);
    r.v=385+d*155;r.lar=150-d*46;r.g=n+1;r.des=(n*7+w)%DE.length;if(r.desc)r.desc=15-d*4;var q=cleR(r);if(!r.cad)r.cad=.05;L.r=r;L.e=['Finis le niveau','Perds une vie au plus','Ne perds aucune vie'];
    if(i===5||i===11){L.boss=1;L.rob=Q.ROB[w];L.n=(i===11?'Grand duel contre ':'Duel contre ')+L.rob;L.r={v:r.v,lar:r.lar,g:n+1,cad:.3,boss:{w:w,pv:Math.round(7+d*13)+(i===11?3:0),cad:2.7-d*1.2,d:d}};L.but='Touche le robot '+L.r.boss.pv+' fois';return L}
    L.n=NOM[q];L.q=q;L.but='Casse toutes les briques'+(r.desc?' avant qu\'elles arrivent en bas':'');return L}

  /* ---------- un champ ---------- */
  function neuf(n,live,r,o){var s=K.champ(n,live,r,o);s.pal={x:s.W/2,w:r.lar||120};s.lw=s.pal.w;s.ba=[];s.bo=[];s.las=[];s.tirs=[];s.br=[];s.ec=0;s.ds=0;s.gl=0;s.sb=0;if(r.boss)boss(s);else mur(s,r.des);sert(s);return s}
  function lb(s){return (s.W-24)/NC}
  function py(s){return s.H-26}
  function mur(s,des){var r=s.r,m=DE[(des==null?Math.floor(s.rnd()*DE.length):des)%DE.length].split('|'),f=s.rnd()<.5,w=lb(s);s.br=[];s.dy=0;s.tot=0;
    m.forEach(function(l,y){for(var x=0;x<NC;x++){if(l[f?NC-1-x:x]!=='#')continue;var q=s.rnd(),k='n',v=1,c=s.rnd()<(r.cad||0);if(q<(r.exp||0))k='x';else if(q>1-(r.dur||0))v=s.rnd()<(r.v>470?.3:0)?3:2;s.br.push({cx:x,cy:y,x:12+x*w,y:TOP+y*BH,w:w,h:BH,k:k,v:v,v0:v,cad:c&&k==='n',c:COU[(y+(s.ec||0))%COU.length],h1:0})}});
    /* le métal protège une rangée sous le mur, avec des trous */
    if(r.met){var y=m.length+1,t=1+Math.floor(s.rnd()*3);for(var x=0;x<NC;x++)if((x+t)%4<2)s.br.push({cx:x,cy:y,x:12+x*w,y:TOP+y*BH,w:w,h:BH,k:'m',v:1,v0:1,c:'#8d96a5',h1:0})}
    s.tot=reste(s);s.de=0}
  function reste(s){var n=0;s.br.forEach(function(b){if(b.k!=='m')n++});return n}
  function boss(s){var B=s.r.boss;s.boss={x:s.W/2,y:86,pv:B.pv,pm:B.pv,t:0,at:1.6,h:0,r:46};var w=lb(s);for(var x=0;x<NC;x++)if(x%3!==1)s.br.push({cx:x,cy:6,x:12+x*w,y:TOP+6*BH,w:w,h:BH,k:'n',v:1,v0:1,cad:x%6===0,c:COU[(B.w+x)%8],h1:0})}
  function vit(s){return s.r.v*(1+(s.r.vif?Math.min(.6,s.rv*.03):0))*(s.lent>0?.66:1)*(s.H<450?.82:s.H>900?1.12:1)}
  function sert(s){s.rv=0;s.combo=0;s.col=s.r.multi||1;s.tc=0;s.ba=[];for(var i=0;i<s.col;i++)s.ba.push({x:s.pal.x,y:py(s)-RB-8,vx:0,vy:0,colle:1,o:(i-(s.col-1)/2)*24,tr:[]})}
  function lance(s,p){var l=s.ba.filter(function(b){return b.colle});if(!l.length||s.t<.05)return false;l.forEach(function(b){b.colle=0;var a=-1.5708+(b.o/70)+(s.rnd()-.5)*.5,v=vit(s);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v});if(p)p.bruit(s,'lache');return true}
  function bris(s,b,p,sur){var i=s.br.indexOf(b);if(i<0)return;b.h1=1;if(b.k!=='m')s.sb=0;if(b.k==='m'){if(p.live&&!s.muet)Q.son(1100,900,.04,.05,'square');return}
    if(!sur)s.combo++;b.v--;if(b.v>0){if(p.live&&!s.muet)Q.son(420,360,.05,.09,'square');return}
    s.br.splice(i,1);s.nb++;var x=b.x+b.w/2,y=b.y+b.h/2,g=(b.k==='x'?20:10*b.v0)+Math.min(10,Math.max(0,s.combo-1))*5;s.pts+=g;K.eclats(s,x,y,b.c,7,190);if(s.combo>=4&&!sur)K.dit(s,x,y,'+'+g,CO.Y);
    if(p.live&&!s.muet){var f=330*Math.pow(1.07,Math.min(16,s.combo));Q.son(f,f*1.25,.07,.1,'triangle')}
    if(b.cad||s.r.cad&&s.rnd()<.04)s.bo.push({x:x,y:y,k:['multi','large','laser','lent','feu','vie'][Math.floor(s.rnd()*(s.r.inf?5:6))],t:0});
    if(b.k==='x'){p.bruit(s,'boum');p.secoue(s,5);K.eclats(s,x,y,CO.Y,18,360);s.br.filter(function(q){return Math.abs(q.cx-b.cx)<=1&&Math.abs(q.cy-b.cy)<=1}).forEach(function(q){if(q.k!=='m'){q.v=1;bris(s,q,p,1)}})}}
  function perd(s,p,w){s.perdu++;if(!s.r.inf)s.vies--;p.bruit(s,'rate');p.secoue(s,8);s.gl=0;s.laser=0;s.feu=0;s.lent=0;s.pal.w=s.lw;s.bo=[];s.tirs=[];if(s.vies<=0){s.fini=1;s.ok=0;s.raison=w;return}sert(s);s.tc=-.6}
  function prend(s,b,p){p.bruit(s,'bonus');var N={multi:'Trois balles',large:'Grande raquette',laser:'Laser',lent:'Ralenti',feu:'Balle de feu',vie:'Une vie'};K.dit(s,b.x,py(s)-40,N[b.k],'#fff');s.pts+=25;
    if(b.k==='multi'){var a=s.ba.filter(function(q){return !q.colle})[0];if(a)[-.35,.35].forEach(function(z){var c=Math.cos(z),n=Math.sin(z);s.ba.push({x:a.x,y:a.y,vx:a.vx*c-a.vy*n,vy:a.vx*n+a.vy*c,tr:[]})});else s.ba.push({x:s.pal.x,y:py(s)-17,colle:1,o:20,tr:[],vx:0,vy:0})}
    if(b.k==='large')s.gl=14;if(b.k==='laser')s.laser=9;if(b.k==='lent')s.lent=8;if(b.k==='feu')s.feu=6;if(b.k==='vie'){s.vies=Math.min(5,s.vies+1)}}
  /* le robot : il va où la première balle va tomber, avec une petite erreur, et vise une brique */
  function robot(s,dt){var y=py(s),b=null,m=1e9,B=s.bot;s.ba.forEach(function(q){if(q.colle){if(m>5){m=5;b=q}return}var t=q.vy>0?(y-q.y)/q.vy:9+(q.y/300);if(t<m){m=t;b=q}});if(!b)return {};
    if(b.colle)return {x:s.W/2+Math.sin(s.t*2)*120,f:s.tc>.5};
    if(s.bk!==s.rv+'/'+s.ba.length){s.bk=s.rv+'/'+s.ba.length;s.be=(Math.random()+Math.random()-1)*B.s*2.2;s.bv=(Math.random()-.5)*.8}
    var x=b.x+(b.vy>0?b.vx*(y-b.y)/b.vy:0),W=s.W-2*RB;if(b.vy>0){x-=RB;x=((x%(2*W))+2*W)%(2*W);if(x>W)x=2*W-x;x+=RB}else x=x*.5+s.W*.25;
    var bo=s.bo.filter(function(q){return q.y>s.H*.4&&(y-q.y)/170<m-.45})[0];if(bo)x=bo.x;else x+=s.be-s.bv*s.pal.w*.5;
    var t=s.tirs.filter(function(q){return y-q.y<150&&y-q.y>-10&&Math.abs(q.x-s.pal.x)<s.pal.w/2+18})[0];if(t&&m>.35)x=t.x+(s.pal.x>t.x?1:-1)*(s.pal.w/2+34);return {x:x,v:B.v||1}}
  function pas(s,dt,i,p){var r=s.r,y=py(s),k,n,q;if(s.bot)i=robot(s,dt);
    s.tc+=dt;s.sb+=dt;['gl','laser','lent','feu','inv'].forEach(function(z){if(s[z]>0)s[z]-=dt});
    s.pal.w+=((s.gl>0?s.lw*1.5:s.lw)-s.pal.w)*Math.min(1,dt*10);K.mene(s.pal,i,dt,s.bot?520+320*(i.v||1):760,s.pal.w/2,s.W);
    if(s.ba.some(function(b){return b.colle})&&s.tc>.25&&(i.f||s.tc>5))lance(s,p);
    /* le mur bouge */
    if(r.desc&&s.t>1){s.de+=dt;if(s.de>r.desc){s.de=0;s.br.forEach(function(b){b.cy++});p.bruit(s,'pose')}}
    var w=lb(s);s.br.forEach(function(b){var Y=TOP+b.cy*BH;b.y+=(Y-b.y)*Math.min(1,dt*9);if(r.mob)b.x=12+b.cx*w+Math.sin(s.t*.9+b.cy*1.3)*Math.min(10,w*.4);if(b.h1>0)b.h1-=dt*(r.nuit?.7:5)});
    if(r.desc&&s.br.some(function(b){return b.k!=='m'&&b.y+BH>y-46})){s.fini=!r.inf||undefined;s.ok=0;s.raison='Le mur est arrivé en bas';p.bruit(s,'boum');if(r.inf)mur(s);return}
    /* rien de cassé depuis longtemps : le métal cède */
    if(s.sb>18&&s.br.some(function(b){return b.k==='m'})){s.br=s.br.filter(function(b){if(b.k==='m')K.eclats(s,b.x+b.w/2,b.y+b.h/2,b.c,4,160);return b.k!=='m'});p.bruit(s,'casse');K.dit(s,s.W/2,s.H*.55,'Le métal cède','#fff')}
    /* les balles */
    for(k=s.ba.length-1;k>=0;k--){var b=s.ba[k];if(b.colle){b.x=s.pal.x+b.o;b.y=y-RB-8;continue}
      var v=vit(s),l=Math.hypot(b.vx,b.vy)||1;b.vx*=v/l;b.vy*=v/l;if(Math.abs(b.vy)<v*.22){b.vy=(b.vy<0?-1:1)*v*.24;b.vx=(b.vx<0?-1:1)*v*.97}
      n=Math.max(1,Math.ceil(v*dt/6));var h=dt/n;
      for(q=0;q<n;q++){b.x+=b.vx*h;b.y+=b.vy*h;if(b.x<RB){b.x=RB;b.vx=Math.abs(b.vx)}if(b.x>s.W-RB){b.x=s.W-RB;b.vx=-Math.abs(b.vx)}if(b.y<RB){b.y=RB;b.vy=Math.abs(b.vy)}
        touche(s,b,p);if(s.boss)frappe(s,b,p);
        if(b.vy>0&&b.y>y-RB-8&&b.y<y+10&&Math.abs(b.x-s.pal.x)<s.pal.w/2+RB){var o=cl((b.x-s.pal.x)/(s.pal.w/2)*.5+.5)*2-1,a=-1.5708+o*1.02;
          /* plus rien touché depuis longtemps : la raquette vise toute seule une brique */
          if(s.sb>4){var c=s.br.filter(function(z){return z.k!=='m'}),g=s.boss||c[Math.floor(s.rnd()*c.length)];if(g){a=Math.atan2((g.y+(g.h||0)/2)-b.y,g.x+(s.boss?0:g.w/2)-b.x);a=Math.max(-2.75,Math.min(-.4,a))}}
          b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.y=y-RB-8;s.rv++;s.combo=0;s.pc=1;p.bruit(s,'bande')}}
      b.tr.push([b.x,b.y]);if(b.tr.length>8)b.tr.shift();if(b.y>s.H+20)s.ba.splice(k,1)}
    if(s.pc>0)s.pc-=dt*6;
    /* bonus, lasers, tirs du robot */
    s.bo=s.bo.filter(function(z){z.y+=165*dt;z.t+=dt;if(z.y>y-16&&z.y<y+16&&Math.abs(z.x-s.pal.x)<s.pal.w/2+16){prend(s,z,p);return false}return z.y<s.H+20});
    if(s.laser>0){s.lt=(s.lt||0)-dt;if(s.lt<=0){s.lt=.3;s.las.push({x:s.pal.x-s.pal.w/2+8,y:y-12},{x:s.pal.x+s.pal.w/2-8,y:y-12});p.bruit(s,'rebond')}}
    s.las=s.las.filter(function(z){z.y-=720*dt;var t=s.br.filter(function(b){return z.x>b.x&&z.x<b.x+b.w&&z.y<b.y+b.h&&z.y>b.y-6})[0];if(t){bris(s,t,p,1);return false}if(s.boss&&Math.hypot(z.x-s.boss.x,z.y-s.boss.y)<s.boss.r){coup(s,p,.34);return false}return z.y>0});
    if(s.boss&&!s.fini)pasBoss(s,dt,p);
    if(s.fini)return;if(!s.ba.length){perd(s,p,'Plus de balles');return}
    if(!s.boss&&!reste(s)){if(r.sf){s.ec++;s.pts+=200;p.bruit(s,'or');K.dit(s,s.W/2,s.H*.5,'Écran fini, +200',CO.Y);if(r.sf===1)s.r.v=Math.min(720,s.r.v*1.05);mur(s);sert(s)}else{s.fini=1;s.ok=1}}}
  function touche(s,b,p){for(var i=0;i<s.br.length;i++){var z=s.br[i],nx=Math.max(z.x,Math.min(z.x+z.w,b.x)),ny=Math.max(z.y,Math.min(z.y+z.h,b.y)),dx=b.x-nx,dy=b.y-ny;if(dx*dx+dy*dy>=RB*RB)continue;
      if(!(s.feu>0&&z.k!=='m')){var ox=Math.min(b.x+RB-z.x,z.x+z.w-b.x+RB),oy=Math.min(b.y+RB-z.y,z.y+z.h-b.y+RB);if(ox<oy){var g=b.x<z.x+z.w/2?-1:1;b.vx=g*Math.abs(b.vx);b.x+=g*ox}else{var u=b.y<z.y+z.h/2?-1:1;b.vy=u*Math.abs(b.vy);b.y+=u*oy}}
      bris(s,z,p);return}}
  function frappe(s,b,p){var B=s.boss,dx=b.x-B.x,dy=b.y-B.y,d=Math.hypot(dx,dy),m=B.r+RB;if(d>=m)return;dx/=d||1;dy/=d||1;var v=b.vx*dx+b.vy*dy;if(v<0){b.vx-=2*v*dx;b.vy-=2*v*dy}b.x=B.x+dx*m;b.y=B.y+dy*m;if(B.h<=.4)coup(s,p,1)}
  function coup(s,p,n){var B=s.boss;B.pv-=n;B.h=1;s.sb=0;s.pts+=Math.round(50*n);p.bruit(s,'casse');K.eclats(s,B.x,B.y,CO.Y,10,260);if(B.pv<=.01){B.pv=0;s.fini=1;s.ok=1;s.pts+=500;K.eclats(s,B.x,B.y,CO.R,40,460);p.bruit(s,'boum');p.secoue(s,12)}}
  function pasBoss(s,dt,p){var B=s.boss,R=s.r.boss,y=py(s);B.t+=dt;if(B.h>0)B.h-=dt*3;var m=s.W/2-70;B.x=s.W/2+Math.sin(B.t*(.5+R.d*.35))*m;B.y=84+Math.sin(B.t*1.3)*16;B.at-=dt;
    if(B.at<=0){B.at=R.cad;var n=R.w>6?3:R.w>2?2:1;for(var i=0;i<n;i++){var c=n>1?(i-(n-1)/2)*.42:0,a=Math.atan2(y-B.y,(s.pal.x-B.x)*.55)+c;s.tirs.push({x:B.x,y:B.y+34,vx:Math.cos(a)*(210+R.d*90),vy:Math.sin(a)*(210+R.d*90)})}p.bruit(s,'tir')}
    s.tirs=s.tirs.filter(function(t){t.x+=t.vx*dt;t.y+=t.vy*dt;if(!(s.inv>0)&&t.y>y-12&&t.y<y+12&&Math.abs(t.x-s.pal.x)<s.pal.w/2+6){s.inv=1.6;s.perdu++;s.vies--;p.bruit(s,'rate');p.secoue(s,8);K.eclats(s,t.x,y,CO.R,16,260);if(s.vies<=0){s.fini=1;s.ok=0;s.raison='Plus de vies'}return false}return t.y<s.H+20&&t.x>-20&&t.x<s.W+20})}

  /* ---------- dessin ---------- */
  function brique(g,b,a){g.globalAlpha=a;var x=b.x+2,y=b.y+2,w=b.w-4,h=b.h-4,c=b.k==='m'?'#8d96a5':b.k==='x'?'#2a2522':b.c;box(g,x,y,w,h,5,b.h1>0&&b.k!=='x'?Q.nuance(c,cl(b.h1)*.6):c);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+5,y+3,w-10,3);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+4,y+h-5,w-8,3);
    var mx=x+w/2,my=y+h/2;if(b.k==='x'){circ(g,mx,my+1,7,CO.R);g.fillStyle=CO.Y;g.fillRect(mx+4,my-9,4,4)}if(b.k==='m'){circ(g,x+7,my,2.5,'#5b6270');circ(g,x+w-7,my,2.5,'#5b6270')}if(b.v>1){box(g,x+4,y+4,w-8,h-8,3,'rgba(255,255,255,.62)');if(b.v>2)box(g,x+9,y+8,w-18,h-16,2,c)}else if(b.v0>1){g.strokeStyle='rgba(20,18,16,.6)';g.lineWidth=2;g.beginPath();g.moveTo(mx-9,y+2);g.lineTo(mx-2,my);g.lineTo(mx-7,y+h-2);g.moveTo(mx-2,my);g.lineTo(mx+9,my+3);g.stroke()}
    if(b.cad&&b.v<2){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x+1,my-2,w-2,4);g.fillRect(mx-2.5,y,5,h);g.beginPath();g.ellipse(mx-6,my-4,5.500,3.500,.5,0,7);g.ellipse(mx+6,my-4,5.500,3.500,-.5,0,7);g.fill();circ(g,mx,my-1,3,CO.R)}g.globalAlpha=1}
  var BC={multi:'#3fb8ff',large:'#47d18c',laser:'#ff5a47',lent:'#a884ff',feu:'#ff9a3d',vie:'#ff7ac0'};
  function picto(g,k,x,y){g.fillStyle='#fff';if(k==='multi'){circ(g,x-6,y+3,3.5,'#fff');circ(g,x+6,y+3,3.5,'#fff');circ(g,x,y-5,3.5,'#fff')}else if(k==='large'){g.fillRect(x-9,y-2,18,5);g.beginPath();g.moveTo(x-12,y);g.lineTo(x-6,y-6);g.lineTo(x-6,y+6);g.moveTo(x+12,y);g.lineTo(x+6,y-6);g.lineTo(x+6,y+6);g.fill()}else if(k==='laser'){g.fillRect(x-6,y-8,3,16);g.fillRect(x+3,y-8,3,16)}else if(k==='lent'){g.beginPath();g.moveTo(x-6,y-8);g.lineTo(x+6,y-8);g.lineTo(x-6,y+8);g.lineTo(x+6,y+8);g.fill()}else if(k==='feu'){g.beginPath();g.moveTo(x,y-10);g.quadraticCurveTo(x+9,y,x+5,y+6);g.quadraticCurveTo(x,y+11,x-5,y+6);g.quadraticCurveTo(x-9,y,x,y-10);g.fill()}else Q.coeur(g,x,y,8,'#fff')}
  function robotBoss(g,B,R,t,W){var c=COU[R.w%8],h=cl(B.h),x=B.x+(h?Math.sin(t*70)*4*h:0),y=B.y;g.save();g.translate(x,y);box(g,-4,-B.r-14,8,18,2,'#5b6270');circ(g,0,-B.r-14,7,Math.sin(t*6)>0?CO.R:'#7a2a20');box(g,-B.r-9,-14,14,30,4,'#5b6270');box(g,B.r-5,-14,14,30,4,'#5b6270');box(g,-B.r+3,-B.r+5,B.r*2-6,B.r*2-10,[22,16,12,8,5][R.w%5],h>.5?'#fff':c);box(g,-32,-24,64,28,6,'#141210');var e=Math.sin(t*1.3)*4;[-15,15].forEach(function(q){box(g,q-7+e,B.at!=null&&B.at<.4?-18:-20,14,B.at<.4?8:18,3,B.at<.4?CO.R:'#ffe08a')});for(var i=-2;i<3;i++)box(g,i*9-3,14,6,12,1,'#141210');g.restore();
    var w=220,bx=W/2;box(g,bx-w/2,8,w,12,5,'rgba(0,0,0,.5)');box(g,bx-w/2+2,10,Math.max(0,(w-4)*B.pv/B.pm),8,3,CO.R)}
  function peint(g,s,p){var y=py(s),r=s.r,i;if(r.desc){g.fillStyle='rgba(255,90,71,'+(.25+.15*Math.sin(s.t*4))+')';for(i=0;i<s.W;i+=30)g.fillRect(i,y-46,16,3)}
    s.br.forEach(function(b){var a=1;if(r.nuit&&!s.fini){a=.05;s.ba.forEach(function(q){a=Math.max(a,cl(1.35-Math.hypot(q.x-b.x-b.w/2,q.y-b.y-b.h/2)/150))});a=Math.max(a,cl(b.h1),s.t<1?1-s.t:0,s.ba[0]&&s.ba[0].colle?.5:0)}if(a>.03)brique(g,b,a)});
    if(s.boss&&(s.boss.pv>0||Math.random()<.5))robotBoss(g,s.boss,r.boss,s.t,s.W);
    s.las.forEach(function(z){box(g,z.x-2,z.y-12,4,16,2,'#ff8a7a')});s.tirs.forEach(function(t){circ(g,t.x,t.y,9,'rgba(255,90,71,.35)');circ(g,t.x,t.y,6,CO.R);circ(g,t.x,t.y,2.5,'#fff')});
    s.bo.forEach(function(b){var z=Math.sin(b.t*6)*1.5;circ(g,b.x,b.y,17+z,'rgba(0,0,0,.35)');circ(g,b.x,b.y,15+z,BC[b.k]);picto(g,b.k,b.x,b.y)});
    var x=s.pal.x,w=s.pal.w,e=Math.max(0,s.pc||0)*4;if(!(s.inv>0&&Math.floor(s.t*12)%2)){box(g,x-w/2,y-8+e,w,16,8,s.laser>0?CO.R:'#f1ece2');box(g,x-w/2+4,y-5+e,w-8,4,2,'#fff');box(g,x-w/2,y-8+e,14,16,7,p.c);box(g,x+w/2-14,y-8+e,14,16,7,p.c)}
    s.ba.forEach(function(b){var c=s.feu>0?'#ff9a3d':'#fff';b.tr.forEach(function(t,i){g.globalAlpha=.04+i*.05;circ(g,t[0],t[1],RB*(.4+i*.07),c)});g.globalAlpha=1;circ(g,b.x,b.y,RB,c);if(s.feu>0)circ(g,b.x,b.y,5,'#fff')})}
  var G={mondes:WO,pas:pas,peint:peint,score:function(s){return s.r.boss?s.pts:s.nb+(s.r.but?' / '+s.tot:'')},fin:function(s){return Q.fr(s.pts)+' points'},etat:function(s){return s.r.sf?s.r.tmax&&!s.r.sal?s.nb+' brique'+(s.nb>1?'s':''):Q.fr(s.pts):s.boss?Math.ceil(s.boss.pv)+' / '+s.boss.pm:reste(s)+' brique'+(reste(s)>1?'s':'')}};

  /* ---------- parties ---------- */
  var A,film={},CM=K.commandes(),MI={exp:['Feu d\'artifice',{exp:.32},'#a5301c'],desc:['Le mur qui descend',{desc:7},'#3f7fae'],nuit:['Dans le noir',{nuit:1},'#4a42a0'],multi:['Trois balles',{multi:3},'#1c7f96']};
  function reglesD(d,x){return Object.assign({v:DIF[d].v,lar:DIF[d].l,cad:.07,dur:d*.12},x)}
  function cle(k,d){return k+(d?'-'+DIF[d].id:'')}
  function rec(k,d){var b=PP.store('ag-bricks-'+cle(k,d));return b?Q.fr(b)+(k==='minute'?' brique'+(b>1?'s':''):' points'):''}
  function mk(o,l,live){return K.mk(o,l.map(function(x){return neuf(l.length,live,x.r,{n:x.n,bot:x.bot})}),G)}
  function fait(q,x,live){var d=A?A.diff():0,D=DIF[d],B=live?null:{s:8,v:1.5};
    if(q==='niveau')return mk({regle:x.boss?REG.boss:REG[x.q]},[{r:Object.assign({},x.r),bot:B}],live);
    if(q==='menu'){film.i=(film.i||0)+1;var w=(Math.floor(Math.min(NB-1,A?A.etoiles().length:0)/PM)+film.i-1)%WO.length,R=Object.assign({v:430,lar:140,cad:.12,sf:2,inf:1,des:(film.i*5+2)%DE.length},WO[w].r);delete R.nuit;delete R.desc;return mk({c:WO[w].c},[{r:R,bot:B}],live)}
    if(q==='mini'){var m=MI[x];return mk({c:m[2],titre:m[0],regle:x==='multi'?'Trois balles en même temps, garde-en au moins une':REG[x],rec:rec(x,d)},[{r:reglesD(d,Object.assign({sf:1},m[1],live?{}:{inf:1})),bot:B}],live)}
    var c=WO[[0,2,4,6,9][Math.floor(Math.random()*5)]].c,g=1+Math.floor(Math.random()*1e6),du=reglesD(d,{inf:1,but:1,g:g,des:g%5+2});
    if(x==='pts')return mk({c:c,titre:'Classique',regle:'Des murs à l\'infini, tu as 3 vies',rec:rec('pts',d)},[{r:reglesD(d,{sf:1})}],live);
    if(x==='minute')return mk({c:c,titre:'Une minute',regle:'Casse un maximum de briques en une minute'},[{r:reglesD(d,{sf:2,inf:1,tmax:60})}],live);
    if(x==='bot')return mk({c:D.c,titre:Q.BOT[d],regle:'Le premier qui casse tout son mur gagne'},[{r:du,n:'Toi'},{r:Object.assign({},du),n:Q.BOT[d],bot:{s:[42,30,18,8][d],v:[.4,.8,1.2,1.6][d]}}],live);
    return mk({c:c,duo:1,loc:[0,1],titre:'2 joueurs',regle:'Le premier qui casse tout son mur gagne'},[{r:du,n:'Joueur 1'},{r:Object.assign({},du),n:'Joueur 2'}],live)}
  function bilan(C,p,q,k){var s=p.ch[0],d=A.diff(),v;if(s.nb)Q.gagne(Math.min(20,Math.floor(s.nb/12)),'briques cassées');
    if(p.duo)return {t:'Joueur '+(p.ga+1)+' gagne !',h:Q.stats([[p.ch[0].nb,'joueur 1'],[p.ch[1].nb,'joueur 2']]),b:'Revanche',ok:true};
    if(k==='bot'){v=T.victoire(C,'bot',DIF[d],d,p.ok,'Casse-Briques');return {t:p.ok?'Tu bats '+Q.BOT[d]+' !':Q.BOT[d]+' gagne',h:Q.stats([[s.nb+' – '+p.ch[1].nb,'briques'],v]),b:'Revanche',ok:p.ok,v:p.ok}}
    var n=k==='minute'?s.nb:s.pts,nb=n>0&&C.best(cle(k,d),n);return {t:k==='minute'?n+' brique'+(n>1?'s':'')+' !':Q.fr(n)+' points !',h:Q.stats([[s.nb,'briques'],[s.ec,s.ec>1?'murs finis':'mur fini']])+Q.record(nb,rec(k,d)||'—'),ok:!!nb,v:s.ec>=3}}
  var SV='<svg viewBox="0 0 64 34" aria-hidden="true">';
  A=T.jeu({id:'bricks',nom:'Casse-Briques Néon',px:'cb',dif:DIF,pm:PM,mondes:WO.map(function(w){return {n:w.n,c:w.c,s:w.s,t:w.t}}),niveau:niveau,cols:4,debout:[560,980],avance:70,avanceN:80,
    cartes:[{k:'pts',n:'Classique',d:'Des murs à l\'infini, 3 vies',ico:K.ic('ic-cb','<path d="M2 3h8v5H2zM12 3h8v5h-8zM22 3h8v5h-8zM2 10h8v5H2zM22 10h8v5h-8z"/><rect class="p" x="9" y="24" width="14" height="3.500" rx="1.700"/><circle class="b" cx="16" cy="19" r="2.600"/>')},{k:'minute',n:'Une minute',d:'Un maximum de briques',ico:K.ICO.minute},{k:'bot',n:'Contre le robot',d:'Le premier qui finit son mur',ico:Q.ICO.bot},{k:'duo',n:'2 joueurs',d:'Même écran, chacun son mur',ico:Q.ICO.duo}],
    recs:function(C){var d=A?A.diff():0,h=rec('pts',d),m=rec('minute',d);return {pts:h?'Record : '+h:'',minute:m?'Record : '+m:'',bot:T.vic(C,'bot',DIF[d])||'Face à '+Q.BOT[d]}},
    titre:'Mini-jeux',minis:[{k:'exp',n:'Feu d\'artifice',d:'Une brique sur trois est une bombe'},{k:'desc',n:'Le mur qui descend',d:'Casse-le avant qu\'il arrive en bas'},{k:'nuit',n:'Dans le noir',d:'Seule la balle éclaire les briques'},{k:'multi',n:'Trois balles',d:'Trois balles à renvoyer en même temps'}],
    rec:function(C,k){var r=rec(k,A.diff());return r?'Record : '+r:'Pas encore joué'},
    regle:'<p>Ta raquette suit la souris ou le doigt. Clique, touche l\'écran ou appuie sur Espace pour lancer la balle, puis renvoie-la pour casser toutes les briques. Si elle tombe, tu perds une vie.</p><p>Le bord de la raquette envoie la balle de côté, le milieu l\'envoie tout droit. Plus tu casses de briques sans toucher la raquette, plus elles rapportent. Les cadeaux donnent trois balles, une grande raquette, un laser, un ralenti, une balle de feu ou une vie.</p><p class="av-k">À plusieurs : ouvrez un salon dans l\'onglet Salon, puis lancez Casse-Briques Néon. On joue de 2 à 8, chacun son mur, en même temps.</p>',
    fait:fait,bilan:bilan,entree:CM.entree,vide:CM.vide,pointe:function(p,t,x,y,e,C){CM.pointe(p,t,x,y,e,C)},
    etoiles:function(p){var n=p.ch[0].perdu;return n?n>1?1:2:3},
    stats:function(p){var s=p.ch[0];return [[Q.fr(s.pts),'points'],[s.nb,'briques'],[s.perdu,s.perdu>1?'vies perdues':'vie perdue']]},
    rate:function(p){var s=p.ch[0];return p.L.boss?'Il lui restait '+Math.ceil(s.boss.pv)+' points de vie':s.raison==='Le mur est arrivé en bas'?s.raison:'Il restait '+reste(s)+' briques'},
    touches:function(p){return p.duo?'Joueur 1 : <kbd>Q</kbd><kbd>D</kbd> et <kbd>Espace</kbd> · joueur 2 : <kbd>←</kbd><kbd>→</kbd> et <kbd>Entrée</kbd> · au doigt, chacun son mur':'La souris, le doigt ou <kbd>←</kbd><kbd>→</kbd> : bouger · clic ou <kbd>Espace</kbd> : lancer la balle'},
    salon:{titre:'Casse-Briques entre potes',modes:{points:['Aux points','90 secondes, le meilleur score gagne',SV+'<path class="a" d="M4 4h16v7H4z"/><path class="b" d="M24 4h16v7H24z"/><path class="c" d="M44 4h16v7H44zM4 14h16v7H4z"/><circle class="b d" cx="34" cy="20" r="4"/><path class="a" d="M22 28h22v5H22z"/></svg>'],course:['Course','Le même mur, le premier qui le finit gagne',SV+'<path class="c" d="M4 2h12v30H4z"/><path class="a" d="M26 12h12v20H26z"/><path class="b d" d="M48 22h12v10H48z"/></svg>'],
        bombes:['Feu d\'artifice','90 secondes avec des bombes partout',SV+'<circle class="a" cx="30" cy="20" r="12"/><path class="b d" d="M38 4h6v8h-6z"/></svg>'],noir:['Dans le noir','90 secondes, la balle éclaire les briques',SV+'<path class="c" d="M4 4h16v7H4zM24 4h16v7H24zM44 4h16v7H44z" opacity=".4"/><circle class="b d" cx="32" cy="22" r="9"/></svg>']},
      opts:[{k:'N',l:'Manches',v:[[1,'1'],[3,'3'],[5,'5']]},{k:'d',l:'Vitesse',v:DIF.map(function(D,i){return [i,D.n]})}],reg:{m:'points',N:3,d:1}},
    sm:Object.assign({max:8,fait:function(m){var c=m.R.m==='course',r=reglesD(m.R.d,{inf:1,g:m.g,sal:1});if(c){r.des=m.g;r.tmax=180;r.but=1}else{r.sf=2;r.tmax=90}if(m.R.m==='bombes')r.exp=.25;if(m.R.m==='noir')r.nuit=1;return mk({regle:c?'Le premier qui casse tout son mur gagne la manche':'Le meilleur score gagne la manche'},[{r:r}],true)}},K.sm)});
})();
