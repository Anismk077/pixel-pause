/* Pixel Pause — moteur des « mini-jeux » (2D canvas) : un petit cadre commun au-dessus de PP.arcade.
   Chaque mini-jeu se déclare avec PP.mini({id, intro, keys, init, step, draw, key, mouse, hud, low}).
   S = état de la partie (S.score, S.t, S.mode), S.end(msg) termine la partie et enregistre le record. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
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
  /* petites particules partagées. Elles ont leur propre hasard : une cible touchée ne change pas la suite du tirage commun (salon, défi du jour) */
  var HASARD=Math.random;
  K.burst=function(S,x,y,col,n,sp){S.fx=S.fx||[];for(var i=0;i<(n||12);i++){var a=HASARD()*6.283,v=(sp||180)*(.3+HASARD());S.fx.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6,c:col||K.YEL})}};
  K.fx=function(S,g,dt){if(!S.fx)return;S.fx=S.fx.filter(function(p){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;if(p.l<=0)return false;g.globalAlpha=Math.min(1,p.l*2);g.fillStyle=p.c;g.fillRect(p.x-3,p.y-3,6,6);g.globalAlpha=1;return true})};
  /* les bruitages tirent aussi au hasard (souffle, explosions) : même précaution */
  K.sfx=function(n){var r=Math.random;Math.random=HASARD;try{sfx.play(n)}catch(e){}finally{Math.random=r}};
  PP.MJ=K;

  /* ===== mode « En salon » commun =====
     1) concours : tout le salon joue la même partie (mêmes tirages au sort), scores en direct, classement final ;
     2) duel (d.vs) : de vrais matchs entre joueurs, le chef fait tourner la partie, les autres regardent et prennent la place du perdant. */
  var net=PP.net,CT={},PEND={},LIM=60;
  function ON(S,d){return S.mode==='online'&&!d.ownOnline&&!S.duel&&net&&net.inRoom()}
  function nameOf(id){var p=(net.players||[]).filter(function(q){return q.id===id})[0];return p?p.name:'?'}
  function here(id){return (net.players||[]).some(function(p){return p.id===id})}
  /* tirage au sort commun : la même graine donne la même grille à tout le salon */
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function seeded(S,fn){if(!S.rg)return fn();var r=Math.random;Math.random=S.rg;try{return fn()}finally{Math.random=r}}
  K.seeded=function(seed,fn){return seeded({rg:rng(seed)},fn)};
  function onStart(C,m){var c=C;c.hide();var st=PP.$(c.id+'-start');if(st)st.hidden=false;c._seed=m&&m.seed||0;c.cd=!c.d._own;try{c.d.start(c);c.go()}finally{c.cd=false;c._seed=0}}
  function launchAll(d){net.all({t:'mj-go',id:d.id,seed:1+Math.floor(Math.random()*1e9)})}
  function askHost(d,C){net.send({t:'mj-ask',id:d.id});var m=PP.$(C.id+'-msg');if(m)m.innerHTML+='<br><i>Demande envoyée au chef du salon…</i>'}
  function onSend(S,d,over){var b=S.salonB=S.salonB||{},f=!!S.fail;b[net.me.id]={n:net.me.name||'Moi',s:S.score,o:over||!!S.over,f:f};try{net.relay({t:'mj-sc',id:d.id,s:S.score,o:!!(over||S.over),f:f})}catch(e){}}
  /* classement : quand le plus petit score gagne (chrono…), seuls ceux qui ont fini comptent */
  function rank(S,d){var b=S.salonB||{},v=function(a){return !d.low?0:a.f?2:a.o?0:1};return Object.keys(b).map(function(k){return {id:k,n:b[k].n,s:b[k].s,f:!!b[k].f,o:b[k].o||!here(k),g:!here(k)}}).sort(function(a,c){return v(a)-v(c)||(d.low?a.s-c.s:c.s-a.s)})}
  function sc(x,d){return d.low&&x.f?'éliminé':d.low&&!x.o?'…':x.s}
  function onHud(S,d){var r=rank(S,d).slice(0,4);if(r.length<2)return '';return '<span>'+r.map(function(x,i){return (i+1)+'. '+PP.esc(x.n)+' <b>'+sc(x,d)+'</b>'+(x.o?' ✓':'')}).join(' · ')+'</span>'+(S.lim!=null?'<span>Tes potes ont fini : <b style="color:#e2361b">'+Math.ceil(S.lim)+' s</b></span>':'')}
  function onOver(S,d,C){var r=rank(S,d),miss=(net.players||[]).filter(function(p){return !(S.salonB||{})[p.id]}).length,n=r.length+(S.ovT&&performance.now()-S.ovT>8000?0:miss),done=r.filter(function(x){return x.o}).length,all=done>=n;
    if(!S.ovT)S.ovT=performance.now();if(!all&&miss&&!S.recheck){S.recheck=1;setTimeout(function(){if(S.over&&PP.cur()===d.id)onOver(S,d,C)},8200)}
    var html=S.endMsg+'<br><br><b>Classement du salon</b>'+(all?'':' <i>('+done+' / '+n+' ont fini)</i>')+'<br>'+r.map(function(x,i){return (i+1)+'. '+PP.esc(x.n)+' : <b>'+sc(x,d)+'</b>'+(x.o?'':' <i>(joue encore)</i>')}).join('<br>');
    if(all&&r.length>1)html=PP.podium(r.map(function(x){return {id:x.id,n:x.n,k:x.f&&d.low?'f':x.s,t:String(sc(x,d))}}));
    var win=r[0]&&!(d.low&&r[0].f)?r[0]:null,tie=win&&r[1]&&r[1].s===win.s&&!(d.low&&r[1].f);
    if(all&&!S.wonChecked){S.wonChecked=true;if(win&&!tie&&win.id===net.me.id&&r.length>1){C.win();K.sfx('win')}if(net.isHost&&PP.soiree&&r.length>1){var ok=r.filter(function(x){return !(d.low&&x.f)});PP.soiree.add(ok.map(function(x){return x.n}),ok.map(function(x){return x.s}))}}
    C.over(all?(tie?'Égalité !':win?(win.id===net.me.id?'Tu gagnes !':PP.esc(win.n)+' gagne !'):'Personne ne gagne'):'Fin de partie',html,net.isHost?'Rejouer pour tout le salon':'Demander une revanche',net.isHost?function(){launchAll(d)}:function(){askHost(d,C)});
    if(!all&&PP.regarde)PP.regarde(d.id,function(){return S.over?rank(S,d).filter(function(x){return !x.o}).map(function(x){return x.id}):[]})}
  function onMsg(m,from,S,d,C){if(m.t==='rel'&&m.d&&m.d.t==='mj-sc'&&m.d.id===d.id){var b=S.salonB=S.salonB||{};var av=b[m.from];if(av&&!d.low&&m.d.s>av.s&&PP.souris)PP.souris.plus(m.from,m.d.s-av.s);b[m.from]={n:nameOf(m.from),s:m.d.s,o:m.d.o,f:m.d.f};if(S.over)onOver(S,d,C)}
    /* un joueur qui quitte le salon ne bloque pas le classement */
    if(m.t==='players'&&S.over&&S.endMsg!=null&&net.inRoom())onOver(S,d,C)}
  /* quand la moitié du salon a fini, les autres ont encore 60 s : personne n'attend un quart d'heure */
  function limit(S,d,dt){var r=rank(S,d),o=r.filter(function(x){return x.id!==net.me.id&&!x.g}),f=o.filter(function(x){return x.o}).length;if(S.lim==null){if(o.length&&f*2>=o.length+1)S.lim=LIM;return}
    S.lim-=dt;if(S.lim<=0)S.end((d.low?'Temps écoulé : tu n\'as pas fini à temps.':'Temps écoulé ! Score : <b>'+S.score+'</b>'),!!d.low)}
  if(net&&net.on)net.on(function(m){if(!m||!m.id)return;
    if(m.t==='mj-ask'&&net.isHost){var X=CT[m.id];if(X&&PP.cur()===m.id&&!X.C.running)X.again();return}
    if(m.t!=='mj-go')return;if(PP.cur&&PP.cur()===m.id&&CT[m.id]&&CT[m.id].C.mode==='online'){CT[m.id].go(m);return}PEND[m.id]=m;try{PP.go(m.id)}catch(e){}});

  /* ---------- Duels en salon ----------
     d.vs={n: 2 joueurs, hz: envois par seconde, get(S), set(S,o,C), act(S,place,action), input(S,evenement), step(S,C,dt) chez le chef,
           anim(S,C,dt) chez les autres, local(S,C,dt) partout, hud(S)} */
  function vsNm(S,i){var s=S.duel.seats[i];return s?s.n:'?'}
  K.vsName=vsNm;
  K.vsAv=function(S,i){var s=S.duel&&S.duel.seats[i],p=s&&(net.players||[]).filter(function(q){return q.id===s.id})[0];return p&&p.av||null};
  K.vsLine=function(S,txt){return S.duel.me<0?'Tu regardes · '+txt:txt};
  function VS(d,get){var q=[],V={wins:{},last:null};
    function present(){q=q.filter(here);(net.players||[]).forEach(function(p){if(q.indexOf(p.id)<0)q.push(p.id)})}
    function tally(){var a=Object.keys(V.wins).filter(here).sort(function(x,y){return V.wins[y]-V.wins[x]});return a.length?'<br><br><b>Victoires</b><br>'+a.map(function(i){return PP.esc(nameOf(i))+' : <b>'+V.wins[i]+'</b>'}).join('<br>'):''}
    V.need=2;
    V.launch=function(){if(!net.isHost)return;present();if(q.length<V.need){PP.toast('Il faut un pote dans le salon pour ce duel','warn');return}
      net.all({t:'vs-go',g:d.id,seats:q.slice(0,d.vs.n).map(function(i){return {id:i,n:nameOf(i)}})})};
    V.begin=function(C,seats){C._vs={seats:seats,me:-1,host:net.isHost,t:0,last:''};seats.forEach(function(s,i){if(s.id===net.me.id)C._vs.me=i});C.hide();var st=PP.$(C.id+'-start');if(st)st.hidden=false;C.cd=true;try{C.d.start(C);C.go()}finally{C.cd=false}
      var S=get();if(S.duel.me<0)PP.toast('Tu regardes ce match, tu joues au prochain','ok')};
    V.arm=function(S,C){
      S.vsSend=function(a){if(S.over||S.duel.me<0)return;if(S.duel.host)d.vs.act(S,S.duel.me,a,C);else net.send({t:'vs-a',g:d.id,a:a})};
      S.vsPop=function(t,col){C.pop(t,col);if(S.duel.host)net.broadcast({t:'vs-p',g:d.id,x:t,c:col||null})};
      S.vsSfx=function(n){K.sfx(n);if(S.duel.host)net.broadcast({t:'vs-p',g:d.id,f:n})};
      /* w : place du gagnant (-1 : égalité) */
      S.vsEnd=function(w,msg){if(S.over||!S.duel.host)return;push(S,true);var s=w>=0?S.duel.seats[w]:null;if(s){V.wins[s.id]=(V.wins[s.id]||0)+1;if(PP.soiree)PP.soiree.add([s.n])}
        /* le gagnant reste, les autres joueurs du match passent derrière la file */
        var ids=S.duel.seats.map(function(x){return x.id}),lose=ids.filter(function(i){return !s||i!==s.id});q=q.filter(function(i){return lose.indexOf(i)<0}).concat(lose);if(q.length<=S.duel.seats.length)q.reverse();
        net.all({t:'vs-end',g:d.id,w:s?s.id:null,n:s?s.n:null,msg:msg||'',wins:V.wins})}};
    function push(S,force){var o=d.vs.get(S),j=JSON.stringify(o);if(!force&&j===S.duel.last)return;S.duel.last=j;net.broadcast({t:'vs-s',g:d.id,s:JSON.parse(j)})}
    V.step=function(S,C,dt){var v=d.vs;if(v.local&&S.duel.me>=0)v.local(S,C,dt);if(S.over)return;
      if(S.duel.host){v.step(S,C,dt);if(S.over)return;S.duel.t-=dt;if(S.duel.t<=0){S.duel.t=1/(v.hz||8);push(S)}}else if(v.anim)v.anim(S,C,dt)};
    V.input=function(S,e){if(S.duel.me<0||!d.vs.input)return;var a=d.vs.input(S,e);if(a!=null)S.vsSend(a)};
    V.intro=function(C){present();var n=q.length,h=net.isHost,who=n>=2?PP.esc(nameOf(q[0]))+' contre '+PP.esc(nameOf(q[1])):'';
      C.over((d.title||C.L.n)+' · entre potes',d.vs.regle+'<br><br>'+(n>2?'<b>Le gagnant reste</b>, le suivant du salon prend sa revanche. Les autres regardent en direct.':n===2?'<b>'+who+'</b>':'<b>Il faut un pote</b> : envoie-lui le lien du salon.')+(h?'':'<br><i>Le chef du salon lance la partie.</i>'),n<V.need?'Aller au salon':h?'Lancer':'Demander le départ',function(){if(n<V.need&&(net.players||[]).length<V.need){PP.go('room');return}if(h)V.launch();else askHost(d,C)})};
    V.msg=function(m,from,S,C){if(m.t==='players'){present();
        if(S.duel&&S.duel.host&&!S.over){S.duel.seats.forEach(function(s,i){if(here(s.id)||s.gone)return;s.gone=1;S.vsEnd(1-i,PP.esc(s.n)+' a quitté la partie.')})}
        else if(!C.running&&!V.ended&&!S.duel)V.intro(C);return}
      if(m.g!==d.id)return;
      if(m.t==='vs-go'){V.ended=false;V.begin(C,m.seats);return}
      if(!S.duel)return;
      if(m.t==='vs-a'&&S.duel.host&&!S.over&&C.running){var i=-1;S.duel.seats.forEach(function(s,k){if(s.id===from)i=k});if(i>=0)d.vs.act(S,i,m.a,C);return}
      if(m.t==='vs-s'&&!S.duel.host&&!S.over){d.vs.set(S,m.s,C);return}
      if(m.t==='vs-p'&&!S.duel.host){if(m.f)K.sfx(m.f);else C.pop(m.x,m.c);return}
      if(m.t==='vs-end'){V.ended=true;C.hud(d.vs.hud(S));V.wins=m.wins||{};S.over=true;C.stop();C.loop();var me=net.me.id;if(m.w===me){C.win();K.sfx('win')}else K.sfx(S.duel.me>=0?'lose':'pickup');
        C.over(m.w?(m.w===me?'Tu gagnes !':PP.esc(m.n)+' gagne !'):'Match terminé',m.msg+tally(),net.isHost?((net.players||[]).length>d.vs.n?'Match suivant':'Revanche'):'Demander la suite',function(){if(net.isHost)V.launch();else askHost(d,C)})}};
    return V}
  PP.mini=function(d){
    /* pouvoir d'admin « vies infinies ». S.life est le compteur de vies de tous les mini-jeux qui en ont un ;
       f : ce que fait le jeu, les vies perdues pendant ce temps sont rendues */
    function vies(f){var a=typeof S.life==='number'&&!S.duel&&!S.over&&PP.pouv&&PP.pouv.on(d.id,'vies')?Math.max(2,S.life):0;if(a)S.life=a;f();if(a&&S.life<a)S.life=a}
    if(PP.pouv)PP.pouv.mini(d.id,{pts:!d.low&&!d.recVal,gagner:true},{
      pts:function(){if(S.over||!S.live||S.duel)return 'Lance d\'abord une partie';S.add(100)},
      gagner:function(){if(S.over||!S.live)return 'Lance d\'abord une partie';if(S.duel)return 'Pas possible dans un duel';S.win('Gagné grâce à un pouvoir d\'admin.',true)}});
    var S={score:0,t:0,mode:''},V=d.vs?VS(d,function(){return S}):null;d._own=!!d.ownOnline;
    function fresh(C,live){if(live&&d.ownOnline){C.subs.forEach(function(u){try{u()}catch(e){}});C.subs=[]}if(d.three&&PP.M3)PP.M3.reset(S,C);S={score:0,t:0,mode:C.mode,fx:[],C:C,cdn:!!(live&&C.cd),over:false,salonB:{},live:!!live};if(live&&C._vs){S.duel=C._vs;V.arm(S,C)}C._vs=null;if(live&&C._seed&&!d.ownOnline&&!S.duel)S.rg=rng(C._seed);if(d.three&&PP.M3)PP.M3.setup(S,C,d);
      S.end=function(msg,noRec){if(S.over)return;if(S.duel)return;S.over=true;S.fail=!!(d.low&&noRec);C.stop();var rec='';
        if(!noRec&&d.rec!==false){var k=d.recKey?d.recKey(S):S.mode,v=d.recVal?d.recVal(S):S.score,nw=C.best(k,v,d.low);rec=nw?'<br><b>Nouveau record !</b>':'<br>Record : <b>'+C.best(k)+'</b>';if(nw)K.sfx('win');else K.sfx('lose')}
        if(ON(S,d)){S.endMsg=(msg||('Score : <b>'+S.score+'</b>'));onSend(S,d,true);onOver(S,d,C);return}
        C.over(d.endTitle?d.endTitle(S):'Fin de partie',(msg||('Score : <b>'+S.score+'</b>'))+rec,'Rejouer')};
      S.win=function(msg,noRec){C.win();K.sfx('win');S.end(msg,noRec)};
      S.add=function(n){S.score+=n};
      if(d.init)seeded(S,function(){d.init(S,C)});if(typeof S.life==='number'&&PP.pouv)PP.pouv.mini(d.id,{vies:true})}
    PP.arcade({id:d.id,three:!!d.three,
      setup:function(C){fresh(C);C.keysText(typeof d.keys==='function'?d.keys(C.mode):(d.keys||''));C.hud('');CT[d.id]={C:C,places:function(){return S.duel?S.duel.seats.map(function(x){return x.id}):null},go:function(m){/* monde ouvert (d.libre) : on y entre quand on veut, et un nouveau départ ne coupe pas ceux qui y sont déjà */if(d.libre&&S.live&&!S.over&&C.running)return;onStart(C,m)},again:function(){if(V)V.launch();else if(!d.ownOnline||S.over||!S.live)launchAll(d)}};
        if(C.mode==='online'&&V){V.ended=false;C.listen(function(m,from){V.msg(m,from,S,C)});V.intro(C);return}
        if(C.mode==='online'){if(!d.ownOnline)C.listen(function(m,from){onMsg(m,from,S,d,C)});var host=net.isHost;C.over(d.title||C.L.n,(typeof d.intro==='function'?d.intro(d.ownOnline?'online':'solo'):(d.intro||''))+(d.ownOnline?'':'<br><br><b>Entre potes</b> : tout le salon joue la même partie en même temps, '+(d.low?'le plus rapide':'le meilleur score')+' gagne.')+(host||d.libre?'':'<br><i>Le chef du salon lance la partie.</i>'),host?'Lancer pour tout le salon':d.libre?'Rejoindre':'Demander le départ',host?function(){launchAll(d)}:d.libre?function(){onStart(C,{})}:function(){askHost(d,C)});if(PEND[d.id]){var pm=PEND[d.id];delete PEND[d.id];setTimeout(function(){onStart(C,pm)},300)}return}
        var r=d.rec===false?'':'<br>Record : <b>'+(C.best(d.recKey?d.recKey(S):C.mode)||'—')+'</b>';
        C.over(d.title||C.L.n,(typeof d.intro==='function'?d.intro(C.mode):(d.intro||''))+r,'Jouer')},
      start:function(C){fresh(C,true)},
      step:function(C,dt){if(S.over)return;S.t+=dt;if(S.duel){V.step(S,C,dt);if(!S.over)C.hud(d.vs.hud(S)+(S.duel.me<0?'<span><i>Tu regardes</i></span>':''));return}if(d.step)vies(function(){seeded(S,function(){d.step(S,C,dt)})});if(ON(S,d)&&!S.over)limit(S,d,dt);if(ON(S,d)&&!S.over){S.sendT=(S.sendT||0)-dt;if(S.sendT<=0){S.sendT=.5;onSend(S,d,false)}}if(!S.over)C.hud((d.hud?d.hud(S):'<span>Score <b>'+S.score+'</b></span>')+(ON(S,d)?onHud(S,d):''))},
      draw:function(C,dt){if(d.three){if(d.draw)d.draw(S,null,C,C.running?dt:0);if(C.R&&S.scene)C.R.render(S.scene,C.cam);return}if(!C.g)return;C.g.save();if(d.draw)d.draw(S,C.g,C,C.running?dt:0);K.fx(S,C.g,C.running?dt:0);C.g.restore()},
      key:function(C,k,down,e){if(S.duel){if(C.running&&!S.over)V.input(S,{k:k,down:down});return}if(d.key&&C.running&&!S.over)vies(function(){seeded(S,function(){d.key(S,k,down,C,e)})})},
      mouse:function(C,t,x,y,e){if(S.duel){if(C.running&&!S.over)V.input(S,{m:t,x:x,y:y});return}if(d.mouse&&C.running&&!S.over)vies(function(){seeded(S,function(){d.mouse(S,t,x,y,C,e)})})},
      close:function(C){if(d.close)d.close(S,C)}});
  };
  /* joueurs assis à la table d'un duel (null : tout le salon joue) */
  PP.mini.places=function(id){return CT[id]?CT[id].places():null};
  PP.mini.room={send:onSend,over:onOver,msg:onMsg,hud:onHud};
})();
