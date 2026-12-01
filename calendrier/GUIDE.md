# Calendrier de l'Avent — Guide de mise en ligne

Environ 15 minutes au total. Tout est gratuit, aucune carte bancaire n'est demandée.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `config.js` | **Le seul fichier à modifier** : textes, identifiant, mot de passe, mot de passe admin, clés Firebase |
| `index.html` | Le site qu'elle voit (connexion puis calendrier) |
| `admin.html` | Ta page admin pour remplir les cases |
| `firestore.rules` | Les règles à coller dans Firebase |
| le reste | Code (JS/CSS), pas besoin d'y toucher |

---

## 0. Tester en local (facultatif, 1 minute)

Tant que `config.js` contient `apiKey: "A_REMPLIR"`, le site tourne en **mode démo** : le contenu est enregistré dans ton navigateur uniquement.

```bash
cd calendrier
python3 -m http.server 8000
```

Ouvre ensuite http://localhost:8000 pour le calendrier et http://localhost:8000/admin.html pour l'admin (mot de passe par défaut : `a-changer`).

> Double-cliquer sur `index.html` ne marche pas : les modules JS exigent un petit serveur.

---

## 1. Créer la base Firebase (≈ 8 min)

1. Va sur https://console.firebase.google.com et connecte-toi avec un compte Google.
2. **Créer un projet**, par exemple `calendrier-avent`. Tu peux désactiver Google Analytics, il ne sert à rien ici.
3. Sur la page d'accueil du projet, clique sur l'icône **Web `</>`**, donne un surnom à l'app (par exemple `calendrier`), puis **Enregistrer**. Ne coche pas « Firebase Hosting ».
4. Firebase affiche un bloc `const firebaseConfig = { ... }`. Copie les valeurs dans `config.js` :

   ```js
   firebase: {
     apiKey: "AIza...",
     authDomain: "calendrier-avent-xxxx.firebaseapp.com",
     projectId: "calendrier-avent-xxxx",
     storageBucket: "calendrier-avent-xxxx.firebasestorage.app",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abc123",
   },
   ```

5. Dans le menu de gauche, va dans **Créer (Build) → Firestore Database**, puis **Créer une base de données**.
   - Choisis l'édition **Standard** si on te le demande.
   - Pour l'emplacement, prends `europe-west9 (Paris)` ou `eur3`.
   - Démarre en **mode production**.
6. Dans l'onglet **Règles**, remplace tout par le contenu de `firestore.rules`, puis clique sur **Publier**.

> Les photos sont stockées directement dans Firestore, en version compressée. Pas besoin de Firebase Storage, qui demande une carte bancaire.

---

## 2. Personnaliser `config.js`

- `motDePasseAdmin` : **change-le**, c'est le mot de passe de ta page admin.
- `identifiant` : laisse `""` pour accepter n'importe quel identifiant, ou mets celui qu'elle devra taper (son prénom, un surnom…).
- `titre`, `sousTitre`, `messageConnexion`, `indices` : modifie les textes comme tu veux.

---

## 3. Mettre en ligne sur Netlify (≈ 3 min)

1. Crée un compte gratuit sur https://app.netlify.com. Avec un compte, le site reste en ligne pour de bon.
2. Va dans **Add new project → Deploy manually**, puis glisse-dépose **le dossier `calendrier`** entier.
3. Netlify te donne une adresse aléatoire. Pour la changer : **Project configuration → Change project name**, par exemple `notre-calendrier` pour obtenir `notre-calendrier.netlify.app`.

**Mises à jour :**
- **Contenu des cases** : rien à redéployer, tout passe par `/admin.html`.
- **Code ou `config.js`** : dans Netlify, onglet **Deploys**, glisse à nouveau le dossier.

---

## 4. Utilisation au quotidien

- **Admin** : `https://ton-site.netlify.app/admin.html`. Elle n'en connaît pas l'adresse, et l'admin a son propre mot de passe.
  - Chaque tuile indique l'état de la case : *vide*, *prête ✓*, ou *vide ⚠️* si la case est déjà ouvrable mais pas encore remplie.
  - Une case peut contenir un message, une photo, un lien et un « bon pour… ». Tu peux combiner les quatre.
  - Les liens **Spotify** et **YouTube** s'affichent directement comme lecteur dans la case.
  - Le bouton **Aperçu** te montre exactement ce qu'elle verra.
- **Ouverture des cases** : la case N s'ouvre le N décembre à minuit, heure de Paris.
- **Le jeu du mot de passe** : les essais sont comptés et gardés même si elle recharge la page. Les indices arrivent après 3, 5 puis 10 essais.

### Astuces de test (pour toi)

- `index.html?simu=12` : affiche le calendrier comme si on était le 12 décembre.
- `index.html?reset` : remet tout à zéro sur ton navigateur (essais, connexion, cases ouvertes), pour revivre l'expérience depuis le début.

> Fais tes tests sur ton propre navigateur. Ce qu'elle a ouvert est mémorisé sur son téléphone à elle.

---

## Sécurité

Comme convenu, c'est un jeu : le mot de passe est visible dans le code source. Les règles Firestore sont ouvertes, donc quelqu'un qui fouillerait le code pourrait techniquement lire ou modifier les cases. Pour un calendrier entre vous deux, ça ne pose pas de problème.

## En cas de souci

- **L'admin affiche « Impossible de lire Firebase »** : vérifie les valeurs dans `config.js`, et que les règles ont bien été **publiées**.
- **Une photo d'iPhone est refusée** (format HEIC) : fais une capture d'écran de la photo, ou exporte-la en JPG.
