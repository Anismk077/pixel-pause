/* Pixel Pause — Dans le mille : duel de précision à la souris (l'ancienne mécanique de l'Escalade, en jeu à part).
   Un rond spécial apparaît à un endroit au hasard : clique le plus près possible du centre, le plus vite possible.
   20 ronds : normaux, qui bougent, qui rétrécissent, en or (points x2) et des pièges noirs à ne pas toucher.
   En duel contre un robot (3 niveaux, on voit sa souris) ou contre ses potes du salon (même suite de ronds pour tous). */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var K=PP.MJ,net=PP.net,W=960,H=540,ID='mille',N=20;
  var LV={facile:{n:'Robot facile',rt:[.6,.95],err:30,spd:5,trap:.7},solo:{n:'Robot moyen',rt:[.42,.68],err:17,spd:8,trap:.88},dur:{n:'Robot expert',rt:[.3,.46],err:8,spd:12,trap:.97}};
  function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  /* la suite des 20 ronds, la même pour tous les joueurs d'un salon (même graine) */
  function rings(seed){var r=rng(seed),L=[],last='';
    for(var i=0;i<N;i++){var p=i/(N-1),k='normal',x=r();if(i>=3){if(x<.2)k='mobile';else if(x<.36)k='shrink';else if(x<.48)k='gold';else if(x<.62&&last!=='trap')k='trap'}last=k;
      var R=Math.round(62-p*30+r()*8),life=2.3-p*1.0;if(k==='shrink'){R=Math.round(R*1.35);life+=.3}if(k==='trap')life=1.3;
      var a=r()*Math.PI*2,sp=k==='mobile'?150+r()*120+p*80:0;L.push({k:k,x:R+60+r()*(W-2*R-120),y:R+80+r()*(H-2*R-120),R:R,life:life,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp})}return L}
  /* position et taille du rond au temps t de sa vie */
  function at(g,t){var x=g.x+g.vx*t,y=g.y+g.vy*t,R=g.R;if(g.k==='mobile'){var lx=g.R+20,hx=W-g.R-20,ly=g.R+70,hy=H-g.R-20;x=bounce(x,lx,hx);y=bounce(y,ly,hy)}if(g.k==='shrink')R=g.R*(1-.65*Math.min(1,t/g.life));return {x:x,y:y,R:R}}
  function bounce(v,a,b){var w=b-a,u=((v-a)%(2*w)+2*w)%(2*w);return a+(u<w?u:2*w-u)}
  /* points d'un clic : précision (10 au centre) + rapidité, x2 sur l'or, −5 sur un piège */
  function score(g,t,x,y){var c=at(g,t),d=Math.hypot(x-c.x,y-c.y);if(g.k==='trap')return d<=c.R?{p:-5,d:d,trap:true}:{p:0,d:d,miss:true};if(d>c.R)return {p:0,d:d,miss:true};
    var acc=Math.max(1,Math.round(10*(1-d/c.R))),fast=t<.45?3:t<.7?2:t<1?1:0,p=acc+fast;if(g.k==='gold')p*=2;return {p:p,d:d,acc:acc,fast:fast}}

  function begin(S,seed){S.L=rings(seed);S.i=0;S.rt=-1.6;S.ph='gap';S.me={s:0,done:false,hits:0,best:0};S.marks=[];S.float=[];S.built=true;
    if(S.bot){var b=S.bot;b.s=0;b.x=W/2;b.y=H/2}}
  function newRound(S){S.ph='live';S.rt=0;S.me.done=false;S.me.res=null;var g=S.L[S.i];if(S.bot){var b=S.bot,L=LV[b.lv];b.done=false;b.res=null;b.delay=L.rt[0]+Math.random()*(L.rt[1]-L.rt[0]);b.ex=(Math.random()*2-1)*L.err;b.ey=(Math.random()*2-1)*L.err;b.skip=g.k==='trap'&&Math.random()<L.trap;if(g.k!=='trap'&&Math.random()<.04)b.delay+=.6}
    Object.keys(S.peers||{}).forEach(function(id){S.peers[id].done=false;S.peers[id].res=null})}
  function endRound(S){S.ph='gap';S.rt=0;S.i++;if(S.i>=N)finish(S)}
  function click(S,x,y){if(S.ph!=='live'||S.me.done)return;var g=S.L[S.i],r=score(g,S.rt,x,y);S.me.done=true;S.me.res=r;S.me.s+=r.p;S.score=Math.max(0,S.me.s);mark(S,x,y,r,true);
    if(r.trap){K.sfx('hurt');S.C.shake(8);S.C.pop('PIÈGE ! −5','#e2361b','60px')}else if(r.miss)K.sfx('lose');else{K.sfx(r.acc>=9?'win':'hit');if(r.acc===10){S.C.pop((g.k==='gold'?'OR ! ':'')+'DANS LE MILLE !','#e2361b','56px');S.C.shake(4)}S.me.hits++}
    if(S.room)try{net.relay({t:'mi-c',i:S.i,p:r.p})}catch(e){}}
  function mark(S,x,y,r,me){S.marks.push({x:x,y:y,t:1.2,me:me,c:r.trap?'#e2361b':r.miss?'#8a8378':me?'#141210':'#e2361b'});S.float.push({x:x,y:y-18,t:1,txt:r.trap?'−5':r.miss?'raté':'+'+r.p,me:me});if(!r.miss&&!r.trap)K.burst(S,x,y,me?'#f3c623':'#e2361b',10,160)}
  function botStep(S,dt){var b=S.bot,L=LV[b.lv];if(!b)return;var g=S.L[S.i],tx=W/2,ty=H/2;
    if(S.ph==='live'&&!b.done){var c=at(g,S.rt+.12);tx=c.x+b.ex*(c.R/50);ty=c.y+b.ey*(c.R/50);if(b.skip){tx=c.x+(c.x>W/2?-1:1)*(c.R+90);ty=c.y+40}}
    var k=Math.min(1,dt*L.spd);b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k;
    if(S.ph==='live'&&!b.done&&!b.skip&&S.rt>=b.delay&&Math.hypot(tx-b.x,ty-b.y)<6+L.err*.25){var r=score(g,S.rt,b.x,b.y);b.done=true;b.res=r;b.s+=r.p;mark(S,b.x,b.y,r,false)}}
  function finish(S){var C=S.C,me=S.me.s;S.ph='end';
    if(S.room){S.over=true;C.stop();S.endMsg='Ton score : <b>'+me+'</b> ('+S.me.hits+' / '+N+' ronds touchés)';PP.mini.room.send(S,{id:ID},true);PP.mini.room.over(S,{id:ID},C);return}
    var b=S.bot,msg='Toi <b>'+me+'</b> · '+LV[b.lv].n+' <b>'+b.s+'</b><br>'+S.me.hits+' / '+N+' ronds touchés';
    if(me>b.s){if(PP.zg&&PP.zg.earn)PP.zg.earn(b.lv==='dur'?15:b.lv==='solo'?8:4,'duel gagné à Dans le mille',true);S.win('Tu gagnes le duel !<br>'+msg,me<=0)}else S.end((me===b.s?'Égalité !':'Le robot gagne le duel.')+'<br>'+msg,me<=0)}

  /* ---------- dessin ---------- */
  function ring(g,x,y,R,k,life,t){var cols=k==='gold'?['#f3c623','#141210','#f3c623','#e2a400','#fff4c2']:k==='trap'?['#141210','#3a3630','#141210','#3a3630','#e2361b']:['#f1ece2','#141210','#3fa9ff','#e2361b','#f3c623'];
    for(var i=0;i<5;i++){K.circ(g,x,y,R*(1-i*.2),cols[i]);}K.circ(g,x,y,R,null,'#141210',3);
    if(k==='trap'){g.strokeStyle='#f1ece2';g.lineWidth=Math.max(3,R*.12);g.lineCap='round';var a=R*.4;g.beginPath();g.moveTo(x-a,y-a);g.lineTo(x+a,y+a);g.moveTo(x+a,y-a);g.lineTo(x-a,y+a);g.stroke()}
    else{g.fillStyle='#141210';g.beginPath();g.arc(x,y,Math.max(2,R*.05),0,Math.PI*2);g.fill()}
    /* temps restant : arc autour du rond */
    var u=Math.max(0,1-t/life);g.beginPath();g.arc(x,y,R+9,-Math.PI/2,-Math.PI/2+u*Math.PI*2);g.strokeStyle=k==='trap'?'#e2361b':'#141210';g.lineWidth=4;g.stroke();
    /* contour qui pulse : c'est LE rond spécial */
    g.save();g.setLineDash([8,7]);g.lineDashOffset=-t*40;K.circ(g,x,y,R+16+Math.sin(t*10)*3,null,k==='gold'?'#e2a400':k==='trap'?'#e2361b':'#e2361b',2);g.restore();
    var lb=k==='gold'?'OR x2':k==='trap'?'PIÈGE':k==='mobile'?'IL BOUGE':k==='shrink'?'IL RÉTRÉCIT':'';if(lb){K.mono(g,lb,x,y-R-26,13,k==='trap'?'#e2361b':'#141210','center')}}
  function cursor(g,x,y,col,name){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle='#f1ece2';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,20);g.lineTo(5,15);g.lineTo(9,24);g.lineTo(12,22);g.lineTo(8,14);g.lineTo(15,14);g.closePath();g.fill();g.stroke();if(name){K.mono(g,name,18,30,12,col,'left')}g.restore()}
  function cross(g,x,y){g.strokeStyle='#141210';g.lineWidth=2;g.beginPath();g.moveTo(x-14,y);g.lineTo(x-4,y);g.moveTo(x+4,y);g.lineTo(x+14,y);g.moveTo(x,y-14);g.lineTo(x,y-4);g.moveTo(x,y+4);g.lineTo(x,y+14);g.stroke();K.circ(g,x,y,1.8,'#e2361b')}
  function draw(S,g,C,dt){g.fillStyle='#f1ece2';g.fillRect(0,0,W,H);g.strokeStyle='rgba(20,18,16,.07)';g.lineWidth=1;for(var x=0;x<=W;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(var y=0;y<=H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    if(!S.built){K.txt(g,S.wait?'En attente du chef du salon…':'Dans le mille',W/2,H/2,34,'#141210');return}
    /* tableau des scores */
    g.fillStyle='#141210';g.fillRect(0,0,W,46);var opp=S.bot?[{n:LV[S.bot.lv].n,s:S.bot.s}]:Object.keys(S.peers||{}).map(function(id){return {n:S.peers[id].n,s:S.peers[id].s}});
    K.mono(g,'TOI  '+S.me.s,20,29,20,'#f3c623','left');K.mono(g,'ROND '+Math.min(N,S.i+1)+' / '+N,W/2,29,16,'#f1ece2','center');K.mono(g,opp.slice(0,3).map(function(o){return o.n.toUpperCase()+'  '+o.s}).join('   '),W-20,29,16,'#e2361b','right');
    if(S.ph==='gap'&&S.i<N){var cd=S.rt<0?Math.ceil(-S.rt):0;if(S.i===0&&S.rt<0){K.txt(g,cd>0?String(cd):'',W/2,H/2,90,'#141210')}else{var lg=S.L[S.i-1];if(lg&&S.me.res){K.mono(g,S.me.res.trap?'Piège touché…':S.me.res.miss?'Raté':'Précision '+S.me.res.acc+' / 10'+(S.me.res.fast?' · rapidité +'+S.me.res.fast:''),W/2,H-24,15,'#141210','center')}else if(lg)K.mono(g,lg.k==='trap'?'Bien joué, tu n\'as pas touché le piège':'Trop lent !',W/2,H-24,15,'#141210','center')}}
    if(S.ph==='live'){var gg=S.L[S.i],c=at(gg,S.rt);ring(g,c.x,c.y,c.R,gg.k,gg.life,S.rt)}
    S.marks=S.marks.filter(function(m){m.t-=dt;g.globalAlpha=Math.min(1,m.t*2);g.strokeStyle=m.c;g.lineWidth=3;g.beginPath();g.moveTo(m.x-6,m.y-6);g.lineTo(m.x+6,m.y+6);g.moveTo(m.x+6,m.y-6);g.lineTo(m.x-6,m.y+6);g.stroke();g.globalAlpha=1;return m.t>0});
    S.float=S.float.filter(function(f){f.t-=dt;f.y-=dt*30;g.globalAlpha=Math.min(1,f.t*2);K.mono(g,f.txt,f.x,f.y,18,f.me?'#141210':'#e2361b','center');g.globalAlpha=1;return f.t>0});
    if(S.bot)cursor(g,S.bot.x,S.bot.y,'#e2361b','Robot');
    Object.keys(S.peers||{}).forEach(function(id){var p=S.peers[id];if(p.x!=null){p.dx=(p.dx==null?p.x:p.dx+(p.x-p.dx)*Math.min(1,dt*14));p.dy=(p.dy==null?p.y:p.dy+(p.y-p.dy)*Math.min(1,dt*14));cursor(g,p.dx,p.dy,'#2f6bff',p.n)}});
    if(S.mx!=null)cross(g,S.mx,S.my)}

  PP.mini({id:ID,ownOnline:true,
    intro:function(m){return 'Un rond spécial apparaît quelque part : clique pile au centre, et vite ! 10 points au centre, jusqu\'à +3 pour la rapidité. Certains ronds bougent, d\'autres rétrécissent, ceux en or valent le double. Les ronds noirs sont des <b>pièges</b> : ne clique pas dessus (−5). 20 ronds, un seul clic par rond.<br><br>'+(m==='online'?'<b>Duel en salon</b> : mêmes ronds pour tout le monde, tu vois la souris des autres.':'Tu affrontes <b>'+(LV[m]||LV.solo).n+'</b> : tu vois sa souris bouger.')},
    keys:'Souris (ou toucher) : clique au centre du rond · ne touche pas les pièges noirs',
    init:function(S,C){C.cv.style.cursor='none';S.room=S.mode==='online'&&S.live&&net&&net.inRoom();S.peers={};S.marks=[];S.float=[];
      if(!S.room){S.bot={lv:LV[S.mode]?S.mode:'solo',s:0,x:W/2,y:H/2};begin(S,Math.floor(Math.random()*1e9));return}
      S.wait=true;(net.players||[]).forEach(function(p){if(p.id!==net.me.id)S.peers[p.id]={n:p.name,s:0}});
      C.listen(function(m,from){if(m.t==='mi-seed'&&!S.built){S.wait=false;begin(S,m.seed)}
        if(m.t==='rel'&&m.d){var p=S.peers[m.from];if(p){if(m.d.t==='mi-m'){p.x=m.d.x;p.y=m.d.y}if(m.d.t==='mi-c'){p.s+=m.d.p}}}PP.mini.room.msg(m,from,S,{id:ID},C)});
      if(net.isHost){var sd=Math.floor(Math.random()*1e9);[600,1800,3600].forEach(function(t){setTimeout(function(){if(S.room&&!S.over)net.all({t:'mi-seed',seed:sd})},t)})}},
    hud:function(S){if(!S.built)return '<span><b>En attente du chef du salon…</b></span>';return '<span>Rond <b>'+Math.min(N,S.i+1)+' / '+N+'</b></span><span>Toi <b>'+S.me.s+'</b></span>'+(S.bot?'<span>'+LV[S.bot.lv].n+' <b>'+S.bot.s+'</b></span>':Object.keys(S.peers).map(function(id){return '<span>'+PP.esc(S.peers[id].n)+' <b>'+S.peers[id].s+'</b></span>'}).join(''))},
    step:function(S,C,dt){if(!S.built||S.ph==='end')return;S.rt+=dt;
      if(S.ph==='gap'){if(S.rt>=(S.i===0?0:.65))newRound(S)}
      else if(S.ph==='live'){var g=S.L[S.i],botDone=!S.bot||S.bot.done||(S.bot.skip&&S.rt>g.life*.8);if(S.rt>=g.life||(!S.room&&S.me.done&&botDone&&S.rt>.25))endRound(S)}
      if(S.bot)botStep(S,dt);
      if(S.room){S.mt=(S.mt||0)-dt;if(S.mt<=0&&S.mx!=null){S.mt=.08;try{net.relay({t:'mi-m',x:Math.round(S.mx),y:Math.round(S.my)})}catch(e){}}S.st2=(S.st2||0)-dt;if(S.st2<=0){S.st2=.5;PP.mini.room.send(S,{id:ID},false)}}},
    draw:function(S,g,C,dt){draw(S,g,C,dt)},
    mouse:function(S,t,x,y){S.mx=x;S.my=y;if(t==='down')click(S,x,y)},
    close:function(S,C){C.cv.style.cursor=''}});
})();
