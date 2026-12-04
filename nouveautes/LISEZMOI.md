# Nouveautés : un mini rapport à chaque mise à jour

L'onglet **Admin > Nouveautés** du site montre, pour chaque mise à jour : ce qui est nouveau (une ou deux lignes), la date, qui l'a fait, et une capture d'écran.

Tout vient de deux choses dans ce dossier :

- `journal.json` : la liste des mises à jour, **la plus récente en haut** ;
- `captures/` : les captures d'écran (JPG, 900 px de large maximum, moins de 150 Ko si possible).

## Ajouter une entrée (à faire à chaque publication)

1. **Récupère la dernière version de `journal.json` sur `main` juste avant** (d'autres personnes publient en même temps : si tu pars d'une vieille copie, tu effaces leurs entrées).
2. Ajoute **une ligne en haut** de la liste `entrees` :

```json
{"date": "2026-12-04 18:30", "quoi": "Kart : nouvelle map Plage, drift plus facile.", "qui": "Anis", "avec": "Claude", "capture": "2026-12-04-kart-plage.jpg", "commit": ""},
```

| Champ | Ce qu'on met |
|---|---|
| `date` | `AAAA-MM-JJ HH:MM`, **heure de Paris** |
| `quoi` | une ou deux lignes, simple, pas de détails techniques |
| `qui` | la personne qui a demandé ou fait la mise à jour : `Anis`, `Lugane`, `Mateya`… |
| `avec` | `Claude` si Claude a écrit le code, sinon `""` |
| `capture` | nom du fichier dans `captures/` (format `AAAA-MM-JJ-sujet.jpg`), ou `""` s'il n'y en a pas |
| `commit` | identifiant court du commit (7 caractères) si tu le connais, sinon `""` ; plusieurs possibles, séparés par des espaces |

3. Mets la capture dans `captures/`.
4. Publie `journal.json` et la capture **dans le même envoi** que la mise à jour (ou juste après).

Le JSON doit rester valide : chaque ligne d'entrée finit par une virgule, sauf la dernière de la liste.

## Si quelqu'un oublie

L'onglet Nouveautés lit aussi les derniers envois GitHub. Un envoi fait plus de 20 minutes après la dernière entrée du journal s'affiche quand même, en pointillés, avec la mention « sans fiche » (juste le message du commit, sans capture). Il suffit d'ajouter l'entrée ensuite pour qu'il devienne une vraie fiche.
