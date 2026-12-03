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

  /* ===== 95. DÉFENSE ANTIAÉRIENNE ===== */
  PP.mini({id:'mjantiaerien',intro:'Des missiles tombent sur tes 6 villes. Clique pour envoyer un contre-missile : il explose là où tu as cliqué et détruit tout ce qui passe dans l\'explosion. Vise devant les missiles ! Fin quand toutes les villes sont détruites.',keys:'Clic ou toucher là où tu veux exploser',
    init:function(S){S.city=[100,230,360,600,730,860].map(function(x){return {x:x,ok:true}});S.mi=[];S.ic=[];S.ex=[];S.sp=1;S.wv=1;S.ammo=12;S.wt=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Vague <b>'+S.wv+'</b></span><span>Contre-missiles <b>'+S.ammo+'</b></span><span>Villes <b>'+S.city.filter(function(c){return c.ok}).length+'</b></span>'},
    step:function(S,C,dt){S.wt+=dt;if(S.wt>22){S.wt=0;S.wv++;S.ammo+=12;S.add(S.city.filter(function(c){return c.ok}).length*20);S.C.pop('Vague '+S.wv+' · +12 contre-missiles')}
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.5,2-S.wv*.18);var tg=K.pick(S.city.filter(function(c){return c.ok}).concat([{x:480}])),sx=K.rnd(40,W-40);S.mi.push({x:sx,y:0,sx:sx,tx:tg.x,ty:500,v:40+S.wv*8})}
      S.mi.forEach(function(m){var dx=m.tx-m.sx,dy=500,l=Math.hypot(dx,dy);m.x+=dx/l*m.v*dt;m.y+=dy/l*m.v*dt;if(m.y>=490&&!m.dead){m.dead=true;S.ex.push({x:m.x,y:490,r:0,t:0,big:true});S.city.forEach(function(c){if(c.ok&&Math.abs(c.x-m.x)<40){c.ok=false;K.sfx('crash');S.C.shake(10)}});if(!S.city.some(function(c){return c.ok}))S.end('Toutes les villes sont tombées. Vague <b>'+S.wv+'</b> · score <b>'+S.score+'</b>')}});
      S.ic.forEach(function(m){var dx=m.tx-m.x,dy=m.ty-m.y,d=Math.hypot(dx,dy),st=520*dt;if(d<=st){m.dead=true;S.ex.push({x:m.tx,y:m.ty,r:0,t:0})}else{m.x+=dx/d*st;m.y+=dy/d*st}});S.ic=S.ic.filter(function(m){return !m.dead});
      S.ex.forEach(function(e){e.t+=dt;e.r=Math.sin(Math.min(1,e.t/1.2)*Math.PI)*(e.big?30:55);S.mi.forEach(function(m){if(!m.dead&&!e.big&&K.dist(m.x,m.y,e.x,e.y)<e.r){m.dead=true;S.add(25);K.sfx('hit');S.ex.push({x:m.x,y:m.y,r:0,t:.2})}})});S.ex=S.ex.filter(function(e){return e.t<1.2});S.mi=S.mi.filter(function(m){return !m.dead})},
    mouse:function(S,t,x,y){if(t!=='down'||y>460||S.ammo<=0)return;S.ammo--;S.ic.push({x:480,y:480,tx:x,ty:y});K.sfx('ui')},
    draw:function(S,g){K.bg(g,'#141a2e');K.box(g,0,500,W,40,'#4a4540');S.city.forEach(function(c){if(c.ok){K.box(g,c.x-30,470,18,30,BLU,INK,2);K.box(g,c.x-10,458,20,42,CR,INK,2);K.box(g,c.x+12,476,18,24,YEL,INK,2)}else K.box(g,c.x-30,490,60,10,'#2a2826')});g.beginPath();g.moveTo(450,500);g.lineTo(480,470);g.lineTo(510,500);g.fillStyle=GRY;g.fill();
      S.mi.forEach(function(m){K.line(g,m.sx,0,m.x,m.y,'rgba(226,54,27,.5)',2);K.circ(g,m.x,m.y,4,RED)});S.ic.forEach(function(m){K.line(g,480,480,m.x,m.y,'rgba(63,169,255,.6)',2);K.line(g,m.tx-6,m.ty-6,m.tx+6,m.ty+6,BLU,2);K.line(g,m.tx+6,m.ty-6,m.tx-6,m.ty+6,BLU,2)});
      S.ex.forEach(function(e){K.circ(g,e.x,e.y,Math.max(0,e.r),Math.floor(e.t*20)%2?'rgba(243,198,35,.8)':'rgba(255,255,255,.8)')})}});

  /* ===== 96. DÉFENSE DU CHÂTEAU ===== */
  var DP=[[0,140],[260,140],[260,380],[520,380],[520,120],[760,120],[760,420],[960,420]];
  function dpos(d){for(var i=1;i<DP.length;i++){var a=DP[i-1],b=DP[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l)return [a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l];d-=l}return null}
  function donpath(x,y){for(var i=1;i<DP.length;i++){var a=DP[i-1],b=DP[i];if(x>Math.min(a[0],b[0])-40&&x<Math.max(a[0],b[0])+40&&y>Math.min(a[1],b[1])-40&&y<Math.max(a[1],b[1])+40)return true}return false}
  PP.mini({id:'mjdefense',intro:'Des monstres suivent le chemin jusqu\'à ton château. Clique sur l\'herbe pour poser une tour (50 pièces). Clique sur une tour pour l\'améliorer. Chaque monstre battu rapporte des pièces. Tiens 12 vagues !',keys:'Clic sur l\'herbe : poser une tour · clic sur une tour : l\'améliorer',
    init:function(S){S.tw=[];S.en=[];S.sh=[];S.gold=120;S.life=10;S.wv=0;S.left=0;S.sp=0;S.pause=3},
    hud:function(S){return '<span>Vague <b>'+S.wv+' / 12</b></span><span>Pièces <b>'+S.gold+'</b></span><span>Château <b>'+S.life+' ♥</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){if(S.left<=0&&!S.en.length){S.pause-=dt;if(S.pause<=0){if(S.wv>=12){S.add(S.life*50);S.win('Les 12 vagues sont repoussées ! Score <b>'+S.score+'</b>');return}S.wv++;S.left=6+S.wv*2;S.pause=4;S.C.pop('Vague '+S.wv)}}
      S.sp-=dt;if(S.left>0&&S.sp<=0){S.sp=Math.max(.35,1-S.wv*.05);S.left--;var big=S.wv>3&&Math.random()<.2;S.en.push({d:0,hp:(big?60:20)*(1+S.wv*.25),mh:(big?60:20)*(1+S.wv*.25),v:big?45:70+S.wv*3,big:big})}
      S.en.forEach(function(e){e.d+=e.v*dt*(e.slow>0?.5:1);e.slow-=dt;var p=dpos(e.d);if(!p){e.dead=true;S.life-=e.big?3:1;K.sfx('hurt');S.C.shake(6);if(S.life<=0)S.end('Le château est tombé à la vague <b>'+S.wv+'</b>. Score <b>'+S.score+'</b>')}else{e.x=p[0];e.y=p[1]}});
      S.tw.forEach(function(t){t.cd-=dt;if(t.cd>0)return;var best=null;S.en.forEach(function(e){if(!e.dead&&e.x!=null&&K.dist(e.x,e.y,t.x,t.y)<t.r&&(!best||e.d>best.d))best=e});if(best){t.cd=.6-t.lv*.06;S.sh.push({x:t.x,y:t.y-20,e:best,dmg:8+t.lv*6})}});
      S.sh.forEach(function(s){var e=s.e,dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);if(e.dead||d<10){s.dead=true;if(!e.dead){e.hp-=s.dmg;if(e.hp<=0){e.dead=true;S.gold+=e.big?25:10;S.add(e.big?30:10);K.sfx('hit')}}}else{s.x+=dx/d*600*dt;s.y+=dy/d*600*dt}});S.sh=S.sh.filter(function(s){return !s.dead});S.en=S.en.filter(function(e){return !e.dead})},
    mouse:function(S,t,x,y){if(t!=='down')return;var tw=S.tw.filter(function(q){return K.dist(q.x,q.y,x,y)<26})[0];if(tw){var cost=40+tw.lv*30;if(tw.lv<4&&S.gold>=cost){S.gold-=cost;tw.lv++;tw.r+=20;K.sfx('pickup');S.C.pop('Tour niveau '+(tw.lv+1))}else S.C.pop(tw.lv>=4?'Niveau maximum':'Il faut '+cost+' pièces','#e2361b');return}
      if(donpath(x,y)||y<30||S.tw.some(function(q){return K.dist(q.x,q.y,x,y)<50}))return;if(S.gold<50){S.C.pop('Il faut 50 pièces','#e2361b');return}S.gold-=50;S.tw.push({x:x,y:y,lv:0,r:110,cd:0});K.sfx('ui')},
    draw:function(S,g){K.bg(g,'#6c9a4a');g.lineJoin='round';g.beginPath();DP.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])});g.strokeStyle='#c8b07a';g.lineWidth=54;g.stroke();g.strokeStyle='rgba(20,18,16,.15)';g.lineWidth=2;g.stroke();
      K.box(g,880,370,70,100,GRY,INK,3);for(var i=0;i<4;i++)K.box(g,880+i*18,358,12,14,GRY,INK,2);K.box(g,902,430,26,40,'#6a3a22');
      S.tw.forEach(function(t){g.globalAlpha=.12;K.circ(g,t.x,t.y,t.r,'#fff');g.globalAlpha=1;K.box(g,t.x-16,t.y-30,32,40,[CR,YEL,ORA,RED,PUR][t.lv],INK,3,4);K.box(g,t.x-20,t.y-36,40,10,INK);K.mono(g,String(t.lv+1),t.x,t.y-10,14,INK)});
      S.en.forEach(function(e){if(e.x==null)return;var r=e.big?20:13;K.circ(g,e.x,e.y,r,e.big?PUR:RED,INK,2);K.circ(g,e.x-r*.35,e.y-r*.2,r*.22,'#fff');K.circ(g,e.x+r*.35,e.y-r*.2,r*.22,'#fff');K.box(g,e.x-16,e.y-r-10,32,5,INK);K.box(g,e.x-16,e.y-r-10,32*Math.max(0,e.hp/e.mh),5,GRN)});
      S.sh.forEach(function(s){K.circ(g,s.x,s.y,4,YEL,INK,1)});if(S.left<=0&&!S.en.length&&S.wv<12)K.txt(g,'Prochaine vague dans '+Math.ceil(S.pause),480,40,30,CR)}});

  /* ===== 97. ABEILLE ===== */
  PP.mini({id:'mjabeille',intro:'Tu es une abeille. Butine les fleurs (le pollen s\'accumule) puis rapporte-le à la ruche en bas à gauche pour marquer. Évite les toiles d\'araignée et les guêpes ! 90 secondes, 3 vies.',keys:'Souris ou flèches / ZQSD',
    init:function(S){S.x=200;S.y=300;S.pol=0;S.fl=[];for(var i=0;i<5;i++)S.fl.push(abflower());S.web=[{x:500,y:200,vx:40,vy:30},{x:700,y:400,vx:-30,vy:40}];S.wasp=[];S.life=3;S.inv=0;S.mx=null},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Pollen <b>'+S.pol+' / 10</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(90-S.t))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=90){S.end('Miel récolté : <b>'+S.score+'</b>');return}var vx=lr(C),vy=ud(C);if(vx||vy){S.mx=null;var l=Math.hypot(vx,vy);S.x+=vx/l*300*dt;S.y+=vy/l*300*dt}else if(S.mx){S.x+=K.clamp(S.mx[0]-S.x,-320*dt,320*dt);S.y+=K.clamp(S.mx[1]-S.y,-320*dt,320*dt)}S.x=K.clamp(S.x,20,W-20);S.y=K.clamp(S.y,20,H-20);S.inv-=dt;
      S.fl.forEach(function(f){if(f.p>0&&S.pol<10&&K.dist(f.x,f.y,S.x,S.y)<34){var g=Math.min(f.p,dt*4);f.p-=g;S.pol=Math.min(10,S.pol+g);if(f.p<=0){K.sfx('pickup')}}});S.fl=S.fl.filter(function(f){return f.p>0});while(S.fl.length<5)S.fl.push(abflower());S.pol=Math.round(S.pol*100)/100;
      if(S.pol>=1&&K.dist(S.x,S.y,70,470)<60){S.add(Math.floor(S.pol)*10+(S.pol>=10?30:0));S.C.pop('+'+(Math.floor(S.pol)*10+(S.pol>=10?30:0))+' miel');K.sfx('win');S.pol=0}
      S.web.forEach(function(w){w.x+=w.vx*dt;w.y+=w.vy*dt;if(w.x<150||w.x>W-60)w.vx=-w.vx;if(w.y<60||w.y>H-60)w.vy=-w.vy;if(K.dist(w.x,w.y,S.x,S.y)<44)abhurt(S,'Collé dans la toile !')});
      if(S.wasp.length<1+Math.floor(S.t/25)&&Math.random()<dt*.3)S.wasp.push({x:W+20,y:K.rnd(60,H-60)});S.wasp.forEach(function(w){var dx=S.x-w.x,dy=S.y-w.y,d=Math.hypot(dx,dy)||1,sp=130+S.t;w.x+=dx/d*sp*dt;w.y+=dy/d*sp*dt;if(d<26){w.dead=true;abhurt(S,'Piqué !')}});S.wasp=S.wasp.filter(function(w){return !w.dead})},
    mouse:function(S,t,x,y){if(t==='move'||t==='down')S.mx=[x,y]},
    draw:function(S,g){K.bg(g,'#a8d878');S.fl.forEach(function(f){for(var i=0;i<6;i++){var a=i*1.047+S.t*.3;K.circ(g,f.x+Math.cos(a)*16,f.y+Math.sin(a)*16,12,f.c,INK,1.5)}K.circ(g,f.x,f.y,11,YEL,INK,2);K.box(g,f.x-20,f.y+26,40*f.p/4,5,ORA)});
      g.beginPath();g.moveTo(70,430);g.lineTo(115,470);g.lineTo(70,515);g.lineTo(25,470);g.closePath();g.fillStyle='#d9a24a';g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();K.circ(g,70,475,10,INK);
      S.web.forEach(function(w){for(var i=0;i<8;i++){var a=i*.785;K.line(g,w.x,w.y,w.x+Math.cos(a)*44,w.y+Math.sin(a)*44,'rgba(255,255,255,.8)',1.5)}for(var r=12;r<=44;r+=10)K.circ(g,w.x,w.y,r,null,'rgba(255,255,255,.6)',1);K.circ(g,w.x,w.y,7,INK)});
      S.wasp.forEach(function(w){K.circ(g,w.x,w.y,12,ORA,INK,2);K.line(g,w.x-4,w.y-10,w.x-4,w.y+10,INK,3);K.line(g,w.x+4,w.y-10,w.x+4,w.y+10,INK,3)});
      if(S.inv<=0||Math.floor(S.t*10)%2){var wb=Math.sin(S.t*50)*5;g.globalAlpha=.6;g.beginPath();g.ellipse(S.x-6,S.y-12,9,5+wb*.3,-.4,0,6.283);g.ellipse(S.x+6,S.y-12,9,5-wb*.3,.4,0,6.283);g.fillStyle='#fff';g.fill();g.globalAlpha=1;K.circ(g,S.x,S.y,13,YEL,INK,2);K.line(g,S.x-4,S.y-11,S.x-4,S.y+11,INK,3);K.line(g,S.x+4,S.y-11,S.x+4,S.y+11,INK,3);if(S.pol>0)K.circ(g,S.x,S.y+16,3+S.pol*.6,ORA)}}});
  function abflower(){return {x:K.rnd(180,W-40),y:K.rnd(40,H-40),p:4,c:K.pick([RED,PUR,'#fff',BLU,ORA])}}
  function abhurt(S,m){if(S.inv>0)return;S.life--;S.inv=1.6;S.pol=0;K.sfx('hurt');S.C.shake(6);S.C.pop(m,'#e2361b');if(S.life<=0)S.end('Miel récolté : <b>'+S.score+'</b>')}

  /* ===== 98. MONTGOLFIÈRE ===== */
  PP.mini({id:'mjmontgolfiere',intro:'Maintiens pour chauffer le ballon et monter, relâche pour redescendre. Évite les oiseaux, les montagnes et les lignes électriques. Attrape les étoiles.',keys:'Maintiens <kbd>Espace</kbd> ou le clic',
    init:function(S){S.y=250;S.vy=0;S.o=[];S.d=0;S.sp=0;S.stars=0;S.heat=false},
    hud:function(S){return '<span>Distance <b>'+Math.round(S.d/10)+' m</b></span><span>Étoiles <b>'+S.stars+'</b></span>'},
    step:function(S,C,dt){var on=S.heat||C.keys.Space;S.vy+=(on?-320:200)*dt;S.vy=K.clamp(S.vy,-200,200);S.y+=S.vy*dt;if(S.y<40){S.y=40;S.vy=0}var spd=180+S.t*3;S.d+=spd*dt;S.score=Math.round(S.d/10)+S.stars*20;
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.6,1.6-S.t/80);var r=Math.random();if(r<.35)S.o.push({t:'m',x:W+150,h:K.rnd(120,280)});else if(r<.6)S.o.push({t:'l',x:W+40,gap:K.rnd(140,380)});else S.o.push({t:'b',x:W+30,y:K.rnd(60,400),ph:K.rnd(6)});if(Math.random()<.5)S.o.push({t:'s',x:W+K.rnd(60,200),y:K.rnd(60,380)})}
      var bx=200,by=S.y;S.o.forEach(function(o){o.x-=spd*dt;var hit=false;if(o.t==='m'){var top=H-o.h,half=150;if(Math.abs(bx-o.x)<half){var hy=top+Math.abs(bx-o.x)/half*o.h;if(by+40>hy)hit=true}}else if(o.t==='l'){if(Math.abs(bx-o.x)<34&&(by-40<o.gap-90||by+40>o.gap+90))hit=true}else if(o.t==='b'){o.y+=Math.sin(S.t*4+o.ph)*60*dt;if(K.dist(bx,by-10,o.x,o.y)<40)hit=true}else if(o.t==='s'&&!o.dead&&K.dist(bx,by-10,o.x,o.y)<46){o.dead=true;S.stars++;K.sfx('pickup')}
        if(hit){K.sfx('crash');S.C.shake(10);S.end('Crash ! Distance <b>'+Math.round(S.d/10)+' m</b> · étoiles <b>'+S.stars+'</b>')}});S.o=S.o.filter(function(o){return o.x>-200&&!o.dead});if(S.y>H-20){K.sfx('crash');S.end('Posé trop tôt ! Distance <b>'+Math.round(S.d/10)+' m</b>')}},
    key:function(S,k,down){if(k==='Space')S.heat=down},mouse:function(S,t){if(t==='down')S.heat=true;if(t==='up')S.heat=false},
    draw:function(S,g){var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f3c08a');gr.addColorStop(1,'#a9d6ef');g.fillStyle=gr;g.fillRect(0,0,W,H);
      S.o.forEach(function(o){if(o.t==='m'){g.beginPath();g.moveTo(o.x-150,H);g.lineTo(o.x,H-o.h);g.lineTo(o.x+150,H);g.fillStyle='#6a7a8a';g.fill();g.beginPath();g.moveTo(o.x-40,H-o.h+o.h*.27);g.lineTo(o.x,H-o.h);g.lineTo(o.x+40,H-o.h+o.h*.27);g.fillStyle='#fff';g.fill()}
        else if(o.t==='l'){K.box(g,o.x-6,0,12,o.gap-90,'#3a3630');K.box(g,o.x-6,o.gap+90,12,H-o.gap-90,'#3a3630');K.line(g,o.x-30,o.gap-90,o.x+30,o.gap-90,YEL,3);K.line(g,o.x-30,o.gap+90,o.x+30,o.gap+90,YEL,3)}
        else if(o.t==='b'){var f=Math.sin(S.t*14)*10;K.line(g,o.x-18,o.y-f,o.x,o.y,INK,3);K.line(g,o.x+18,o.y-f,o.x,o.y,INK,3)}else if(o.t==='s')star(g,o.x,o.y,15,YEL)});
      var y=S.y;K.circ(g,200,y-30,40,RED,INK,3);K.line(g,200,y-70,200,y+10,'rgba(255,255,255,.5)',6);K.line(g,175,y,190,y+26,INK,2);K.line(g,225,y,210,y+26,INK,2);K.box(g,186,y+24,28,22,'#8a5a3a',INK,2,4);if(S.heat||S.vy<-50){g.beginPath();g.moveTo(194,y+24);g.lineTo(200,y+6+Math.random()*6);g.lineTo(206,y+24);g.fillStyle=ORA;g.fill()}}});

  /* ===== 99. SOUS-MARIN ===== */
  PP.mini({id:'mjsousmarin',intro:'Ton sous-marin est au fond. Lance des torpilles sur les bateaux qui passent en surface : elles montent lentement, il faut viser devant ! Les petits bateaux rapides valent plus. Évite les mines qui coulent. 75 secondes.',keys:'<kbd>←</kbd> <kbd>→</kbd> ou souris · <kbd>Espace</kbd> ou clic : torpille',
    init:function(S){S.x=W/2;S.sh=[];S.tp=[];S.mn=[];S.sp=0;S.cd=0;S.mx=null;S.life=3;S.inv=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,Math.ceil(75-S.t))+'</b></span><span>Coque <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=75){S.end('Bateaux coulés : score <b>'+S.score+'</b>');return}var v=lr(C);if(v){S.mx=null;S.x+=v*260*dt}else if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-260*dt,260*dt);S.x=K.clamp(S.x,40,W-40);S.cd-=dt;S.inv-=dt;
      S.sp-=dt;if(S.sp<=0){S.sp=K.rnd(.8,1.8);var d=K.pick([-1,1]),k=K.ri(0,2);S.sh.push({x:d>0?-80:W+80,d:d,v:[70,120,190][k]*(1+S.t/150),w:[120,80,50][k],p:[10,25,50][k]})}
      S.sh.forEach(function(s){s.x+=s.d*s.v*dt;if(Math.random()<dt*.15)S.mn.push({x:s.x,y:110})});S.sh=S.sh.filter(function(s){return s.x>-120&&s.x<W+120&&!s.dead});
      S.tp.forEach(function(t){t.y-=150*dt;if(t.y<120){S.sh.forEach(function(s){if(!t.dead&&!s.dead&&Math.abs(s.x-t.x)<s.w/2){s.dead=true;t.dead=true;S.add(s.p);S.C.pop('+'+s.p);K.sfx('crash');K.burst(S,s.x,100,ORA,26)}});if(t.y<90)t.dead=true}});S.tp=S.tp.filter(function(t){return !t.dead});
      S.mn.forEach(function(m){m.y+=60*dt;if(!m.dead&&S.inv<=0&&K.dist(m.x,m.y,S.x,480)<34){m.dead=true;S.life--;S.inv=1.5;K.sfx('hurt');S.C.shake(8);if(S.life<=0)S.end('Coulé par une mine ! Score <b>'+S.score+'</b>')}});S.mn=S.mn.filter(function(m){return !m.dead&&m.y<H})},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter'))storp(S)},mouse:function(S,t,x){if(t==='move')S.mx=x;if(t==='down'){S.mx=x;storp(S)}},
    draw:function(S,g){K.bg(g,'#1d4a7a');K.box(g,0,0,W,110,'#a9d6ef');for(var x=0;x<W;x+=40){g.beginPath();g.arc(x+((S.t*30)%40),110,20,Math.PI,0);g.fillStyle='#1d4a7a';g.fill()}K.box(g,0,510,W,30,'#c8b07a');
      S.sh.forEach(function(s){g.beginPath();g.moveTo(s.x-s.w/2,92);g.lineTo(s.x+s.w/2,92);g.lineTo(s.x+s.w/2-12,112);g.lineTo(s.x-s.w/2+12,112);g.closePath();g.fillStyle=s.p>=50?RED:s.p>=25?YEL:'#e9e2d3';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();K.box(g,s.x-s.w/6,74,s.w/3,18,CR,INK,2)});
      S.mn.forEach(function(m){K.circ(g,m.x,m.y,12,'#2a2826',INK,2);for(var i=0;i<6;i++){var a=i*1.047;K.line(g,m.x+Math.cos(a)*12,m.y+Math.sin(a)*12,m.x+Math.cos(a)*17,m.y+Math.sin(a)*17,INK,3)}});S.tp.forEach(function(t){K.box(g,t.x-4,t.y-14,8,26,GRY,INK,1.5,4);K.circ(g,t.x,t.y+16+Math.random()*4,3,'rgba(255,255,255,.5)')});
      if(S.inv<=0||Math.floor(S.t*10)%2){K.box(g,S.x-44,464,88,32,YEL,INK,3,16);K.box(g,S.x-10,450,20,16,YEL,INK,3,4);K.line(g,S.x,450,S.x,436,INK,3);K.circ(g,S.x-18,480,6,'#bfe8ff',INK,2);K.circ(g,S.x+6,480,6,'#bfe8ff',INK,2)}}});
  function storp(S){if(S.cd>0)return;S.cd=.6;S.tp.push({x:S.x,y:440});K.sfx('ui')}

  /* ===== 100. SAUT EN LONGUEUR ===== */
  PP.mini({id:'mjlongueur',intro:'Prends de l\'élan en alternant vite les touches ← et → (ou clics gauche/droite), puis appuie sur Espace juste avant la planche pour sauter. Maintiens Espace pour régler l\'angle (45° est idéal). Mordre la planche = saut nul. 3 essais.',keys:'Alterne <kbd>←</kbd> <kbd>→</kbd> pour courir · <kbd>Espace</kbd> : sauter (maintiens pour l\'angle)',
    init:function(S){S.n=0;S.best=0;lnew(S)},
    hud:function(S){return '<span>Essai <b>'+Math.min(3,S.n+1)+' / 3</b></span><span>Vitesse <b>'+Math.round(S.v/10)+'</b></span><span>Meilleur <b>'+S.best.toFixed(2)+' m</b></span>'},
    step:function(S,C,dt){if(S.st==='run'){S.v=Math.max(0,S.v-80*dt);S.x+=S.v*dt;if(S.x>620){S.st='land';S.res='Saut nul (pas sauté) !';S.d=0;S.tw=1.6;K.sfx('lose')}}
      else if(S.st==='ang'){S.ang=Math.min(1.2,S.ang+dt*1.1);S.x+=S.v*dt;if(!S.hold||S.ang>=1.2)ljump(S)}
      else if(S.st==='air'){S.vy+=900*dt;S.x+=S.vx*dt;S.y+=S.vy*dt;if(S.y>=400){S.y=400;S.st='land';S.d=Math.max(0,(S.x-S.board)/60);if(S.foul){S.res='Mordu ! Saut nul';S.d=0;K.sfx('lose')}else{S.res=S.d.toFixed(2)+' m';K.sfx(S.d>7?'win':'pickup');if(S.d>S.best)S.best=S.d}S.tw=1.8}}
      else if(S.st==='land'){S.tw-=dt;if(S.tw<=0){S.n++;if(S.n>=3){S.score=Math.round(S.best*100);S.end('Meilleur saut : <b>'+S.best.toFixed(2)+' m</b>')}else lnew(S)}}S.score=Math.round(S.best*100)},
    key:function(S,k,down){if(k==='Space'){S.hold=down;if(down&&S.st==='run'){S.st='ang';S.ang=.1;S.foul=S.x>S.board+6}return}if(!down||S.st!=='run')return;var s=k==='ArrowLeft'||k==='KeyA'||k==='KeyQ'?0:k==='ArrowRight'||k==='KeyD'?1:-1;lstep(S,s)},
    mouse:function(S,t,x){if(t==='down'&&S.st==='run'){if(S.x>S.board-150){S.hold=true;S.st='ang';S.ang=.1;S.foul=S.x>S.board+6}else lstep(S,x<480?0:1)}if(t==='up')S.hold=false},
    draw:function(S,g){K.bg(g,'#a9d6ef');K.box(g,0,400,W,140,'#c84a3a');K.box(g,S.board+0,400,560,140,'#e9d8a8');K.box(g,S.board-14,398,14,6,CR);for(var m=1;m<=9;m++){var x=S.board+m*60;K.line(g,x,400,x,412,INK,2);K.mono(g,m+' m',x,426,12,INK)}if(S.best)K.line(g,S.board+S.best*60,396,S.board+S.best*60,416,RED,4);
      var px=S.x,py=S.y,run=Math.sin(S.x*.08);K.circ(g,px,py-62,12,'#d9a47a',INK,2);K.line(g,px,py-50,px,py-22,BLU,8);K.line(g,px,py-22,px+run*14,py,INK,4);K.line(g,px,py-22,px-run*14,py,INK,4);K.line(g,px,py-44,px-run*14,py-28,INK,3);K.line(g,px,py-44,px+run*14,py-28,INK,3);
      if(S.st==='ang'){var a=S.ang;K.line(g,px,py-40,px+Math.cos(a)*70,py-40-Math.sin(a)*70,YEL,4);K.mono(g,Math.round(a*57)+'°',px+40,py-100,16,INK)}if(S.st==='land')K.txt(g,S.res,480,150,60,S.foul||!S.d?RED:INK)}});
  function lnew(S){S.st='run';S.x=60;S.y=400;S.v=0;S.last=-1;S.board=640;S.ang=0;S.foul=false;S.hold=false}
  function lstep(S,s){if(s<0)return;if(s!==S.last){S.v=Math.min(700,S.v+42);S.last=s;K.sfx('tick')}else S.v=Math.max(0,S.v-30)}
  function ljump(S){var a=S.ang;S.st='air';S.vx=S.v*Math.cos(a)*1.05;S.vy=-S.v*Math.sin(a)*1.05;K.sfx('ui')}

  /* ===== 101. BILLE LABYRINTHE ===== */
  var BL=[{w:[[200,0,20,380],[420,160,20,380],[640,0,20,380]],h:[[310,300],[530,100],[750,450]],s:[90,460],g:[860,80]},
    {w:[[0,180,700,20],[260,360,700,20],[150,0,20,100]],h:[[400,90],[600,90],[300,270],[500,270],[750,270],[200,450],[500,450]],s:[60,60],g:[880,470]},
    {w:[[160,80,20,460],[320,0,20,440],[480,100,20,440],[640,0,20,440],[800,100,20,440]],h:[[240,160],[240,380],[400,480],[560,60],[560,300],[720,480],[720,200],[880,60]],s:[70,480],g:[890,480]}];
  function bload(S){var L=BL[S.lv];S.b={x:L.s[0],y:L.s[1],vx:0,vy:0};S.fall=0}
  PP.mini({id:'mjbille',intro:'Penche le plateau pour guider la bille jusqu\'au trou vert. Ne tombe pas dans les trous noirs ! 3 niveaux, le plus vite possible.',keys:'Flèches / ZQSD pour pencher le plateau',
    init:function(S){S.lv=0;S.falls=0;bload(S)},
    hud:function(S){return '<span>Niveau <b>'+(S.lv+1)+' / 3</b></span><span>Chutes <b>'+S.falls+'</b></span><span>Temps <b>'+S.t.toFixed(1)+' s</b></span>'},
    step:function(S,C,dt){var L=BL[S.lv],b=S.b;if(S.fall>0){S.fall-=dt;if(S.fall<=0)bload(S);return}var ax=lr(C),ay=ud(C);b.vx+=ax*700*dt;b.vy+=ay*700*dt;b.vx*=Math.pow(.6,dt);b.vy*=Math.pow(.6,dt);
      var nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,r=14;function blocked(x,y){if(x<r||y<r||x>W-r||y>H-r)return true;return L.w.some(function(w){return x+r>w[0]&&x-r<w[0]+w[2]&&y+r>w[1]&&y-r<w[1]+w[3]})}
      if(blocked(nx,b.y)){b.vx=-b.vx*.4;nx=b.x}if(blocked(nx,ny)){b.vy=-b.vy*.4;ny=b.y}b.x=nx;b.y=ny;
      if(L.h.some(function(h){return K.dist(h[0],h[1],b.x,b.y)<16})){S.fall=.6;S.falls++;K.sfx('lose')}if(K.dist(L.g[0],L.g[1],b.x,b.y)<18){S.lv++;K.sfx('win');if(S.lv>=3){S.score=Math.max(10,Math.round(1000-S.t*8-S.falls*30));S.win('Les 3 plateaux en <b>'+S.t.toFixed(1)+' s</b> avec '+S.falls+' chute(s). Score <b>'+S.score+'</b>');return}S.C.pop('Niveau réussi !');bload(S)}
      S.score=Math.max(0,Math.round(1000-S.t*8-S.falls*30))},
    draw:function(S,g){var L=BL[S.lv];K.bg(g,'#c89a5a');for(var i=0;i<20;i++)K.line(g,0,i*28,W,i*28+10,'rgba(120,80,40,.15)',2);L.w.forEach(function(w){K.box(g,w[0],w[1],w[2],w[3],'#8a5a3a',INK,2)});L.h.forEach(function(h){K.circ(g,h[0],h[1],18,'#141210')});K.circ(g,L.g[0],L.g[1],20,GRN,INK,3);
      var b=S.b,s=S.fall>0?S.fall/.6:1;K.circ(g,b.x,b.y,14*s,'#c9c6c0',INK,2);K.circ(g,b.x-4*s,b.y-4*s,4*s,'#fff')}});

  /* ===== 102. SERVEUR ===== */
  var DR=[[RED,'Fraise'],[YEL,'Citron'],[BLU,'Myrtille']];
  PP.mini({id:'mjserveur',intro:'Les clients s\'assoient et commandent une boisson. Clique sur la bonne boisson au comptoir (tu peux en porter 2) puis sur la table. S\'ils attendent trop, ils partent fâchés. 5 clients fâchés et c\'est fini.',keys:'Clic sur une boisson, puis sur la table',
    init:function(S){S.tb=[];for(var i=0;i<6;i++)S.tb.push({x:330+(i%3)*220,y:150+Math.floor(i/3)*220,c:null});S.hand=[];S.angry=0;S.sp=1},
    hud:function(S){return '<span>Servis <b>'+S.score+'</b></span><span>Plateau <b>'+S.hand.length+' / 2</b></span><span>Fâchés <b>'+S.angry+' / 5</b></span>'},
    step:function(S,C,dt){S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.9,3-S.t/40);var free=S.tb.filter(function(t){return !t.c});if(free.length){var t=K.pick(free);t.c={d:K.ri(0,2),p:1,pt:Math.max(6,13-S.t/20),col:K.pick([PUR,ORA,GRN,'#e9a0b0',BLU])}}}
      S.tb.forEach(function(t){if(!t.c)return;t.c.p-=dt/t.c.pt;if(t.c.p<=0){t.c=null;S.angry++;K.sfx('hurt');S.C.pop('Client fâché !','#e2361b');if(S.angry>=5)S.end('Clients servis : <b>'+S.score+'</b>')}})},
    mouse:function(S,t,x,y){if(t!=='down')return;DR.forEach(function(d,i){if(inB(x,y,[40,90+i*130,150,110])&&S.hand.length<2){S.hand.push(i);K.sfx('tick')}});if(inB(x,y,[40,480,150,44]))S.hand=[];
      S.tb.forEach(function(tb){if(tb.c&&K.dist(x,y,tb.x,tb.y)<90){var k=S.hand.indexOf(tb.c.d);if(k>=0){S.hand.splice(k,1);S.add(1);K.sfx('pickup');tb.c=null}else{K.sfx('ui');S.C.pop('Pas la bonne boisson','#e2361b')}}})},
    draw:function(S,g){K.bg(g,'#e9d8c0');K.box(g,20,60,190,410,'#8a5a3a',INK,3,8);DR.forEach(function(d,i){var y=90+i*130;K.box(g,40,y,150,110,'#f1ece2',INK,2,8);K.box(g,95,y+20,40,60,d[0],INK,3,6);K.mono(g,d[1],115,y+94,15,INK)});K.box(g,40,480,150,44,'#fff',INK,2,8);K.mono(g,'Vider le plateau',115,502,13,INK);
      S.hand.forEach(function(h,i){K.box(g,250+i*40,490,30,40,DR[h][0],INK,2,4)});K.mono(g,'Plateau :',240,470,14,INK,'left');
      S.tb.forEach(function(t){K.circ(g,t.x,t.y+20,70,'#c89a5a',INK,3);if(t.c){K.circ(g,t.x,t.y-70,26,t.c.col,INK,3);K.circ(g,t.x-8,t.y-74,4,INK);K.circ(g,t.x+8,t.y-74,4,INK);K.box(g,t.x+30,t.y-120,64,50,'#fff',INK,2,10);K.box(g,t.x+50,t.y-112,24,34,DR[t.c.d][0],INK,2,4);K.box(g,t.x-50,t.y+100,100,8,'#d8d0c0');K.box(g,t.x-50,t.y+100,100*t.c.p,8,t.c.p<.3?RED:GRN)}})}});

  /* ===== 103. ARROSAGE ===== */
  PP.mini({id:'mjarrosage',intro:'Tes 12 plantes sèchent. Clique sur une plante pour l\'arroser (une goutte de ton arrosoir). L\'arrosoir est vide ? Clique sur le puits pour le remplir. Une plante qui sèche complètement meurt. 3 plantes mortes et c\'est fini.',keys:'Clic sur une plante · clic sur le puits pour remplir',
    init:function(S){S.p=[];for(var i=0;i<12;i++)S.p.push({x:300+(i%4)*160,y:130+Math.floor(i/4)*150,w:K.rnd(.6,1),dead:false,bloom:0,dr:K.rnd(.04,.07)});S.can=8;S.dead=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Arrosoir <b>'+S.can+' / 8</b></span><span>Mortes <b>'+S.dead+' / 3</b></span>'},
    step:function(S,C,dt){var k=1+S.t/50;S.p.forEach(function(p){if(p.dead)return;p.w-=p.dr*k*dt;if(p.w>.5){p.bloom+=dt;if(p.bloom>=4){p.bloom=0;S.add(5)}}if(p.w<=0){p.dead=true;S.dead++;K.sfx('lose');if(S.dead>=3)S.end('Ton jardin a tenu <b>'+Math.round(S.t)+' s</b>. Score <b>'+S.score+'</b>')}});S.score=Math.max(S.score,0)},
    mouse:function(S,t,x,y){if(t!=='down')return;if(K.dist(x,y,110,270)<70){S.can=8;K.sfx('pickup');return}S.p.forEach(function(p){if(!p.dead&&K.dist(x,y,p.x,p.y)<60){if(S.can<=0){S.C.pop('Arrosoir vide : va au puits !','#e2361b');return}S.can--;p.w=Math.min(1,p.w+.45);S.add(1);K.sfx('tick');K.burst(S,p.x,p.y-30,BLU,8)}})},
    draw:function(S,g){K.bg(g,'#8ab868');K.circ(g,110,270,60,'#8a8378',INK,3);K.circ(g,110,270,42,'#1d4a7a');K.mono(g,'PUITS',110,350,16,INK);
      S.p.forEach(function(p){K.box(g,p.x-30,p.y+20,60,40,'#b8643a',INK,3,6);if(p.dead){K.line(g,p.x,p.y+20,p.x+10,p.y-10,'#6a5a3a',4);return}var c=p.w>.5?'#3a8a3a':p.w>.25?'#8a9a3a':'#a87a3a',h=30+p.w*30;K.line(g,p.x,p.y+20,p.x,p.y+20-h,c,5);K.circ(g,p.x-12,p.y+10-h*.5,10,c);K.circ(g,p.x+12,p.y+4-h*.6,10,c);if(p.w>.5)K.circ(g,p.x,p.y+16-h,12,[RED,YEL,PUR][Math.floor(p.x)%3],INK,2);
        K.box(g,p.x-30,p.y+66,60,7,'#fff',INK,1);K.box(g,p.x-30,p.y+66,60*p.w,7,p.w<.25?RED:BLU)});for(var i=0;i<8;i++)K.circ(g,60+i*14,80,6,i<S.can?BLU:'rgba(255,255,255,.4)',INK,1)}});

  /* ===== 104. POMPIERS ===== */
  var PX=10,PY=5;
  PP.mini({id:'mjpompiers',intro:'Le feu prend dans le quartier et se propage aux maisons voisines. Clique sur une maison en feu pour l\'arroser (un clic par niveau de flammes). Une maison qui brûle trop longtemps est perdue. 90 secondes, 8 maisons perdues et c\'est fini.',keys:'Clic sur une maison en feu',
    init:function(S){S.h=[];for(var i=0;i<PX*PY;i++)S.h.push({f:0,t:0,lost:false});S.sp=1;S.lost=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Perdues <b>'+S.lost+' / 8</b></span><span>Temps <b>'+Math.max(0,Math.ceil(90-S.t))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=90){S.add((PX*PY-S.lost)*5);S.win('Le quartier est sauvé ! '+(PX*PY-S.lost)+' maisons debout. Score <b>'+S.score+'</b>');return}S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.8,2.5-S.t/40);var ok=S.h.filter(function(h){return !h.lost&&!h.f});if(ok.length){var h=K.pick(ok);h.f=1;h.t=0}}
      S.h.forEach(function(h,i){if(!h.f||h.lost)return;h.t+=dt;if(h.t>3.5){h.t=0;if(h.f<3)h.f++;else{h.lost=true;h.f=0;S.lost++;K.sfx('crash');S.C.shake(5);if(S.lost>=8){S.end('Le quartier a brûlé. Score <b>'+S.score+'</b>');return}}var x=i%PX,y=Math.floor(i/PX),nb=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(function(q){return q[0]>=0&&q[1]>=0&&q[0]<PX&&q[1]<PY});var q=K.pick(nb),n=S.h[q[1]*PX+q[0]];if(!n.lost&&!n.f&&Math.random()<.6){n.f=1;n.t=0}}})},
    mouse:function(S,t,x,y){if(t!=='down')return;var cx=Math.floor((x-30)/90),cy=Math.floor((y-40)/96);if(cx<0||cy<0||cx>=PX||cy>=PY)return;var h=S.h[cy*PX+cx];if(h.f>0&&!h.lost){h.f--;h.t=0;S.add(h.f?2:10);K.sfx(h.f?'tick':'pickup');K.burst(S,30+cx*90+45,40+cy*96+40,BLU,10)}},
    draw:function(S,g){K.bg(g,'#5a5856');S.h.forEach(function(h,i){var x=30+(i%PX)*90,y=40+Math.floor(i/PX)*96;if(h.lost){K.box(g,x+12,y+50,66,32,'#2a2826');return}K.box(g,x+14,y+36,62,46,['#e9dcc0','#f1e3c8','#e0d0b0'][i%3],INK,2);g.beginPath();g.moveTo(x+8,y+38);g.lineTo(x+45,y+10);g.lineTo(x+82,y+38);g.closePath();g.fillStyle=['#8a3a2a','#6a4a3a'][i%2];g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();K.box(g,x+38,y+58,14,24,'#6a3a22');
      for(var f=0;f<h.f;f++){var fx=x+25+f*20,fy=y+30-Math.sin(S.t*12+f+i)*4;g.beginPath();g.moveTo(fx-10,fy+20);g.quadraticCurveTo(fx-12,fy,fx,fy-18-h.f*4);g.quadraticCurveTo(fx+12,fy,fx+10,fy+20);g.closePath();g.fillStyle=f%2?YEL:ORA;g.fill()}if(h.f)K.box(g,x+14,y+86,62*(h.t/3.5),5,RED)})}});

  /* ===== 105. BARBOUILLE ===== */
  var BW=48,BH=27,BC=20;
  PP.mini({id:'mjbarbouille',intro:'Toi et 3 robots, chacun avec sa couleur. Partout où tu passes, le sol prend ta couleur. Recouvre le plus de terrain en 60 secondes ! Les pots de peinture font une grosse tache.',keys:'Flèches / ZQSD ou la souris',
    init:function(S){S.g=new Uint8Array(BW*BH);S.pl=[{x:100,y:100,c:BLU},{x:860,y:100,c:RED},{x:100,y:440,c:YEL},{x:860,y:440,c:GRN}].map(function(p,i){p.id=i+1;p.tx=p.x;p.ty=p.y;return p});S.pots=[];S.mx=null},
    hud:function(S){var n=bcount(S);return S.pl.map(function(p,i){return '<span>'+['Toi','Rouge','Jaune','Vert'][i]+' <b>'+Math.round(n[i+1]/(BW*BH)*100)+' %</b></span>'}).join('')+'<span>Temps <b>'+Math.max(0,Math.ceil(60-S.t))+'</b></span>'},
    step:function(S,C,dt){if(S.t>=60){var n=bcount(S),me=n[1],best=Math.max(n[2],n[3],n[4]);S.score=Math.round(me/(BW*BH)*100);if(me>best)S.win('Gagné avec <b>'+S.score+' %</b> du terrain !');else S.end('Tu as <b>'+S.score+' %</b> du terrain. Un robot fait mieux !');return}
      var me=S.pl[0],vx=lr(C),vy=ud(C);if(vx||vy){S.mx=null;var l=Math.hypot(vx,vy);me.x+=vx/l*260*dt;me.y+=vy/l*260*dt}else if(S.mx){me.x+=K.clamp(S.mx[0]-me.x,-260*dt,260*dt);me.y+=K.clamp(S.mx[1]-me.y,-260*dt,260*dt)}
      S.pl.forEach(function(p,i){if(i){var dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);if(d<10||Math.random()<dt*.5){var best=null,bs=-1;for(var k=0;k<8;k++){var x=K.rnd(20,W-20),y=K.rnd(20,H-20),c=S.g[Math.floor(y/BC)*BW+Math.floor(x/BC)],s=(c===p.id?0:c?2:1.5)-K.dist(x,y,p.x,p.y)/500;if(s>bs){bs=s;best=[x,y]}}S.pots.forEach(function(q){if(K.dist(q.x,q.y,p.x,p.y)<300)best=[q.x,q.y]});p.tx=best[0];p.ty=best[1]}else{p.x+=dx/d*230*dt;p.y+=dy/d*230*dt}}
        p.x=K.clamp(p.x,10,W-10);p.y=K.clamp(p.y,10,H-10);bpaint(S,p,1);S.pots.forEach(function(q){if(!q.dead&&K.dist(q.x,q.y,p.x,p.y)<24){q.dead=true;bpaint(S,p,5);if(!i)K.sfx('pickup')}})});S.pots=S.pots.filter(function(q){return !q.dead});if(S.pots.length<2&&Math.random()<dt*.4)S.pots.push({x:K.rnd(60,W-60),y:K.rnd(60,H-60)})},
    mouse:function(S,t,x,y){if(t==='move'||t==='down')S.mx=[x,y]},
    draw:function(S,g){K.bg(g,'#f1ece2');var cols=[null,BLU,RED,YEL,GRN];for(var i=0;i<BW*BH;i++){var c=S.g[i];if(c){g.fillStyle=cols[c];g.fillRect((i%BW)*BC,Math.floor(i/BW)*BC,BC,BC)}}S.pots.forEach(function(q){K.box(g,q.x-12,q.y-14,24,28,'#fff',INK,3,4);K.box(g,q.x-12,q.y-14,24,8,PUR)});
      S.pl.forEach(function(p,i){K.circ(g,p.x,p.y,14,p.c,INK,3);if(!i)K.circ(g,p.x,p.y,5,'#fff')})}});
  function bpaint(S,p,r){var cx=Math.floor(p.x/BC),cy=Math.floor(p.y/BC);for(var y=cy-r;y<=cy+r;y++)for(var x=cx-r;x<=cx+r;x++){if(x<0||y<0||x>=BW||y>=BH)continue;if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r+.5)S.g[y*BW+x]=p.id}}
  function bcount(S){var n=[0,0,0,0,0];for(var i=0;i<S.g.length;i++)n[S.g[i]]++;return n}

  /* ===== 106. NÉNUPHARS ===== */
  function gnew(S){S.rows=[];for(var r=0;r<7;r++){var d=r%2?1:-1,sp=(40+r*8)*(1+S.lv*.15),pads=[],n=K.ri(3,4),gap=W/n;for(var i=0;i<n;i++)pads.push(i*gap+K.rnd(0,gap*.4));S.rows.push({y:440-(r+1)*56,d:d,v:sp,pads:pads,w:Math.max(70,110-S.lv*6)})}S.fr={x:W/2,r:-1,jt:0};}
  PP.mini({id:'mjgrenouille',intro:'Aide la grenouille à traverser la mare en sautant de nénuphar en nénuphar. Ils dérivent : saute au bon moment, et ne te laisse pas emporter hors de l\'écran !',keys:'<kbd>Espace</kbd>, <kbd>↑</kbd> ou clic : sauter',
    init:function(S){S.lv=0;S.life=3;gnew(S)},
    hud:function(S){return '<span>Traversées <b>'+S.lv+'</b></span><span>Score <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){S.rows.forEach(function(r){r.pads=r.pads.map(function(x){x+=r.d*r.v*dt;if(x>W+80)x-=W+160;if(x<-80)x+=W+160;return x})});var f=S.fr;if(f.jt>0){f.jt-=dt;if(f.jt<=0)gland(S)}else if(f.r>=0&&f.r<7){var row=S.rows[f.r];f.x+=row.d*row.v*dt;if(f.x<-10||f.x>W+10)gdie(S,'Emportée hors de la mare !')}},
    key:function(S,k,down){if(down&&act(k))gjump(S)},mouse:function(S,t){if(t==='down')gjump(S)},
    draw:function(S,g){K.bg(g,'#2a7a9a');K.box(g,0,440,W,100,'#6c9a4a');K.box(g,0,0,W,48,'#6c9a4a');for(var i=0;i<12;i++)K.line(g,(i*97+S.t*20)%W,60+(i*53)%360,(i*97+S.t*20)%W+30,60+(i*53)%360,'rgba(255,255,255,.2)',2);
      S.rows.forEach(function(r){r.pads.forEach(function(x){g.beginPath();g.ellipse(x,r.y,r.w/2,20,0,.3,Math.PI*2-.3+.3);g.lineTo(x,r.y);g.closePath();g.fillStyle='#3a9a4a';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()})});
      var f=S.fr,y=f.r<0?470:f.r>=7?24:S.rows[f.r].y,lift=f.jt>0?Math.sin((1-f.jt/.3)*Math.PI)*30:0;if(f.jt>0){var y0=f.r-1<0?470:S.rows[f.r-1].y;y=y0+(y-y0)*(1-f.jt/.3)}K.circ(g,f.x,y-lift,17,GRN,INK,3);K.circ(g,f.x-8,y-14-lift,7,'#fff',INK,2);K.circ(g,f.x+8,y-14-lift,7,'#fff',INK,2);K.circ(g,f.x-8,y-14-lift,3,INK);K.circ(g,f.x+8,y-14-lift,3,INK)}});
  function gjump(S){var f=S.fr;if(f.jt>0)return;f.r++;f.jt=.3;K.sfx('tick')}
  function gland(S){var f=S.fr;if(f.r>=7){S.lv++;S.add(100+S.life*10);K.sfx('win');S.C.pop('Traversée !');gnew(S);return}var row=S.rows[f.r];if(row.pads.some(function(x){return Math.abs(x-f.x)<row.w/2})){S.add(5)}else gdie(S,'Plouf !')}
  function gdie(S,m){S.life--;K.sfx('lose');S.C.pop(m,'#e2361b');if(S.life<=0){S.end('Traversées : <b>'+S.lv+'</b> · score <b>'+S.score+'</b>');return}S.fr={x:W/2,r:-1,jt:0}}

  /* ===== 107. SURF ===== */
  PP.mini({id:'mjsurf',intro:'Glisse sur la vague ! Monte et descends sur la vague, attrape les étoiles, évite les rochers. Saute à la crête avec Espace et fais des vrilles avec ← → en l\'air, mais retombe bien à plat ! 3 vies.',keys:'<kbd>↑</kbd> <kbd>↓</kbd> monter / descendre · <kbd>Espace</kbd> sauter à la crête · <kbd>←</kbd> <kbd>→</kbd> vrilles en l\'air',
    init:function(S){S.y=300;S.vy=0;S.air=false;S.rot=0;S.spin=0;S.o=[];S.sp=0;S.life=3;S.d=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var spd=260+S.t*3;S.d+=spd*dt;var crest=170+Math.sin(S.t*.7)*30,base=470;
      if(!S.air){S.vy+=ud(C)*900*dt;S.vy*=Math.pow(.1,dt);S.y+=S.vy*dt;if(S.y<crest){S.y=crest;S.vy=0}if(S.y>base){S.y=base;S.vy=0}S.rot=0}
      else{S.vy+=900*dt;S.y+=S.vy*dt;var r=lr(C);S.rot+=r*7*dt;S.spin+=Math.abs(r*7*dt);if(S.y>=crest&&S.vy>0){S.air=false;var a=((S.rot%6.283)+6.283)%6.283;if(a<.6||a>5.68){var turns=Math.floor(S.spin/6.0);if(turns>0){S.add(turns*50);S.C.pop(turns+' vrille'+(turns>1?'s':'')+' ! +'+turns*50);K.sfx('win')}else K.sfx('tick')}else{S.life--;K.sfx('crash');S.C.shake(8);S.C.pop('Chute !','#e2361b');if(S.life<=0){S.end('Score <b>'+S.score+'</b>');return}}S.rot=0;S.spin=0}}
      S.sp-=dt;if(S.sp<=0){S.sp=K.rnd(.5,1.2);S.o.push({x:W+30,y:K.rnd(crest+20,base),t:Math.random()<.45?'r':'s'})}S.o.forEach(function(o){o.x-=spd*dt;if(!o.dead&&Math.abs(o.x-240)<26&&Math.abs(o.y-S.y)<26&&!S.air){o.dead=true;if(o.t==='s'){S.add(10);K.sfx('pickup')}else{S.life--;K.sfx('crash');S.C.shake(8);S.C.pop('Rocher !','#e2361b');if(S.life<=0)S.end('Score <b>'+S.score+'</b>')}}});S.o=S.o.filter(function(o){return o.x>-40&&!o.dead});S.add(0);S.crest=crest},
    key:function(S,k,down){if(down&&k==='Space'&&!S.air&&S.y<(S.crest||170)+40){S.air=true;S.vy=-560;S.spin=0;K.sfx('ui')}},
    draw:function(S,g){K.bg(g,'#a9d6ef');var crest=S.crest||170;g.beginPath();g.moveTo(0,H);for(var x=0;x<=W;x+=20)g.lineTo(x,crest-10+Math.sin(x*.02+S.t*3)*8);g.lineTo(W,H);g.closePath();g.fillStyle='#2a7ab0';g.fill();g.beginPath();for(x=0;x<=W;x+=20)g.lineTo(x,crest-10+Math.sin(x*.02+S.t*3)*8);g.strokeStyle='#fff';g.lineWidth=6;g.stroke();
      for(var i=0;i<14;i++)K.line(g,((i*131)-S.d*.6)%W+W*(((i*131)-S.d*.6)%W<0?1:0),crest+40+(i*37)%260,((i*131)-S.d*.6)%W+40+W*(((i*131)-S.d*.6)%W<0?1:0),crest+40+(i*37)%260,'rgba(255,255,255,.3)',3);
      S.o.forEach(function(o){if(o.t==='s')star(g,o.x,o.y,14,YEL);else{g.beginPath();g.moveTo(o.x-24,o.y+14);g.lineTo(o.x-10,o.y-18);g.lineTo(o.x+14,o.y-14);g.lineTo(o.x+24,o.y+14);g.closePath();g.fillStyle='#5a5856';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}});
      g.save();g.translate(240,S.y);g.rotate(S.rot);K.box(g,-34,4,68,10,YEL,INK,2,5);K.line(g,0,4,-6,-18,INK,4);K.line(g,0,4,8,-18,INK,4);K.box(g,-6,-46,12,30,RED,INK,2,4);K.circ(g,0,-56,10,'#d9a47a',INK,2);K.line(g,-6,-38,-22,-30,INK,3);K.line(g,6,-38,22,-44,INK,3);g.restore()}});
})();
