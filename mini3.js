/* Pixel Pause — mini-jeux, lot 3 */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}
  function act(k){return k==='Space'||k==='Enter'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'}

  /* ===== 37. BOUCLIER : protège les villes ===== */
  PP.mini({id:'mjbouclier',intro:'Des missiles tombent sur tes 6 villes. Clique pour faire exploser un bouclier sur leur chemin. Tes tirs sont limités par vague.',keys:'Clic ou toucher pour tirer',
    init:function(S){S.city=[0,1,2,3,4,5].map(function(i){return {x:100+i*150+(i>2?60:0),alive:true}});S.m=[];S.ex=[];S.sh=[];S.wave=0;S.left=0;S.ammo=0;S.wt=1},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Vague <b>'+S.wave+'</b></span><span>Tirs <b>'+S.ammo+'</b></span>'},
    step:function(S,C,dt){if(S.left<=0&&!S.m.length){S.wt-=dt;if(S.wt<=0){S.wave++;S.left=6+S.wave*3;S.ammo=S.left+6;S.wt=2;S.sp=0;if(S.wave>1){var bon=S.city.filter(function(c){return c.alive}).length*25;S.add(bon);S.C.pop('Vague '+S.wave)}}}
      S.sp-=dt;if(S.left>0&&S.sp<=0){S.sp=Math.max(.25,1.2-S.wave*.1);S.left--;var alive=S.city.filter(function(c){return c.alive}),t=alive.length?K.pick(alive).x:K.rnd(W);var x=K.rnd(0,W);S.m.push({x0:x,y0:0,x:x,y:0,tx:t,ty:500,v:40+S.wave*10})}
      S.sh=S.sh.filter(function(s){var dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy),st=700*dt;if(d<st){S.ex.push({x:s.tx,y:s.ty,r:0,t:0});K.sfx('hit');return false}s.x+=dx/d*st;s.y+=dy/d*st;return true});
      S.ex=S.ex.filter(function(e){e.t+=dt;e.r=Math.sin(Math.min(1,e.t/1)*Math.PI)*55;return e.t<1});
      S.m=S.m.filter(function(m){var dx=m.tx-m.x0,dy=m.ty-m.y0,d=Math.hypot(dx,dy);m.x+=dx/d*m.v*dt;m.y+=dy/d*m.v*dt;
        if(S.ex.some(function(e){return K.dist(e.x,e.y,m.x,m.y)<e.r})){S.add(25);K.burst(S,m.x,m.y,ORA,10);return false}
        if(m.y>=m.ty){S.city.forEach(function(c){if(Math.abs(c.x-m.x)<40&&c.alive){c.alive=false;K.burst(S,c.x,500,RED,30,250);K.sfx('crash');C.shake(8)}});if(!S.city.some(function(c){return c.alive}))S.end('Toutes les villes sont tombées. Vague <b>'+S.wave+'</b> · score <b>'+S.score+'</b>');return false}return true})},
    mouse:function(S,t,x,y){if(t!=='down'||S.ammo<=0||y>470)return;S.ammo--;S.sh.push({x:W/2,y:500,tx:x,ty:y});K.sfx('shoot')},
    draw:function(S,g){K.bg(g,'#141428');K.box(g,0,500,W,40,'#4a3a2a');S.city.forEach(function(c){if(c.alive){K.box(g,c.x-30,470,20,30,BLU,INK,2);K.box(g,c.x-8,455,18,45,'#5a8ac4',INK,2);K.box(g,c.x+12,475,18,25,BLU,INK,2)}else K.box(g,c.x-30,490,60,10,'#3a3020')});
      K.box(g,W/2-30,480,60,22,'#8a8378',INK,3,8);S.m.forEach(function(m){K.line(g,m.x0,m.y0,m.x,m.y,'rgba(226,54,27,.6)',2);K.circ(g,m.x,m.y,4,'#fff')});S.sh.forEach(function(s){K.circ(g,s.x,s.y,4,GRN);K.line(g,s.tx-6,s.ty-6,s.tx+6,s.ty+6,GRN,2);K.line(g,s.tx+6,s.ty-6,s.tx-6,s.ty+6,GRN,2)});
      S.ex.forEach(function(e){K.circ(g,e.x,e.y,e.r,'rgba(243,198,35,.7)','#fff',2)})}});

  /* ===== 38. TRAVERSÉE : route et rivière ===== */
  var LANES=[{t:'s'},{t:'r',v:120,n:3,w:60},{t:'r',v:-180,n:2,w:90},{t:'r',v:90,n:3,w:60},{t:'r',v:-240,n:2,w:70},{t:'s'},{t:'w',v:80,n:3,w:160},{t:'w',v:-110,n:2,w:200},{t:'w',v:140,n:3,w:130},{t:'w',v:-90,n:2,w:220},{t:'g'}];
  function tlv(S){S.r=0;S.c=7;S.L=LANES.map(function(l,i){var o={t:l.t,v:(l.v||0)*(1+S.lv*.15),it:[]};for(var k=0;k<(l.n||0);k++)o.it.push({x:k*W/(l.n)+K.rnd(0,80),w:l.w});return o})}
  PP.mini({id:'mjtraversee',intro:'Traverse la route puis la rivière (saute sur les troncs) pour atteindre l\'herbe en haut. 3 vies. Chaque traversée accélère tout.',keys:'Flèches / ZQSD, ou clic au-dessus/dessous/à côté de toi',
    init:function(S){S.lv=0;S.life=3;tlv(S)},
    hud:function(S){return '<span>Traversées <b>'+S.lv+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var cw=W/15,row=S.L[S.r];S.L.forEach(function(l){l.it.forEach(function(it){it.x+=l.v*dt;if(l.v>0&&it.x>W)it.x-=W+it.w;if(l.v<0&&it.x<-it.w)it.x+=W+it.w})});
      var px=S.c*cw+cw/2;if(row.t==='r'&&row.it.some(function(it){return px>it.x-14&&px<it.x+it.w+14}))tdie(S,'Écrasé !');
      if(row.t==='w'){var on=row.it.find(function(it){return px>it.x&&px<it.x+it.w});if(!on)tdie(S,'Plouf !');else{S.c+=row.v*dt/cw;if(S.c<0||S.c>14)tdie(S,'Emporté !')}}},
    key:function(S,k,down){if(!down)return;var d={ArrowUp:[1,0],KeyW:[1,0],KeyZ:[1,0],ArrowDown:[-1,0],KeyS:[-1,0],ArrowLeft:[0,-1],KeyA:[0,-1],KeyQ:[0,-1],ArrowRight:[0,1],KeyD:[0,1]}[k];if(d)tmove(S,d)},
    mouse:function(S,t,x,y){if(t!=='down')return;var cw=W/15,py=H-(S.r+.5)*(H/11),px=S.c*cw+cw/2,dx=x-px,dy=y-py;if(Math.abs(dx)>Math.abs(dy))tmove(S,[0,dx>0?1:-1]);else tmove(S,[dy<0?1:-1,0])},
    draw:function(S,g){var rh=H/11,cw=W/15;S.L.forEach(function(l,i){var y=H-(i+1)*rh;K.box(g,0,y,W,rh+1,l.t==='r'?'#4a4540':l.t==='w'?'#3a8cc4':l.t==='g'?'#6c9a4a':'#c8b89a');if(l.t==='r')for(var x=0;x<W;x+=60)K.line(g,x,y+rh/2,x+30,y+rh/2,'rgba(241,236,226,.4)',2);
      l.it.forEach(function(it){if(l.t==='r'){K.box(g,it.x,y+6,it.w,rh-12,l.v>0?RED:YEL,INK,2,8);K.box(g,it.x+(l.v>0?it.w-18:6),y+10,12,rh-20,'#a9d6ef')}else if(l.t==='w'){K.box(g,it.x,y+6,it.w,rh-12,'#8a5a3a',INK,2,10)}})});
      var px=S.c*cw+cw/2,py=H-(S.r+.5)*rh;K.circ(g,px,py,15,GRN,INK,3);K.circ(g,px-6,py-8,4,'#fff',INK,1);K.circ(g,px+6,py-8,4,'#fff',INK,1)}});
  function tmove(S,d){S.r=K.clamp(S.r+d[0],0,10);S.c=K.clamp(Math.round(S.c)+d[1],0,14);if(d[0]>0)S.add(10);K.sfx('ui');if(S.r===10){S.lv++;S.add(100);K.sfx('win');S.C.pop('Traversée '+S.lv+' !');tlv(S)}}
  function tdie(S,m){S.life--;K.sfx('crash');S.C.shake(8);S.C.pop(m,'#e2361b');if(S.life<=0){S.end('Traversées <b>'+S.lv+'</b> · score <b>'+S.score+'</b>');return}S.r=0;S.c=7}

  /* ===== 40. INONDATION : une seule couleur ===== */
  var FC=[RED,YEL,GRN,BLU,PUR,ORA];
  function fnew(S){S.n=12;S.g=[];for(var i=0;i<144;i++)S.g.push(K.ri(0,5));S.mv=0;S.max=22;fgrow(S)}
  function fgrow(S){var c=S.g[0],seen={0:1},st=[0];while(st.length){var i=st.pop(),r=Math.floor(i/12),cc=i%12;[[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]].forEach(function(p){if(p[0]<0||p[0]>11||p[1]<0||p[1]>11)return;var j=p[0]*12+p[1];if(!seen[j]&&S.g[j]===c){seen[j]=1;st.push(j)}})}S.own=seen;return Object.keys(seen).length}
  PP.mini({id:'mjinondation',intro:'Pars du coin en haut à gauche. Choisis une couleur : ta zone prend cette couleur et avale les cases voisines de la même couleur. Remplis toute la grille en 22 coups maximum. Le score compte les grilles réussies d\'affilée.',keys:'Clic sur une couleur (ou sur la grille) · <kbd>1</kbd> à <kbd>6</kbd>',
    init:function(S){fnew(S)},
    hud:function(S){return '<span>Grilles <b>'+S.score+'</b></span><span>Coups <b>'+S.mv+' / '+S.max+'</b></span>'},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-6])$/.exec(k);if(down&&m)fpick(S,+m[2]-1)},
    mouse:function(S,t,x,y){if(t!=='down')return;if(x>700){var i=Math.floor((y-40)/76);if(i>=0&&i<6)fpick(S,i)}else{var c=Math.floor((x-200)/40),r=Math.floor((y-30)/40);if(c>=0&&c<12&&r>=0&&r<12)fpick(S,S.g[r*12+c])}},
    draw:function(S,g){K.bg(g,'#2b2622');S.g.forEach(function(v,i){K.box(g,200+(i%12)*40,30+Math.floor(i/12)*40,40,40,FC[v])});K.box(g,200,30,480,480,null,CR,3);FC.forEach(function(c,i){K.box(g,730,46+i*76,150,64,c,CR,3,10);K.mono(g,String(i+1),750,78+i*76,16,INK)})}});
  function fpick(S,c){if(c===S.g[0])return;Object.keys(S.own).forEach(function(i){S.g[i]=c});S.mv++;K.sfx('ui');var n=fgrow(S);if(n===144){S.add(1);S.C.win();K.sfx('win');S.C.pop('Grille remplie !');fnew(S)}else if(S.mv>=S.max)S.end('Plus de coups ! Grilles réussies : <b>'+S.score+'</b>')}


  /* ===== 43. RYTHME : 4 colonnes ===== */
  var RK=['KeyD','KeyF','KeyJ','KeyK'],RC=[RED,YEL,GRN,BLU];
  PP.mini({id:'mjrythme',intro:'Les notes descendent dans 4 colonnes. Appuie sur la bonne touche quand elles passent sur la ligne. 10 notes ratées et c\'est fini.',keys:'<kbd>D</kbd> <kbd>F</kbd> <kbd>J</kbd> <kbd>K</kbd> (ou <kbd>←</kbd><kbd>↓</kbd><kbd>↑</kbd><kbd>→</kbd>), ou toucher les colonnes',
    init:function(S){S.n=[];S.sp=1;S.miss=0;S.combo=0;S.lit=[0,0,0,0];S.msg='';S.mt=0;S.beat=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Combo <b>x'+S.combo+'</b></span><span>Ratées <b>'+S.miss+' / 10</b></span>'},
    step:function(S,C,dt){var v=260+S.t*3;S.sp-=dt;if(S.sp<=0){var bpm=Math.min(220,100+S.t*1.5);S.sp=60/bpm*K.pick([1,1,.5,2]);S.n.push({c:K.ri(0,3),y:-20});if(Math.random()<Math.min(.25,S.t/200))S.n.push({c:K.ri(0,3),y:-20});K.sfx('tick')}
      S.n=S.n.filter(function(n){n.y+=v*dt;if(n.y>480+40){S.miss++;S.combo=0;S.msg='Raté';S.mt=.4;if(S.miss>=10)S.end();return false}return !n.done});S.lit=S.lit.map(function(l){return Math.max(0,l-dt)});if(S.mt>0)S.mt-=dt},
    key:function(S,k,down){if(!down)return;var i=RK.indexOf(k);if(i<0)i=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(k);if(i>=0)rhit(S,i)},
    mouse:function(S,t,x){if(t==='down')rhit(S,K.clamp(Math.floor((x-W/2+200)/100),0,3))},
    draw:function(S,g){K.bg(g,INK);for(var i=0;i<4;i++){var x=W/2-200+i*100;K.box(g,x,0,100,H,i%2?'#1c1a18':'#211e1b');if(S.lit[i]>0){g.globalAlpha=S.lit[i]*3;K.box(g,x,0,100,H,RC[i]);g.globalAlpha=1}K.circ(g,x+50,480,34,null,RC[i],4);K.mono(g,['D','F','J','K'][i],x+50,480,18,CR)}
      S.n.forEach(function(n){K.circ(g,W/2-150+n.c*100,n.y,30,RC[n.c],CR,3)});if(S.mt>0)K.txt(g,S.msg,W/2+330,240,44,S.msg==='Parfait'?YEL:S.msg==='Raté'?RED:CR)}});
  function rhit(S,i){S.lit[i]=.25;var best=null,bd=60;S.n.forEach(function(n){if(n.c===i&&!n.done){var d=Math.abs(n.y-480);if(d<bd){bd=d;best=n}}});if(!best){S.combo=0;return}best.done=true;S.combo++;var p=bd<15?3:bd<35?2:1;S.add(p*10*Math.min(4,1+Math.floor(S.combo/10)));S.msg=p===3?'Parfait':p===2?'Bien':'Ok';S.mt=.4;K.burst(S,W/2-150+i*100,480,RC[i],8)}

  /* ===== 44. ALUNISSAGE ===== */
  function anew(S){S.s={x:K.rnd(120,W-120),y:60,vx:K.rnd(-40,40),vy:0,a:0,fuel:100};S.terr=[];var y=420;for(var i=0;i<=24;i++){S.terr.push(y);y=K.clamp(y+K.rnd(-60,60),300,510)}S.pad=K.ri(2,20);var pw=Math.max(1,3-Math.floor(S.lv/3));for(var k=0;k<=pw;k++)S.terr[S.pad+k]=S.terr[S.pad];S.pw=pw}
  PP.mini({id:'mjalunissage',intro:'Pose le module doucement sur la plateforme jaune : vitesse faible et bien droit. Le carburant est limité.',keys:'<kbd>↑</kbd> ou <kbd>Espace</kbd> : moteur · <kbd>←</kbd><kbd>→</kbd> : pivoter',
    init:function(S){S.lv=0;anew(S)},
    hud:function(S){var s=S.s;return '<span>Posés <b>'+S.lv+'</b></span><span>Carburant <b>'+Math.round(s.fuel)+'</b></span><span>Vitesse <b>'+Math.round(Math.hypot(s.vx,s.vy))+'</b></span>'},
    step:function(S,C,dt){var s=S.s;s.a=K.clamp(s.a+lr(C)*2.5*dt,-1.4,1.4);var th=(C.keys.ArrowUp||C.keys.Space||C.keys.KeyW||C.keys.KeyZ)&&s.fuel>0;s.th=th;if(th){s.vx+=Math.sin(s.a)*160*dt;s.vy-=Math.cos(s.a)*160*dt;s.fuel-=12*dt}s.vy+=60*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<0||s.x>W)s.vx=-s.vx,s.x=K.clamp(s.x,0,W);
      var seg=W/24,i=Math.floor(s.x/seg),f=(s.x-i*seg)/seg,gy=S.terr[i]+(S.terr[Math.min(24,i+1)]-S.terr[i])*f;if(s.y+14>=gy){var onPad=i>=S.pad&&i<S.pad+S.pw,sp=Math.hypot(s.vx,s.vy);
        if(onPad&&sp<45&&Math.abs(s.a)<.25){S.lv++;S.add(100+Math.round(s.fuel*2));K.sfx('win');S.C.pop('Posé !');anew(S)}else{K.burst(S,s.x,gy,ORA,40,300);K.sfx('crash');C.shake(10);S.end(onPad?'Trop vite ou trop penché ! Posés : <b>'+S.lv+'</b> · score <b>'+S.score+'</b>':'Pas sur la plateforme ! Posés : <b>'+S.lv+'</b> · score <b>'+S.score+'</b>')}}},
    draw:function(S,g){K.bg(g,'#0e0d12');for(var i=0;i<50;i++){g.fillStyle='rgba(241,236,226,.6)';g.fillRect((i*197)%W,(i*83)%300,2,2)}var seg=W/24;g.beginPath();g.moveTo(0,H);S.terr.forEach(function(y,i){g.lineTo(i*seg,y)});g.lineTo(W,H);g.closePath();g.fillStyle='#4a4540';g.fill();g.strokeStyle=CR;g.lineWidth=2;g.stroke();
      K.box(g,S.pad*seg,S.terr[S.pad]-4,S.pw*seg,8,YEL,INK,2);var s=S.s;g.save();g.translate(s.x,s.y);g.rotate(s.a);if(s.th){g.beginPath();g.moveTo(-6,12);g.lineTo(0,26+Math.random()*10);g.lineTo(6,12);g.fillStyle=ORA;g.fill()}K.box(g,-12,-14,24,22,'#d0d0d0',INK,2,6);K.circ(g,0,-6,5,BLU);K.line(g,-10,8,-16,16,CR,2);K.line(g,10,8,16,16,CR,2);g.restore()}});

})();
