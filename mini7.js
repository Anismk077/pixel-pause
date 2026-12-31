/* Pixel Pause — mini-jeux, lot 7 : action */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY,PAPER=K.PAPER;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}
  function act(k){return k==='Space'||k==='Enter'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'}
  function star(g,x,y,r,c){g.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}
  function inB(x,y,b){return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]}

  /* ===== 93. INVASION ===== */
  function iwave(S){S.al=[];for(var r=0;r<4;r++)for(var c=0;c<9;c++)S.al.push({x:150+c*70,y:70+r*50,t:r});S.dir=1;S.wv++;S.vx=40+S.wv*12}
  PP.mini({id:'mjinvasion',intro:'Des vaisseaux descendent en rangs serrés. Tire-leur dessus avant qu\'ils n\'arrivent en bas, abrite-toi derrière les blocs. Plus il en reste peu, plus ils vont vite. 3 vies.',keys:'<kbd>←</kbd> <kbd>→</kbd> ou souris · <kbd>Espace</kbd> ou clic : tirer',
    init:function(S){S.x=W/2;S.b=null;S.eb=[];S.wv=0;S.life=3;S.inv=0;S.mx=null;S.sh=[];[200,400,560,760].forEach(function(cx){for(var i=0;i<6;i++)for(var j=0;j<3;j++)S.sh.push({x:cx-45+i*15,y:420+j*12,hp:2})});iwave(S)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Vague <b>'+S.wv+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var v=lr(C);if(v){S.mx=null;S.x+=v*400*dt}else if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-500*dt,500*dt);S.x=K.clamp(S.x,30,W-30);S.inv-=dt;if(S.fire&&!S.b)ishoot(S);
      var sp=S.vx*(1+(36-S.al.length)/12),edge=false;S.al.forEach(function(a){a.x+=S.dir*sp*dt;if(a.x<40||a.x>W-40)edge=true});if(edge){S.dir=-S.dir;S.al.forEach(function(a){a.y+=18;a.x+=S.dir*4})}
      if(Math.random()<dt*(1+S.wv*.4)&&S.al.length){var sh=K.pick(S.al);S.eb.push({x:sh.x,y:sh.y+14})}
      if(S.b){S.b.y-=700*dt;var hit=null;S.al.forEach(function(a){if(!hit&&Math.abs(a.x-S.b.x)<24&&Math.abs(a.y-S.b.y)<18)hit=a});if(hit){S.al.splice(S.al.indexOf(hit),1);S.add(10*(4-hit.t));K.burst(S,hit.x,hit.y,[RED,ORA,YEL,GRN][hit.t],14);K.sfx('hit');S.b=null}else if(S.b.y<0)S.b=null;
        if(S.b)S.sh.forEach(function(s){if(S.b&&s.hp>0&&Math.abs(s.x+7-S.b.x)<9&&Math.abs(s.y+6-S.b.y)<8){s.hp--;S.b=null}})}
      S.eb.forEach(function(b){b.y+=300*dt;S.sh.forEach(function(s){if(!b.dead&&s.hp>0&&Math.abs(s.x+7-b.x)<9&&Math.abs(s.y+6-b.y)<8){s.hp--;b.dead=true}});if(!b.dead&&b.y>470&&b.y<500&&Math.abs(b.x-S.x)<26&&S.inv<=0){b.dead=true;S.life--;S.inv=1.5;K.sfx('hurt');S.C.shake(8);if(S.life<=0)S.end('Vague <b>'+S.wv+'</b> · score <b>'+S.score+'</b>')}});S.eb=S.eb.filter(function(b){return !b.dead&&b.y<H});
      if(S.al.some(function(a){return a.y>440})){K.sfx('lose');S.end('Ils ont atterri ! Score <b>'+S.score+'</b>');return}if(!S.al.length){S.add(100);S.C.pop('Vague '+S.wv+' nettoyée !');iwave(S)}},
    key:function(S,k,down){if(k==='Space'||k==='Enter'){S.fire=down;if(down)ishoot(S)}},mouse:function(S,t,x){if(t==='move')S.mx=x;if(t==='down'){S.mx=x;S.fire=true;ishoot(S)}if(t==='up')S.fire=false},
    draw:function(S,g){K.bg(g,'#0e0d1a');for(var i=0;i<50;i++){g.fillStyle='rgba(255,255,255,.35)';g.fillRect((i*233)%W,(i*97)%H,2,2)}var fr=Math.floor(S.t*3)%2;
      S.al.forEach(function(a){var c=[RED,ORA,YEL,GRN][a.t];K.box(g,a.x-18,a.y-12,36,22,c,INK,2,6);K.circ(g,a.x-7,a.y-2,4,INK);K.circ(g,a.x+7,a.y-2,4,INK);K.line(g,a.x-14,a.y+10,a.x-18-(fr?4:0),a.y+18,c,3);K.line(g,a.x+14,a.y+10,a.x+18+(fr?4:0),a.y+18,c,3)});
      S.sh.forEach(function(s){if(s.hp>0)K.box(g,s.x,s.y,14,11,s.hp>1?GRN:'#2a8a5a')});S.eb.forEach(function(b){K.box(g,b.x-2,b.y-8,4,14,'#fff')});if(S.b)K.box(g,S.b.x-2,S.b.y-10,4,16,YEL);
      if(S.inv<=0||Math.floor(S.t*10)%2){g.beginPath();g.moveTo(S.x-26,500);g.lineTo(S.x+26,500);g.lineTo(S.x+12,484);g.lineTo(S.x,470);g.lineTo(S.x-12,484);g.closePath();g.fillStyle=BLU;g.fill();g.strokeStyle=CR;g.lineWidth=2;g.stroke()}}});
  function ishoot(S){if(S.b)return;S.b={x:S.x,y:466};K.sfx('ui')}

  /* ===== 94. CROQUE-POINTS ===== */
  var CM=['###################','#o.......#.......o#','#.##.###.#.###.##.#','#.................#','#.##.#.#####.#.##.#','#....#...G...#....#','#.##.###.#.###.##.#','#........P........#','#.##.#.#####.#.##.#','#o...#.......#...o#','###################'],CS=44,COX=62,COY=28,CD=[[0,-1],[1,0],[0,1],[-1,0]];
  function cload(S){S.m=CM.map(function(r){return r.split('')});S.dots=0;S.m.forEach(function(r,y){r.forEach(function(c,x){if(c==='.'||c==='o')S.dots++;if(c==='P'){S.ps={x:x,y:y};r[x]=' '}if(c==='G'){S.gs={x:x,y:y};r[x]=' '}})});creset(S)}
  function creset(S){S.p={x:S.ps.x,y:S.ps.y,d:3,nd:3,tx:S.ps.x,ty:S.ps.y};S.gh=[[0,RED],[1,PUR],[2,ORA]].map(function(q,i){return {x:S.gs.x+(i-1),y:S.gs.y,tx:S.gs.x+(i-1),ty:S.gs.y,d:K.pick([1,3]),c:q[1],wait:i*1.5,eaten:false}});S.fr=0}
  function copen(S,x,y){return S.m[y]&&S.m[y][x]&&S.m[y][x]!=='#'}
  function cmove(S,e,sp,dt,choose){var dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy),st=sp*dt;if(d>st){e.x+=dx/d*st;e.y+=dy/d*st;return}e.x=e.tx;e.y=e.ty;choose(e);var D=CD[e.d];if(copen(S,e.tx+D[0],e.ty+D[1])){e.tx+=D[0];e.ty+=D[1]}}
  PP.mini({id:'mjcroque',intro:'Mange tous les points du labyrinthe sans te faire attraper par les trois robots. Les grosses pastilles les rendent bleus : tu peux alors les croquer ! 3 vies.',keys:'Flèches / ZQSD',
    init:function(S){S.lv=1;S.life=3;cload(S)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Niveau <b>'+S.lv+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var p=S.p;if(S.dead>0){S.dead-=dt;if(S.dead<=0)creset(S);return}S.fr=Math.max(0,S.fr-dt);
      cmove(S,p,4.6,dt,function(e){var c=S.m[e.y][e.x];if(c==='.'||c==='o'){S.m[e.y][e.x]=' ';S.dots--;S.add(c==='o'?50:10);if(c==='o'){S.fr=6;S.gh.forEach(function(g){g.eaten=false});K.sfx('pickup')}else if(S.dots%3===0)K.sfx('tick')}var nd=CD[e.nd];if(copen(S,e.x+nd[0],e.y+nd[1]))e.d=e.nd});
      if(!S.dots){S.lv++;S.add(500);K.sfx('win');S.C.pop('Niveau '+S.lv+' !');cload(S);return}
      S.gh.forEach(function(g){if(g.wait>0){g.wait-=dt;return}var sp=(S.fr>0&&!g.eaten?2.2:3.2+S.lv*.3)*(g.eaten?1.6:1);cmove(S,g,sp,dt,function(e){var o=[];for(var i=0;i<4;i++){if(i===(e.d+2)%4)continue;if(copen(S,e.x+CD[i][0],e.y+CD[i][1]))o.push(i)}if(!o.length)o=[(e.d+2)%4];
          if(Math.random()<.75){var tx=e.eaten?S.gs.x:p.x,ty=e.eaten?S.gs.y:p.y,flee=S.fr>0&&!e.eaten;o.sort(function(a,b){var da=Math.hypot(e.x+CD[a][0]-tx,e.y+CD[a][1]-ty),db=Math.hypot(e.x+CD[b][0]-tx,e.y+CD[b][1]-ty);return flee?db-da:da-db})}else K.shuffle(o);e.d=o[0];if(e.eaten&&e.x===S.gs.x&&e.y===S.gs.y)e.eaten=false});
        if(Math.hypot(g.x-p.x,g.y-p.y)<.6){if(g.eaten)return;if(S.fr>0){g.eaten=true;S.add(200);K.sfx('win');S.C.pop('Croqué ! +200')}else{S.life--;K.sfx('die');S.C.shake(8);if(S.life<=0){S.end('Score <b>'+S.score+'</b> au niveau <b>'+S.lv+'</b>');return}S.dead=1.2}}})},
    key:function(S,k,down){if(!down)return;var d={ArrowUp:0,KeyW:0,KeyZ:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3,KeyQ:3}[k];if(d!=null){var p=S.p;p.nd=d;if(d===(p.d+2)%4){var o=CD[p.d];if(p.x!==p.tx||p.y!==p.ty){p.tx-=o[0];p.ty-=o[1]}p.d=d}}},
    draw:function(S,g){K.bg(g,'#0e0d1a');S.m.forEach(function(r,y){r.forEach(function(c,x){var px=COX+x*CS,py=COY+y*CS;if(c==='#')K.box(g,px+3,py+3,CS-6,CS-6,'#1d3a8a','#3fa9ff',2,8);else if(c==='.')K.circ(g,px+CS/2,py+CS/2,4,CR);else if(c==='o')K.circ(g,px+CS/2,py+CS/2,10+Math.sin(S.t*8)*2,YEL)})});
      S.gh.forEach(function(gh){var x=COX+(gh.x+.5)*CS,y=COY+(gh.y+.5)*CS,c=gh.eaten?'rgba(255,255,255,.2)':S.fr>0?(S.fr<1.5&&Math.floor(S.t*8)%2?CR:BLU):gh.c;K.box(g,x-16,y-16,32,30,c,INK,2,8);K.box(g,x-11,y-8,8,8,'#fff');K.box(g,x+3,y-8,8,8,'#fff');K.box(g,x-9,y-6,4,4,INK);K.box(g,x+5,y-6,4,4,INK);K.line(g,x-8,y+20,x-8,y+16,c,3);K.line(g,x+8,y+20,x+8,y+16,c,3)});
      var p=S.p,px=COX+(p.x+.5)*CS,py=COY+(p.y+.5)*CS,m=S.dead>0?0:Math.abs(Math.sin(S.t*12))*.7,a=p.d*Math.PI/2-Math.PI/2;g.beginPath();g.moveTo(px,py);g.arc(px,py,18,a+m,a+Math.PI*2-m);g.closePath();g.fillStyle=S.dead>0?GRY:RED;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}});

  /* ===== 96. DÉFENSE DU CHÂTEAU ===== */
  var DP=[[0,140],[260,140],[260,380],[520,380],[520,120],[760,120],[760,420],[960,420]];
  function dpos(d){for(var i=1;i<DP.length;i++){var a=DP[i-1],b=DP[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l)return [a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l];d-=l}return null}
  function donpath(x,y){for(var i=1;i<DP.length;i++){var a=DP[i-1],b=DP[i];if(x>Math.min(a[0],b[0])-40&&x<Math.max(a[0],b[0])+40&&y>Math.min(a[1],b[1])-40&&y<Math.max(a[1],b[1])+40)return true}return false}
  /* mjdefense retiré (v-tri) */

  /* ===== 98. MONTGOLFIÈRE ===== */
  PP.mini({id:'mjmontgolfiere',intro:'Maintiens pour chauffer le ballon et monter, relâche pour redescendre. Évite les oiseaux, les montagnes et les lignes électriques. Attrape les étoiles.',keys:'Maintiens <kbd>Espace</kbd> ou le clic',
    init:function(S){S.y=250;S.vy=0;S.o=[];S.d=0;S.sp=0;S.stars=0;S.heat=false},
    hud:function(S){return '<span>Distance <b>'+Math.round(S.d/10)+' m</b></span><span>Étoiles <b>'+S.stars+'</b></span>'},
    step:function(S,C,dt){var on=S.heat||C.keys.Space;S.vy+=(on?-320:200)*dt;S.vy=K.clamp(S.vy,-200,200);S.y+=S.vy*dt;if(S.y<40){S.y=40;S.vy=0}var spd=180+S.t*3;S.d+=spd*dt;S.score=Math.round(S.d/10)+S.stars*20;
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.6,1.6-S.t/80);var r=Math.random();if(r<.35)S.o.push({t:'m',x:W+150,h:K.rnd(120,280)});else if(r<.6)S.o.push({t:'l',x:W+40,gap:K.rnd(140,380)});else S.o.push({t:'b',x:W+30,y:K.rnd(60,400),ph:K.rnd(6)});if(Math.random()<.5)S.o.push({t:'s',x:W+K.rnd(60,200),y:K.rnd(60,380)})}
      var bx=200,by=S.y;S.o.forEach(function(o){o.x-=spd*dt;var hit=false;if(o.t==='m'){var top=H-o.h,half=150;if(Math.abs(bx-o.x)<half){var hy=top+Math.abs(bx-o.x)/half*o.h;if(by+40>hy)hit=true}}else if(o.t==='l'){if(Math.abs(bx-o.x)<34&&(by-40<o.gap-90||by+40>o.gap+90))hit=true}else if(o.t==='b'){o.y+=Math.sin(S.t*4+o.ph)*60*dt;if(K.dist(bx,by-10,o.x,o.y)<40)hit=true}else if(o.t==='s'&&!o.dead&&K.dist(bx,by-10,o.x,o.y)<46){o.dead=true;S.stars++;K.sfx('pickup')}
        if(hit){K.sfx('crash');S.C.shake(10);S.end('Crash ! Distance <b>'+Math.round(S.d/10)+' m</b> · étoiles <b>'+S.stars+'</b>')}});S.o=S.o.filter(function(o){return o.x>-200&&!o.dead});if(S.y>H-20){K.sfx('crash');S.end('Posé trop tôt ! Distance <b>'+Math.round(S.d/10)+' m</b>')}},
    key:function(S,k,down){if(k==='Space')S.heat=down},mouse:function(S,t){if(t==='down')S.heat=true;if(t==='up')S.heat=false},
    draw:function(S,g){K.bg(g,'#f3c08a');
      S.o.forEach(function(o){if(o.t==='m'){g.beginPath();g.moveTo(o.x-150,H);g.lineTo(o.x,H-o.h);g.lineTo(o.x+150,H);g.fillStyle='#6a7a8a';g.fill();g.beginPath();g.moveTo(o.x-40,H-o.h+o.h*.27);g.lineTo(o.x,H-o.h);g.lineTo(o.x+40,H-o.h+o.h*.27);g.fillStyle='#fff';g.fill()}
        else if(o.t==='l'){K.box(g,o.x-6,0,12,o.gap-90,'#3a3630');K.box(g,o.x-6,o.gap+90,12,H-o.gap-90,'#3a3630');K.line(g,o.x-30,o.gap-90,o.x+30,o.gap-90,YEL,3);K.line(g,o.x-30,o.gap+90,o.x+30,o.gap+90,YEL,3)}
        else if(o.t==='b'){var f=Math.sin(S.t*14)*10;K.line(g,o.x-18,o.y-f,o.x,o.y,INK,3);K.line(g,o.x+18,o.y-f,o.x,o.y,INK,3)}else if(o.t==='s')star(g,o.x,o.y,15,YEL)});
      var y=S.y;K.circ(g,200,y-30,40,RED,INK,3);K.line(g,200,y-70,200,y+10,'rgba(255,255,255,.5)',6);K.line(g,175,y,190,y+26,INK,2);K.line(g,225,y,210,y+26,INK,2);K.box(g,186,y+24,28,22,'#8a5a3a',INK,2,4);if(S.heat||S.vy<-50){g.beginPath();g.moveTo(194,y+24);g.lineTo(200,y+6+Math.random()*6);g.lineTo(206,y+24);g.fillStyle=ORA;g.fill()}}});

  /* ===== 103. ARROSAGE ===== */
  /* mjarrosage retiré (v-tri) */

})();
