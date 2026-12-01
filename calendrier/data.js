// Accès au contenu des cases : Firebase Firestore, ou mode démo (localStorage).
import { CONFIG } from "./config.js";

export const modeDemo = !CONFIG.firebase.apiKey || CONFIG.firebase.apiKey.startsWith("A_REMPLIR");

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
let connexion = null;

function firestore() {
  if (!connexion) {
    connexion = (async () => {
      const { initializeApp } = await import(SDK + "firebase-app.js");
      const fs = await import(SDK + "firebase-firestore.js");
      const app = initializeApp(CONFIG.firebase);
      return { fs, db: fs.getFirestore(app) };
    })();
    connexion.catch(() => { connexion = null; });
  }
  return connexion;
}

const avecDelai = (promesse, ms = 12000) =>
  Promise.race([promesse, new Promise((_, rej) => setTimeout(() => rej(new Error("Délai dépassé")), ms))]);

const CLE_DEMO = (n) => "cal-demo-case-" + n;

export async function lireCase(n) {
  if (modeDemo) {
    try { const brut = localStorage.getItem(CLE_DEMO(n)); return brut ? JSON.parse(brut) : null; }
    catch { return null; }
  }
  return avecDelai((async () => {
    const { fs, db } = await firestore();
    const snap = await fs.getDoc(fs.doc(db, "cases", String(n)));
    return snap.exists() ? snap.data() : null;
  })());
}

export async function lireToutes() {
  const resultat = {};
  if (modeDemo) {
    for (let n = 1; n <= 24; n++) { const d = await lireCase(n); if (d) resultat[n] = d; }
    return resultat;
  }
  return avecDelai((async () => {
    const { fs, db } = await firestore();
    const snap = await fs.getDocs(fs.collection(db, "cases"));
    snap.forEach((doc) => { resultat[Number(doc.id)] = doc.data(); });
    return resultat;
  })());
}

export async function ecrireCase(n, data) {
  if (modeDemo) {
    localStorage.setItem(CLE_DEMO(n), JSON.stringify(data)); // peut lever une erreur si trop gros
    return;
  }
  return avecDelai((async () => {
    const { fs, db } = await firestore();
    await fs.setDoc(fs.doc(db, "cases", String(n)), data);
  })());
}

export async function supprimerCase(n) {
  if (modeDemo) { localStorage.removeItem(CLE_DEMO(n)); return; }
  return avecDelai((async () => {
    const { fs, db } = await firestore();
    await fs.deleteDoc(fs.doc(db, "cases", String(n)));
  })());
}
