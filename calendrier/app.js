import { CONFIG } from "./config.js";
import { lireCase } from "./data.js";
import { aujourdhui, estOuvrable, joursRestants, libelleDate } from "./dates.js";
import { afficherContenu, CHAT_DODO } from "./contenu.js";

const $ = (s) => document.querySelector(s);

// ---------- petit stockage local (essais, connexion, cases ouvertes) ----------
const CLE_ESSAIS = "cal-essais";
const CLE_CONNECTEE = "cal-connectee";
const CLE_OUVERTES = "cal-ouvertes";
const store = {
  get(k, defaut) { try { const v = localStorage.getItem(k); return v === null ? defaut : JSON.parse(v); } catch { return defaut; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navigation privée */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* rien */ } },
};

// ?reset dans l'adresse = on remet tout à zéro (pratique pour tester)
if (new URLSearchParams(location.search).has("reset")) {
  [CLE_ESSAIS, CLE_CONNECTEE, CLE_OUVERTES].forEach((k) => store.del(k));
}

// Ordre des cases dans la grille (mélangé, comme un vrai calendrier de l'Avent)
const ORDRE = [7, 14, 1, 20, 11, 3, 18, 9, 24, 5, 16, 12, 2, 22, 8, 19, 4, 13, 23, 10, 6, 17, 15, 21];

const MESSAGES_ERREUR = [
  "Miaou… non 🙀",
  "Raté ! Le chat te juge.",
  "Toujours pas…",
  "Essaie encore 🐾",
  "Le chat soupire très fort.",
  "Non non non…",
];

const CADENAS = `
<svg class="cadenas" viewBox="0 0 40 46" aria-hidden="true">
  <path d="M11 20 v-6 a9 9 0 0 1 18 0 v6" fill="none" stroke="#4A2C1A" stroke-width="4.5"/>
  <rect x="5" y="19" width="30" height="24" rx="7" fill="#F2C849" stroke="#4A2C1A" stroke-width="3"/>
  <g fill="#4A2C1A">
    <ellipse cx="20" cy="35" rx="5.2" ry="4.2"/>
    <circle cx="13.2" cy="28.5" r="2.3"/><circle cx="17.6" cy="25.6" r="2.3"/>
    <circle cx="22.4" cy="25.6" r="2.3"/><circle cx="26.8" cy="28.5" r="2.3"/>
  </g>
</svg>`;

// ---------- textes ----------
document.title = CONFIG.titre;
$("#titre-connexion").textContent = CONFIG.titre;
$("#message-connexion").textContent = CONFIG.messageConnexion;
$("#titre-calendrier").textContent = CONFIG.titre;
$("#sous-titre").textContent = CONFIG.sousTitre;

// ---------- connexion ----------
function afficherConnexion() {
  $("#ecran-calendrier").hidden = true;
  $("#ecran-connexion").hidden = false;
  majIndices(store.get(CLE_ESSAIS, 0), false);
}

function majIndices(essais, animer) {
  const ul = $("#indices");
  ul.replaceChildren();
  for (const ind of CONFIG.indices) {
    if (essais >= ind.apres) {
      const li = document.createElement("li");
      li.textContent = ind.texte.replace("{mdp}", CONFIG.motDePasse);
      if (animer && essais === ind.apres) li.classList.add("nouveau");
      ul.append(li);
    }
  }
}

$("#form-connexion").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = $("#identifiant").value.trim();
  const mdp = $("#mdp").value.trim();
  const chat = $("#chat");
  const msg = $("#message-erreur");

  if (!id || !mdp) {
    msg.textContent = "Il faut remplir les deux cases 😺";
    return;
  }

  const idOk = !CONFIG.identifiant || id.toLowerCase() === CONFIG.identifiant.toLowerCase();

  if (idOk && mdp === CONFIG.motDePasse) {
    chat.classList.remove("triste", "secoue");
    chat.classList.add("content");
    msg.textContent = "Bienvenue ❤️";
    msg.classList.add("succes");
    store.set(CLE_CONNECTEE, true);
    setTimeout(() => afficherCalendrier(true), 1300);
    return;
  }

  const essais = store.get(CLE_ESSAIS, 0) + 1;
  store.set(CLE_ESSAIS, essais);
  msg.classList.remove("succes");
  msg.textContent = !idOk
    ? "Hmm, cet identifiant ne me dit rien… 🐱"
    : MESSAGES_ERREUR[(essais - 1) % MESSAGES_ERREUR.length];

  chat.classList.add("triste");
  chat.classList.remove("secoue");
  void chat.getBoundingClientRect(); // relance l'animation
  chat.classList.add("secoue");
  clearTimeout(chat._t);
  chat._t = setTimeout(() => chat.classList.remove("triste"), 2500);

  $("#mdp").value = "";
  $("#mdp").focus();
  majIndices(essais, true);
});

// ---------- calendrier ----------
function afficherCalendrier(animer) {
  $("#ecran-connexion").hidden = true;
  $("#ecran-calendrier").hidden = false;
  construireGrille(animer);
  window.scrollTo(0, 0);
}

function construireGrille(animer) {
  const auj = aujourdhui();
  const ouvertes = new Set(store.get(CLE_OUVERTES, []));
  const grille = $("#grille");
  grille.replaceChildren();

  ORDRE.forEach((n, i) => {
    const ouvrable = estOuvrable(n, auj);
    const etat = !ouvrable ? "verrouillee" : ouvertes.has(n) ? "ouverte" : "ouvrable";
    const b = document.createElement("button");
    b.type = "button";
    b.className = `case c${i % 5} forme${n % 3} ${etat}`;
    b.dataset.n = n;
    b.setAttribute("aria-label", `${libelleDate(n)} — ${etat === "verrouillee" ? "verrouillée" : etat === "ouverte" ? "déjà ouverte" : "à ouvrir"}`);
    b.innerHTML = `
      <span class="porte">
        <span class="face avant"><span class="num">${n}</span>${ouvrable ? "" : CADENAS}</span>
        <span class="face arriere"><span class="num-petit">${n}</span>${CHAT_DODO}</span>
      </span>`;
    if (animer) { b.classList.add("entree"); b.style.animationDelay = `${i * 45}ms`; }
    b.addEventListener("click", () => clicCase(b, n));
    grille.append(b);
  });
}

function clicCase(b, n) {
  const auj = aujourdhui();
  if (!estOuvrable(n, auj)) {
    const j = joursRestants(n, auj);
    b.classList.remove("refus");
    void b.getBoundingClientRect();
    b.classList.add("refus");
    toast(`Patience… encore ${j} jour${j > 1 ? "s" : ""} 🐾`);
    return;
  }
  if (b.classList.contains("ouverte")) { ouvrirModale(n); return; }

  b.classList.remove("ouvrable");
  b.classList.add("ouverte");
  const ouvertes = new Set(store.get(CLE_OUVERTES, []));
  ouvertes.add(n);
  store.set(CLE_OUVERTES, [...ouvertes]);
  setTimeout(() => ouvrirModale(n), 750);
}

// ---------- fenêtre de contenu ----------
const modale = $("#modale");
const corps = $("#modale-corps");

async function ouvrirModale(n) {
  $("#modale-num").textContent = n;
  $("#modale-date").textContent = libelleDate(n);
  corps.replaceChildren();
  const chargement = document.createElement("p");
  chargement.className = "chargement";
  chargement.textContent = "Le chat va chercher ta surprise…";
  corps.append(chargement);
  if (!modale.open) modale.showModal();

  try {
    const data = await lireCase(n);
    afficherContenu(corps, data);
  } catch (err) {
    console.error(err);
    corps.replaceChildren();
    const p = document.createElement("p");
    p.className = "chargement";
    p.textContent = "Oups, le chat s'est pris les pattes dans le wifi. Réessaie dans un instant 🙀";
    corps.append(p);
  }
}

function fermerModale() {
  modale.close();
}
modale.querySelector(".fermer").addEventListener("click", fermerModale);
modale.addEventListener("click", (e) => { if (e.target === modale) fermerModale(); });
modale.addEventListener("close", () => corps.replaceChildren()); // coupe musique/vidéo

// ---------- divers ----------
let toastTimer;
function toast(texte) {
  const t = $("#toast");
  t.textContent = texte;
  t.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("visible"), 2200);
}

$("#deconnexion").addEventListener("click", () => {
  store.del(CLE_CONNECTEE);
  $("#chat").classList.remove("content", "triste", "secoue");
  $("#message-erreur").textContent = "";
  $("#form-connexion").reset();
  afficherConnexion();
});

// Rafraîchit les cases si la page reste ouverte au passage de minuit
let jourAffiche = aujourdhui();
setInterval(() => {
  const j = aujourdhui();
  if (j !== jourAffiche && !$("#ecran-calendrier").hidden) { jourAffiche = j; construireGrille(false); }
}, 60000);

// ---------- démarrage ----------
if (store.get(CLE_CONNECTEE, false)) afficherCalendrier(false);
else afficherConnexion();
