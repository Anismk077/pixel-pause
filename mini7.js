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
  /* mjdefense retiré (v-tri) */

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

  /* ===== 103. ARROSAGE ===== */
  /* mjarrosage retiré (v-tri) */

})();
