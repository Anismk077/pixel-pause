/* Pixel Pause — liste des mini-jeux (ajoutés à la liste arcade, filtre « mini-jeux » de l'accueil) */
(function(){
  var S=[['solo','Solo','Bats ton record']],SALON=['online','Entre potes','Tout le salon joue, le meilleur gagne'],
    /* vrais duels entre joueurs (d.vs dans le jeu) */
    VS={m3petanque:1,m3volley:1},DUEL=['online','Entre potes','Un contre un, le gagnant reste'];
  function g(id,n,sub,modes,pl,cat){var m=(modes||S).concat([VS[id]?DUEL:SALON]);return {id:id,n:n,sub:sub,pl:VS[id]?'1–2':'1–8',cat:'mini solo tel'+(cat?' '+cat:''),modes:m}}
  /* jeux refaits, avec leur propre menu (logique.js) */
  function r(id,n,sub,on){return {id:id,n:n,sub:sub,pl:'1–8',cat:'mini pc solo tel',modes:[['solo','Solo','120 niveaux, robot, mini-jeux'],['online','Entre potes',on]]}}
  /* les jeux de plateau refaits, avec 120 niveaux et leur propre menu (plateaux.js) */
  function pl(id,n,sub,pl,salon){return {id:id,n:n,sub:sub,pl:pl,cat:'mini solo tel pc',modes:[['solo','Solo','120 niveaux, robots, mini-jeux'],['online','Entre potes',salon]]}}
  function g3(id,n,sub,modes,pl,cat){var o=g(id,n,sub,modes,pl,cat);o.cat=o.cat.replace('mini solo','mini solo 3d perso');return o}
  window.MINI_LIST=[
    r('mjfusion','Fusion','Réflexion · 120 niveaux, additionne jusqu\'à 2048','2 à 8, le meilleur score ou la course'),
    r('mjinter','Interrupteurs','Casse-tête · 120 niveaux, éteins toutes les ampoules','4 règles au choix, jusqu\'à 8'),
    r('mjtaquin','Taquin','Casse-tête · 120 niveaux, nombres, images et rubans','2 à 8, la même grille pour tous'),
    pl('mjmorpion','Morpion','Stratégie · 120 niveaux, Super Morpion, signes qui disparaissent','1–8','2 à 8 joueurs, 4 règles au choix'),
    g('mjequilibre','Équilibre','3D · funambule entre les toits'),
    g('mjbuche','Bûche','Adresse · plante les couteaux dans la bûche'),
    r('mjsudoku','Sudoku','Réflexion · 120 niveaux, 7 règles différentes','La course, ou tous sur la même grille'),
    pl('mjmot','Mot mystère','Mots · 120 niveaux, mot du jour, robot','1–8','2 à 8 joueurs, 4 règles au choix'),
    g('mjbouclier','Bouclier','Arcade · protège les villes des missiles'),
    g('mjtraversee','Traversée','Arcade · la route puis la rivière'),
    r('mjinondation','Inondation','Casse-tête · 120 niveaux, remplis la grille d\'une couleur','4 règles au choix, jusqu\'à 8'),
    r('mjrythme','Rythme','Musique · 120 niveaux, 22 airs connus','4 règles au choix, jusqu\'à 8'),
    r('mjaiguillage','Aiguillage','Réflexion · 120 niveaux, chaque train dans sa gare','4 règles au choix, jusqu\'à 8'),
    pl('mjsolitaire','Solitaire','Casse-tête · 120 niveaux, saute les billes, duels','1–8','2 à 8 joueurs, 4 règles au choix'),
    pl('mjothello','Othello','Stratégie · 120 niveaux, casse-têtes, jusqu\'à 4 couleurs','1–8','2 à 8 joueurs, 4 règles au choix'),
    pl('mjpoints','Points et carrés','Stratégie · 120 niveaux, étoiles et pièges, jusqu\'à 4 joueurs','1–8','2 à 8 joueurs, 4 règles au choix'),
    pl('mjyams','Yams','Dés · 120 niveaux, robots, jusqu\'à 6 en salon','1–6','2 à 6 joueurs, 4 règles au choix'),
    pl('mjmotsmeles','Mots mêlés','Lettres · 120 niveaux, 10 thèmes, robot','1–8','2 à 8 joueurs, 4 règles au choix'),
    pl('mjcomptebon','Le compte est bon','Calcul · 120 niveaux, robot, mini-jeux','1–8','2 à 8 joueurs, 4 règles au choix'),
    pl('mjinvasion','Invasion','Arcade · 120 niveaux, vagues, plongeurs et robots géants','1–8','Chacun ses vagues, le meilleur score gagne'),
    pl('mjcroque','Croque-points','Arcade · 120 labyrinthes, chasses et duels','1–5','Le même labyrinthe pour tous, jusqu\'à 5'),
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
