import { CONFIG } from "./config.js";
import { lireToutes, ecrireCase, supprimerCase, modeDemo } from "./data.js";
import { aujourdhui, estOuvrable, dateCase, libelleDate } from "./dates.js";
import { afficherContenu, estVide } from "./contenu.js";

const $ = (s) => document.querySelector(s);
let contenus = {};
let caseCourante = null;
let imageCourante = "";

// ---------- connexion admin ----------
function entrer() {
  $("#admin-connexion").hidden = true;
  $("#admin-panneau").hidden = false;
  charger();
}
try { if (sessionStorage.getItem("cal-admin") === "1") entrer(); } catch { /* rien */ }

$("#form-admin").addEventListener("submit", (e) => {
  e.preventDefault();
  if ($("#mdp-admin").value === CONFIG.motDePasseAdmin) {
    try { sessionStorage.setItem("cal-admin", "1"); } catch { /* rien */ }
    entrer();
  } else {
    $("#erreur-admin").textContent = "Mauvais mot de passe.";
  }
});

// ---------- chargement + liste ----------
async function charger() {
  if (modeDemo) {
    const b = $("#bandeau-mode");
    b.hidden = false;
    b.classList.add("demo");
    b.textContent = "Mode démo : Firebase n'est pas encore configuré dans config.js. Ce que tu enregistres reste uniquement dans ce navigateur. Parfait pour tester, mais elle ne le verra pas.";
  }
  $("#bandeau-info").textContent = "Chargement des cases…";
  try {
    contenus = await lireToutes();
    afficherInfo();
  } catch (err) {
    console.error(err);
    const b = $("#bandeau-info");
    b.classList.add("erreur");
    b.textContent = "Impossible de lire Firebase. Vérifie la config dans config.js et les règles Firestore (voir GUIDE.md). Détail : " + err.message;
  }
  afficherListe();
}

function afficherInfo() {
  const auj = aujourdhui();
  let pretes = 0, aRemplir = [];
  for (let n = 1; n <= 24; n++) {
    if (!estVide(contenus[n])) pretes++;
    else if (estOuvrable(n, auj)) aRemplir.push(n);
  }
  const b = $("#bandeau-info");
  b.classList.remove("erreur");
  b.textContent = `${pretes}/24 cases prêtes.` + (aRemplir.length
    ? ` ⚠️ Déjà ouvrables mais vides : ${aRemplir.join(", ")}.`
    : " Aucune case ouvrable n'est vide 👌");
}

function afficherListe() {
  const auj = aujourdhui();
  const liste = $("#liste");
  liste.replaceChildren();
  for (let n = 1; n <= 24; n++) {
    const d = contenus[n];
    const vide = estVide(d);
    const ouvrable = estOuvrable(n, auj);
    const t = document.createElement("button");
    t.type = "button";
    t.className = "tuile" + (dateCase(n) === auj ? " aujourdhui" : "");

    const num = document.createElement("span"); num.className = "tuile-num"; num.textContent = n;
    const date = document.createElement("span"); date.className = "tuile-date";
    date.textContent = libelleDate(n) + (dateCase(n) === auj ? " · aujourd'hui" : ouvrable ? " · ouverte" : "");
    const badge = document.createElement("span");
    badge.className = "badge " + (!vide ? "prete" : ouvrable ? "alerte" : "vide");
    badge.textContent = !vide ? "prête ✓" : ouvrable ? "vide ⚠️" : "vide";
    const icones = document.createElement("span"); icones.className = "tuile-icones";
    if (d) icones.textContent = [d.texte && "📝", d.image && "🖼️", d.lien && "🎵", d.bon && "🎟️"].filter(Boolean).join(" ");

    t.append(num, date, badge, icones);
    t.addEventListener("click", () => ouvrirEditeur(n));
    liste.append(t);
  }
}

// ---------- éditeur ----------
const editeur = $("#editeur");

function ouvrirEditeur(n) {
  caseCourante = n;
  const d = contenus[n] || {};
  $("#ed-num").textContent = n;
  $("#ed-date").textContent = libelleDate(n);
  $("#ed-texte").value = d.texte || "";
  $("#ed-lien").value = d.lien || "";
  $("#ed-bon").value = d.bon || "";
  $("#ed-image").value = "";
  $("#ed-erreur").textContent = "";
  $("#ed-apercu").hidden = true;
  $("#ed-apercu-corps").replaceChildren();
  imageCourante = d.image || "";
  majImage();
  editeur.showModal();
}

function majImage() {
  const img = $("#ed-image-apercu");
  img.hidden = !imageCourante;
  $("#ed-image-suppr").hidden = !imageCourante;
  if (imageCourante) img.src = imageCourante; else img.removeAttribute("src");
}

function valeurs() {
  return {
    texte: $("#ed-texte").value.trim(),
    image: imageCourante,
    lien: $("#ed-lien").value.trim(),
    bon: $("#ed-bon").value.trim(),
  };
}

$("#ed-image").addEventListener("change", async (e) => {
  const fichier = e.target.files[0];
  if (!fichier) return;
  $("#ed-erreur").textContent = "Réduction de la photo…";
  try {
    imageCourante = await reduireImage(fichier);
    $("#ed-erreur").textContent = "";
    majImage();
  } catch (err) {
    console.error(err);
    $("#ed-erreur").textContent = "Impossible de lire cette image (format HEIC d'iPhone ? essaie en JPG ou en capture d'écran).";
  }
});

$("#ed-image-suppr").addEventListener("click", () => { imageCourante = ""; $("#ed-image").value = ""; majImage(); });

$("#ed-apercu-btn").addEventListener("click", () => {
  const zone = $("#ed-apercu");
  zone.hidden = false;
  afficherContenu($("#ed-apercu-corps"), valeurs());
  zone.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

$("#form-case").addEventListener("submit", async (e) => {
  e.preventDefault();
  const d = valeurs();
  const err = $("#ed-erreur");
  if (d.lien && !d.lien.startsWith("https://")) { err.textContent = "Le lien doit commencer par https://"; return; }
  err.textContent = "Enregistrement…";
  try {
    if (estVide(d)) { await supprimerCase(caseCourante); delete contenus[caseCourante]; }
    else {
      const data = { ...d, majLe: new Date().toISOString() };
      await ecrireCase(caseCourante, data);
      contenus[caseCourante] = data;
    }
    err.textContent = "";
    editeur.close();
    afficherListe();
    afficherInfo();
    toast(`Case ${caseCourante} enregistrée ✓`);
  } catch (ex) {
    console.error(ex);
    err.textContent = "Échec de l'enregistrement : " + ex.message;
  }
});

$("#ed-vider").addEventListener("click", async () => {
  if (!confirm(`Vider complètement la case ${caseCourante} ?`)) return;
  try {
    await supprimerCase(caseCourante);
    delete contenus[caseCourante];
    editeur.close();
    afficherListe();
    afficherInfo();
    toast(`Case ${caseCourante} vidée`);
  } catch (ex) {
    $("#ed-erreur").textContent = "Échec : " + ex.message;
  }
});

editeur.querySelector(".fermer").addEventListener("click", () => editeur.close());
editeur.addEventListener("close", () => $("#ed-apercu-corps").replaceChildren());

// ---------- outils ----------
async function reduireImage(fichier, max = 1200) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = ko;
      i.src = url;
    });
    const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * r);
    c.height = Math.round(img.naturalHeight * r);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#F7EAD0";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    let q = 0.82;
    let data = c.toDataURL("image/jpeg", q);
    while (data.length > 650000 && q > 0.35) { q -= 0.1; data = c.toDataURL("image/jpeg", q); }
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

let toastTimer;
function toast(texte) {
  const t = $("#toast");
  t.textContent = texte;
  t.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("visible"), 2200);
}
