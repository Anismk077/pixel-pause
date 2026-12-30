/* Pixel Pause — moteur commun des jeux « arcade » (2D canvas ou 3D three.js), modes, overlay, records, salon. */
(function(){
  'use strict';var setTimeout=PP.apres,setInterval=PP.chaque; /* s'arrêtent pendant la pause d'un salon */
  var $=PP.$,sfx=PP.sfx,net=PP.net,DEF={};
  PP.arcade=function(d){DEF[d.id]=d};PP.arcade.defs=DEF;
  /* v-tri : jeux 2D nets en plein écran et sur écrans HD. La toile prend la taille affichée × la densité de pixels
     (jusqu'à ×3), les jeux continuent de dessiner en C.W×C.H : on agrandit simplement le repère. */
  /* téléphone, tablette, console : toile de 1680 px de large au plus (au-delà l'œil ne voit rien et l'écran chauffe), et si le jeu
     rame quand même la définition baisse par paliers, puis les halos lumineux sont coupés. */
  var LG=!!window.PP_LEGER;
  function hiDpi(C){var g=C.g,k=1,pal=1,mes=[0,0,0],
    net_=function(v){return Math.ceil(Math.max(LG?.75:1,Math.min(LG?1.75:3,v)*pal)*4)/4};
    if(LG){var sb=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');if(sb)Object.defineProperty(g,'shadowBlur',{configurable:true,get:function(){return sb.get.call(g)},set:function(v){sb.set.call(g,pal<.8?0:v)}});
      C.mesure=function(t){var e=t-mes[2];mes[2]=t;if(e<=0||e>250)return;mes[0]++;mes[1]+=e;if(mes[0]<90)return;var m=mes[1]/mes[0];mes[0]=mes[1]=0;if(m>21&&pal>.5&&PP.settings.q!=='haute')pal=pal>.8?.75:.5}}
    var st0=g.setTransform.bind(g),gt0=g.getTransform?g.getTransform.bind(g):null;
    g.setTransform=function(a,b,c,d,e,f){if(a&&typeof a==='object')return st0(a.a*k,a.b*k,a.c*k,a.d*k,a.e*k,a.f*k);return st0(a*k,b*k,c*k,d*k,e*k,f*k)};
    g.resetTransform=function(){st0(k,0,0,k,0,0)};
    if(gt0)g.getTransform=function(){var m=gt0();return k===1?m:new DOMMatrix([m.a/k,m.b/k,m.c/k,m.d/k,m.e/k,m.f/k])};
    C.fit=function(){var cv=C.cv,w=cv.clientWidth;if(!w)return;var dpr=window.devicePixelRatio||1,nk=net_(w*dpr/C.W),tw=Math.round(C.W*nk),th=Math.round(C.H*nk);
      if(cv.width===tw&&cv.height===th&&nk===k)return;k=nk;cv.width=tw;cv.height=th;st0(k,0,0,k,0,0);g.imageSmoothingQuality='high'}}
  PP.arcadeRun=function(){
    (window.ARCADE_LIST||[]).forEach(function(L){var d=DEF[L.id];if(!d)return;
      var view=$('v-'+L.id),cv=$(L.id+'-cv'),ov=$(L.id+'-ov'),C={id:L.id,L:L,d:d,cv:cv,mode:L.modes[0][0],keys:{},running:false,raf:0,last:0,W:960,H:540,net:net,subs:[]};
      C.g=d.three?null:cv.getContext('2d');if(C.g)hiDpi(C);
      /* v64 : chaque setup repart d'écouteurs réseau propres (sinon, après 2 clics sur un mode, chaque coup reçu était traité 2 fois) */
      if(d.setup&&!d.setup._pp){var setup0=d.setup;d.setup=function(c){var X=c||C;X.subs.forEach(function(u){try{u()}catch(e){}});X.subs=[];X.duo=null;if(!X._rgo&&X._ro){X.over=X._ro;X._ro=null;X._race=null}if(X._o){X.over=X._o[0];X.pop=X._o[1];X.shake=X._o[2];X.hud=X._o[3];X._o=null}var r=setup0.apply(this,arguments);if(d.duo&&X.mode==='online'&&net.inRoom())duo(X);else if(RACE[X.id]&&X.mode==='online'&&net.inRoom()&&!X._rgo)raceIntro(X);return r};d.setup._pp=1}
      C.over=function(title,msg,btn,cb){unlock();$(L.id+'-title').textContent=title;$(L.id+'-msg').innerHTML=msg||'';var b=$(L.id+'-start');b.textContent=btn||'Jouer';b.hidden=btn===false;ov.hidden=false;C.onBtn=cb||null;C.ovT=performance.now()};
      C.hide=function(){ov.hidden=true};
      C.hud=function(h){var e=$(L.id+'-hud');if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
      C.keysText=function(h){$(L.id+'-keys').innerHTML=h};
      C.best=function(k,v,low){var key='ag-'+L.id+'-'+k,b=PP.store(key);if(v==null)return b;/* partie avec pouvoirs d'admin : pas de record */if(PP.pouv&&PP.pouv.triche(L.id))return false;if(PP.score)PP.score(key,v);if(!b||(low?v<b:v>b)){PP.store(key,v);return true}return false};
      C.win=function(){PP.stat(L.id,'win')};
      /* grosse annonce animée au centre (STRIKE !, +10, etc.) et tremblement d'écran */
      C.pop=function(t,col,size){var st=cv.parentNode,e=document.createElement('div');if(size==='110px'){var av=st.querySelector('.ag-cd');if(av)av.remove()}/* un seul chiffre du compte à rebours à la fois */e.className='ag-pop'+(size==='110px'?' ag-cd':'');e.textContent=t;if(col)e.style.color=col;if(size)e.style.fontSize=size;st.appendChild(e);setTimeout(function(){e.remove()},1300)};
      C.shake=function(k){cv.classList.remove('ag-shake');void cv.offsetWidth;cv.style.setProperty('--sh',(k||6)+'px');cv.classList.add('ag-shake')};
      C.listen=function(fn){C.subs.push(net.on(function(m,from){if(PP.cur()===L.id)fn(m,from)}))};
      /* v36 : 3, 2, 1, GO avant les jeux d'action, et un badge « Tu es … » quand on joue en salon */
      var CDG={hockey:1,bricks:1,pong:1,plane:1,snakeio:1,marz:1,stack:1,tanks:1,wire:1,tours:1}[L.id],cdTok=0;
      C.stop=function(){C.running=false;cdTok++};
      function badge(){var st=cv.parentNode,b=st.querySelector('.ag-who');if(!net.inRoom()||C.mode!=='online'){if(b)b.hidden=true;return}
        if(!b){b=document.createElement('div');b.className='ag-who';st.appendChild(b)}var i=net.slot(net.me.id),pic='';try{pic=PP.perso.img(PP.perso.get(),24,'ag-who-pic')}catch(e){}
        b.innerHTML=pic+'<span>Tu es <b>'+PP.esc(net.me.name||'?')+'</b> · joueur '+(i+1)+'/'+net.players.length+'</span>';b.hidden=false}
      function begin(){C.running=true;grab();C.last=0;cancelAnimationFrame(C.raf);C.raf=requestAnimationFrame(loop)}
      C.go=function(){C.hide();var tk=++cdTok;badge();if(!CDG&&!C.cd){begin();return}
        /* pop d'origine : en duel, C.pop est aussi rejoué chez l'invité, qui a déjà son propre chrono */
        var pop=C._o?C._o[1]:C.pop;C.running=false;C.loop();['3','2','1'].forEach(function(n,i){setTimeout(function(){if(tk!==cdTok||PP.cur()!==L.id)return;pop(n,null,'110px');sfx.play('tick')},i*550)});
        setTimeout(function(){if(tk!==cdTok||PP.cur()!==L.id)return;pop('GO !','#e2361b','110px');sfx.play('go');begin()},1650)};
      function loop(t){var dt=C.last?Math.min(.05,(t-C.last)/1000):0;C.last=t;if(PP.cur()!==L.id)return;curTick();if(C.running&&d.step){if(C.duo)C.duo.step(dt);else{var vt=PP.pouv?PP.pouv.vit(L.id):1;if(vt<=1)d.step(C,dt*vt);else for(var vi=0;vi<vt&&C.running;vi++)d.step(C,dt)}}if(d.draw){if(C.fit){if(C.mesure&&C.running)C.mesure(t);C.fit()}/* menu du jeu ouvert, toile cachée : on dessine 6 fois moins souvent */if(!C.running&&C._ch&&++C._cn%6){C.raf=requestAnimationFrame(loop);if(C._cn%30===0)C._ch=!cv.clientWidth;return}if(!C.running){C._cn=C._cn||0;C._ch=!cv.clientWidth}else C._ch=false;d.draw(C,dt)}C.raf=requestAnimationFrame(loop)}
      C.loop=function(){C._ch=false;cancelAnimationFrame(C.raf);C.last=0;C.raf=requestAnimationFrame(loop)};
      $(L.id+'-start').addEventListener('click',function(){if(C.onBtn)C.onBtn();else if(C.duo)C.duo.btn();else{d.start(C);C.go()}});
      view.querySelectorAll('.ag-modes .mode').forEach(function(b){b.addEventListener('click',function(){
        var m=b.dataset.m;if(m==='online'&&!net.inRoom()){PP.toast('Crée ou rejoins d\'abord un salon','warn');PP.go('room');return}
        view.querySelectorAll('.ag-modes .mode').forEach(function(x){x.classList.toggle('on',x===b)});C.mode=m;C.running=false;d.setup(C);C.loop()})});
      /* souris « capturée » : dans les jeux d'action, la souris reste dans le jeu (pointer lock).
         Hors plein écran, Échap la libère (règle du navigateur) et un clic la reprend ; en plein écran il faut maintenir Échap. */
      /* v23 : plus de capture sauf Voltige — la flèche reste visible et le jeu suit la souris même hors du cadre */
      var LOCK={volt:1,arena:1,m3neige:1,arch:1,golf:1,escalade:1,hoops:1}[L.id],DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,vp=[C.W/2,C.H/2];
      function locked(){return document.pointerLockElement===cv}
      function grab(){if(!LOCK||!DESK||locked()||!cv.requestPointerLock)return;try{var r=cv.requestPointerLock();if(r&&r.catch)r.catch(function(){})}catch(e){}}
      function unlock(){if(locked())try{document.exitPointerLock()}catch(e){}}
      var hint=document.createElement('div');hint.className='ag-lockhint';hint.textContent='Clique pour reprendre la souris';hint.hidden=true;cv.parentNode.appendChild(hint);
      document.addEventListener('pointerlockchange',function(){hint.hidden=!(LOCK&&DESK&&C.running&&!locked()&&PP.cur()===L.id)});
      C.unlock=unlock;
      function pt(e){var r=cv.getBoundingClientRect();if(locked())return [vp[0],vp[1]];var p=[(e.clientX-r.left)/r.width*C.W,(e.clientY-r.top)/r.height*C.H];vp=[Math.max(0,Math.min(C.W,p[0])),Math.max(0,Math.min(C.H,p[1]))];return p}
      cv.addEventListener('pointermove',function(e){if(!locked())return;var r=cv.getBoundingClientRect();vp[0]=Math.max(0,Math.min(C.W,vp[0]+e.movementX/r.width*C.W));vp[1]=Math.max(0,Math.min(C.H,vp[1]+e.movementY/r.height*C.H))},true);
      /* pas de flèche de souris dans les jeux : un viseur dessiné quand le jeu en a besoin */
      var CUR={c4:'dot',memory:'dot',mines:'dot',navale:'dot',quiz:'dot',draw:'brush',pool:'aim'}[L.id]||'none';if(LOCK)cv.classList.add('nocur');else{if(CUR==='aim')cv.style.cursor='crosshair';if(CUR==='dot'||CUR==='aim')CUR='none'}
      var cur=document.createElement('div');cur.className='ag-cur '+CUR;cur.hidden=true;cv.parentNode.appendChild(cur);
      function curShow(e){if(CUR==='none'||!C.running){cur.hidden=true;return}cur.hidden=false;if(CUR==='center'){cur.style.left='50%';cur.style.top='50%';return}if(locked()){cur.style.left=(vp[0]/C.W*100)+'%';cur.style.top=(vp[1]/C.H*100)+'%';return}var r=cv.getBoundingClientRect();cur.style.left=((e.clientX-r.left)/r.width*100)+'%';cur.style.top=((e.clientY-r.top)/r.height*100)+'%'}
      cv.addEventListener('pointermove',curShow);cv.addEventListener('pointerenter',curShow);cv.addEventListener('pointerleave',function(){if(CUR!=='center')cur.hidden=true});
      /* v64 : vérifié à chaque image du jeu ouvert, au lieu d'un minuteur par jeu qui tournait même quand on n'y jouait pas */
      function curTick(){if(!C.running){if(!cur.hidden)cur.hidden=true}else if(CUR==='center'&&cur.hidden){cur.hidden=false;cur.style.left='50%';cur.style.top='50%'}}
      cv.addEventListener('pointerdown',function(e){if(C.running&&!locked())grab();if(d.mouse){var p=pt(e);d.mouse(C,'down',p[0],p[1],e)}});
      /* le mouvement est suivi sur toute la fenêtre : sortir du cadre ne bloque plus le jeu */
      /* au téléphone, le pouce sur le joystick ne doit ni viser, ni tirer, ni tourner la caméra */
      function surManette(e){return !!(e.target&&e.target.closest&&e.target.closest('.pad'))}
      window.addEventListener('pointermove',function(e){if(d.mouse&&PP.cur()===L.id&&(e.target===cv||C.running)&&!surManette(e)){var p=pt(e);d.mouse(C,'move',p[0],p[1],e)}});
      window.addEventListener('pointerup',function(e){if(d.mouse&&PP.cur()===L.id&&!surManette(e)){var p=pt(e);d.mouse(C,'up',p[0],p[1],e)}});
      document.addEventListener('keydown',function(e){if(PP.cur()!==L.id||/INPUT|TEXTAREA/.test(e.target.tagName))return;/* v70 : Entrée ou Espace appuie sur le bouton de l'écran de départ / fin, sans souris */if(!C.running&&!ov.hidden&&/^(Enter|NumpadEnter|Space)$/.test(e.code)&&!e.repeat&&performance.now()-(C.ovT||0)>600&&!(e.target.closest&&e.target.closest('button,a,select'))){var sb=$(L.id+'-start');if(sb&&!sb.hidden&&!sb.disabled){e.preventDefault();sb.click();return}}C.keys[e.code]=true;if(C.running&&/^(Arrow|Space)/.test(e.code))e.preventDefault();if(C.duo){C.duo.key(e);return}if(d.key&&!e.repeat)d.key(C,e.code,true,e)});
      document.addEventListener('keyup',function(e){if(PP.cur()!==L.id)return;C.keys[e.code]=false;if(C.duo){C.duo.key(e);return}if(d.key)d.key(C,e.code,false,e)});
      /* v64 : Alt+Tab ou onglet caché : on relâche toutes les touches tenues (sinon le perso court tout seul au retour) */
      function release(){var k=C.keys;C.keys={};Object.keys(k).forEach(function(code){if(k[code]&&d.key)try{d.key(C,code,false,{code:code,key:'',repeat:false,preventDefault:function(){},stopPropagation:function(){}})}catch(e){}})}
      window.addEventListener('blur',release);document.addEventListener('visibilitychange',function(){if(document.hidden)release()});
      if(RACE[L.id])raceNet(C);
      PP.games[L.id]={open:function(){var on=net.inRoom()&&L.modes.some(function(m){return m[0]==='online'});if(on){C.mode=L.id==='memory'&&net.players.length===2?'v1':'online';/* à deux : le vrai duel sur le même plateau */view.querySelectorAll('.ag-modes .mode').forEach(function(x){x.classList.toggle('on',x.dataset.m===C.mode)})}d.setup(C);C.loop()},
        close:function(){cdTok++;var wb=cv.parentNode.querySelector('.ag-who');if(wb)wb.hidden=true;unlock();hint.hidden=true;C.running=false;cancelAnimationFrame(C.raf);C.subs.forEach(function(u){u()});C.subs=[];C.keys={};if(d.close)d.close(C)}};
    });
  };
  /* ---------- Duel en ligne pour les jeux à 2 sur le même clavier (Pong, Air Hockey, Tanks…) ----------
     L'hôte (J1) fait tourner la partie comme en mode « 2 joueurs » ; le 1er invité (J2) envoie ses touches
     et reçoit l'état du jeu 30 fois par seconde. Les autres membres du salon regardent. */
  var AB={U:['KeyW','KeyZ','ArrowUp'],D:['KeyS','ArrowDown'],L:['KeyA','KeyQ','ArrowLeft'],R:['KeyD','ArrowRight'],F:['Space','Enter']};
  function abs(k){var o={};for(var b in AB)o[b]=AB[b].some(function(c){return k[c]});return o}
  function duo(C){var d=C.d,D=d.duo,g=C.id,me={},rem={},sT=0,ev=[],hudH='',lastSent='',sn=null;
    function host(){return net.isHost}
    function p2(){return net.players[1]||null}
    function nm(t){var a=net.players[0],b=p2();t=String(t==null?'':t);return t.replace(/\bJ1\b/g,a?PP.esc(a.name):'J1').replace(/\bJ2\b/g,b?PP.esc(b.name):'J2')}
    function codeFor(side,b){var m=D[side][b];return m&&m[0]}
    function keysFor(hA,gA){var K={};['j1','j2'].forEach(function(side){var a=side==='j1'?hA:gA;for(var b in D[side])D[side][b].forEach(function(c){K[c]=!!a[b]})});return K}
    function withMode(fn){var m=C.mode;C.mode=p2()?'duel':(d.duoSolo||'solo');try{return fn()}finally{C.mode=m}}
    var over0=C.over,pop0=C.pop,shake0=C.shake,hud0=C.hud;C._o=[over0,pop0,shake0,hud0];
    C.over=function(t,msg,btn,cb){if(host()&&!cb){var gw=/^J([12])\b/.exec(t);if(gw&&p2()&&PP.soiree)PP.soiree.add([net.players[gw[1]-1].name]);net.broadcast({t:'ag-ov',g:g,ti:nm(t),m:nm(msg)})}return over0(nm(t),nm(msg),btn,cb)};
    C.pop=function(t,col,size){if(host())ev.push(['p',t,col||null,size||null]);return pop0(t,col,size)};
    C.shake=function(k){if(host())ev.push(['s',k||6]);return shake0(k)};
    C.hud=function(h){h=nm(h);hudH=h;return hud0(h)};
    function hostRun(fn){var sp=PP.sfx.play;PP.sfx.play=function(n){ev.push(['a',n]);return sp.apply(PP.sfx,arguments)};try{return withMode(fn)}finally{PP.sfx.play=sp}}
    function snap(){var S=d.duo.get(),o={};for(var k in S)if(!D.skip||D.skip.indexOf(k)<0)o[k]=S[k];return o}
    function start(){hostRun(function(){d.start(C)});C.go();net.broadcast({t:'ag-go',g:g});sT=1}
    function guestKeys(){var a=abs(C.keys),s=JSON.stringify(a);if(s!==lastSent){lastSent=s;net.send({t:'ag-k',g:g,k:a})}}
    C.duo={
      btn:function(){if(host())start();else{net.send({t:'ag-req',g:g});var m=PP.$(g+'-msg');if(m)m.innerHTML+='<br><i>Demande envoyée à l\'hôte…</i>'}},
      key:function(e){if(host()){if(e.type==='keydown'&&!e.repeat&&d.key){var mapped=false;for(var b in AB)if(AB[b].indexOf(e.code)>=0&&D.j1[b]){mapped=true;hostRun(function(){d.key(C,codeFor('j1',b),true,e)})}if(!mapped&&D.raw)hostRun(function(){d.key(C,e.code,true,e)})}}
        else{if(D.local&&e.type==='keydown'&&!e.repeat)D.local(C,e.code);if(net.slot(net.me.id)===1)guestKeys()}},
      step:function(dt){if(host()){var K0=C.keys;C.inp=[abs(K0),p2()?rem:null];C.keys=keysFor(C.inp[0],rem);try{hostRun(function(){d.step(C,dt)})}finally{C.keys=K0}
          sT+=dt;if(sT>=.033){sT=0;net.broadcast({t:'ag-s',g:g,s:snap(),e:ev,h:hudH});ev=[]}}
        else if(sn){d.duo.set(sn.s,C);if(sn.h)hud0(sn.h);sn.e.forEach(function(x){if(x[0]==='a')PP.sfx.play(x[1]);else if(x[0]==='p')pop0(x[1],x[2],x[3]);else if(x[0]==='s')shake0(x[1])});sn=null}}};
    C.listen(function(m,from){if(m.g!==g)return;
      if(host()){if(m.t==='ag-k'&&p2()&&from===p2().id){var o=rem;rem=m.k||{};if(rem.F&&!o.F&&C.running&&d.key){var c=codeFor('j2','F');if(c)hostRun(function(){d.key(C,c,true,{code:c,repeat:false,preventDefault:function(){}})})}}
        if(m.t==='ag-req'&&!C.running)start();return}
      if(m.t==='ag-go'){C.hide();C.go()}
      if(m.t==='ag-s'){if(sn)m.e=sn.e.concat(m.e||[]);sn=m;if(!C.running){C.running=true}}
      if(m.t==='ag-ov'){C.stop();over0(m.ti,m.m,'Revanche',function(){C.duo.btn()})}});
    /* l'invité ne fait pas tourner la partie : il affiche l'état reçu de l'hôte */
    var b=p2(),i=net.slot(net.me.id),who=host()?'Tu es J1 ('+(D.sides?D.sides[0]:'à gauche')+') : '+(b?'contre '+PP.esc(b.name):'en attente d\'un 2e joueur, l\'ordi joue en face'):i===1?'Tu es J2 ('+(D.sides?D.sides[1]:'à droite')+') contre '+PP.esc(net.players[0].name):'Tu regardes le match : seuls les 2 premiers du salon jouent.';
    C.keysText('Entre potes · <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches'+(D.j1.F?' · <kbd>Espace</kbd> ou <kbd>Entrée</kbd> tirer':''));
    over0(L0(C)+' · entre potes',who+'<br>'+(host()?'Lance quand ton adversaire est prêt.':'L\'hôte lance la partie.'),host()?'Lancer':i===1?'Je suis prêt':false)}
  function L0(C){return C.L.n}

  /* ---------- Course au score en ligne (Bowling, Mini-golf, Billard, Memory…) ----------
     Tout le salon joue la même épreuve en même temps, chacun sur son appareil ; à la fin, classement et victoire au meilleur.
     m = mode de jeu utilisé, low = le plus petit score gagne. Le score est lu dans l'écran de fin du jeu. */
  var RACE={bowl:{m:'solo',u:' pts'},
    pool:{m:'solo',low:1,u:' coups'},memory:{m:'solo',low:1,u:' coups'},mines:{m:'mid',low:1,u:' s'},
    bricks:{m:'solo',u:' pts'},stack:{m:'solo',u:' étages'},flap:{m:'solo',u:' cheminées'},snakeio:{m:'solo',u:' de taille'},maze:{m:'mid',low:1,u:' s'},wire:{m:'solo',u:' panneaux'},marz:{m:'solo',u:' kg'},
    debouche:{m:'mid',low:1,u:' coups',cb:1},
    term:{m:'chrono',u:' commandes'},cisco:{m:'missions',low:1,u:' s',cb:1},roue:{m:'solo',u:' jetons'}};
  PP.arcRace=RACE;
  function raceIntro(C){var h=net.isHost;
    C.keysText('Entre potes : tout le salon joue en même temps, chacun sur son appareil');
    C.over(C.L.n+' · entre potes','Tout le salon joue la même épreuve en même temps, chacun sur son appareil. '+(RACE[C.id].low?'Le plus petit score gagne.':'Le meilleur score gagne.')+'<br>'+(h?net.players.length+' joueur'+(net.players.length>1?'s':'')+' dans le salon.':'L\'hôte lance la partie (tu peux la demander).'),h?'Lancer pour tout le salon':'Demander le départ',function(){raceAsk(C)})}
  function raceAsk(C){if(net.isHost)raceLaunch(C);else{net.send({t:'ar-ask',g:C.id});var m=PP.$(C.id+'-msg');if(m)m.innerHTML+='<br><i>Demande envoyée à l\'hôte…</i>'}}
  function raceLaunch(C){var ids=net.players.map(function(p){return p.id}),b={};net.players.forEach(function(p){b[p.id]={n:p.name,s:null,o:0}});C._rh={rd:Date.now(),b:b,ids:ids};net.all({t:'ar-go',g:C.id,rd:C._rh.rd,b:b,seed:Math.floor(Math.random()*1e6)})}
  function raceStart(C,rd,b,seed){var R0=RACE[C.id],view=$('v-'+C.id);C._race={rd:rd,b:b,done:false,me:null};
    if(view)view.querySelectorAll('.ag-modes .mode').forEach(function(x){x.classList.toggle('on',x.dataset.m==='online')});
    C.running=false;C.mode=R0.m;C._rgo=1;try{C.d.setup(C)}finally{C._rgo=0}
    if(!C._ro){var o=C.over;C._ro=o;C.over=function(t,msg,btn,cb){var R=C._race;if(R&&!R.done&&(!cb||RACE[C.id].cb)&&btn&&/Rejouer|Revanche|Recommencer|Nouveau labyrinthe|Niveau /.test(btn))return raceFinish(C,t,msg);return o.apply(C,arguments)}}
    var go=function(){if(C.d.race&&C.d.race.prep)C.d.race.prep(C,seed|0);else C.d.start(C)};if(PP.MJ&&PP.MJ.seeded)PP.MJ.seeded(1+(seed|0),go);else go();C.go()}
  function raceScore(msg){var m=/<b>\s*(-?\d+(?:[.,]\d+)?)/.exec(String(msg||''));return m?parseFloat(m[1].replace(',','.')):null}
  function raceFinish(C,t,msg){var R=C._race;R.done=true;R.me={t:t,msg:msg,s:raceScore(msg)};net.send({t:'ar-sc',g:C.id,rd:R.rd,s:R.me.s});raceShow(C)}
  function raceRank(C){var R=C._race,R0=RACE[C.id],here={};net.players.forEach(function(p){here[p.id]=1});
    return Object.keys(R.b).map(function(id){var q=R.b[id];return {id:id,n:q.n,s:q.s,o:q.o||!here[id]}}).sort(function(a,b){if(a.s==null&&b.s==null)return 0;if(a.s==null)return 1;if(b.s==null)return -1;return R0.low?a.s-b.s:b.s-a.s})}
  function raceShow(C){var R=C._race;if(!R||!R.done)return;var R0=RACE[C.id],r=raceRank(C),all=r.every(function(x){return x.o}),me=net.me.id;
    var list=r.map(function(x,i){var b=x.id===me;return (i+1)+'. '+(b?'<b>':'')+PP.esc(x.n)+(b?'</b>':'')+' : '+(x.s==null?(x.o?'raté':'<i>joue encore…</i>'):'<b>'+x.s+'</b>'+R0.u)}).join('<br>');
    var tie=r[0]&&r[1]&&r[0].s!=null&&r[0].s===r[1].s,win=all&&!tie&&r[0]&&r[0].id===me&&r[0].s!=null&&r.length>1;if(win&&!R.won){R.won=1;C.win();PP.sfx.play('win')}
    if(all&&net.isHost&&!R.pts&&r.length>1){R.pts=1;if(PP.soiree){var ok=r.filter(function(x){return x.s!=null});PP.soiree.add(ok.map(function(x){return x.n}),ok.map(function(x){return x.s}))}}
    var title=all?(tie?'Égalité !':r[0]&&r[0].s!=null?(r[0].id===me?'Tu gagnes !':PP.esc(r[0].n)+' gagne !'):'Fin'):R.me.t;
    C._ro.call(C,title,all&&r.length>1?PP.podium(r.map(function(x){return {id:x.id,n:x.n,k:x.s,t:x.s==null?'raté':x.s+R0.u}})):(R.me.msg||'')+'<br><br><b>Classement du salon</b>'+(all?'':' <i>(on attend les autres)</i>')+'<br>'+list,net.isHost?'Rejouer pour tout le salon':'Demander une revanche',function(){raceAsk(C)});
    if(!all&&PP.regarde)PP.regarde(C.id,function(){return C._race===R&&R.done?raceRank(C).filter(function(x){return !x.o}).map(function(x){return x.id}):[]})}
  function raceNet(C){net.on(function(m,from){if(!m||m.g!==C.id)return;var H=C._rh;
    if(net.isHost&&H){if(m.t==='ar-sc'&&m.rd===H.rd&&H.b[from]){H.b[from].s=m.s;H.b[from].o=1;net.all({t:'ar-b',g:C.id,rd:H.rd,b:H.b})}}
    if(net.isHost&&m.t==='ar-ask'&&(!C._race||C._race.done))raceLaunch(C);
    if(m.t==='ar-go'){if(PP.cur()!==C.id){PP.go(C.id);setTimeout(function(){raceStart(C,m.rd,m.b,m.seed)},300)}else raceStart(C,m.rd,m.b,m.seed)}
    if(m.t==='ar-b'&&C._race&&m.rd===C._race.rd){C._race.b=m.b;if(C._race.done&&PP.cur()===C.id)raceShow(C)}});
    /* un joueur qui quitte le salon ne bloque pas le classement */
    net.on(function(m){if(m&&m.t==='players'&&C._race&&C._race.done&&PP.cur()===C.id)raceShow(C)})}

  /* petits outils de dessin partagés */
  PP.ag={
    rr:function(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()},
    txt:function(g,s,x,y,size,col,align,font){g.font=(font||'400 '+size+'px Anton, Impact, sans-serif');g.fillStyle=col||'#f1ece2';g.textAlign=align||'center';g.textBaseline='middle';g.fillText(s,x,y)},
    mono:function(g,s,x,y,size,col,align){g.font='700 '+size+'px "IBM Plex Mono", monospace';g.fillStyle=col||'#f1ece2';g.textAlign=align||'center';g.textBaseline='middle';g.fillText(s,x,y)},
    three:function(C,bg){if(C.R)return;C.R=new THREE.WebGLRenderer({canvas:C.cv,antialias:true});C.R.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));C.R.setSize(960,540,false);C.R.shadowMap.enabled=true;C.R.toneMapping=THREE.ACESFilmicToneMapping;C.scene=new THREE.Scene();C.scene.background=new THREE.Color(bg||0x1a1816);C.cam=new THREE.PerspectiveCamera(50,960/540,.1,500)}
  };
})();
