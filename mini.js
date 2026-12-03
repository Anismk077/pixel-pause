/* Pixel Pause — moteur des « mini-jeux » (2D canvas) : un petit cadre commun au-dessus de PP.arcade.
   Chaque mini-jeu se déclare avec PP.mini({id, intro, keys, init, step, draw, key, mouse, hud, low}).
   S = état de la partie (S.score, S.t, S.mode), S.end(msg) termine la partie et enregistre le record. */
(function(){
  'use strict';
  var ag=PP.ag,sfx=PP.sfx,W=960,H=540;
  var K={INK:'#141210',CR:'#f1ece2',PAPER:'#e9e2d3',RED:'#e2361b',YEL:'#f3c623',BLU:'#3fa9ff',GRN:'#3fe09a',PUR:'#a46bff',ORA:'#ff8a3d',GRY:'#8a8378',W:W,H:H};
  K.rnd=function(a,b){return b==null?Math.random()*a:a+Math.random()*(b-a)};
  K.ri=function(a,b){return Math.floor(K.rnd(a,b+1))};
  K.pick=function(a){return a[Math.floor(Math.random()*a.length)]};
  K.clamp=function(v,a,b){return v<a?a:v>b?b:v};
  K.dist=function(a,b,c,d){return Math.hypot(a-c,b-d)};
  K.shuffle=function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
  K.txt=ag.txt;K.mono=ag.mono;K.rr=ag.rr;
  K.bg=function(g,c){g.fillStyle=c||K.INK;g.fillRect(0,0,W,H)};
  K.circ=function(g,x,y,r,f,s,lw){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||3;g.stroke()}};
  K.box=function(g,x,y,w,h,f,s,lw,r){if(r){ag.rr(g,x,y,w,h,r)}else{g.beginPath();g.rect(x,y,w,h)}if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||3;g.stroke()}};
  K.line=function(g,x1,y1,x2,y2,c,lw){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c||K.CR;g.lineWidth=lw||3;g.lineCap='round';g.stroke()};
  K.hit=function(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y};
  /* petites particules partagées */
  K.burst=function(S,x,y,col,n,sp){S.fx=S.fx||[];for(var i=0;i<(n||12);i++){var a=Math.random()*6.283,v=(sp||180)*(.3+Math.random());S.fx.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6,c:col||K.YEL})}};
  K.fx=function(S,g,dt){if(!S.fx)return;S.fx=S.fx.filter(function(p){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;if(p.l<=0)return false;g.globalAlpha=Math.min(1,p.l*2);g.fillStyle=p.c;g.fillRect(p.x-3,p.y-3,6,6);g.globalAlpha=1;return true})};
  K.sfx=function(n){try{sfx.play(n)}catch(e){}};
  PP.MJ=K;

  /* ===== mode « En salon » commun : tout le salon joue la même partie, scores en direct, classement final ===== */
  var net=PP.net,CT={},PEND={};
  function ON(S,d){return S.mode==='online'&&!d.ownOnline&&net&&net.inRoom()}
  function nameOf(id){var p=(net.players||[]).filter(function(q){return q.id===id})[0];return p?p.name:'?'}
  function onStart(C){var c=C;c.hide();var st=PP.$(c.id+'-start');if(st)st.hidden=false;c.d.start(c);c.go()}
  function onSend(S,d,over){var b=S.board=S.board||{};b[net.me.id]={n:net.me.name||'Moi',s:S.score,o:over||!!S.over};try{net.relay({t:'mj-sc',id:d.id,s:S.score,o:!!(over||S.over)})}catch(e){}}
  function rank(S,d){var b=S.board||{};return Object.keys(b).map(function(k){return {id:k,n:b[k].n,s:b[k].s,o:b[k].o}}).sort(function(a,c){return d.low?(a.o&&c.o?a.s-c.s:(c.o?1:0)-(a.o?1:0)):c.s-a.s})}
  function onHud(S,d){var r=rank(S,d).slice(0,4);if(r.length<2)return '';return '<span>'+r.map(function(x,i){return (i+1)+'. '+PP.esc(x.n)+' <b>'+x.s+'</b>'+(x.o?' ✓':'')}).join(' · ')+'</span>'}
  function onOver(S,d,C){var r=rank(S,d),n=(net.players||[]).length,done=r.filter(function(x){return x.o}).length,all=done>=n;
    var html=S.endMsg+'<br><br><b>Classement du salon</b>'+(all?'':' <i>('+done+' / '+n+' ont fini)</i>')+'<br>'+r.map(function(x,i){return (i+1)+'. '+PP.esc(x.n)+' : <b>'+x.s+'</b>'+(x.o?'':' <i>(joue encore)</i>')}).join('<br>');
    if(all&&!S.wonChecked){S.wonChecked=true;if(r[0]&&r[0].id===net.me.id&&n>1){C.win();K.sfx('win')}}
    C.over(all?(r[0]&&r[0].id===net.me.id?'Tu gagnes !':(r[0]?PP.esc(r[0].n)+' gagne !':'Fin')):'Fin de partie',html,net.isHost?'Rejouer pour tout le salon':false,net.isHost?function(){net.all({t:'mj-go',id:d.id})}:null)}
  function onMsg(m,from,S,d,C){if(m.t==='rel'&&m.d&&m.d.t==='mj-sc'&&m.d.id===d.id){var b=S.board=S.board||{};b[m.from]={n:nameOf(m.from),s:m.d.s,o:m.d.o};if(S.over)onOver(S,d,C)}}
  if(net&&net.on)net.on(function(m){if(!m||m.t!=='mj-go'||!m.id)return;if(PP.cur&&PP.cur()===m.id&&CT[m.id]&&CT[m.id].C.mode==='online'){CT[m.id].go();return}PEND[m.id]=1;try{PP.go(m.id)}catch(e){}});
  PP.mini=function(d){
    var S={score:0,t:0,mode:''};
    function fresh(C,live){if(live&&d.ownOnline){C.subs.forEach(function(u){try{u()}catch(e){}});C.subs=[]}if(d.three&&PP.M3)PP.M3.reset(S,C);S={score:0,t:0,mode:C.mode,fx:[],C:C,over:false,board:{},live:!!live};if(d.three&&PP.M3)PP.M3.setup(S,C,d);
      S.end=function(msg,noRec){if(S.over)return;S.over=true;C.stop();var rec='';
        if(!noRec&&d.rec!==false){var k=d.recKey?d.recKey(S):S.mode,v=d.recVal?d.recVal(S):S.score,nw=C.best(k,v,d.low);rec=nw?'<br><b>Nouveau record !</b>':'<br>Record : <b>'+C.best(k)+'</b>';if(nw)K.sfx('win');else K.sfx('lose')}
        if(ON(S,d)){S.endMsg=(msg||('Score : <b>'+S.score+'</b>'));onSend(S,d,true);onOver(S,d,C);return}
        C.over(d.endTitle?d.endTitle(S):'Fin de partie',(msg||('Score : <b>'+S.score+'</b>'))+rec,'Rejouer')};
      S.win=function(msg,noRec){C.win();K.sfx('win');S.end(msg,noRec)};
      S.add=function(n){S.score+=n};
      if(d.init)d.init(S,C)}
    PP.arcade({id:d.id,three:!!d.three,
      setup:function(C){fresh(C);C.keysText(typeof d.keys==='function'?d.keys(C.mode):(d.keys||''));C.hud('');CT[d.id]={C:C,go:function(){onStart(C)}};
        if(C.mode==='online'){if(!d.ownOnline)C.listen(function(m,from){onMsg(m,from,S,d,C)});var host=net.isHost;C.over(d.title||C.L.n,(typeof d.intro==='function'?d.intro(d.ownOnline?'online':'solo'):(d.intro||''))+(d.ownOnline?'':'<br><br><b>En salon</b> : tout le salon joue en même temps, le meilleur score gagne.')+(host?'':'<br><i>Le chef du salon lance la partie.</i>'),host?'Lancer pour tout le salon':false,host?function(){net.all({t:'mj-go',id:d.id})}:null);if(PEND[d.id]){delete PEND[d.id];setTimeout(function(){onStart(C)},300)}return}
        var r=d.rec===false?'':'<br>Record : <b>'+(C.best(d.recKey?d.recKey(S):C.mode)||'—')+'</b>';
        C.over(d.title||C.L.n,(typeof d.intro==='function'?d.intro(C.mode):(d.intro||''))+r,'Jouer')},
      start:function(C){fresh(C,true)},
      step:function(C,dt){if(S.over)return;S.t+=dt;if(d.step)d.step(S,C,dt);if(ON(S,d)){S.sendT=(S.sendT||0)-dt;if(S.sendT<=0){S.sendT=.5;onSend(S,d,false)}}if(!S.over)C.hud((d.hud?d.hud(S):'<span>Score <b>'+S.score+'</b></span>')+(ON(S,d)?onHud(S,d):''))},
      draw:function(C,dt){if(d.three){if(d.draw)d.draw(S,null,C,C.running?dt:0);if(C.R&&S.scene)C.R.render(S.scene,C.cam);return}if(!C.g)return;C.g.save();if(d.draw)d.draw(S,C.g,C,C.running?dt:0);K.fx(S,C.g,C.running?dt:0);C.g.restore()},
      key:function(C,k,down,e){if(d.key&&C.running&&!S.over)d.key(S,k,down,C,e)},
      mouse:function(C,t,x,y,e){if(d.mouse&&C.running&&!S.over)d.mouse(S,t,x,y,C,e)},
      close:function(C){if(d.close)d.close(S,C)}});
  };
  PP.mini.room={send:onSend,over:onOver,msg:onMsg,hud:onHud};
})();
