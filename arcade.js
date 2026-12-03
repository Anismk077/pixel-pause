/* Pixel Pause — moteur commun des jeux « arcade » (2D canvas ou 3D three.js), modes, overlay, records, salon. */
(function(){
  'use strict';
  var $=PP.$,sfx=PP.sfx,net=PP.net,DEF={};
  PP.arcade=function(d){DEF[d.id]=d};
  PP.arcadeRun=function(){
    (window.ARCADE_LIST||[]).forEach(function(L){var d=DEF[L.id];if(!d)return;
      var view=$('v-'+L.id),cv=$(L.id+'-cv'),ov=$(L.id+'-ov'),C={id:L.id,L:L,d:d,cv:cv,mode:L.modes[0][0],keys:{},running:false,raf:0,last:0,W:960,H:540,net:net,subs:[]};
      C.g=d.three?null:cv.getContext('2d');
      /* v64 : chaque setup repart d'écouteurs réseau propres (sinon, après 2 clics sur un mode, chaque coup reçu était traité 2 fois) */
      if(d.setup&&!d.setup._pp){var setup0=d.setup;d.setup=function(c){(c||C).subs.forEach(function(u){try{u()}catch(e){}});(c||C).subs=[];return setup0.apply(this,arguments)};d.setup._pp=1}
      C.over=function(title,msg,btn,cb){unlock();$(L.id+'-title').textContent=title;$(L.id+'-msg').innerHTML=msg||'';var b=$(L.id+'-start');b.textContent=btn||'Jouer';b.hidden=btn===false;ov.hidden=false;C.onBtn=cb||null;C.ovT=performance.now()};
      C.hide=function(){ov.hidden=true};
      C.hud=function(h){$(L.id+'-hud').innerHTML=h};
      C.keysText=function(h){$(L.id+'-keys').innerHTML=h};
      C.best=function(k,v,low){var key='ag-'+L.id+'-'+k,b=PP.store(key);if(v==null)return b;if(PP.score)PP.score(key,v);if(!b||(low?v<b:v>b)){PP.store(key,v);return true}return false};
      C.win=function(){PP.stat(L.id,'win')};
      /* grosse annonce animée au centre (STRIKE !, +10, etc.) et tremblement d'écran */
      C.pop=function(t,col,size){var st=cv.parentNode,e=document.createElement('div');e.className='ag-pop';e.textContent=t;if(col)e.style.color=col;if(size)e.style.fontSize=size;st.appendChild(e);setTimeout(function(){e.remove()},1300)};
      C.shake=function(k){cv.classList.remove('ag-shake');void cv.offsetWidth;cv.style.setProperty('--sh',(k||6)+'px');cv.classList.add('ag-shake')};
      C.listen=function(fn){C.subs.push(net.on(function(m,from){if(PP.cur()===L.id)fn(m,from)}))};
      /* v36 : 3, 2, 1, GO avant les jeux d'action, et un badge « Tu es … » quand on joue en salon */
      var CDG={hockey:1,bricks:1,pong:1,plane:1,snakeio:1,marz:1,stack:1,tanks:1,wire:1,tours:1}[L.id],cdTok=0;
      C.stop=function(){C.running=false;cdTok++};
      function badge(){var st=cv.parentNode,b=st.querySelector('.ag-who');if(!net.inRoom()||C.mode!=='online'){if(b)b.hidden=true;return}
        if(!b){b=document.createElement('div');b.className='ag-who';st.appendChild(b)}var i=net.slot(net.me.id),pic='';try{pic=PP.perso.img(PP.perso.get(),24,'ag-who-pic')}catch(e){}
        b.innerHTML=pic+'<span>Tu es <b>'+PP.esc(net.me.name||'?')+'</b> · joueur '+(i+1)+'/'+net.players.length+'</span>';b.hidden=false}
      function begin(){C.running=true;grab();C.last=0;cancelAnimationFrame(C.raf);C.raf=requestAnimationFrame(loop)}
      C.go=function(){C.hide();var tk=++cdTok;badge();if(!CDG){begin();return}
        C.running=false;C.loop();['3','2','1'].forEach(function(n,i){setTimeout(function(){if(tk!==cdTok||PP.cur()!==L.id)return;C.pop(n,null,'110px');sfx.play('tick')},i*550)});
        setTimeout(function(){if(tk!==cdTok||PP.cur()!==L.id)return;C.pop('GO !','#e2361b','110px');sfx.play('go');begin()},1650)};
      function loop(t){var dt=C.last?Math.min(.05,(t-C.last)/1000):0;C.last=t;if(PP.cur()!==L.id)return;curTick();if(C.running&&d.step)d.step(C,dt);if(d.draw)d.draw(C,dt);C.raf=requestAnimationFrame(loop)}
      C.loop=function(){cancelAnimationFrame(C.raf);C.last=0;C.raf=requestAnimationFrame(loop)};
      $(L.id+'-start').addEventListener('click',function(){if(C.onBtn)C.onBtn();else{d.start(C);C.go()}});
      view.querySelectorAll('.ag-modes .mode').forEach(function(b){b.addEventListener('click',function(){
        var m=b.dataset.m;if(m==='online'&&!net.inRoom()){PP.toast('Crée ou rejoins d\'abord un salon','warn');PP.go('room');return}
        view.querySelectorAll('.ag-modes .mode').forEach(function(x){x.classList.toggle('on',x===b)});C.mode=m;C.running=false;d.setup(C);C.loop()})});
      /* souris « capturée » : dans les jeux d'action, la souris reste dans le jeu (pointer lock).
         Hors plein écran, Échap la libère (règle du navigateur) et un clic la reprend ; en plein écran il faut maintenir Échap. */
      /* v23 : plus de capture sauf Voltige — la flèche reste visible et le jeu suit la souris même hors du cadre */
      var LOCK={volt:1,arena:1}[L.id],DESK=matchMedia('(hover:hover) and (pointer:fine)').matches,vp=[C.W/2,C.H/2];
      function locked(){return document.pointerLockElement===cv}
      function grab(){if(!LOCK||!DESK||locked()||!cv.requestPointerLock)return;try{var r=cv.requestPointerLock();if(r&&r.catch)r.catch(function(){})}catch(e){}}
      function unlock(){if(locked())try{document.exitPointerLock()}catch(e){}}
      var hint=document.createElement('div');hint.className='ag-lockhint';hint.textContent='Clique pour reprendre la souris';hint.hidden=true;cv.parentNode.appendChild(hint);
      document.addEventListener('pointerlockchange',function(){hint.hidden=!(LOCK&&DESK&&C.running&&!locked()&&PP.cur()===L.id)});
      C.unlock=unlock;
      function pt(e){var r=cv.getBoundingClientRect();if(locked())return [vp[0],vp[1]];var p=[(e.clientX-r.left)/r.width*C.W,(e.clientY-r.top)/r.height*C.H];vp=[Math.max(0,Math.min(C.W,p[0])),Math.max(0,Math.min(C.H,p[1]))];return p}
      cv.addEventListener('pointermove',function(e){if(!locked())return;var r=cv.getBoundingClientRect();vp[0]=Math.max(0,Math.min(C.W,vp[0]+e.movementX/r.width*C.W));vp[1]=Math.max(0,Math.min(C.H,vp[1]+e.movementY/r.height*C.H))},true);
      /* pas de flèche de souris dans les jeux : un viseur dessiné quand le jeu en a besoin */
      var CUR={c4:'dot',memory:'dot',mines:'dot',navale:'dot',quiz:'dot',draw:'brush',pool:'aim',golf:'aim',hoops:'center'}[L.id]||'none';if(LOCK)cv.classList.add('nocur');else{if(CUR==='aim')cv.style.cursor='crosshair';if(CUR==='dot'||CUR==='aim')CUR='none'}
      var cur=document.createElement('div');cur.className='ag-cur '+CUR;cur.hidden=true;cv.parentNode.appendChild(cur);
      function curShow(e){if(CUR==='none'||!C.running){cur.hidden=true;return}cur.hidden=false;if(CUR==='center'){cur.style.left='50%';cur.style.top='50%';return}if(locked()){cur.style.left=(vp[0]/C.W*100)+'%';cur.style.top=(vp[1]/C.H*100)+'%';return}var r=cv.getBoundingClientRect();cur.style.left=((e.clientX-r.left)/r.width*100)+'%';cur.style.top=((e.clientY-r.top)/r.height*100)+'%'}
      cv.addEventListener('pointermove',curShow);cv.addEventListener('pointerenter',curShow);cv.addEventListener('pointerleave',function(){if(CUR!=='center')cur.hidden=true});
      /* v64 : vérifié à chaque image du jeu ouvert, au lieu d'un minuteur par jeu qui tournait même quand on n'y jouait pas */
      function curTick(){if(!C.running){if(!cur.hidden)cur.hidden=true}else if(CUR==='center'&&cur.hidden){cur.hidden=false;cur.style.left='50%';cur.style.top='50%'}}
      cv.addEventListener('pointerdown',function(e){if(C.running&&!locked())grab();if(d.mouse){var p=pt(e);d.mouse(C,'down',p[0],p[1],e)}});
      /* le mouvement est suivi sur toute la fenêtre : sortir du cadre ne bloque plus le jeu */
      window.addEventListener('pointermove',function(e){if(d.mouse&&PP.cur()===L.id&&(e.target===cv||C.running)){var p=pt(e);d.mouse(C,'move',p[0],p[1],e)}});
      window.addEventListener('pointerup',function(e){if(d.mouse&&PP.cur()===L.id){var p=pt(e);d.mouse(C,'up',p[0],p[1],e)}});
      document.addEventListener('keydown',function(e){if(PP.cur()!==L.id||/INPUT|TEXTAREA/.test(e.target.tagName))return;/* v70 : Entrée ou Espace appuie sur le bouton de l'écran de départ / fin, sans souris */if(!C.running&&!ov.hidden&&/^(Enter|NumpadEnter|Space)$/.test(e.code)&&!e.repeat&&performance.now()-(C.ovT||0)>600&&!(e.target.closest&&e.target.closest('button,a,select'))){var sb=$(L.id+'-start');if(sb&&!sb.hidden&&!sb.disabled){e.preventDefault();sb.click();return}}C.keys[e.code]=true;if(C.running&&/^(Arrow|Space)/.test(e.code))e.preventDefault();if(d.key&&!e.repeat)d.key(C,e.code,true,e)});
      document.addEventListener('keyup',function(e){if(PP.cur()!==L.id)return;C.keys[e.code]=false;if(d.key)d.key(C,e.code,false,e)});
      /* v64 : Alt+Tab ou onglet caché : on relâche toutes les touches tenues (sinon le perso court tout seul au retour) */
      function release(){var k=C.keys;C.keys={};Object.keys(k).forEach(function(code){if(k[code]&&d.key)try{d.key(C,code,false,{code:code,key:'',repeat:false,preventDefault:function(){},stopPropagation:function(){}})}catch(e){}})}
      window.addEventListener('blur',release);document.addEventListener('visibilitychange',function(){if(document.hidden)release()});
      PP.games[L.id]={open:function(){var on=net.inRoom()&&L.modes.some(function(m){return m[0]==='online'});if(on){C.mode='online';view.querySelectorAll('.ag-modes .mode').forEach(function(x){x.classList.toggle('on',x.dataset.m==='online')})}d.setup(C);C.loop()},
        close:function(){cdTok++;var wb=cv.parentNode.querySelector('.ag-who');if(wb)wb.hidden=true;unlock();hint.hidden=true;C.running=false;cancelAnimationFrame(C.raf);C.subs.forEach(function(u){u()});C.subs=[];C.keys={};if(d.close)d.close(C)}};
    });
  };
  /* petits outils de dessin partagés */
  PP.ag={
    rr:function(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()},
    txt:function(g,s,x,y,size,col,align,font){g.font=(font||'400 '+size+'px Anton, Impact, sans-serif');g.fillStyle=col||'#f1ece2';g.textAlign=align||'center';g.textBaseline='middle';g.fillText(s,x,y)},
    mono:function(g,s,x,y,size,col,align){g.font='700 '+size+'px "IBM Plex Mono", monospace';g.fillStyle=col||'#f1ece2';g.textAlign=align||'center';g.textBaseline='middle';g.fillText(s,x,y)},
    three:function(C,bg){if(C.R)return;C.R=new THREE.WebGLRenderer({canvas:C.cv,antialias:true});C.R.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));C.R.setSize(960,540,false);C.R.shadowMap.enabled=true;C.R.toneMapping=THREE.ACESFilmicToneMapping;C.scene=new THREE.Scene();C.scene.background=new THREE.Color(bg||0x1a1816);C.cam=new THREE.PerspectiveCamera(50,960/540,.1,500)}
  };
})();
