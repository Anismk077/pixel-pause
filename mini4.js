/* Pixel Pause — mini-jeux, lot 4 : réflexes et arcade */
(function(){
  'use strict';
  var K=PP.MJ,W=960,H=540,INK=K.INK,CR=K.CR,RED=K.RED,YEL=K.YEL,BLU=K.BLU,GRN=K.GRN,PUR=K.PUR,ORA=K.ORA,GRY=K.GRY;
  function lr(C){return (C.keys.ArrowRight||C.keys.KeyD?1:0)-(C.keys.ArrowLeft||C.keys.KeyA||C.keys.KeyQ?1:0)}
  function ud(C){return (C.keys.ArrowDown||C.keys.KeyS?1:0)-(C.keys.ArrowUp||C.keys.KeyW||C.keys.KeyZ?1:0)}
  function act(k){return k==='Space'||k==='Enter'||k==='ArrowUp'||k==='KeyW'||k==='KeyZ'}
  function star(g,x,y,r,c){g.beginPath();for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke()}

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

  /* ===== 57. TOUCHES NOIRES ===== */
  PP.mini({id:'mjtuiles',intro:'Les tuiles défilent : tape toujours la tuile noire la plus basse. Une tuile oubliée ou une mauvaise colonne et c\'est fini. Ça accélère !',keys:'<kbd>D</kbd> <kbd>F</kbd> <kbd>J</kbd> <kbd>K</kbd> ou clic sur la colonne',
    init:function(S){S.rows=[];for(var i=0;i<6;i++)S.rows.push({c:K.ri(0,3),y:-i*135,hit:false});S.off=0},
    hud:function(S){return '<span>Tuiles <b>'+S.score+'</b></span><span>Vitesse <b>'+(1+S.score/40).toFixed(1)+'x</b></span>'},
    step:function(S,C,dt){if(S.t<1&&!S.cdn)return;var sp=230+S.score*6;S.rows.forEach(function(r){r.y+=sp*dt});var low=S.rows.filter(function(r){return !r.hit})[0];if(low&&low.y>H){K.sfx('lose');S.lost=low;S.end('Tuile oubliée ! Score <b>'+S.score+'</b>');return}
      S.rows=S.rows.filter(function(r){return r.y<H+140});while(S.rows.length<7){var last=S.rows[S.rows.length-1];S.rows.push({c:K.ri(0,3),y:last.y-135,hit:false})}},
    key:function(S,k,down){if(!down)return;var c={KeyD:0,KeyF:1,KeyJ:2,KeyK:3}[k];if(c!=null)ttap(S,c)},
    mouse:function(S,t,x){if(t==='down')ttap(S,Math.floor((x-240)/120))},
    draw:function(S,g){K.bg(g,'#f1ece2');K.box(g,240,0,480,H,'#fff');for(var i=0;i<=4;i++)K.line(g,240+i*120,0,240+i*120,H,'#d8d0c0',2);
      S.rows.forEach(function(r){K.box(g,240+r.c*120+2,r.y-133,116,131,r.hit?'#d8d0c0':S.lost===r?RED:INK)});if(S.bad)K.box(g,240+S.bad*120,0,120,H,'rgba(226,54,27,.3)');['D','F','J','K'].forEach(function(l,i){K.mono(g,l,300+i*120,H-20,18,GRY)});if(S.t<1&&!S.cdn)K.txt(g,'Prêt ?',W/2,H/2,60,RED)}});
  function ttap(S,c){if(c<0||c>3||S.t<1&&!S.cdn)return;var low=S.rows.filter(function(r){return !r.hit})[0];if(!low)return;if(low.c===c){low.hit=true;S.add(1);K.sfx('tick')}else{S.bad=c;K.sfx('lose');S.end('Mauvaise colonne ! Score <b>'+S.score+'</b>')}}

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

})();
