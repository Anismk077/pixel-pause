/* Pixel Pause : « Jouer avec mes potes ».
   Une barre sous le titre de chaque jeu. Hors salon : un clic crée le salon, relance le jeu en mode entre potes et montre
   le lien à envoyer. Dans un salon : on voit qui est là et on peut inviter.
   Le score de la soirée (3, 2 et 1 points aux trois premiers) est tenu par le chef du salon dans room.js. */
(function(){
  'use strict';
  var net=PP.net,esc=PP.esc,$=PP.$,box=null,bars={};
  function game(){var v=PP.cur();return bars[v]?v:null}
  function pic(p){return PP.perso?PP.perso.img(p.av,28,'perso-pic'):''}

  function paint(id){
    var b=bars[id];if(!b)return;
    if(!net.inRoom()){
      if(b.dataset.s==='off')return;b.dataset.s='off';
      b.innerHTML='<button type="button" class="pb-go" data-pb="go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20v-1a6 6 0 0 1 12 0v1M9 4.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zM19 8v6M16 11h6"/></svg>Jouer avec mes potes</button><span class="pb-t">Un lien à envoyer, et vous jouez ensemble.</span>';
      return;
    }
    var l=net.players||[],s=net.code+'|'+l.map(function(p){return p.id+p.name}).join();
    if(b.dataset.s===s)return;b.dataset.s=s;
    b.innerHTML='<span class="pb-av">'+l.slice(0,6).map(pic).join('')+'</span><span class="pb-t"><b>Salon '+esc(net.code)+'</b> · '+(l.length>1?l.length+' joueurs, vous jouez ensemble':'Tu es seul pour l\'instant, invite quelqu\'un')+'</span><button type="button" class="pb-inv" data-pb="inv">Inviter</button>';
  }
  function all(){var v=game();if(v){paint(v);wait(v)}if(box)count()}

  function create(id,btn){
    if(net.inRoom()){invite();return}
    if(btn&&btn.disabled)return;
    if(btn){btn.disabled=true;if(btn.classList.contains('pb-go'))btn.lastChild.textContent='Création du salon…'}
    PP.room.create(function(err){
      if(btn)btn.disabled=false;
      if(bars[id])bars[id].dataset.s='';
      if(err){if(bars[id])paint(id);PP.toast(err,'warn');return}
      if(PP.cur()===id)PP.go(id);          /* le jeu se rouvre directement en mode entre potes */
      if(bars[id])paint(id);invite();
    });
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-pb]');if(!b)return;
    if(b.dataset.pb==='go'){var v=game();if(v)create(v,b)}else invite();
  });

  /* ---------- Fenêtre d'invitation : code, lien, partage, amis ---------- */
  function close(){if(!box)return;box.remove();box=null;document.removeEventListener('keydown',esc_,true)}
  function esc_(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}}
  function count(){var c=box.querySelector('.ptv-n'),l=net.players||[];if(!net.inRoom())return close();
    c.innerHTML=l.length>1?'<b>'+l.map(function(p){return esc(p.name)}).join(', ')+'</b> : vous êtes '+l.length+'. C\'est parti !':'<i class="ptv-dot"></i>On attend tes potes…';
    box.querySelector('.ptv-ok').textContent=l.length>1?'Jouer':'Fermer'}
  function invite(){
    if(!net.inRoom()||box)return;
    if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();
    var url=net.inviteLink();
    box=document.createElement('div');box.className='ptv-ov';
    box.innerHTML='<div class="ptv" role="dialog" aria-modal="true" aria-label="Inviter tes potes"><button type="button" class="ptv-x" aria-label="Fermer">×</button><h3>Invite tes potes</h3>'+
      '<p>Envoie ce lien. Ils l\'ouvrent, mettent un pseudo et arrivent dans ton jeu.</p>'+
      '<div class="ptv-l"><input readonly aria-label="Lien du salon" value="'+esc(url)+'"><button type="button" class="primary ptv-c">Copier</button></div>'+
      '<div class="ptv-r"><span class="ptv-code"><small>ou le code</small><b>'+esc(net.code)+'</b></span>'+(navigator.share?'<button type="button" class="ink ptv-s">Partager</button>':'')+'</div>'+
      (PP.room.friends?PP.room.friends():'')+
      '<p class="ptv-n" role="status"></p><button type="button" class="ghost ptv-ok">Fermer</button></div>';
    document.body.appendChild(box);document.addEventListener('keydown',esc_,true);
    var i=box.querySelector('input'),c=box.querySelector('.ptv-c');
    i.onclick=function(){i.select()};
    c.onclick=function(){var ok=function(){c.textContent='Copié !';setTimeout(function(){c.textContent='Copier'},1800)};
      try{navigator.clipboard.writeText(url).then(ok,function(){i.select();document.execCommand('copy');ok()})}catch(e){i.select();document.execCommand('copy');ok()}};
    var s=box.querySelector('.ptv-s');if(s)s.onclick=function(){navigator.share({title:'Pixel Pause',text:'Viens jouer avec moi sur Pixel Pause',url:url}).catch(function(){})};
    box.querySelector('.ptv-x').onclick=box.querySelector('.ptv-ok').onclick=close;
    box.onmousedown=function(e){if(e.target===box)close()};
    if(PP.room.bindFriends)PP.room.bindFriends(box);
    count();c.focus({preventScroll:true});
  }
  /* jouer(id) : crée le salon et relance le jeu entre potes ; un bouton data-pb="go" n'importe où dans un jeu fait pareil */
  PP.potes={invite:invite,jouer:function(id){create(id||game())}};

  /* ---------- Avant la partie, dans un salon : le même grand écran que le jeu solo (voir aventure.css, .av-go) ----------
     On garde l'écran d'origine du jeu (ses réglages et son bouton), on change seulement sa présentation tant que personne n'a lancé.
     Dès que la partie part, le jeu reprend sa place ; les résultats s'affichent sur le jeu, comme en solo. */
  var LOBBY={},OUT={fps:1,surv:1,party:1,tours:1},
    /* jeux où chacun entre de son côté : quand le chef part, les autres partent avec lui */
    SUIT={bitume:1,bj:1,c4:1,poker:1,rr:1,navale:1,escalade:1},
    /* choix du chef parmi plusieurs façons de jouer à plusieurs */
    CHOIX={memory:['online','v1'],debouche:['online','duo','v1'],draw:['online','secret']};
  function lobby(id,v){
    var ov=v.querySelector('.stage>.overlay');if(!ov||OUT[id])return;
    var st=ov.parentNode,L=LOBBY[id]={v:v,ov:ov,st:st,on:false,done:false},p=document.createElement('div');
    p.className='pl-p';p.hidden=true;var sb=st.nextElementSibling;(sb&&sb.classList.contains('stage-bar')?sb:st).insertAdjacentElement('afterend',p);L.p=p;
    var im=document.createElement('span');im.className='pl-i';im.setAttribute('aria-hidden','true');ov.insertBefore(im,ov.firstChild);L.im=im;
    new MutationObserver(function(){wait(id)}).observe(ov,{attributes:true,attributeFilter:['hidden']});
    if(CHOIX[id]){v.querySelectorAll('.ag-modes .mode').forEach(function(b){if(CHOIX[id].indexOf(b.dataset.m)>=0)b.classList.add('pl-ok')});
      v.addEventListener('click',function(e){var b=e.target.closest('.ag-modes .mode.pl-ok');if(!b||!net.inRoom()||!net.isHost)return;L.done=false;wait(id);net.broadcast({t:'pl-m',g:id,m:b.dataset.m})})}
  }
  function wait(id){
    var L=LOBBY[id];if(!L)return;
    var room=net.inRoom(),open=!L.ov.hidden,on=room&&open&&!L.done;
    L.v.classList.toggle('pl-room',room);L.v.classList.toggle('pl-chef',room&&net.isHost&&open);
    if(room&&!open&&!L.done&&PP.cur()===id){L.done=true;
      if(net.isHost)net.broadcast({t:'pl-go',g:id})}
    if(on)players(L);
    if(on===L.on)return;L.on=on;L.v.classList.toggle('pl-on',on);L.p.hidden=!on;
    if(on&&!L.im.style.backgroundImage)L.im.style.backgroundImage='url("'+(window.PP_MINIATURE?PP_MINIATURE(id):'thumb-'+id+'.jpg?v=8.3')+'")';
    if(!on){try{window.dispatchEvent(new Event('resize'))}catch(e){}
      if(room&&!open){var r=L.st.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)L.st.scrollIntoView({block:r.height>innerHeight?'start':'center'})}}
  }
  function players(L){
    var l=net.players||[],pts=PP.soiree&&PP.soiree.pts?PP.soiree.pts():{},k=net.code+JSON.stringify(pts)+l.map(function(p){return p.id+p.name}).join();
    if(L.k===k)return;L.k=k;
    L.p.innerHTML='<h3>Dans le salon</h3><ul>'+l.map(function(p,i){return '<li>'+pic(p)+'<span><b>'+esc(p.name)+'</b><small>'+(i?'':'chef du salon, ')+(p.id===net.me.id?'toi':i?'prêt':'').replace(/^$/,'lance la partie')+'</small></span>'+(pts[p.name]?'<i>'+pts[p.name]+' pt'+(pts[p.name]>1?'s':'')+'</i>':'')+'</li>'}).join('')+
      '<li class="pl-add"><button type="button" data-pb="inv"><span aria-hidden="true">+</span>Inviter un pote</button></li></ul>';
  }
  /* un joueur arrive : il ouvre le jeu dans la même façon de jouer que le chef */
  net.on(function(m){if(m&&m.t==='players'&&net.isHost)setTimeout(function(){var v=PP.cur(),b=CHOIX[v]&&net.inRoom()&&LOBBY[v]&&LOBBY[v].v.querySelector('.ag-modes .mode.on');if(b)net.broadcast({t:'pl-m',g:v,m:b.dataset.m})},1500)});
  function reset(){var v=PP.cur();for(var i in LOBBY){if(i===v)LOBBY[i].done=false;wait(i)}}
  net.on(function(m){
    if(!m||net.isHost||!LOBBY[m.g]||PP.cur()!==m.g)return;var L=LOBBY[m.g];
    if(m.t==='pl-m'){var b=L.v.querySelector('.ag-modes .mode.pl-ok[data-m="'+String(m.m).replace(/\W/g,'')+'"]');if(b&&!b.classList.contains('on')){L.done=false;b.click();wait(m.g)}}
    if(m.t==='pl-go'&&SUIT[m.g])setTimeout(function(){var s=L.ov.querySelector('button.primary');if(PP.cur()===m.g&&L.on&&s&&!s.hidden&&!s.disabled)s.click()},250);
  });

  /* ---------- Le chef change d'onglet : le navigateur arrête l'affichage, donc la partie de tout le monde ----------
     En salon, un petit minuteur à part prend le relais tant que la page est cachée. */
  (function(){
    if(!window.Worker||!window.Blob)return;var W=null,q=new Map(),n=0,nat=0,real=window.requestAnimationFrame.bind(window);
    function flush(t){var l=Array.from(q.keys());l.forEach(function(i){var f=q.get(i);if(!f)return;q.delete(i);try{f(t)}catch(e){setTimeout(function(){throw e},0)}});if(PP.apresImage)PP.apresImage(t)}
    function arm(){if(!nat)nat=real(function(t){nat=0;flush(t)})}
    window.requestAnimationFrame=function(f){q.set(++n,f);arm();return n};
    window.cancelAnimationFrame=function(i){q.delete(i)};
    function relay(){var on=document.hidden&&net.inRoom();
      if(on&&!W){try{W=new Worker(URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},33)'],{type:'text/javascript'})));W.onmessage=function(){if(document.hidden)flush(performance.now())}}catch(e){W=null}}
      else if(!on&&W){W.terminate();W=null}}
    document.addEventListener('visibilitychange',relay);
  })();

  /* une barre par jeu de l'accueil (et pour les épreuves de Dernier Debout) */
  var ids={};document.querySelectorAll('#tiles .row-game').forEach(function(r){ids[r.dataset.go]=1});
  (window.ARCADE_LIST||[]).forEach(function(g){ids[g.id]=1});
  Object.keys(ids).forEach(function(id){
    var v=$('v-'+id);if(!v||id==='tours')return; /* Guerre des Tours a son propre bouton dans son accueil */
    var b=document.createElement('div');b.className='potes-bar';bars[id]=b;
    var h=v.querySelector('h2');if(h)h.insertAdjacentElement('afterend',b);else v.insertBefore(b,v.firstChild);
    paint(id);lobby(id,v);
  });
  document.addEventListener('pp-go',function(){close();all();reset();setTimeout(reset,0)});
  net.on(function(m){if(m&&/^(players|closed|kicked|migrated|migrating)$/.test(m.t))setTimeout(all,0)});
  setInterval(all,2000);
})();
