/* Pixel Pause — mini-jeux, lot 4 : réflexes et arcade */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}
  function act(k){return k==='Space'||k==='Enter'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'}
  function star(g,x,y,r,c){g.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}

  /* ===== 46. JONGLES ===== */
  PP.mini({id:'mjjongle',intro:'Garde le ballon en l\'air ! Clique sous le ballon pour le frapper : plus tu tapes sur le côté, plus il part de travers. Le vent se lève au fil des touches.',keys:'Clic ou toucher sur le ballon',
    init:function(S){S.b={x:W/2,y:200,vx:0,vy:0,a:0};S.wind=0},
    hud:function(S){return '<span>Jongles <b>'+S.score+'</b></span>'+(S.wind?'<span>Vent <b>'+(S.wind>0?'→':'←')+'</b></span>':'')},
    step:function(S,C,dt){var b=S.b;if(S.t<1)return;b.vy+=900*dt;b.vx+=S.wind*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt*.02;if(b.x<40){b.x=40;b.vx=Math.abs(b.vx)*.8}if(b.x>W-40){b.x=W-40;b.vx=-Math.abs(b.vx)*.8}if(b.y<40){b.y=40;b.vy=Math.abs(b.vy)*.5}
      if(b.y>H+40){K.sfx('lose');S.end('Le ballon est tombé après <b>'+S.score+'</b> jongles.')}},
    mouse:function(S,t,x,y){if(t!=='down')return;var b=S.b;if(K.dist(x,y,b.x,b.y)<62){b.vy=-640-Math.min(200,S.score*6);b.vx=(b.x-x)*9+K.rnd(-40,40);S.add(1);K.sfx('hit');K.burst(S,x,y,YEL,8);if(S.score>=10&&S.score%5===0)S.wind=K.rnd(-1,1)*Math.min(260,S.score*6)}},
    draw:function(S,g){K.bg(g,'#a9d6ef');K.box(g,0,470,W,70,'#6c9a4a');var b=S.b;g.save();g.translate(b.x,b.y);g.rotate(b.a);K.circ(g,0,0,40,'#fff',INK,3);for(var i=0;i<5;i++){var a=i*1.2566;g.beginPath();for(var j=0;j<5;j++){var q=j*1.2566;g.lineTo(Math.cos(a)*24+Math.cos(q)*9,Math.sin(a)*24+Math.sin(q)*9)}g.fillStyle=INK;g.fill()}g.restore();
      if(S.t<1)K.txt(g,'Prêt ?',W/2,120,60,INK);g.beginPath();g.ellipse(b.x,470,40*Math.max(.2,1-(470-b.y)/600),8,0,0,6.283);g.fillStyle='rgba(0,0,0,.2)';g.fill()}});

  /* ===== 47. SQUASH ===== */
  PP.mini({id:'mjsquash',intro:'Renvoie la balle contre le mur avec ta raquette. Chaque renvoi rapporte 1 point, la cible jaune sur le mur du fond en rapporte 3. La balle accélère.',keys:'Souris ou <kbd>←</kbd> <kbd>→</kbd>',
    init:function(S){S.px=W/2;S.b={x:W/2,y:300,vx:180,vy:-320};S.tg={x:W/2,v:120};S.mx=null},
    step:function(S,C,dt){var v=lr(C);if(v){S.mx=null;S.px+=v*620*dt}else if(S.mx!=null)S.px+=K.clamp(S.mx-S.px,-900*dt,900*dt);S.px=K.clamp(S.px,70,W-70);S.tg.x+=S.tg.v*dt;if(S.tg.x<120||S.tg.x>W-120)S.tg.v=-S.tg.v;
      var b=S.b;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<20){b.x=20;b.vx=Math.abs(b.vx)}if(b.x>W-20){b.x=W-20;b.vx=-Math.abs(b.vx)}
      if(b.y<40){b.y=40;b.vy=Math.abs(b.vy);if(Math.abs(b.x-S.tg.x)<50){S.add(3);K.sfx('pickup');S.C.pop('Cible ! +3');K.burst(S,b.x,40,YEL,14)}else K.sfx('tick')}
      if(b.vy>0&&b.y>470&&b.y<495&&Math.abs(b.x-S.px)<70){b.vy=-Math.abs(b.vy)*1.04;b.vx=(b.x-S.px)*7+b.vx*.3;S.add(1);K.sfx('hit')}if(b.y>H+20){K.sfx('lose');S.end()}},
    mouse:function(S,t,x){if(t==='move'||t==='down')S.mx=x},
    draw:function(S,g){K.bg(g,'#d8c8a8');K.box(g,0,0,W,40,'#b09870');K.box(g,S.tg.x-50,0,100,40,YEL,INK,2);K.line(g,0,300,W,300,RED,3);K.circ(g,S.b.x,S.b.y,13,INK);K.box(g,S.px-70,480,140,14,BLU,INK,3,7)}});

  /* ===== 48. FOURMIS ===== */
  PP.mini({id:'mjfourmis',intro:'Des fourmis foncent sur ton gâteau ! Écrase-les avant qu\'elles n\'arrivent. Les rouges demandent deux coups. Le gâteau a 8 parts.',keys:'Clic ou toucher',
    init:function(S){S.a=[];S.sp=0;S.cake=8},
    hud:function(S){return '<span>Fourmis <b>'+S.score+'</b></span><span>Gâteau <b>'+S.cake+' / 8</b></span>'},
    step:function(S,C,dt){S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.25,1.1-S.t/70);var a=K.rnd(6.283),r=Math.random()<.2;S.a.push({x:W/2+Math.cos(a)*560,y:H/2+Math.sin(a)*400,hp:r?2:1,red:r,v:K.rnd(50,80)+S.t*1.2,w:K.rnd(6)})}
      S.a.forEach(function(a){var dx=W/2-a.x,dy=H/2-a.y,d=Math.hypot(dx,dy);a.w+=dt*8;a.x+=(dx/d*a.v+Math.sin(a.w)*30*(-dy/d))*dt;a.y+=(dy/d*a.v+Math.sin(a.w)*30*(dx/d))*dt;if(d<60){a.dead=true;S.cake--;K.sfx('hurt');S.C.shake(4);if(S.cake<=0)S.end('Le gâteau est mangé ! Fourmis écrasées : <b>'+S.score+'</b>')}});S.a=S.a.filter(function(a){return !a.dead})},
    mouse:function(S,t,x,y){if(t!=='down')return;var hit=false;S.a.forEach(function(a){if(!hit&&K.dist(x,y,a.x,a.y)<26){hit=true;a.hp--;if(a.hp<=0){a.dead=true;S.add(a.red?2:1);K.burst(S,a.x,a.y,a.red?RED:INK,10)}K.sfx('hit')}});S.a=S.a.filter(function(a){return !a.dead})},
    draw:function(S,g){K.bg(g,'#e9e2d3');for(var i=0;i<12;i++)K.line(g,0,i*48,W,i*48,'rgba(20,18,16,.05)',2);K.circ(g,W/2,H/2,70,'#fff',INK,3);for(i=0;i<8;i++){if(i<S.cake){g.beginPath();g.moveTo(W/2,H/2);g.arc(W/2,H/2,58,i*Math.PI/4,(i+1)*Math.PI/4);g.closePath();g.fillStyle=i%2?'#f29ab0':'#f7c0cf';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}}K.circ(g,W/2,H/2,10,RED);
      S.a.forEach(function(a){var ang=Math.atan2(H/2-a.y,W/2-a.x);g.save();g.translate(a.x,a.y);g.rotate(ang);var c=a.red?RED:INK;K.circ(g,-10,0,7,c);K.circ(g,2,0,6,c);K.circ(g,12,0,6,c);for(var j=-1;j<=1;j++){K.line(g,2+j*5,0,j*5+Math.sin(a.w+j)*3,-12,c,2);K.line(g,2+j*5,0,j*5-Math.sin(a.w+j)*3,12,c,2)}g.restore()})}});

  /* ===== 49. FEU D'ARTIFICE ===== */
  PP.mini({id:'mjartifice',intro:'Les fusées montent puis ralentissent. Clique dessus juste à leur point le plus haut pour un tir parfait. Une explosion fait sauter les fusées voisines. 3 fusées ratées et c\'est fini.',keys:'Clic ou toucher',
    init:function(S){S.r=[];S.sp=0;S.miss=0;S.ex=[]},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Ratées <b>'+S.miss+' / 3</b></span>'},
    step:function(S,C,dt){S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.4,1.3-S.t/80);S.r.push({x:K.rnd(80,W-80),y:H+10,vx:K.rnd(-40,40),vy:-K.rnd(480,620),c:K.pick([RED,YEL,BLU,GRN,PUR,ORA])})}
      S.r.forEach(function(r){r.vy+=420*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.vy>140&&!r.dead){r.dead=true;S.miss++;K.sfx('lose');if(S.miss>=3)S.end('3 fusées ratées. Score <b>'+S.score+'</b>')}});S.r=S.r.filter(function(r){return !r.dead});
      S.ex.forEach(function(e){e.t+=dt});S.ex=S.ex.filter(function(e){return e.t<1})},
    mouse:function(S,t,x,y){if(t!=='down')return;var best=null;S.r.forEach(function(r){if(K.dist(x,y,r.x,r.y)<40)best=r});if(best)boom(S,best,1)},
    draw:function(S,g){K.bg(g,'#0e0d1a');for(var i=0;i<40;i++){g.fillStyle='rgba(255,255,255,.4)';g.fillRect((i*233)%W,(i*97)%300,2,2)}K.box(g,0,500,W,40,'#1d1c24');
      S.ex.forEach(function(e){for(var j=0;j<18;j++){var a=j*.349,d=e.t*130*(1+e.p*.3);g.globalAlpha=1-e.t;K.circ(g,e.x+Math.cos(a)*d,e.y+Math.sin(a)*d+e.t*e.t*60,4,e.c);g.globalAlpha=1}});
      S.r.forEach(function(r){var top=Math.abs(r.vy)<90;K.line(g,r.x,r.y,r.x-r.vx*.05,r.y-r.vy*.05+16,'rgba(255,200,120,.6)',3);K.box(g,r.x-6,r.y-14,12,24,r.c,top?'#fff':INK,top?3:2);g.beginPath();g.moveTo(r.x-6,r.y-14);g.lineTo(r.x,r.y-26);g.lineTo(r.x+6,r.y-14);g.fillStyle=CR;g.fill()})}});
  function boom(S,r,chain){if(r.dead)return;r.dead=true;var v=Math.abs(r.vy),p=v<70?3:v<180?2:1;S.add(p*chain);S.ex.push({x:r.x,y:r.y,c:r.c,t:0,p:p});K.sfx(p===3?'pickup':'hit');if(p===3)S.C.pop(chain>1?'Parfait ! x'+chain:'Parfait !');
    S.r.forEach(function(o){if(!o.dead&&K.dist(o.x,o.y,r.x,r.y)<110)boom(S,o,chain+1)})}

  /* ===== 50. FLÈCHES ===== */
  var DIRS=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],ALT={KeyW:0,KeyZ:0,KeyD:1,KeyS:2,KeyA:3,KeyQ:3};
  PP.mini({id:'mjfleches',intro:'Une flèche apparaît : appuie vite sur la même direction. Si elle est rouge, appuie sur la direction opposée ! Le temps pour répondre diminue. 3 erreurs et c\'est fini.',keys:'<kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> <kbd>←</kbd> (ou ZQSD), ou clic sur les flèches à l\'écran',
    init:function(S){S.err=0;fnew(S)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Erreurs <b>'+S.err+' / 3</b></span>'},
    step:function(S,C,dt){S.tl-=dt;if(S.tl<=0)fans(S,-1)},
    key:function(S,k,down){if(!down)return;var d=DIRS.indexOf(k);if(d<0&&ALT[k]!=null)d=ALT[k];if(d>=0)fans(S,d)},
    mouse:function(S,t,x,y){if(t!=='down')return;var P=[[W/2,420],[W/2+110,480],[W/2,480],[W/2-110,480]];P.forEach(function(p,i){if(i===0){if(K.dist(x,y,W/2,410)<45)fans(S,0)}else if(K.dist(x,y,p[0],p[1])<45)fans(S,i)})},
    draw:function(S,g){K.bg(g,CR);var c=S.red?RED:INK;g.save();g.translate(W/2,200);g.rotate(S.d*Math.PI/2);g.beginPath();g.moveTo(0,-110);g.lineTo(90,-10);g.lineTo(35,-10);g.lineTo(35,100);g.lineTo(-35,100);g.lineTo(-35,-10);g.lineTo(-90,-10);g.closePath();g.fillStyle=c;g.fill();g.restore();
      K.box(g,W/2-200,340,400*Math.max(0,S.tl/S.tm),10,S.tl<.4?RED:INK);[[W/2,410,0],[W/2+110,480,1],[W/2,480,2],[W/2-110,480,3]].forEach(function(p){K.box(g,p[0]-40,p[1]-30,80,60,'#fff',INK,3,8);K.txt(g,['↑','→','↓','←'][p[2]],p[0],p[1],34,INK)});if(S.red)K.mono(g,'À L\'ENVERS !',W/2,40,22,RED)}});
  function fnew(S){S.d=K.ri(0,3);S.red=S.score>4&&Math.random()<.35;S.tm=Math.max(.55,1.6-S.score*.03);S.tl=S.tm}
  function fans(S,d){var want=S.red?(S.d+2)%4:S.d;if(d===want){S.add(1);K.sfx('tick')}else{S.err++;K.sfx('hurt');S.C.shake(5);if(S.err>=3){S.end('Bonnes réponses : <b>'+S.score+'</b>');return}}fnew(S)}

  /* ===== 51. CRÉNEAU ===== */
  function cnew(S){var lv=S.lv,gap=Math.max(88,150-lv*10);S.slot={x:K.rnd(260,W-260),w:gap};S.car={x:120,y:200,a:0,v:0};S.cars=[{x:S.slot.x-gap/2-60,w:110},{x:S.slot.x+gap/2+60,w:110}];S.tl=30}
  PP.mini({id:'mjparking',intro:'Gare la voiture dans la place libre en bas, bien droite et à l\'arrêt. Ne touche ni les autres voitures ni le trottoir. Les places rétrécissent à chaque niveau.',keys:'<kbd>↑</kbd> avancer · <kbd>↓</kbd> reculer · <kbd>←</kbd> <kbd>→</kbd> tourner',
    init:function(S){S.lv=0;cnew(S)},
    hud:function(S){return '<span>Niveau <b>'+(S.lv+1)+'</b></span><span>Temps <b>'+Math.max(0,S.tl).toFixed(0)+'</b></span><span>Score <b>'+S.score+'</b></span>'},
    step:function(S,C,dt){var c=S.car,acc=-ud(C),st=lr(C);S.tl-=dt;if(S.tl<=0){S.end('Temps écoulé au niveau <b>'+(S.lv+1)+'</b>. Score <b>'+S.score+'</b>');return}
      c.v+=acc*300*dt;c.v*=Math.pow(.35,dt);c.v=K.clamp(c.v,-160,220);c.a+=st*c.v*.012*dt;c.x+=Math.cos(c.a)*c.v*dt;c.y+=Math.sin(c.a)*c.v*dt;c.x=K.clamp(c.x,40,W-40);c.y=K.clamp(c.y,40,H-40);
      var pts=[[-36,-17],[36,-17],[36,17],[-36,17]].map(function(p){return [c.x+p[0]*Math.cos(c.a)-p[1]*Math.sin(c.a),c.y+p[0]*Math.sin(c.a)+p[1]*Math.cos(c.a)]});
      var bad=pts.some(function(p){return p[1]>500||S.cars.some(function(o){return p[0]>o.x-o.w/2&&p[0]<o.x+o.w/2&&p[1]>410})});if(bad){K.sfx('crash');S.C.shake(10);S.end('Accroché ! Niveau <b>'+(S.lv+1)+'</b>. Score <b>'+S.score+'</b>');return}
      var inS=pts.every(function(p){return p[0]>S.slot.x-S.slot.w/2&&p[0]<S.slot.x+S.slot.w/2&&p[1]>410}),ang=Math.abs(Math.sin(c.a));
      if(inS&&Math.abs(c.v)<12&&ang<.17){S.add(100+Math.round(S.tl*5));S.lv++;K.sfx('win');S.C.pop('Garé !');cnew(S)}},
    draw:function(S,g){K.bg(g,'#5a5856');K.box(g,0,500,W,40,'#b9b2a6');for(var x=0;x<W;x+=60)K.line(g,x,270,x+30,270,'#f1ece2',3);K.box(g,S.slot.x-S.slot.w/2,410,S.slot.w,90,'rgba(63,224,154,.25)',GRN,3);
      S.cars.forEach(function(o){K.box(g,o.x-o.w/2+6,420,o.w-12,70,K.pick?'#3a6ab0':BLU,INK,3,10)});var c=S.car;g.save();g.translate(c.x,c.y);g.rotate(c.a);K.box(g,-38,-19,76,38,RED,INK,3,8);K.box(g,4,-15,18,30,'#bfe8ff',INK,2,3);K.box(g,34,-14,5,8,YEL);K.box(g,34,6,5,8,YEL);g.restore()}});

  /* ===== 52. AIGUILLAGE ===== */
  var AN={s:[0,270],A:[300,270],B:[560,150],C:[560,390],red:[900,80],blu:[900,220],grn:[900,320],yel:[900,460]},ACOL={red:RED,blu:BLU,grn:GRN,yel:YEL};
  PP.mini({id:'mjaiguillage',intro:'Des trains colorés arrivent. Clique sur les aiguillages (les ronds) pour envoyer chaque train vers la gare de sa couleur. 3 erreurs et c\'est fini.',keys:'Clic sur un aiguillage · ou <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>',
    init:function(S){S.sw={A:0,B:0,C:0};S.tr=[];S.sp=.5;S.err=0},
    hud:function(S){return '<span>Livrés <b>'+S.score+'</b></span><span>Erreurs <b>'+S.err+' / 3</b></span>'},
    step:function(S,C,dt){S.sp-=dt;if(S.sp<=0){S.sp=Math.max(1.2,3.4-S.t/40);S.tr.push({c:K.pick(['red','blu','grn','yel']),from:'s',to:'A',u:0,v:Math.min(260,120+S.t*1.5)})}
      S.tr.forEach(function(t){var a=AN[t.from],b=AN[t.to],L=K.dist(a[0],a[1],b[0],b[1]);t.u+=t.v*dt/L;if(t.u>=1){t.u=0;t.from=t.to;if(t.to==='A')t.to=S.sw.A?'C':'B';else if(t.to==='B')t.to=S.sw.B?'blu':'red';else if(t.to==='C')t.to=S.sw.C?'yel':'grn';else{t.dead=true;if(t.from===t.c){S.add(1);K.sfx('pickup')}else{S.err++;K.sfx('hurt');S.C.shake(6);S.C.pop('Mauvaise gare !','#e2361b');if(S.err>=3)S.end('Trains livrés : <b>'+S.score+'</b>')}}}});S.tr=S.tr.filter(function(t){return !t.dead})},
    mouse:function(S,t,x,y){if(t!=='down')return;['A','B','C'].forEach(function(n){if(K.dist(x,y,AN[n][0],AN[n][1])<40){S.sw[n]^=1;K.sfx('tick')}})},
    key:function(S,k,down){if(!down)return;var n={Digit1:'A',Digit2:'B',Digit3:'C',Numpad1:'A',Numpad2:'B',Numpad3:'C'}[k];if(n){S.sw[n]^=1;K.sfx('tick')}},
    draw:function(S,g){K.bg(g,'#cdbf9a');function rail(a,b,on){K.line(g,AN[a][0],AN[a][1],AN[b][0],AN[b][1],on?'#3a3630':'rgba(58,54,48,.35)',on?10:6)}
      rail('s','A',1);rail('A','B',!S.sw.A);rail('A','C',S.sw.A);rail('B','red',!S.sw.B);rail('B','blu',S.sw.B);rail('C','grn',!S.sw.C);rail('C','yel',S.sw.C);
      ['red','blu','grn','yel'].forEach(function(n){var p=AN[n];K.box(g,p[0]-10,p[1]-34,70,68,ACOL[n],INK,3,6);g.beginPath();g.moveTo(p[0]-16,p[1]-34);g.lineTo(p[0]+25,p[1]-60);g.lineTo(p[0]+66,p[1]-34);g.fillStyle=INK;g.fill()});
      ['A','B','C'].forEach(function(n,i){var p=AN[n];K.circ(g,p[0],p[1],24,CR,INK,3);K.mono(g,String(i+1),p[0],p[1],18,INK)});
      S.tr.forEach(function(t){var a=AN[t.from],b=AN[t.to],x=a[0]+(b[0]-a[0])*t.u,y=a[1]+(b[1]-a[1])*t.u,an=Math.atan2(b[1]-a[1],b[0]-a[0]);g.save();g.translate(x,y);g.rotate(an);K.box(g,-26,-14,52,28,ACOL[t.c],INK,3,6);K.box(g,6,-9,14,18,'#bfe8ff',INK,2);g.restore()})}});

  /* ===== 53. BURGER ===== */
  var ING=[['pain bas','#d9a24a'],['steak','#6a3a22'],['salade','#5fbf4a'],['tomate','#e2361b'],['fromage','#f3c623'],['oignon','#e9d8f0'],['pain haut','#d9a24a']];
  function bord(S){var n=Math.min(5,1+Math.floor(S.done/2)),o=[0];for(var i=0;i<n;i++)o.push(K.ri(1,5));o.push(6);S.ord=o;S.st=0}
  PP.mini({id:'mjburger',intro:'Une commande s\'affiche à gauche. Attrape les ingrédients qui tombent dans le bon ordre, du pain du bas jusqu\'au pain du haut. Un mauvais ingrédient gâche le burger. 90 secondes.',keys:'Souris ou <kbd>←</kbd> <kbd>→</kbd>',
    init:function(S){S.px=W/2;S.f=[];S.sp=0;S.done=0;S.mx=null;bord(S)},
    hud:function(S){return '<span>Burgers <b>'+S.done+'</b></span><span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,90-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=90){S.end('Burgers servis : <b>'+S.done+'</b> · score <b>'+S.score+'</b>');return}var v=lr(C);if(v){S.mx=null;S.px+=v*560*dt}else if(S.mx!=null)S.px+=K.clamp(S.mx-S.px,-800*dt,800*dt);S.px=K.clamp(S.px,260,W-60);
      S.sp-=dt;if(S.sp<=0){S.sp=.55;var need=S.ord[S.st],k=Math.random()<.45?need:K.ri(0,6);S.f.push({k:k,x:K.rnd(280,W-60),y:-20,v:K.rnd(160,220)+S.t})}
      S.f.forEach(function(f){f.y+=f.v*dt;if(f.y>440&&f.y<470&&Math.abs(f.x-S.px)<70&&!f.dead){f.dead=true;if(f.k===S.ord[S.st]){S.st++;S.add(5);K.sfx('pickup');if(S.st>=S.ord.length){S.done++;S.add(20*S.ord.length);S.C.pop('Burger servi !');K.sfx('win');bord(S)}}else{K.sfx('hurt');S.C.pop('Raté, on recommence !','#e2361b');S.st=0}}if(f.y>H+20)f.dead=true});S.f=S.f.filter(function(f){return !f.dead})},
    mouse:function(S,t,x){if(t==='move'||t==='down')S.mx=x},
    draw:function(S,g){K.bg(g,'#f1ece2');K.box(g,0,0,240,H,'#e9e2d3',INK,3);K.txt(g,'COMMANDE',120,34,30,INK);S.ord.slice().reverse().forEach(function(k,i){var idx=S.ord.length-1-i,y=80+i*46;K.box(g,30,y,180,36,ING[k][1],INK,2,10);K.mono(g,ING[k][0],120,y+18,15,k===1?CR:INK);if(idx<S.st)K.line(g,24,y+18,216,y+18,INK,3);if(idx===S.st)K.box(g,22,y-4,196,44,null,RED,3,12)});
      S.f.forEach(function(f){K.box(g,f.x-50,f.y-14,100,28,ING[f.k][1],INK,3,12)});K.box(g,S.px-75,470,150,12,'#fff',INK,3,6);for(var i=0;i<S.st;i++)K.box(g,S.px-55,456-i*14,110,14,ING[S.ord[i]][1],INK,2,6)}});

  /* ===== 54. FUSÉE ===== */
  PP.mini({id:'mjfusee',intro:'Monte le plus haut possible ! Esquive les astéroïdes et attrape les bidons d\'essence : sans carburant, la fusée retombe.',keys:'Souris ou <kbd>←</kbd> <kbd>→</kbd>',
    init:function(S){S.x=W/2;S.fuel=100;S.o=[];S.sp=0;S.h=0;S.mx=null},
    hud:function(S){return '<span>Altitude <b>'+Math.round(S.h)+' m</b></span><span>Carburant <b'+(S.fuel<25?' style="color:#e2361b"':'')+'>'+Math.round(S.fuel)+' %</b></span>'},
    step:function(S,C,dt){var v=lr(C);if(v){S.mx=null;S.x+=v*480*dt}else if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-600*dt,600*dt);S.x=K.clamp(S.x,30,W-30);var spd=240+S.h*.05;S.h+=spd*dt*.1;S.score=Math.round(S.h);S.fuel-=dt*(6+S.h*.002);
      if(S.fuel<=0){K.sfx('lose');S.end('Panne sèche à <b>'+Math.round(S.h)+' m</b>.');return}S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.18,.6-S.h/8000);var f=Math.random()<.16;S.o.push({x:K.rnd(30,W-30),y:-40,r:f?18:K.rnd(16,40),f:f,a:K.rnd(6),va:K.rnd(-2,2)})}
      S.o.forEach(function(o){o.y+=spd*dt*(o.f?.8:1);o.a+=o.va*dt;if(K.dist(o.x,o.y,S.x,440)<o.r+18){if(o.f){o.dead=true;S.fuel=Math.min(100,S.fuel+30);K.sfx('pickup')}else{K.sfx('crash');K.burst(S,S.x,440,ORA,30);S.end('Boum ! Altitude <b>'+Math.round(S.h)+' m</b>.')}}if(o.y>H+50)o.dead=true});S.o=S.o.filter(function(o){return !o.dead})},
    mouse:function(S,t,x){if(t==='move'||t==='down')S.mx=x},
    draw:function(S,g){var k=Math.min(1,S.h/3000);g.fillStyle='rgb('+Math.round(169*(1-k)+14*k)+','+Math.round(214*(1-k)+13*k)+','+Math.round(239*(1-k)+26*k)+')';g.fillRect(0,0,W,H);for(var i=0;i<30*k;i++){g.fillStyle='rgba(255,255,255,.7)';g.fillRect((i*197)%W,((i*83)+S.h*3)%H,2,2)}
      S.o.forEach(function(o){if(o.f){K.box(g,o.x-12,o.y-16,24,32,RED,INK,2,4);K.mono(g,'E',o.x,o.y,14,CR)}else{g.save();g.translate(o.x,o.y);g.rotate(o.a);g.beginPath();for(var j=0;j<8;j++){var a=j*.785,r=o.r*(.8+(j%3)*.1);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle='#7a6a5a';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.restore()}});
      var x=S.x;g.beginPath();g.moveTo(x-10,462);g.lineTo(x,480+Math.random()*16);g.lineTo(x+10,462);g.fillStyle=ORA;g.fill();K.box(g,x-14,420,28,44,CR,INK,3,6);g.beginPath();g.moveTo(x-14,422);g.lineTo(x,396);g.lineTo(x+14,422);g.fillStyle=RED;g.fill();g.stroke();K.circ(g,x,436,6,BLU,INK,2)}});

  /* ===== 55. LUGE ===== */
  PP.mini({id:'mjluge',intro:'Descends la piste en luge et passe entre les paires de drapeaux. Un drapeau raté coûte une vie, un sapin aussi. 3 vies. Ça accélère !',keys:'Souris ou <kbd>←</kbd> <kbd>→</kbd>',
    init:function(S){S.x=W/2;S.o=[];S.d=0;S.next=200;S.life=3;S.mx=null;S.inv=0},
    hud:function(S){return '<span>Portes <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var v=lr(C);if(v){S.mx=null;S.x+=v*430*dt}else if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-430*dt,430*dt);S.x=K.clamp(S.x,30,W-30);var spd=220+S.t*5;S.d+=spd*dt;S.inv-=dt;
      while(S.next<S.d+700){var gx=K.rnd(200,W-200),gw=Math.max(110,220-S.t*1.5);S.o.push({t:'g',x:gx,w:gw,y:S.next});for(var i=0;i<2;i++){var tx=K.rnd(40,W-40);if(Math.abs(tx-gx)>gw/2+40)S.o.push({t:'t',x:tx,y:S.next+K.rnd(60,140)})}S.next+=K.rnd(220,300)}
      S.o.forEach(function(o){var sy=H-(o.y-S.d)-60;if(sy>400&&!o.done){if(o.t==='g'){o.done=true;if(Math.abs(S.x-o.x)<o.w/2){S.add(1);K.sfx('tick')}else hurt(S,'Porte ratée !')}else if(Math.abs(S.x-o.x)<28&&sy<440&&S.inv<=0){o.done=true;hurt(S,'Sapin !')}}});S.o=S.o.filter(function(o){return o.y>S.d-200});
      function hurt(S,m){S.life--;S.inv=1;K.sfx('hurt');S.C.shake(6);S.C.pop(m,'#e2361b');if(S.life<=0)S.end('Portes passées : <b>'+S.score+'</b>')}},
    mouse:function(S,t,x){if(t==='move'||t==='down')S.mx=x},
    draw:function(S,g){K.bg(g,'#f4f8fb');for(var i=0;i<20;i++){g.fillStyle='rgba(150,180,210,.25)';g.fillRect((i*211)%W,((i*137)+S.d)%H,40,2)}
      S.o.forEach(function(o){var y=H-(o.y-S.d)-60;if(o.t==='g'){[o.x-o.w/2,o.x+o.w/2].forEach(function(x,i){K.line(g,x,y,x,y-40,INK,3);g.beginPath();g.moveTo(x,y-40);g.lineTo(x+(i?-22:22),y-32);g.lineTo(x,y-24);g.fillStyle=o.done&&Math.abs(S.x-o.x)>=o.w/2?GRY:(i?BLU:RED);g.fill()})}else{g.beginPath();g.moveTo(o.x,y-50);g.lineTo(o.x+24,y);g.lineTo(o.x-24,y);g.fillStyle='#2f5a3a';g.fill();K.box(g,o.x-4,y,8,10,'#6a4a2a')}});
      if(S.inv<=0||Math.floor(S.t*10)%2){K.box(g,S.x-16,410,32,40,RED,INK,3,8);K.circ(g,S.x,416,10,'#d9a47a',INK,2)}}});

  /* ===== 56. MOUCHES ===== */
  PP.mini({id:'mjmouches',intro:'45 secondes pour écraser un maximum de mouches. La mouche dorée vaut 5 points. Ne touche pas les abeilles !',keys:'Clic ou toucher',
    init:function(S){S.f=[];for(var i=0;i<6;i++)S.f.push(mfly())},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,45-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=45){S.end();return}var sp=1+S.t/40;S.f.forEach(function(f){f.ch-=dt;if(f.ch<=0){f.ch=K.rnd(.2,.8);f.a+=K.rnd(-2,2)}f.x+=Math.cos(f.a)*f.v*sp*dt;f.y+=Math.sin(f.a)*f.v*sp*dt;if(f.x<20||f.x>W-20)f.a=Math.PI-f.a;if(f.y<20||f.y>H-20)f.a=-f.a;f.x=K.clamp(f.x,20,W-20);f.y=K.clamp(f.y,20,H-20)});while(S.f.length<6+Math.floor(S.t/10))S.f.push(mfly())},
    mouse:function(S,t,x,y){if(t!=='down')return;S.sw=[x,y,.15];S.f.forEach(function(f){if(!f.dead&&K.dist(x,y,f.x,f.y)<34){f.dead=true;if(f.b){S.score=Math.max(0,S.score-5);K.sfx('hurt');S.C.pop('Aïe, une abeille ! −5','#e2361b')}else{S.add(f.g?5:1);K.sfx(f.g?'pickup':'hit')}K.burst(S,f.x,f.y,f.b?YEL:INK,8)}});S.f=S.f.filter(function(f){return !f.dead})},
    draw:function(S,g,C,dt){K.bg(g,'#f1ece2');K.box(g,330,170,300,200,'#fff',INK,3,100);K.circ(g,480,270,60,'#e2361b');
      S.f.forEach(function(f){var c=f.g?YEL:f.b?'#f3c623':INK,w=Math.sin(S.t*60)*6;g.globalAlpha=.5;g.beginPath();g.ellipse(f.x-6,f.y-8,8,4+w*.3,-.5,0,6.283);g.ellipse(f.x+6,f.y-8,8,4-w*.3,.5,0,6.283);g.fillStyle='#bfe8ff';g.fill();g.globalAlpha=1;K.circ(g,f.x,f.y,f.b?11:9,c,INK,2);if(f.b){K.line(g,f.x-6,f.y-8,f.x-6,f.y+8,INK,3);K.line(g,f.x+2,f.y-10,f.x+2,f.y+10,INK,3)}});
      if(S.sw&&S.sw[2]>0){S.sw[2]-=dt||0;K.box(g,S.sw[0]-34,S.sw[1]-34,68,68,'rgba(226,54,27,.25)',RED,3,8)}}});
  function mfly(){var r=Math.random();return {x:K.rnd(40,W-40),y:K.rnd(40,H-40),a:K.rnd(6.283),v:K.rnd(140,240),ch:0,g:r<.08,b:r>.85}}

  /* ===== 57. TOUCHES NOIRES ===== */
  PP.mini({id:'mjtuiles',intro:'Les tuiles défilent : tape toujours la tuile noire la plus basse. Une tuile oubliée ou une mauvaise colonne et c\'est fini. Ça accélère !',keys:'<kbd>D</kbd> <kbd>F</kbd> <kbd>J</kbd> <kbd>K</kbd> ou clic sur la colonne',
    init:function(S){S.rows=[];for(var i=0;i<6;i++)S.rows.push({c:K.ri(0,3),y:-i*135,hit:false});S.off=0},
    hud:function(S){return '<span>Tuiles <b>'+S.score+'</b></span><span>Vitesse <b>'+(1+S.score/40).toFixed(1)+'x</b></span>'},
    step:function(S,C,dt){if(S.t<1)return;var sp=230+S.score*6;S.rows.forEach(function(r){r.y+=sp*dt});var low=S.rows.filter(function(r){return !r.hit})[0];if(low&&low.y>H){K.sfx('lose');S.lost=low;S.end('Tuile oubliée ! Score <b>'+S.score+'</b>');return}
      S.rows=S.rows.filter(function(r){return r.y<H+140});while(S.rows.length<7){var last=S.rows[S.rows.length-1];S.rows.push({c:K.ri(0,3),y:last.y-135,hit:false})}},
    key:function(S,k,down){if(!down)return;var c={KeyD:0,KeyF:1,KeyJ:2,KeyK:3}[k];if(c!=null)ttap(S,c)},
    mouse:function(S,t,x){if(t==='down')ttap(S,Math.floor((x-240)/120))},
    draw:function(S,g){K.bg(g,'#f1ece2');K.box(g,240,0,480,H,'#fff');for(var i=0;i<=4;i++)K.line(g,240+i*120,0,240+i*120,H,'#d8d0c0',2);
      S.rows.forEach(function(r){K.box(g,240+r.c*120+2,r.y-133,116,131,r.hit?'#d8d0c0':S.lost===r?RED:INK)});if(S.bad)K.box(g,240+S.bad*120,0,120,H,'rgba(226,54,27,.3)');['D','F','J','K'].forEach(function(l,i){K.mono(g,l,300+i*120,H-20,18,GRY)});if(S.t<1)K.txt(g,'Prêt ?',W/2,H/2,60,RED)}});
  function ttap(S,c){if(c<0||c>3||S.t<1)return;var low=S.rows.filter(function(r){return !r.hit})[0];if(!low)return;if(low.c===c){low.hit=true;S.add(1);K.sfx('tick')}else{S.bad=c;K.sfx('lose');S.end('Mauvaise colonne ! Score <b>'+S.score+'</b>')}}

  /* ===== 58. ZIGZAG ===== */
  function zext(S){while(S.path.length<2||S.path[S.path.length-1][1]>S.cam-200){var p=S.path[S.path.length-1],dir=p[2]*-1,len=K.rnd(60,220),nx=p[0]+dir*len;if(nx<180){nx=180}if(nx>W-180){nx=W-180}var dl=Math.abs(nx-p[0]);if(dl<30){dir=-dir;nx=p[0]+dir*len;nx=K.clamp(nx,180,W-180);dl=Math.abs(nx-p[0])}S.path.push([nx,p[1]-dl,dir]);if(Math.random()<.4)S.gem.push([(p[0]+nx)/2,p[1]-dl/2])}}
  PP.mini({id:'mjzigzag',intro:'La bille monte toute seule en diagonale. Clique pour changer de direction et reste sur le chemin. Ramasse les gemmes. Ça accélère.',keys:'Clic, toucher ou <kbd>Espace</kbd>',
    init:function(S){S.path=[[W/2,400,-1]];S.gem=[];S.cam=400;S.b={x:W/2,y:400,d:1};zext(S)},
    step:function(S,C,dt){var b=S.b,sp=170+S.t*3;b.x+=b.d*sp*dt;b.y-=sp*dt;S.cam=b.y;zext(S);S.score=Math.round((400-b.y)/10)+(S.gems||0)*5;
      var seg=null;for(var i=1;i<S.path.length;i++){var a=S.path[i-1],c=S.path[i];if(b.y<=a[1]&&b.y>=c[1]){seg=[a,c];break}}if(seg){var a=seg[0],c=seg[1],u=(a[1]-b.y)/Math.max(1,a[1]-c[1]),cx=a[0]+(c[0]-a[0])*u;if(Math.abs(b.x-cx)>28){K.sfx('lose');K.burst(S,b.x-0,H-140,RED,20);S.end('Tombé du chemin ! Score <b>'+S.score+'</b>')}}
      S.gem=S.gem.filter(function(gm){if(K.dist(gm[0],gm[1],b.x,b.y)<26){S.gems=(S.gems||0)+1;K.sfx('pickup');return false}return gm[1]<S.cam+300});S.path=S.path.filter(function(p,i){return i>=S.path.length-2||S.path[i+1][1]<S.cam+400})},
    key:function(S,k,down){if(down&&act(k)){S.b.d=-S.b.d;K.sfx('tick')}},
    mouse:function(S,t){if(t==='down'){S.b.d=-S.b.d;K.sfx('tick')}},
    draw:function(S,g){K.bg(g,'#2a2a3a');var oy=H-140-S.cam;g.save();g.translate(0,oy);g.lineJoin='round';g.lineCap='round';g.beginPath();S.path.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])});g.strokeStyle=INK;g.lineWidth=70;g.stroke();g.strokeStyle='#f1ece2';g.lineWidth=60;g.stroke();
      S.gem.forEach(function(gm){g.beginPath();g.moveTo(gm[0],gm[1]-12);g.lineTo(gm[0]+10,gm[1]);g.lineTo(gm[0],gm[1]+12);g.lineTo(gm[0]-10,gm[1]);g.fillStyle=PUR;g.fill()});K.circ(g,S.b.x,S.b.y,13,RED,INK,3);g.restore()}});

  /* ===== 59. ORBITE ===== */
  PP.mini({id:'mjorbite',intro:'Tu tournes autour de la planète. Change d\'orbite pour éviter les astéroïdes et attraper les étoiles. Il y a trois orbites.',keys:'<kbd>↑</kbd> orbite extérieure · <kbd>↓</kbd> orbite intérieure · ou clic (change d\'orbite)',
    init:function(S){S.ring=1;S.a=0;S.r=110+S.ring*70;S.o=[];S.sp=1;S.stars=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Étoiles <b>'+S.stars+'</b></span>'},
    step:function(S,C,dt){var w=1.4+S.t*.01;S.a+=w*dt;S.r+=(110+S.ring*70-S.r)*Math.min(1,dt*12);S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.5,1.4-S.t/60);S.o.push({ring:K.ri(0,2),a:S.a+K.rnd(2.2,3.8),s:Math.random()<.25,w:K.rnd(-.6,.3)})}
      var px=W/2+Math.cos(S.a)*S.r,py=H/2+Math.sin(S.a)*S.r;S.o.forEach(function(o){o.a+=o.w*dt;o.life=(o.life||0)+dt;var r=110+o.ring*70,x=W/2+Math.cos(o.a)*r,y=H/2+Math.sin(o.a)*r;if(K.dist(x,y,px,py)<26){o.dead=true;if(o.s){S.stars++;K.sfx('pickup')}else{K.sfx('crash');K.burst(S,px,py,ORA,30);S.end('Percuté ! Score <b>'+S.score+'</b>')}}if(o.life>8)o.dead=true});S.o=S.o.filter(function(o){return !o.dead});S.score=Math.floor(S.t*5)+S.stars*20},
    key:function(S,k,down){if(!down)return;if(k==='ArrowUp'||k==='KeyW'||k==='KeyZ')S.ring=Math.min(2,S.ring+1);if(k==='ArrowDown'||k==='KeyS')S.ring=Math.max(0,S.ring-1);if(k==='Space')S.ring=(S.ring+1)%3},
    mouse:function(S,t){if(t==='down')S.ring=(S.ring+1)%3},
    draw:function(S,g){K.bg(g,'#0e0d1a');for(var i=0;i<60;i++){g.fillStyle='rgba(255,255,255,.4)';g.fillRect((i*233)%W,(i*97)%H,2,2)}for(i=0;i<3;i++){g.setLineDash([6,10]);K.circ(g,W/2,H/2,110+i*70,null,'rgba(241,236,226,.25)',2);g.setLineDash([])}K.circ(g,W/2,H/2,70,BLU,INK,3);K.circ(g,W/2-20,H/2-15,20,GRN);K.circ(g,W/2+25,H/2+20,14,GRN);
      S.o.forEach(function(o){var r=110+o.ring*70,x=W/2+Math.cos(o.a)*r,y=H/2+Math.sin(o.a)*r;if(o.s)star(g,x,y,13,YEL);else K.circ(g,x,y,15,'#7a6a5a',INK,2)});var px=W/2+Math.cos(S.a)*S.r,py=H/2+Math.sin(S.a)*S.r;g.save();g.translate(px,py);g.rotate(S.a+Math.PI/2);g.beginPath();g.moveTo(14,0);g.lineTo(-10,-10);g.lineTo(-10,10);g.closePath();g.fillStyle=CR;g.fill();g.strokeStyle=RED;g.lineWidth=3;g.stroke();g.restore()}});

  /* ===== 60. TROIS VOIES ===== */
  PP.mini({id:'mjvoies',intro:'Ta voiture roule sur une route à trois voies. Change de voie pour éviter les obstacles et ramasser les pièces. Ça va de plus en plus vite !',keys:'<kbd>←</kbd> <kbd>→</kbd> ou clic à gauche / à droite',
    init:function(S){S.lane=1;S.x=W/2;S.o=[];S.sp=0;S.d=0;S.coins=0},
    hud:function(S){return '<span>Distance <b>'+Math.round(S.d/10)+' m</b></span><span>Pièces <b>'+S.coins+'</b></span>'},
    step:function(S,C,dt){var sp=320+S.t*8;S.d+=sp*dt;S.x+=(W/2+(S.lane-1)*160-S.x)*Math.min(1,dt*14);S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.35,1-S.t/80);var free=K.ri(0,2);for(var l=0;l<3;l++){if(l===free){if(Math.random()<.5)S.o.push({l:l,y:-60,c:true});continue}if(Math.random()<.55)S.o.push({l:l,y:-60,k:K.pick([RED,BLU,GRN,PUR])})}}
      S.o.forEach(function(o){o.y+=sp*dt*(o.c?1:.8);if(o.l===S.lane&&o.y>380&&o.y<480&&!o.dead){o.dead=true;if(o.c){S.coins++;K.sfx('pickup')}else{K.sfx('crash');S.C.shake(10);S.end('Accident ! Distance <b>'+Math.round(S.d/10)+' m</b>')}}});S.o=S.o.filter(function(o){return !o.dead&&o.y<H+80});S.score=Math.round(S.d/10)+S.coins*20},
    key:function(S,k,down){if(!down)return;if(k==='ArrowLeft'||k==='KeyA'||k==='KeyQ')S.lane=Math.max(0,S.lane-1);if(k==='ArrowRight'||k==='KeyD')S.lane=Math.min(2,S.lane+1)},
    mouse:function(S,t,x){if(t==='down')S.lane=x<S.x?Math.max(0,S.lane-1):Math.min(2,S.lane+1)},
    draw:function(S,g){K.bg(g,'#6c9a4a');K.box(g,W/2-240,0,480,H,'#4a4846');for(var l=1;l<3;l++)for(var y=-60;y<H;y+=80)K.box(g,W/2-240+l*160-3,(y+S.d)%560-60,6,40,CR);K.box(g,W/2-246,0,6,H,CR);K.box(g,W/2+240,0,6,H,CR);
      S.o.forEach(function(o){var x=W/2+(o.l-1)*160;if(o.c){K.circ(g,x,o.y,16,YEL,INK,3);K.mono(g,'€',x,o.y,14,INK)}else{K.box(g,x-30,o.y-46,60,92,o.k,INK,3,10);K.box(g,x-22,o.y-30,44,20,'#bfe8ff',INK,2)}});K.box(g,S.x-30,384,60,92,CR,INK,3,10);K.box(g,S.x-22,444,44,18,'#bfe8ff',INK,2);K.box(g,S.x-30,384,60,10,RED)}});

  /* ===== 61. GRAVITÉ ===== */
  function gext(S){while(S.seg.length===0||S.seg[S.seg.length-1].x<S.cx+W+200){var last=S.seg[S.seg.length-1],x=last?last.x+last.w:0,w=K.rnd(140,360),gap=S.seg.length<3?0:K.rnd(60,130+S.t);S.seg.push({x:x+gap,w:w,top:Math.random()<.5||S.seg.length<3,bot:Math.random()<.6||S.seg.length<3})
      var s=S.seg[S.seg.length-1];if(!s.top&&!s.bot)s.bot=true;if(Math.random()<.3&&S.seg.length>3)S.sp.push({x:s.x+s.w/2,top:s.top&&Math.random()<.5})}}
  PP.mini({id:'mjgravite',intro:'Ton coureur avance tout seul. Inverse la gravité pour passer du sol au plafond et éviter les trous et les pics. Ça accélère.',keys:'Clic, toucher ou <kbd>Espace</kbd>',
    init:function(S){S.seg=[];S.sp=[];S.cx=0;S.y=420;S.vy=0;S.gd=1;gext(S)},
    step:function(S,C,dt){var sp=300+S.t*6;S.cx+=sp*dt;gext(S);S.vy+=S.gd*2200*dt;S.y+=S.vy*dt;var px=S.cx+200,on=S.seg.filter(function(s){return px>s.x&&px<s.x+s.w})[0];
      if(on){if(S.gd>0&&on.bot&&S.y>440&&S.y<470){S.y=440;S.vy=0}if(S.gd<0&&on.top&&S.y<100&&S.y>70){S.y=100;S.vy=0}}if(S.y>H+40||S.y<-40){K.sfx('lose');S.end('Perdu dans le vide ! Distance <b>'+S.score+'</b>');return}
      S.sp.forEach(function(p){if(Math.abs(p.x-px)<22&&(p.top?S.y<130:S.y>410)){K.sfx('crash');S.end('Aïe, un pic ! Distance <b>'+S.score+'</b>')}});S.score=Math.round(S.cx/10);S.seg=S.seg.filter(function(s){return s.x+s.w>S.cx-100});S.sp=S.sp.filter(function(p){return p.x>S.cx-100})},
    key:function(S,k,down){if(down&&act(k))gflip(S)},mouse:function(S,t){if(t==='down')gflip(S)},
    draw:function(S,g){K.bg(g,'#1d1c24');g.save();g.translate(-S.cx,0);S.seg.forEach(function(s){if(s.bot)K.box(g,s.x,456,s.w,90,CR,INK,3);if(s.top)K.box(g,s.x,-6,s.w,90,CR,INK,3)});S.sp.forEach(function(p){g.beginPath();if(p.top){g.moveTo(p.x-18,84);g.lineTo(p.x,120);g.lineTo(p.x+18,84)}else{g.moveTo(p.x-18,456);g.lineTo(p.x,420);g.lineTo(p.x+18,456)}g.fillStyle=RED;g.fill()});g.restore();
      var y=S.y;g.save();g.translate(200,y);if(S.gd<0)g.scale(1,-1);K.box(g,-12,-32,24,32,YEL,INK,3,6);K.circ(g,4,-24,4,INK);g.restore()}});
  function gflip(S){var px=S.cx+200,on=S.seg.filter(function(s){return px>s.x&&px<s.x+s.w})[0];if(Math.abs(S.vy)<1||S.t<.2){S.gd=-S.gd;S.vy=S.gd*200;K.sfx('tick')}}
})();
