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

})();
