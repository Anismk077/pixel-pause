/* Pixel Pause — la barre du haut (en bas sur téléphone) : cinq onglets, et tout le reste (compte, perso, paramètres, admin…)
   dans le menu ouvert par ton pseudo. Les boutons sont créés par hub.js, classement.js, shop.js et admin.js : ici on les range. */
(function(){
  'use strict';
  var nav=document.querySelector('body>header nav'),moi=document.getElementById('nav-acc');if(!nav||!moi)return;
  function q(v){return nav.querySelector(':scope > [data-go="'+v+'"]')}
  function ico(d){return '<svg class="ni" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'}
  var men=document.createElement('div');men.className='moi-m';men.id='moi-m';men.hidden=true;
  men.innerHTML='<button type="button" data-go="account">'+ico('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3.2"/><path d="M6.2 18.4a6.5 6.5 0 0 1 11.6 0"/>')+'<span class="nl">Mon compte</span></button>';
  /* l'onglet Compte devient le bouton du menu ; account.js continue d'y écrire le pseudo */
  moi.removeAttribute('data-go');moi.classList.add('moi');moi.setAttribute('aria-haspopup','true');moi.setAttribute('aria-expanded','false');moi.setAttribute('aria-controls','moi-m');
  var av=document.createElement('span');av.className='moi-av';moi.insertBefore(av,moi.firstChild);
  ['perso','settings'].forEach(function(v){var b=q(v);if(b)men.appendChild(b)});
  var bq=document.createElement('button');bq.type='button';bq.dataset.go='boutique';bq.className='moi-tel';bq.innerHTML=ico('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>')+'<span class="nl">Boutique</span>';men.insertBefore(bq,men.children[2]||null);
  var so=document.createElement('button');so.type='button';so.dataset.go='soutien';so.innerHTML=ico('<path d="M4 5h16v11H9l-5 4z"/>')+'<span class="nl">Proposer un jeu</span>';men.appendChild(so);
  nav.appendChild(men);
  /* ordre des onglets, et l'admin (ajouté plus tard, quand le compte est reconnu) rejoint le menu */
  function range(){var l=['menu','room','friends','classement','boutique'].map(q).filter(Boolean),la=[].slice.call(nav.children,0,l.length);
    if(l.some(function(b,i){return la[i]!==b}))l.forEach(function(b){nav.insertBefore(b,moi)});var a=nav.querySelector(':scope > #nav-adm');if(a){men.appendChild(a);var s=a.querySelector('.nl');if(s)s.textContent='Admin'}etat()}
  function etat(){var v=PP.cur();men.querySelectorAll('[data-go]').forEach(function(b){b.classList.toggle('on',b.dataset.go===v)});moi.classList.toggle('on',!!men.querySelector('.on:not(.moi-tel)'))}
  function ouvre(o){men.hidden=!o;moi.setAttribute('aria-expanded',o);moi.classList.toggle('ouvert',o);if(o&&men.animate&&document.documentElement.classList.contains('pp-anim'))men.animate([{opacity:0,transform:'translateY('+(innerWidth<721?'10px':'-6px')+')'},{opacity:1,transform:'none'}],{duration:160,easing:'cubic-bezier(.2,.8,.2,1)'})}
  moi.addEventListener('click',function(e){e.stopPropagation();ouvre(men.hidden)});
  document.addEventListener('click',function(e){if(!men.hidden&&(!men.contains(e.target)||e.target.closest('button')))ouvre(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!men.hidden){e.stopImmediatePropagation();ouvre(false);moi.focus()}},true);
  document.addEventListener('pp-go',function(){ouvre(false);setTimeout(etat,0)});
  function tete(){try{var h=PP.perso.img(null,28,'');if(PP.perso.get)h=PP.perso.img(PP.perso.get(),28,'');av.innerHTML=h}catch(e){av.textContent=''}}
  if(document.readyState==='complete')setTimeout(tete,300);else window.addEventListener('load',function(){setTimeout(tete,300)});
  document.addEventListener('pp-perso',function(){setTimeout(tete,50)});document.addEventListener('pp-profile',function(){setTimeout(tete,50)});
  new MutationObserver(range).observe(nav,{childList:true});range();
})();
