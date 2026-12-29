// =====================================================================
//  CE QUI MANQUAIT AU SITE (comme l'application Carnet IA) :
//  fiche client (commandes, appeler, supprimer), recherche du modèle, boutique (stock, achats de tissu,
//  production, ventes au mètre, point au client, historique, bilan), dépenses (catégories, modification),
//  statistiques détaillées.
// =====================================================================
(function () {
"use strict";
const arr2 = (d) => Math.round(d * 100) / 100;
const m = (x) => String(arr2(x)).replace(".", ",") + " m";
const fcfaB = (n) => fcfa(n).replace(/ F$/, " FCFA");
const totalV = (c) => c.genre === "tissu" ? Math.round((c.prixUnitaire || 0) * (c.metres || 0)) : (c.prixUnitaire || 0) * (c.quantite || 1);
const libStatutB = (k) => (STATUTS_B.find(([x]) => x === k) || [, "En attente"])[1];
const ligneHist = (t) => `${Date.now()}|${t}`;
const lireHist = (l) => { const i = String(l).indexOf("|"); return i <= 0 ? [0, l] : [Number(l.slice(0, i)) || 0, l.slice(i + 1)]; };
const international = (t) => { let c = String(t || "").replace(/\D/g, ""); if (c.startsWith("00")) c = c.slice(2); if (c.length === 8) c = "223" + c; return c; };
const lienTel = (t) => "tel:" + (String(t || "").trim().startsWith("+") ? "+" : "") + String(t || "").replace(/[^\d]/g, "");
const ouvrirWhatsApp = (tel, texte) => { const n = international(tel); window.open(n.length >= 9 ? `https://wa.me/${n}?text=${encodeURIComponent(texte)}` : `https://wa.me/?text=${encodeURIComponent(texte)}`, "_blank", "noopener"); };
const libStatut = (k) => (STATUTS.find(([x]) => x === k) || [, k || ""])[1];
const msg = (zone, t, ok) => { if (!zone) return; zone.textContent = t || ""; zone.className = t ? ("bandeau" + (ok ? "" : " erreur")) : "cache"; };

// =========================== FICHE CLIENT ===========================
async function ficheClient(client, zone) {
  if (!zone || !client) return;
  const ab = carnetAbonne();
  if (ab && !C.charge) { zone.innerHTML = '<p class="doux">Lecture des commandes…</p>'; try { await chargerCarnet(); } catch (e) {} }
  const cmds = C.commandes.filter((c) => c.clientId === client.id).sort((a, b) => (b.numero || 0) - (a.numero || 0));
  zone.innerHTML = `${client.telephone ? `<div class="rangee"><a class="btn" href="${esc(lienTel(client.telephone))}">📞 Appeler</a><button class="btn" id="fcWa">💬 WhatsApp</button></div>` : ""}
    ${ab ? `<div class="carte"><h3>📦 Commandes</h3><div class="liste">${cmds.map((c) => `<div class="client" data-fc="${esc(c.id)}" role="button" tabindex="0"><span><span class="num">N° ${c.numero || ""}</span>${esc(c.nom || "Commande")}<br><span class="doux">${esc(libStatut(c.statut))} · livraison ${c.jourLivraison ? jourFr(c.jourLivraison) : "—"}</span></span><span class="doux">${fcfa(c.prix)}${reste(c) > 0 ? `<br>reste ${fcfa(reste(c))}` : ""}</span></div>`).join("") || '<p class="doux">Aucune commande pour l\'instant.</p>'}</div>
      <button class="btn principal" id="fcNouv">+ Nouvelle commande pour ${esc(client.nom)}</button></div>` : ""}
    <button class="btn" id="fcSup" style="color:#b71c1c">🗑 Supprimer ce client</button><div id="fcMsg" class="cache"></div>`;
  if ($("#fcWa")) $("#fcWa").onclick = () => ouvrirWhatsApp(client.telephone, `Bonjour ${client.nom},`);
  zone.querySelectorAll("[data-fc]").forEach((el) => el.onclick = () => { const c = C.commandes.find((x) => x.id === el.dataset.fc); aller(page(() => ecranCommande(c), "Commande N° " + c.numero), "Commande N° " + c.numero); });
  if ($("#fcNouv")) $("#fcNouv").onclick = () => aller(page(() => ecranCommande(null, client), "Nouvelle commande"), "Nouvelle commande");
  $("#fcSup").onclick = async () => {
    if (!C.charge) { try { await chargerCarnet(); } catch (e) {} }
    const n = C.commandes.filter((c) => c.clientId === client.id).length;
    if (n > 0) return msg($("#fcMsg"), `Suppression impossible : ${client.nom} a ${n} commande${n > 1 ? "s" : ""}. Supprimez d'abord ses commandes.`);
    if (!confirm(`Supprimer ce client ?\n\n${client.nom} et ses mesures seront supprimés. Cette action est définitive.`)) return;
    try {
      await supprimerCarnet("clients", client);
      if (E.fiches[client.id]) await supprimerCarnet("fiches", E.fiches[client.id]);
      E.clients = E.clients.filter((x) => x.id !== client.id); delete E.fiches[client.id];
      retour();
    } catch (e) { msg($("#fcMsg"), "Suppression impossible. Vérifiez Internet."); }
  };
}

// =========================== COMMANDE : mesures du client et recherche du modèle ===========================
function commandePlus() {
  const sel = $("#cl"); if (!sel || $("#cmdMes")) return;
  const b = document.createElement("button"); b.className = "btn"; b.id = "cmdMes"; b.type = "button"; b.textContent = "📏 Mesures de ce client";
  sel.insertAdjacentElement("afterend", b);
  const maj = () => { const c = E.clients.find((x) => x.id === sel.value); b.classList.toggle("cache", !c); b.textContent = c && E.fiches[c.id] && Object.keys(E.fiches[c.id].valeurs || {}).length ? "📏 Modifier les mesures de ce client" : "📏 Prendre les mesures de ce client"; };
  sel.addEventListener("change", maj); maj();
  b.onclick = () => { const c = E.clients.find((x) => x.id === sel.value); if (c) aller(page(() => ecranFiche(c), c.nom), c.nom); };
  const liens = $("#liensM");
  if (liens && !$("#chercheMod")) {
    const d = document.createElement("div");
    d.innerHTML = `<p class="doux" style="margin:12px 0 0">Chercher un modèle</p><input id="chercheMod" placeholder="Modèle recherché (ex. robe bazin brodée)">
      <div class="rangee"><button class="btn" type="button" id="cmGoogle">🔎 Chercher sur Google Images</button><button class="btn" type="button" id="cmPin">📌 Chercher sur Pinterest</button></div>
      <p class="doux">Quand le modèle est trouvé : copiez son lien, puis collez-le ci-dessous (ou enregistrez l'image et ajoutez-la en photo).</p>`;
    liens.parentNode.insertBefore(d, liens.previousElementSibling);
    const q = () => encodeURIComponent(($("#chercheMod").value || $("#mod").value || "modèle couture africaine").trim());
    $("#cmGoogle").onclick = () => window.open(`https://www.google.com/search?tbm=isch&q=${q()}`, "_blank", "noopener");
    $("#cmPin").onclick = () => window.open(`https://www.pinterest.com/search/pins/?q=${q()}`, "_blank", "noopener");
  }
}

// =========================== BOUTIQUE : le stock ===========================
let STOCK = null;
async function lireStock() { if (!STOCK) { try { STOCK = await lireListe("boutique_stock"); } catch (e) { STOCK = []; } } return STOCK; }
async function mouvement(o) {
  const mv = { id: uuid(), articleId: o.id, articleNom: o.nom, quantite: o.tissu ? 0 : o.quantite, motif: o.motif + " (site)", jour: aujourdHui(), quand: Date.now(), commandeId: o.commandeId || "", tissu: !!o.tissu, metres: o.tissu ? arr2(o.metres) : 0 };
  await API.ecrire("boutique_stock", mv.id, mv); if (STOCK) STOCK.unshift(mv);
}
const lignesMouvements = (l) => l.length ? l.slice().sort((a, b) => (b.quand || 0) - (a.quand || 0)).slice(0, 60).map((x) => `<div class="ligne"><span>${x.jour ? jourFr(x.jour) : ""} · ${esc(x.motif)}</span><b style="color:${(x.tissu ? x.metres : x.quantite) < 0 ? "#b71c1c" : "#1b5e20"}">${x.tissu ? ((x.metres > 0 ? "+" : "") + m(x.metres)) : ((x.quantite > 0 ? "+" : "") + x.quantite)}</b></div>`).join("") : '<p class="doux">Aucun mouvement de stock.</p>';

async function ficheArticle(a, existant, zone) {
  if (!zone) return;
  // le tissu utilisé (les mètres sortent tout seuls à chaque production)
  zone.insertAdjacentHTML("beforebegin", `<div class="carte"><h3>🧵 Tissu utilisé (facultatif)</h3><select id="aTissu"><option value="">— aucun —</option>${B.tissus.map((t) => `<option value="${esc(t.id)}" ${t.id === a.tissuId ? "selected" : ""}>${esc(t.nom)}</option>`).join("")}</select>
    <label for="aMpp">Mètres par pièce</label><input id="aMpp" inputmode="decimal" value="${a.metresParPiece ? String(a.metresParPiece).replace(".", ",") : ""}">
    <p class="doux">Quand vous ajoutez une production de ce modèle, ces mètres sortent tout seuls du stock du tissu. Touchez « Enregistrer » pour garder ce choix.</p></div>`);
  $("#aTissu").onchange = () => { a.tissuId = $("#aTissu").value; };
  $("#aMpp").oninput = () => { const v = parseFloat($("#aMpp").value.replace(",", ".")); a.metresParPiece = isFinite(v) && v > 0 ? v : 0; };
  if (!existant) return;
  const st = await lireStock(), mvts = st.filter((x) => !x.tissu && x.articleId === a.id);
  zone.innerHTML = `<div class="carte"><h3>📦 Stock : ${existant.quantite || 0} pièce(s)</h3>
      <label for="aProd">Production : pièces cousues</label><div class="rangee"><input id="aProd" inputmode="numeric" placeholder="ex. 5"><button class="btn" id="aProdOk" style="flex:0 0 auto;width:auto">+ Ajouter</button></div>
      <label for="aMv">Entrée (+) ou sortie (−) à la main</label><div class="rangee"><input id="aMv" inputmode="numeric" placeholder="ex. -2"><input id="aMvMotif" placeholder="Motif (facultatif)"><button class="btn" id="aMvOk" style="flex:0 0 auto;width:auto">Noter</button></div>
      <div id="aStMsg" class="cache"></div>
      <button class="btn principal" id="aVendre">🛍 Nouvelle commande de ce modèle</button>
      <h3 style="margin-top:14px">Entrées et sorties</h3>${lignesMouvements(mvts)}</div>`;
  $("#aVendre").onclick = () => { B.preArticle = existant.id; aller(page(() => ecranVente(null), "Nouvelle vente"), "Nouvelle vente"); };
  $("#aProdOk").onclick = async () => {
    const n = Math.round(Number($("#aProd").value)); if (!(n > 0)) return msg($("#aStMsg"), "Donnez le nombre de pièces cousues.");
    const t = existant.tissuId && existant.metresParPiece > 0 ? B.tissus.find((x) => x.id === existant.tissuId) : null, besoin = t ? arr2(n * existant.metresParPiece) : 0;
    if (t && besoin > (t.metres || 0) + 0.001) return msg($("#aStMsg"), `Il ne reste que ${m(t.metres || 0)} de « ${t.nom} » (il en faut ${m(besoin)}). Notez d'abord l'achat du tissu, ou corrigez les mètres par pièce.`);
    try {
      existant.quantite = (existant.quantite || 0) + n; await API.ecrire("boutique_articles", existant.id, existant); await mouvement({ ...existant, quantite: n, motif: "Production" });
      if (t) { t.metres = arr2((t.metres || 0) - besoin); await API.ecrire("boutique_tissus", t.id, t); await mouvement({ ...t, tissu: true, metres: -besoin, motif: `Utilisé pour coudre ${n} × ${existant.nom}` }); }
      ecranArticle(existant);
    } catch (e) { msg($("#aStMsg"), "Impossible. Vérifiez Internet."); }
  };
  $("#aMvOk").onclick = async () => {
    const n = Math.round(Number($("#aMv").value.replace(/\s/g, ""))); if (!n) return msg($("#aStMsg"), "Donnez un nombre de pièces.");
    if ((existant.quantite || 0) + n < 0) return msg($("#aStMsg"), `Impossible : il n'y a que ${existant.quantite || 0} pièce(s) en stock.`);
    try { existant.quantite = (existant.quantite || 0) + n; await API.ecrire("boutique_articles", existant.id, existant); await mouvement({ ...existant, quantite: n, motif: $("#aMvMotif").value.trim() || (n > 0 ? "Entrée de stock" : "Sortie de stock") }); ecranArticle(existant); }
    catch (e) { msg($("#aStMsg"), "Impossible. Vérifiez Internet."); }
  };
}

async function ficheTissu(t, zone) {
  if (!zone) return;
  const st = await lireStock(), mvts = st.filter((x) => x.tissu && x.articleId === t.id);
  zone.innerHTML = `<div class="carte"><h3>🧵 Stock : ${m(t.metres || 0)}</h3>
      <h3>Noter un achat (le stock monte + dépense)</h3>
      <div class="grille">${champ("taM", "Mètres achetés", "", "", 'inputmode="decimal"')}${champ("taP", "Prix payé en tout (F)", "", "", 'inputmode="numeric"')}</div>
      ${champ("taF", "Fournisseur (facultatif)", t.fournisseur || "")}<p class="doux">La dépense « Tissus » de ce montant sera créée toute seule.</p>
      <button class="btn principal" id="taOk">Noter l'achat</button>
      <h3 style="margin-top:14px">Retirer du tissu</h3><div class="rangee"><input id="trM" inputmode="decimal" placeholder="Mètres"><input id="trMotif" placeholder="Motif (couture, chute, perte…)"><button class="btn" id="trOk" style="flex:0 0 auto;width:auto">Retirer</button></div>
      <div id="tStMsg" class="cache"></div>
      <button class="btn" id="tVendre">🛍 Vendre au mètre (nouvelle commande)</button>
      <h3 style="margin-top:14px">Entrées et sorties de ce tissu</h3>${lignesMouvements(mvts)}</div>`;
  const num = (id) => { const v = parseFloat(String($("#" + id).value).replace(/\s/g, "").replace(",", ".")); return isFinite(v) && v > 0 ? v : 0; };
  $("#tVendre").onclick = () => { B.preTissu = t.id; aller(page(() => ecranVente(null), "Vente de tissu"), "Vente de tissu"); };
  $("#taOk").onclick = async () => {
    const met = num("taM"), montant = entier(valeurDe("taP")), four = valeurDe("taF"); if (!met) return msg($("#tStMsg"), "Donnez le nombre de mètres achetés.");
    try {
      t.metres = arr2((t.metres || 0) + met); if (montant > 0) t.coutMetre = Math.round(montant / met); if (four) t.fournisseur = four;
      await API.ecrire("boutique_tissus", t.id, t); await mouvement({ ...t, tissu: true, metres: met, motif: "Achat" + (four ? " chez " + four : "") });
      if (montant > 0) { const d = { id: uuid(), categorie: "Tissus", montant, jour: aujourdHui(), description: `Achat de ${m(met)} de ${t.nom}` + (four ? ` (${four})` : ""), archive: false, auteur: "", auteurUid: "", tissuId: t.id }; await API.ecrire("boutique_depenses", d.id, d); B.depenses.unshift(d); }
      ecranTissu(t);
    } catch (e) { msg($("#tStMsg"), "Impossible. Vérifiez Internet."); }
  };
  $("#trOk").onclick = async () => {
    const met = num("trM"); if (!met) return msg($("#tStMsg"), "Donnez le nombre de mètres.");
    if (met > (t.metres || 0) + 0.001) return msg($("#tStMsg"), `Impossible : il ne reste que ${m(t.metres || 0)}.`);
    try { t.metres = arr2((t.metres || 0) - met); await API.ecrire("boutique_tissus", t.id, t); await mouvement({ ...t, tissu: true, metres: -met, motif: $("#trMotif").value.trim() || "Retrait" }); ecranTissu(t); }
    catch (e) { msg($("#tStMsg"), "Impossible. Vérifiez Internet."); }
  };
}

// =========================== BOUTIQUE : une vente (modèle ou tissu), comme Boutique.enregistrerCommande ===========================
function texteCommande(c) {
  let s = `Bonjour ${c.clientNom},\n\nVotre commande N° ${c.numero} : ${libStatutB(c.statut)}\n`;
  if (c.genre === "tissu") s += `• Tissu : ${c.articleNom}\n• Mètres : ${m(c.metres)} à ${fcfaB(c.prixUnitaire)} le mètre`;
  else { s += `• ${c.articleNom}`; if (c.taille) s += ` — taille ${c.taille}`; if (c.couleur) s += ` — ${c.couleur}`; s += `\n• Quantité : ${c.quantite}`; }
  const tot = totalV(c), rest = Math.max(0, tot - (c.encaisse || 0));
  s += `\n• Total : ${fcfaB(tot)}`; if (c.encaisse > 0) s += `\n• Reçu : ${fcfaB(c.encaisse)}`; if (rest > 0) s += `\n• Reste à payer : ${fcfaB(rest)}`;
  if (c.jourLivraison) s += `\n• Livraison : ${jourFr(c.jourLivraison)}`;
  s += "\n\nMerci."; const at = E.atelier || {}; if (at.nom) s += "\n" + at.nom;
  return s;
}
async function enregistrerVente(anc, n) {
  const tissu = n.genre === "tissu";
  if (!n.clientNom) return "Donnez le nom du client.";
  if (!n.articleId) return tissu ? "Choisissez le tissu." : "Choisissez le modèle.";
  if (tissu && !(n.metres > 0)) return "Donnez le nombre de mètres.";
  if (!tissu && !(n.quantite > 0)) return "La quantité doit être au moins 1.";
  const retire = retireStock(n.statut);
  const avP = anc && anc.genre !== "tissu" ? anc.stockRetire || 0 : 0, avM = anc && anc.genre === "tissu" ? anc.metresRetires || 0 : 0;
  const avA = avP > 0 ? anc.stockArticleId : "", avT = avM > 0 ? anc.stockArticleId : "";
  const apP = !tissu && retire ? n.quantite : 0, apM = tissu && retire ? arr2(n.metres) : 0, apA = apP > 0 ? n.articleId : "", apT = apM > 0 ? n.articleId : "";
  if (apP > 0) { const a = B.articles.find((x) => x.id === apA); if (!a) return "Modèle introuvable."; const dispo = (a.quantite || 0) + (avA === apA ? avP : 0); if (apP > dispo) return `Stock insuffisant : il reste ${dispo} pièce(s) de « ${a.nom} ». Ajoutez du stock ou laissez la commande « En attente ».`; }
  if (apM > 0) { const t = B.tissus.find((x) => x.id === apT); if (!t) return "Tissu introuvable."; const dispo = (t.metres || 0) + (avT === apT ? avM : 0); if (apM > dispo + 0.001) return `Stock insuffisant : il reste ${m(dispo)} de « ${t.nom} ». Notez un achat de tissu ou laissez la commande « En attente ».`; }
  const numero = anc && anc.numero ? anc.numero : (n.numero || B.commandes.reduce((x, c) => Math.max(x, c.numero || 0), 0) + 1), nom = `Commande N° ${numero}`;
  const bougerArt = async (id, delta, motif) => { const a = B.articles.find((x) => x.id === id); if (!a || !delta) return; a.quantite = (a.quantite || 0) - delta; await API.ecrire("boutique_articles", a.id, a); await mouvement({ ...a, quantite: -delta, motif, commandeId: n.id }); };
  const bougerTis = async (id, delta, motif) => { const t = B.tissus.find((x) => x.id === id); if (!t || Math.abs(delta) < 0.001) return; t.metres = arr2((t.metres || 0) - delta); await API.ecrire("boutique_tissus", t.id, t); await mouvement({ ...t, tissu: true, metres: -delta, motif, commandeId: n.id }); };
  if (avA === apA) { const d = apP - avP; if (d && apA) await bougerArt(apA, d, d > 0 ? `${nom} : pièces sorties` : `${nom} : pièces remises en stock`); }
  else { if (avA) await bougerArt(avA, -avP, `${nom} : pièces remises en stock`); if (apA) await bougerArt(apA, apP, `${nom} : pièces sorties`); }
  if (avT === apT) { const d = arr2(apM - avM); if (Math.abs(d) > 0.001 && apT) await bougerTis(apT, d, d > 0 ? `${nom} : tissu vendu` : `${nom} : tissu remis en stock`); }
  else { if (avT) await bougerTis(avT, -avM, `${nom} : tissu remis en stock`); if (apT) await bougerTis(apT, apM, `${nom} : tissu vendu`); }
  const hist = [...((anc && anc.historique) || [])];
  if (!anc) hist.push(ligneHist(`Commande créée : ${libStatutB(n.statut)}`));
  else {
    if (anc.statut !== n.statut) hist.push(ligneHist(`Statut : ${libStatutB(anc.statut)} → ${libStatutB(n.statut)}`));
    if ((anc.encaisse || 0) !== (n.encaisse || 0)) hist.push(ligneHist(`Argent reçu : ${fcfaB(n.encaisse)} (avant : ${fcfaB(anc.encaisse || 0)})`));
    const ch = (c) => JSON.stringify([c.clientNom, c.telephone, c.genre, c.articleId, c.taille, c.couleur, c.quantite, c.metres, c.prixUnitaire, c.jour, c.jourLivraison, c.note]);
    if (ch(anc) !== ch(n)) hist.push(ligneHist("Commande modifiée"));
  }
  const fin = { ...n, numero, metres: arr2(n.metres || 0), stockRetire: apP, metresRetires: apM, stockArticleId: apA || apT, historique: hist, creeLe: (anc && anc.creeLe) || n.creeLe };
  await API.ecrire("boutique_commandes", fin.id, fin);
  const i = B.commandes.findIndex((x) => x.id === fin.id); if (i >= 0) B.commandes[i] = fin; else B.commandes.unshift(fin);
  return null;
}
function ecranVente2(cmd) {
  const preT = B.preTissu, preA = B.preArticle; B.preTissu = null; B.preArticle = null;
  const c = cmd ? { ...cmd } : { id: uuid(), numero: B.commandes.reduce((x, k) => Math.max(x, k.numero || 0), 0) + 1, clientId: "", clientNom: "", telephone: "", articleId: preT || preA || "", articleNom: "", taille: "", couleur: "", quantite: 1,
    prixUnitaire: 0, coutUnitaire: 0, encaisse: 0, statut: "CONFIRMEE", jour: aujourdHui(), jourLivraison: null, note: "", stockRetire: 0, stockArticleId: "", historique: [], archive: false, creeLe: Date.now(), genre: preT ? "tissu" : "modele", metres: 0, metresRetires: 0 };
  if (!cmd && preT) { const t = B.tissus.find((x) => x.id === preT); if (t) c.prixUnitaire = t.prixMetre || 0; }
  if (!cmd && preA) { const a = B.articles.find((x) => x.id === preA); if (a) c.prixUnitaire = a.prix || 0; }
  const tissu = () => $("#vGenre").value === "tissu";
  const clientsTel = E.clients.slice().sort((a, b) => a.nom.localeCompare(b.nom));
  ecran(`<div class="carte">
    <label for="vCarnet">Client du carnet (facultatif)</label><select id="vCarnet"><option value="">— Autre client —</option>${clientsTel.map((x) => `<option value="${esc(x.id)}" ${x.id === c.clientId ? "selected" : ""}>${esc(x.nom)}</option>`).join("")}</select>
    ${champ("vClient", "Nom du client", c.clientNom)}${champ("vTel", "Téléphone", c.telephone, "tel")}
    <label for="vGenre">Ce que le client achète</label><select id="vGenre"><option value="modele" ${c.genre !== "tissu" ? "selected" : ""}>👗 Un modèle</option><option value="tissu" ${c.genre === "tissu" ? "selected" : ""}>🧵 Du tissu au mètre</option></select>
    <div id="vZoneMod"><label for="vArt">Modèle</label><select id="vArt"><option value="">— choisir —</option>${B.articles.map((a) => `<option value="${esc(a.id)}" ${c.genre !== "tissu" && a.id === c.articleId ? "selected" : ""}>${esc(a.nom)} (${a.quantite || 0} en stock)</option>`).join("")}</select>
      <div class="grille">${champ("vQte", "Quantité", c.quantite, "", 'inputmode="numeric"')}${champ("vPrix", "Prix d'une pièce (F)", c.genre !== "tissu" ? c.prixUnitaire || "" : "", "", 'inputmode="numeric"')}</div>
      <div class="grille">${champ("vTaille", "Taille", c.taille)}${champ("vCoul", "Couleur", c.couleur)}</div></div>
    <div id="vZoneTis"><label for="vTis">Tissu</label><select id="vTis"><option value="">— choisir —</option>${B.tissus.map((t) => `<option value="${esc(t.id)}" ${c.genre === "tissu" && t.id === c.articleId ? "selected" : ""}>${esc(t.nom)} (${m(t.metres || 0)} en stock)</option>`).join("")}</select>
      <div class="grille">${champ("vMet", "Mètres", c.metres ? String(c.metres).replace(".", ",") : "", "", 'inputmode="decimal"')}${champ("vPm", "Prix du mètre (F)", c.genre === "tissu" ? c.prixUnitaire || "" : "", "", 'inputmode="numeric"')}</div></div>
    ${champ("vEnc", "Argent reçu (F)", c.encaisse || "", "", 'inputmode="numeric"')}
    <div class="grille">${champ("vJour", "Date de la commande", jourVersSaisie(c.jour || aujourdHui()), "date")}${champ("vLiv", "Livraison (facultatif)", c.jourLivraison ? jourVersSaisie(c.jourLivraison) : "", "date")}</div>
    <label for="vStatut">Statut</label><select id="vStatut">${STATUTS_B.map(([k, n]) => `<option value="${k}" ${k === c.statut ? "selected" : ""}>${n}</option>`).join("")}</select>
    <p class="doux">Les pièces (ou les mètres de tissu) sortent du stock quand la commande est Confirmée, En préparation ou Livrée.</p>
    <label for="vNote">Note</label><textarea id="vNote" rows="2">${esc(c.note || "")}</textarea>
    <p class="doux" id="vTotal"></p><div id="err" class="bandeau erreur cache"></div><button class="btn principal" id="vOk">Enregistrer</button>
    ${cmd ? `<div class="rangee">${c.telephone ? `<a class="btn" href="${esc(lienTel(c.telephone))}">📞 Appeler le client</a>` : ""}<button class="btn" id="vPoint" data-ab="partager">💬 Envoyer le point au client (WhatsApp)</button></div>` : ""}
    ${cmd ? `<button class="btn" id="vArch">${c.archive ? "📂 Sortir des archives" : "🗄 Archiver"}</button>` : ""}</div>
    ${cmd && (c.historique || []).length ? `<div class="carte"><h3>Historique de la commande</h3>${c.historique.slice().reverse().map((l) => { const [q, t] = lireHist(l); return `<div class="ligne"><span>${esc(t)}</span><span class="doux">${q ? new Date(q).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : ""}</span></div>`; }).join("")}</div>` : ""}`);
  const montrer = () => { $("#vZoneMod").classList.toggle("cache", tissu()); $("#vZoneTis").classList.toggle("cache", !tissu()); majTotal(); };
  const metres = () => { const v = parseFloat(String(valeurDe("vMet")).replace(",", ".")); return isFinite(v) && v > 0 ? v : 0; };
  const majTotal = () => { $("#vTotal").textContent = "Total : " + fcfa(tissu() ? Math.round(entier(valeurDe("vPm")) * metres()) : entier(valeurDe("vPrix")) * Math.max(1, Math.round(Number(valeurDe("vQte")) || 1))); };
  $("#vGenre").onchange = montrer; ["vQte", "vPrix", "vMet", "vPm"].forEach((k) => $("#" + k).oninput = majTotal);
  $("#vArt").onchange = () => { const a = B.articles.find((x) => x.id === $("#vArt").value); if (a && !entier(valeurDe("vPrix"))) $("#vPrix").value = a.prix || ""; majTotal(); };
  $("#vTis").onchange = () => { const t = B.tissus.find((x) => x.id === $("#vTis").value); if (t && !entier(valeurDe("vPm"))) $("#vPm").value = t.prixMetre || ""; majTotal(); };
  $("#vCarnet").onchange = () => { const k = E.clients.find((x) => x.id === $("#vCarnet").value); if (k) { $("#vClient").value = k.nom; $("#vTel").value = k.telephone || ""; } };
  montrer();
  const lire = () => {
    const n = { ...c, clientId: $("#vCarnet").value, clientNom: valeurDe("vClient"), telephone: valeurDe("vTel"), encaisse: entier(valeurDe("vEnc")), statut: $("#vStatut").value, note: $("#vNote").value.trim(),
      jour: saisieVersJour(valeurDe("vJour")) || aujourdHui(), jourLivraison: saisieVersJour(valeurDe("vLiv")) || null, genre: tissu() ? "tissu" : "modele" };
    if (tissu()) { const t = B.tissus.find((x) => x.id === $("#vTis").value); Object.assign(n, { articleId: t ? t.id : "", articleNom: t ? t.nom : "", metres: metres(), prixUnitaire: entier(valeurDe("vPm")), coutUnitaire: t ? t.coutMetre || 0 : 0, quantite: 1, taille: "", couleur: "" }); }
    else { const a = B.articles.find((x) => x.id === $("#vArt").value); Object.assign(n, { articleId: a ? a.id : "", articleNom: a ? a.nom : "", quantite: Math.max(1, Math.round(Number(valeurDe("vQte")) || 1)), prixUnitaire: entier(valeurDe("vPrix")), coutUnitaire: a ? a.cout || 0 : 0, taille: valeurDe("vTaille"), couleur: valeurDe("vCoul"), metres: 0 }); }
    return n;
  };
  bouton($("#vOk"), "Enregistrement…", async () => {
    const e = await enregistrerVente(cmd || null, lire());
    if (e) { champsMessage(e); $("#vOk").disabled = false; $("#vOk").textContent = "Enregistrer"; return; }
    retour();
  });
  if ($("#vPoint")) $("#vPoint").onclick = () => ouvrirWhatsApp(c.telephone, texteCommande(c));
  if ($("#vArch")) $("#vArch").onclick = async () => { const n = { ...c, archive: !c.archive, historique: [...(c.historique || []), ligneHist(c.archive ? "Commande sortie des archives" : "Commande archivée")] }; await API.ecrire("boutique_commandes", n.id, n); const i = B.commandes.findIndex((x) => x.id === n.id); if (i >= 0) B.commandes[i] = n; retour(); };
}

// =========================== BOUTIQUE : bilan et historique ===========================
async function argentPlus(zone) {
  if (!zone) return;
  let per = stocker.lire("periodeBoutique", "mois");
  const dessiner = () => {
    const auj = aujourdHui(), debutMois = auj - (new Date(auj * MS_JOUR).getUTCDate() - 1), dow = (new Date(auj * MS_JOUR).getUTCDay() + 6) % 7;
    const dans = (j) => per === "tout" ? true : per === "jour" ? j === auj : per === "semaine" ? j >= auj - dow && j <= auj : j >= debutMois && j <= auj;
    const toutes = B.commandes.filter((c) => dans(c.jour)), ventes = toutes.filter((c) => retireStock(c.statut)), modeles = ventes.filter((c) => c.genre !== "tissu");
    const ca = ventes.reduce((s, c) => s + totalV(c), 0), enc = ventes.reduce((s, c) => s + Math.min(c.encaisse || 0, totalV(c)), 0), cout = modeles.reduce((s, c) => s + (c.coutUnitaire || 0) * (c.quantite || 1), 0);
    const deps = B.depenses.filter((d) => !d.archive && dans(d.jour)), dep = deps.reduce((s, d) => s + (d.montant || 0), 0), avances = toutes.filter((c) => c.statut === "EN_ATTENTE").reduce((s, c) => s + (c.encaisse || 0), 0);
    const best = {}; ventes.forEach((c) => { const k = c.articleNom + (c.genre === "tissu" ? " (tissu)" : ""); best[k] = (best[k] || 0) + (c.genre === "tissu" ? c.metres || 0 : c.quantite || 1); });
    const cat = {}; deps.forEach((d) => cat[d.categorie || "Autres"] = (cat[d.categorie || "Autres"] || 0) + (d.montant || 0));
    zone.innerHTML = `<div class="carte"><h3>📊 Bilan financier</h3><div class="grille" style="grid-template-columns:repeat(4,1fr)">${[["jour", "Aujourd'hui"], ["semaine", "Semaine"], ["mois", "Ce mois"], ["tout", "Tout"]].map(([k, n]) => `<button class="choix ${per === k ? "actif" : ""}" data-pb="${k}">${n}</button>`).join("")}</div>
      <table class="petitTableau"><tr><td>Commandes (sans les annulées)</td><td>${toutes.filter((c) => c.statut !== "ANNULEE").length}</td></tr><tr><td>Ventes</td><td>${ventes.length} · ${modeles.reduce((s, c) => s + (c.quantite || 1), 0)} pièce(s) · ${m(ventes.filter((c) => c.genre === "tissu").reduce((s, c) => s + (c.metres || 0), 0))}</td></tr>
      <tr><td>Chiffre d'affaires</td><td>${fcfa(ca)}</td></tr><tr><td>L'argent reçu</td><td>${fcfa(enc)}</td></tr><tr><td>Reste à recevoir</td><td>${fcfa(Math.max(0, ca - enc))}</td></tr>
      <tr><td>Coût des pièces vendues</td><td>− ${fcfa(cout)}</td></tr><tr><td>Dépenses</td><td>− ${fcfa(dep)}</td></tr><tr><td><b>Bénéfice</b></td><td><b>${fcfa(ca - cout - dep)}</b></td></tr>
      ${avances ? `<tr><td>Avances sur commandes en attente</td><td>${fcfa(avances)}</td></tr>` : ""}</table>
      ${modeles.some((c) => !(c.coutUnitaire > 0)) ? '<p class="doux" style="color:#b71c1c">⚠ Certains modèles vendus n\'ont pas de coût de fabrication : le bénéfice affiché est trop haut. Ajoutez le coût dans la fiche du modèle.</p>' : ""}</div>
      <div class="carte"><h3>🏆 Ce qui se vend le mieux</h3>${Object.keys(best).length ? Object.entries(best).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `<div class="ligne"><span>${esc(k)}</span><b>${/\(tissu\)$/.test(k) ? m(v) : v + " pièce(s)"}</b></div>`).join("") : '<p class="doux">Aucune vente sur cette période.</p>'}</div>
      <div class="carte"><h3>💸 Dépenses par catégorie</h3>${Object.keys(cat).length ? Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="ligne"><span>${esc(k)}</span><b>${fcfa(v)}</b></div>`).join("") : '<p class="doux">Aucune dépense sur cette période.</p>'}</div>
      <div class="carte"><h3>🧾 Détail des ventes</h3>${ventes.length ? ventes.slice().sort((a, b) => (b.jour || 0) - (a.jour || 0)).map((c) => `<div class="ligne"><span>${c.jour ? jourFr(c.jour) : ""} · N° ${c.numero} ${esc(c.clientNom || "")}<br><span class="doux">${esc(c.articleNom)} ${c.genre === "tissu" ? "· " + m(c.metres) : "× " + (c.quantite || 1)}</span></span><b>${fcfa(totalV(c))}</b></div>`).join("") : '<p class="doux">Aucune vente sur cette période.</p>'}</div>
      <button class="btn" id="histB">📜 Historique de la boutique</button>`;
    zone.querySelectorAll("[data-pb]").forEach((b) => b.onclick = () => { per = b.dataset.pb; stocker.ecrire("periodeBoutique", per); dessiner(); });
    $("#histB").onclick = () => aller(page(ecranHistoriqueBoutique, "Historique de la boutique"), "Historique de la boutique");
  };
  dessiner();
}
async function ecranHistoriqueBoutique() {
  ecran('<div class="charge">Lecture de l\'historique…</div>');
  if (!B.charge) { try { await chargerBoutique(); } catch (e) {} }
  const [st, env, arts, tis] = await Promise.all([lireStock(), lireListe("boutique_envois").catch(() => []), lireListe("boutique_articles").catch(() => B.articles), lireListe("boutique_tissus").catch(() => B.tissus)]);
  const l = [];
  B.commandes.forEach((c) => (c.historique || []).forEach((h) => { const [q, t] = lireHist(h); l.push([q, "Commandes", `N° ${c.numero} — ${c.clientNom}`, `${c.genre === "tissu" ? m(c.metres) + " de " + c.articleNom : (c.quantite || 1) + " × " + c.articleNom} : ${t}`]); }));
  st.forEach((x) => l.push([x.quand || (x.jour || 0) * MS_JOUR, x.tissu ? "Tissus" : "Stock", `${x.articleNom} : ${x.tissu ? ((x.metres > 0 ? "+" : "") + m(x.metres)) : ((x.quantite > 0 ? "+" : "") + x.quantite)}`, x.motif]));
  env.forEach((e) => l.push([e.quand || 0, "Clients", `${e.nom || e.telephone} : ${e.etat}`, "Proposé : " + (e.articles || []).join(", ")]));
  arts.forEach((a) => l.push([a.creeLe || 0, "Modèles", `Modèle ajouté : ${a.nom}`, (a.archive ? "Archivé — " : "") + fcfaB(a.prix)]));
  tis.forEach((t) => l.push([t.creeLe || 0, "Tissus", `Tissu ajouté : ${t.nom}`, (t.archive ? "Archivé — " : "") + fcfaB(t.prixMetre) + " le mètre"]));
  B.depenses.forEach((d) => l.push([(d.jour || 0) * MS_JOUR, "Dépenses", `${d.categorie} : ${fcfaB(d.montant)}`, d.description || ""]));
  l.sort((a, b) => b[0] - a[0]);
  let filtre = "";
  const dessiner = () => {
    const v = l.filter((x) => !filtre || x[1] === filtre);
    ecran(`<div class="rangee" style="flex-wrap:wrap;gap:6px">${["", "Commandes", "Stock", "Tissus", "Clients", "Modèles", "Dépenses"].map((k) => `<button class="choix ${filtre === k ? "actif" : ""}" style="flex:0 0 auto;width:auto;padding:6px 12px" data-hf="${k}">${k || "Tout"}</button>`).join("")}</div>
      <div class="carte liste">${v.slice(0, 400).map(([q, t, a, b]) => `<div class="ligne" style="display:block"><b>${esc(a)}</b><br><span class="doux">${q ? new Date(q).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : ""} · ${esc(t)}${b ? " · " + esc(b) : ""}</span></div>`).join("") || '<p class="doux">Rien à afficher.</p>'}</div>
      ${v.length > 400 ? '<p class="doux">Les 400 plus récents sont affichés.</p>' : ""}`);
    document.querySelectorAll("[data-hf]").forEach((b) => b.onclick = () => { filtre = b.dataset.hf; dessiner(); });
  };
  dessiner();
}

// =========================== DÉPENSES : catégories et modification ===========================
function ecranCategoriesDepenses() {
  avecCarnet(async () => {
    let cats = []; try { cats = await lireListe("categories_depenses"); } catch (e) {}
    const dessiner = () => {
      const liste = cats.length ? cats.slice().sort((a, b) => a.nom.toLowerCase().localeCompare(b.nom.toLowerCase())) : CATEGORIES_DEP.map((nom) => ({ id: "", nom }));
      ecran(`<div class="carte"><h3>Ma liste de dépenses</h3><p class="doux">Touchez une catégorie pour la renommer ou la supprimer. Les dépenses déjà notées gardent leur catégorie.</p>
        <div class="liste">${liste.map((c, i) => `<div class="client" data-cd="${i}" role="button" tabindex="0"><span>${esc(c.nom)}</span><span class="doux">✏️</span></div>`).join("")}</div>
        <label for="cdNom">Nouvelle catégorie</label><div class="rangee"><input id="cdNom" placeholder="Nom de la catégorie"><button class="btn principal" id="cdAj" style="flex:0 0 auto;width:auto">+ Ajouter</button></div><div id="cdMsg" class="cache"></div></div>`);
      const enregistrer = async (c, nom) => {
        nom = nom.trim(); if (!nom) return msg($("#cdMsg"), "Indiquez le nom de la catégorie.");
        if (cats.some((x) => x.nom.toLowerCase() === nom.toLowerCase() && x.id !== c.id)) return msg($("#cdMsg"), "Cette catégorie existe déjà");
        // la première fois, la liste de départ devient la liste propre de l'atelier
        if (!cats.length) { for (const n of CATEGORIES_DEP) { const k = { id: uuid(), nom: n }; await API.ecrire("categories_depenses", k.id, k); cats.push(k); } if (c.id === "") c = cats.find((x) => x.nom === c.nom) || { id: "" }; }
        const n = { id: c.id || uuid(), nom }; await API.ecrire("categories_depenses", n.id, n);
        const i = cats.findIndex((x) => x.id === n.id); if (i >= 0) cats[i] = n; else cats.push(n); dessiner();
      };
      $("#cdAj").onclick = () => enregistrer({ id: null }, $("#cdNom").value).catch(() => msg($("#cdMsg"), "Impossible. Vérifiez Internet."));
      document.querySelectorAll("[data-cd]").forEach((el) => el.onclick = async () => {
        const c = liste[+el.dataset.cd], nom = prompt(`Renommer « ${c.nom} » (laissez vide pour la supprimer) :`, c.nom); if (nom === null) return;
        try {
          if (!nom.trim()) {
            if (!confirm(`Supprimer cette catégorie ?\n« ${c.nom} »\nLes dépenses déjà notées gardent leur catégorie.`)) return;
            if (!cats.length) { for (const n of CATEGORIES_DEP) { const k = { id: uuid(), nom: n }; await API.ecrire("categories_depenses", k.id, k); cats.push(k); } }
            const k = cats.find((x) => x.nom === c.nom); if (k) { await supprimerCarnet("categories_depenses", k); cats = cats.filter((x) => x !== k); }
            return dessiner();
          }
          await enregistrer(c, nom);
        } catch (e) { msg($("#cdMsg"), "Impossible. Vérifiez Internet."); }
      });
    };
    dessiner();
  });
}
function depensesPlus(dep, cats, redessiner) {
  const z = document.querySelector("#ecran"); if (!z || $("#gererCats")) return;
  const b = document.createElement("button"); b.className = "btn"; b.id = "gererCats"; b.textContent = "⚙️ Ma liste de catégories de dépenses";
  const cible = $("#dOk"); if (cible) cible.insertAdjacentElement("afterend", b);
  b.onclick = () => aller(page(ecranCategoriesDepenses, "Catégories de dépenses"), "Catégories de dépenses");
  // toucher une dépense : la modifier
  document.querySelectorAll("[data-dsup]").forEach((s) => {
    const ligne = s.closest(".client"); if (!ligne) return; ligne.style.cursor = "pointer";
    ligne.onclick = (ev) => { if (ev.target.closest("[data-dsup]")) return; const d = dep.find((x) => x.id === s.dataset.dsup); if (d) modifierDepense(d, cats, redessiner); };
  });
}
function modifierDepense(d, cats, redessiner) {
  const liste = cats.length ? cats.map((c) => c.nom) : CATEGORIES_DEP;
  ecran(`<div class="carte"><h3>Modifier la dépense</h3>${champ("mdLib", "Détail (facultatif, ex. moteur, facture, repas)", d.libelle || "")}
    <div class="grille">${champ("mdMont", "Montant (F)", d.montant || "", "", 'inputmode="numeric"')}${champ("mdJour", "Date", jourVersSaisie(d.jour || aujourdHui()), "date")}</div>
    <label for="mdCat">Catégorie</label><select id="mdCat">${[...new Set([...liste, d.categorie || "Autre"])].map((c) => `<option ${c === d.categorie ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
    <div id="err" class="bandeau erreur cache"></div><button class="btn principal" id="mdOk">Enregistrer</button><button class="btn" id="mdAnn">Annuler</button></div>`);
  $("#mdAnn").onclick = () => redessiner();
  bouton($("#mdOk"), "Enregistrement…", async () => {
    const montant = entier(valeurDe("mdMont")); if (!montant) { champsMessage("Indiquez le montant."); $("#mdOk").disabled = false; $("#mdOk").textContent = "Enregistrer"; return; }
    Object.assign(d, { libelle: valeurDe("mdLib"), montant, jour: saisieVersJour(valeurDe("mdJour")) || d.jour, categorie: $("#mdCat").value });
    await API.ecrire("depenses", d.id, d); redessiner();
  });
}

// =========================== STATISTIQUES : listes détaillées, paie, confections ===========================
function statsPlus(periodeDans) {
  const z = $("#ecran"); if (!z || $("#statsPlus")) return;
  const tuiles = z.querySelectorAll(".tuiles .tuile");
  const ouvrir = (titre, html) => aller(page(() => ecran(`<div class="carte liste">${html || '<p class="doux">Rien sur cette période.</p>'}</div>`), titre), titre);
  const cmds = C.commandes.filter((c) => periodeDans(c.creeLe ? Math.floor(c.creeLe / MS_JOUR) : c.jourLivraison));
  const lignesCmd = (l) => l.map((c) => `<div class="client" style="cursor:default"><span><span class="num">N° ${c.numero}</span>${esc(nomClient(c.clientId))}<br><span class="doux">${esc(c.nom || "")} · ${esc(libStatut(c.statut))}</span></span><b>${fcfa(c.prix)}</b></div>`).join("");
  if (tuiles[0]) { tuiles[0].style.cursor = "pointer"; tuiles[0].onclick = () => ouvrir("Commandes reçues", lignesCmd(cmds)); }
  if (tuiles[1]) { tuiles[1].style.cursor = "pointer"; tuiles[1].onclick = () => aller(page(ecranClients, "Mes clients"), "Mes clients"); }
  if (tuiles[2]) { tuiles[2].style.cursor = "pointer"; tuiles[2].onclick = () => ouvrir("Argent reçu", C.versements.filter((v) => periodeDans(v.jour)).sort((a, b) => b.jour - a.jour).map((v) => { const c = C.commandes.find((x) => x.id === v.commandeId); return `<div class="ligne"><span>${jourFr(v.jour)} · ${c ? `N° ${c.numero} ${esc(nomClient(c.clientId))}` : ""}</span><b>${fcfa(v.montant)}</b></div>`; }).join("")); }
  const paies = C.paiements.filter((p) => periodeDans(p.jour));
  if (tuiles[3]) { tuiles[3].style.cursor = "pointer"; tuiles[3].onclick = () => ouvrir("Paie du personnel", paies.sort((a, b) => b.jour - a.jour).map((p) => `<div class="ligne"><span>${jourFr(p.jour)} · ${esc((C.employes.find((e) => e.id === p.employeId) || {}).nom || "Employé")}${p.note ? " · " + esc(p.note) : ""}</span><b>${fcfa(p.montant)}</b></div>`).join("")); }
  // confections de l'atelier, par couturier
  const tv = C.travaux.filter((t) => periodeDans(t.jour) && t.valide), parEmp = {};
  tv.forEach((t) => { const k = t.employeId || ""; parEmp[k] = (parEmp[k] || 0) + (t.quantite || 1); });
  const parCouturierCmd = {}; cmds.forEach((c) => { if (c.employeId) parCouturierCmd[c.employeId] = (parCouturierCmd[c.employeId] || 0) + 1; });
  const d = document.createElement("div"); d.id = "statsPlus";
  d.innerHTML = `<div class="carte"><h3>🧵 Confections de l'atelier</h3>${C.employes.length ? C.employes.map((e) => `<div class="ligne"><span>${esc(e.nom)}</span><b>${parEmp[e.id] || 0} confection(s) · ${parCouturierCmd[e.id] || 0} commande(s)</b></div>`).join("") : '<p class="doux">Aucun employé enregistré.</p>'}</div>
    <div class="carte"><h3>👥 Commandes par client</h3>${(() => { const n = {}; cmds.forEach((c) => n[c.clientId] = (n[c.clientId] || 0) + 1); const l = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 15); return l.length ? l.map(([id, k]) => { const c = E.clients.find((x) => x.id === id) || {}; return `<div class="ligne"><span>${esc(c.nom || "Client")}${c.adresse ? `<br><span class="doux">${esc(c.adresse)}</span>` : ""}</span><b>${k}</b></div>`; }).join("") : '<p class="doux">Aucune commande sur cette période.</p>'; })()}</div>
    <p class="doux">Touchez une somme pour voir la liste détaillée.</p>`;
  const t = z.querySelector(".tuiles"); if (t) t.insertAdjacentElement("afterend", d);
}

window.CARNET_PLUS = { ficheClient, commandePlus, ficheArticle, ficheTissu, ecranVente2, argentPlus, ecranHistoriqueBoutique, ecranCategoriesDepenses, depensesPlus, statsPlus, texteCommande };
// la vente de la boutique (modèle OU tissu au mètre, point au client, historique) remplace l'ancienne
window.ecranVente = ecranVente2;
})();
