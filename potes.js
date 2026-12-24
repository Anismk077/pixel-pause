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
  function all(){var v=game();if(v)paint(v);if(box)count()}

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

  /* une barre par jeu de l'accueil (et pour les épreuves de Dernier Debout) */
  var ids={};document.querySelectorAll('#tiles .row-game').forEach(function(r){ids[r.dataset.go]=1});
  (window.ARCADE_LIST||[]).forEach(function(g){ids[g.id]=1});
  Object.keys(ids).forEach(function(id){
    var v=$('v-'+id);if(!v||id==='tours')return; /* Guerre des Tours a son propre bouton dans son accueil */
    var b=document.createElement('div');b.className='potes-bar';bars[id]=b;
    var h=v.querySelector('h2');if(h)h.insertAdjacentElement('afterend',b);else v.insertBefore(b,v.firstChild);
    paint(id);
  });
  document.addEventListener('pp-go',function(){close();all()});
  net.on(function(m){if(m&&/^(players|closed|kicked|migrated|migrating)$/.test(m.t))setTimeout(all,0)});
  setInterval(all,2000);
})();
