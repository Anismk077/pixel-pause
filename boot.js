/* Pixel Pause — démarrage : lien d'invitation et ancre */
(function(){
  'use strict';
  var h=location.hash.slice(1);
  h={mille:'reflex'}[h]||h; /* Dans le mille est devenu un mini-jeu de Réflexes */
  /* l'accueil est la première page de l'historique : Retour depuis un jeu ouvert par lien ramène à l'accueil */
  try{history.replaceState({pp:0,v:'menu'},'',location.pathname+location.search)}catch(e){}
  var m=/[?&]salon=(\d{3})/.exec(location.search);
  if(m){PP.go('join');return}
  if(!h||!PP.games[h])return;
  /* ces deux jeux ont besoin de la carte, qui se charge à la fin de la page */
  if(/^(geo|time)$/.test(h)&&!window.maplibregl)document.addEventListener('DOMContentLoaded',function(){PP.go(h)});else PP.go(h);
})();
