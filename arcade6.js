/* Pixel Pause — Envol (ton perso vole entre les cheminées), Serpents (mange les points, grandis et avale les plus petits). Les persos sont les vrais skins des joueurs. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var sfx=PP.sfx,INK='#141210',CR='#f1ece2',RED='#e2361b',YEL='#f3c623',W=960,H=540;
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  function txt(g,s,x,y,size,col,al){g.font='400 '+size+'px Anton, Impact, sans-serif';g.fillStyle=col||CR;g.textAlign=al||'center';g.textBaseline='middle';g.fillText(s,x,y)}
  function mono(g,s,x,y,size,col,al){g.font='700 '+size+'px "IBM Plex Mono", monospace';g.fillStyle=col||CR;g.textAlign=al||'center';g.textBaseline='middle';g.fillText(s,x,y)}
  /* le visage 3D du perso, mis en cache */
  var FACES={};
  function me(){try{return PP.perso.get()}catch(e){return null}}
  function face(a,size){if(!a||!PP.perso||!PP.perso.portrait)return null;var k=JSON.stringify(a)+size;if(!FACES[k]){try{FACES[k]=PP.perso.portraitLent(a,size)}catch(e){FACES[k]=null}}return FACES[k]}
  function randPerso(){var O=PP.perso&&PP.perso.OPT,a={};if(!O)return null;Object.keys(O).forEach(function(k){a[k]=O[k][Math.floor(Math.random()*O[k].length)]});a.acc=Math.random()<.6?'aucun':a.acc;a.back='aucun';return a}
  function drawFace(g,f,x,y,r,fallback){g.save();g.beginPath();g.arc(x,y,r,0,7);g.closePath();g.fillStyle=fallback||'#d9a07a';g.fill();g.clip();if(f)g.drawImage(f,x-r*1.25,y-r*1.18,r*2.5,r*2.5);g.restore()}

  /* =================== ENVOL =================== */
  var F;
  function fReset(C){F={y:250,vy:0,t:0,pipes:[],next:1.2,score:0,dead:false,wait:true,ground:0,par:0,flapT:0,best:C.best('pts')||0,gap:C.mode==='hard'?132:168,spd:C.mode==='hard'?235:200,a:me(),parts:[]};F.face=face(F.a,96)}
  function flap(){if(!F||F.dead)return;F.wait=false;F.vy=-430;F.flapT=.25;sfx.play('ui')}
  function fDie(C){if(F.dead||PP.pouv&&PP.pouv.on('flap','god'))return;F.dead=true;sfx.play('lose');C.shake(9);C.stop();var nb=C.best('pts',F.score);if(F.score>=25)C.win();
    var med=F.score>=50?'Médaille d\'or':F.score>=25?'Médaille d\'argent':F.score>=10?'Médaille de bronze':'Pas de médaille cette fois';
    setTimeout(function(){C.over('Crash !','<b>'+F.score+'</b> cheminée'+(F.score>1?'s':'')+' passée'+(F.score>1?'s':'')+' · '+med+(nb&&F.score?'<br><b>Nouveau record !</b>':'<br>Record : '+(C.best('pts')||0)),'Rejouer')},700)}
  if(PP.pouv)PP.pouv.act('flap',{pts:function(){if(!F||F.dead||F.wait)return 'Lance d\'abord une partie';F.score+=10}});
  PP._flap=function(){return F};
  PP.arcade({id:'flap',
    setup:function(C){fReset(C);C.keysText('<kbd>Espace</kbd>, clic ou tape l\'écran pour battre des ailes · passe entre les cheminées');C.over('Envol','Ton perso a des ailes. Tape pour monter, lâche pour descendre, et passe entre les cheminées.<br>Bronze à 10, argent à 25, or à 50.','Décoller')},
    start:function(C){fReset(C)},
    mouse:function(C,t){if(t==='down'&&C.running)flap()},
    key:function(C,code,down){if(down&&C.running&&/Space|ArrowUp|KeyW|KeyZ/.test(code))flap()},
    step:function(C,dt){var s=F;s.t+=dt;s.flapT=Math.max(0,s.flapT-dt);
      if(s.wait){s.y=250+Math.sin(s.t*3)*10;s.ground=(s.ground+s.spd*dt)%48;s.par+=dt*30;return}
      s.vy=Math.min(620,s.vy+1500*dt);s.y+=s.vy*dt;s.ground=(s.ground+s.spd*dt)%48;s.par+=dt*30;
      var sp=s.spd+Math.min(80,s.score*2);s.next-=dt;
      if(s.next<=0){s.next=290/sp*1.0+.55;var gy=110+Math.random()*(330-s.gap*.5);s.pipes.push({x:W+40,gy:gy,done:false})}
      s.pipes.forEach(function(p){p.x-=sp*dt;if(!p.done&&p.x+38<260){p.done=true;s.score++;sfx.play('pickup');if(s.score%10===0){C.pop(s.score+' !',RED,'60px')}}});
      s.pipes=s.pipes.filter(function(p){return p.x>-90});
      var r=20;if(s.y+r>H-60){s.y=H-60-r;return fDie(C)}if(s.y-r<0){s.y=r;s.vy=0}
      for(var i=0;i<s.pipes.length;i++){var p=s.pipes[i];if(260+r>p.x-38&&260-r<p.x+38&&(s.y-r<p.gy-s.gap/2||s.y+r>p.gy+s.gap/2))return fDie(C)}
      C.hud('<span>Score <b>'+s.score+'</b></span><span>Record <b>'+Math.max(s.best,s.score)+'</b></span>')},
    draw:function(C){var g=C.g;if(!F)fReset(C);var s=F;
      var sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#f6efe1');sk.addColorStop(1,'#e8dcc4');g.fillStyle=sk;g.fillRect(0,0,W,H);
      g.fillStyle='rgba(226,54,27,.14)';g.beginPath();g.arc(760,120,60,0,7);g.fill();
      /* nuages et ville en parallaxe */
      g.fillStyle='#fff';for(var c=0;c<5;c++){var cx=((c*260-s.par*.6)%1300+1300)%1300-150,cy=60+c*37%110;g.beginPath();g.ellipse(cx,cy,48,16,0,0,7);g.ellipse(cx+30,cy-8,32,14,0,0,7);g.fill()}
      g.fillStyle='#cfc2a8';for(var b=0;b<16;b++){var bx=((b*84-s.par*1.4)%1344+1344)%1344-100,bh=60+(b*53)%110;g.fillRect(bx,H-60-bh,70,bh);}
      g.fillStyle='#b8a98c';for(var b2=0;b2<12;b2++){var bx2=((b2*120-s.par*2.6)%1440+1440)%1440-120,bh2=40+(b2*71)%80;g.fillRect(bx2,H-60-bh2,96,bh2)}
      /* cheminées */
      s.pipes.forEach(function(p){[[0,p.gy-s.gap/2],[p.gy+s.gap/2,H-60]].forEach(function(seg,i){var y0=seg[0],y1=seg[1];g.fillStyle=RED;g.fillRect(p.x-34,y0,68,y1-y0);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(p.x-26,y0,10,y1-y0);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(p.x+18,y0,16,y1-y0);
          for(var yy=y0+18;yy<y1;yy+=22){g.fillStyle='rgba(20,18,16,.12)';g.fillRect(p.x-34,yy,68,2)}
          var cy2=i?y0:y1-26;g.fillStyle=INK;g.fillRect(p.x-42,cy2,84,26);g.fillStyle='#2e2a26';g.fillRect(p.x-42,cy2+20,84,6);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(p.x-34,y0,68,y1-y0)})});
      /* sol */
      g.fillStyle=INK;g.fillRect(0,H-60,W,60);g.fillStyle=RED;g.fillRect(0,H-60,W,6);g.fillStyle='#2e2a26';for(var gx=-s.ground;gx<W;gx+=48)g.fillRect(gx,H-44,24,8);
      /* le perso : sa tête avec des ailes */
      var ang=s.wait?Math.sin(s.t*3)*.1:Math.max(-.5,Math.min(1.1,s.vy/600)),fl=Math.sin(s.t*(s.flapT>0?40:14));
      g.save();g.translate(260,s.y);g.rotate(ang);
      g.fillStyle='rgba(20,18,16,.15)';g.beginPath();g.ellipse(4,26,18,5,0,0,7);g.fill();
      [-1,1].forEach(function(sd){g.save();g.translate(-6,4);g.scale(1,sd);g.rotate(-.5+fl*.7);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.ellipse(-16,-6,20,9,-.4,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(-28,-4);g.lineTo(-8,-4);g.stroke();g.restore()});
      g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(0,0,22,0,7);g.stroke();drawFace(g,s.face,0,0,21,s.a&&s.a.skin);
      g.restore();
      if(!s.wait||C.running)txt(g,String(s.score),W/2,70,64,INK);
      if(s.wait&&C.running)mono(g,'TAPE POUR DÉCOLLER',W/2,H-110,16,INK)}
  });

  /* =================== SERPENTS =================== */
  var R0=1500,Z,PALS=[['#e2361b','#ff8a6b'],['#3a6ad8','#8fb4ff'],['#f3c623','#fff1a0'],['#3fbf6a','#a6f0b8'],['#7c46c8','#c9a8ff'],['#f08bb0','#ffd2e2'],['#ff8a1e','#ffc78f'],['#4ad0d8','#b9f4f7']];
  var NAMES=['Zizou','Nala','Kenzo','Mimi','Rayan','Lou','Sacha','Inès','Bilal','Jade','Tom','Yanis','Léa','Momo','Nour','Max'];
  function sRad(s){return Math.min(30,9+Math.sqrt(s.m)*1.1)}
  function sLen(s){return Math.floor(14+s.m*.55)}
  function mkSnake(bot,a,name){var ang=Math.random()*7,d=bot?450+Math.random()*(R0*.85-450):0,x=Math.cos(ang)*d,y=Math.sin(ang)*d,pal=PALS[Math.floor(Math.random()*PALS.length)];
    if(!bot&&a)pal=[a.topCol||'#e2361b',a.hairCol||'#17120e'];
    var s={x:x,y:y,ang:Math.random()*7,m:bot?10+Math.random()*50:10,pts:[],bot:bot,a:a,name:name,pal:pal,alive:true,boost:false,think:0,tgt:null,drop:0};
    for(var i=0;i<20;i++)s.pts.push({x:x-Math.cos(s.ang)*i*6,y:y-Math.sin(s.ang)*i*6});s.face=face(a,64);return s}
  function food(x,y,v,c){Z.food.push({x:x,y:y,v:v||1,r:3+Math.min(6,(v||1)*1.4),c:c||PALS[Math.floor(Math.random()*PALS.length)][Math.random()<.5?0:1],ph:Math.random()*7})}
  function zReset(C){var a=me();Z={snakes:[],food:[],t:0,cam:{x:0,y:0,z:1},over:false,kills:0,best:0};for(var i=0;i<700;i++){var an=Math.random()*7,d=Math.sqrt(Math.random())*R0;food(Math.cos(an)*d,Math.sin(an)*d)}
    Z.me=mkSnake(false,a,'Toi');Z.me.x=0;Z.me.y=0;Z.me.pts.forEach(function(p,i){p.x=-i*6;p.y=0});Z.snakes.push(Z.me);
    var nb=C.mode==='big'?20:13;for(var j=0;j<nb;j++)Z.snakes.push(mkSnake(true,randPerso(),NAMES[j%NAMES.length]));Z.mx=W/2+100;Z.my=H/2}
  function GOAL(C){return C.mode==='big'?1500:1000}
  /* un nouveau bot apparaît loin du joueur et n'est pas touchable 2 s (avant, il pouvait naître sur un corps et mourir aussitôt) */
  function spawnBot(){var b,k=0,a=randPerso();do{b=mkSnake(true,a,NAMES[Math.floor(Math.random()*NAMES.length)]);k++}while(k<12&&Z.me&&Math.hypot(b.x-Z.me.x,b.y-Z.me.y)<700);b.safe=2;return b}
  function pvZ(k){return !!PP.pouv&&PP.pouv.on('snakeio',k)}
  if(PP.pouv)PP.pouv.act('snakeio',{grand:function(){if(!Z||!Z.me||!Z.me.alive||Z.over||!(Z.t>0))return 'Lance d\'abord une partie';Z.me.m+=200}});
  function kill(s,by){if(!s.alive)return;if(s===Z.me&&pvZ('god')){/* le bord retient le joueur */var bd=Math.hypot(s.x,s.y),mx=R0-sRad(s)-2;if(bd>mx){s.x*=mx/bd;s.y*=mx/bd}return}s.alive=false;for(var i=0;i<s.pts.length;i+=2){var p=s.pts[i];food(p.x+(Math.random()-.5)*10,p.y+(Math.random()-.5)*10,Math.max(1,s.m/s.pts.length*1.6),s.pal[i%4<2?0:1])}
    if(by&&by.alive){by.m+=s.m*.25;if(by===Z.me){Z.kills++;sfx.play('win')}}}
  function stepSnake(s,dt){var rad=sRad(s),turn=(3.6-Math.min(1.6,s.m/300))*dt,d=s.tgtAng-s.ang;d=Math.atan2(Math.sin(d),Math.cos(d));s.ang+=Math.max(-turn,Math.min(turn,d));
    var sp=(s.boost&&s.m>12?330:170)*dt;if(s.boost&&s.m>12&&!(s===Z.me&&pvZ('vite'))){s.m-=7*dt;s.drop+=dt;if(s.drop>.12){s.drop=0;var tl=s.pts[s.pts.length-1];food(tl.x,tl.y,.8,s.pal[0])}}
    s.x+=Math.cos(s.ang)*sp;s.y+=Math.sin(s.ang)*sp;
    var h=s.pts[0],dx=s.x-h.x,dy=s.y-h.y,dd=Math.hypot(dx,dy),gap=Math.max(5,rad*.5);
    while(dd>=gap){h={x:h.x+dx/dd*gap,y:h.y+dy/dd*gap};s.pts.unshift(h);dx=s.x-h.x;dy=s.y-h.y;dd=Math.hypot(dx,dy)}
    var L=sLen(s);while(s.pts.length>L)s.pts.pop();
    if(Math.hypot(s.x,s.y)>R0-rad)kill(s,null)}
  function botThink(s,dt){s.think-=dt;var rad=sRad(s);
    /* danger devant : un autre corps tout proche ou le bord → on tourne */
    var ax=s.x+Math.cos(s.ang)*(rad*3+40),ay=s.y+Math.sin(s.ang)*(rad*3+40),danger=Math.hypot(ax,ay)>R0-60;
    if(!danger)for(var i=0;i<Z.snakes.length&&!danger;i++){var o=Z.snakes[i];if(o===s||!o.alive)continue;if(Math.abs(o.x-s.x)>400||Math.abs(o.y-s.y)>400)continue;var or=sRad(o);for(var j=0;j<o.pts.length;j+=3){var p=o.pts[j];if(Math.hypot(p.x-ax,p.y-ay)<or+rad+18){danger=true;break}}}
    if(danger){s.tgtAng=s.ang+(s.turnDir||1)*1.6;s.boost=false;if(s.think<=0){s.turnDir=Math.random()<.5?1:-1;s.think=.4}return}
    if(s.think>0)return;s.think=.25+Math.random()*.3;
    /* chasse un plus petit, sinon la bouffe la plus proche */
    /* chasse : on se place devant la tête d'un serpent pour qu'il s'écrase sur notre corps (plus agressif quand on est plus grand) */
    var best=null,bd=1e9;Z.snakes.forEach(function(o){if(o===s||!o.alive||!(s.m>o.m*1.2))return;if(o===Z.me&&(Z.t<12||s.hunt===false))return;/* le joueur a 12 s de répit au départ */var d=Math.hypot(o.x-s.x,o.y-s.y);if(d<320&&d<bd){bd=d;best=o}});
    if(s.hunt==null)s.hunt=Math.random()<.6;/* tous les bots ne chassent pas le joueur */
    if(best&&Math.random()<.8){var lead=90+sRad(best)*3,tx=best.x+Math.cos(best.ang)*lead,ty=best.y+Math.sin(best.ang)*lead;s.tgtAng=Math.atan2(ty-s.y,tx-s.x);s.boost=bd<220&&s.m>40;return}
    s.boost=false;bd=1e9;var bf=null;for(var k=0;k<Z.food.length;k+=2){var f=Z.food[k],d2=(f.x-s.x)*(f.x-s.x)+(f.y-s.y)*(f.y-s.y);if(d2<bd){bd=d2;bf=f}}
    if(bf)s.tgtAng=Math.atan2(bf.y-s.y,bf.x-s.x)+(Math.random()-.5)*.3}
  PP.arcade({id:'snakeio',
    setup:function(C){zReset(C);C.keysText('La souris (ou le doigt) dirige ta tête · clic maintenu ou <kbd>Espace</kbd> pour foncer (ça coûte de la taille) · ta tête est fragile, ton corps est une arme');
      C.over('Serpents','Mange les points lumineux pour grandir.<br><b>Ta tête est ton point faible</b> : si elle touche le corps d\'un autre serpent, tu es éliminé. <b>Ton corps est une arme</b> : coupe la route aux autres pour qu\'ils s\'y écrasent. Ton propre corps ne te tue jamais.<br>Atteins la taille <b>'+GOAL(C)+'</b> pour devenir le roi de l\'arène.','Jouer')},
    start:function(C){zReset(C)},
    mouse:function(C,t,x,y){Z.mx=x;Z.my=y;if(t==='down')Z.press=true;if(t==='up')Z.press=false},
    step:function(C,dt){Z.t+=dt;var m=Z.me;
      if(m.alive){var k=C.keys;m.tgtAng=Math.atan2(Z.my-H/2,Z.mx-W/2);if(k.ArrowLeft||k.KeyA||k.KeyQ)m.tgtAng=m.ang-1;if(k.ArrowRight||k.KeyD)m.tgtAng=m.ang+1;m.boost=!!(Z.press||k.Space)}
      Z.snakes.forEach(function(s){if(!s.alive)return;if(s.bot)botThink(s,dt);stepSnake(s,dt)});
      /* manger */
      Z.snakes.forEach(function(s){if(!s.alive)return;var r=sRad(s)+8;for(var i=Z.food.length-1;i>=0;i--){var f=Z.food[i];if(Math.abs(f.x-s.x)<r+6&&Math.abs(f.y-s.y)<r+6&&Math.hypot(f.x-s.x,f.y-s.y)<r+f.r){s.m+=f.v;Z.food.splice(i,1);if(s===Z.me&&Math.random()<.3)sfx.play('tick')}}});
      /* v120 : règles claires. La tête est le point faible : si elle touche le corps d'un autre serpent (quelle que soit la taille),
         c'est elle qui meurt et le propriétaire du corps gagne le kill. Son propre corps ne tue jamais.
         Tête contre tête : le plus petit meurt (les deux si même taille à 10 % près). */
      var hits=[];
      Z.snakes.forEach(function(s){if(!s.alive)return;var rs=sRad(s);Z.snakes.forEach(function(o){if(o===s||!o.alive)return;if(Z.t<3&&(s===Z.me||o===Z.me))return;if(s.safe>0||o.safe>0)return;if(Math.abs(o.x-s.x)>800||Math.abs(o.y-s.y)>800)return;var ro=sRad(o);
        if(Math.hypot(o.x-s.x,o.y-s.y)<(ro+rs)*1.1){if(s.m<o.m*.9)hits.push([s,o]);else if(o.m<s.m*.9)hits.push([o,s]);else{hits.push([s,o]);hits.push([o,s])}return}
        var lim=(ro+rs*.75)*(ro+rs*.75);for(var j=3;j<o.pts.length;j++){var p=o.pts[j],dx=p.x-s.x,dy=p.y-s.y;if(dx*dx+dy*dy<lim){hits.push([s,o]);break}}})});
      hits.forEach(function(h){kill(h[0],h[1])});
      Z.snakes.forEach(function(s){if(s.safe>0)s.safe-=dt});
      /* condition de victoire : atteindre la taille du roi de l'arène */
      if(m.alive&&!Z.won&&m.m>=GOAL(C)){Z.won=true;C.win();sfx.play('win');C.pop('ROI DE L\'ARÈNE !',YEL,'64px')}
      Z.snakes=Z.snakes.filter(function(s){return s.alive||s===Z.me});
      var nb=(C.mode==='big'?20:13)+1;while(Z.snakes.length<nb)Z.snakes.push(spawnBot());
      while(Z.food.length<650){var an=Math.random()*7,d=Math.sqrt(Math.random())*R0;food(Math.cos(an)*d,Math.sin(an)*d)}
      Z.best=Math.max(Z.best,Math.floor(m.m));
      if(!m.alive&&!Z.over){Z.over=true;sfx.play('lose');C.shake(10);C.stop();var sc=Z.best,nb2=C.best('m',sc);if(sc>=300&&!Z.won)C.win();
        setTimeout(function(){C.over(Z.won?'Roi de l\'arène !':'Éliminé !','Taille max : <b>'+sc+'</b> · serpents éliminés : <b>'+Z.kills+'</b>'+(nb2?'<br><b>Nouveau record !</b>':'<br>Record : '+C.best('m')),'Rejouer')},900)}
      var rank=Z.snakes.filter(function(s){return s.alive}).sort(function(a,b){return b.m-a.m});Z.rank=rank;
      C.hud('<span>Taille <b>'+Math.floor(m.m)+'</b></span><span>Éliminés <b>'+Z.kills+'</b></span><span>Objectif <b>'+(Z.won?'atteint !':GOAL(C))+'</b></span><span>Place <b>'+(rank.indexOf(m)+1||'-')+'/'+rank.length+'</b></span>')},
    draw:function(C){var g=C.g;if(!Z)zReset(C);var m=Z.me,cam=Z.cam,tz=Math.max(.55,1.05-sRad(m)/80);cam.x+=(m.x-cam.x)*.2;cam.y+=(m.y-cam.y)*.2;cam.z+=(tz-cam.z)*.05;
      g.fillStyle='#17151f';g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
      /* sol : grille de points et bord */
      var x0=cam.x-W/2/cam.z,x1=cam.x+W/2/cam.z,y0=cam.y-H/2/cam.z,y1=cam.y+H/2/cam.z;g.fillStyle='#2a2735';
      for(var gx=Math.floor(x0/40)*40;gx<x1;gx+=40)for(var gy=Math.floor(y0/40)*40;gy<y1;gy+=40)g.fillRect(gx,gy,3,3);
      g.strokeStyle=RED;g.lineWidth=8;g.beginPath();g.arc(0,0,R0,0,7);g.stroke();g.fillStyle='rgba(226,54,27,.08)';g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.moveTo(R0,0);g.arc(0,0,R0,0,Math.PI*2,true);g.fill('evenodd');
      Z.food.forEach(function(f){if(f.x<x0-10||f.x>x1+10||f.y<y0-10||f.y>y1+10)return;var pu=1+Math.sin(Z.t*4+f.ph)*.18;g.fillStyle=f.c;g.globalAlpha=.25;g.beginPath();g.arc(f.x,f.y,f.r*2*pu,0,7);g.fill();g.globalAlpha=1;g.beginPath();g.arc(f.x,f.y,f.r*pu,0,7);g.fill()});
      Z.snakes.forEach(function(s){if(!s.alive)return;var r=sRad(s);
        for(var i=s.pts.length-1;i>=0;i--){var p=s.pts[i];if(p.x<x0-40||p.x>x1+40||p.y<y0-40||p.y>y1+40)continue;g.fillStyle=(Math.floor(i/3)%2)?s.pal[1]:s.pal[0];g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill();if(i%3===0)g.stroke()}
        if(s.boost){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=4;g.beginPath();g.arc(s.x,s.y,r*1.5,0,7);g.stroke()}
        g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(s.x,s.y,r*1.3,0,7);g.stroke();drawFace(g,s.face,s.x,s.y,r*1.28,s.a&&s.a.skin);
        mono(g,s.name,s.x,s.y-r*1.3-12,12,s===m?YEL:'rgba(241,236,226,.8)')});
      g.restore();
      /* mini-carte et classement */
      var mx=W-80,my=H-80,mr=62;g.fillStyle='rgba(20,18,16,.7)';g.beginPath();g.arc(mx,my,mr,0,7);g.fill();g.strokeStyle=CR;g.lineWidth=2;g.stroke();
      Z.snakes.forEach(function(s){if(!s.alive)return;g.fillStyle=s===m?YEL:s.pal[0];var sz=s===m?4:Math.min(4,1.5+s.m/150);g.fillRect(mx+s.x/R0*mr-sz/2,my+s.y/R0*mr-sz/2,sz,sz)});
      g.fillStyle='rgba(20,18,16,.7)';g.fillRect(W-200,10,190,24+Math.min(8,(Z.rank||[]).length)*18);mono(g,'CLASSEMENT',W-105,22,11,YEL);
      (Z.rank||[]).slice(0,8).forEach(function(s,i){mono(g,(i+1)+'. '+s.name,W-190,42+i*18,11,s===m?YEL:CR,'left');mono(g,String(Math.floor(s.m)),W-18,42+i*18,11,s===m?YEL:CR,'right')})}
  });
})();
