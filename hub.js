/* Pixel Pause — fenêtre de connexion / création de compte (au milieu de l'écran, en étapes),
   onglets avec icônes (barre du bas sur téléphone). L'accueil est dans accueil.js, le menu du pseudo dans barre.js. */
(function(){
  'use strict';
  var $=PP.$,esc=PP.esc,C=PP.cloud;

  /* ---------- Icônes des onglets ---------- */
  var ICO={
    menu:'<path d="M6 11h4M8 9v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="17.5" cy="13" r="1"/><path d="M7 6h10a4 4 0 0 1 4 4v3.5a3.5 3.5 0 0 1-6.2 2.2L13.5 14h-3l-1.3 1.7A3.5 3.5 0 0 1 3 13.5V10a4 4 0 0 1 4-4z"/>',
    room:'<path d="M4 20v-1a5 5 0 0 1 10 0v1"/><circle cx="9" cy="8" r="3.2"/><path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17 14.2a5 5 0 0 1 3.5 4.8v1"/>',
    perso:'<circle cx="12" cy="6.5" r="3.2"/><path d="M8 21v-6.5L6 13l1.8-3.2h8.4L18 13l-2 1.5V21M12 14v7"/>',
    friends:'<path d="M20.4 12.6 12 21l-8.4-8.4a4.9 4.9 0 0 1 7-6.9l1.4 1.4 1.4-1.4a4.9 4.9 0 0 1 7 6.9z"/>',
    account:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3.2"/><path d="M6.2 18.4a6.5 6.5 0 0 1 11.6 0"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  };
  var PAGES={boutique:1,soutien:1,classement:1,menu:1,room:1,join:1,perso:1,friends:1,account:1,settings:1,admin:1};
  function navSetup(){
    document.querySelectorAll('header nav [data-go]').forEach(function(b){
      var k=b.dataset.go;if(!ICO[k]||b.querySelector('svg'))return;
      var tn=[].filter.call(b.childNodes,function(n){return n.nodeType===3})[0],sp=document.createElement('span');sp.className='nl';sp.textContent=tn?tn.textContent:'';if(tn)b.replaceChild(sp,tn);else b.appendChild(sp);
      b.insertAdjacentHTML('afterbegin','<svg class="ni" viewBox="0 0 24 24" aria-hidden="true">'+ICO[k]+'</svg>');
    });
    document.body.classList.add('pp-nav2');
    try{document.dispatchEvent(new CustomEvent('pp-navready'))}catch(e){}
    navState();
  }
  function navState(){var v=PP.cur();document.querySelectorAll('header nav [data-go]').forEach(function(b){b.classList.toggle('on',b.dataset.go===v||(v==='join'&&b.dataset.go==='room'))});document.body.classList.toggle('pp-ingame',!PAGES[v]);document.body.classList.toggle('sur-menu',v==='menu')}
  document.addEventListener('pp-go',navState);
  navSetup();
})();
