// =====================================================================
//  BOUTIQUE : photos des modèles et des tissus, et « Proposer aux clients » (WhatsApp),
//  comme dans l'application Carnet IA (ArticlesBoutique.kt, PartageBoutique.kt, Boutique.texteProposition).
//  Les photos sont rangées avec les photos du compte (photos/{nom}) : l'application les retrouve.
// =====================================================================
(function () {
"use strict";
const fcfaB = (n) => fcfa(n).replace(/ F$/, " FCFA");

// ----- la galerie d'une fiche (modèle ou tissu) -----
function galerie(objet, zone) {
  if (!Array.isArray(objet.photos)) objet.photos = [];
  const dessiner = () => {
    zone.innerHTML = `<p class="doux" style="margin:0 0 4px">Photos (${objet.photos.length}) — la première est envoyée aux clients</p>
      <div class="galerie">${objet.photos.map((p, i) => `<div class="vig"><img class="cache" alt="Photo ${i + 1}" data-photo="${esc(p)}"><button class="btn petit" data-supb="${i}" aria-label="Retirer la photo">✕</button>${i ? `<button class="btn petit" style="top:auto;bottom:4px" data-premb="${i}" aria-label="Mettre en premier">⭐</button>` : ""}</div>`).join("") || '<p class="doux" style="margin:4px 0">Aucune photo.</p>'}</div>
      <button class="btn" id="addPB">📷 + Ajouter des photos</button><input type="file" id="fichPB" accept="image/*" multiple class="cache"><div id="msgPB" class="doux" aria-live="polite"></div>`;
    chargerPhotos(zone);
    zone.querySelectorAll("[data-supb]").forEach((b) => b.onclick = () => { objet.photos.splice(+b.dataset.supb, 1); dessiner(); });
    zone.querySelectorAll("[data-premb]").forEach((b) => b.onclick = () => { const [p] = objet.photos.splice(+b.dataset.premb, 1); objet.photos.unshift(p); dessiner(); });
    $("#addPB").onclick = () => $("#fichPB").click();
    $("#fichPB").onchange = async () => {
      const f = [...$("#fichPB").files], msg = $("#msgPB");
      for (const [i, x] of f.entries()) { msg.textContent = `Envoi de la photo ${i + 1} sur ${f.length}…`; try { objet.photos.push(await envoyerPhoto(x)); } catch (e) { msg.textContent = "Une photo n'a pas pu être envoyée. Vérifiez Internet."; return; } }
      dessiner(); const m = $("#msgPB"); if (m) m.textContent = "Photo ajoutée. Touchez « Enregistrer » pour la garder.";
    };
  };
  dessiner();
}

// ----- le texte envoyé (Boutique.texteProposition) -----
function texteProposition(nomClient, articles, tissus) {
  let s = nomClient ? `Bonjour ${nomClient},\n\n` : "Bonjour,\n\n";
  if (articles.length) {
    s += articles.length > 1 ? "Voici nos modèles disponibles :\n" : "Voici notre modèle disponible :\n";
    articles.forEach((a) => {
      s += `\n• ${a.nom} — ${fcfaB(a.prix)}`;
      if ((a.tailles || []).length) s += `\n   Tailles : ${a.tailles.join(", ")}`;
      if ((a.couleurs || []).length) s += `\n   Couleurs : ${a.couleurs.join(", ")}`;
      if ((a.description || "").trim()) s += `\n   ${a.description.trim().slice(0, 160)}`;
    });
    s += "\n";
  }
  if (tissus.length) {
    if (articles.length) s += "\n";
    s += tissus.length > 1 ? "Nos tissus disponibles :\n" : "Notre tissu disponible :\n";
    tissus.forEach((t) => {
      s += `\n• ${t.nom}`; const g = [t.type, t.couleur].filter(Boolean).join(", "); if (g) s += ` (${g})`;
      s += ` — ${fcfaB(t.prixMetre)} le mètre`; if ((t.description || "").trim()) s += `\n   ${t.description.trim().slice(0, 160)}`;
    });
    s += "\n";
  }
  s += "\nPour commander, répondez simplement à ce message.";
  const at = E.atelier || {}; if (at.nom) s += "\n" + at.nom; if (at.telephone) s += "\n" + at.telephone;
  return s;
}
// Identifiants.telephone : chiffres seulement, sans « 00 », +223 devant un numéro malien à 8 chiffres
const international = (t) => { let c = String(t || "").replace(/\D/g, ""); if (c.startsWith("00")) c = c.slice(2); if (c.length === 8) c = "223" + c; return c; };

async function fichiersPhotos(articles, tissus) {
  const noms = [...articles, ...tissus].map((x) => (x.photos || [])[0]).filter(Boolean).slice(0, 10), fichiers = [];
  for (const [i, p] of noms.entries()) {
    try { const nom = String(p).split("/").pop(), b64 = await lireMedia(nom); if (!b64) continue;
      const octets = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); fichiers.push(new File([octets], `modele_${i + 1}.jpg`, { type: "image/jpeg" })); } catch (e) {}
  }
  return fichiers;
}
async function noterEnvoi(d, articles, tissus) {
  const e = { id: uuid(), quand: Date.now(), clientId: d.clientId || "", nom: d.groupe ? "Partage à plusieurs (choisis dans WhatsApp)" : (d.nom || ""), telephone: d.telephone || "", articles: [...articles.map((a) => a.nom), ...tissus.map((t) => `${t.nom} (tissu)`)], canal: "whatsapp", etat: "WhatsApp ouvert" };
  try { await API.ecrire("boutique_envois", e.id, e); } catch (x) {}
}

// ----- l'écran « Proposer aux clients » -----
function ecranProposer(ids) {
  const choisis = new Set(ids || []), ouverts = new Set();
  let mot = "", message = "";
  const selection = () => ({ articles: B.articles.filter((a) => choisis.has(a.id)), tissus: B.tissus.filter((t) => choisis.has("t:" + t.id)) });
  const peutPartagerFichiers = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array([255, 216, 255])], "x.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; } };
  async function partager(d, avecPhotos) {
    const { articles, tissus } = selection();
    if (!articles.length && !tissus.length) { message = "Choisissez d'abord au moins un modèle ou un tissu."; return dessiner(); }
    const texte = texteProposition(d.nom || "", articles, tissus), num = international(d.telephone);
    if (avecPhotos) {
      const fichiers = await fichiersPhotos(articles, tissus);
      if (fichiers.length && peutPartagerFichiers()) {
        try { await navigator.share({ files: fichiers, text: texte }); } catch (e) { if (e && e.name === "AbortError") return; message = "Le partage n'a pas pu s'ouvrir sur cet appareil."; return dessiner(); }
        if (d.cle) ouverts.add(d.cle); await noterEnvoi(d, articles, tissus); message = d.nom ? `Choisissez la conversation de ${d.nom} dans WhatsApp.` : ""; return dessiner();
      }
      if (!fichiers.length) message = "Ces modèles n'ont pas encore de photo : seul le texte est envoyé.";
      else message = "Ce navigateur ne sait pas joindre les photos : seul le texte est envoyé. Sur un téléphone Android, ouvrez le site dans Chrome.";
    }
    const lien = num.length >= 9 ? `https://wa.me/${num}?text=${encodeURIComponent(texte)}` : `https://wa.me/?text=${encodeURIComponent(texte)}`;
    window.open(lien, "_blank", "noopener");
    if (d.cle) ouverts.add(d.cle); await noterEnvoi(d, articles, tissus); dessiner();
  }
  function dessiner() {
    const { articles, tissus } = selection(), q = mot.trim().toLowerCase();
    const clients = E.clients.filter((c) => c.telephone && (!q || c.nom.toLowerCase().includes(q) || String(c.telephone).includes(q))).slice(0, 80);
    const fichiersOk = peutPartagerFichiers();
    ecran(`<div class="carte"><h3>Proposé : ${articles.length} modèle(s), ${tissus.length} tissu(s)</h3><p class="doux">Touchez pour choisir ce que vous proposez.</p>
        <div class="liste">${B.articles.map((a) => `<label class="caseLigne"><input type="checkbox" data-ch="${esc(a.id)}" ${choisis.has(a.id) ? "checked" : ""}> <img class="vignette cache" alt="" data-photo="${esc((a.photos || [])[0] || "")}"> ${esc(a.nom)} · ${fcfa(a.prix)}</label>`).join("")}
        ${B.tissus.map((t) => `<label class="caseLigne"><input type="checkbox" data-ch="t:${esc(t.id)}" ${choisis.has("t:" + t.id) ? "checked" : ""}> <img class="vignette cache" alt="" data-photo="${esc((t.photos || [])[0] || "")}"> 🧵 ${esc(t.nom)} · ${fcfa(t.prixMetre)} le mètre</label>`).join("")}</div></div>
      <div class="carte"><h3>📣 Partager à plusieurs</h3><p class="doux">WhatsApp s'ouvre avec ${fichiersOk ? "les photos et le texte" : "le texte"} : c'est vous qui choisissez les conversations, puis touchez « Envoyer ».</p>
        <button class="btn principal" id="prPlusieurs" data-ab="partager">📤 Partager à plusieurs</button></div>
      <div class="carte"><h3>👥 Vos clients</h3><p class="doux">Un par un : WhatsApp s'ouvre, c'est vous qui envoyez. ${fichiersOk ? "« Avec photos » joint la photo de chaque modèle ; « Texte » ouvre directement la conversation du client." : "Ce navigateur n'envoie que le texte."}</p>
        <input id="prCherche" placeholder="Chercher un client (nom ou numéro)" value="${esc(mot)}" aria-label="Chercher un client">
        <div class="liste" style="margin-top:8px">${clients.map((c) => `<div class="client" style="cursor:default"><span>${ouverts.has(c.id) ? "✔ " : ""}<b>${esc(c.nom)}</b><br><span class="doux">${esc(c.telephone)}</span></span>
          <span class="rangee" style="flex:0 0 auto">${fichiersOk ? `<button class="btn petit" data-ph="${esc(c.id)}">🖼 Avec photos</button>` : ""}<button class="btn petit" data-tx="${esc(c.id)}">💬 Texte</button></span></div>`).join("") || '<p class="doux">Aucun client avec un numéro de téléphone.</p>'}</div></div>
      <div class="carte"><h3>➕ Un autre numéro</h3><label for="prNom">Nom (facultatif)</label><input id="prNom"><label for="prTel">Téléphone</label><input id="prTel" inputmode="tel">
        <div class="rangee">${fichiersOk ? '<button class="btn" id="prAutreP">🖼 Avec photos</button>' : ""}<button class="btn" id="prAutreT">💬 Texte</button></div></div>
      ${message ? `<div class="bandeau">${esc(message)}</div>` : ""}
      <p class="doux">WhatsApp s'ouvre avec le message prêt : c'est vous qui appuyez sur « Envoyer ». Chaque proposition est notée dans l'historique de la boutique.</p>`);
    chargerPhotos(); CARNET_PLUS3.contactsProposer();
    document.querySelectorAll("[data-ch]").forEach((c) => c.onchange = () => { if (c.checked) choisis.add(c.dataset.ch); else choisis.delete(c.dataset.ch); message = ""; dessiner(); });
    $("#prCherche").oninput = (ev) => { mot = ev.target.value; const pos = ev.target.selectionStart; dessiner(); const i = $("#prCherche"); i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) {} };
    const dest = (id) => { const c = E.clients.find((x) => x.id === id); return { clientId: c.id, nom: c.nom, telephone: c.telephone, cle: c.id }; };
    document.querySelectorAll("[data-ph]").forEach((b) => b.onclick = () => partager(dest(b.dataset.ph), true));
    document.querySelectorAll("[data-tx]").forEach((b) => b.onclick = () => partager(dest(b.dataset.tx), false));
    $("#prPlusieurs").onclick = () => partager({ nom: "", telephone: "", clientId: "", cle: "" , groupe: true }, true).then(() => {});
    const autre = (photos) => { const tel = $("#prTel").value.trim(); if (international(tel).length < 9) { message = "Numéro de téléphone incorrect."; return dessiner(); } partager({ clientId: "", nom: $("#prNom").value.trim(), telephone: tel, cle: "tel:" + international(tel) }, photos); };
    if ($("#prAutreP")) $("#prAutreP").onclick = () => autre(true);
    $("#prAutreT").onclick = () => autre(false);
  }
  avecCarnet(async () => { if (!B.charge) { try { await chargerBoutique(); } catch (e) {} } dessiner(); });
}

window.BOUTIQUE_PLUS = { galerie, ecranProposer, texteProposition };
})();
