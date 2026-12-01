import { CONFIG } from "./config.js";

// Date du jour à Paris au format "AAAA-MM-JJ".
// Astuce de test : ajouter ?simu=10 à l'adresse pour faire comme si on était le 10 décembre.
export function aujourdhui() {
  const simu = new URLSearchParams(location.search).get("simu");
  if (simu && /^\d{1,2}$/.test(simu)) return `${CONFIG.annee}-12-${simu.padStart(2, "0")}`;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const v = (t) => parts.find((p) => p.type === t).value;
  return `${v("year")}-${v("month")}-${v("day")}`;
}

export const dateCase = (n) => `${CONFIG.annee}-12-${String(n).padStart(2, "0")}`;

export const estOuvrable = (n, auj = aujourdhui()) => auj >= dateCase(n);

export function joursRestants(n, auj = aujourdhui()) {
  const a = new Date(auj + "T12:00:00Z");
  const b = new Date(dateCase(n) + "T12:00:00Z");
  return Math.round((b - a) / 86400000);
}

export const libelleDate = (n) => (n === 1 ? "1er décembre" : `${n} décembre`);
