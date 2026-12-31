/* Pixel Pause — noyau : navigation, stockage, icônes, utilitaires */
var PP_pause=null,PP_fs=null;
window.PP=(function(){
  'use strict';
  var $=function(id){return document.getElementById(id)};
  function esc(t){var d=document.createElement('div');d.textContent=t==null?'':String(t);return d.innerHTML}
  /* Profils : chaque compte a ses propres records, stats, skins et sauvegardes (préfixe des clés) */
  var PROF=(function(){try{return localStorage.getItem('pp-profile')||''}catch(e){return ''}})();
  function key(k){return PROF?'pp-p-'+PROF+'-'+k:'pp-'+k}
  function store(k,v){try{if(v===undefined)return +localStorage.getItem(key(k))||0;localStorage.setItem(key(k),v)}catch(e){return 0}}
  function text(k,v){try{if(v===undefined)return localStorage.getItem(key(k))||'';localStorage.setItem(key(k),v)}catch(e){return ''}}
  function stat(g,f,n){store('st-'+g+'-'+f,store('st-'+g+'-'+f)+(n==null?1:n))}
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  function pad6(n){return ('000000'+Math.max(0,Math.floor(n))).slice(-6)}
  function fmtTime(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}

  /* ---------- Navigation entre les vues ---------- */
  var games={},current='menu';
  /* Historique : chaque écran a sa propre entrée, donc le bouton Retour du navigateur (ou du téléphone) revient à l'écran d'avant au lieu de quitter le site */
  var depth=0,skipPop=0;
  function url(v){return v==='menu'?location.pathname:location.pathname+'#'+v}
  function go(v,quiet){
    var from=current;show(v);
    if(quiet||v===from)return;
    try{
      if(v==='menu'){if(depth>0){skipPop++;history.go(-depth);depth=0}else history.replaceState({pp:0,v:'menu'},'',url('menu'))}
      else if(!skipPop){depth++;history.pushState({pp:depth,v:v},'',url(v))}
    }catch(e){}
  }
  window.addEventListener('popstate',function(e){
    var st=e.state;
    if(skipPop>0){skipPop--;
      /* on est revenu sur l'accueil après un « Retour au menu » ; si un autre écran a été ouvert entre-temps, on le remet dans l'historique */
      if(current!=='menu'){depth=1;try{history.pushState({pp:1,v:current},'',url(current))}catch(x){}}
      return}
    var v=st&&st.v?st.v:(location.hash.slice(1)||'menu');
    if(!document.getElementById('v-'+v))v='menu';
    depth=st&&st.pp!=null?st.pp:(v==='menu'?0:Math.max(1,depth-1));
    if(v!==current)passe(v,null,show);
  });
  /* l'accueil se rouvre là où on l'avait laissé, au lieu de remonter tout en haut */
  var menuY=0;try{history.scrollRestoration='manual'}catch(e){}
  function show(v){
    if(current==='menu'&&v!=='menu')menuY=window.scrollY;
    if(typeof PP_pause==='function')PP_pause(false);
    if(PP_fs)PP_fs.exit();
    if(games[current]&&games[current].close)games[current].close();
    document.querySelectorAll('.view').forEach(function(s){s.classList.toggle('on',s.id==='v-'+v)});
    current=v;window.scrollTo(0,v==='menu'?menuY:0);
    if(games[v]&&games[v].open)games[v].open();
    try{document.dispatchEvent(new CustomEvent('pp-go',{detail:v}))}catch(e){}
  }
  document.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(!b)return;if(b.tagName==='A'){if(e.ctrlKey||e.metaKey)return;e.preventDefault()}passe(b.dataset.go,b,go)});
  /* changement d'écran avec une transition (anim.js) ; sans elle, il se fait directement */
  function passe(v,src,f){if(window.PP_passe)PP_passe(v,src,f);else f(v)}
  document.addEventListener('click',function(e){var b=e.target.closest('button[id$="-start"],#sv-cont');if(!b)return;var v=b.closest('.view');if(v&&v.id!=='v-account')stat(v.id.slice(2),'parties')},true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('logo'))return go('menu');
    if(e.key==='Enter'&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)){var v=document.querySelector('.view.on .overlay:not([hidden]) button[id$="-start"]:not([hidden])')||document.querySelector('.view.on .overlay:not([hidden]) button:not(.ghost):not([hidden])');if(v){v.click();e.preventDefault();e.stopImmediatePropagation()}}
  });

  /* ---------- Icônes pixel art 12x12 ---------- */
  var C={g:'#3cff6e',G:'#1aa84a',r:'#ff3b3b',y:'#ffd23f',b:'#3fa9ff',B:'#1c5fa8',w:'#f2efe6',k:'#111118',o:'#ff8a3d',s:'#8a5a2b',p:'#ff5fd2',d:'#555'};
  var ART={
    snake:['............','...kkkkkk...','..kkkkkkkk..','..kkwk..kk..','..kkkk......','...kkkkkk...','......kkkk..','........kkk.','.rr.....kkk.','.rr....kkkk.','..kkkkkkkk..','...kkkkkk...'],
    spy:['....kkkk....','...kkkkkk...','..kkkkkkkk..','.kkkkkkkkkk.','kkkkkkkkkkkk','....wwww....','...wkwwkw...','...wwwwww...','....wwww....','..kkkkkkkk..','.kkkkkkkkkk.','.kkk....kkk.'],
    run:['......yyy...','......yyy...','.......ww...','....wwwww.w.','...w.wwww.w.','..w..wwwww..','.....www....','....ww.ww...','...ww...ww..','..ww.....ww.','.kk.......kk','............'],
    geo:['....kkkk....','..kkwwwkkk..','.kkwwwkkkkk.','.kwwwwkkkww.','kkkwwwkkkwwk','kkkkkkkkwwwk','kkkkkwwkkkkk','kkkkwwwwkkkk','.kkkwwwkkkk.','.kkkkwkkkkk.','..kkkkkkkk..','....kkkk....'],
    hand:['....kk......','...kkkk.kk..','...kkkkkkkk.','...kkkkkkkk.','.kkkkkkkkkk.','kkkkkkkkkkk.','kkkkkkkkkkk.','.kkkkkkkkk..','..kkkkkkkk..','...kkkkkk...','...kkkkkk...','............'],
    gun:['............','............','kkkkkkkkkkk.','kkkkkkkkkkkk','kkkkkkkkkkk.','kkk..kkkk...','kkk..kkk....','.kk..kkk....','.kkkkkkk....','.kkkkkk.....','.kkkk.......','.kkkk.......'],
    kart:['............','....kkkkk...','...kkkkkkk..','..kkkwwkkkk.','.kkkkkkkkkkk','kkkkkkkkkkkk','kkkkkkkkkkkk','.kk..kkk..kk','kkkk.....kkk','kkkk.....kkk','.kk.......kk','............']
  };
  function icon(name,fg){
    var rows=ART[name];if(!rows)return '';
    var h='<svg viewBox="0 0 12 12" aria-hidden="true">';
    rows.forEach(function(r,y){for(var x=0;x<12;x++){var ch=r[x];if(ch==='.')continue;var c=(ch==='k'&&fg)?fg:C[ch];h+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+c+'"/>'}});
    return h+'</svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(function(el){el.innerHTML=icon(el.dataset.icon)});
  /* ---------- Icônes SVG (traits simples) ---------- */
  var SVG={
    gun:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22h44l6 4v8H34l-2 6h-8l2-6h-6l-4 14H8l4-14H6z"/><path d="M40 34v6"/><circle cx="52" cy="16" r="3" fill="#fff" stroke="none" opacity=".7"/></svg>',
    sumo:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="50" rx="26" ry="7"/><circle cx="22" cy="24" r="8"/><circle cx="44" cy="22" r="8"/><path d="M14 44c0-8 4-12 8-12s8 4 8 12M36 42c0-8 4-12 8-12s8 4 8 12"/><path d="M30 30l4-4" stroke="#fff"/></svg>',
    ball:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"><circle cx="32" cy="32" r="24"/><path d="M32 16l10 7-4 12H26l-4-12z" fill="#fff" opacity=".9"/><path d="M42 23l10-2M22 23l-10-2M38 35l6 10M26 35l-6 10M32 16V8"/></svg>',
    kart:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 40h44l-4-12H30l-6-8H14z"/><circle cx="18" cy="46" r="6" fill="#0b0d12"/><circle cx="46" cy="46" r="6" fill="#0b0d12"/><path d="M36 20h10"/></svg>',
    snake:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M14 46c0-10 12-10 18-10s16 0 16-10-12-10-18-10S14 20 14 16"/><circle cx="46" cy="46" r="5" fill="#fff" stroke="none"/><circle cx="48" cy="45" r="1.4" fill="#0b0d12" stroke="none"/></svg>',
    spy:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 26h44M20 26l4-12h16l4 12"/><circle cx="24" cy="38" r="7"/><circle cx="40" cy="38" r="7"/><path d="M31 38h2M14 52c6-4 30-4 36 0"/></svg>',
    hand:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 30V14a4 4 0 018 0v14M30 28V10a4 4 0 018 0v18M38 28V14a4 4 0 018 0v20"/><path d="M22 30l-6-6a4 4 0 00-6 5l10 14c4 6 8 9 16 9h2c8 0 12-6 12-14V34"/></svg>',
    globe:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><circle cx="32" cy="32" r="22"/><path d="M10 32h44M32 10c-8 8-8 36 0 44M32 10c8 8 8 36 0 44M14 20h36M14 44h36"/></svg>',
    run:'<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="40" cy="12" r="5"/><path d="M26 28l10-6 8 8 8-2M36 22l-6 14 8 6-4 14M30 36l-8 4-6 10"/></svg>'
  };
  (function(){var ch=$('chips');if(!ch)return;ch.addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(!b)return;ch.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('on',x===b)});var f=b.dataset.f;$('tiles').classList.toggle('filtered',f!=='all');document.querySelectorAll('#tiles [data-cat]').forEach(function(t){var ok=f==='all'||t.dataset.cat.split(' ').indexOf(f)>-1;t.classList.toggle('hide',!ok)})})})();
  (function(){var ci=$('cursor-img');if(!ci)return;var im=ci.querySelector('img'),tx=0,ty=0,x=0,y=0,raf=0;
    function loop(){x+=(tx-x)*.18;y+=(ty-y)*.18;ci.style.left=x+'px';ci.style.top=y+'px';raf=requestAnimationFrame(loop)}
    document.querySelectorAll('.row-game').forEach(function(r){
      r.addEventListener('mouseenter',function(e){im.src=r.querySelector('.rg-img').src;tx=x=e.clientX+190;ty=y=e.clientY;ci.classList.add('on');cancelAnimationFrame(raf);loop()});
      r.addEventListener('mousemove',function(e){tx=e.clientX+190;ty=e.clientY});
      r.addEventListener('mouseleave',function(){ci.classList.remove('on');cancelAnimationFrame(raf)});
    });
    document.addEventListener('click',function(){ci.classList.remove('on')});
  })();
  document.querySelectorAll('[data-svg]').forEach(function(el){el.innerHTML=SVG[el.dataset.svg]||''});


  /* ---------- Hi-score de l'accueil ---------- */
  function refreshHi(){
    var hi=Math.max(store('sn-best'),store('rn-best'),store('geo-best'),store('fps-best'));
    var e=$('hi');if(e)e.textContent=pad6(hi);
  }
  refreshHi();

  /* ---------- Pseudo ---------- */
  function myName(){return text('name')||PROF||''}
  function setName(n){text('name',(n||'').trim().slice(0,14))}

  /* ---------- Clavier / pad : touches tenues ---------- */
  function held(padId,map,onDown,onUp){
    var keys={};
    document.addEventListener('keydown',function(e){var k=map[e.key.length===1?e.key.toLowerCase():e.key];if(k&&!keys[k]){keys[k]=true;if(onDown)onDown(k,e)}});
    document.addEventListener('keyup',function(e){var k=map[e.key.length===1?e.key.toLowerCase():e.key];if(k){keys[k]=false;if(onUp)onUp(k,e)}});
    window.addEventListener('blur',function(){Object.keys(keys).forEach(function(k){if(keys[k]){keys[k]=false;if(onUp)onUp(k,{})}})});
    var pad=$(padId);
    if(pad)pad.querySelectorAll('[data-k]').forEach(function(b){
      var k=b.dataset.k;
      var dn=function(e){e.preventDefault();if(!keys[k]){keys[k]=true;if(onDown)onDown(k,e)}};
      var up=function(e){e.preventDefault();keys[k]=false;if(onUp)onUp(k,e)};
      b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);
    });
    return keys;
  }



  /* ---------- Réglages (gardés dans ce navigateur) ---------- */
  var SET_DEF={vol:80,sens:100,fov:75,q:'auto',invY:false,fpsMeter:false,zHp:true,anim:true},SET=Object.assign({},SET_DEF);
  try{Object.assign(SET,JSON.parse(localStorage.getItem('pp-settings'))||{})}catch(e){}
  function setSetting(k,v){SET[k]=v;try{localStorage.setItem('pp-settings',JSON.stringify(SET))}catch(e){}document.dispatchEvent(new CustomEvent('pp-settings',{detail:SET}))}
  window.PP_settings=SET;
  /* ---------- Barre sous chaque jeu : plein écran et pause (solo) ---------- */
  function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement}
  var paused=false,rafQ=[],RAF=window.requestAnimationFrame.bind(window);
  /* Pause d'un salon : le temps du jeu s'arrête chez tout le monde. performance.now(), les images et les minuteurs des jeux
     (PP.apres, PP.chaque, PP.temps) reprennent exactement où ils en étaient. Le réseau garde ses vrais minuteurs. */
  var gel=0,decal=0,horloge=performance.now.bind(performance),gelees=[],suivis=new Map(),efface=window.clearTimeout.bind(window),nPause=0;
  performance.now=function(){return (gel||horloge())-decal};
  function image(cb){return RAF(decal?function(t){cb(t-decal)}:cb)}
  function apres(f,d){var a=[].slice.call(arguments,2),r={fin:performance.now()+(+d||0),p:nPause};
    function go(){if(r.mort)return;if(gel){gelees.push(go);return}
      var reste=r.fin-performance.now();if(r.p!==nPause){r.p=nPause;if(reste>4){r.n=setTimeout(go,reste);return}}
      suivis.delete(r.id);f.apply(null,a)}
    r.id=r.n=setTimeout(go,d);suivis.set(r.id,r);return r.id}
  function chaque(f,d){return setInterval(function(){if(!gel)f()},d)}
  window.clearTimeout=function(id){var r=suivis.get(id);if(r){r.mort=1;suivis.delete(id);efface(r.n)}efface(id)};
  function geler(on){if(on===!!gel)return;if(on){gel=horloge();return}decal+=horloge()-gel;gel=0;nPause++;var l=gelees;gelees=[];l.forEach(function(f){try{f()}catch(e){console.error(e)}})}
  /* Pause globale : tant que c'est en pause, les boucles des jeux attendent (requestAnimationFrame gelé) */
  window.requestAnimationFrame=function(cb){if(paused){rafQ.push(cb);return -1}return image(cb)};
  function enSalon(){return !!(PP.net&&PP.net.inRoom())}
  /* En salon, seul le chef met en pause, et c'est pour tout le monde. deChef : ordre reçu du chef (potes.js) */
  function setPause(on,deChef){
    on=!!on;if(on===paused)return;
    var salon=enSalon(),chef=salon&&PP.net.isHost;
    if(on&&salon&&!chef&&!deChef){toast('Seul le chef du salon peut mettre en pause','warn');return}
    paused=on;if(on?salon:gel)geler(on);
    document.querySelectorAll('.pause-ov').forEach(function(o){o.hidden=!paused||!o.closest('.view.on');
      o.classList.toggle('pz-salon',salon);o.classList.toggle('pz-pote',salon&&!chef);
      o.querySelector('.pz-hint').textContent=!salon?'Clique sur Reprendre pour rejouer':chef?'Le jeu est en pause pour tout le monde':'Le chef du salon a mis le jeu en pause. Il reprend dès qu\'il le relance.'});
    document.querySelectorAll('[data-pause]').forEach(function(b){b.textContent=paused?'Reprendre':'Pause';b.classList.toggle('on',paused)});
    if(paused){if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock()}
    else{var q=rafQ;rafQ=[];q.forEach(function(cb){image(cb)})}
    if(chef)PP.net.broadcast({t:'pz',g:current,on:paused?1:0});
  }
  function bascule(){if(paused)reprend();else setPause(true)}
  /* reprendre demandé par le joueur (bouton, Échap, manette) : dans un salon, c'est le chef qui relance */
  function reprend(){if(paused&&gel&&enSalon()&&!PP.net.isHost)return false;setPause(false);return true}
  /* pendant la pause d'un salon, les touches ne vont plus au jeu (le chat et les boutons marchent toujours) */
  window.addEventListener('keydown',function(e){if(!gel||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')||/^(Escape|Pause|Tab)$/.test(e.key)||e.target.closest&&e.target.closest('button,a'))return;e.stopImmediatePropagation();if(e.key===' '||/^Arrow/.test(e.key))e.preventDefault()},true);
  function pauseHtml(){
    function rng(k,l,min,max,step,unit){return '<label class="pz-row"><span>'+l+'</span><input type="range" data-set="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'"><em data-val="'+k+'"></em></label>'}
    return '<div class="pz"><div class="pz-l"><b>PAUSE</b><div class="pz-btns"><button type="button" class="primary" data-resume>Reprendre</button><button type="button" class="ink pz-restart" data-restart>Recommencer</button><button type="button" class="pz-quit" data-quit>Quitter le jeu</button></div><p class="pz-hint">Clique sur Reprendre pour rejouer</p></div>'+
      '<div class="pz-set"><h4>Réglages</h4>'+rng('vol','Volume',0,100,5)+rng('sens','Sensibilité souris',30,250,5)+rng('fov','Champ de vision (3D)',60,100,1)+
      '<label class="pz-row"><span>Qualité (3D)</span><select data-set="q"><option value="auto">Auto</option><option value="haute">Haute</option><option value="basse">Basse (plus fluide)</option></select><em></em></label>'+
      '<label class="pz-row chk"><span>Inverser la souris (haut/bas)</span><input type="checkbox" data-set="invY"><em></em></label>'+
      '<label class="pz-row chk"><span>Afficher les images par seconde</span><input type="checkbox" data-set="fpsMeter"><em></em></label>'+
      '<label class="pz-row chk"><span>Zone Morte : vie des ennemis</span><input type="checkbox" data-set="zHp"><em></em></label></div></div>';
  }
  /* Recommencer : on ferme le jeu, on le rouvre à neuf et on relance la partie (tout est remis à zéro) */
  function restartGame(){var v=current;setPause(false);show('menu');show(v);
    /* v64 : un jeu peut relancer exactement la même partie (ex. Zone Morte : même carte, même difficulté) */
    try{if(games[v]&&games[v].restart&&games[v].restart())return}catch(e){console.error(e)}
    setTimeout(function(){var bs=[].slice.call(document.querySelectorAll('#v-'+v+' .overlay:not([hidden]) button.primary, #v-'+v+' .overlay:not([hidden]) button.ink'));var b=bs.filter(function(x){return !x.hidden&&x.offsetParent&&!/online|skins/.test(x.id)})[0];if(b)b.click()},90)}
  function fmtSet(k,v){return k==='vol'||k==='sens'?v+' %':k==='fov'?v+'°':''}
  function syncSettings(root){(root||document).querySelectorAll('[data-set]').forEach(function(i){var k=i.dataset.set;if(i.type==='checkbox')i.checked=!!SET[k];else i.value=SET[k]});(root||document).querySelectorAll('[data-val]').forEach(function(e){e.textContent=fmtSet(e.dataset.val,SET[e.dataset.val])})}
  function bindSettings(root){syncSettings(root);root.querySelectorAll('[data-set]').forEach(function(i){var k=i.dataset.set;i.addEventListener('input',function(){var v=i.type==='checkbox'?i.checked:i.type==='range'?+i.value:i.value;setSetting(k,v);syncSettings()});i.addEventListener('change',function(){var v=i.type==='checkbox'?i.checked:i.type==='range'?+i.value:i.value;setSetting(k,v);syncSettings()})})}
  /* compteur d'images par seconde (option) */
  var fpsN=0,fpsT=performance.now(),fpsBox=null;
  (function tick(){fpsN++;var n=performance.now();if(n-fpsT>500){var f=Math.round(fpsN*1000/(n-fpsT));fpsN=0;fpsT=n;if(SET.fpsMeter){if(!fpsBox){fpsBox=document.createElement('div');fpsBox.className='fps-meter'}var st=document.querySelector('.view.on .stage.wide');if(st){if(fpsBox.parentNode!==st)st.appendChild(fpsBox);fpsBox.textContent=f+' img/s';fpsBox.hidden=false}else fpsBox.hidden=true}else if(fpsBox)fpsBox.hidden=true}RAF(tick)})();
  /* Échap : met en pause un jeu solo en cours (ou reprend) */
  var pauseGuards={},LOOK={fps:1,surv:1,party:1,maze:1};
  function canPause(){var st=document.querySelector('.view.on .stage.wide');if(!st)return false;if(PP.net&&PP.net.inRoom())return false;if(document.querySelector('.view.on .overlay:not([hidden])'))return false;var g=pauseGuards[current];return !(g&&g()===false)}
  document.addEventListener('keydown',function(e){if(e.key!=='Escape'||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;
    /* dans les jeux qui capturent la souris, on reprend avec un clic (le navigateur refuse de recapturer la souris avec Échap) */
    if(paused&&LOOK[current]){e.preventDefault();document.querySelectorAll('.view.on .pause-ov [data-resume]').forEach(function(b){b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge')});return}
    if(paused){e.preventDefault();if(reprend())document.dispatchEvent(new CustomEvent('pp-resume'));return}
    if(canPause()){e.preventDefault();e.stopImmediatePropagation();setPause(true)}},true);
  window.PP_pauseGuard=function(view,fn){pauseGuards[view]=fn};window.PP_canPause=canPause;
  /* Dernier Debout et Labyrinthe : si la souris est relâchée en pleine partie, on met en pause au lieu de laisser la souris filer */
  var lockedEl=null;
  document.addEventListener('pointerlockchange',function(){var el=document.pointerLockElement;if(el){lockedEl=el;return}var was=lockedEl;lockedEl=null;
    if(was&&(current==='party'||current==='maze')&&was.closest&&was.closest('.view.on')&&!paused&&canPause())setPause(true)});
  /* Reprendre (un clic) recapture tout de suite la souris dans ces jeux */
  document.addEventListener('pp-resume',function(){if(current!=='party'&&current!=='maze')return;var c=document.querySelector('.view.on canvas');if(c&&c.requestPointerLock&&matchMedia('(hover:hover)').matches)try{var r=c.requestPointerLock();if(r&&r.catch)r.catch(function(){})}catch(e){}});
  document.querySelectorAll('.stage.wide').forEach(function(st){
    var bar=document.createElement('div');bar.className='stage-bar';
    bar.innerHTML='<button type="button" class="ghost" data-pause>Pause</button><button type="button" class="ghost" data-fs>Plein écran</button>';
    st.parentNode.insertBefore(bar,st.nextSibling);
    var ov=document.createElement('div');ov.className='pause-ov';ov.hidden=true;ov.innerHTML=pauseHtml();st.appendChild(ov);
    ['mousedown','pointerdown','touchstart'].forEach(function(t){ov.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});ov.addEventListener('click',function(e){e.stopPropagation()});
    ov.querySelector('[data-resume]').addEventListener('click',function(e){e.stopPropagation();if(reprend())document.dispatchEvent(new CustomEvent('pp-resume'))});
    ov.querySelector('[data-quit]').addEventListener('click',function(e){e.stopPropagation();setPause(false);go('menu')});
    ov.querySelector('[data-restart]').addEventListener('click',function(e){e.stopPropagation();restartGame()});
    bindSettings(ov);
    bar.querySelector('[data-fs]').addEventListener('click',function(){toggleFs(st)});
    var tb=document.createElement('div');tb.className='fs-tools';tb.innerHTML='<button type="button" data-pause>Pause</button><button type="button" data-fsx>Quitter le plein écran</button>';st.appendChild(tb);
    tb.querySelector('[data-pause]').addEventListener('click',function(e){e.stopPropagation();bascule()});tb.querySelector('[data-fsx]').addEventListener('click',function(e){e.stopPropagation();exitFs()});
    bar.querySelector('[data-pause]').addEventListener('click',bascule);
  });
  /* v50 : la lettre P ne met plus en pause (demande d'Anis). Il reste le bouton Pause et la touche Pause du clavier. */
  document.addEventListener('keydown',function(e){if(e.key==='Pause'){if(document.querySelector('.view.on .stage.wide'))bascule()}});
  /* Plein écran fiable : la scène passe en position fixe par-dessus tout (marche aussi sur iPhone),
     et on demande en plus le vrai plein écran du navigateur quand il est disponible. */
  var fsStage=null,fsReal=false;
  function fsChanged(){document.querySelectorAll('.stage-bar [data-fs]').forEach(function(b){b.textContent=fsStage===b.parentNode.previousSibling?'Quitter le plein écran':'Plein écran'});window.dispatchEvent(new Event('resize'));document.dispatchEvent(new CustomEvent('pp-fs',{detail:fsStage}))}
  function enterFs(st){
    if(fsStage)exitFs(true);fsStage=st;st.classList.add('fs-on');document.body.classList.add('fs-mode');
    var el=document.documentElement,r=el.requestFullscreen||el.webkitRequestFullscreen;fsReal=false;
    if(r){try{var p=r.call(el);fsReal=true;if(p&&p.then)p.then(kbLock,function(){fsReal=false});else kbLock()}catch(x){fsReal=false}}
    setTimeout(fsChanged,60);fsChanged();
  }
  function exitFs(keepReal){
    if(!fsStage)return;fsStage.classList.remove('fs-on');document.body.classList.remove('fs-mode');fsStage=null;
    if(!keepReal&&fsEl()){var x=document.exitFullscreen||document.webkitExitFullscreen;if(x)try{var p=x.call(document);if(p&&p.catch)p.catch(function(){})}catch(e){}}
    fsChanged();
  }
  /* en plein écran, Échap sert à la pause (il faut le maintenir pour sortir du plein écran) quand le navigateur le permet (Chrome, Edge) */
  function kbLock(){try{if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(function(){})}catch(e){}}
  function kbUnlock(){try{if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock()}catch(e){}}
  function toggleFs(st){if(fsStage===st)exitFs();else enterFs(st)}
  /* si le navigateur sort quand même du plein écran (Safari, Firefox), on met le jeu en pause au lieu de le laisser tourner */
  function onRealFs(){if(!fsEl()){kbUnlock();if(fsStage&&fsReal){fsReal=false;exitFs(true);if(!paused&&canPause())setPause(true)}else fsChanged()}else fsChanged()}
  document.addEventListener('fullscreenchange',onRealFs);document.addEventListener('webkitfullscreenchange',onRealFs);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&fsStage&&!fsEl()&&!document.pointerLockElement&&!paused&&!canPause())exitFs()});
  PP_fs={toggle:toggleFs,exit:exitFs,isOn:function(st){return fsStage===st}};
  PP_pause=setPause;
  /* ---------- Toasts ---------- */
  var toastBox=document.createElement('div');toastBox.className='toasts';document.body.appendChild(toastBox);
  var lastToast={m:'',t:0};function toast(msg,kind){var now=Date.now();if(msg===lastToast.m&&now-lastToast.t<2500)return;lastToast={m:msg,t:now};while(toastBox.children.length>=4)toastBox.removeChild(toastBox.firstChild);var t=document.createElement('div');t.className='toast '+(kind||'');t.textContent=msg;toastBox.appendChild(t);setTimeout(function(){t.classList.add('out');setTimeout(function(){t.remove()},400)},2600)}

  /* ---------- Avatars : petite tête pixel colorée selon le pseudo ---------- */
  var AV_COLS=['#3cff6e','#3fa9ff','#ff5fd2','#ff8a3d','#ffd23f','#36d6c3','#ff3b3b','#b89bff'];
  function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
  function avatar(name){
    var h=hash(name||'?'),c=AV_COLS[h%AV_COLS.length],eyes=h%3,mouth=(h>>2)%3;
    var r=['.kkkkkk.','kccccccka','kccccccka','kcEccEcka','kccccccka','kcMMMMcka','.kkkkkk.'];
    var out='<svg class="avatar" viewBox="0 0 8 7" aria-hidden="true" style="--c:'+c+'">';
    r.forEach(function(row,y){for(var x=0;x<8;x++){var ch=row[x];if(ch==='.'||ch==='a')continue;var col=ch==='k'?'#0a0a0c':ch==='c'?c:ch==='E'?(eyes===2?c:'#0a0a0c'):(mouth===0?'#0a0a0c':mouth===1?c:'#f2efe6');if(ch==='E'&&eyes===1&&x===3)col='#f2efe6';out+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+col+'"/>'}});
    return out+'</svg>';
  }


  return {settings:SET,setSetting:setSetting,pause:function(on){if(on)setPause(true);else reprend()},pauseChef:function(on){setPause(on,true)},pauseSalon:function(){return !!gel},apres:apres,chaque:chaque,temps:function(){return Date.now()-decal-(gel?horloge()-gel:0)},isPaused:function(){return paused},pauseGuard:function(v,f){pauseGuards[v]=f},canPause:canPause,fs:function(){return PP_fs},key:key,stat:stat,profile:function(){return PROF},toast:toast,avatar:avatar,$:$,esc:esc,store:store,text:text,shuffle:shuffle,pick:pick,pad6:pad6,fmtTime:fmtTime,go:go,games:games,icon:icon,refreshHi:refreshHi,myName:myName,setName:setName,held:held,cur:function(){return current}};
})();
