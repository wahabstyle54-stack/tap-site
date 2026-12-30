// =====================================================================
//  SUITE DE CE QUI MANQUAIT AU SITE (comme l'application Carnet IA) :
//  « Recherche par taille » (toutes les tailles standard), champs de mesure (déplacer, remettre ceux de départ),
//  vidéo de chaque mesure (YouTube), mot de passe oublié, créer un compte,
//  accès des employés et assistants (code d'atelier), rejoindre un atelier avec un code.
// =====================================================================
(function () {
"use strict";
const P = () => window.PHOTO_IA;
const telephone10 = (t) => { let c = String(t || "").replace(/\D/g, ""); if (c.startsWith("00")) c = c.slice(2); if (c.length === 8) c = "223" + c; return c; };
const msgZ = (z, t, ok) => { if (!z) return; z.textContent = t || ""; z.className = t ? ("bandeau" + (ok ? "" : " erreur")) : "cache"; };

// =========================== RECHERCHE PAR TAILLE (GrilleTaillesScreen.kt) ===========================
const GH = [["S", [44, 46], [44, 46], [34, 36]], ["M", [48, 50], [48, 50], [38, 40]], ["L", [52, 54], [52, 54], [42, 44]], ["XL", [56, 58], [56, 58], [46, 48]], ["XXL", [60, 62], [60, 62], [50, 52]], ["3XL", [64, 66], [64, 66], [54, 56]]];
const GF = [["XS", [32, 34], [34, 36], [6, 8]], ["S", [36, 38], [38, 40], [10, 12]], ["M", [40, 42], [42, 44], [14, 16]], ["L", [44, 46], [46, 48], [18, 20]], ["XL", [48, 50], [50, 52], [22, 24]], ["XXL", [52, 54], [54, 56], [26, 28]], ["3XL", [56, 58], [58, 60], [30, 32]]];
const ENF = [[2, 92], [4, 104], [6, 116], [8, 128], [10, 140], [12, 152], [14, 164]];
function chercherTaille(texte, genre, categorie, systeme) {
  const s = String(texte || "").trim().toUpperCase().replace(/ /g, ""); if (!s) return null;
  if (categorie === "ENFANT") {
    const n = parseInt(s.replace(/\D/g, "").slice(0, 3), 10); if (!(n > 0)) return null;
    const l = ENF.reduce((m, x) => Math.abs((n <= 16 ? x[0] : x[1]) - n) < Math.abs((n <= 16 ? m[0] : m[1]) - n) ? x : m, ENF[0]); return String(l[1]);
  }
  const lettre = s === "2XL" ? "XXL" : s === "XXXL" ? "3XL" : s, liste = genre === "HOMME" ? GH : GF;
  if (liste.some((l) => l[0] === lettre)) return lettre;
  if (/[A-Z]/.test(s) && !/^(UK|EU|FR)/.test(s)) return null;
  const n = parseInt(s.replace(/\D/g, "").slice(0, 3), 10); if (!(n > 0)) return null;
  const pl = (l) => systeme === "FRANCAIS" ? l[2] : systeme === "ANGLAIS" ? l[3] : l[1];
  const ex = liste.find((l) => n >= pl(l)[0] && n <= pl(l)[1]); if (ex) return ex[0];
  const ec = (l) => Math.min(Math.abs(n - pl(l)[0]), Math.abs(n - pl(l)[1])), p = liste.reduce((m, l) => ec(l) < ec(m) ? l : m, liste[0]);
  return ec(p) <= 2 ? p[0] : null;
}
function ecranGrilleTailles() {
  const S = { genre: "FEMME", categorie: "ADULTE", systeme: (E.atelier && E.atelier.systemeTailles) || "EUROPEEN", recherche: "", stature: "", vue: null };
  const puces = (nom, l, c) => `<div class="rangee" style="flex-wrap:wrap;gap:6px">${l.map(([k, n]) => `<button class="choix${k === c ? " actif" : ""}" style="flex:0 0 auto;width:auto;padding:6px 12px" data-${nom}="${k}">${esc(n)}</button>`).join("")}</div>`;
  const statureNb = () => { const n = parseFloat(String(S.stature).replace(",", ".")); return isFinite(n) && n > 0 ? n : null; };
  function tableauHtml(taille) {
    const t = P().tableau(S.genre, S.categorie, taille, statureNb(), "NORMAL", "NORMAL"); if (!t) return "<p>Taille standard non trouvée. Vérifiez le genre, la catégorie et le système.</p>";
    const l = (x) => x.map((y) => `<tr><td>${esc(y.nom)}${y.estime ? ' <span class="doux">(estimé)</span>' : ""}</td><td>${String(y.valeur).replace(".", ",")}</td></tr>`).join("");
    return `<p class="doux">${esc(t.reference)}</p><p class="doux">Mesures du haut (cm)</p><table class="petitTableau">${l(t.haut)}</table><p class="doux" style="margin-top:8px">Mesures du bas (cm)</p><table class="petitTableau">${l(t.bas)}</table>
      <p class="doux">Correspondances indicatives : certaines marques décalent d'une taille.</p>`;
  }
  function dessiner() {
    const enfant = S.categorie === "ENFANT", trouvee = chercherTaille(S.recherche, S.genre, S.categorie, S.systeme) || (enfant && statureNb() ? chercherTaille(String(statureNb()), S.genre, "ENFANT", S.systeme) : null);
    const toutes = enfant ? ENF.map((e) => String(e[1])) : (S.genre === "HOMME" ? GH : GF).map((l) => l[0]);
    if (S.vue) {
      ecran(`<div class="carte"><h3>${esc(enfant ? `Taille enfant ${S.vue} cm` : `Taille ${S.vue}`)}</h3>${tableauHtml(S.vue)}
        <button class="btn principal" id="gtClient">👤 Mettre ces mesures dans la fiche d'un client</button><div id="gtChoix"></div><button class="btn" id="gtRetour">← Toutes les tailles</button></div>`);
      $("#gtRetour").onclick = () => { S.vue = null; dessiner(); };
      $("#gtClient").onclick = () => {
        $("#gtChoix").innerHTML = `<input id="gtCh" placeholder="Chercher le client"><div class="liste" id="gtL" style="max-height:280px;overflow:auto"></div>`;
        const remplir = () => { const q = $("#gtCh").value.trim().toLowerCase(); $("#gtL").innerHTML = E.clients.filter((c) => !q || c.nom.toLowerCase().includes(q)).slice(0, 50).map((c) => `<div class="client" data-gc="${esc(c.id)}" role="button" tabindex="0"><span>${esc(c.nom)}</span><span class="doux">${esc(c.telephone || "")}</span></div>`).join("") || '<p class="doux">Aucun client.</p>';
          $("#gtL").querySelectorAll("[data-gc]").forEach((el) => el.onclick = async () => {
            const c = E.clients.find((x) => x.id === el.dataset.gc), t = P().tableau(S.genre, S.categorie, S.vue, statureNb(), "NORMAL", "NORMAL");
            const anc = E.fiches[c.id], valeurs = { ...((anc && anc.valeurs) || {}) }, ch = E.champsBruts && E.champsBruts.length ? E.champsBruts : E.champs;
            const CLE = { c_epaule: "epaules", c_dos: "dos", c_poitrine: "poitrine", c_manche: "manche", c_tour_taille: "tour_taille", c_bassin: "bassin", c_pantalon: "pantalon", c_entrejambe: "entrejambe" };
            [...t.haut, ...t.bas].forEach((l) => { const k = ch.find((x) => (l.cle && (x.cle || CLE[x.id]) === l.cle) || (l.champ && x.id === l.champ)); if (k && !(k.id in valeurs)) valeurs[k.id] = l.valeur; });
            const f = { ...(anc || { valeursIA: [], ventre: "NORMAL", hanches: "NORMAL", aisance: "PRES_DU_CORPS", tailleCorps: "" }), id: c.id, genre: (anc && anc.genre) || S.genre, categorie: (anc && anc.categorie) || S.categorie,
              taille: (anc && anc.taille) || S.vue, valeurs, modifieLe: Date.now() };
            const st = anc && anc.stature != null ? anc.stature : statureNb(); if (st != null) f.stature = st;
            try { await API.ecrire("fiches", c.id, f); E.fiches[c.id] = f; aller(page(() => ecranFiche(c), c.nom), c.nom); } catch (e) { alert("Impossible. Vérifiez Internet."); }
          }); };
        $("#gtCh").oninput = remplir; remplir();
      };
      return;
    }
    ecran(`<div class="carte"><h3>🔎 Recherche par taille</h3>
      ${puces("gg", [["HOMME", "Homme"], ["FEMME", "Femme"]], S.genre)}${puces("gc", [["ADULTE", "Adulte"], ["ENFANT", "Enfant"]], S.categorie)}
      <p class="doux">Système de tailles</p>${puces("gs", [["EUROPEEN", "Européen"], ["ANGLAIS", "Anglais"], ["FRANCAIS", "Français"]], S.systeme)}
      <label for="gtR">${enfant ? "Âge ou stature de l'enfant" : "Taille en lettres (XL) ou en chiffres (56)"}</label><input id="gtR" value="${esc(S.recherche)}" placeholder="${enfant ? "ex. 8 ou 128" : "ex. XL ou 52"}">
      ${!enfant ? `<label for="gtS">Stature (cm), facultatif</label><input id="gtS" inputmode="decimal" value="${esc(S.stature)}">` : ""}
      ${S.recherche ? (trouvee ? `<button class="btn principal" data-gv="${esc(trouvee)}">Taille trouvée : ${esc(enfant ? trouvee + " cm" : trouvee)} — voir ses mesures</button>` : '<p class="bandeau erreur">Taille standard non trouvée. Vérifiez le genre, la catégorie et le système.</p>') : ""}</div>
      <div class="carte"><h3>Toutes les tailles standard</h3><p class="doux">Touchez une taille pour voir ses mesures du haut et du bas.</p>
      ${toutes.map((t) => `<button class="btn" style="background:#BDBDBD;color:#212121;font-weight:700" data-gv="${esc(t)}">${esc(enfant ? t + " cm" : t)}</button>`).join("")}</div>`);
    const lire = () => { const r = $("#gtR"), s = $("#gtS"); if (r) S.recherche = r.value; if (s) S.stature = s.value; };
    [["gg", "genre"], ["gc", "categorie"], ["gs", "systeme"]].forEach(([n, k]) => document.querySelectorAll(`[data-${n}]`).forEach((b) => b.onclick = () => { lire(); S[k] = b.dataset[n]; dessiner(); }));
    $("#gtR").onchange = () => { lire(); dessiner(); };
    if ($("#gtS")) $("#gtS").onchange = () => { lire(); };
    document.querySelectorAll("[data-gv]").forEach((b) => b.onclick = () => { lire(); S.vue = b.dataset.gv; dessiner(); });
  }
  dessiner();
}

// =========================== CHAMPS DE MESURE : déplacer, remettre ceux de départ ===========================
const CHAMPS_DEPART = [["c_tour_cou", "Tour de cou", "", "HAUT"], ["c_epaule", "Largeur d'épaules", "epaules", "HAUT"], ["c_dos", "Largeur dos", "dos", "HAUT"], ["c_poitrine", "Tour de poitrine", "poitrine", "HAUT"],
  ["c_manche", "Longueur manche", "manche", "HAUT"], ["c_tour_bras", "Tour de bras", "", "HAUT"], ["c_poignet", "Poignet", "", "HAUT"], ["c_longueur_haut", "Longueur haut", "", "HAUT"], ["c_longueur_robe", "Longueur robe", "", "HAUT"],
  ["c_tour_taille_nat", "Tour de taille", "", "BAS"], ["c_tour_taille", "Tour de ceinture", "tour_taille", "BAS"], ["c_bassin", "Tour de bassin", "bassin", "BAS"], ["c_tour_cuisse", "Tour de cuisse", "", "BAS"],
  ["c_pantalon", "Longueur pantalon", "pantalon", "BAS"], ["c_entrejambe", "Entrejambe", "entrejambe", "BAS"], ["c_longueur_jupe", "Longueur jupe", "", "BAS"]].map(([id, nom, cle, groupe]) => ({ id, nom, cle, groupe }));
function champsPlus() {
  const zone = $("#rChamps"); if (!zone) return;
  const bruts = () => (E.champsBruts && E.champsBruts.length ? E.champsBruts : E.champs.map((c) => ({ ...c, cle: (CHAMPS_DEPART.find((d) => d.id === c.id) || {}).cle || "" })));
  const sauver = async (l) => { await API.ecrire("reglages", "champs", l); E.champsBruts = l; E.champs = l.map((c) => ({ id: c.id, nom: c.nom, groupe: c.groupe || "HAUT" })); };
  const ajouterBoutons = () => {
    zone.querySelectorAll(".ligneChamp").forEach((l) => {
      if (l.querySelector("[data-dep]")) return;
      const inp = l.querySelector("[data-ch]"); if (!inp) return;
      const b = document.createElement("button"); b.className = "btn petit"; b.style.cssText = "width:auto;margin:0"; b.dataset.dep = inp.dataset.ch; b.title = "Déplacer entre le haut et le bas"; b.textContent = "⇅";
      l.insertBefore(b, l.querySelector("[data-sup]"));
      b.onclick = async () => { const l2 = bruts().map((c) => c.id === b.dataset.dep ? { ...c, groupe: (c.groupe || "HAUT") === "HAUT" ? "BAS" : "HAUT" } : c); try { await sauver(l2); ecranReglages(); } catch (e) { alert("Impossible. Vérifiez Internet."); } };
    });
  };
  ajouterBoutons(); new MutationObserver(ajouterBoutons).observe(zone, { childList: true, subtree: true });
  if (!$("#rRemettre")) {
    const b = document.createElement("button"); b.className = "btn"; b.id = "rRemettre"; b.textContent = "↺ Remettre les champs de départ manquants";
    zone.insertAdjacentElement("afterend", b);
    b.onclick = async () => {
      const l = bruts(), manquants = CHAMPS_DEPART.filter((d) => !l.some((c) => c.id === d.id));
      if (!manquants.length) return alert("Tous les champs de départ sont déjà là.");
      if (!confirm(`Remettre ${manquants.length} champ(s) : ${manquants.map((c) => c.nom).join(", ")} ?`)) return;
      try { await sauver([...l, ...manquants]); ecranReglages(); } catch (e) { alert("Impossible. Vérifiez Internet."); }
    };
  }
}

// =========================== VIDÉO DE CHAQUE MESURE (VideosMesure.kt : YouTube) ===========================
function videosMesures() {
  document.querySelectorAll(".carte.mesures .ligne").forEach((l) => {
    if (l.querySelector(".vidMes")) return;
    const nom = (l.querySelector("span") || {}).textContent || ""; if (!nom) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "btn petit vidMes"; b.style.cssText = "width:auto;margin:0 0 0 6px;flex:0 0 auto"; b.title = `Comment prendre la mesure : ${nom}`; b.setAttribute("aria-label", b.title); b.textContent = "🎥";
    b.onclick = () => window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent(`comment prendre la mesure ${nom.trim().toLowerCase()} couture`), "_blank", "noopener");
    l.appendChild(b);
  });
}

// =========================== CONNEXION : mot de passe oublié, créer un compte (Comptes.kt) ===========================
const masquer = (e) => { const [a, d] = String(e).split("@"); return (a.length <= 2 ? a[0] + "*" : a.slice(0, 2) + "*".repeat(Math.max(1, a.length - 2))) + "@" + d; };
function connexionPlus() {
  const go = $("#go"); if (!go || $("#oubli")) return;
  go.insertAdjacentHTML("afterend", `<button class="btn" id="oubli" type="button">Mot de passe oublié ?</button><button class="btn" id="creer" type="button">➕ Créer un compte</button>`);
  $("#oubli").onclick = () => aller(page(ecranOubli, "Mot de passe oublié"), "Mot de passe oublié");
  $("#creer").onclick = () => aller(page(ecranCreerCompte, "Créer un compte"), "Créer un compte");
}
function ecranOubli() {
  ecran(`<div class="carte"><h3>Mot de passe oublié</h3><p class="doux">Indiquez le numéro de téléphone de votre compte. Un lien pour créer un nouveau mot de passe sera envoyé à votre e-mail de secours.</p>
    <label for="ouT">Numéro de téléphone ou e-mail</label><input id="ouT" inputmode="tel" placeholder="70 00 00 00"><div id="ouM" class="cache"></div><button class="btn principal" id="ouOk">Recevoir le lien</button></div>`);
  if (window.PAYS) PAYS.equiper("ouT");
  $("#ouOk").onclick = async () => {
    const s = $("#ouT").value.trim(); if (!s) return msgZ($("#ouM"), "Indiquez votre numéro de téléphone ou votre e-mail.");
    let email = s.includes("@") ? s.toLowerCase() : "";
    if (!email) {
      // 30 déc. 2026 (comme TAP) : le numéro avec l'indicatif du pays choisi, puis tel qu'il est tapé (anciens comptes)
      const formes = window.PAYS ? PAYS.formes($("#ouT")) : [telephone10(s)];
      for (const n of formes) { email = await API.emailDuNumero(n); if (!email.endsWith("@" + DOMAINE_TECHNIQUE)) break; }
    }
    if (email.endsWith("@" + DOMAINE_TECHNIQUE)) return msgZ($("#ouM"), "Ce compte n'a pas d'e-mail de secours. Connectez-vous avec Google, ou contactez Wahab Couture pour retrouver l'accès.");
    $("#ouOk").disabled = true;
    try { await auth.sendPasswordResetEmail(email); msgZ($("#ouM"), `Un lien a été envoyé à ${masquer(email)}. Ouvrez ce message pour créer un nouveau mot de passe.`, true); }
    catch (e) { msgZ($("#ouM"), /network/.test(e.code || "") ? "Pas de connexion Internet." : "Le lien n'a pas pu être envoyé. Vérifiez le numéro, puis réessayez."); }
    $("#ouOk").disabled = false;
  };
}
function ecranCreerCompte() {
  ecran(`<div class="carte"><h3>Créer un compte</h3><p class="doux">Le compte protège vos données et permet de les retrouver dans l'application Carnet IA et dans TAP.</p>
    <label for="ccN">Nom de l'atelier</label><input id="ccN"><label for="ccT">Votre numéro de téléphone</label><input id="ccT" inputmode="tel" placeholder="70 00 00 00"><p class="doux" style="margin:4px 0 0">Touchez le drapeau pour choisir votre pays.</p>
    <label for="ccM">Mot de passe (6 caractères au moins)</label><input id="ccM" type="password" autocomplete="new-password">
    <label for="ccE">E-mail de secours (facultatif)</label><input id="ccE" inputmode="email"><p class="doux">L'e-mail de secours sert seulement à retrouver l'accès si vous oubliez le mot de passe.</p>
    <div id="ccMsg" class="cache"></div><button class="btn principal" id="ccOk">Créer mon compte</button></div>`);
  if (window.PAYS) PAYS.equiper("ccT");
  $("#ccOk").onclick = async () => {
    const nom = $("#ccN").value.trim(), num = window.PAYS ? PAYS.numero($("#ccT")) : telephone10($("#ccT").value), mdp = $("#ccM").value, sec = $("#ccE").value.trim().toLowerCase();
    const err = !nom ? "Indiquez le nom de votre atelier." : !(num.length >= 9 && num.length <= 15) ? "Numéro de téléphone incorrect." : mdp.length < 6 ? "Le mot de passe doit avoir au moins 6 caractères."
      : sec && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(sec) ? "E-mail de secours incorrect." : "";
    if (err) return msgZ($("#ccMsg"), err);
    $("#ccOk").disabled = true; $("#ccOk").textContent = "Création…";
    try {
      const deja = await db.collection("identifiants").doc(num).get();
      if (deja.exists) throw { message: "Ce numéro a déjà un compte. Revenez en arrière et touchez « Se connecter »." };
      const email = sec || (num + "@" + DOMAINE_TECHNIQUE), r = await auth.createUserWithEmailAndPassword(email, mdp), uid = r.user.uid;
      await db.collection("identifiants").doc(num).set({ email, uid });
      await db.collection("utilisateurs").doc(uid).set({ telephone: num, emailSecours: sec, nomAtelier: nom, creeLe: firebase.firestore.FieldValue.serverTimestamp() });
    } catch (e) {
      const c = e.code || ""; msgZ($("#ccMsg"), c.includes("email-already") ? "Ce numéro ou cet e-mail a déjà un compte." : c.includes("weak-password") ? "Le mot de passe est trop faible." : c.includes("network") ? "Pas de connexion Internet." : (e.message || "Le compte n'a pas pu être créé. Réessayez."));
      $("#ccOk").disabled = false; $("#ccOk").textContent = "Créer mon compte";
    }
  };
}

// =========================== ACCÈS DES EMPLOYÉS ET ASSISTANTS (Adhesion.kt, Equipe.kt) ===========================
const LETTRES = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const nouveauCode = () => { const a = new Uint32Array(8); crypto.getRandomValues(a); return Array.from(a, (x) => LETTRES[x % LETTRES.length]).join(""); };
const formater = (c) => c.length === 8 ? c.slice(0, 4) + " " + c.slice(4) : c;
async function accesEmploye(emp, zone) {
  if (!zone || !emp || !E.uid) return;
  zone.innerHTML = '<p class="doux">Lecture des accès…</p>';
  let acces = [];
  try { const r = await db.collection("ateliers").doc(E.uid).collection("acces").get(); acces = r.docs.map((d) => ({ uid: d.id, ...d.data() })).filter((a) => a.employeId === emp.id); } catch (e) {}
  const nomAt = (E.atelier && E.atelier.nom) || "Mon atelier";
  zone.innerHTML = `<div class="carte"><h3>🔑 Accès à Carnet IA</h3>
    ${acces.length ? acces.map((a) => `<div class="ligne" style="display:block"><b>${a.role === "assistant" ? "Assistant" : "Employé"}</b> · ${esc(a.contact || "")}
      ${a.role === "assistant" ? `<label class="caseLigne"><input type="checkbox" data-pp="${esc(a.uid)}" ${a.peutPayer ? "checked" : ""}> Peut payer les employés <span class="doux">(voir et enregistrer les paiements des employés)</span></label>` : ""}
      <button class="btn" data-ret="${esc(a.uid)}" style="color:#b71c1c">Retirer l'accès</button></div>`).join("")
      : `<p class="doux">Donnez à ${esc(emp.nom || "cet employé")} un code pour qu'il voie son travail dans son application (employé), ou pour qu'il gère l'atelier sans voir vos comptes (assistant). Le nom et le téléphone de vos clients ne sont jamais envoyés à l'employé.</p>`}
    <p style="margin:10px 0 4px"><b>Quel accès ?</b></p><div class="rangee"><button class="btn" id="acEmp" data-ab="codeAcces">🧵 Code employé</button><button class="btn" id="acAss" data-ab="codeAcces">🧑‍💼 Code assistant</button></div>
    <div id="acCode"></div><div id="acMsg" class="cache"></div></div>`;
  const creer = async (role) => {
    const code = nouveauCode();
    try { await db.collection("codes").doc(code).set({ atelier: E.uid, nomAtelier: nomAt, employeId: emp.id, nom: emp.nom, role, expire: firebase.firestore.Timestamp.fromMillis(Date.now() + 7 * 86400000) }); }
    catch (e) { return msgZ($("#acMsg"), "Le code n'a pas pu être créé. Vérifiez Internet."); }
    const texte = `Bonjour ${emp.nom}. Voici votre code pour rejoindre l'atelier « ${nomAt} » dans l'application Carnet IA : ${formater(code)}\n\n• Nouveau sur Carnet IA : installez l'application, touchez « J'ai un code d'atelier », puis entrez ce code.\n• Déjà sur Carnet IA : menu ☰ → Mon compte → « Rejoindre un atelier », puis entrez ce code.\n\nAstuce : copiez ce message, le code se met tout seul. Il est valable 7 jours.`;
    const n = telephone10(emp.telephone);
    $("#acCode").innerHTML = `<div class="carte" style="text-align:center"><p class="doux">Code pour ${esc(emp.nom)}</p><b style="font-size:30px;letter-spacing:3px">${formater(code)}</b>
      <p class="doux">Accès ${role === "assistant" ? "assistant" : "employé"}. Il sert une seule fois, pendant 7 jours.</p>
      <a class="btn principal" target="_blank" rel="noopener" href="https://wa.me/${n.length >= 9 ? n : ""}?text=${encodeURIComponent(texte)}">Envoyer par WhatsApp</a>
      <a class="btn" href="sms:${n.length >= 9 ? "+" + n : ""}?body=${encodeURIComponent(texte)}">Envoyer par SMS</a><button class="btn" id="acCopier">📋 Copier le message</button></div>`;
    $("#acCopier").onclick = async () => { try { await navigator.clipboard.writeText(texte); $("#acCopier").textContent = "Copié ✔"; } catch (e) {} };
  };
  $("#acEmp").onclick = () => creer("employe"); $("#acAss").onclick = () => creer("assistant");
  zone.querySelectorAll("[data-pp]").forEach((c) => c.onchange = async () => { try { await db.collection("ateliers").doc(E.uid).collection("acces").doc(c.dataset.pp).update({ peutPayer: c.checked }); } catch (e) { c.checked = !c.checked; msgZ($("#acMsg"), "Impossible. Vérifiez Internet."); } });
  zone.querySelectorAll("[data-ret]").forEach((b) => b.onclick = async () => {
    if (!confirm(`Retirer l'accès ?\n${emp.nom} ne pourra plus ouvrir votre atelier dans Carnet IA.`)) return;
    try {
      const at = db.collection("ateliers").doc(E.uid), employe = at.collection("employes").doc(emp.id), confies = await employe.collection("confies").get(), p = db.batch();
      p.delete(at.collection("acces").doc(b.dataset.ret)); p.delete(db.collection("membres").doc(b.dataset.ret).collection("ateliers").doc(E.uid));
      confies.docs.forEach((d) => p.delete(employe.collection("confies").doc(d.id))); p.delete(employe);
      await p.commit(); accesEmploye(emp, zone);
    } catch (e) { msgZ($("#acMsg"), "Impossible. Vérifiez Internet."); }
  });
}
function rejoindreAtelier(zone, apres) {
  if (!zone) return;
  zone.insertAdjacentHTML("beforeend", `<div class="carte"><h3>🔑 Rejoindre un atelier</h3><p class="doux">Le patron d'un atelier vous a envoyé un code ? Entrez-le ici pour travailler avec lui. Votre propre carnet n'est pas touché.</p>
    <label for="rjC">Code d'atelier (8 lettres et chiffres)</label><input id="rjC" autocapitalize="characters" placeholder="ABCD 2345"><div id="rjM" class="cache"></div><button class="btn principal" id="rjOk">Vérifier le code</button></div>`);
  let info = null;
  $("#rjOk").onclick = async () => {
    const brut = $("#rjC").value, m = brut.match(/([A-HJKMNP-Z2-9]{4}) ?([A-HJKMNP-Z2-9]{4})/i), code = m ? (m[1] + m[2]).toUpperCase() : brut.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (info && info.code === code) {
      $("#rjOk").disabled = true;
      try {
        const uid = E.uid, p = db.batch(), contact = E.compte || (auth.currentUser && auth.currentUser.email) || "";
        p.set(db.collection("membres").doc(uid), { atelier: info.atelier, employeId: info.employeId, role: info.role, code, nom: info.nom });
        p.set(db.collection("membres").doc(uid).collection("ateliers").doc(info.atelier), { atelier: info.atelier, employeId: info.employeId, role: info.role, code, nom: info.nom, nomAtelier: info.nomAtelier });
        p.set(db.collection("ateliers").doc(info.atelier).collection("acces").doc(uid), { employeId: info.employeId, role: info.role, nom: info.nom, contact, peutPayer: false, depuis: firebase.firestore.FieldValue.serverTimestamp() });
        p.delete(db.collection("codes").doc(code)); await p.commit();
        msgZ($("#rjM"), `C'est fait : vous avez rejoint l'atelier « ${info.nomAtelier} ».`, true); if (apres) setTimeout(apres, 900);
      } catch (e) { msgZ($("#rjM"), "Impossible de rejoindre l'atelier. Vérifiez Internet, puis réessayez."); $("#rjOk").disabled = false; }
      return;
    }
    if (code.length !== 8) return msgZ($("#rjM"), "Le code a 8 caractères. Vérifiez-le.");
    try {
      const f = await db.collection("codes").doc(code).get();
      if (!f.exists) return msgZ($("#rjM"), "Ce code n'existe pas, ou il a déjà servi. Demandez un nouveau code au propriétaire de l'atelier.");
      const d = f.data(), exp = d.expire && d.expire.toMillis ? d.expire.toMillis() : 0;
      if (exp <= Date.now()) return msgZ($("#rjM"), "Ce code a expiré. Demandez un nouveau code au propriétaire de l'atelier.");
      if (d.atelier === E.uid) return msgZ($("#rjM"), "Ce code est un code de votre propre atelier.");
      info = { code, atelier: d.atelier, nomAtelier: d.nomAtelier || "", employeId: d.employeId || "", nom: d.nom || "", role: d.role === "assistant" ? "assistant" : "employe" };
      msgZ($("#rjM"), `Atelier « ${info.nomAtelier} » — accès ${info.role === "assistant" ? "assistant" : "employé"} pour ${info.nom}. Touchez « Rejoindre » pour confirmer.`, true);
      $("#rjOk").textContent = "Rejoindre cet atelier";
    } catch (e) { msgZ($("#rjM"), "Pas de réponse. Vérifiez la connexion internet."); }
  };
}


// =========================== MON NUMÉRO ET MOT DE PASSE (29 déc. 2026) ===========================
// Un compte créé avec Google n'a pas de mot de passe : sur iPhone, Google peut ne pas s'ouvrir.
// Ici, connecté avec Google, on ajoute un numéro de téléphone et un mot de passe AU MÊME COMPTE
// (mêmes données, dans le site et dans les applications). Ensuite : se connecter avec le numéro et ce mot de passe.
function ecranNumeroMotDePasse() {
  const u = auth.currentUser; if (!u) return;
  const fournisseurs = (u.providerData || []).map((x) => x.providerId);
  const aMdp = fournisseurs.includes("password"), avecGoogle = fournisseurs.includes("google.com");
  if (aMdp || !avecGoogle || !u.email) {
    ecran(`<div class="carte"><h3>📱 Mon numéro et mot de passe</h3><div class="bandeau ok">Votre compte a déjà un mot de passe. Pour vous connecter (iPhone, autre téléphone) : écrivez votre numéro de téléphone et votre mot de passe, puis touchez « Se connecter ».</div>
      <p class="doux">Mot de passe oublié ? Déconnectez-vous, puis touchez « Mot de passe oublié ? ».</p></div>`);
    return;
  }
  ecran(`<div class="carte"><h3>📱 Ajouter mon numéro et un mot de passe</h3>
    <p class="doux">Votre compte s'ouvre avec Google (${esc(u.email)}). Ajoutez votre numéro et un mot de passe : vous pourrez aussi vous connecter avec eux, sur iPhone ou sur un autre téléphone. C'est le même compte : vous retrouvez les mêmes clients, mesures et patrons, dans le site et dans les applications.</p>
    <label for="nmT">Votre numéro de téléphone</label><input id="nmT" inputmode="tel" placeholder="70 00 00 00">
    <label for="nmM">Mot de passe (6 caractères au moins)</label><input id="nmM" type="password" autocomplete="new-password">
    <label for="nmM2">Retapez le mot de passe</label><input id="nmM2" type="password" autocomplete="new-password">
    <div id="nmMsg" class="cache"></div><button class="btn principal" id="nmOk">Ajouter</button></div>`);
  if (window.PAYS) PAYS.equiper("nmT");
  $("#nmOk").onclick = async () => {
    const num = window.PAYS ? PAYS.numero($("#nmT")) : telephone10($("#nmT").value), mdp = $("#nmM").value, mdp2 = $("#nmM2").value;
    const err = !(num.length >= 9 && num.length <= 15) ? "Numéro de téléphone incorrect." : mdp.length < 6 ? "Le mot de passe doit avoir au moins 6 caractères." : mdp !== mdp2 ? "Les deux mots de passe ne sont pas les mêmes." : "";
    if (err) return msgZ($("#nmMsg"), err);
    const b = $("#nmOk"); b.disabled = true; b.textContent = "Enregistrement…";
    try {
      const deja = await db.collection("identifiants").doc(num).get();
      if (deja.exists && deja.data().uid && deja.data().uid !== u.uid) throw { message: "Ce numéro est déjà utilisé par un autre compte. Écrivez un autre numéro." };
      const cred = firebase.auth.EmailAuthProvider.credential(u.email, mdp);
      try { await u.linkWithCredential(cred); }
      catch (e) {
        if (!String(e.code || "").includes("requires-recent-login")) throw e;
        // Google demande une connexion récente : on la refait, puis on recommence
        const g = new firebase.auth.GoogleAuthProvider(); g.setCustomParameters({ login_hint: u.email });
        await u.reauthenticateWithPopup(g); await u.linkWithCredential(cred);
      }
      await db.collection("identifiants").doc(num).set({ email: u.email, uid: u.uid });
      try { const f = await db.collection("utilisateurs").doc(u.uid).get(); if (!(f.exists && f.data().telephone)) await db.collection("utilisateurs").doc(u.uid).set({ telephone: num }, { merge: true }); } catch (e) {}
      ecran(`<div class="carte"><h3>✔ C'est fait</h3><div class="bandeau ok">Vous pouvez maintenant vous connecter avec le numéro ${esc(num)} et votre mot de passe, sur iPhone ou sur un autre téléphone. Google marche toujours aussi.</div></div>`);
    } catch (e) {
      const c = e.code || "";
      msgZ($("#nmMsg"), c.includes("provider-already-linked") ? "Votre compte a déjà un mot de passe." : c.includes("credential-already-in-use") || c.includes("email-already-in-use") ? "Cette adresse a déjà un autre compte avec mot de passe." : c.includes("weak-password") ? "Le mot de passe est trop faible." : c.includes("popup") ? "La fenêtre Google ne s'est pas ouverte. Réessayez, ou autorisez les fenêtres." : c.includes("network") ? "Pas de connexion Internet." : (e.message || "Ce n'est pas enregistré. Réessayez."));
      b.disabled = false; b.textContent = "Ajouter";
    }
  };
}
window.CARNET_PLUS2 = { ecranGrilleTailles, champsPlus, videosMesures, connexionPlus, accesEmploye, rejoindreAtelier, chercherTaille, ecranNumeroMotDePasse };
})();
