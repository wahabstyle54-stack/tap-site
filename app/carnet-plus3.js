// =====================================================================
//  LES TROIS DERNIÈRES PARTIES (comme l'application Carnet IA) :
//  1. Travailler dans l'atelier d'un autre (assistant) et changer d'atelier (Session.kt, Sauvegarde.kt « option B »),
//     avec le journal de ce que fait l'assistant (Journal.kt).
//  2. Supprimer mon compte (Suppression.kt).
//  3. Ce que le téléphone faisait : contacts du téléphone (Proposer aux clients), modèles reçus (PartageScreen.kt).
// =====================================================================
(function () {
"use strict";
const msgZ = (z, t, ok) => { if (!z) return; z.textContent = t || ""; z.className = t ? ("bandeau" + (ok ? "" : " erreur")) : "cache"; };

// =========================== 1. L'ATELIER OUVERT ET LE RÔLE ===========================
// E.atelierOuvert : l'atelier d'un autre (null = le sien). E.role : "proprietaire", "assistant". E.acces : { nom, peutPayer }.
const CONFIDENTIELLES = ["tarifs", "depenses", "categories_depenses"];
const estAssistant = () => E.role === "assistant";
const peutPayer = () => !estAssistant() || !!(E.acces && E.acces.peutPayer);
async function mesAteliersAssistant() {
  const l = [];
  try { const r = await db.collection("membres").doc(E.uid).collection("ateliers").get(); r.docs.forEach((d) => { const x = d.data(); if (x.role === "assistant") l.push({ atelier: x.atelier || d.id, nomAtelier: x.nomAtelier || "", nom: x.nom || "", employeId: x.employeId || "" }); }); } catch (e) {}
  return l;
}
async function ouvrirAtelier(a) {
  ecran('<div class="charge">Ouverture de l\'atelier…</div>');
  if (a) {
    let acc = null;
    try { const f = await db.collection("ateliers").doc(a.atelier).collection("acces").doc(E.uid).get(); acc = f.exists ? f.data() : null; } catch (e) {}
    if (!acc) { ecran(`<div class="carte"><h3>Accès retiré</h3><p>Le propriétaire de l'atelier a retiré votre accès.</p><p class="doux">Pour un nouvel accès, demandez un nouveau code au propriétaire, puis entrez-le dans ☰ → Rejoindre un atelier.</p></div>`); try { await db.collection("membres").doc(E.uid).collection("ateliers").doc(a.atelier).delete(); } catch (e) {} stocker.ecrire("atelierOuvert", null); E.atelierOuvert = null; E.role = "proprietaire"; return; }
    E.atelierOuvert = a.atelier; E.role = "assistant"; E.acces = { nom: acc.nom || a.nom, peutPayer: acc.peutPayer === true, nomAtelier: a.nomAtelier };
  } else { E.atelierOuvert = null; E.role = "proprietaire"; E.acces = null; }
  stocker.ecrire("atelierOuvert", E.atelierOuvert ? { atelier: E.atelierOuvert, nomAtelier: (E.acces || {}).nomAtelier || "", nom: (E.acces || {}).nom || "" } : null);
  C.charge = false; if (window.B) B.charge = false;
  try { await API.chargerTout(); } catch (e) { ecran('<div class="bandeau erreur">L\'atelier n\'a pas pu être lu. Vérifiez Internet.</div>'); return; }
  if (estAssistant() && !carnetAbonne()) { ecran(`<div class="carte"><h3>Atelier en pause</h3><p>L'abonnement de l'atelier est terminé. Il rouvrira dès que le propriétaire aura renouvelé son abonnement.</p></div><button class="btn" id="aMien">🏠 Ouvrir mon propre atelier</button>`); $("#aMien").onclick = () => ouvrirAtelier(null); return; }
  E.pile = []; aller(page(ecranEspaceCarnet, "Carnet IA"), "Carnet IA");
}
async function ecranChangerAtelier() {
  ecran('<div class="charge">Lecture de vos ateliers…</div>');
  const l = await mesAteliersAssistant();
  ecran(`<div class="carte"><h3>🔄 Changer d'atelier</h3><p class="doux">Les données de chaque atelier restent séparées.</p>
    <div class="liste"><div class="client" data-at="" role="button" tabindex="0"><span><b>🏠 Mon propre atelier</b><br><span class="doux">Propriétaire</span></span>${!E.atelierOuvert ? "<b>✔</b>" : ""}</div>
    ${l.map((a, i) => `<div class="client" data-at="${i}" role="button" tabindex="0"><span><b>${esc(a.nomAtelier || "Atelier")}</b><br><span class="doux">Assistant · ${esc(a.nom)}</span></span>${E.atelierOuvert === a.atelier ? "<b>✔</b>" : ""}</div>`).join("")}</div>
    ${l.length ? "" : '<p class="doux">Vous n\'êtes assistant dans aucun autre atelier. Un patron peut vous donner un code : ☰ → Rejoindre un atelier.</p>'}
    <p class="doux">Pour un atelier où vous êtes employé, ouvrez ☰ → Espace employé.</p></div>`);
  document.querySelectorAll("[data-at]").forEach((el) => el.onclick = () => ouvrirAtelier(el.dataset.at === "" ? null : l[+el.dataset.at]));
}
// au démarrage : rouvrir le dernier atelier choisi (comme l'application)
async function avantChargement() {
  const a = stocker.lire("atelierOuvert", null);
  if (!a || !a.atelier || a.atelier === E.uid) { E.atelierOuvert = null; E.role = "proprietaire"; E.acces = null; return; }
  try {
    const f = await db.collection("ateliers").doc(a.atelier).collection("acces").doc(E.uid).get();
    if (f.exists && f.data().role === "assistant") { E.atelierOuvert = a.atelier; E.role = "assistant"; E.acces = { nom: f.data().nom || a.nom, peutPayer: f.data().peutPayer === true, nomAtelier: a.nomAtelier }; return; }
  } catch (e) {}
  stocker.ecrire("atelierOuvert", null); E.atelierOuvert = null; E.role = "proprietaire"; E.acces = null;
}
// ce que l'assistant ne voit pas ou ne change pas (Session.peutLire / peutEcrire)
function limiterEspace() {
  if (!estAssistant()) return;
  ["stats", "depC", "regC"].forEach((id) => { const t = document.getElementById(id); if (t) t.remove(); });
  const e = $("#ecran .espace"); if (e && !$("#bandeauAss")) e.insertAdjacentHTML("afterbegin", `<div class="bandeau" id="bandeauAss">🧑‍💼 Assistant de l'atelier « ${esc((E.acces && E.acces.nomAtelier) || (E.atelier && E.atelier.nom) || "")} » — ☰ → Changer d'atelier pour revenir au vôtre.</div>`);
}
function limiterBoutique() {
  if (!estAssistant()) return;
  const b = document.querySelector('[data-ob="argent"]'); if (b) b.remove();
  ["aCout", "tCm"].forEach((id) => { const i = document.getElementById(id); if (i) { const c = i.closest(".ch"); if (c) c.classList.add("cache"); } });
}
function limiterPersonnel() {
  if (!estAssistant()) return;
  const ok = $("#ok"); if (ok && $("#mp")) { ok.remove(); document.querySelectorAll("#nom,#tel,#mp,#mt").forEach((x) => x.disabled = true); }
  const s = $("#sup"); if (s) s.remove(); const a = $("#accesEmp"); if (a) a.remove();
  if (!peutPayer()) document.querySelectorAll("[data-sp],#pOk,#pMont").forEach((x) => { const c = x.closest(".carte") || x; if (/Paiement|Payer|paiement/.test(c.textContent)) x.remove(); });
}
// le journal : ce que l'assistant a fait (liste « journal » : { id, quand, qui, texte })
function phraseJournal(liste, o, supprime) {
  const verbe = supprime ? "supprimé" : "enregistré";
  switch (liste) {
    case "clients": return `Client ${verbe} : ${o.nom || ""}`;
    case "fiches": return `Mesures ${supprime ? "supprimées" : "enregistrées"} : ${(E.clients.find((c) => c.id === o.id) || {}).nom || ""}`;
    case "commandes": return `Commande N° ${o.numero || ""} ${supprime ? "supprimée" : "enregistrée"} : ${o.nom || ""}`;
    case "versements": return `Paiement ${verbe} : ${fcfa(o.montant)}`;
    case "rendez_vous": return `Rendez-vous ${verbe} : ${o.titre || ""}`;
    case "travaux": return `Travail ${verbe} : ${o.description || ""}`;
    case "paiements": return `Paiement d'employé ${verbe} : ${fcfa(o.montant)}`;
    case "boutique_commandes": return `Vente N° ${o.numero || ""} ${supprime ? "supprimée" : "enregistrée"} : ${o.clientNom || ""}`;
    default: return `${liste.replace(/_/g, " ")} : ${o.nom || o.libelle || o.id} (${verbe})`;
  }
}
async function noterJournal(liste, o, supprime) {
  if (!estAssistant() || liste === "journal" || liste === "etat" || !o) return;
  const j = { id: uuid(), quand: Date.now(), qui: (E.acces && E.acces.nom) || "Assistant", texte: phraseJournal(liste, o, supprime) + " (site)" };
  const r = API.racine(), now = firebase.firestore.FieldValue.serverTimestamp();
  try { await r.collection("journal").doc(j.id).set({ j: JSON.stringify(j), m: now }); } catch (e) {}
}

// =========================== 2. SUPPRIMER MON COMPTE (Suppression.kt) ===========================
const LISTES = ["clients", "fiches", "commandes", "versements", "rendez_vous", "employes", "travaux", "tarifs", "paiements", "depenses", "categories_depenses", "preparations", "modeles_recus", "journal",
  "boutique_articles", "boutique_commandes", "boutique_stock", "boutique_depenses", "boutique_envois", "boutique_consentements", "boutique_tissus", "boutique_demandes", "reglages", "etat"];
async function effacerCollection(col, page, suivi) {
  for (let tours = 0; tours < 2000; tours++) {
    const lot = await col.limit(page).get(); if (lot.empty || !lot.docs.length) return;
    const p = db.batch(); lot.docs.forEach((d) => p.delete(d.ref)); await p.commit(); if (suivi) suivi();
  }
}
function ecranSupprimerCompte() {
  ecran(`<div class="carte"><h3>🗑 Supprimer mon compte</h3>
    <p>Seront effacés définitivement, en ligne :</p><p>• clients, mesures, commandes, agenda<br>• photos et vocaux<br>• personnel, paiements, dépenses<br>• la boutique<br>• les accès de vos employés et de votre assistant</p>
    <p class="doux">Si vous travaillez dans l'atelier d'un autre, vous le quittez : les données de cet atelier ne sont pas touchées, elles appartiennent au propriétaire.</p>
    <p class="doux">⚠ Un abonnement par carte n'est pas arrêté : annulez-le dans Google Play → Abonnements.</p>
    <label for="supMot">Pour confirmer, écrivez SUPPRIMER :</label><input id="supMot" autocapitalize="characters">
    <div id="supMsg" class="cache"></div><button class="btn" id="supOk" style="background:#b71c1c;color:#fff">Supprimer définitivement</button></div>`);
  $("#supOk").onclick = async () => {
    if ($("#supMot").value.trim().toUpperCase() !== "SUPPRIMER") return msgZ($("#supMsg"), "Écrivez SUPPRIMER pour confirmer.");
    const uid = E.uid, b = $("#supOk"); b.disabled = true;
    const etape = (t) => { b.textContent = t; };
    try {
      etape("Suppression en cours…");
      const prof = await db.collection("utilisateurs").doc(uid).get().catch(() => null), tel = prof && prof.exists ? prof.get("telephone") || "" : "";
      const proprietaire = await db.collection("abonnements").doc(uid).get().then((d) => d.exists).catch(() => true);
      // les ateliers rejoints : on les quitte
      const rej = await db.collection("membres").doc(uid).collection("ateliers").get().catch(() => ({ docs: [] }));
      for (const d of rej.docs) { const at = d.get("atelier") || d.id; if (at === uid) continue; const p = db.batch(); p.delete(db.collection("ateliers").doc(at).collection("acces").doc(uid)); p.delete(d.ref); await p.commit().catch(() => {}); }
      if (proprietaire) {
        const racineAt = db.collection("ateliers").doc(uid);
        const acc = await racineAt.collection("acces").get().catch(() => ({ docs: [] }));
        for (const m of acc.docs) { const p = db.batch(); p.delete(db.collection("membres").doc(m.id).collection("ateliers").doc(uid)); p.delete(m.ref); await p.commit().catch(() => {}); }
        const emps = await racineAt.collection("employes").get().catch(() => ({ docs: [] }));
        for (const e of emps.docs) { await effacerCollection(e.ref.collection("confies"), 100); await effacerCollection(e.ref.collection("declarations"), 100); await e.ref.delete().catch(() => {}); }
        await effacerCollection(racineAt.collection("etat"), 100).catch(() => {});
        const codes = await db.collection("codes").where("atelier", "==", uid).get().catch(() => ({ docs: [] }));
        for (const c of codes.docs) await c.ref.delete().catch(() => {});
      }
      await db.collection("membres").doc(uid).delete().catch(() => {});
      const r = db.collection("utilisateurs").doc(uid);
      for (const [i, l] of LISTES.entries()) { etape(`Suppression en cours… (${i + 1}/${LISTES.length + 1})`); await effacerCollection(r.collection(l), 200); }
      etape("Suppression des photos…"); await effacerCollection(r.collection("photos"), 5);
      await r.delete();
      if (tel) { const idf = db.collection("identifiants").doc(tel); const f = await idf.get().catch(() => null); if (f && f.exists && f.get("uid") === uid) await idf.delete(); }
      if (proprietaire) { try { await db.collection("abonnements").doc(uid).update({ nom: "", contact: "", vuLe: firebase.firestore.FieldValue.serverTimestamp() }); } catch (e) {} }
      stocker.ecrire("atelierOuvert", null);
      try { await auth.currentUser.delete(); }
      catch (e) { if (/requires-recent-login/.test(e.code || "")) { msgZ($("#supMsg"), "Vos données sont effacées. Pour effacer aussi le compte, déconnectez-vous, reconnectez-vous, puis touchez de nouveau « Supprimer mon compte »."); b.textContent = "Supprimer définitivement"; b.disabled = false; return; } throw e; }
      await auth.signOut().catch(() => {});
    } catch (e) { msgZ($("#supMsg"), "La suppression n'est pas terminée. Vérifiez la connexion internet, puis réessayez."); b.disabled = false; b.textContent = "Supprimer définitivement"; }
  };
}

// =========================== 3a. CONTACTS DU TÉLÉPHONE (Proposer aux clients) ===========================
function contactsProposer() {
  const z = $("#prNom"); if (!z || $("#prContacts")) return;
  if (!("contacts" in navigator && navigator.contacts && navigator.contacts.select)) return;     // Chrome sur Android seulement
  const carte = z.closest(".carte");
  carte.insertAdjacentHTML("beforeend", `<button class="btn" id="prContacts">📇 Choisir dans les contacts du téléphone</button><p class="doux">Les contacts sont lus seulement sur ce téléphone, jamais envoyés en ligne.</p>`);
  $("#prContacts").onclick = async () => {
    try {
      const l = await navigator.contacts.select(["name", "tel"], { multiple: false }); if (!l || !l.length) return;
      const c = l[0]; $("#prNom").value = ((c.name || [])[0] || "").trim(); $("#prTel").value = ((c.tel || [])[0] || "").trim();
    } catch (e) {}
  };
}

// =========================== 3b. MODÈLES REÇUS (PartageScreen.kt, SectionModele.kt) ===========================
// liste « modeles_recus » : { id, chemin, lien } — une photo (chemin) ou un lien, mis de côté pour la prochaine commande.
async function lireRecus() { try { return await lireListe("modeles_recus"); } catch (e) { return []; } }
function ecranModeleRecu() {
  ecran(`<div class="carte"><h3>📥 Modèle reçu</h3><p class="doux">Un client vous a envoyé un modèle (photo ou lien Facebook, TikTok, Pinterest…) ? Gardez-le ici.</p>
    <label for="mrLien">Lien du modèle (facultatif)</label><input id="mrLien" inputmode="url" placeholder="Collez le lien ici">
    <div class="galerie" id="mrGal"></div><button class="btn" id="mrAdd">📷 + Photos du modèle</button><input type="file" id="mrFich" accept="image/*" multiple class="cache">
    <div id="mrMsg" class="cache"></div>
    <h3 style="margin-top:12px">Où l'enregistrer ?</h3><button class="btn principal" id="mrCote">Mettre de côté pour une nouvelle commande</button>
    <p class="doux">Ou directement dans une commande en cours :</p><div class="liste" id="mrCmds"></div></div>`);
  const photos = [];
  const gal = () => { $("#mrGal").innerHTML = photos.map((p, i) => `<div class="vig"><img class="cache" alt="Modèle ${i + 1}" data-photo="${esc(p)}"></div>`).join(""); chargerPhotos($("#mrGal")); };
  $("#mrAdd").onclick = () => $("#mrFich").click();
  $("#mrFich").onchange = async () => { for (const f of $("#mrFich").files) { msgZ($("#mrMsg"), "Réception du modèle en cours…", true); try { photos.push(await envoyerPhoto(f)); } catch (e) { msgZ($("#mrMsg"), "Une photo n'a pas pu être envoyée. Vérifiez Internet."); return; } } msgZ($("#mrMsg"), ""); gal(); };
  const lien = () => { const t = $("#mrLien").value.trim(), m = t.match(/https?:\/\/\S+/); return m ? m[0].replace(/[.,);]+$/, "") : ""; };
  const vide = () => !photos.length && !lien();
  $("#mrCote").onclick = async () => {
    if (vide()) return msgZ($("#mrMsg"), "Ajoutez une photo ou collez un lien : il n'y a rien à enregistrer.");
    try {
      const recus = await lireRecus();
      for (const p of photos) { const x = { id: uuid(), chemin: p, lien: "" }; await API.ecrire("modeles_recus", x.id, x); }
      const l = lien(); if (l && !recus.some((r) => r.lien === l)) { const x = { id: uuid(), chemin: "", lien: l }; await API.ecrire("modeles_recus", x.id, x); }
      msgZ($("#mrMsg"), "Modèle mis de côté. Dans la commande, touchez « Modèles reçus ».", true); photos.length = 0; $("#mrLien").value = ""; gal();
    } catch (e) { msgZ($("#mrMsg"), "Impossible. Vérifiez Internet."); }
  };
  (async () => {
    if (carnetAbonne() && !C.charge) { try { await chargerCarnet(); } catch (e) {} }
    const enCours = C.commandes.filter((c) => c.statut !== "LIVREE").slice(0, 40);
    $("#mrCmds").innerHTML = enCours.map((c) => `<div class="client" data-mc="${esc(c.id)}" role="button" tabindex="0"><span>N° ${c.numero} · ${esc(c.nom || "")} · ${esc(nomClient(c.clientId))}</span></div>`).join("") || '<p class="doux">Aucune commande en cours.</p>';
    $("#mrCmds").querySelectorAll("[data-mc]").forEach((el) => el.onclick = async () => {
      if (vide()) return msgZ($("#mrMsg"), "Ajoutez une photo ou collez un lien : il n'y a rien à enregistrer.");
      const c = C.commandes.find((x) => x.id === el.dataset.mc), l = lien();
      c.photosModele = [...(c.photosModele || []), ...photos]; if (l && !(c.liensModele || []).includes(l)) c.liensModele = [...(c.liensModele || []), l];
      try { await API.ecrire("commandes", c.id, c); aller(page(() => ecranCommande(c), "Commande N° " + c.numero), "Commande N° " + c.numero); } catch (e) { msgZ($("#mrMsg"), "Impossible. Vérifiez Internet."); }
    });
  })();
}
// dans une commande : « Modèles reçus (N) » pour reprendre ce qui a été mis de côté
async function recusDansCommande() {
  const zone = $("#galM"); if (!zone || $("#mrDans")) return;
  const recus = await lireRecus(); if (!recus.length || $("#mrDans")) return;
  const carte = zone.closest(".carte");
  carte.insertAdjacentHTML("beforeend", `<button class="btn" id="mrDans">📥 Modèles reçus (${recus.length})</button><div id="mrDansListe"></div>`);
  $("#mrDans").onclick = () => {
    $("#mrDansListe").innerHTML = `<div class="liste">${recus.map((r) => `<label class="caseLigne"><input type="checkbox" data-rc="${esc(r.id)}" checked> ${r.chemin ? `<img class="vignette cache" alt="" data-photo="${esc(r.chemin)}"> Photo` : "🔗 " + esc(r.lien)}</label>`).join("")}</div>
      <button class="btn principal" id="mrPrendre">Ajouter ici</button>`;
    chargerPhotos($("#mrDansListe"));
    $("#mrPrendre").onclick = async () => {
      const pris = recus.filter((r) => document.querySelector(`[data-rc="${CSS.escape(r.id)}"]`).checked);
      // la commande ouverte : son objet est relu depuis l'écran (photos et liens) par brancherModele ; on ajoute et on recharge
      const titre = $("#titre").textContent, num = parseInt((titre.match(/N° (\d+)/) || [])[1], 10), c = C.commandes.find((x) => x.numero === num);
      if (!c) { alert("Enregistrez d'abord la commande, puis ajoutez les modèles reçus."); return; }
      c.photosModele = [...(c.photosModele || []), ...pris.filter((r) => r.chemin).map((r) => r.chemin)];
      pris.filter((r) => r.lien).forEach((r) => { if (!(c.liensModele || []).includes(r.lien)) c.liensModele = [...(c.liensModele || []), r.lien]; });
      try { await API.ecrire("commandes", c.id, c); for (const r of pris) await supprimerCarnet("modeles_recus", r); ecranCommande(c); } catch (e) { alert("Impossible. Vérifiez Internet."); }
    };
  };
}

window.CARNET_PLUS3 = { estAssistant, peutPayer, avantChargement, ecranChangerAtelier, ouvrirAtelier, limiterEspace, limiterBoutique, limiterPersonnel, noterJournal, ecranSupprimerCompte, contactsProposer, ecranModeleRecu, recusDansCommande, CONFIDENTIELLES };
})();
