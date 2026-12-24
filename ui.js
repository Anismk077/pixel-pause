/* Pixel Pause — l'interface : menu « Moi » dans la barre, et bandeau de l'accueil
   (jeu du jour, jeu au hasard, code de salon, derniers jeux). Mise en page : ui.css. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,d=document,tiles=$('tiles');

  /* ---------- Barre : Mon perso, Compte, Paramètres et Admin rangés sous « Moi » ---------- */
  var nav=d.querySelector('header nav'),moi=d.createElement('div'),pop,btn;
  moi.className='nav-moi';
  moi.innerHTML='<button type="button" id="nav-moi" aria-haspopup="true" aria-expanded="false"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg><span class="nl">Moi</span></button><div class="nav-pop" hidden></div>';
  btn=moi.firstChild;pop=moi.lastChild;nav.appendChild(moi);
  function range(){['perso','account','settings','admin'].forEach(function(k){var b=nav.querySelector('[data-go="'+k+'"]');if(b&&b.parentNode!==pop)pop.appendChild(b)})}
  range();new MutationObserver(range).observe(nav,{childList:true});
  function open(on){pop.hidden=!on;btn.setAttribute('aria-expanded',on)}
  btn.addEventListener('click',function(){open(pop.hidden)});
  d.addEventListener('click',function(e){if(!pop.hidden&&(!moi.contains(e.target)||pop.contains(e.target)))open(false)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pop.hidden){open(false);btn.focus()}});
  function here(){btn.classList.toggle('on',/^(perso|account|settings|admin)$/.test(PP.cur()))}
  d.addEventListener('pp-go',here);

  /* ---------- Accueil ---------- */
  if(!tiles)return;
  function row(id){var r=tiles.querySelector('.row-game[data-go="'+id+'"]');return r&&!r.classList.contains('blocked')?r:null}
  function info(id){var r=row(id);if(!r)return null;var s=r.querySelector('.rg-sub');return {id:id,n:r.querySelector('.rg-name').textContent,s:s?s.textContent:'',i:r.querySelector('.rg-img').getAttribute('src')}}

  var film=null;
  /* le jeu du jour : change à minuit, le même pour tout le monde */
  var STARS=['kart','run','party','volt','tours','surv','tennis','foot','escalade','golf','baton','plane'],star=$('mast-star');
  function paintStar(){
    var t=new Date(),n=Math.floor((Date.now()-t.getTimezoneOffset()*6e4)/864e5),g=null;
    for(var k=0;k<STARS.length&&!g;k++)g=info(STARS[(n+k)%STARS.length]);
    if(!g){star.hidden=true;return}
    if(star.dataset.go===g.id)return;
    star.dataset.go=g.id;star.hidden=false;
    star.innerHTML='<span class="ms-i"><img src="'+esc(g.i)+'" alt=""></span><span class="ms-t"><span class="ms-n"><b>'+esc(g.n)+'</b><small>'+esc(g.s)+'</small></span><em>Jouer</em></span>';
    var c=navigator.connection;
    if(!matchMedia('(min-width:1001px) and (hover:hover)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches||c&&c.saveData||d.documentElement.classList.contains('pp-lite'))return;
    var v=d.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('aria-hidden','true');
    v.addEventListener('playing',function(){star.querySelector('.ms-i').appendChild(v)},{once:true});
    v.src='mini/v/'+g.id+'.mp4?v=11';film=v;play();
  }
  /* la vidéo ne tourne que sur l'accueil */
  function play(){if(!film)return;if(PP.cur()==='menu'&&!d.hidden){var p=film.play();if(p)p.catch(function(){})}else film.pause()}
  d.addEventListener('visibilitychange',play);

  $('mast-rnd').addEventListener('click',function(){
    var l=[].filter.call(tiles.querySelectorAll('.row-game[data-go]'),function(r){return !r.classList.contains('blocked')&&/solo/.test(r.dataset.cat)});
    if(l.length)PP.go(PP.pick(l).dataset.go)});

  $('mast-code').addEventListener('submit',function(e){e.preventDefault();
    var c=$('mast-c').value.replace(/\D/g,'');if(c.length!==3){PP.toast(PP.t('Le code a 3 chiffres'),'warn');$('mast-c').focus();return}
    PP.go('join');$('join-code').value=c;
    if($('join-name').value.trim())$('join-go').click();else $('join-name').focus()});

  function again(){var l=[];try{l=JSON.parse(localStorage.getItem(PP.key('recent'))||'[]')||[]}catch(e){}
    l=l.map(info).filter(Boolean).slice(0,4);$('again').hidden=!l.length;
    $('again-l').innerHTML=l.map(function(g){return '<button type="button" data-go="'+esc(g.id)+'"><img src="'+esc(g.i)+'" alt="" loading="lazy"><span>'+esc(g.n)+'</span></button>'}).join('')}

  /* page d'un jeu : le noter, à côté du titre (sur l'accueil, on ne voit que la moyenne) */
  function note(){var id=PP.cur(),R=PP.ratings,v=$('v-'+id),h=v&&v.querySelector('h2');if(!h||!R||!R.rate||!row(id))return;
    var n=v.querySelector('.g-note'),m=R.mine(id);
    if(!n){n=d.createElement('div');n.className='g-note';h.appendChild(n);n.addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(b){R.rate(id,+b.dataset.n);note()}})}
    n.innerHTML=[1,2,3,4,5].map(function(k){return '<button type="button" data-n="'+k+'" class="'+(k<=m?'on':'')+'" aria-label="'+esc(PP.t('Noter'))+' '+k+' / 5">★</button>'}).join('')}

  function home(){paintStar();again()}
  d.addEventListener('pp-go',function(){play();if(PP.cur()==='menu')home();else note()});
  d.addEventListener('pp-profile',again);
  if(PP.site&&PP.site.on)PP.site.on(home);
  home();
})();
