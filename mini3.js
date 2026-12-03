/* Pixel Pause — mini-jeux, lot 3 */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}
  function act(k){return k==='Space'||k==='Enter'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'}

  /* ===== 31. GLOUTON : mange plus petit que toi ===== */
  var GC=[RED,YEL,GRN,BLU,PUR,ORA];
  PP.mini({id:'mjglouton',intro:'Tu es la bulle blanche. Mange les bulles plus petites que toi, fuis les plus grosses. Le monde est plus grand que l\'écran.',keys:'Souris (ta bulle suit le pointeur) ou flèches',
    init:function(S){S.p={x:1000,y:1000,r:18};S.b=[];for(var i=0;i<70;i++)S.b.push(gb(S));S.mx=null},
    step:function(S,C,dt){var p=S.p,sp=260*Math.pow(18/p.r,.35),vx=lr(C),vy=ud(C);if(vx||vy){S.mx=null;var l=Math.hypot(vx,vy);p.x+=vx/l*sp*dt;p.y+=vy/l*sp*dt}else if(S.mx){var dx=S.mx[0]-W/2,dy=S.mx[1]-H/2,d=Math.hypot(dx,dy);if(d>8){var k=Math.min(1,d/150);p.x+=dx/d*sp*k*dt;p.y+=dy/d*sp*k*dt}}
      p.x=K.clamp(p.x,0,2000);p.y=K.clamp(p.y,0,2000);
      S.b.forEach(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<0||b.x>2000)b.vx=-b.vx;if(b.y<0||b.y>2000)b.vy=-b.vy;if(b.r>p.r*1.1&&K.dist(b.x,b.y,p.x,p.y)<500){var dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy)||1;b.vx+=dx/d*60*dt;b.vy+=dy/d*60*dt;var v=Math.hypot(b.vx,b.vy),mv=120*Math.pow(18/b.r,.3);if(v>mv){b.vx*=mv/v;b.vy*=mv/v}}
        var d=K.dist(b.x,b.y,p.x,p.y);if(d<p.r&&b.r<p.r*.92){p.r=Math.sqrt(p.r*p.r+b.r*b.r*.6);S.add(Math.round(b.r));b.dead=true;K.sfx('eat')}else if(d<b.r&&p.r<b.r*.92){K.sfx('die');S.end('Mangé ! Taille <b>'+Math.round(p.r)+'</b> · score <b>'+S.score+'</b>')}});
      S.b=S.b.filter(function(b){return !b.dead});while(S.b.length<70)S.b.push(gb(S))},
    mouse:function(S,t,x,y){if(t==='move'||t==='down')S.mx=[x,y]},
    draw:function(S,g){var p=S.p,z=Math.max(.45,Math.min(1,30/p.r+.3));K.bg(g,'#f1ece2');g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-p.x,-p.y);g.strokeStyle='rgba(20,18,16,.08)';g.lineWidth=1;for(var i=0;i<=2000;i+=80){K.line(g,i,0,i,2000,'rgba(20,18,16,.08)',1);K.line(g,0,i,2000,i,'rgba(20,18,16,.08)',1)}
      K.box(g,0,0,2000,2000,null,INK,6);S.b.forEach(function(b){K.circ(g,b.x,b.y,b.r,b.c,b.r>p.r*.92?RED:INK,b.r>p.r*.92?4:2)});K.circ(g,p.x,p.y,p.r,'#fff',INK,4);g.restore()}});
  function gb(S){var r=Math.random()<.85?K.rnd(5,S.p.r*.9):K.rnd(S.p.r*1.1,S.p.r*2.2),x,y;do{x=K.rnd(2000);y=K.rnd(2000)}while(K.dist(x,y,S.p.x,S.p.y)<400);return {x:x,y:y,r:r,c:K.pick(GC),vx:K.rnd(-40,40),vy:K.rnd(-40,40)}}

  /* ===== 32. LASERS ===== */
  PP.mini({id:'mjlaser',intro:'Des lasers balaient l\'arène. Esquive-les et ramasse les étoiles. Un laser rouge clignote avant de s\'allumer.',keys:'Flèches / ZQSD ou la souris',
    init:function(S){S.x=W/2;S.y=H/2;S.L=[];S.sp=1;S.star=gst();S.mx=null},
    step:function(S,C,dt){var vx=lr(C),vy=ud(C);if(vx||vy){S.mx=null;S.x+=vx*320*dt;S.y+=vy*320*dt}else if(S.mx){S.x+=K.clamp(S.mx[0]-S.x,-360*dt,360*dt);S.y+=K.clamp(S.mx[1]-S.y,-360*dt,360*dt)}S.x=K.clamp(S.x,12,W-12);S.y=K.clamp(S.y,12,H-12);
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.5,2-S.t/40);var t=K.pick(['h','v','r']);S.L.push({t:t,p:t==='h'?K.rnd(30,H-30):K.rnd(30,W-30),a:K.rnd(6),va:K.pick([-1,1])*K.rnd(.4,.9),warn:1,life:t==='r'?4:1.2,cx:K.rnd(200,W-200),cy:K.rnd(150,H-150)})}
      S.L=S.L.filter(function(l){if(l.warn>0){l.warn-=dt;return true}l.life-=dt;if(l.t==='r')l.a+=l.va*dt;var d;if(l.t==='h')d=Math.abs(S.y-l.p);else if(l.t==='v')d=Math.abs(S.x-l.p);else d=Math.abs((S.x-l.cx)*Math.sin(l.a)-(S.y-l.cy)*Math.cos(l.a));
        if(d<12){K.sfx('die');K.burst(S,S.x,S.y,RED,30);S.end('Tenu <b>'+S.t.toFixed(1)+' s</b> · étoiles <b>'+S.stars+'</b> · score <b>'+S.score+'</b>')}return l.life>0});
      if(K.dist(S.x,S.y,S.star[0],S.star[1])<24){S.stars=(S.stars||0)+1;S.add(50);K.sfx('pickup');S.star=gst()}S.score=Math.floor(S.t*10)+(S.stars||0)*50},
    mouse:function(S,t,x,y){if(t==='move'||t==='down')S.mx=[x,y]},
    draw:function(S,g){K.bg(g,'#0e0d12');S.L.forEach(function(l){var c=l.warn>0?(Math.floor(l.warn*10)%2?'rgba(226,54,27,.5)':'rgba(226,54,27,.15)'):RED,w=l.warn>0?2:10;
      if(l.t==='h')K.line(g,0,l.p,W,l.p,c,w);else if(l.t==='v')K.line(g,l.p,0,l.p,H,c,w);else{var dx=Math.cos(l.a)*1200,dy=Math.sin(l.a)*1200;K.line(g,l.cx-dx,l.cy-dy,l.cx+dx,l.cy+dy,c,w);K.circ(g,l.cx,l.cy,10,'#3a3630',CR,2)}if(l.warn<=0&&w>2){g.globalAlpha=.3;if(l.t==='h')K.line(g,0,l.p,W,l.p,'#fff',3);else if(l.t==='v')K.line(g,l.p,0,l.p,H,'#fff',3);g.globalAlpha=1}});
      star(g,S.star[0],S.star[1],14,YEL);K.circ(g,S.x,S.y,11,CR,BLU,3)}});
  function gst(){return [K.rnd(60,W-60),K.rnd(60,H-60)]}
  function star(g,x,y,r,c){g.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}

  /* ===== 33. PASSERELLE ===== */
  function pnext(S){var last=S.pil[S.pil.length-1];S.pil.push({x:last.x+last.w+K.rnd(60,300),w:K.rnd(30,100)})}
  PP.mini({id:'mjpasserelle',intro:'Maintiens pour faire pousser le pont, relâche pour le poser. Il doit tomber pile sur le pilier suivant. Le centre rouge donne un bonus.',keys:'Maintiens <kbd>Espace</kbd> ou le clic',
    init:function(S){S.pil=[{x:80,w:90}];pnext(S);pnext(S);S.st='wait';S.len=0;S.ang=0;S.cam=0;S.hx=150;S.hold=false},
    step:function(S,C,dt){var hold=C.keys.Space||S.hold,a=S.pil[0],b=S.pil[1];
      if(S.st==='wait'&&hold)S.st='grow';if(S.st==='grow'){S.len+=420*dt;if(!hold)S.st='fall'}
      if(S.st==='fall'){S.ang+=5*dt;if(S.ang>=Math.PI/2){S.ang=Math.PI/2;var tip=a.x+a.w+S.len;S.ok=tip>=b.x&&tip<=b.x+b.w;if(S.ok&&Math.abs(tip-(b.x+b.w/2))<7){S.add(2);S.C.pop('Parfait ! +2','#e2361b');K.sfx('pickup')}S.st='walk';S.tx=S.ok?b.x+b.w-20:tip+10;K.sfx('ui')}}
      if(S.st==='walk'){S.hx+=300*dt;if(S.hx>=S.tx){S.hx=S.tx;if(S.ok){S.add(1);S.st='scroll'}else{S.st='drop';S.vy=0}}}
      if(S.st==='drop'){S.vy+=1500*dt;S.hy=(S.hy||0)+S.vy*dt;if(S.hy>300){K.sfx('die');S.end('<b>'+S.score+'</b> points')}}
      if(S.st==='scroll'){var tgt=b.x-80+ (90-b.w);S.cam+=(b.x-80-S.cam)*Math.min(1,dt*6);if(Math.abs(b.x-80-S.cam)<2){S.cam=b.x-80;S.pil.shift();pnext(S);S.len=0;S.ang=0;S.st='wait'}}},
    mouse:function(S,t){if(t==='down')S.hold=true;if(t==='up')S.hold=false},
    draw:function(S,g){K.bg(g,'#f3c99a');K.circ(g,800,120,60,'#ffe2b0');g.save();g.translate(-S.cam,0);S.pil.forEach(function(p,i){K.box(g,p.x,360,p.w,H-360,INK);if(i)K.box(g,p.x+p.w/2-5,360,10,6,RED)});
      var a=S.pil[0];if(S.len>0){g.save();g.translate(a.x+a.w,360);g.rotate(-Math.PI/2+S.ang);K.line(g,0,0,S.len,0,'#5b3b22',6);g.restore()}
      var hy=360-(S.hy||0)*-1;g.save();g.translate(S.hx,360+(S.hy||0));K.box(g,-12,-34,24,30,RED,INK,3,6);K.box(g,-13,-40,26,8,INK);K.line(g,-6,-4,-6,0,INK,4);K.line(g,6,-4,6,0,INK,4);g.restore();g.restore()}});

  /* ===== 34. CORDE À SAUTER ===== */
  PP.mini({id:'mjcorde',intro:'La corde tourne de plus en plus vite. Saute au bon moment quand elle passe sous tes pieds !',keys:'<kbd>Espace</kbd> ou clic',
    init:function(S){S.a=Math.PI;S.v=3;S.y=0;S.vy=0;S.passed=false},
    step:function(S,C,dt){S.v=3+S.score*.08+Math.sin(S.t*.5)*.3;S.a+=S.v*dt;S.vy-=1800*dt;S.y=Math.max(0,S.y+S.vy*dt);if(S.y===0)S.vy=0;
      var ph=((S.a%6.283)+6.283)%6.283;if(ph>4.4&&ph<5.0&&!S.passed){if(S.y<18){K.sfx('crash');C.shake(8);S.end('<b>'+S.score+'</b> sauts')}else{S.passed=true;S.add(1);K.sfx('tick')}}if(ph<4.4||ph>5.0)S.passed=ph>5.0&&S.passed},
    key:function(S,k,down){if(down&&act(k)&&S.y===0)S.vy=560},
    mouse:function(S,t){if(t==='down'&&S.y===0)S.vy=560},
    draw:function(S,g){K.bg(g,'#a9d6ef');K.box(g,0,420,W,120,'#6c9a4a');var ph=S.a,ry=300-Math.sin(ph)*130,front=Math.cos(ph)>0;
      function rope(){g.beginPath();g.moveTo(220,300);g.quadraticCurveTo(W/2,ry+(ry-300)*.9,740,300);g.strokeStyle=RED;g.lineWidth=5;g.stroke()}if(!front)rope();
      [[200,1],[760,-1]].forEach(function(p){K.box(g,p[0]-14,300,28,80,p[1]>0?BLU:PUR,INK,3,6);K.circ(g,p[0],285,14,'#d9a47a',INK,3);K.line(g,p[0],380,p[0]-8,420,INK,5);K.line(g,p[0],380,p[0]+8,420,INK,5)});
      var y=420-S.y;K.box(g,W/2-14,y-90,28,55,YEL,INK,3,6);K.circ(g,W/2,y-104,15,'#d9a47a',INK,3);K.line(g,W/2-6,y-35,W/2-10,y,INK,5);K.line(g,W/2+6,y-35,W/2+10,y,INK,5);if(front)rope()}});

  /* ===== 35. CRÊPES ===== */
  PP.mini({id:'mjcrepes',intro:'3 poêles. Retourne chaque crêpe quand elle est dorée (barre verte), puis sers-la quand l\'autre face est dorée aussi. Brûlée = raté ! 3 ratés et c\'est fini.',keys:'Clic sur une poêle, ou <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>',
    init:function(S){S.p=[0,1,2].map(function(){return {s:0,c:0,sp:K.rnd(.18,.3)}});S.miss=0},
    hud:function(S){return '<span>Crêpes servies <b>'+S.score+'</b></span><span>Ratées <b>'+S.miss+' / 3</b></span>'},
    step:function(S,C,dt){S.p.forEach(function(p){if(p.s===0){p.w=(p.w||0)+dt;if(p.w>K.rnd(.4,1.4)){p.s=1;p.c=0;p.w=0;p.sp=K.rnd(.18,.3)+S.score*.006}}else if(p.s<3){p.c+=p.sp*dt;if(p.c>1){p.s=4;p.burn=1;S.miss++;K.sfx('hurt');if(S.miss>=3)S.end('<b>'+S.score+'</b> crêpes servies.')}}else if(p.s===4){p.burn-=dt;if(p.burn<=0)p.s=0}else if(p.s===5){p.fl-=dt;if(p.fl<=0){p.s=2;p.c=0}}})},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-3])$/.exec(k);if(down&&m)cp(S,+m[2]-1)},
    mouse:function(S,t,x){if(t==='down')cp(S,K.clamp(Math.floor(x/320),0,2))},
    draw:function(S,g){K.bg(g,'#3a2a1e');S.p.forEach(function(p,i){var x=160+i*320,y=300;K.box(g,x-130,y+40,260,40,'#4a4540',INK,3,8);K.circ(g,x,y,110,'#2b2622',INK,4);K.box(g,x+100,y-8,120,16,'#2b2622',INK,3,6);
      if(p.s===1||p.s===2||p.s===4){var c=p.s===4?'#3a2010':p.c<.6?'#f3e0a0':p.c<.85?'#d9a040':'#8a4a1a';K.circ(g,x,y,86,c,INK,2);if(p.s===2){K.circ(g,x-20,y-10,8,'rgba(0,0,0,.12)');K.circ(g,x+25,y+15,10,'rgba(0,0,0,.12)')}}
      if(p.s===5){var h=Math.sin((1-p.fl/.4)*Math.PI)*120;g.save();g.translate(x,y-h);g.scale(1,Math.cos((1-p.fl/.4)*Math.PI*2)*.9+.1);K.circ(g,0,0,86,'#d9a040',INK,2);g.restore()}
      if(p.s===1||p.s===2){K.box(g,x-80,120,160,16,'#2b2622',CR,2);K.box(g,x-80+160*.6,120,160*.25,16,GRN);K.box(g,x-80+160*Math.min(1,p.c)-3,114,6,28,YEL,INK,2);K.mono(g,p.s===1?'retourner':'servir',x,100,14,CR)}K.mono(g,String(i+1),x,470,20,CR)})}});
  function cp(S,i){var p=S.p[i];if(p.s!==1&&p.s!==2)return;var good=p.c>=.6&&p.c<=.85;if(!good){p.s=4;p.burn=.8;S.miss++;K.sfx('hurt');if(S.miss>=3)S.end('<b>'+S.score+'</b> crêpes servies.');return}
    if(p.s===1){p.s=5;p.fl=.4;K.sfx('ui')}else{p.s=0;p.w=0;S.add(1);K.sfx('pickup');K.burst(S,160+i*320,300,YEL,14)}}

  /* ===== 36. TRI SÉLECTIF ===== */
  var TR=[['Bouteille','verre',GRN],['Journal','papier',BLU],['Canette','plastique',YEL],['Pot','verre',GRN],['Carton','papier',BLU],['Flacon','plastique',YEL],['Brique','plastique',YEL],['Bocal','verre',GRN],['Enveloppe','papier',BLU]];
  var BINS=[['verre',GRN],['papier',BLU],['plastique',YEL]];
  PP.mini({id:'mjtri',intro:'Les déchets arrivent sur le tapis. Envoie chacun dans la bonne poubelle : verre (vert), papier (bleu), emballages (jaune). 3 erreurs et c\'est fini.',keys:'<kbd>1</kbd> verre · <kbd>2</kbd> papier · <kbd>3</kbd> emballages · ou clic sur la poubelle',
    init:function(S){S.q=[];S.sp=0;S.err=0;S.x=0},
    hud:function(S){return '<span>Triés <b>'+S.score+'</b></span><span>Erreurs <b>'+S.err+' / 3</b></span>'},
    step:function(S,C,dt){var v=60+S.score*3;S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.8,2.4-S.score*.05);S.q.push({x:-60,o:K.pick(TR)})}S.q.forEach(function(q){q.x+=v*dt});if(S.q[0]&&S.q[0].x>W-120){S.q.shift();terr(S)}},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-3])$/.exec(k);if(down&&m)tsort(S,+m[2]-1)},
    mouse:function(S,t,x,y){if(t==='down'&&y>330)tsort(S,K.clamp(Math.floor((x-120)/240),0,2))},
    draw:function(S,g){K.bg(g,'#2b2622');K.box(g,0,190,W,30,'#4a4540',INK,3);for(var i=0;i<16;i++){var xx=((i*64+S.t*(60+S.score*3))%1024)-32;K.line(g,xx,195,xx,215,'#3a3630',3)}
      S.q.forEach(function(q,i){var o=q.o;K.box(g,q.x-40,110,80,80,o[2],INK,3,10);K.mono(g,o[0],q.x,150,13,INK);if(i===0)K.mono(g,'▼',q.x,95,18,CR)});
      BINS.forEach(function(b,i){var x=240+i*240;K.box(g,x-80,350,160,150,b[1],INK,4,12);K.box(g,x-90,335,180,24,b[1],INK,4,6);K.txt(g,b[0].toUpperCase(),x,430,26,INK);K.mono(g,String(i+1),x,470,16,INK)})}});
  function tsort(S,i){var q=S.q.shift();if(!q)return;if(q.o[1]===BINS[i][0]){S.add(1);K.sfx('pickup');K.burst(S,240+i*240,350,BINS[i][1],10)}else terr(S)}
  function terr(S){S.err++;K.sfx('hurt');S.C.shake(6);if(S.err>=3)S.end('<b>'+S.score+'</b> déchets bien triés.')}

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

  /* ===== 39. WESTERN : duel au soleil ===== */
  function wround(S){S.ph='wait';S.go=K.rnd(1.5,4);S.tt=0;S.res='';S.ai=S.mode==='duel'?0:Math.max(.2,.55-S.lvl*.04)}
  PP.mini({id:'mjwestern',intro:function(m){return m==='duel'?'Deux cow-boys, un même clavier. Dégaine au signal « FEU ! ». Trop tôt = manche perdue. 5 manches gagnantes.':'Dégaine au signal « FEU ! », plus vite que le bandit. Chaque bandit est plus rapide. Trop tôt = perdu.'},keys:function(m){return m==='duel'?'Joueur 1 <kbd>A</kbd> (ou <kbd>Q</kbd>) · Joueur 2 <kbd>L</kbd>':'<kbd>Espace</kbd> ou clic pour tirer'},
    init:function(S){S.lvl=0;S.pts=[0,0];wround(S)},
    hud:function(S){return S.mode==='duel'?'<span>J1 <b>'+S.pts[0]+'</b> – <b>'+S.pts[1]+'</b> J2</span>':'<span>Bandits battus <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){S.tt+=dt;if(S.ph==='wait'&&S.tt>=S.go){S.ph='fire';S.tt=0;K.sfx('go')}else if(S.ph==='fire'&&S.mode!=='duel'&&S.tt>=S.ai){wshot(S,1)}else if(S.ph==='res'&&S.tt>1.6){if(S.mode==='duel'&&Math.max(S.pts[0],S.pts[1])>=5){S.end('<b>Joueur '+(S.pts[0]>S.pts[1]?1:2)+'</b> gagne '+Math.max.apply(null,S.pts)+' – '+Math.min.apply(null,S.pts)+' !',true)}else if(S.mode!=='duel'&&S.lost)S.end('Le bandit '+(S.lvl+1)+' a été plus rapide. Bandits battus : <b>'+S.score+'</b>');else wround(S)}},
    key:function(S,k,down){if(!down)return;if(S.mode==='duel'){if(k==='KeyA'||k==='KeyQ')wshot(S,0);if(k==='KeyL')wshot(S,1)}else if(k==='Space'||k==='Enter')wshot(S,0)},
    mouse:function(S,t,x){if(t==='down')wshot(S,S.mode==='duel'?(x<W/2?0:1):0)},
    draw:function(S,g){K.bg(g,S.ph==='fire'?'#f3c99a':'#e9a86a');K.circ(g,W/2,140,60,'#fff2c0');K.box(g,0,380,W,160,'#c89a5a');
      [[200,0],[760,1]].forEach(function(p){var dead=S.ph==='res'&&S.loser===p[1],x=p[0],dir=p[1]?-1:1;g.save();g.translate(x,380);if(dead)g.rotate(dir*-1.2);K.box(g,-16,-100,32,60,p[1]?INK:'#6a3a1a',CR,2,6);K.circ(g,0,-115,15,'#d9a47a',INK,3);K.box(g,-26,-128,52,6,INK);K.box(g,-14,-145,28,18,INK);K.line(g,-8,-40,-10,0,INK,6);K.line(g,8,-40,10,0,INK,6);
        if(S.ph==='res'&&S.winner===p[1])K.line(g,dir*10,-80,dir*44,-84,'#4a4540',6);g.restore()});
      if(S.ph==='wait')K.txt(g,'Attends…',W/2,300,60,INK);if(S.ph==='fire')K.txt(g,'FEU !',W/2,300,110,RED);if(S.ph==='res')K.txt(g,S.res,W/2,300,44,INK)}});
  function wshot(S,who){if(S.ph==='wait'){S.ph='res';S.tt=0;S.loser=who;S.winner=1-who;S.res=(S.mode==='duel'?'Joueur '+(who+1):who?'Le bandit':'Toi')+' : trop tôt !';if(S.mode==='duel')S.pts[1-who]++;else if(who===0)S.lost=true;else{S.add(1);S.lvl++}K.sfx('hurt');return}
    if(S.ph!=='fire')return;var ms=Math.round(S.tt*1000);S.ph='res';S.tt=0;S.winner=who;S.loser=1-who;K.sfx('shoot');if(S.mode==='duel'){S.pts[who]++;S.res='Joueur '+(who+1)+' en '+ms+' ms'}else if(who===0){S.add(1);S.lvl++;S.res='Touché en '+ms+' ms';S.C.win&&0}else{S.lost=true;S.res='Le bandit tire en '+ms+' ms'}}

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

  /* ===== 41. POINTS ET CASES ===== */
  var DN=5;
  function dinit(S){S.h={};S.v={};S.box={};S.turn=0;S.sc=[0,0];S.ai=0}
  function dkey(t,r,c){return t+r+'_'+c}
  function dclose(S,who){var got=0;for(var r=0;r<DN-1;r++)for(var c=0;c<DN-1;c++){var k=r+'_'+c;if(S.box[k]!=null)continue;if(S.h[dkey('h',r,c)]&&S.h[dkey('h',r+1,c)]&&S.v[dkey('v',r,c)]&&S.v[dkey('v',r,c+1)]){S.box[k]=who;S.sc[who]++;got++}}return got}
  function dlines(S){var L=[];for(var r=0;r<DN;r++)for(var c=0;c<DN-1;c++)if(!S.h[dkey('h',r,c)])L.push(['h',r,c]);for(r=0;r<DN-1;r++)for(c=0;c<DN;c++)if(!S.v[dkey('v',r,c)])L.push(['v',r,c]);return L}
  function dsides(S,r,c){return (S.h[dkey('h',r,c)]?1:0)+(S.h[dkey('h',r+1,c)]?1:0)+(S.v[dkey('v',r,c)]?1:0)+(S.v[dkey('v',r,c+1)]?1:0)}
  function dplay(S,l){var o=l[0]==='h'?S.h:S.v;o[dkey(l[0],l[1],l[2])]=1;K.sfx('ui');var g=dclose(S,S.turn);if(g)K.sfx('pickup');else S.turn=1-S.turn;
    if(S.sc[0]+S.sc[1]===(DN-1)*(DN-1)){var a=S.sc[0],b=S.sc[1];if(S.mode==='duel')S.end(a===b?'Égalité '+a+' – '+b:'<b>Joueur '+(a>b?1:2)+'</b> gagne '+Math.max(a,b)+' – '+Math.min(a,b),true);else if(a>b)S.win('Tu gagnes <b>'+a+' – '+b+'</b> !',true);else S.end(a===b?'Égalité '+a+' – '+b:'L\'ordi gagne '+b+' – '+a,true)}}
  function dbad(S,l){/* une ligne qui donne une 3e côte à une case */var cells=l[0]==='h'?[[l[1]-1,l[2]],[l[1],l[2]]]:[[l[1],l[2]-1],[l[1],l[2]]];return cells.some(function(p){return p[0]>=0&&p[1]>=0&&p[0]<DN-1&&p[1]<DN-1&&dsides(S,p[0],p[1])===2})}
  function dgood(S,l){var cells=l[0]==='h'?[[l[1]-1,l[2]],[l[1],l[2]]]:[[l[1],l[2]-1],[l[1],l[2]]];return cells.some(function(p){return p[0]>=0&&p[1]>=0&&p[0]<DN-1&&p[1]<DN-1&&dsides(S,p[0],p[1])===3})}
  PP.mini({id:'mjcases',rec:false,intro:function(m){return 'Chacun son tour, trace un trait entre deux points voisins. Celui qui ferme une case la gagne et rejoue. '+(m==='duel'?'Deux joueurs, même écran.':'Contre l\'ordi.')},keys:'Clic entre deux points',
    init:function(S){dinit(S)},
    hud:function(S){return '<span>'+(S.mode==='duel'?'J1':'Toi')+' <b>'+S.sc[0]+'</b> – <b>'+S.sc[1]+'</b> '+(S.mode==='duel'?'J2':'Ordi')+'</span><span>'+(S.turn?(S.mode==='duel'?'Au joueur 2':'L\'ordi joue…'):(S.mode==='duel'?'Au joueur 1':'À toi'))+'</span>'},
    step:function(S,C,dt){if(S.mode==='duel'||S.turn!==1)return;S.ai+=dt;if(S.ai<.5)return;S.ai=0;var L=dlines(S);if(!L.length)return;var easy=S.mode==='facile'&&Math.random()<.4;var g=L.filter(function(l){return dgood(S,l)}),safe=L.filter(function(l){return !dbad(S,l)});dplay(S,!easy&&g.length?g[0]:!easy&&safe.length?K.pick(safe):K.pick(L))},
    mouse:function(S,t,x,y){if(t!=='down'||(S.mode!=='duel'&&S.turn===1))return;var sp=100,x0=W/2-sp*2,y0=70,best=null,bd=30;
      for(var r=0;r<DN;r++)for(var c=0;c<DN-1;c++){var d=K.dist(x,y,x0+c*sp+sp/2,y0+r*sp);if(d<bd&&!S.h[dkey('h',r,c)]){bd=d;best=['h',r,c]}}
      for(r=0;r<DN-1;r++)for(c=0;c<DN;c++){d=K.dist(x,y,x0+c*sp,y0+r*sp+sp/2);if(d<bd&&!S.v[dkey('v',r,c)]){bd=d;best=['v',r,c]}}if(best)dplay(S,best)},
    draw:function(S,g){K.bg(g,'#f1ece2');var sp=100,x0=W/2-sp*2,y0=70,cols=[RED,BLU];
      Object.keys(S.box).forEach(function(k){var p=k.split('_');K.box(g,x0+(+p[1])*sp+6,y0+(+p[0])*sp+6,sp-12,sp-12,cols[S.box[k]],null,0,8)});
      for(var r=0;r<DN;r++)for(var c=0;c<DN;c++){if(c<DN-1)K.line(g,x0+c*sp,y0+r*sp,x0+(c+1)*sp,y0+r*sp,S.h[dkey('h',r,c)]?INK:'rgba(20,18,16,.1)',S.h[dkey('h',r,c)]?6:3);if(r<DN-1)K.line(g,x0+c*sp,y0+r*sp,x0+c*sp,y0+(r+1)*sp,S.v[dkey('v',r,c)]?INK:'rgba(20,18,16,.1)',S.v[dkey('v',r,c)]?6:3)}
      for(r=0;r<DN;r++)for(c=0;c<DN;c++)K.circ(g,x0+c*sp,y0+r*sp,8,INK)}});

  /* ===== 42. BALLONS ===== */
  PP.mini({id:'mjballons',intro:'45 secondes. Éclate les ballons avant qu\'ils s\'envolent. Les dorés valent plus, les noirs coûtent des points.',keys:'Clic ou toucher',
    init:function(S){S.b=[];S.sp=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,45-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=45){S.end();return}S.sp-=dt;if(S.sp<=0){S.sp=K.rnd(.2,.5);var k=Math.random();S.b.push({x:K.rnd(60,W-60),y:H+40,v:K.rnd(90,170)+S.t*2,r:K.rnd(24,36),k:k<.1?'or':k<.25?'noir':'n',c:K.pick([RED,BLU,GRN,PUR,ORA]),ph:K.rnd(6)})}
      S.b=S.b.filter(function(b){b.y-=b.v*dt;b.x+=Math.sin(S.t*2+b.ph)*30*dt;return b.y>-60&&!b.dead})},
    mouse:function(S,t,x,y){if(t!=='down')return;for(var i=S.b.length-1;i>=0;i--){var b=S.b[i];if(K.dist(x,y,b.x,b.y)<b.r+4){b.dead=true;if(b.k==='noir'){S.score=Math.max(0,S.score-15);K.sfx('hurt');S.C.shake(6)}else{S.add(b.k==='or'?25:5);K.sfx('hit')}K.burst(S,b.x,b.y,b.k==='or'?YEL:b.k==='noir'?INK:b.c,14);return}}},
    draw:function(S,g){K.bg(g,'#a9d6ef');S.b.forEach(function(b){K.line(g,b.x,b.y+b.r,b.x+Math.sin(S.t*3+b.ph)*6,b.y+b.r+50,'rgba(20,18,16,.5)',1.5);g.beginPath();g.ellipse(b.x,b.y,b.r*.85,b.r,0,0,6.283);g.fillStyle=b.k==='or'?YEL:b.k==='noir'?INK:b.c;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();K.circ(g,b.x-b.r*.3,b.y-b.r*.4,b.r*.18,'rgba(255,255,255,.5)')})}});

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

  /* ===== 45. PARACHUTE ===== */
  function pjump(S){S.p={x:K.rnd(200,W-200),y:-20,vx:0,open:false};S.tx=K.rnd(100,W-100);S.wind=K.rnd(-50,50)*(1+S.j*.1)}
  PP.mini({id:'mjparachute',intro:'10 sauts. Ouvre le parachute au bon moment, puis dirige-toi jusqu\'à la cible malgré le vent. Plus tu atterris près du centre, plus tu marques.',keys:'<kbd>Espace</kbd> ou clic : ouvrir · <kbd>←</kbd><kbd>→</kbd> ou souris : se diriger',
    init:function(S){S.j=0;pjump(S);S.mx=null;S.wait=0},
    hud:function(S){return '<span>Saut <b>'+Math.min(10,S.j+1)+' / 10</b></span><span>Score <b>'+S.score+'</b></span><span>Vent <b>'+(S.wind>0?'→':'←')+' '+Math.abs(Math.round(S.wind/10))+'</b></span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){S.j++;if(S.j>=10)S.end();else pjump(S)}return}var p=S.p,v=lr(C);if(v)S.mx=null;var steer=S.mx!=null?K.clamp((S.mx-p.x)/60,-1,1):v;
      if(p.open){p.vx+=(steer*140+S.wind-p.vx)*2*dt;p.y+=80*dt}else{p.y+=(140+p.y*.6)*dt;p.vx+=(S.wind*.3-p.vx)*dt}p.x+=p.vx*dt;
      if(p.y>=470){var d=Math.abs(p.x-S.tx),sc=!p.open||p.y<0?0:Math.max(0,Math.round(100-d));if(!p.open){K.sfx('crash');S.C.pop('Pas ouvert !','#e2361b')}else{S.add(sc);S.C.pop(sc>=90?'Pile ! +'+sc:'+'+sc,sc>=90?'#e2361b':null);K.sfx(sc>50?'pickup':'ui')}p.y=470;S.wait=1.2}},
    key:function(S,k,down){if(down&&(k==='Space'||k==='Enter')&&S.wait<=0)S.p.open=true},
    mouse:function(S,t,x){if(t==='move')S.mx=x;if(t==='down'&&S.wait<=0){S.p.open=true;S.mx=x}},
    draw:function(S,g){K.bg(g,'#a9d6ef');K.box(g,0,480,W,60,'#6c9a4a');[[100,RED],[60,CR],[20,RED]].forEach(function(r){g.beginPath();g.ellipse(S.tx,485,r[0],r[0]*.18,0,0,6.283);g.fillStyle=r[1];g.fill()});
      var p=S.p;if(p.open){g.beginPath();g.arc(p.x,p.y-60,46,Math.PI,0);g.fillStyle=RED;g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();K.line(g,p.x-46,p.y-60,p.x,p.y-12,INK,1.5);K.line(g,p.x+46,p.y-60,p.x,p.y-12,INK,1.5)}
      K.circ(g,p.x,p.y-12,8,'#d9a47a',INK,2);K.line(g,p.x,p.y-4,p.x,p.y+10,INK,5);K.line(g,p.x,p.y+10,p.x-6,p.y+20,INK,3);K.line(g,p.x,p.y+10,p.x+6,p.y+20,INK,3);
      for(var i=0;i<4;i++){var wx=((S.t*S.wind*1.5+i*260)%1200+1200)%1200-120;K.line(g,wx,80+i*70,wx+50,80+i*70,'rgba(255,255,255,.7)',3)}}});
})();
