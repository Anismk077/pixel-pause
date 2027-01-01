# Miniatures des jeux

Chaque miniature est une petite scène 3D écrite en code : une fonction `J('id-du-jeu', …)` dans `scenes-*.js`, avec les formes de `studio.js` (boîtes, billes, perso du site, voitures…). Le fond, la lumière, le trait noir et le cadrage sont communs à tous les jeux.

```sh
npm i --prefix /tmp/mini three@0.160.0 opentype.js@1.3.4 @fontsource/anton @fontsource/ibm-plex-mono
MODULES=/tmp/mini/node_modules node outils/miniatures/rendre.js            # toutes
MODULES=/tmp/mini/node_modules node outils/miniatures/rendre.js kart mjbille # quelques-unes
```

Il faut aussi Playwright (Chromium). Les images (640×360) vont dans `thumb-<id>.jpg` ou `mini/t/<id>.jpg`. Ensuite, change le `v=` de `PP_MINIATURE` dans `arcade-list.js` (et des `thumb-` d'`index.html`) pour vider le cache.

## Miniatures filmées dans le vrai jeu + mini vidéos au survol (depuis le 24/12/2026)

Les miniatures sont maintenant de vraies images des jeux, et `survol.js` lance `mini/v/<jeu>.mp4` au passage de la souris.

1. `node outils/miniatures/filmer.js <jeux…> --sortie=/tmp/films --s=8` : ouvre le site dans un Chromium sans écran (Playwright, three et les polices Fontsource dans `MODULES=…/node_modules`), et un robot joue. Un robot par jeu : `robots.js` (mini-jeux), `robots-grands.js` (grands jeux) ; `film-page.js` tient l'horloge et la souris.
2. `python3 outils/miniatures/monter.py /tmp/films --jeux=a,b --planche=/tmp/planche.jpg` : montre le résultat. `choix.json` fixe le moment et le cadrage quand le choix automatique ne va pas.
3. La même commande avec `--ecrire` écrit la miniature et la vidéo. `--zoom=geo,time` : ces deux jeux dépendent de cartes et de photos en ligne, leur miniature dessinée bouge doucement.
4. Change le `?v=` des miniatures (`arcade-list.js`, `shop.js`, `index.html`) et des vidéos (`survol.js`).

Réflexes se dessine lui-même : `node outils/miniatures/reflex.js http://localhost:8123 /tmp/reflex` refait sa miniature et sa vidéo. Course de frappe aussi, avec `outils/miniatures/frappe.js`, Potions avec `outils/miniatures/potion.js`, Débouche moi avec `outils/miniatures/debouche.js`, Memory avec `outils/miniatures/memory.js`, Defend Montreuil avec `outils/miniatures/garde.js`, Quatre en ligne et Blocs avec `outils/miniatures/grilles.js`, et Tour de Briques, Air Hockey, Paquet Snake, Tanks, Casse-Briques, Pong, Invasion et Croque-points avec `outils/miniatures/terrain.js`, Démineur, Sudoku, Fusion et Taquin avec `outils/miniatures/logique.js`, Aiguillage, Câbles et Rythme avec `outils/miniatures/malin.js`, Billard, Serpents, Traversée, Bûche et Bouclier avec `outils/miniatures/action.js`, et Saute-Pixel avec `outils/miniatures/saut.js`, Coup de Bâton avec `outils/miniatures/baton.js`, Morpion, Othello, Points et carrés, Solitaire et Bataille navale avec `outils/miniatures/plateaux.js`. Mot mystère, Mots mêlés et Le compte est bon aussi, avec `outils/miniatures/mots.js` (images dans `mini/t/`). Blackjack, Poker, La Roue et Roulette russe : `outils/miniatures/tables.js`.

Nouveau jeu : écris son robot, filme, monte. Sans vidéo, la carte garde simplement sa miniature. Les vidéos ne sont pas mises dans l'appli Android. Pixel Kart : `outils/miniatures/kart.js`. Échecs et Hextris : `outils/miniatures/hexagone.js`. Mot imposteur et Dessine et devine : `outils/miniatures/soiree.js`.
