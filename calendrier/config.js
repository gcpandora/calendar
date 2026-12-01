// =====================================================================
//  CONFIGURATION DU CALENDRIER — c'est le seul fichier à modifier
// =====================================================================

export const CONFIG = {
  // Textes affichés
  titre: "Calendrier de l'Avent",
  sousTitre: "24 petites surprises, une par jour 🐾",
  messageConnexion: "Qui va là ? Montre patte blanche…",

  // Identifiant attendu sur la page de connexion.
  // Laisse "" pour accepter n'importe quel identifiant (seul le mot de passe compte).
  // Sinon mets par exemple "chaton" (majuscules/minuscules ignorées).
  identifiant: "",

  // Le mot de passe à deviner
  motDePasse: "3110",

  // Indices : affichés après X essais ratés. {mdp} est remplacé par le mot de passe.
  indices: [
    { apres: 3, texte: "Indice : c'est une date importante 💛" },
    { apres: 5, texte: "Indice : c'est en 4 chiffres" },
    { apres: 10, texte: "Allez, je te le donne : {mdp} 😽" },
  ],

  // Mot de passe de TA page admin (admin.html) — change-le !
  motDePasseAdmin: "a-changer",

  // Année du calendrier : la case N s'ouvre le N décembre de cette année (heure de Paris)
  annee: 2026,

  // Configuration Firebase (voir GUIDE.md, étape 1).
  // Tant que apiKey vaut "A_REMPLIR", le site tourne en MODE DÉMO :
  // le contenu est enregistré seulement dans ton navigateur, pratique pour tester.
  firebase: {
    apiKey: "A_REMPLIR",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
  },
};
