# Miniatures des jeux

Chaque miniature est une petite scène 3D écrite en code : une fonction `J('id-du-jeu', …)` dans `scenes-*.js`, avec les formes de `studio.js` (boîtes, billes, perso du site, voitures…). Le fond, la lumière, le trait noir et le cadrage sont communs à tous les jeux.

```sh
npm i --prefix /tmp/mini three@0.160.0 opentype.js@1.3.4 @fontsource/anton @fontsource/ibm-plex-mono
MODULES=/tmp/mini/node_modules node outils/miniatures/rendre.js            # toutes
MODULES=/tmp/mini/node_modules node outils/miniatures/rendre.js kart mjbille # quelques-unes
```

Il faut aussi Playwright (Chromium). Les images (640×360) vont dans `thumb-<id>.jpg` ou `mini/t/<id>.jpg`. Ensuite, change le `v=` de `PP_MINIATURE` dans `arcade-list.js` (et des `thumb-` d'`index.html`) pour vider le cache.
