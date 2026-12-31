/* Pixel Pause — jeux arcade, lot 3 : Démineur, Pong néon */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,ag=PP.ag,esc=PP.esc,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',BLU='#3fa9ff',GRN='#3fe09a';

  /* Memory : voir memory.js et memory-jeux.js. Ce style de menu sert encore à d'autres jeux (Débouche-moi…). */
  (function(){
    var css=document.createElement('style');
    css.textContent='.mm-menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;max-width:640px;margin:18px auto 6px;text-align:left}'+
      '.mm-b{display:block;width:100%;background:#f9f6ef;color:#141210;border:2px solid #141210;padding:12px 14px;cursor:pointer;box-shadow:4px 4px 0 #141210;transition:transform .12s,box-shadow .12s;text-align:left;font:inherit}'+
      '.mm-b:hover,.mm-b:focus-visible,.mm-b.gp-focus{transform:translate(-2px,-2px);box-shadow:6px 6px 0 #e2361b;outline:none}'+
      '.mm-b b{display:block;font:400 22px/1.1 Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.02em}'+
      '.mm-b i{display:block;font:normal 12px/1.35 "IBM Plex Mono",monospace;color:#6b655c;margin-top:4px}'+
      '.mm-link{background:none;border:0;color:inherit;opacity:.8;font:600 13px "IBM Plex Mono",monospace;text-decoration:underline;cursor:pointer;margin-top:10px;padding:6px}.mm-link:hover{opacity:1}';
    document.head.appendChild(css);
  })();

  /* ================= DÉMINEUR ================= */
  (function(){
    var S,LV={easy:[12,8,12],mid:[16,10,26],hard:[20,11,45]};
    function cfg(C){return LV[C.mode]||LV.easy}
    function make(C,sx,sy){var L=cfg(C),w=L[0],h=L[1],m=L[2];S.g=[];for(var x=0;x<w;x++){S.g.push([]);for(var y=0;y<h;y++)S.g[x].push({m:false,n:0,o:false,f:false})}var placed=0;while(placed<m){var x2=Math.random()*w|0,y2=Math.random()*h|0;if(S.g[x2][y2].m||(Math.abs(x2-sx)<=1&&Math.abs(y2-sy)<=1))continue;S.g[x2][y2].m=true;placed++}
      for(x=0;x<w;x++)for(var y3=0;y3<h;y3++){var n=0;nb(x,y3,function(a,b){if(S.g[a][b].m)n++});S.g[x][y3].n=n}}
    function nb(x,y,fn){var L=S.L;for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){var a=x+dx,b=y+dy;if((dx||dy)&&a>=0&&b>=0&&a<L[0]&&b<L[1])fn(a,b)}}
    function open(C,x,y){var c=S.g[x][y];if(c.o||c.f)return;c.o=true;S.left--;if(c.m){S.boom=[x,y];lose(C);return}if(!c.n)nb(x,y,function(a,b){open(C,a,b)})}
    function lose(C){S.over=true;sfx.play('kill');C.shake(14);S.g.forEach(function(col){col.forEach(function(c){if(c.m)c.o=true})});C.stop();setTimeout(function(){C.over('BOUM !','Une mine… Retente ta chance.','Rejouer')},900)}
    function cs(){var L=S.L;return Math.min(Math.floor(900/L[0]),Math.floor(480/L[1]))}
    function org(){var L=S.L,c=cs();return [480-L[0]*c/2,24+(492-L[1]*c)/2]}
    PP.arcade({id:'mines',
      setup:function(C){S={L:cfg(C),g:null,over:false,t0:0,flags:0};S.left=S.L[0]*S.L[1]-S.L[2];C.keysText('Clic gauche : creuser · clic droit (ou appui long) : drapeau · le premier clic est toujours sûr');
        C.over('Démineur',S.L[2]+' mines cachées sur '+S.L[0]+'×'+S.L[1]+'. Les chiffres disent combien de mines touchent la case.<br>Record : <b>'+(C.best(C.mode)?C.best(C.mode)+' s':'—')+'</b>','Jouer');
        if(!S.ctx){C.cv.addEventListener('contextmenu',function(e){if(PP.cur()==='mines')e.preventDefault()})}},
      start:function(C){S.g=null;S.over=false;S.flags=0;S.left=S.L[0]*S.L[1]-S.L[2];S.t0=0},
      mouse:function(C,t,x,y,e){if(!C.running||S.over)return;var c=cs(),o=org(),gx=Math.floor((x-o[0])/c),gy=Math.floor((y-o[1])/c);if(gx<0||gy<0||gx>=S.L[0]||gy>=S.L[1])return;
        if(t==='down'){S.press={x:gx,y:gy,t:performance.now(),right:e.button===2};if(e.button===2)flag(gx,gy)}
        if(t==='up'&&S.press&&!S.press.right&&S.press.x===gx&&S.press.y===gy){if(performance.now()-S.press.t>450)flag(gx,gy);else{if(!S.g){make(C,gx,gy);S.t0=performance.now()}var cl=S.g[gx][gy];if(cl.o&&cl.n){var f=0;nb(gx,gy,function(a,b){if(S.g[a][b].f)f++});if(f===cl.n)nb(gx,gy,function(a,b){open(C,a,b)})}else open(C,gx,gy);sfx.play('tick');
          if(!S.over&&S.left<=0){S.over=true;var tt=Math.round((performance.now()-S.t0)/1000),nbr=C.best(C.mode,tt,true);C.win();sfx.play('win');C.stop();C.over('Déminé !','En <b>'+tt+' s</b>'+(nbr?' · nouveau record !':''),'Rejouer')}}S.press=null}},
      step:function(C){C.hud('<span>Mines <b>'+(S.L[2]-countF())+'</b></span><span>Temps <b>'+(S.t0?Math.round((performance.now()-S.t0)/1000):0)+' s</b></span>')},
      draw:function(C){var g=C.g;g.fillStyle='#24303a';g.fillRect(0,0,960,540);var c=cs(),o=org(),L=S.L,NC=['','#3fa9ff','#3fe09a','#e2361b','#b072e0','#d4a32a','#2fa3a3','#141210','#888'];
        for(var x=0;x<L[0];x++)for(var y=0;y<L[1];y++){var px=o[0]+x*c,py=o[1]+y*c,cl=S.g?S.g[x][y]:{o:false,f:false};
          if(cl.o){g.fillStyle=(x+y)%2?'#e9dfc8':'#f1e8d4';g.fillRect(px,py,c,c);if(cl.m){g.fillStyle=S.boom&&S.boom[0]===x&&S.boom[1]===y?RED:'rgba(0,0,0,.08)';g.fillRect(px,py,c,c);g.fillStyle=INK;g.beginPath();g.arc(px+c/2,py+c/2,c*.24,0,7);g.fill();for(var k=0;k<4;k++){g.save();g.translate(px+c/2,py+c/2);g.rotate(k*Math.PI/4);g.fillRect(-c*.36,-2,c*.72,4);g.restore()}}else if(cl.n)ag.txt(g,cl.n+'',px+c/2,py+c/2+2,c*.62,NC[cl.n])}
          else{g.fillStyle=(x+y)%2?'#6aa84f':'#78b65c';g.fillRect(px,py,c,c);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(px,py,c,3);if(cl.f){g.fillStyle='#fff';g.fillRect(px+c*.42,py+c*.2,3,c*.6);g.fillStyle=RED;g.beginPath();g.moveTo(px+c*.45,py+c*.2);g.lineTo(px+c*.78,py+c*.33);g.lineTo(px+c*.45,py+c*.46);g.fill()}}}}});
    function countF(){var n=0;if(S.g)S.g.forEach(function(col){col.forEach(function(c){if(c.f)n++})});return n}
    function flag(x,y){if(!S.g)return;var c=S.g[x][y];if(c.o)return;c.f=!c.f;sfx.play('ui')}
  })();

  /* ================= PONG NÉON ================= */
  (function(){
    var S,W=960,H=540,PH=96,WIN=7;
    function serve(dir){var a=(Math.random()-.5)*.8;S.b={x:W/2,y:H/2,vx:Math.cos(a)*380*dir,vy:Math.sin(a)*380,tr:[]};S.wait=.8}
    /* contre l'ordi, quel que soit son niveau */
    function bot(C){return C.mode==='solo'||C.mode==='facile'||C.mode==='dur'}
    PP.arcade({id:'pong',
      duo:{j1:{U:['KeyW','KeyZ'],D:['KeyS']},j2:{U:['ArrowUp'],D:['ArrowDown']},get:function(){return S},set:function(s){S=s}},
      setup:function(C){S={p:[H/2,H/2],sc:[0,0],fx:[],mouse:null};serve(1);C.keysText(bot(C)?'Souris ou <kbd>Z</kbd>/<kbd>S</kbd> (ou <kbd>W</kbd>/<kbd>S</kbd>) · premier à '+WIN:'J1 <kbd>Z</kbd>/<kbd>S</kbd> · J2 <kbd>↑</kbd>/<kbd>↓</kbd> · premier à '+WIN);
        C.over('Pong néon','La balle accélère à chaque renvoi. Tape-la avec le bord de la raquette pour l\'angler. Premier à '+WIN+'.','Jouer')},
      start:function(C){S.sc=[0,0];serve(1);S.wait=0},
      mouse:function(C,t,x,y){if(bot(C))S.mouse=y},
      step:function(C,dt){var k=C.keys,sp=520*dt;if(k.KeyW||k.KeyZ)S.p[0]-=sp;if(k.KeyS)S.p[0]+=sp;if(bot(C)&&S.mouse!=null&&!(k.KeyW||k.KeyZ||k.KeyS))S.p[0]+=(S.mouse-S.p[0])*Math.min(1,dt*16);
        if(C.mode==='duel'){if(k.ArrowUp)S.p[1]-=sp;if(k.ArrowDown)S.p[1]+=sp}else{/* ordi : vitesse, lecture de la trajectoire, erreur de placement */var LV=C.mode==='facile'?[.42,.7,75]:C.mode==='dur'?[.8,1,61]:[.58,.85,66],tgt=S.b.vx>0?S.b.y+(S.b.vy*((W-60-S.b.x)/Math.max(1,S.b.vx)))*(LV[1]):H/2;if(S.dir!==(S.b.vx>0)){S.dir=S.b.vx>0;S.err=(Math.random()*2-1)*LV[2]}if(S.b.vx>0)tgt+=S.err||0;tgt=Math.max(0,Math.min(H,Math.abs(((tgt%(2*H))+2*H)%(2*H)>H?2*H-(((tgt%(2*H))+2*H)%(2*H)):(((tgt%(2*H))+2*H)%(2*H)))));S.p[1]+=Math.max(-sp*LV[0],Math.min(sp*LV[0],tgt-S.p[1]))}
        S.p=S.p.map(function(y){return Math.max(PH/2,Math.min(H-PH/2,y))});
        if(S.wait>0){S.wait-=dt;return}var b=S.b;b.tr.push([b.x,b.y]);if(b.tr.length>14)b.tr.shift();b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<10){b.y=10;b.vy=Math.abs(b.vy);sfx.play('tick')}if(b.y>H-10){b.y=H-10;b.vy=-Math.abs(b.vy);sfx.play('tick')}
        [[40,0,1],[W-40,1,-1]].forEach(function(q){var px=q[0],i=q[1],dir=q[2];if((dir>0&&b.vx<0&&b.x<px+14&&b.x>px-10)||(dir<0&&b.vx>0&&b.x>px-14&&b.x<px+10)){if(Math.abs(b.y-S.p[i])<PH/2+10){var off=(b.y-S.p[i])/(PH/2),spd=Math.min(1100,Math.hypot(b.vx,b.vy)*1.07),a=off*1.0;b.vx=Math.cos(a)*spd*dir;b.vy=Math.sin(a)*spd;b.x=px+dir*14;sfx.play('hit');for(var f=0;f<14;f++)S.fx.push({x:b.x,y:b.y,vx:dir*Math.random()*300,vy:(Math.random()-.5)*300,t:1,c:i?BLU:RED})}}});
        if(b.x<-20||b.x>W+20){var w=b.x<0?1:0;S.sc[w]++;C.pop('POINT !',w?'#3fa9ff':'#e2361b','52px');C.shake(6);sfx.play(w===0||C.mode==='duel'?'win':'lose');if(S.sc[w]>=WIN){C.stop();if(bot(C)&&w===0)C.win();C.over(bot(C)?(w===0?'Victoire !':'Perdu'):(w===0?'J1':'J2')+' gagne !',S.sc[0]+' – '+S.sc[1],'Revanche');return}serve(w===0?1:-1)}
        S.fx=S.fx.filter(function(f){f.t-=dt*2;f.x+=f.vx*dt;f.y+=f.vy*dt;return f.t>0})},
      draw:function(C){var g=C.g;g.fillStyle='#07060d';g.fillRect(0,0,W,H);g.strokeStyle='rgba(241,236,226,.15)';g.setLineDash([10,14]);g.lineWidth=3;g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.stroke();g.setLineDash([]);
        ag.txt(g,S.sc[0]+'',W/2-90,80,90,'rgba(226,54,27,.5)');ag.txt(g,S.sc[1]+'',W/2+90,80,90,'rgba(63,169,255,.5)');
        g.shadowBlur=24;[[40,0,RED],[W-40,1,BLU]].forEach(function(q){g.shadowColor=q[2];g.fillStyle=q[2];PP.ag.rr(g,q[0]-8,S.p[q[1]]-PH/2,16,PH,8);g.fill()});
        var b=S.b;b.tr.forEach(function(p,i){g.globalAlpha=i/b.tr.length*.4;g.fillStyle='#fff';g.beginPath();g.arc(p[0],p[1],8*i/b.tr.length,0,7);g.fill()});g.globalAlpha=1;g.shadowColor='#fff';g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y,10,0,7);g.fill();g.shadowBlur=0;
        S.fx.forEach(function(f){g.globalAlpha=f.t;g.fillStyle=f.c;g.fillRect(f.x,f.y,4,4)});g.globalAlpha=1}});
  })();
})();
