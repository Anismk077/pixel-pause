/* Pixel Pause — liste des mini-jeux (ajoutés à la liste arcade, filtre « mini-jeux » de l'accueil) */
(function(){
  var S=[['solo','Solo','Bats ton record']];
  function g(id,n,sub,modes,pl,cat){return {id:id,n:n,sub:sub,pl:pl||'1',cat:'mini solo'+(cat?' '+cat:''),modes:modes||S,img:'mini/t/'+id+'.jpg?v=1'}}
  var IA=[['solo','Contre l\'ordi','Un adversaire coriace'],['facile','Ordi facile','Il fait des erreurs'],['duel','2 joueurs','Même écran, chacun son tour']];
  window.MINI_LIST=[
    g('mjpluie','Pluie de blocs','Esquive · tiens le plus longtemps possible'),
    g('mjpanier','Panier','Adresse · attrape les fruits, pas les bombes'),
    g('mjcible','Cible','Précision · 30 secondes de tir à la souris'),
    g('mjfusion','Fusion','Réflexion · fais glisser et additionne jusqu\'à 2048'),
    g('mjtaupe','Tape-taupe','Réflexes · 45 secondes, gare aux bombes'),
    g('mjecho','Écho','Mémoire · retiens la suite de couleurs'),
    g('mjinter','Interrupteurs','Casse-tête · éteins toutes les lampes'),
    g('mjtaquin','Taquin','Casse-tête · remets 1 à 15 dans l\'ordre'),
    g('mjmorpion','Morpion','Duel · 3 manches gagnantes',IA,'1–2','pc'),
    g('mjnim','Allumettes','Duel · ne prends pas la dernière',IA,'1–2','pc'),
    g('mjpfc','Pierre feuille ciseaux','Duel · l\'ordi apprend tes habitudes'),
    g('mjcalcul','Calcul éclair','Cerveau · 60 secondes de calcul mental'),
    g('mjpigeon','Tir aux pigeons','Adresse · 15 volées, 3 cartouches'),
    g('mjrebond','Rebond','Arcade · monte de plateforme en plateforme'),
    g('mjcaillasse','Caillasse','Arcade · ton vaisseau contre les rochers')
  ];
})();
