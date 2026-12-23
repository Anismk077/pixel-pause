/* Pixel Pause — mini-jeux, lot 1 */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}

  /* ===== 1. PLUIE DE BLOCS : esquive ===== */
  PP.mini({id:'mjpluie',intro:'Les blocs tombent de plus en plus vite. Esquive-les le plus longtemps possible.',keys:'<kbd>←</kbd><kbd>→</kbd> ou la souris',
    init:function(S){S.x=W/2;S.b=[];S.sp=0;S.mx=null},
    step:function(S,C,dt){var v=lr(C);if(v)S.mx=null;if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-700*dt,700*dt);else S.x+=v*520*dt;S.x=K.clamp(S.x,20,W-20);
      S.sp-=dt;var lvl=1+S.t/12;if(S.sp<=0){S.sp=Math.max(.12,.6/lvl);var w=K.rnd(30,90);S.b.push({x:K.rnd(0,W-w),y:-40,w:w,h:K.rnd(20,40),v:K.rnd(180,260)*Math.min(3,lvl)})}
      var me={x:S.x-18,y:H-60,w:36,h:36};S.b=S.b.filter(function(b){b.y+=b.v*dt;if(K.hit(me,b)){K.burst(S,S.x,H-42,RED,30);K.sfx('crash');S.end('Tu as tenu <b>'+S.t.toFixed(1)+' s</b> · score <b>'+S.score+'</b>')}return b.y<H});
      S.score=Math.floor(S.t*10)},
    mouse:function(S,t,x){if(t==='move')S.mx=x},
    draw:function(S,g){K.bg(g,'#1d2a3a');S.b.forEach(function(b){K.box(g,b.x,b.y,b.w,b.h,YEL,INK,3)});K.box(g,0,H-24,W,24,'#0f1620');K.box(g,S.x-18,H-60,36,36,RED,CR,3,6)}});

  /* ===== 2. PANIER : attrape les fruits ===== */
  var FR=[['#e2361b',10],['#f3c623',10],['#3fe09a',15],['#a46bff',25]];
  PP.mini({id:'mjpanier',intro:'Attrape les fruits avec ton panier, évite les bombes. 3 fruits ratés ou une bombe = fini.',keys:'<kbd>←</kbd><kbd>→</kbd> ou la souris',
    init:function(S){S.x=W/2;S.f=[];S.sp=0;S.life=3;S.mx=null},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Vies <b>'+'♥'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var v=lr(C);if(v)S.mx=null;if(S.mx!=null)S.x+=K.clamp(S.mx-S.x,-800*dt,800*dt);else S.x+=v*560*dt;S.x=K.clamp(S.x,50,W-50);
      S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.35,1.1-S.t/60);var bomb=Math.random()<Math.min(.3,.08+S.t/200),f=K.pick(FR);S.f.push({x:K.rnd(40,W-40),y:-20,v:K.rnd(160,220)+S.t*3,b:bomb,c:f[0],p:f[1]})}
      S.f=S.f.filter(function(f){f.y+=f.v*dt;if(f.y>H-70&&f.y<H-40&&Math.abs(f.x-S.x)<55){if(f.b){K.burst(S,f.x,f.y,RED,40,300);K.sfx('crash');S.end()}else{S.add(f.p);K.burst(S,f.x,f.y,f.c,10);K.sfx('eat')}return false}
        if(f.y>H){if(!f.b){S.life--;K.sfx('hurt');if(S.life<=0)S.end()}return false}return true})},
    mouse:function(S,t,x){if(t==='move')S.mx=x},
    draw:function(S,g){K.bg(g,'#2a4a2e');K.box(g,0,H-30,W,30,'#5b3b22');S.f.forEach(function(f){if(f.b){K.circ(g,f.x,f.y,16,INK,CR,2);K.line(g,f.x+8,f.y-12,f.x+14,f.y-22,YEL,3)}else{K.circ(g,f.x,f.y,15,f.c,INK,3);K.line(g,f.x,f.y-15,f.x+4,f.y-24,'#5b3b22',3)}});
      g.beginPath();g.moveTo(S.x-50,H-70);g.lineTo(S.x+50,H-70);g.lineTo(S.x+38,H-34);g.lineTo(S.x-38,H-34);g.closePath();g.fillStyle='#c98b4a';g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke()}});

  /* ===== 3. CIBLE : précision à la souris ===== */
  PP.mini({id:'mjcible',intro:'30 secondes. Clique les cibles avant qu\'elles disparaissent. Le centre rapporte plus. Un tir dans le vide coûte 5 points.',keys:'Clic ou toucher',
    init:function(S){S.c=[];S.sp=0;S.shots=0;S.hits=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,30-S.t).toFixed(1)+'</b></span><span>Précision <b>'+(S.shots?Math.round(S.hits/S.shots*100):100)+' %</b></span>'},
    step:function(S,C,dt){if(S.t>=30){S.end('Score <b>'+S.score+'</b> · précision <b>'+(S.shots?Math.round(S.hits/S.shots*100):0)+' %</b>');return}
      S.sp-=dt;if(S.sp<=0){S.sp=K.rnd(.35,.7);S.c.push({x:K.rnd(60,W-60),y:K.rnd(60,H-60),r:0,life:1.6,max:K.rnd(30,48)})}
      S.c=S.c.filter(function(c){c.life-=dt;c.r=c.max*Math.min(1,Math.min((1.6-c.life)*5,c.life*2));return c.life>0})},
    mouse:function(S,t,x,y){if(t!=='down')return;S.shots++;for(var i=S.c.length-1;i>=0;i--){var c=S.c[i],d=K.dist(x,y,c.x,c.y);if(d<c.r){var p=d<c.r*.33?30:d<c.r*.66?20:10;S.add(p);S.hits++;K.burst(S,c.x,c.y,p===30?YEL:CR,14);K.sfx('hit');S.c.splice(i,1);return}}S.score=Math.max(0,S.score-5);K.sfx('ui')},
    draw:function(S,g){K.bg(g,'#2b2622');S.c.forEach(function(c){K.circ(g,c.x,c.y,c.r,CR,INK,3);K.circ(g,c.x,c.y,c.r*.66,RED);K.circ(g,c.x,c.y,c.r*.33,CR)})}});

  /* ===== 4. FUSION : glisse et additionne les tuiles ===== */
  var TC={2:'#f1ece2',4:'#e9dcc0',8:'#f3c623',16:'#ff8a3d',32:'#e2361b',64:'#c22a12',128:'#3fe09a',256:'#3fa9ff',512:'#a46bff',1024:'#141210',2048:'#141210'};
  function fz(S){var e=[];for(var i=0;i<16;i++)if(!S.g[i])e.push(i);if(e.length)S.g[K.pick(e)]=Math.random()<.9?2:4}
  function fmove(S,dir){var moved=false,got=0;for(var a=0;a<4;a++){var idx=[];for(var b=0;b<4;b++){var r,c;if(dir<2){r=dir===0?b:3-b;c=a}else{r=a;c=dir===2?b:3-b}idx.push(r*4+c)}
      var v=idx.map(function(i){return S.g[i]}).filter(Boolean),o=[];for(var i=0;i<v.length;i++){if(v[i]===v[i+1]){o.push(v[i]*2);got+=v[i]*2;i++}else o.push(v[i])}while(o.length<4)o.push(0);
      idx.forEach(function(i,k){if(S.g[i]!==o[k])moved=true;S.g[i]=o[k]})}
    if(moved){S.add(got);fz(S);K.sfx(got?'eat':'ui');if(!fcan(S))S.end('Plus de coup possible. Plus grande tuile : <b>'+Math.max.apply(null,S.g)+'</b> · score <b>'+S.score+'</b>')}}
  function fcan(S){for(var i=0;i<16;i++){if(!S.g[i])return true;if(i%4<3&&S.g[i]===S.g[i+1])return true;if(i<12&&S.g[i]===S.g[i+4])return true}return false}
  PP.mini({id:'mjfusion',intro:'Fais glisser toutes les tuiles. Deux tuiles pareilles qui se touchent fusionnent. Vise la tuile 2048 !',keys:'<kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> ou glisse à la souris',
    init:function(S){S.g=[];for(var i=0;i<16;i++)S.g.push(0);fz(S);fz(S)},
    key:function(S,k,down){if(!down)return;var m={ArrowUp:0,KeyW:0,KeyZ:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,KeyQ:2,ArrowRight:3,KeyD:3}[k];if(m!=null)fmove(S,m)},
    mouse:function(S,t,x,y){if(t==='down')S.d0=[x,y];if(t==='up'&&S.d0){var dx=x-S.d0[0],dy=y-S.d0[1];S.d0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<30)return;fmove(S,Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?0:1))}},
    draw:function(S,g){K.bg(g,'#2b2622');var s=110,x0=W/2-2*s-15,y0=H/2-2*s-15;K.box(g,x0-10,y0-10,4*s+50,4*s+50,'#4a4038',null,0,14);
      S.g.forEach(function(v,i){var x=x0+(i%4)*(s+10),y=y0+Math.floor(i/4)*(s+10);K.box(g,x,y,s,s,v?TC[v]||'#141210':'#5b5048',v?INK:null,3,10);if(v)K.txt(g,String(v),x+s/2,y+s/2+2,v<100?52:v<1000?42:32,v>=1024||v===32||v===64||v===512||v===256?CR:INK)})}});

  /* ===== 5. TAPE-TAUPE ===== */
  PP.mini({id:'mjtaupe',intro:'45 secondes. Tape les taupes qui sortent des trous. Pas les bombes !',keys:'Clic ou toucher · ou les touches <kbd>1</kbd> à <kbd>9</kbd> du pavé',
    init:function(S){S.h=[];for(var i=0;i<9;i++)S.h.push({s:0,up:0,b:false});S.sp=0},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Temps <b>'+Math.max(0,45-S.t).toFixed(0)+'</b></span>'},
    step:function(S,C,dt){if(S.t>=45){S.end();return}S.sp-=dt;if(S.sp<=0){S.sp=Math.max(.3,.9-S.t/80);var free=S.h.filter(function(h){return !h.s});if(free.length){var h=K.pick(free);h.s=1;h.up=0;h.life=Math.max(.6,1.4-S.t/60);h.b=Math.random()<.15}}
      S.h.forEach(function(h){if(h.s===1){h.up=Math.min(1,h.up+dt*6);h.life-=dt;if(h.life<=0)h.s=2}else if(h.s===2){h.up-=dt*6;if(h.up<=0){h.s=0;h.up=0}}})},
    mouse:function(S,t,x,y){if(t!=='down')return;S.h.forEach(function(h,i){var hx=240+(i%3)*240,hy=130+Math.floor(i/3)*150;if(Math.abs(x-hx)<80&&y>hy-80&&y<hy+40)whack(S,i)})},
    key:function(S,k,down){if(!down)return;var m=/^(Numpad|Digit)([1-9])$/.exec(k);if(m){var n=+m[2]-1;var map=[6,7,8,3,4,5,0,1,2];whack(S,k.indexOf('Numpad')===0?map[n]:n)}},
    draw:function(S,g){K.bg(g,'#4f7a3a');S.h.forEach(function(h,i){var x=240+(i%3)*240,y=130+Math.floor(i/3)*150;g.save();g.beginPath();g.rect(x-90,y-120,180,140);g.clip();
      if(h.up>0){var yy=y+40-h.up*80;if(h.b){K.circ(g,x,yy,34,INK,CR,3);K.line(g,x+16,yy-28,x+26,yy-46,YEL,4)}else{K.circ(g,x,yy,38,'#8a5a3a',INK,3);K.circ(g,x-13,yy-8,6,INK);K.circ(g,x+13,yy-8,6,INK);K.circ(g,x,yy+8,8,'#f29a9a',INK,2);if(h.hit){K.line(g,x-20,yy-14,x-6,yy-2,INK,3);K.line(g,x-20,yy-2,x-6,yy-14,INK,3);K.line(g,x+6,yy-14,x+20,yy-2,INK,3);K.line(g,x+6,yy-2,x+20,yy-14,INK,3)}}}
      g.restore();g.beginPath();g.ellipse(x,y+22,88,24,0,0,Math.PI*2);g.fillStyle='#2b1d12';g.fill();K.mono(g,String(i+1),x+80,y+40,14,'rgba(241,236,226,.5)')})}});
  function whack(S,i){var h=S.h[i];if(!h||h.s!==1||h.up<.4)return;if(h.b){S.score=Math.max(0,S.score-20);K.sfx('crash');K.burst(S,240+(i%3)*240,100+Math.floor(i/3)*150,RED,30);S.C.shake(8)}else{S.add(10);K.sfx('hit');K.burst(S,240+(i%3)*240,100+Math.floor(i/3)*150,YEL,12)}h.s=2;h.hit=!h.b;setTimeout(function(){h.hit=false},300)}

  /* ===== 6. ÉCHO : retiens la suite de couleurs ===== */
  var EC=[RED,YEL,GRN,BLU];
  function eplay(S){S.ph='show';S.i=0;S.tm=.6}
  PP.mini({id:'mjecho',intro:'Regarde la suite de couleurs, puis rejoue-la. Une couleur de plus à chaque tour.',keys:'Clic, ou <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd>',
    init:function(S){S.seq=[K.ri(0,3)];S.lit=-1;eplay(S)},
    hud:function(S){return '<span>Suite <b>'+S.seq.length+'</b></span><span>'+(S.ph==='show'?'Regarde…':'À toi !')+'</span>'},
    step:function(S,C,dt){S.tm-=dt;if(S.ph==='show'&&S.tm<=0){if(S.lit>=0){S.lit=-1;S.tm=.15;S.i++;if(S.i>=S.seq.length){S.ph='play';S.i=0}}else{S.lit=S.seq[S.i];S.tm=Math.max(.25,.55-S.seq.length*.02);K.sfx('count')}}
      if(S.ph==='play'&&S.lit>=0&&S.tm<=0)S.lit=-1},
    key:function(S,k,down){if(!down)return;var m=/^(Digit|Numpad)([1-4])$/.exec(k);if(m)press(S,+m[2]-1)},
    mouse:function(S,t,x,y){if(t!=='down')return;var i=(x<W/2?0:1)+(y<H/2?0:2);press(S,i)},
    draw:function(S,g){K.bg(g,INK);for(var i=0;i<4;i++){var x=W/2-250+(i%2)*260,y=30+Math.floor(i/2)*250;K.box(g,x,y,240,230,EC[i],CR,S.lit===i?8:2,20);if(S.lit!==i){g.fillStyle='rgba(20,18,16,.55)';K.rr(g,x,y,240,230,20);g.fill()}K.txt(g,String(i+1),x+120,y+118,60,INK)}}});
  function press(S,i){if(S.ph!=='play')return;S.lit=i;S.tm=.2;if(S.seq[S.i]===i){K.sfx('hit');S.i++;if(S.i>=S.seq.length){S.score=S.seq.length;S.seq.push(K.ri(0,3));S.ph='wait';setTimeout(function(){if(!S.over)eplay(S)},700)}}else{S.C.shake(8);S.end('Tu as retenu une suite de <b>'+S.score+'</b> couleurs.')}}

  /* ===== 7. INTERRUPTEURS : éteins toutes les lampes ===== */
  function lflip(S,i){var r=Math.floor(i/5),c=i%5;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var rr=r+d[0],cc=c+d[1];if(rr>=0&&rr<5&&cc>=0&&cc<5)S.L[rr*5+cc]^=1})}
  function lnew(S){S.L=[];for(var i=0;i<25;i++)S.L.push(0);var n=2+S.lv*2;for(var k=0;k<n;k++)lflip(S,K.ri(0,24));if(S.L.every(function(v){return !v}))lflip(S,12);S.mv=0}
  PP.mini({id:'mjinter',intro:'Chaque clic allume ou éteint une lampe et ses 4 voisines. Éteins toute la grille. Les niveaux deviennent plus durs. 3 minutes.',keys:'Clic ou toucher',
    init:function(S){S.lv=1;lnew(S)},
    hud:function(S){return '<span>Niveau <b>'+S.lv+'</b></span><span>Coups <b>'+S.mv+'</b></span><span>Temps <b>'+Math.max(0,180-S.t).toFixed(0)+'</b></span>'},
    step:function(S){if(S.t>=180)S.end('Tu as réussi <b>'+S.score+'</b> grilles.')},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=Math.floor((x-W/2+225)/90),r=Math.floor((y-45)/90);if(c<0||c>4||r<0||r>4)return;lflip(S,r*5+c);S.mv++;K.sfx('ui');
      if(S.L.every(function(v){return !v})){S.score++;S.C.win();S.lv++;K.sfx('win');S.C.pop('Bravo !');lnew(S)}},
    draw:function(S,g){K.bg(g,'#1b1a2a');S.L.forEach(function(v,i){var x=W/2-225+(i%5)*90,y=45+Math.floor(i/5)*90;K.box(g,x+5,y+5,80,80,v?YEL:'#2e2c44',INK,3,12);if(v)K.circ(g,x+45,y+45,16,'#fff6c8')})}});

  /* ===== 8. TAQUIN : remets les nombres dans l'ordre ===== */
  function tnew(S){S.p=[];for(var i=1;i<16;i++)S.p.push(i);S.p.push(0);for(var k=0;k<300;k++){var z=S.p.indexOf(0),n=tnb(z);tswap(S,K.pick(n),z)}S.mv=0}
  function tnb(z){var r=Math.floor(z/4),c=z%4,o=[];if(r>0)o.push(z-4);if(r<3)o.push(z+4);if(c>0)o.push(z-1);if(c<3)o.push(z+1);return o}
  function tswap(S,i,z){S.p[z]=S.p[i];S.p[i]=0}
  function ttry(S,i){var z=S.p.indexOf(0);if(tnb(z).indexOf(i)<0)return;tswap(S,i,z);S.mv++;K.sfx('ui');for(var k=0;k<15;k++)if(S.p[k]!==k+1)return;S.score=Math.round(S.t);S.win('Résolu en <b>'+S.t.toFixed(1)+' s</b> et <b>'+S.mv+'</b> coups.')}
  PP.mini({id:'mjtaquin',low:true,intro:'Remets les nombres de 1 à 15 dans l\'ordre en faisant glisser les cases vers le trou. Le record est le temps le plus court (en secondes).',keys:'Clic sur une case, ou les flèches',
    init:function(S){tnew(S)},
    hud:function(S){return '<span>Temps <b>'+S.t.toFixed(1)+' s</b></span><span>Coups <b>'+S.mv+'</b></span>'},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=Math.floor((x-W/2+220)/110),r=Math.floor((y-50)/110);if(c>=0&&c<4&&r>=0&&r<4)ttry(S,r*4+c)},
    key:function(S,k,down){if(!down)return;var z=S.p.indexOf(0),d={ArrowLeft:1,ArrowRight:-1,ArrowUp:4,ArrowDown:-4}[k];if(!d)return;var i=z+d;if(i<0||i>15||(Math.abs(d)===1&&Math.floor(i/4)!==Math.floor(z/4)))return;ttry(S,i)},
    draw:function(S,g){K.bg(g,'#2b2622');S.p.forEach(function(v,i){if(!v)return;var x=W/2-220+(i%4)*110,y=50+Math.floor(i/4)*110;K.box(g,x+4,y+4,102,102,v===i+1?GRN:CR,INK,3,10);K.txt(g,String(v),x+55,y+57,48,INK)})}});

  /* ===== 9. MORPION ===== */
  var LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function mwin(b){for(var i=0;i<8;i++){var l=LINES[i];if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]])return b[l[0]]}return b.indexOf(0)<0?3:0}
  function mmx(b,p){var w=mwin(b);if(w===2)return [10];if(w===1)return [-10];if(w===3)return [0];var best=p===2?[-99]:[99];for(var i=0;i<9;i++)if(!b[i]){b[i]=p;var s=mmx(b,3-p)[0]*.9;b[i]=0;if(p===2?s>best[0]:s<best[0])best=[s,i]}return best}
  function mround(S){S.b=[0,0,0,0,0,0,0,0,0];S.turn=S.first;S.first=3-S.first;S.msg='';S.wait=0}
  PP.mini({id:'mjmorpion',rec:false,
    vs:{n:2,regle:'Aligne 3 symboles. Le premier à 3 manches gagne.',get:function(S){return {b:S.b,pts:S.pts,turn:S.turn,wait:S.wait>0?1:0,msg:S.msg,first:S.first}},set:function(S,o){if(o.b.join()!==S.b.join())K.sfx(o.wait?'pickup':'ui');Object.assign(S,o)},
      act:function(S,i,a){if(S.wait>0||S.turn!==i+1||!(a>=0&&a<9))return;mplay(S,a);if(S.wait>0){var w=mwin(S.b);S.msg=w<3?K.vsName(S,w-1)+' gagne la manche':'Égalité'}},
      input:function(S,e){if(e.m==='down'){var c=Math.floor((e.x-W/2+240)/160),r=Math.floor((e.y-30)/160);return c>=0&&c<3&&r>=0&&r<3?r*3+c:null}var m=e.down&&/^(Digit|Numpad)([1-9])$/.exec(e.k||'');return m?+m[2]-1:null},
      step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(S.pts[1]>=3||S.pts[2]>=3)S.vsEnd(S.pts[1]>=3?0:1,'<b>'+Math.max(S.pts[1],S.pts[2])+' – '+Math.min(S.pts[1],S.pts[2])+'</b>');else mround(S)}}},
      hud:function(S){return '<span>✕ '+PP.esc(K.vsName(S,0))+' <b>'+S.pts[1]+'</b> – <b>'+S.pts[2]+'</b> '+PP.esc(K.vsName(S,1))+' ◯</span><span><b>'+PP.esc(S.msg||(S.duel.me===S.turn-1?'À toi':'Au tour de '+K.vsName(S,S.turn-1)))+'</b></span>'}},intro:function(m){return m==='duel'?'Joueur X contre joueur O sur le même écran. Le premier à 3 manches gagne.':'Aligne 3 symboles avant l\'ordi. Le premier à 3 manches gagne.'},keys:'Clic ou toucher · touches <kbd>1</kbd> à <kbd>9</kbd>',
    init:function(S){S.pts=[0,0,0];S.first=1;mround(S)},
    hud:function(S){return '<span>X <b>'+S.pts[1]+'</b> – <b>'+S.pts[2]+'</b> O</span><span>'+(S.msg||(S.turn===1?'Au tour de X':'Au tour de O'))+'</span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(S.pts[1]>=3||S.pts[2]>=3){var x=S.pts[1]>=3;if(S.mode!=='duel'&&x)S.win('Tu gagnes <b>'+S.pts[1]+' – '+S.pts[2]+'</b> !');else S.end(S.mode==='duel'?'<b>'+(x?'X':'O')+'</b> gagne '+Math.max(S.pts[1],S.pts[2])+' – '+Math.min(S.pts[1],S.pts[2])+' !':'L\'ordi gagne '+S.pts[2]+' – '+S.pts[1]+'.')}else mround(S)}return}
      if(S.mode!=='duel'&&S.turn===2){S.ai=(S.ai||0)+dt;if(S.ai>.45){S.ai=0;var r=Math.random()<(S.mode==='facile'?.5:.1)?null:mmx(S.b,2)[1];if(r==null){var e=[];S.b.forEach(function(v,i){if(!v)e.push(i)});r=K.pick(e)}mplay(S,r)}}},
    mouse:function(S,t,x,y){if(t!=='down')return;var c=Math.floor((x-W/2+240)/160),r=Math.floor((y-30)/160);if(c>=0&&c<3&&r>=0&&r<3)mhuman(S,r*3+c)},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-9])$/.exec(k);if(down&&m)mhuman(S,+m[2]-1)},
    draw:function(S,g){K.bg(g,'#2b2622');for(var i=1;i<3;i++){K.line(g,W/2-240+i*160,40,W/2-240+i*160,500,CR,6);K.line(g,W/2-230,30+i*160,W/2+230,30+i*160,CR,6)}
      S.b.forEach(function(v,i){var x=W/2-160+(i%3)*160,y=110+Math.floor(i/3)*160;if(v===1){K.line(g,x-45,y-45,x+45,y+45,RED,12);K.line(g,x+45,y-45,x-45,y+45,RED,12)}if(v===2)K.circ(g,x,y,48,null,YEL,12);if(!v)K.mono(g,String(i+1),x,y,16,'rgba(241,236,226,.18)')})}});
  function mhuman(S,i){if(S.wait>0||(S.mode!=='duel'&&S.turn!==1))return;mplay(S,i)}
  function mplay(S,i){if(S.b[i]||S.wait>0)return;S.b[i]=S.turn;K.sfx('ui');var w=mwin(S.b);if(w){if(w<3){S.pts[w]++;S.msg=(w===1?'X':'O')+' gagne la manche';K.sfx(w===1||S.mode==='duel'?'pickup':'hurt')}else S.msg='Égalité';S.wait=1.3}else S.turn=3-S.turn}

  /* ===== 10. ALLUMETTES : ne prends pas la dernière ===== */
  /* mjnim retiré (v-tri) */
  function ntake(S,k){if(k>S.n)return;S.n-=k;K.sfx('ui');S.msg=(S.mode==='duel'?'Joueur '+(S.turn+1):S.turn?'L\'ordi':'Tu')+(S.mode!=='duel'&&!S.turn?' prends ':' prend ')+k;if(S.n<=0){if(S.mode==='duel')S.end('Le joueur '+(S.turn+1)+' a pris la dernière : <b>joueur '+(2-S.turn)+' gagne !</b>');else if(S.turn)S.win('L\'ordi a pris la dernière. <b>Tu gagnes !</b>');else S.end('Tu as pris la dernière… <b>l\'ordi gagne</b>.');return}S.turn=1-S.turn}

  /* ===== 11. PIERRE FEUILLE CISEAUX ===== */
  var PF=['Pierre','Feuille','Ciseaux'];
  function pfdraw(g,k,x,y,s){if(k===0){K.circ(g,x,y,40*s,'#8a8378',INK,4)}else if(k===1){K.box(g,x-34*s,y-44*s,68*s,88*s,CR,INK,4,6);for(var i=1;i<4;i++)K.line(g,x-22*s,y-44*s+i*22*s,x+22*s,y-44*s+i*22*s,'#bbb',2)}else{K.circ(g,x-18*s,y+28*s,14*s,null,RED,6);K.circ(g,x+18*s,y+28*s,14*s,null,RED,6);K.line(g,x-10*s,y+16*s,x+22*s,y-44*s,'#bbb',8);K.line(g,x+10*s,y+16*s,x-22*s,y-44*s,'#bbb',8)}}
  PP.mini({id:'mjpfc',
    vs:{n:2,regle:'Chacun choisit en secret, 8 secondes par manche. Le premier à 5 gagne.',get:function(S){return {pp:S.pp,sh:S.sh,rdy:S.ch.map(function(c){return c>=0}),res:S.vr,wait:S.wait>0?1:0,tl:Math.ceil(S.tl)}},set:function(S,o){if(o.wait&&!S.wait)K.sfx(o.res===S.duel.me?'pickup':o.res<0?'ui':'hurt');Object.assign(S,{pp:o.pp,sh:o.sh,rdy:o.rdy,vr:o.res,wait:o.wait,tl:o.tl});if(!o.wait&&!o.rdy[S.duel.me])S.mine=-1},
      act:function(S,i,a){if(S.wait>0||S.ch[i]>=0||!(a>=0&&a<3))return;S.ch[i]=a;if(S.ch[0]>=0&&S.ch[1]>=0)pfshow(S)},
      input:function(S,e){var k=-1,m=e.down&&/^(Digit|Numpad)([1-3])$/.exec(e.k||'');if(m)k=+m[2]-1;if(e.m==='down'&&e.y>380)for(var i=0;i<3;i++)if(Math.abs(e.x-(W/2+(i-1)*200))<80)k=i;if(k<0||S.wait>0||S.mine>=0)return null;S.mine=k;K.sfx('ui');return k},
      step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){if(Math.max(S.pp[0],S.pp[1])>=5){S.vsEnd(S.pp[0]>=5?0:1,'<b>'+Math.max.apply(null,S.pp)+' – '+Math.min.apply(null,S.pp)+'</b>');return}S.ch=[-1,-1];S.sh=[-1,-1];S.vr=-1;S.mine=-1;S.tl=8}return}
        S.tl-=dt;if(S.tl<=0){S.ch=S.ch.map(function(c){return c<0?K.ri(0,2):c});pfshow(S)}},
      hud:function(S){var l=S.duel.me===1?1:0;return '<span>'+PP.esc(K.vsName(S,l))+' <b>'+S.pp[l]+'</b> – <b>'+S.pp[1-l]+'</b> '+PP.esc(K.vsName(S,1-l))+'</span><span>Premier à <b>5</b></span>'+(S.wait>0?'':'<span>Choisis : <b>'+Math.max(0,Math.ceil(S.tl))+' s</b></span>')}},intro:'La pierre casse les ciseaux, les ciseaux coupent la feuille, la feuille couvre la pierre. L\'ordi apprend tes habitudes ! Partie en 10 manches : le record compte tes victoires.',keys:'<kbd>1</kbd> Pierre · <kbd>2</kbd> Feuille · <kbd>3</kbd> Ciseaux, ou clic',
    init:function(S){S.pp=[0,0];S.ch=[-1,-1];S.sh=[-1,-1];S.vr=-1;S.mine=-1;S.tl=10;S.r=0;S.me=-1;S.ai=-1;S.hist=[];S.wait=0;S.res='';S.l=0;S.d=0},
    hud:function(S){return '<span>Manche <b>'+Math.min(10,S.r+1)+' / 10</b></span><span>Gagnées <b>'+S.score+'</b> · nulles <b>'+S.d+'</b> · perdues <b>'+S.l+'</b></span>'},
    step:function(S,C,dt){if(S.wait>0){S.wait-=dt;if(S.wait<=0){S.r++;S.me=S.ai=-1;S.res='';if(S.r>=10)(S.score>S.l?S.win:S.end)('<b>'+S.score+'</b> victoires, '+S.d+' nulles, '+S.l+' défaites.')}}},
    key:function(S,k,down){var m=/^(Digit|Numpad)([1-3])$/.exec(k);if(down&&m)pfplay(S,+m[2]-1)},
    mouse:function(S,t,x,y){if(t==='down'&&y>380)for(var i=0;i<3;i++)if(Math.abs(x-(W/2+(i-1)*200))<80)pfplay(S,i)},
    draw:function(S,g){K.bg(g,'#2b2622');if(S.duel){pfvs(S,g);return}K.mono(g,'TOI',W/2-200,60,20,CR);K.mono(g,'ORDI',W/2+200,60,20,CR);if(S.me>=0)pfdraw(g,S.me,W/2-200,200,1.6);if(S.ai>=0)pfdraw(g,S.ai,W/2+200,200,1.6);if(S.res)K.txt(g,S.res,W/2,330,40,S.res==='Gagné !'?GRN:S.res==='Perdu'?RED:YEL);
      for(var i=0;i<3;i++){var x=W/2+(i-1)*200;K.box(g,x-80,390,160,130,CR,INK,3,12);pfdraw(g,i,x,445,.7);K.mono(g,(i+1)+'. '+PF[i],x,505,14,INK)}}});
  function pfshow(S){S.sh=S.ch.slice();var r=(S.ch[0]-S.ch[1]+3)%3;S.vr=r===1?0:r===2?1:-1;if(S.vr>=0)S.pp[S.vr]++;S.wait=1.8;K.sfx(S.vr<0?'ui':S.vr===S.duel.me?'pickup':'hurt')}
  function pfvs(S,g){var l=S.duel.me===1?1:0,L=[l,1-l],rd=S.duel.host?S.ch.map(function(c){return c>=0}):S.rdy||[];L.forEach(function(p,i){var x=W/2+(i?200:-200);K.mono(g,K.vsName(S,p).toUpperCase(),x,60,20,CR);var k=S.sh[p];if(k<0&&p===S.duel.me)k=S.mine;if(k>=0)pfdraw(g,k,x,200,1.6);else K.txt(g,rd[p]?'PRÊT':'…',x,200,44,rd[p]?GRN:'rgba(241,236,226,.4)')});
    if(S.wait>0){var t=S.vr<0?'Égalité':S.duel.me<0?K.vsName(S,S.vr)+' marque':S.vr===S.duel.me?'Gagné !':'Perdu';K.txt(g,t,W/2,330,40,S.vr<0?YEL:S.duel.me>=0&&S.vr!==S.duel.me?RED:GRN)}else K.txt(g,'VS',W/2,200,50,RED);
    if(S.duel.me>=0)for(var i=0;i<3;i++){var x=W/2+(i-1)*200;K.box(g,x-80,390,160,130,S.mine===i?YEL:CR,INK,3,12);pfdraw(g,i,x,445,.7);K.mono(g,(i+1)+'. '+PF[i],x,505,14,INK)}}
  function pfplay(S,k){if(S.wait>0||S.r>=10)return;var c=[0,0,0];for(var i=1;i<S.hist.length;i++)if(S.hist[i-1]===S.hist[S.hist.length-1])c[S.hist[i]]++;var guess=S.hist.length>2&&Math.random()<.7?c.indexOf(Math.max.apply(null,c)):K.ri(0,2);
    S.ai=(guess+1)%3;S.me=k;S.hist.push(k);var r=(k-S.ai+3)%3;if(r===1){S.add(1);S.res='Gagné !';K.sfx('pickup')}else if(r===2){S.l++;S.res='Perdu';K.sfx('hurt')}else{S.d++;S.res='Égalité'}S.wait=1.1}

  /* ===== 12. CALCUL ÉCLAIR ===== */
  function cnew(S){var lv=Math.min(5,1+Math.floor(S.score/5)),a,b,op=K.pick(lv<2?['+','−']:['+','−','×']),r;if(op==='+'){a=K.ri(2,10*lv+8);b=K.ri(2,10*lv+8);r=a+b}else if(op==='−'){a=K.ri(5,12*lv+10);b=K.ri(1,a);r=a-b}else{a=K.ri(2,3+lv*2);b=K.ri(2,9);r=a*b}
    var ch=[r];while(ch.length<4){var f=r+K.pick([-10,-2,-1,1,2,10,K.ri(-6,6)]);if(f>=0&&ch.indexOf(f)<0)ch.push(f)}S.q=a+' '+op+' '+b;S.r=r;S.ch=K.shuffle(ch);S.flash=0}
  /* mjcalcul retiré (v-tri) */
  function cans(S,i){if(S.ch[i]===S.r){S.add(1);S.time+=2;S.ok=true;K.sfx('pickup')}else{S.time-=3;S.ok=false;K.sfx('hurt');S.C.shake(5)}S.flash=.25;cnew(S)}

  /* ===== 13. TIR AUX PIGEONS ===== */
  PP.mini({id:'mjpigeon',intro:'15 volées de 2 disques. Tu as 3 cartouches par volée. Clique sur les disques en vol !',keys:'Clic ou toucher pour tirer',
    init:function(S){S.v=0;S.d=[];S.ammo=3;S.wait=1;S.flash=0;S.hits=0},
    hud:function(S){return '<span>Volée <b>'+Math.min(15,S.v)+' / 15</b></span><span>Disques <b>'+S.hits+'</b></span><span>Cartouches <b>'+'▮'.repeat(S.ammo)+'</b></span>'},
    step:function(S,C,dt){if(S.flash>0)S.flash-=dt;if(!S.d.length){S.wait-=dt;if(S.wait<=0){if(S.v>=15){S.end('<b>'+S.hits+'</b> disques sur 30 · score <b>'+S.score+'</b>');return}S.v++;S.ammo=3;for(var i=0;i<2;i++){var L=Math.random()<.5;S.d.push({x:L?-20:W+20,y:K.rnd(380,480),vx:(L?1:-1)*K.rnd(260,420)+(S.v*8)*(L?1:-1),vy:-K.rnd(330,420),a:0})}}}
      S.d=S.d.filter(function(d){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=200*dt;d.a+=dt*10;return d.y<H+40&&d.x>-60&&d.x<W+60&&!d.dead});if(!S.d.length&&S.wait<=0)S.wait=1},
    mouse:function(S,t,x,y){if(t!=='down'||S.ammo<=0||!S.d.length)return;S.ammo--;S.flash=.08;K.sfx('shoot');S.d.forEach(function(d){if(!d.dead&&K.dist(x,y,d.x,d.y)<34){d.dead=true;S.hits++;S.add(Math.round(10+Math.abs(d.vx)/40));K.burst(S,d.x,d.y,'#ff8a3d',20,260)}})},
    draw:function(S,g){var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#7cc4f0');gr.addColorStop(1,'#cfe8f5');g.fillStyle=gr;g.fillRect(0,0,W,H);K.box(g,0,H-60,W,60,'#4f7a3a');
      S.d.forEach(function(d){g.save();g.translate(d.x,d.y);g.scale(1,.45+.15*Math.sin(d.a));K.circ(g,0,0,22,'#ff8a3d',INK,3);g.restore()});if(S.flash>0){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,0,W,H)}}});

  /* ===== 14. REBOND : monte de plateforme en plateforme ===== */
  PP.mini({id:'mjrebond',intro:'Ta balle rebondit toute seule. Dirige-la pour monter le plus haut possible. Ne tombe pas !',keys:'<kbd>←</kbd><kbd>→</kbd> ou la souris (les bords se rejoignent)',
    init:function(S){S.p=[];for(var i=0;i<9;i++)S.p.push({x:i?K.rnd(0,W-110):W/2-55,y:H-30-i*65,w:110,m:0});S.b={x:W/2,y:H-80,vy:-640};S.cam=0;S.mx=null},
    step:function(S,C,dt){var v=lr(C);if(v)S.mx=null;var b=S.b;if(S.mx!=null)b.x+=K.clamp(S.mx-b.x,-650*dt,650*dt);else b.x+=v*480*dt;if(b.x<0)b.x+=W;if(b.x>W)b.x-=W;
      var oy=b.y;b.vy+=1300*dt;b.y+=b.vy*dt;if(b.vy>0)S.p.forEach(function(p){if(oy+14<=p.y&&b.y+14>=p.y&&b.x>p.x-6&&b.x<p.x+p.w+6){b.vy=p.s?-1000:-640;b.y=p.y-14;K.sfx(p.s?'boost':'ui')}});
      S.p.forEach(function(p){if(p.m){p.x+=p.m*dt;if(p.x<0||p.x>W-p.w)p.m=-p.m}});
      var top=H*.4;if(b.y<top){var d=top-b.y;b.y=top;S.cam+=d;S.p.forEach(function(p){p.y+=d})}
      S.p=S.p.filter(function(p){return p.y<H+20});while(S.p.length<9){var hi=Math.min.apply(null,S.p.map(function(p){return p.y})),lv=S.cam/3000;S.p.push({x:K.rnd(0,W-110),y:hi-K.rnd(55,80+lv*20),w:Math.max(60,110-lv*10),m:Math.random()<Math.min(.5,lv*.2)?K.rnd(60,140):0,s:Math.random()<.08})}
      S.score=Math.floor(S.cam/10);if(b.y>H+30){K.sfx('die');S.end('Hauteur <b>'+S.score+'</b> m')}},
    mouse:function(S,t,x){if(t==='move')S.mx=x},
    draw:function(S,g){K.bg(g,'#f1ece2');g.strokeStyle='rgba(20,18,16,.07)';g.lineWidth=1;for(var y=(S.cam%40);y<H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
      S.p.forEach(function(p){K.box(g,p.x,p.y,p.w,12,p.s?RED:p.m?BLU:GRN,INK,3,5)});K.circ(g,S.b.x,S.b.y,14,YEL,INK,3)}});

  /* ===== 15. CAILLASSE : vaisseau contre rochers ===== */
  function cmk(x,y,s){var a=Math.random()*6.283,v=K.rnd(40,110)*(4-s)/2;var pts=[];for(var i=0;i<10;i++)pts.push(K.rnd(.75,1.1));return {x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:s,r:s*16,pts:pts,a:0,va:K.rnd(-1,1)}}
  function cwave(S){S.wave++;for(var i=0;i<2+S.wave;i++){var e=Math.random()<.5;S.r.push(cmk(e?0:K.rnd(W),e?K.rnd(H):0,3))}}
  PP.mini({id:'mjcaillasse',intro:'Pilote ton vaisseau dans le champ de rochers. Les gros rochers se cassent en plus petits. 3 vies.',keys:'<kbd>←</kbd><kbd>→</kbd> tourner · <kbd>↑</kbd> avancer · <kbd>Espace</kbd> tirer',
    init:function(S){S.s={x:W/2,y:H/2,a:-Math.PI/2,vx:0,vy:0,inv:2};S.r=[];S.sh=[];S.cd=0;S.life=3;S.wave=0;cwave(S)},
    hud:function(S){return '<span>Score <b>'+S.score+'</b></span><span>Vague <b>'+S.wave+'</b></span><span>Vies <b>'+'▲'.repeat(Math.max(0,S.life))+'</b></span>'},
    step:function(S,C,dt){var s=S.s;s.a+=lr(C)*4*dt;if(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ){s.vx+=Math.cos(s.a)*300*dt;s.vy+=Math.sin(s.a)*300*dt;s.th=1}else s.th=0;s.vx*=.99;s.vy*=.99;s.x=(s.x+s.vx*dt+W)%W;s.y=(s.y+s.vy*dt+H)%H;if(s.inv>0)s.inv-=dt;
      S.cd-=dt;if(C.keys.Space&&S.cd<=0){S.cd=.22;S.sh.push({x:s.x+Math.cos(s.a)*16,y:s.y+Math.sin(s.a)*16,vx:Math.cos(s.a)*600+s.vx,vy:Math.sin(s.a)*600+s.vy,l:.9});K.sfx('shoot')}
      S.sh=S.sh.filter(function(b){b.x=(b.x+b.vx*dt+W)%W;b.y=(b.y+b.vy*dt+H)%H;b.l-=dt;return b.l>0});
      var nr=[];S.r.forEach(function(r){r.x=(r.x+r.vx*dt+W)%W;r.y=(r.y+r.vy*dt+H)%H;r.a+=r.va*dt;var hit=false;S.sh.forEach(function(b){if(!hit&&b.l>0&&K.dist(b.x,b.y,r.x,r.y)<r.r){hit=true;b.l=0}});
        if(hit){S.add([0,100,50,20][r.s]);K.burst(S,r.x,r.y,'#bbb',10);K.sfx('hit');if(r.s>1){nr.push(cmk(r.x,r.y,r.s-1));nr.push(cmk(r.x,r.y,r.s-1))}}else nr.push(r);
        if(!hit&&s.inv<=0&&K.dist(s.x,s.y,r.x,r.y)<r.r+10){S.life--;s.inv=2.5;s.x=W/2;s.y=H/2;s.vx=s.vy=0;K.burst(S,s.x,s.y,RED,30);K.sfx('crash');C.shake(8);if(S.life<=0)S.end('Score <b>'+S.score+'</b> · vague <b>'+S.wave+'</b>')}});S.r=nr;if(!S.r.length)cwave(S)},
    draw:function(S,g){K.bg(g,'#0e0d12');S.r.forEach(function(r){g.save();g.translate(r.x,r.y);g.rotate(r.a);g.beginPath();r.pts.forEach(function(p,i){var a=i/10*6.283;g[i?'lineTo':'moveTo'](Math.cos(a)*r.r*p,Math.sin(a)*r.r*p)});g.closePath();g.fillStyle='#3a3630';g.fill();g.strokeStyle=CR;g.lineWidth=2;g.stroke();g.restore()});
      S.sh.forEach(function(b){K.circ(g,b.x,b.y,3,YEL)});var s=S.s;if(s.inv>0&&Math.floor(s.inv*10)%2)return;g.save();g.translate(s.x,s.y);g.rotate(s.a);g.beginPath();g.moveTo(16,0);g.lineTo(-12,-10);g.lineTo(-7,0);g.lineTo(-12,10);g.closePath();g.fillStyle=RED;g.fill();g.strokeStyle=CR;g.lineWidth=2;g.stroke();if(s.th){g.beginPath();g.moveTo(-9,-5);g.lineTo(-20-Math.random()*8,0);g.lineTo(-9,5);g.fillStyle=YEL;g.fill()}g.restore()}});
})();
