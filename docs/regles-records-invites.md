# Règles Firestore : records des joueurs sans compte

Les joueurs sans compte ne peuvent rien écrire dans `profiles`. Leurs records vont dans
`records/{classement}/invites/{identifiant au hasard du navigateur}`, et le site les mélange à ceux des comptes.

À faire une seule fois, dans la [console Firebase](https://console.firebase.google.com/project/pixel-pause/firestore/rules) (Firestore Database > Règles) :

1. ne rien effacer de ce qui est déjà là ;
2. coller le bloc ci-dessous juste après la ligne `match /databases/{database}/documents {` ;
3. cliquer sur **Publier**.

```
    // Records des joueurs sans compte (classements)
    function recordOk() {
      let d = request.resource.data;
      return d.keys().hasOnly(['n', 'v', 'low', 't', 'av'])
        && d.n is string && d.n.size() >= 1 && d.n.size() <= 14
        && d.v is number && d.v > 0 && d.v < 1000000000
        && d.low is bool && d.t == request.time
        && d.get('av', '') is string && d.get('av', '').size() <= 2000;
    }
    match /records/{classement}/invites/{id} {
      allow read: if true;
      allow create: if recordOk() && classement.size() <= 60 && id.size() == 20;
      allow update: if recordOk() && request.resource.data.low == resource.data.low
        && (request.resource.data.low ? request.resource.data.v <= resource.data.v : request.resource.data.v >= resource.data.v);
      allow delete: if request.auth != null
        && request.auth.uid in get(/databases/$(database)/documents/config/site).data.adm;
    }
```

Ce que ça permet : tout le monde lit ces records ; un record ne peut que s'améliorer ; seuls les admins peuvent en
retirer un (bouton × à côté du pseudo, sous chaque jeu). Rien d'autre dans la base ne change.

Limite : comme un invité n'a pas de compte, un tricheur peut inventer un score. C'est pour ça que les invités portent
l'étiquette « invité » et que les zgegcoins du podium restent réservés aux comptes.
