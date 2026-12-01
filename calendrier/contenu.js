// Affichage du contenu d'une case (utilisé par le calendrier ET par l'aperçu admin).

export const CHAT_DODO = `
<svg class="dodo" viewBox="0 0 66 44" aria-hidden="true">
  <path d="M10 34 q-8 -3 -3 -12" stroke="#DD6B2A" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="29" cy="31" rx="21" ry="10" fill="#DD6B2A" stroke="#4A2C1A" stroke-width="2.5"/>
  <path d="M39 22 L40 11 L47 18 Z M47 18 L54 11 L55 22 Z" fill="#DD6B2A" stroke="#4A2C1A" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="47" cy="27" r="9" fill="#DD6B2A" stroke="#4A2C1A" stroke-width="2.5"/>
  <path d="M42 27 q2 2 4 0 M48 27 q2 2 4 0" stroke="#4A2C1A" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <text x="55" y="12" font-family="Shrikhand, Georgia, serif" font-size="10" fill="#4A2C1A">z</text>
  <text x="61" y="5" font-family="Shrikhand, Georgia, serif" font-size="7" fill="#4A2C1A">z</text>
</svg>`;

export const estVide = (d) => !d || !(d.texte || d.image || d.lien || d.bon);

function urlEmbed(u) {
  let m = u.match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/);
  if (m) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, hauteur: m[1] === "track" ? 152 : 352 };
  m = u.match(/^https:\/\/(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=([\w-]{11})/)
    || u.match(/^https:\/\/youtu\.be\/([\w-]{11})/)
    || u.match(/^https:\/\/(?:www\.)?youtube\.com\/shorts\/([\w-]{11})/);
  if (m) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}`, video: true };
  return null;
}

const el = (tag, classe, texte) => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte != null) e.textContent = texte;
  return e;
};

export function afficherContenu(conteneur, data) {
  conteneur.replaceChildren();

  if (estVide(data)) {
    const p = el("div", "attente");
    p.innerHTML = CHAT_DODO;
    p.append(el("p", null, "Le chat prépare encore ta surprise… reviens un peu plus tard 🐾"));
    conteneur.append(p);
    return;
  }

  if (data.image && (/^data:image\/(png|jpe?g|webp|gif);base64,/.test(data.image) || data.image.startsWith("https://"))) {
    const img = el("img", "contenu-image");
    img.src = data.image;
    img.alt = "";
    conteneur.append(img);
  }

  if (data.texte) conteneur.append(el("p", "contenu-texte", data.texte));

  if (data.lien && data.lien.startsWith("https://")) {
    const embed = urlEmbed(data.lien);
    if (embed) {
      const wrap = el("div", embed.video ? "contenu-embed video" : "contenu-embed");
      const f = document.createElement("iframe");
      f.src = embed.src;
      if (embed.hauteur) f.height = embed.hauteur;
      f.loading = "lazy";
      f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      f.allowFullscreen = true;
      wrap.append(f);
      conteneur.append(wrap);
    } else {
      const a = el("a", "bouton bouton-lien", "Ouvrir le lien 🔗");
      a.href = data.lien;
      a.target = "_blank";
      a.rel = "noopener";
      conteneur.append(a);
    }
  }

  if (data.bon) {
    const bon = el("div", "contenu-bon");
    bon.append(el("span", "bon-label", "Bon pour"), el("strong", null, data.bon));
    conteneur.append(bon);
  }
}
