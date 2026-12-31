/* Pixel Pause — liste des mini-jeux (ajoutés à la liste arcade, filtre « mini-jeux » de l'accueil) */
(function(){
  var S=[['solo','Solo','Bats ton record']],SALON=['online','Entre potes','Tout le salon joue, le meilleur gagne'],
    /* vrais duels entre joueurs (d.vs dans le jeu) */
    VS={mjmorpion:1,mjothello:1,mjpoints:1,m3petanque:1,m3volley:1},DUEL=['online','Entre potes','Un contre un, le gagnant reste'];
  function g(id,n,sub,modes,pl,cat){var m=(modes||S).concat([VS[id]?DUEL:SALON]);return {id:id,n:n,sub:sub,pl:VS[id]?'1–2':'1–8',cat:'mini solo tel'+(cat?' '+cat:''),modes:m}}
  var IA=[['solo','Contre l\'ordi','Un adversaire coriace'],['facile','Ordi facile','Il fait des erreurs'],['duel','2 joueurs','Même écran, chacun son tour']];
  function g3(id,n,sub,modes,pl,cat){var o=g(id,n,sub,modes,pl,cat);o.cat=o.cat.replace('mini solo','mini solo 3d perso');return o}
  window.MINI_LIST=[
    g('mjfusion','Fusion','Réflexion · fais glisser et additionne jusqu\'à 2048'),
    g('mjinter','Interrupteurs','Casse-tête · 120 niveaux, éteins toutes les ampoules',[['solo','Solo','120 niveaux, robot, mini-jeux'],['online','Entre potes','4 règles au choix, jusqu\'à 8']],'1–8','pc'),
    g('mjtaquin','Taquin','Casse-tête · remets 1 à 15 dans l\'ordre'),
    g('mjmorpion','Morpion','Duel · 3 manches gagnantes',IA,'1–2','pc'),
    g('mjequilibre','Équilibre','3D · funambule entre les toits'),
    g('mjbuche','Bûche','Adresse · plante les couteaux dans la bûche'),
    g('mjsudoku','Sudoku','Réflexion · grilles générées à l\'infini',[['facile','Facile','Beaucoup de chiffres donnés'],['solo','Moyen','Le classique'],['dur','Difficile','Très peu d\'indices']]),
    g('mjmot','Mot mystère','Mots · 5 lettres, 6 essais'),
    g('mjbouclier','Bouclier','Arcade · protège les villes des missiles'),
    g('mjtraversee','Traversée','Arcade · la route puis la rivière'),
    g('mjinondation','Inondation','Casse-tête · 120 niveaux, remplis la grille d\'une couleur',[['solo','Solo','120 niveaux, robot, mini-jeux'],['online','Entre potes','4 règles au choix, jusqu\'à 8']],'1–8','pc'),
    g('mjrythme','Rythme','Musique · 120 niveaux, 22 airs connus',[['solo','Solo','120 niveaux, robot, mini-jeux'],['online','Entre potes','4 règles au choix, jusqu\'à 8']],'1–8','pc'),
    g('mjaiguillage','Aiguillage','Réflexion · 120 niveaux, chaque train dans sa gare',[['solo','Solo','120 niveaux, robot, mini-jeux'],['online','Entre potes','4 règles au choix, jusqu\'à 8']],'1–8','pc'),
    g('mjsolitaire','Solitaire','Casse-tête · finis avec une seule bille'),
    g('mjothello','Othello','Duel · retourne les pions de l\'ordi'),
    g('mjpoints','Points et carrés','Duel · ferme les carrés avant l\'ordi'),
    g('mjyams','Yams','Dés · 13 tours pour le meilleur total'),
    g('mjmotsmeles','Mots mêlés','Lettres · 8 mots cachés dans la grille'),
    g('mjcomptebon','Le compte est bon','Calcul · atteins le nombre cible'),
    g('mjinvasion','Invasion','Arcade · repousse les vaisseaux en rangs'),
    g('mjcroque','Croque-points','Arcade · mange tout, fuis les robots'),
    g('mjbille','Bille','Adresse · penche le plateau jusqu\'au trou'),
    g('mjserveur','Serveur','Rapidité · la bonne boisson à la bonne table'),
    g('mjpompiers','Pompiers','Rapidité · éteins le feu avant qu\'il se propage'),
    g('mjbarbouille','Barbouille','Course · peins le plus de terrain'),
    g('mjgrenouille','Nénuphars','Timing · traverse la mare'),
    g('mjsurf','Surf','Arcade · vrilles et rochers sur la vague'),
    g3('m3nuages','Saut de nuage','3D · ton perso saute de nuage en nuage'),
    g3('m3pieces','Chasse aux pièces','3D · ramasse les pièces, fuis les boules à pics'),
    g3('m3soleil','1, 2, 3, Soleil !','3D · avance quand il a le dos tourné'),
    g3('m3sprint','100 mètres','3D · alterne gauche-droite pour sprinter'),
    g3('m3pont','Pont de verre','3D · gauche ou droite ? une vitre casse'),
    g3('m3prisonniers','Balle aux prisonniers','3D · esquive les ballons des 4 lanceurs'),
    g3('m3chamboule','Chamboule-tout','3D · fête foraine, fais tomber les boîtes'),
    g3('m3sol','Sol qui tombe','3D · les dalles tombent derrière toi'),
    g3('m3marteau','Marteau de foire','3D · tape au bon moment pour sonner la cloche'),
    g3('m3penalty','Tirs au but','3D · tireur ou gardien, seul ou entre potes',[['solo','Tireur','10 tirs contre le gardien'],['gardien','Gardien','Arrête 10 tirs']]),
    g3('m3petanque','Pétanque','3D · 3 mènes contre l\'ordi'),
    g3('m3flechettes','Fléchettes','3D · vise malgré le tremblement'),
    g3('m3curling','Curling','3D · lance et frotte la glace'),
    g3('m3plongeon','Plongeon','3D · saltos et entrée bien droite'),
    g3('m3slalom','Slalom','3D · descente à ski entre les portes'),
    g3('m3poules','Attrape les poules','3D · ramène les poules échappées'),
    g3('m3tondeuse','Tondeuse','3D · tonds toute la pelouse, pas les fleurs'),
    g3('m3peinture','Peinture au sol','3D · peins plus de dalles que les bots'),
    g3('m3chaises','Chaises musicales','3D · une chaise de moins à chaque tour'),
    g3('m3dalles','Dalles mémoire','3D · marche sur les dalles dans l\'ordre'),
    g3('m3sac','Course en sac','3D · bondis au bon moment'),
    g3('m3trampoline','Trampoline','3D · rebonds et saltos'),
    g3('m3ricochets','Ricochets','3D · fais rebondir les galets sur le lac'),
    g3('m3volley','Volley de plage','3D · 1 contre 1, premier à 7'),
    g3('m3livreur','Livreur de pizzas','3D · livre avant la fin du chrono'),
    g3('m3tour','Tour qui monte','3D · grimpe avant que la lave arrive'),
    g3('m3patinoire','Patinoire','3D · ça glisse, ramasse les étoiles'),
    g3('m3pinata','Piñata','3D · frappe-la au bon moment'),
    g3('m3boxe','Punching-ball','3D · frappe le coussin qui s\'allume'),
    g3('m3tapis','Tapis roulant','3D · esquive les caisses qui arrivent'),
    g3('m3cambriole','Cambriolage','3D · vole le diamant sans te faire voir'),
    g3('m3rochers','Rochers','3D · esquive les rochers qui dévalent'),
    g3('m3parachute','Parachute','3D · saute de l\'avion et atterris sur la cible')
  ];
  /* v-tri : ces 6 jeux ne sont plus sur l'accueil, ce sont des manches de Dernier Debout (tirées au sort dans party.js) */
  var DD={m3chaises:1,m3peinture:1,m3tapis:1,m3rochers:1,m3sac:1,m3pont:1};
  window.MINI_LIST.forEach(function(o){if(DD[o.id])o.dd=1});
})();
