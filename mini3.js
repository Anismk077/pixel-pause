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

})();
