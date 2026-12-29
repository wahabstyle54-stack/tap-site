// ============================================================
// ASSISTANT VOCAL GÉNÉRAL DU SITE (TAP + Carnet IA)
// Un seul assistant pour tout le site : il ouvre les pages, trace les patrons TAP,
// remplit les fiches, les commandes, les rendez-vous, les paiements, répond aux questions
// sur les chiffres, appuie sur les boutons de la page, et guide l'utilisateur partout.
// Rien n'est enregistré sans « valider » (dit ou touché).
// Le cerveau (comprendre une phrase) est dans cerveau.js.
// ============================================================
(function () {
"use strict";
const B = window.ASS_CERVEAU;
const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
const A = { ouvert: false, ecoute: false, conversation: true, silences: 0, attente: null, resultats: null, une: null, dernier: null, reco: null, parle: false };
const enAnglais = () => typeof EN === "function" && EN();
const tr = (fr, en) => (enAnglais() ? (en != null ? en : B.traduireReponse(fr)) : fr);
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
async function attendreQue(test, ms = 4000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const r = test(); if (r) return r; } catch (e) {} await attendre(80); } return null; }
const visible = (el) => !!el && el.offsetParent !== null && !el.closest(".cache");
const F = (n) => fcfa(n);
const cap = (s) => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);

// ============================================================
// L'INTERFACE : le bouton micro et le panneau
// ============================================================
const style = document.createElement("style");
style.textContent = `
#assBtn{position:fixed;right:16px;bottom:18px;z-index:9000;width:64px;height:64px;border-radius:50%;border:0;background:linear-gradient(135deg,#1F3A5F,#3b6fb0);color:#fff;font-size:30px;box-shadow:0 6px 18px #0005;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;margin:0}
#assBtn.ecoute{background:linear-gradient(135deg,#c62828,#ef5350);animation:assPouls 1.2s infinite}
@keyframes assPouls{0%{box-shadow:0 0 0 0 #ef535088}70%{box-shadow:0 0 0 18px #ef535000}100%{box-shadow:0 0 0 0 #ef535000}}
#assPan{position:fixed;left:50%;transform:translateX(-50%);bottom:92px;z-index:9001;width:min(560px,calc(100vw - 20px));max-height:min(72vh,640px);display:flex;flex-direction:column;background:#fff;border-radius:18px;box-shadow:0 12px 40px #0006;overflow:hidden;font-size:16px;color:#1a1c1e}
#assPan .tete{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1F3A5F;color:#fff}
#assPan .tete b{flex:1;font-size:17px}
#assPan .tete button{width:auto;min-height:36px;margin:0;padding:4px 10px;background:#ffffff22;color:#fff;border:0;border-radius:10px;font-size:14px}
#assPan .corps{padding:10px 12px;overflow:auto;flex:1}
#assPan .bulle{border-radius:14px;padding:9px 12px;margin:6px 0;white-space:pre-wrap;line-height:1.4}
#assPan .moi{background:#e8f0fb;margin-left:28px}
#assPan .lui{background:#f4f6f8;margin-right:18px}
#assPan .moi.provisoire{opacity:.6;font-style:italic}
#assPan .attente{border:2px solid #B7791F;background:#fff8ec;border-radius:14px;padding:10px 12px;margin:8px 0}
#assPan .attente .rangee{display:flex;gap:8px;margin-top:8px}
#assPan .attente button{flex:1;margin:0}
#assPan .res{display:flex;flex-direction:column;gap:6px;margin:6px 0}
#assPan .res button{text-align:left;margin:0;min-height:44px;padding:6px 10px;display:block;width:100%}
#assPan .res small{display:block;color:#5b6470;font-weight:400}
#assPan .puces{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
#assPan .puces button{width:auto;margin:0;min-height:36px;padding:4px 10px;font-size:14px}
#assPan .pied{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #e6eaf0;align-items:center}
#assPan .pied input{flex:1;margin:0;min-height:46px}
#assPan .pied button{width:auto;margin:0;min-height:46px;padding:0 14px}
#assPan .parler{background:#c62828!important;color:#fff!important;border:0!important;font-weight:700}
#assPan .parler.on{background:#1b5e20!important}
.ass-rempli{outline:3px solid #2e7d32!important;background:#eaf7ea!important;transition:background .4s}
.ass-montre{outline:3px solid #B7791F!important;outline-offset:2px}
@media (max-width:600px){#assPan{bottom:86px;max-height:46vh}#assPan .tete b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#assPan .tete button{padding:4px 8px}}
@media (min-width:900px){#assPan{left:auto;right:16px;transform:none;width:420px;bottom:92px;max-height:62vh}}
#assPan.petit .corps{max-height:96px}
#assPan.petit .corps>*:not(:last-child){display:none}
body.lv-ouvert #assBtn{bottom:96px}
body.lv-ouvert #assPan{bottom:auto;top:64px;max-height:46vh}
body.lv-ouvert #assPan .corps{max-height:110px}
body.lv-ouvert #assPan .corps>*:not(:last-child){display:none}`;
document.head.appendChild(style);

const btn = document.createElement("button");
btn.id = "assBtn"; btn.type = "button"; btn.setAttribute("aria-label", "Assistant vocal"); btn.title = "Assistant vocal (Ctrl + Espace)"; btn.textContent = "🎤"; btn.className = "cache"; btn.setAttribute("data-nt", "1");
document.body.appendChild(btn);
const pan = document.createElement("div");
pan.id = "assPan"; pan.className = "cache"; pan.setAttribute("data-nt", "1"); pan.setAttribute("role", "dialog");
document.body.appendChild(pan);

function dessinerPanneau() {
  pan.innerHTML = `<div class="tete"><b>🎤 ${tr("Assistant vocal", "Voice assistant")}</b>
      <button id="assPetit" aria-label="${tr("Réduire", "Minimise")}">▾</button><button id="assAide">${tr("Aide", "Help")}</button><button id="assIci">${tr("Où suis-je ?", "Where am I?")}</button><button id="assFermer" aria-label="${tr("Fermer", "Close")}">✕</button></div>
    <div class="corps" id="assCorps"></div>
    <div class="pied"><button class="parler" id="assParler">🎤 ${tr("Parler", "Speak")}</button>
      <input id="assTexte" placeholder="${tr("Ou écrivez ici…", "Or type here…")}" aria-label="${tr("Écrire une demande", "Type a request")}" enterkeyhint="send">
      <button id="assEnvoyer" aria-label="${tr("Envoyer", "Send")}">➤</button></div>`;
  $("#assFermer").onclick = fermer;
  $("#assPetit").onclick = () => { pan.classList.toggle("petit"); $("#assPetit").textContent = pan.classList.contains("petit") ? "▴" : "▾"; };
  $("#assAide").onclick = () => traiter(tr("aide", "help"), true);
  $("#assIci").onclick = () => traiter("où suis-je", true);
  $("#assParler").onclick = () => (A.ecoute ? arreterEcoute() : ecouter());
  const envoyer = () => { const t = $("#assTexte").value.trim(); if (!t) return; $("#assTexte").value = ""; traiter(t); };
  $("#assEnvoyer").onclick = envoyer;
  $("#assTexte").onkeydown = (e) => { if (e.key === "Enter") envoyer(); };
}
const corps = () => $("#assCorps");
function ajouterBulle(qui, texte, provisoire) {
  const c = corps(); if (!c) return null;
  if (qui === "moi") c.querySelectorAll(".moi.provisoire").forEach((x) => x.remove());
  const d = document.createElement("div"); d.className = "bulle " + qui + (provisoire ? " provisoire" : ""); d.textContent = texte;
  c.appendChild(d); while (c.children.length > 40) c.firstChild.remove();
  c.scrollTop = c.scrollHeight; return d;
}
function ajouterHtml(html) { const c = corps(); if (!c) return null; const d = document.createElement("div"); d.innerHTML = html; c.appendChild(d); c.scrollTop = c.scrollHeight; return d; }

function ouvrir() {
  if (!A.ouvert) { dessinerPanneau(); A.ouvert = true; pan.classList.remove("cache");
    ajouterBulle("lui", tr("Bonjour ! Je vous écoute. Dites par exemple « trace un pantalon homme », « nouveau client », « combien j'ai encaissé ce mois ? », « où suis-je ? ». Touchez « Aide » pour tout voir.",
      "Hello! I'm listening. Say for example « draw trousers for a man », « new client », « how much did I earn this month? », « where am I? ». Tap « Help » to see everything."));
    if (!Reco) ajouterBulle("lui", (window.SUR_IOS ? tr("Cet iPhone ne peut pas écouter la voix ici : écrivez votre demande en bas, ou ouvrez le site dans Safari (iOS 14.5 ou plus récent).", "This iPhone cannot listen to speech here: type your request below, or open the site in Safari (iOS 14.5 or newer).") : tr("Ce navigateur ne sait pas écouter la voix : écrivez votre demande en bas (ou ouvrez le site dans Chrome).", "This browser cannot listen to speech: type your request below (or open the site in Chrome).")));
  }
}
function fermer() { arreterEcoute(); try { speechSynthesis.cancel(); } catch (e) {} A.ouvert = false; pan.classList.add("cache"); btn.classList.remove("ecoute"); }
btn.onclick = () => { if (!A.ouvert) { ouvrir(); ecouter(); } else if (A.ecoute) arreterEcoute(); else ecouter(); };
document.addEventListener("keydown", (e) => { if (e.ctrlKey && e.code === "Space" && E.uid) { e.preventDefault(); btn.click(); } });
setInterval(() => { const ok = !!E.uid; btn.classList.toggle("cache", !ok); if (!ok && A.ouvert) fermer(); }, 700);

// ============================================================
// LA VOIX : écouter et parler
// ============================================================
function majBoutons() {
  btn.classList.toggle("ecoute", A.ecoute);
  const b = $("#assParler"); if (b) { b.classList.toggle("on", A.ecoute); b.textContent = A.ecoute ? "⏹ " + tr("Stop", "Stop") : "🎤 " + tr("Parler", "Speak"); }
}
// Écoute continue : l'assistant ne coupe plus au premier petit silence.
// Il garde ce qui est dit, et n'agit qu'après un vrai silence :
//  - un ordre court (« ouvre l'agenda », « le premier », « valider ») : environ 1,3 s ;
//  - une phrase pas encore claire, un paiement, un rendez-vous : environ 2,5 s ;
//  - une dictée de mesures, de client ou de commande : environ 4 s, puis il remplit et demande
//    « J'enregistre, ou j'attends la suite ? » (« enregistre » = valider, « attends » = il continue d'écouter).
const DICTEES = new Set(["Mesures", "Identite", "Complete", "CommandeDictee"]);
const PHRASES_LONGUES = new Set(["Inconnu", "Bouton", "Paiement", "Depense", "NouveauRdv", "Confier", "PaieEmploye", "Tap", "Chercher", "Question", "Boutique"]);
function optsCourants() {
  const ctx = contexte();
  const actif = document.querySelector("[data-vet].actif");
  const opts = { resultats: !!(A.resultats && A.resultats.length), uneParUne: !!A.une, attente: !!A.attente, ecran: ctx, champsTap: ctx === "tap" ? champsTap() : null, vetementTap: actif ? actif.dataset.vet : null };
  return { ctx, opts, champs: ctx === "tap" ? opts.champsTap : champsCarnet() };
}
function delaiSilence(texte) {
  const [t, finValider] = B.retirerMotDeFin(texte);
  if (finValider || !t) return 400;
  try {
    const { opts, champs } = optsCourants();
    const it = B.comprendre(enAnglais() ? B.versFrancais(t) : t, champs, opts);
    if (DICTEES.has(it.t)) return 4000;
    if (PHRASES_LONGUES.has(it.t)) return 2500;
  } catch (e) {}
  return 1300;
}
function envoyerTampon() {
  clearTimeout(A.minuteur); A.minuteur = null;
  const texte = (A.tampon || "").trim(), alts = A.alts;
  A.tampon = ""; A.tamponAvant = ""; A.alts = null;
  A.envoi = true; if (A.reco) { try { A.reco.abort(); } catch (e) {} }
  A.ecoute = false; majBoutons();
  document.querySelectorAll("#assPan .moi.provisoire").forEach((x) => x.remove());
  if (texte) traiter(texte, false, alts && alts.length ? alts : null);
}
function ecouter() {
  ouvrir();
  if (!Reco) { const t = $("#assTexte"); if (t) t.focus(); return; }
  if (A.ecoute) return;
  try { speechSynthesis.cancel(); } catch (e) {}
  const r = new Reco(); A.reco = r; A.envoi = false;
  r.lang = enAnglais() ? "en-GB" : "fr-FR"; r.interimResults = true; r.maxAlternatives = 3; r.continuous = true;
  let entendu = false;
  const avant = A.tamponAvant || "";
  r.onresult = (ev) => {
    if (r !== A.reco) return;
    let txt = "", prov = "", dernier = null, nFin = 0;
    for (let i = 0; i < ev.results.length; i++) {
      const x = ev.results[i], t = x[0].transcript.trim();
      if (!x.isFinal) { prov += " " + t; continue; }
      nFin++; dernier = Array.from(x).map((a) => a.transcript.trim());
      // certains téléphones renvoient la phrase entière à chaque fois : on ne la répète pas
      const st = B.simple(t), sx = B.simple(txt);
      if (sx && st.startsWith(sx)) txt = t; else if (sx && sx.endsWith(st)) {} else txt = (txt + " " + t).trim();
    }
    prov = prov.trim();
    A.tampon = (avant + " " + txt).trim();
    A.alts = nFin === 1 && !avant && dernier ? dernier : null;
    const vu = (A.tampon + " " + prov).trim();
    if (vu) { entendu = true; A.silences = 0; ajouterBulle("moi", vu, true); }
    clearTimeout(A.minuteur);
    // tant qu'il parle encore (texte provisoire), on attend la fin ; sinon on attend le silence
    const d = prov ? 4000 : (A.tampon ? delaiSilence(A.tampon) : 0);
    if (d) A.minuteur = setTimeout(() => { if (prov) A.tampon = vu; envoyerTampon(); }, d);
  };
  r.onerror = (ev) => {
    if (ev.error === "not-allowed" || ev.error === "service-not-allowed") { A.conversation = false; if (window.SUR_IOS) repondre("Le micro n'est pas autorisé. Sur iPhone : Réglages, Safari, Microphone, Autoriser. Activez aussi la dictée : Réglages, Général, Clavier, Activer la dictée. Puis réessayez.", "The microphone is not allowed. On iPhone: Settings, Safari, Microphone, Allow. Also turn on dictation: Settings, General, Keyboard, Enable Dictation. Then try again."); else repondre("Le micro n'est pas autorisé. Autorisez le micro pour ce site (le cadenas à côté de l'adresse), puis réessayez.", "The microphone is not allowed. Allow the microphone for this site (the padlock next to the address), then try again."); }
    else if (ev.error === "network") repondre("La reconnaissance vocale a besoin d'internet. Vérifiez la connexion, puis réessayez.", "Speech recognition needs internet. Check the connection, then try again.");
    else if (ev.error === "audio-capture") repondre("Aucun micro trouvé sur cet appareil.", "No microphone found on this device.");
  };
  r.onend = () => {
    if (r !== A.reco) return;
    A.ecoute = false; majBoutons();
    if (A.envoi || !A.ouvert || A.parle) return;
    // le navigateur a coupé tout seul alors qu'une phrase est en cours : on garde le texte et on réécoute
    if (A.tampon || A.minuteur) { A.tamponAvant = A.tampon || ""; setTimeout(() => { if (A.ouvert && !A.parle && !A.ecoute) ecouter(); }, 150); return; }
    if (!entendu) {
      A.silences++;
      document.querySelectorAll("#assPan .moi.provisoire").forEach((x) => x.remove());
      if (A.silences >= 3) { A.silences = 0; A.question = false; ajouterBulle("lui", tr("Je n'entends plus rien : je m'arrête. Touchez « Parler » pour continuer.", "I can't hear anything: I'm stopping. Tap « Speak » to continue.")); return; }
    }
    if (A.conversation) setTimeout(() => { if (A.ouvert && !A.parle && !A.ecoute) ecouter(); }, 300);
  };
  try { r.start(); A.ecoute = true; majBoutons(); } catch (e) { A.ecoute = false; majBoutons(); }
}
function arreterEcoute() { clearTimeout(A.minuteur); A.minuteur = null; A.tampon = ""; A.tamponAvant = ""; A.envoi = true; if (A.reco) { try { A.reco.abort(); } catch (e) {} } A.ecoute = false; majBoutons(); }

function parler(texte, fin) {
  if (!window.speechSynthesis || !texte) { if (fin) fin(); return; }
  try {
    speechSynthesis.cancel(); if (typeof chercherVoixFr === "function" && !VOIX_FR) chercherVoixFr();
    const u = new SpeechSynthesisUtterance(texte.replace(/[«»•📏📝✂🎤⭐✔🔒]/g, " ").replace(/\bF\b/g, enAnglais() ? "francs" : "francs").replace(/N°/g, enAnglais() ? "number" : "numéro"));
    u.lang = enAnglais() ? "en-GB" : "fr-FR"; u.rate = 1; if (typeof VOIX_FR !== "undefined" && VOIX_FR) u.voice = VOIX_FR;
    let fait = false; const finir = () => { if (fait) return; fait = true; A.parle = false; clearInterval(garde); if (fin) fin(); };
    let garde = null; u.onend = finir; u.onerror = finir; A.parle = true;
    setTimeout(() => { try { speechSynthesis.resume(); speechSynthesis.speak(u); garde = setInterval(() => { try { if (!speechSynthesis.speaking) finir(); } catch (e) {} }, 400); } catch (e) { finir(); } }, 60);
    setTimeout(finir, 3000 + texte.length * 90);
  } catch (e) { A.parle = false; if (fin) fin(); }
}
/** La réponse : écrite dans le panneau, dite à voix haute, puis on réécoute (conversation). */
function repondre(fr, en, ditFr, ditEn) {
  if (A.poserQuestion && /Vérifiez, puis dites « valider »/.test(fr)) {
    A.poserQuestion = false; A.question = true;
    const sansFr = (t) => t && t.replace(/\s*(Vérifiez, puis d|D)ites « valider »[^.]*\./g, "").trim() + " J'enregistre, ou j'attends la suite ?";
    const sansEn = (t) => t && t.replace(/\s*(Check, then s|S)ay « validate »[^.]*\./g, "").trim() + " Shall I save, or wait for more?";
    fr = sansFr(fr); en = sansEn(en || fr); ditFr = ditFr && sansFr(ditFr); ditEn = ditEn && sansEn(ditEn);
  }
  const ecrit = tr(fr, en), dit = enAnglais() ? (ditEn || ecrit) : (ditFr || ecrit);
  // sur le patron, le panneau se fait petit pour laisser voir le dessin
  const surPatron = contexte() === "patron"; if (surPatron !== !!A.petitAuto) { A.petitAuto = surPatron; pan.classList.toggle("petit", surPatron); const b = $("#assPetit"); if (b) b.textContent = surPatron ? "▴" : "▾"; }
  ajouterBulle("lui", ecrit);
  parler(dit, () => { if (A.ouvert && A.conversation && A.reprendre && Reco) ecouter(); });
}

// ============================================================
// L'ÉCRAN OUVERT
// ============================================================
function contexte() {
  if ($("#calc") && document.querySelector('[id^="m_"]')) return "tap";
  if ($(".onglets") && $("#corps")) return "patron";
  if ($("#enreg") && $("#nom") && document.querySelector("[data-champ]")) return "fiche";
  if ($("#mod") && $("#cl") && $("#ok")) return "commande";
  return "autre";
}
const titrePage = () => ($("#titre") ? $("#titre").textContent.trim() : "");
const champsCarnet = () => (E.champs || []).map((c) => ({ id: c.id, nom: c.nom }));
function champsTap() {
  return Array.from(document.querySelectorAll('[id^="m_"]')).map((i) => ({ id: i.id.slice(2), nom: ((i.closest(".ligne") || {}).querySelector ? i.closest(".ligne").querySelector("span").textContent : i.id).replace(/\(facultatif\)/i, "").trim(), el: i }));
}
function remplir(el, v) { if (!el) return; el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); el.classList.add("ass-rempli"); setTimeout(() => el.classList.remove("ass-rempli"), 4000); }
const nombreTxt = (v) => String(v).replace(".", ",");
const montrer = (el) => { if (!el) return; el.classList.add("ass-montre"); el.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => el.classList.remove("ass-montre"), 2500); };
const ouvrirPage = (fn, titre) => { try { arreterVideo(); } catch (e) {} aller(page(fn, titre), titre); };
const accueil = () => { try { arreterVideo(); } catch (e) {} E.pile = []; aller(page(ecranAccueil, "TAP et Carnet de mesure")); };

// ============================================================
// LES DONNÉES
// ============================================================
async function carnetPret() {
  if (!carnetAbonne()) { repondre("Cette partie (commandes, agenda, paiements, personnel, statistiques) est réservée aux abonnés Carnet IA. Les clients et leurs mesures restent gratuits.", "This part (orders, calendar, payments, staff, statistics) is for Carnet IA subscribers. Clients and their measurements stay free."); return false; }
  if (!C.charge) { try { await chargerCarnet(); } catch (e) { repondre("Je n'arrive pas à lire vos données. Vérifiez Internet.", "I can't read your data. Check the internet."); return false; } }
  return true;
}
function scoreNom(nomComplet, dit) {
  const n = B.simple(nomComplet), q = B.simple(dit).replace(/^(le |la |l |monsieur |madame |mademoiselle |client |cliente )+/, "");
  if (!q) return 0;
  if (n === q) return 4;
  if (n.startsWith(q + " ") || n.endsWith(" " + q)) return 3;
  if (n.includes(q)) return 2.5;
  const mn = n.split(" "), mq = q.split(" ").filter((w) => w.length > 1);
  if (!mq.length) return 0;
  let ok = 0; for (const w of mq) if (mn.some((x) => x === w || B.Phon.pareil(x, w))) ok++;
  if (ok === mq.length) return 2;
  return ok ? ok / mq.length : 0;
}
function trouver(liste, dit, nom = (x) => x.nom) {
  const s = liste.map((x) => [x, scoreNom(nom(x), dit)]).filter((x) => x[1] >= 1).sort((a, b) => b[1] - a[1]);
  if (!s.length) return [];
  const best = s[0][1]; return s.filter((x) => x[1] === best).map((x) => x[0]);
}
const trouverClients = (dit) => trouver(E.clients, dit);
const trouverEmployes = (dit) => trouver(C.employes, dit);
const commandeNum = (n) => C.commandes.find((c) => c.numero === n);
const commandesDe = (cl) => C.commandes.filter((c) => c.clientId === cl.id).sort((a, b) => (b.numero || 0) - (a.numero || 0));
const jourDeMs = (ms) => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / MS_JOUR);

/** Garde de quoi défaire la dernière chose enregistrée. */
function retenir(liste, avant, apres, libelle) { A.dernier = { liste, avant, apres, libelle }; }
async function ecrireC(liste, objet, cle, libelle) {
  const tab = C[cle], i = tab ? tab.findIndex((x) => x.id === objet.id) : -1, avant = i >= 0 ? { ...tab[i] } : null;
  await API.ecrire(liste, objet.id, objet);
  if (tab) { if (i >= 0) tab[i] = objet; else tab.push(objet); }
  retenir(liste, avant, objet, libelle);
}

// ============================================================
// LES RÉSULTATS (« le premier », « le deuxième »…) et la demande en attente
// ============================================================
function montrerResultats(liste, titreFr, titreEn) {
  A.resultats = liste;
  const d = ajouterHtml(`<div class="res">${liste.map((r, i) => `<button class="btn" data-r="${i}"><b>${i + 1}. ${esc(r.titre)}</b>${r.sous ? `<small>${esc(r.sous)}</small>` : ""}</button>`).join("")}</div>`);
  d.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => choisir(+b.dataset.r + 1));
}
function choisir(rang) {
  const l = A.resultats || []; const r = rang === -1 ? l[l.length - 1] : l[rang - 1];
  if (!r) return repondre("Il n'y a pas de résultat numéro " + rang + ".", "There is no result number " + rang + ".");
  A.resultats = null; r.ouvrir();
}
function proposer(resumeFr, resumeEn, faire, dejaRempli) {
  A.attente = { faire };
  const d = ajouterHtml(`<div class="attente">${esc(tr(resumeFr, resumeEn))}<div class="rangee"><button class="btn principal" id="assValider">✔ ${tr("Valider", "Validate")}</button><button class="btn" id="assAnnuler">✕ ${tr("Annuler", "Cancel")}</button></div></div>`);
  d.querySelector("#assValider").onclick = () => traiter(tr("valider", "validate"), true);
  d.querySelector("#assAnnuler").onclick = () => traiter(tr("annule", "cancel"), true);
  repondre(resumeFr + " Dites « valider » pour enregistrer, ou « annule ».", resumeEn + " Say « validate » to save, or « cancel ».");
}
/** Redessine la page ouverte après un enregistrement (sauf les fiches en cours de saisie). */
function rafraichir() {
  const ctx = contexte(); if (ctx === "fiche" || ctx === "commande" || ctx === "tap" || ctx === "patron") return;
  const fn = E.pile[E.pile.length - 1]; if (fn) { try { fn(); } catch (e) {} }
}
async function valider() {
  if (A.attente) {
    const a = A.attente; A.attente = null;
    document.querySelectorAll("#assPan .attente button").forEach((b) => b.disabled = true);
    try { await a.faire(); rafraichir(); } catch (e) { console.error(e); repondre("Je n'ai pas pu enregistrer. Vérifiez Internet et réessayez.", "I could not save. Check the internet and try again."); }
    return;
  }
  if (A.une) return finUneParUne(true);
  const ctx = contexte();
  if (ctx === "fiche") { $("#enreg").click(); await attendre(900); const e = $("#err"); if (e && !e.classList.contains("cache") && e.textContent) return repondre(e.textContent); return repondre("C'est enregistré.", "It's saved."); }
  if (ctx === "commande") { $("#ok").click(); await attendre(900); const e = $("#err"); if (e && visible(e) && e.textContent) return repondre(e.textContent); return repondre("C'est enregistré.", "It's saved."); }
  if (ctx === "tap") return voirPatron();
  repondre("Il n'y a rien à valider ici. Dictez d'abord des mesures, une commande, un paiement…", "There is nothing to validate here. First dictate measurements, an order, a payment…");
}

// ============================================================
// TRAITER UNE PHRASE
// ============================================================
async function traiter(phrase, touche, alternatives) {
  ouvrir();
  A.reprendre = !touche;
  ajouterBulle("moi", phrase);
  let [texte, finValider] = B.retirerMotDeFin(phrase);
  if (!texte && finValider) texte = "valider";
  const enFr = (t) => (enAnglais() ? B.versFrancais(t) : t);
  const { ctx, opts, champs } = optsCourants();
  let it = B.comprendre(enFr(texte), champs, opts);
  // une autre façon d'entendre la phrase est peut-être mieux comprise
  if ((it.t === "Inconnu" || it.t === "Bouton") && alternatives && alternatives.length > 1) {
    for (const alt of alternatives.slice(1)) { const x = B.comprendre(enFr(B.retirerMotDeFin(alt)[0]), champs, opts); if (x.t !== "Inconnu" && x.t !== "Bouton") { it = x; break; } }
  }
  // réponse à « J'enregistre, ou j'attends la suite ? » : « non » veut dire « attends », pas « efface »
  const enQuestion = A.question; A.question = false;
  if (enQuestion && it.t === "Annuler" && !it.tout) it = { t: "Attendre" };
  // après une dictée de vive voix sur une fiche ou une commande : remplir, puis demander s'il faut enregistrer
  A.poserQuestion = !touche && !finValider && DICTEES.has(it.t);
  try { await executer(it, ctx); } catch (e) { console.error(e); repondre("Une erreur est arrivée. Réessayez, s'il vous plaît.", "Something went wrong. Please try again."); }
  A.poserQuestion = false;
  if (!["fiche", "commande"].includes(contexte()) && A.question && !A.attente) A.question = false;
  if (finValider && it.t !== "Valider" && (A.attente || ["fiche", "commande"].includes(contexte()))) setTimeout(() => valider(), 600);
}

async function executer(it, ctx) {
  switch (it.t) {
    case "Valider":
      // « enregistre la commande de Moussa » alors que l'écran montre la commande d'un autre client : c'est une nouvelle commande pour Moussa
      if (it.commande && it.nom && ctx === "commande" && !A.attente) {
        const s = $("#cl"), choisi = s && s.selectedIndex >= 0 ? B.simple(s.options[s.selectedIndex].text) : "";
        const mots = B.simple(it.nom).split(" ").filter((m) => m.length > 1);
        if (choisi && mots.length && !mots.some((m) => choisi.includes(m))) return commandeDictee({ client: it.nom }, ctx);
      }
      return valider();
    case "Attendre": A.reprendre = true; return repondre("D'accord, j'attends. Continuez, je vous écoute.", "OK, I'm waiting. Go on, I'm listening.");
    case "CommandePour": return commandeDictee({ client: it.nom }, ctx);
    case "Annuler":
      A.attente = null; A.une = null; A.resultats = null;
      document.querySelectorAll("#assPan .attente").forEach((x) => x.remove());
      return repondre(it.tout ? "D'accord, j'ai tout effacé. Rien n'est enregistré." : "D'accord, je ne remplis rien.", it.tout ? "OK, I cleared everything. Nothing is saved." : "OK, I won't fill anything.");
    case "Politesse":
      if (it.merci) { A.conversation = false; arreterEcoute(); return repondre("Avec plaisir ! À bientôt.", "You're welcome! See you soon."); }
      return repondre("Bonjour, je vous écoute.", "Hello, I'm listening.");
    case "Choisir": return choisir(it.rang);
    case "Aide": return aide();
    case "OuSuisJe": return ouSuisJe(ctx);
    case "Retour": if (E.pile.length <= 1) return repondre("Vous êtes déjà sur la première page.", "You are already on the first page."); retour(); return repondre("Je reviens à l'écran précédent.", "Going back to the previous screen.");
    case "Ouvrir": return ouvrirEcran(it.ecran);
    case "Tap": return tap(it, ctx);
    case "VoirPatron": return voirPatron();
    case "Mesures": return mesures(it, ctx);
    case "Identite": return identite(it, ctx);
    case "Complete":
      // « cliente Sylvie, robe brodée, prix… » : une commande pour un client déjà connu (ou dictée sur l'écran de commande)
      if (it.commande && !it.tel && !it.adr && !(it.mesures && it.mesures.valeurs.length) && it.nom && (ctx === "commande" || trouverClients(it.nom).length)) return commandeDictee({ ...it.commande, client: it.nom }, ctx);
      return complete(it, ctx);
    case "CommandeDictee": return commandeDictee(it, ctx);
    case "DeClient": return deClient(it);
    case "Chercher": return chercher(it);
    case "Question": return question(it);
    case "Confier": return confier(it);
    case "NouveauRdv": return nouveauRdv(it);
    case "Paiement": return paiement(it);
    case "Statut": return statut(it);
    case "Depense": return depense(it);
    case "PaieEmploye": return paieEmploye(it);
    case "UneParUne": return uneParUne(it, ctx);
    case "UneValeur": case "UnePasse": case "UneRetour": case "UneFin": return pasUneParUne(it);
    case "Defaire": return defaire();
    case "Enlever": return enlever(it, ctx);
    case "Formule": case "Expliquer": return formule(it);
    case "Langue": stocker.ecrire("langue", it.en ? "en" : "fr"); repondre(it.en ? "The site switches to English." : "Le site passe en français."); setTimeout(() => location.reload(), 1500); return;
    case "Deconnecter": return proposer("Se déconnecter du site ?", "Sign out of the site?", async () => { await API.deconnecter(); });
    case "Actualiser": repondre("J'actualise la page.", "Refreshing the page."); setTimeout(() => location.reload(), 900); return;
    case "Defiler": window.scrollBy({ top: (it.bas ? 1 : -1) * window.innerHeight * 0.7, behavior: "smooth" }); return repondre(it.bas ? "Je descends." : "Je monte.", it.bas ? "Scrolling down." : "Scrolling up.");
    case "Boutique": return boutique(it);
    case "Bouton": return bouton(it.texte, ctx);
    default: return inconnu();
  }
}
function inconnu() {
  repondre("Je n'ai pas compris. Pouvez-vous répéter autrement ? Dites « aide » pour voir des exemples, ou « où suis-je » pour savoir ce que je peux faire sur cette page.",
    "I did not understand. Can you say it another way? Say « help » for examples, or « where am I » to know what I can do on this page.");
}

// ============================================================
// OUVRIR LES PAGES
// ============================================================
async function ouvrirEcran(e) {
  const C_ = (fn, t, fr, en) => { ouvrirPage(fn, t); repondre(fr, en); };
  switch (e) {
    case "ACCUEIL": accueil(); return repondre("Voici l'accueil : TAP, Carnet IA, le pack et les vidéos.", "Here is the home page: TAP, Carnet IA, the pack and the videos.");
    case "TAP": return C_(ecranEspaceTap, "TAP", "Voici TAP. Dites par exemple « trace un pantalon homme ».", "Here is TAP. Say for example « draw trousers for a man ».");
    case "CARNET": return C_(ecranEspaceCarnet, "Carnet IA", "Voici Carnet IA : clients, commandes, agenda, personnel, boutique, statistiques.", "Here is Carnet IA: clients, orders, calendar, staff, shop, statistics.");
    case "CLIENTS": return C_(ecranClients, "Mes clients", "Voici vos clients. Dites un nom pour ouvrir sa fiche, par exemple « fiche de Moussa ».", "Here are your clients. Say a name to open the file, for example « Moussa's file ».");
    case "PRISE_MESURES": C_(ecranClients, "Mes clients", "Choisissez le client, ou dites « nouveau client », ou « prends les mesures de Moussa » : je demande les mesures une par une.", "Choose the client, or say « new client », or « take measurements of Moussa »: I ask the measurements one by one."); return;
    case "NOUVEAU_CLIENT": ouvrirPage(() => ecranFiche(null), "Nouveau client"); return repondre("Voici la fiche d'un nouveau client. Dites le nom, le téléphone, l'adresse, puis les mesures, par exemple « nom Awa Diarra, téléphone 76 12 34 56, tour de taille 82 ».", "Here is a new client form. Say the name, phone, address, then the measurements.");
    case "NOUVELLE_COMMANDE": if (!(await carnetPret())) return; ouvrirPage(() => ecranCommande(null), "Nouvelle commande"); return repondre("Voici une nouvelle commande. Dictez par exemple : « cliente Sylvie, robe brodée, prix 25 000, avance 10 000, livraison mardi ».", "Here is a new order. Dictate for example: « client Sylvie, embroidered dress, price 25000, deposit 10000, delivery Tuesday ».");
    case "COMMANDES": return C_(ecranCommandes, "Commandes", "Voici les commandes. Dites « commande 25 », « commandes de Sylvie », ou « commandes à livrer cette semaine ».", "Here are the orders.");
    case "AGENDA": return C_(ecranAgenda, "Agenda", "Voici l'agenda. Dites par exemple « rendez-vous avec Awa mardi à 10 h pour l'essayage ».", "Here is the calendar. Say for example « appointment with Awa on Tuesday at 10 for the fitting ».");
    case "PERSONNEL": return C_(ecranPersonnel, "Personnel", "Voici l'atelier et le personnel. Dites « confie la commande 25 à Bakary » ou « paie Bakary 15 000 ».", "Here are the workshop and staff.");
    case "NOUVEL_EMPLOYE": if (!(await carnetPret())) return; ouvrirPage(() => ecranEmploye(null), "Nouvel employé"); return repondre("Voici la fiche d'un nouvel employé.", "Here is a new employee form.");
    case "JOURNAL": return C_(ecranJournal, "Journal de l'atelier", "Voici le journal de l'atelier : ce que les assistants ont fait.", "Here is the workshop log.");
    case "ESPACE_EMPLOYE": return C_(ecranEspaceEmploye, "Espace employé", "Voici l'espace employé.", "Here is the employee space.");
    case "STATISTIQUES": case "DEPENSES": return C_(ecranStatistiques, "Statistiques et dépenses", "Voici les statistiques et les dépenses. Demandez par exemple « combien j'ai encaissé ce mois ? » ou dites « dépense courant 12 000 ».", "Here are the statistics and expenses.");
    case "BOUTIQUE": return C_(ecranBoutique, "Boutique", "Voici la boutique : modèles, tissus, ventes et dépenses.", "Here is the shop: models, fabrics, sales and expenses.");
    case "ASTUCES": return C_(ecranAstuces, "Astuces", "Voici les astuces de Wahab Couture.", "Here are the tips.");
    case "FORMULES": return C_(ecranFormules, "Vidéos des formules", "Voici les formules en vidéo. Dites par exemple « formules de pantalon ».", "Here are the video formulas.");
    case "ANNONCES": return C_(ecranAnnonces, "Annonces", "Voici les annonces et les nouveautés.", "Here are the announcements.");
    case "ABONNEMENTS": return C_(ecranAbonnements, "Mes abonnements", "Voici vos abonnements TAP et Carnet IA.", "Here are your TAP and Carnet IA subscriptions.");
    case "PACK": return C_(ecranPack, "TAP + Carnet IA", "Voici le pack TAP + Carnet IA.", "Here is the TAP + Carnet IA pack.");
    case "TELECHARGER": try { lancerGuide("telech"); } catch (x) {} return repondre("Voici la vidéo : comment télécharger l'application et payer.", "Here is the video: how to download the app and pay.");
    case "GUIDE_TAP": try { lancerGuide("tap"); } catch (x) {} return repondre("Voici le guide vidéo de TAP.", "Here is the TAP video guide.");
    case "GUIDE_CARNET": try { lancerGuide("carnet"); } catch (x) {} return repondre("Voici le guide vidéo de Carnet IA.", "Here is the Carnet IA video guide.");
    case "REGLAGES": case "TARIFS": case "PROFIL_ATELIER": case "CHAMPS_MESURE":
      ouvrirPage(ecranReglages, "Réglages");
      if (e === "PROFIL_ATELIER") { await attendre(200); montrer($("#rLogoChoisir") || $("#rNom")); return repondre("Voici le profil de l'atelier : nom, téléphone, adresse et logo.", "Here is the workshop profile: name, phone, address and logo."); }
      if (e === "CHAMPS_MESURE") { await attendre(200); montrer($("#rChamps")); return repondre("Voici les champs de mesure : vous pouvez les renommer, en ajouter ou en retirer.", "Here are the measurement fields."); }
      if (e === "TARIFS") { await attendre(200); montrer($("#tNom")); return repondre("Voici les tarifs de confection.", "Here are the sewing rates."); }
      return repondre("Voici les réglages.", "Here are the settings.");
    case "MESURE_STANDARD": ouvrirPage(() => ecranTap({ montrerStd: true }), "Tracer un patron"); return repondre("Voici la mesure standard, pour un client absent : choisissez la catégorie, le vêtement et la taille.", "Here is the standard measurement, for an absent client.");
    case "POCHES": return C_(ecranPiecesTap, "Poches, col et poignet", "Voici les poches, le col et le poignet.", "Here are the pockets, collar and cuff.");
    case "PATRONS": return C_(ecranPatronsEnregistres, "Patrons enregistrés", "Voici vos patrons enregistrés.", "Here are your saved patterns.");
    case "MONTAGES": return C_(ecranMontages, "Vidéos de montage", "Voici les vidéos de montage.", "Here are the assembly videos.");
    case "PHOTO_IA": return repondre("La mesure par photo (IA) se fait dans l'application Carnet IA sur le téléphone. Sur le site, je peux prendre les mesures à la voix : dites « prends les mesures de Moussa ».", "Photo measurement (AI) is in the Carnet IA phone app. On the site I can take measurements by voice: say « take measurements of Moussa ».");
  }
  inconnu();
}

// ============================================================
// TAP : TRACER À LA VOIX
// ============================================================
async function tap(it, ctx) {
  if (it.ouvrirSeul && ctx !== "tap") return ouvrirEcran("TAP");
  let cl = null;
  if (it.client) {
    const l = trouverClients(it.client);
    if (!l.length) repondre(`Je n'ai pas trouvé de client « ${it.client} ». Je trace sans client : dictez les mesures.`, `I did not find the client « ${it.client} ». Drawing without a client: dictate the measurements.`);
    else if (l.length > 1) return montrerResultats(l.slice(0, 8).map((c) => ({ titre: c.nom, sous: c.telephone, ouvrir: () => tap({ ...it, client: null, clientObj: c }, contexte()) }))), repondre(`Plusieurs clients s'appellent « ${it.client} ». Lequel ?`, `Several clients are called « ${it.client} ». Which one?`);
    else cl = l[0];
  }
  if (it.clientObj) cl = it.clientObj;
  if (ctx !== "tap" || cl || it.standard) {
    const st = {};
    if (cl) { st.client = cl; st.m = mesuresDuClient(cl); st.categorie = categorieDuClient(cl); }
    if (it.categorie) st.categorie = it.categorie;
    if (it.vetement) st.vetement = it.vetement;
    if (it.modele) st.modele = it.modele;
    if (it.standard) st.montrerStd = true;
    ouvrirPage(() => ecranTap(st), "Tracer un patron");
  } else {
    // sur la page TAP : on touche les mêmes boutons que l'utilisateur
    if (it.categorie) { const b = document.querySelector(`[data-cat="${it.categorie}"]`); if (b) b.click(); await attendre(60); }
    if (it.vetement) { const b = document.querySelector(`[data-vet="${it.vetement}"]`); if (b) b.click(); else return repondre(`Le vêtement « ${it.vetement} » n'existe pas pour cette catégorie.`, `The garment « ${it.vetement} » does not exist for this category.`); await attendre(60); }
    if (it.modele) { const b = document.querySelector(`[data-mod="${it.modele}"]`); if (b) b.click(); await attendre(60); }
  }
  await attendre(120);
  if (it.standard && it.taille) { const s = $("#stdTaille"); if (s) { const o = Array.from(s.options).find((x) => B.simple(x.textContent).includes(String(it.taille))); if (o) { s.value = o.value; montrer(s); } } }
  const cat = (document.querySelector("[data-cat].actif") || {}).dataset, vet = (document.querySelector("[data-vet].actif") || {}).dataset, mod = document.querySelector("[data-mod].actif");
  const txt = (sel) => { const el = document.querySelector(sel); return el ? el.textContent.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]/gu, "").replace(/\s+/g, " ").trim() : ""; };
  const quoi = [vet && txt("[data-vet].actif"), mod && mod.textContent.trim(), cat && txt("[data-cat].actif .nom") || (cat && txt("[data-cat].actif"))].filter(Boolean).join(" · ");
  const manque = champsTap().filter((c) => !c.el.value && !/facultatif/i.test(c.el.closest(".ligne").textContent)).map((c) => enLangue(c.nom));
  if (it.standard) return repondre(`Mesure standard : ${quoi}. Choisissez la taille, puis touchez « Utiliser cette taille ».`, `Standard measurement: ${quoi}. Choose the size, then tap « Use this size ».`);
  if (cl && !manque.length) return repondre(`${quoi}, pour ${cl.nom} : toutes les mesures sont là. Dites « voir le patron ».`, `${quoi}, for ${cl.nom}: all measurements are here. Say « show the pattern ».`);
  repondre(`${quoi}${cl ? ", pour " + cl.nom : ""}. Dictez les mesures${manque.length ? " : " + manque.join(", ") : ""}. Puis dites « voir le patron ».`,
    `${quoi}${cl ? ", for " + cl.nom : ""}. Dictate the measurements${manque.length ? ": " + manque.join(", ") : ""}. Then say « show the pattern ».`);
}
async function voirPatron() {
  if (contexte() !== "tap") { if (contexte() === "patron") return repondre("Le patron est affiché. Dites « dos », « vidéo », « sur le tissu », « pièces », « placement » ou « agrandir ».", "The pattern is shown. Say « back », « video », « on the fabric », « pieces », « placement » or « zoom in »."); return repondre("Dites d'abord ce que vous tracez, par exemple « trace un pantalon homme ».", "First say what you draw, for example « draw trousers for a man »."); }
  $("#calc").click();
  await attendre(150);
  const e = $("#err"); if (e && !e.classList.contains("cache") && e.textContent) return repondre(e.textContent + " Dictez-les, puis redites « voir le patron ».", null);
  const ok = await attendreQue(() => $(".onglets"), 9000);
  if (!ok) return repondre("Le calcul prend du temps…", "The calculation is taking time…");
  const onglets = Array.from(document.querySelectorAll(".onglets [data-i]")).map((b) => b.textContent.trim());
  repondre(`Voici le patron. Parties : ${onglets.join(", ")}. Dites le nom d'une partie, ou « vidéo » pour le voir se tracer, « sur le tissu », « pièces », « placement », « agrandir », « imprimer », « enregistrer le patron ».`,
    `Here is the pattern. Parts: ${onglets.join(", ")}. Say a part name, or « video » to watch it being drawn, « on the fabric », « pieces », « placement », « zoom in », « print », « save the pattern ».`);
}

// ============================================================
// MESURES, FICHE CLIENT
// ============================================================
const enLangue = (t) => (enAnglais() && typeof traduireEN === "function" ? traduireEN(t) : t);
function nomChamp(id, champs) { const c = champs.find((x) => x.id === id); return enLangue(c ? c.nom : id); }
async function assurerFiche(nouveau) {
  if (contexte() === "fiche" && !nouveau) return true;
  ouvrirPage(() => ecranFiche(null), "Nouveau client");
  return !!(await attendreQue(() => contexte() === "fiche"));
}
function remplirMesures(m, ctx) {
  const tapM = ctx === "tap", champs = tapM ? champsTap() : champsCarnet(), faits = [];
  for (const [id, v] of m.valeurs) {
    const el = tapM ? $("#m_" + id) : document.querySelector(`[data-champ="${CSS.escape(id)}"]`);
    if (el) { remplir(el, nombreTxt(v)); faits.push(nomChamp(id, champs) + " " + nombreTxt(v)); }
  }
  return faits;
}
function montrerDoutes(m, ctx) {
  if (!m.doutes || !m.doutes.length) return;
  const champs = ctx === "tap" ? champsTap() : champsCarnet();
  m.doutes.forEach(([nom, v]) => {
    const sug = B.suggestions(nom, champs); const liste = sug.length ? sug : champs.slice(0, 8);
    const d = ajouterHtml(`<div class="puces"><span style="align-self:center">« ${esc(nom)} ${nombreTxt(v)} » → </span>${liste.map((c) => `<button class="btn" data-c="${esc(c.id)}">${esc(c.nom)}</button>`).join("")}</div>`);
    d.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => {
      B.apprendre(nom, b.dataset.c);
      const el = ctx === "tap" ? $("#m_" + b.dataset.c) : document.querySelector(`[data-champ="${CSS.escape(b.dataset.c)}"]`); remplir(el, nombreTxt(v));
      d.remove(); repondre(`C'est rempli. Je retiens que « ${nom} » veut dire ${nomChamp(b.dataset.c, champs)}.`, `Filled in. I'll remember that « ${nom} » means ${nomChamp(b.dataset.c, champs)}.`);
    });
  });
}
async function mesures(m, ctx) {
  if (m.tap || ctx === "tap") {
    const faits = remplirMesures(m, "tap"); montrerDoutes(m, "tap");
    const manque = champsTap().filter((c) => !c.el.value && !/facultatif/i.test(c.el.closest(".ligne").textContent)).map((c) => c.nom);
    if (!faits.length) return repondre(`Je ne suis pas sûr du nom de ces mesures (${m.douteux.join(", ")}). Touchez le bon champ : je m'en souviendrai.`, `I'm not sure of the name of these measurements (${m.douteux.join(", ")}). Tap the right field: I'll remember.`);
    return repondre(`C'est rempli : ${faits.join(", ")}.${m.douteux.length ? " Pas compris : " + m.douteux.join(", ") + "." : ""} ${manque.length ? "Il manque : " + manque.join(", ") + "." : "Dites « voir le patron »."}`,
      `Filled in: ${faits.join(", ")}.${m.douteux.length ? " Not understood: " + m.douteux.join(", ") + "." : ""} ${manque.length ? "Missing: " + manque.join(", ") + "." : "Say « show the pattern »."}`);
  }
  if (ctx !== "fiche") { await assurerFiche(); ajouterBulle("lui", tr("J'ai ouvert la fiche d'un nouveau client.", "I opened a new client form.")); }
  const faits = remplirMesures(m, "fiche"); montrerDoutes(m, "fiche");
  if (!faits.length) return repondre(`Je ne suis pas sûr du nom de ces mesures (${m.douteux.join(", ")}). Touchez le bon champ : je m'en souviendrai.`, null);
  repondre(`C'est rempli : ${faits.join(", ")}.${m.douteux.length ? " Pas compris : " + m.douteux.join(", ") + "." : ""} Vérifiez, puis dites « valider » pour enregistrer.`,
    `Filled in: ${faits.join(", ")}.${m.douteux.length ? " Not understood: " + m.douteux.join(", ") + "." : ""} Check, then say « validate » to save.`);
}
async function identite(x, ctx) {
  // un autre nom sur la fiche d'un client déjà enregistré : c'est un nouveau client (on ne renomme jamais par erreur)
  if (ctx === "fiche" && x.nom && !/^(Nouveau client|New client)/.test(titrePage()) && $("#nom") && $("#nom").value && B.simple($("#nom").value) !== B.simple(x.nom)) ctx = "autre";
  if (ctx !== "fiche") { await assurerFiche(true); ajouterBulle("lui", tr("J'ai ouvert la fiche d'un nouveau client.", "I opened a new client form.")); }
  const faits = [];
  if (x.nom) { remplir($("#nom"), x.nom); faits.push(tr("nom", "name") + " " + x.nom); }
  if (x.tel) { remplir($("#tel"), x.tel); faits.push(tr("téléphone", "phone") + " " + x.tel); }
  if (x.adr) { remplir($("#adr"), x.adr); faits.push(tr("adresse", "address") + " " + x.adr); }
  if (x.mesures) { faits.push(...remplirMesures(x.mesures, "fiche")); montrerDoutes(x.mesures, "fiche"); }
  const double = x.nom && E.clients.some((c) => B.simple(c.nom) === B.simple(x.nom) && c.nom !== titrePage());
  repondre(`C'est rempli : ${faits.join(", ")}.${double ? " Attention, un client du même nom existe déjà." : ""} Vérifiez, puis dites « valider » pour enregistrer.`,
    `Filled in: ${faits.join(", ")}.${double ? " Careful, a client with the same name already exists." : ""} Check, then say « validate » to save.`);
}
async function complete(x, ctx) {
  await identite({ nom: x.nom, tel: x.tel, adr: x.adr, mesures: x.mesures }, ctx);
  if (!x.commande) return;
  const k = x.commande;
  if (!carnetAbonne()) return ajouterBulle("lui", tr("(La commande n'est pas enregistrée : les commandes sont réservées aux abonnés Carnet IA.)", "(The order is not saved: orders are for Carnet IA subscribers.)"));
  const resume = [k.vetement, k.prix ? "prix " + F(k.prix) : "", k.avance ? "avance " + F(k.avance) : "", k.jour ? "livraison " + jourFr(k.jour) : ""].filter(Boolean).join(", ");
  proposer(`Le client et sa commande : ${resume}.`, `The client and the order: ${resume}.`, async () => {
    if (!(await carnetPret())) return;
    const nom = $("#nom") ? $("#nom").value.trim() : x.nom;
    $("#enreg").click();
    const cl = await attendreQue(() => { const e = $("#err"); if (e && !e.classList.contains("cache") && e.textContent) return "err"; return E.clients.find((c) => B.simple(c.nom) === B.simple(nom)); }, 8000);
    if (cl === "err") return repondre($("#err").textContent + " Corrigez, puis redites « valider ».", null);
    if (!cl) return repondre("Je n'ai pas pu enregistrer le client. Vérifiez la fiche.", "I could not save the client. Check the form.");
    const c = await creerCommande(cl, k);
    repondre(`C'est enregistré : ${cl.nom} et la commande N° ${c.numero}.`, `Saved: ${cl.nom} and order No. ${c.numero}.`);
    await attendre(800); ouvrirPage(() => ecranCommande(c), "Commande N° " + c.numero);
  });
}
async function creerCommande(cl, k) {
  const c = { id: uuid(), numero: C.commandes.reduce((m, x) => Math.max(m, x.numero || 0), 0) + 1, clientId: cl.id, nom: k.vetement || "Commande", prix: k.prix || 0, jourLivraison: k.jour || aujourdHui() + 7, employeId: "", statut: "EN_ATTENTE", note: "",
    photosTissu: [], photosModele: [], liensModele: [], creeLe: Date.now(), confieLe: 0, envoiModele: false, envoiTissu: false, envoiMesures: false, vocaux: [], envoiRecommandations: false };
  await API.ecrire("commandes", c.id, c); C.commandes.unshift(c);
  if (k.avance > 0) { const v = { id: uuid(), commandeId: c.id, montant: k.avance, jour: aujourdHui() }; await API.ecrire("versements", v.id, v); C.versements.push(v); }
  retenir("commandes", null, c, "la commande N° " + c.numero);
  return c;
}

// ---------------- mesures une par une ----------------
async function uneParUne(x, ctx) {
  if (x.client) {
    const l = trouverClients(x.client);
    if (!l.length) return repondre(`Je n'ai pas trouvé de client « ${x.client} ». Dites « nouveau client » d'abord.`, `I did not find the client « ${x.client} ». Say « new client » first.`);
    if (l.length > 1) return montrerResultats(l.map((c) => ({ titre: c.nom, sous: c.telephone, ouvrir: () => { ouvrirPage(() => ecranFiche(c), c.nom); setTimeout(() => uneParUne({}, "fiche"), 300); } }))), repondre("Plusieurs clients ont ce nom. Lequel ?", "Several clients have this name. Which one?");
    ouvrirPage(() => ecranFiche(l[0]), l[0].nom); await attendreQue(() => contexte() === "fiche");
  } else if (ctx !== "fiche") await assurerFiche();
  A.une = { i: 0, champs: champsCarnet() };
  repondre(`Je demande les mesures une par une. Dites le nombre ; « passe » pour sauter ; « non » si la précédente est fausse ; « terminé » pour finir. ${A.une.champs[0].nom} ?`,
    `I ask the measurements one by one. Say the number; « skip » to skip; « no » if the previous one is wrong; « finished » to end. ${A.une.champs[0].nom}?`);
  montrer(document.querySelector(`[data-champ="${CSS.escape(A.une.champs[0].id)}"]`));
}
function pasUneParUne(x) {
  const u = A.une; if (!u) return inconnu();
  const el = (i) => document.querySelector(`[data-champ="${CSS.escape(u.champs[i].id)}"]`);
  if (x.t === "UneFin") return finUneParUne(false);
  if (x.t === "UneRetour") { u.i = Math.max(0, u.i - 1); montrer(el(u.i)); return repondre(`D'accord. ${u.champs[u.i].nom} ?`, `OK. ${u.champs[u.i].nom}?`); }
  if (x.t === "UneValeur") { if (x.correction && u.i > 0) u.i--; remplir(el(u.i), nombreTxt(x.valeur)); }
  u.i++;
  if (u.i >= u.champs.length) return finUneParUne(false);
  montrer(el(u.i));
  repondre(`${u.champs[u.i].nom} ?`, `${u.champs[u.i].nom}?`);
}
function finUneParUne(enregistrer) {
  A.une = null;
  if (enregistrer) return valider();
  repondre("C'est fini. Vérifiez la fiche, puis dites « valider » pour enregistrer.", "Done. Check the form, then say « validate » to save.");
}
function enlever(x, ctx) {
  const tapM = ctx === "tap", champs = tapM ? champsTap() : champsCarnet(), c = B.champDe(x.nom, champs);
  if (!c) return repondre(`Je ne trouve pas le champ « ${x.nom} » sur cette page.`, `I can't find the field « ${x.nom} » on this page.`);
  const el = tapM ? $("#m_" + c.id) : document.querySelector(`[data-champ="${CSS.escape(c.id)}"]`);
  if (!el) return repondre(`Ouvrez d'abord la fiche du client.`, `First open the client's form.`);
  remplir(el, ""); repondre(`J'ai enlevé ${c.nom}.`, `I removed ${c.nom}.`);
}

// ============================================================
// COMMANDES
// ============================================================
async function commandeDictee(k, ctx) {
  if (!(await carnetPret())) return;
  let cl = null, note = "";
  if (k.client) { const l = trouverClients(k.client); if (l.length === 1) cl = l[0]; else note = l.length ? tr(" (plusieurs clients : choisissez-le à la main)", " (several clients: choose by hand)") : tr(` (client « ${k.client} » introuvable : choisissez-le à la main)`, ` (client « ${k.client} » not found: choose by hand)`); }
  // on ne remplit que le formulaire d'une NOUVELLE commande (jamais une commande déjà enregistrée)
  if (ctx !== "commande" || !/^(Nouvelle commande|New order)/.test(titrePage())) { ouvrirPage(() => ecranCommande(null, cl), "Nouvelle commande"); await attendreQue(() => contexte() === "commande"); }
  const faits = [];
  if (cl && $("#cl")) { $("#cl").value = cl.id; remplir($("#cl"), cl.id); faits.push(cl.nom); }
  if (k.vetement) { remplir($("#mod"), k.vetement); faits.push(k.vetement); }
  if (k.prix) { remplir($("#prix"), k.prix); faits.push(tr("prix", "price") + " " + F(k.prix)); }
  if (k.avance && $("#av")) { remplir($("#av"), k.avance); faits.push(tr("avance", "deposit") + " " + F(k.avance)); }
  if (k.jour) { remplir($("#liv"), jourVersSaisie(k.jour)); faits.push(tr("livraison", "delivery") + " " + jourFr(k.jour)); }
  repondre(`C'est rempli : ${faits.join(", ")}${note}. Vérifiez, puis dites « valider » pour enregistrer.`, `Filled in: ${faits.join(", ")}${note}. Check, then say « validate » to save.`);
}
const ligneCmd = (c) => ({ titre: `N° ${c.numero} — ${nomClient(c.clientId)}`, sous: `${c.nom} · ${tr("livraison", "delivery")} ${jourFr(c.jourLivraison)} · ${reste(c) > 0 ? tr("reste", "balance") + " " + F(reste(c)) : tr("payée", "paid")}`, ouvrir: () => { ouvrirPage(() => ecranCommande(c), "Commande N° " + c.numero); repondre(`J'ouvre la commande ${c.numero}.`, `Opening order ${c.numero}.`); } });
const ligneClient = (c) => ({ titre: c.nom, sous: [c.telephone, c.adresse].filter(Boolean).join(" · "), ouvrir: () => { ouvrirPage(() => ecranFiche(c), c.nom); repondre(`J'ouvre la fiche de ${c.nom}.`, `Opening the file of ${c.nom}.`); } });
async function unClient(nom) {
  const l = trouverClients(nom);
  if (!l.length) { repondre(`Je n'ai pas trouvé de client « ${nom} » dans votre carnet.`, `I did not find any client « ${nom} » in your notebook.`); return null; }
  if (l.length > 1) { montrerResultats(l.slice(0, 8).map(ligneClient)); repondre(`J'ai trouvé ${l.length} clients « ${nom} ». Lequel ? Touchez-le, ou dites « le premier », « le deuxième »…`, `I found ${l.length} clients « ${nom} ». Which one?`); return null; }
  return l[0];
}
async function deClient(x) {
  if (x.quoi === "MESURES" || x.quoi === "FICHE") { const c = await unClient(x.nom); if (!c) return; ligneClient(c).ouvrir(); return; }
  if (!(await carnetPret())) return;
  const c = await unClient(x.nom); if (!c) return;
  if (x.quoi === "RDV") {
    const l = C.rdv.filter((r) => scoreNom(r.titre, c.nom.split(" ")[0]) >= 1).sort((a, b) => a.jour - b.jour);
    if (!l.length) return repondre(`Je n'ai pas trouvé de rendez-vous avec ${c.nom}.`, `I found no appointment with ${c.nom}.`);
    montrerResultats(l.map((r) => ({ titre: r.titre, sous: jourFr(r.jour) + (r.note ? " · " + r.note : ""), ouvrir: () => ouvrirEcran("AGENDA") })));
    return repondre(`${l.length} rendez-vous avec ${c.nom}.`, `${l.length} appointments with ${c.nom}.`);
  }
  const l = commandesDe(c);
  if (!l.length) return repondre(`${c.nom} n'a aucune commande.`, `${c.nom} has no orders.`);
  if (l.length === 1) return ligneCmd(l[0]).ouvrir();
  montrerResultats(l.slice(0, 8).map(ligneCmd));
  repondre(`${c.nom} a ${l.length} commandes. Touchez une commande pour l'ouvrir, ou dites « la première », « la deuxième »…`, `${c.nom} has ${l.length} orders. Tap one, or say « the first », « the second »…`);
}
async function chercher(x) {
  const q = x.requete.replace(/^(la |le |l )?(fiche )?(du |de la |de )?(client|cliente|employe|employee|ouvrier|ouvriere) /, "").trim();
  if (x.type === "COMMANDE") {
    if (!(await carnetPret())) return;
    const n = q.match(/(\d+)/);
    if (n) { const c = commandeNum(+n[1]); if (!c) return repondre(`Je n'ai pas trouvé la commande numéro ${n[1]}.`, `I did not find order number ${n[1]}.`); return ligneCmd(c).ouvrir(); }
    const m = q.match(/commande (?:de |d |du |pour )(.+)$/); if (m) return deClient({ quoi: "COMMANDES", nom: m[1] });
  }
  if (x.type === "EMPLOYE") {
    if (!(await carnetPret())) return;
    const l = trouverEmployes(q);
    if (!l.length) return repondre(`Je n'ai pas trouvé l'employé « ${q} ».`, `I did not find the employee « ${q} ».`);
    const o = (e) => ({ titre: e.nom, sous: e.telephone, ouvrir: () => { ouvrirPage(() => ecranEmploye(e), e.nom); repondre(`J'ouvre la fiche de ${e.nom}.`, `Opening the file of ${e.nom}.`); } });
    if (l.length === 1) return o(l[0]).ouvrir();
    montrerResultats(l.map(o)); return repondre("Lequel ? Touchez-le, ou dites « le premier », « le deuxième »…", "Which one?");
  }
  if (x.type === "RDV") { const m = q.match(/(?:avec|de|du|d) (.+)$/); return deClient({ quoi: "RDV", nom: m ? m[1] : q }); }
  if (x.type === "ASTUCE") { ouvrirPage(ecranAstuces, "Astuces"); return repondre("Voici les astuces : cherchez le sujet dans la liste.", "Here are the tips: look for the subject in the list."); }
  // partout : clients, puis employés, puis un numéro de commande
  const cl = trouverClients(q);
  if (cl.length === 1) return ligneClient(cl[0]).ouvrir();
  if (cl.length > 1) { montrerResultats(cl.slice(0, 8).map(ligneClient)); return repondre(`J'ai trouvé ${cl.length} résultats. Lequel ?`, `I found ${cl.length} results. Which one?`); }
  if (carnetAbonne()) { await carnetPret(); const em = trouverEmployes(q); if (em.length) return chercher({ type: "EMPLOYE", requete: q }); const n = q.match(/^\d+$/); if (n && commandeNum(+n[0])) return ligneCmd(commandeNum(+n[0])).ouvrir(); }
  if (bouton(q, contexte(), true)) return;
  repondre(`Je n'ai rien trouvé pour « ${q} ».`, `I found nothing for « ${q} ».`);
}

// ---------------- questions sur les chiffres ----------------
function bornes(p) {
  const t = aujourdHui(), debutSem = t - (((t + 3) % 7) + 7) % 7;
  const d = new Date(t * MS_JOUR), an = d.getUTCFullYear(), mo = d.getUTCMonth();
  const j = (y, m, dd) => Math.floor(Date.UTC(y, m, dd) / MS_JOUR);
  return { AUJOURDHUI: [t, t], HIER: [t - 1, t - 1], DEMAIN: [t + 1, t + 1], SEMAINE: [debutSem, debutSem + 6], SEMAINE_PROCHAINE: [debutSem + 7, debutSem + 13],
    MOIS: [j(an, mo, 1), j(an, mo + 1, 1) - 1], MOIS_DERNIER: [j(an, mo - 1, 1), j(an, mo, 1) - 1], ANNEE: [j(an, 0, 1), j(an + 1, 0, 1) - 1] }[p];
}
const NOM_PER = { AUJOURDHUI: ["aujourd'hui", "today"], HIER: ["hier", "yesterday"], DEMAIN: ["demain", "tomorrow"], SEMAINE: ["cette semaine", "this week"], SEMAINE_PROCHAINE: ["la semaine prochaine", "next week"], MOIS: ["ce mois", "this month"], MOIS_DERNIER: ["le mois dernier", "last month"], ANNEE: ["cette année", "this year"] };
async function question(x) {
  if (x.quoi === "NB_CLIENTS") { const n = E.clients.length; return repondre(`Vous avez ${n} client${n > 1 ? "s" : ""} dans votre carnet.`, `You have ${n} client${n > 1 ? "s" : ""} in your notebook.`); }
  if (x.quoi === "ABONNEMENT") { const cj = carnetJours(); const t = tapAbonne() ? dateFr(finMs(E.tap.fin)) : null, essaiC = typeof carnetEnEssai === "function" && carnetEnEssai();
    const tapFr = t ? "abonné jusqu'au " + t : tapEssai() ? "essai, 1 tracé gratuit par modèle" : "pas d'abonnement", tapEn = t ? "subscribed until " + t : tapEssai() ? "trial, 1 free draft per model" : "no subscription";
    const carFr = cj && cj.jours > 0 ? (essaiC ? "essai gratuit, " : "") + cj.jours + " jours restants" : "pas d'abonnement", carEn = cj && cj.jours > 0 ? (essaiC ? "free trial, " : "") + cj.jours + " days left" : "no subscription";
    return repondre(`TAP : ${tapFr}. Carnet IA : ${carFr}.`, `TAP: ${tapEn}. Carnet IA: ${carEn}.`); }
  if (!(await carnetPret())) return;
  const t = aujourdHui(), np = (p) => tr(NOM_PER[p][0], NOM_PER[p][1]);
  if (x.quoi === "NB_EMPLOYES") return repondre(`Vous avez ${C.employes.length} employé(s).`, `You have ${C.employes.length} employee(s).`);
  if (["ENCAISSE", "DEPENSES", "BENEFICE", "CHIFFRE_AFFAIRES", "NB_COMMANDES"].includes(x.quoi)) {
    const per = x.periode || "MOIS", [a, b] = bornes(per);
    const encaisse = C.versements.filter((v) => v.jour >= a && v.jour <= b).reduce((s, v) => s + (v.montant || 0), 0);
    let deps = []; try { deps = await lireListe("depenses"); } catch (e) {}
    const depenses = deps.filter((d) => d.jour >= a && d.jour <= b).reduce((s, d) => s + (d.montant || 0), 0);
    const creees = C.commandes.filter((c) => { const j = jourDeMs(c.creeLe || 0); return j >= a && j <= b; }), total = creees.reduce((s, c) => s + (c.prix || 0), 0);
    if (x.quoi === "ENCAISSE") return repondre(`Encaissé ${np(per)} : ${F(encaisse)}.`, `Received ${np(per)}: ${F(encaisse)}.`, `Vous avez encaissé ${encaisse} francs ${np(per)}.`);
    if (x.quoi === "DEPENSES") return repondre(`Dépenses ${np(per)} : ${F(depenses)}.`, `Expenses ${np(per)}: ${F(depenses)}.`);
    if (x.quoi === "BENEFICE") return repondre(cap(`${np(per)} : encaissé ${F(encaisse)}, dépenses ${F(depenses)}, reste ${F(encaisse - depenses)}.`), cap(`${np(per)}: received ${F(encaisse)}, expenses ${F(depenses)}, left ${F(encaisse - depenses)}.`));
    if (x.quoi === "CHIFFRE_AFFAIRES") return repondre(cap(`Commandes prises ${np(per)} : ${creees.length}, pour ${F(total)}.`), cap(`Orders taken ${np(per)}: ${creees.length}, for ${F(total)}.`));
    return repondre(`Commandes prises ${np(per)} : ${creees.length}.`, `Orders taken ${np(per)}: ${creees.length}.`);
  }
  if (x.quoi === "A_LIVRER" || x.quoi === "EN_RETARD") {
    let l, quoiFr, quoiEn;
    if (x.quoi === "A_LIVRER") { const per = x.periode || "SEMAINE", [a, b] = bornes(per); l = C.commandes.filter((c) => c.jourLivraison >= a && c.jourLivraison <= b && c.statut !== "LIVREE"); quoiFr = "à livrer " + NOM_PER[per][0]; quoiEn = "to deliver " + NOM_PER[per][1]; }
    else { l = C.commandes.filter((c) => c.jourLivraison > 0 && c.jourLivraison < t && c.statut !== "LIVREE"); quoiFr = "en retard"; quoiEn = "late"; }
    l.sort((a, b) => a.jourLivraison - b.jourLivraison);
    if (!l.length) return repondre(`Aucune commande ${quoiFr}.`, `No orders ${quoiEn}.`);
    montrerResultats(l.slice(0, 8).map(ligneCmd));
    return repondre(`${l.length} commande${l.length > 1 ? "s" : ""} ${quoiFr}. Touchez une commande pour l'ouvrir.`, `${l.length} order(s) ${quoiEn}. Tap one to open it.`,
      `${l.length} commandes ${quoiFr}. ` + l.slice(0, 5).map((c, i) => `${i + 1} : ${nomClient(c.clientId)}, ${c.nom}`).join(". "));
  }
  if (x.quoi === "IMPAYES") {
    const l = C.commandes.map((c) => [c, reste(c)]).filter((z) => z[1] > 0).sort((a, b) => b[1] - a[1]);
    if (!l.length) return repondre("Personne ne vous doit d'argent : toutes les commandes sont payées.", "Nobody owes you money: all orders are paid.");
    const total = l.reduce((s, z) => s + z[1], 0);
    montrerResultats(l.slice(0, 8).map((z) => ligneCmd(z[0])));
    return repondre(`${l.length} commande${l.length > 1 ? "s" : ""} pas encore payée${l.length > 1 ? "s" : ""} : reste ${F(total)} en tout.`, `${l.length} order(s) not yet paid: ${F(total)} left in total.`,
      `Il reste ${total} francs à encaisser sur ${l.length} commandes. ` + l.slice(0, 5).map((z) => `${nomClient(z[0].clientId)}, ${z[1]} francs`).join(". "));
  }
  if (x.quoi === "RDV") {
    const per = x.periode || "AUJOURDHUI", [a, b] = bornes(per);
    const l = C.rdv.filter((r) => r.jour >= a && r.jour <= b).sort((p, q) => p.jour - q.jour);
    if (!l.length) return repondre(`Aucun rendez-vous ${np(per)}.`, `No appointments ${np(per)}.`);
    montrerResultats(l.slice(0, 8).map((r) => ({ titre: r.titre, sous: jourFr(r.jour) + (r.note ? " · " + r.note : ""), ouvrir: () => ouvrirEcran("AGENDA") })));
    return repondre(`${l.length} rendez-vous ${np(per)}.`, `${l.length} appointment(s) ${np(per)}.`, `${l.length} rendez-vous ${np(per)} : ` + l.slice(0, 5).map((r) => `${r.titre}, ${jourLong(r.jour)}`).join(". "));
  }
}

// ---------------- confier, rendez-vous, paiements, statut, dépenses, paie ----------------
async function commandeVisee(numero, client) {
  if (numero != null) { const c = commandeNum(numero); if (!c) repondre(`Je n'ai pas trouvé la commande numéro ${numero}.`, `I did not find order number ${numero}.`); return c; }
  if (client) {
    const cl = await unClient(client); if (!cl) return null;
    const l = commandesDe(cl).filter((c) => c.statut !== "LIVREE" || reste(c) > 0);
    if (!l.length) { repondre(`Je n'ai pas trouvé de commande en cours pour ${cl.nom}.`, `I found no current order for ${cl.nom}.`); return null; }
    if (l.length > 1 && l.filter((c) => reste(c) > 0).length === 1) return l.find((c) => reste(c) > 0);
    return l[0];
  }
  // la commande ouverte à l'écran
  const m = titrePage().match(/N° (\d+)/); if (m) return commandeNum(+m[1]);
  repondre("Quelle commande ? Dites son numéro, par exemple « commande 25 ».", "Which order? Say its number, for example « order 25 ».");
  return null;
}
async function confier(k) {
  if (!(await carnetPret())) return;
  const c = await commandeVisee(k.numero, k.client); if (!c) return;
  const l = trouverEmployes(k.employe);
  if (!l.length) return repondre(`Je n'ai pas trouvé d'employé « ${k.employe} ». Vérifiez son nom dans Personnel.`, `I found no employee « ${k.employe} ». Check the name in Staff.`);
  if (l.length > 1) return repondre(`Plusieurs employés s'appellent « ${k.employe} ». Dites le nom complet.`, `Several employees are called « ${k.employe} ». Say the full name.`);
  const e = l[0];
  proposer(`Confier la commande N° ${c.numero} (${nomClient(c.clientId)}, ${c.nom}) à ${e.nom} ?`, `Assign order No. ${c.numero} (${nomClient(c.clientId)}, ${c.nom}) to ${e.nom}?`, async () => {
    const n = { ...c, employeId: e.id, confieLe: aujourdHui(), statut: c.statut === "EN_ATTENTE" ? "EN_COURS" : c.statut };
    await ecrireC("commandes", n, "commandes", "la commande confiée");
    try { await publierConfie(n, c.employeId); } catch (e) {}
    repondre(`C'est fait : la commande ${c.numero} est confiée à ${e.nom}. Cochez dans la commande ce que l'employé peut voir (photos, mesures).`, `Done: order ${c.numero} is assigned to ${e.nom}.`);
  });
}
async function nouveauRdv(r) {
  if (!(await carnetPret())) return;
  const titre = r.motif ? cap(r.motif) + (r.qui ? " — " + r.qui : "") : "Rendez-vous" + (r.qui ? " avec " + r.qui : "");
  const note = r.heure || "";
  proposer(`Nouveau rendez-vous : ${titre}, ${jourLong(r.jour)}${note ? " à " + note : ""}.`, `New appointment: ${titre}, ${jourFr(r.jour)}${note ? " at " + note : ""}.`, async () => {
    const o = { id: uuid(), titre, jour: r.jour, note };
    await ecrireC("rendez_vous", o, "rdv", "le rendez-vous");
    repondre("Rendez-vous ajouté à l'agenda.", "Appointment added to the calendar.");
  });
}
async function paiement(p) {
  if (!(await carnetPret())) return;
  const c = await commandeVisee(p.numero, p.client); if (!c) return;
  const r = reste(c);
  proposer(`Paiement de ${F(p.montant)} pour la commande N° ${c.numero} (${nomClient(c.clientId)}, ${c.nom}). Reste après : ${F(Math.max(r - p.montant, 0))}.`,
    `Payment of ${F(p.montant)} for order No. ${c.numero} (${nomClient(c.clientId)}, ${c.nom}). Balance after: ${F(Math.max(r - p.montant, 0))}.`, async () => {
      const v = { id: uuid(), commandeId: c.id, montant: p.montant, jour: aujourdHui() };
      await ecrireC("versements", v, "versements", "le paiement");
      repondre(`Paiement de ${F(p.montant)} enregistré. ${nomClient(c.clientId)} doit encore ${F(reste(c))}.`, `Payment of ${F(p.montant)} saved. ${nomClient(c.clientId)} still owes ${F(reste(c))}.`);
    });
}
const NOMS_STATUT = { EN_ATTENTE: ["en attente", "waiting"], EN_COURS: ["en cours", "in progress"], TERMINEE: ["terminée", "finished"], LIVREE: ["livrée", "delivered"] };
async function statut(s) {
  if (!(await carnetPret())) return;
  const c = await commandeVisee(s.numero, s.client); if (!c) return;
  proposer(`La commande N° ${c.numero} (${nomClient(c.clientId)}, ${c.nom}) passe « ${NOMS_STATUT[s.statut][0]} ».${s.statut === "LIVREE" && reste(c) > 0 ? " Attention : il reste " + F(reste(c)) + " à payer." : ""}`,
    `Order No. ${c.numero} (${nomClient(c.clientId)}, ${c.nom}) becomes « ${NOMS_STATUT[s.statut][1]} ».`, async () => {
      const n = { ...c, statut: s.statut };
      await ecrireC("commandes", n, "commandes", "le statut");
      try { await publierConfie(n, c.employeId); } catch (e) {}
      repondre("C'est fait.", "Done.");
    });
}
async function depense(d) {
  if (!(await carnetPret())) return;
  const libelle = cap(d.libelle || "Dépense");
  proposer(`Dépense : ${libelle}, ${F(d.montant)}, aujourd'hui.`, `Expense: ${libelle}, ${F(d.montant)}, today.`, async () => {
    const o = { id: uuid(), libelle, montant: d.montant, jour: aujourdHui(), categorie: /courant|electricite/i.test(libelle) ? "Courant / électricité" : /machine|reparation|entretien/i.test(libelle) ? "Entretien et réparation des machines" : /nourriture|repas|manger/i.test(libelle) ? "Nourriture" : "Autre" };
    await API.ecrire("depenses", o.id, o); retenir("depenses", null, o, "la dépense");
    repondre("Dépense enregistrée.", "Expense saved.");
  });
}
async function paieEmploye(p) {
  if (!(await carnetPret())) return;
  const l = trouverEmployes(p.employe);
  if (!l.length) return repondre(`Je n'ai pas trouvé l'employé « ${p.employe} ».`, `I did not find the employee « ${p.employe} ».`);
  if (l.length > 1) return repondre(`Plusieurs employés s'appellent « ${p.employe} ». Dites le nom complet.`, `Several employees are called « ${p.employe} ». Say the full name.`);
  const e = l[0];
  proposer(`Payer ${F(p.montant)} à ${e.nom}, aujourd'hui ?`, `Pay ${F(p.montant)} to ${e.nom}, today?`, async () => {
    const o = { id: uuid(), employeId: e.id, montant: p.montant, jour: aujourdHui(), note: "" };
    await ecrireC("paiements", o, "paiements", "le paiement de l'employé");
    repondre(`Paiement de ${F(p.montant)} à ${e.nom} enregistré.`, `Payment of ${F(p.montant)} to ${e.nom} saved.`);
  });
}
async function defaire() {
  const d = A.dernier;
  if (!d) return repondre("Il n'y a rien à annuler : rien n'a été enregistré par l'assistant juste avant.", "There is nothing to undo: the assistant saved nothing just before.");
  proposer(`Annuler ce qui a été enregistré juste avant (${d.libelle}) ?`, `Undo what was just saved (${d.libelle})?`, async () => {
    if (d.avant) await API.ecrire(d.liste, d.avant.id, d.avant); else await supprimerCarnet(d.liste, d.apres);
    A.dernier = null; try { await chargerCarnet(true); } catch (e) {}
    repondre("Ce qui avait été enregistré juste avant est annulé.", "What was just saved has been undone.");
  });
}
async function formule(x) {
  const g = x.groupe;
  if (!g) return repondre("Dites le vêtement, par exemple « explique la fourche du pantalon » ou « formules de jupe ».", "Say the garment, for example « explain the trouser crotch » or « skirt formulas ».");
  const achetes = new Set((E.carnet && E.carnet.formules) || []), G = GROUPES_FORMULES.find((z) => z[0] === g);
  if (!achetes.has(g)) { ouvrirPage(ecranFormules, "Vidéos des formules"); return repondre(`Les formules « ${G[2]} » ne sont pas encore ouvertes pour votre compte : elles se paient une seule fois.`, `The « ${G[2]} » formulas are not yet open for your account: they are paid once.`); }
  ouvrirPage(() => ecranFormulesGroupe(g), "Formules — " + G[2]);
  if (x.t === "Expliquer" && x.mots && x.mots.length) return repondre(`J'ouvre les formules « ${G[2]} ». Choisissez la vidéo : l'étape « ${x.mots.join(" ")} » y est tracée et expliquée par la voix.`, `Opening the « ${G[2]} » formulas. Choose the video: the « ${x.mots.join(" ")} » step is drawn and explained there.`);
  repondre(`J'ouvre les formules « ${G[2]} ».`, `Opening the « ${G[2]} » formulas.`);
}

// ============================================================
// LA BOUTIQUE À LA VOIX (comme VoixBoutique.kt) : rien n'est enregistré avant « valider »
// ============================================================
const mB = (x) => String(Math.round((x || 0) * 100) / 100).replace(".", ",") + " m";
const nomTissu = (t) => { const n = t.nom || ""; return [n, ...[t.type, t.couleur].filter((x) => x && !B.simple(n).includes(B.simple(x)))].join(" "); };
async function boutiquePrete() {
  if (!(await carnetPret())) return false;
  if (!B_PRET()) { try { await chargerBoutique(); } catch (e) { repondre("Je n'arrive pas à lire la boutique. Vérifiez Internet.", "I can't read the shop. Check the internet."); return false; } }
  return true;
}
const B_PRET = () => BOUT().charge;
const BOUT = () => (0, eval)("B");          // l'état de la boutique du site (const B dans index.html)
async function unArticle(nom) {
  const l = nom ? trouver(BOUT().articles, nom) : [];
  if (l.length === 1) return l[0];
  if (!BOUT().articles.length) { repondre("La boutique n'a encore aucun modèle. Dites par exemple « nouveau modèle robe wax prix 15 000 ».", "The shop has no models yet."); return null; }
  repondre(l.length ? `Plusieurs modèles ressemblent à « ${nom} » : ${l.map((a) => a.nom).join(", ")}. Dites le nom complet.` : `Je n'ai pas trouvé le modèle « ${nom || "?"} ». Modèles : ${BOUT().articles.slice(0, 8).map((a) => a.nom).join(", ")}.`,
    l.length ? `Several models look like « ${nom} »: ${l.map((a) => a.nom).join(", ")}. Say the full name.` : `I did not find the model « ${nom || "?"} ».`);
  return null;
}
async function unTissu(nom) {
  const l = nom ? trouver(BOUT().tissus, nom, nomTissu) : [];
  if (l.length === 1) return l[0];
  repondre(l.length ? `Plusieurs tissus ressemblent à « ${nom} » : ${l.map(nomTissu).join(", ")}. Dites le nom complet.` : `Je n'ai pas trouvé le tissu « ${nom || "?"} ».${BOUT().tissus.length ? " Tissus : " + BOUT().tissus.slice(0, 8).map((t) => t.nom).join(", ") + "." : " Dites « nouveau tissu bazin rouge 5 000 le mètre »."}`,
    l.length ? `Several fabrics look like « ${nom} ». Say the full name.` : `I did not find the fabric « ${nom || "?"} ».`);
  return null;
}
async function mouvement(o, delta, motif, commandeId, tissu) {
  const mv = { id: uuid(), articleId: o.id, articleNom: o.nom, quantite: tissu ? 0 : delta, motif: motif + " (assistant vocal, site)", jour: aujourdHui(), quand: Date.now(), commandeId: commandeId || "", tissu: !!tissu, metres: tissu ? delta : 0 };
  await API.ecrire("boutique_stock", mv.id, mv);
}
async function boutique(x) {
  if (!(await boutiquePrete())) return;
  const Bq = BOUT(), maj = () => { if (/^(Boutique|Shop)/.test(titrePage())) { try { ecranBoutique(); } catch (e) {} } };
  switch (x.quoi) {
    case "stock": {
      if (!x.nom) return boutique({ quoi: "stockFaible" });
      const a = trouver(Bq.articles, x.nom), t = trouver(Bq.tissus, x.nom, nomTissu);
      if (a.length === 1) return repondre(`Il reste ${a[0].quantite || 0} pièce(s) de « ${a[0].nom} ».`, `${a[0].quantite || 0} piece(s) of « ${a[0].nom} » left.`);
      if (t.length === 1) return repondre(`Il reste ${mB(t[0].metres)} de « ${nomTissu(t[0])} ».`, `${mB(t[0].metres)} of « ${nomTissu(t[0])} » left.`);
      return repondre(`Je n'ai trouvé ni modèle ni tissu « ${x.nom} ».`, `I found no model or fabric « ${x.nom} ».`);
    }
    case "stockFaible": {
      const a = Bq.articles.filter((z) => (z.quantite || 0) <= (z.seuil ?? 2)), t = Bq.tissus.filter((z) => (z.metres || 0) <= (z.seuil ?? 3));
      if (!a.length && !t.length) return repondre("Rien ne manque : tous les stocks sont au-dessus de l'alerte.", "Nothing is missing: all stocks are above the alert.");
      return repondre(`Stock bas : ${[...a.map((z) => `${z.nom} (${z.quantite || 0})`), ...t.map((z) => `${nomTissu(z)} (${mB(z.metres)})`)].join(", ")}.`, `Low stock: ${[...a.map((z) => `${z.nom} (${z.quantite || 0})`), ...t.map((z) => `${nomTissu(z)} (${mB(z.metres)})`)].join(", ")}.`);
    }
    case "production": {
      const a = await unArticle(x.nom); if (!a) return;
      return proposer(`${x.pieces} pièce(s) de « ${a.nom} » cousue(s) : le stock passe de ${a.quantite || 0} à ${(a.quantite || 0) + x.pieces}.`, `${x.pieces} piece(s) of « ${a.nom} » sewn: stock goes from ${a.quantite || 0} to ${(a.quantite || 0) + x.pieces}.`, async () => {
        a.quantite = (a.quantite || 0) + x.pieces; await API.ecrire("boutique_articles", a.id, a); await mouvement(a, x.pieces, "Production"); maj();
        repondre(`C'est enregistré : ${a.quantite} pièce(s) de « ${a.nom} » en stock.`, `Saved: ${a.quantite} piece(s) of « ${a.nom} » in stock.`);
      });
    }
    case "corriger": {
      if (x.metres) { const t = await unTissu(x.nom); if (!t) return;
        return proposer(`Correction : « ${nomTissu(t)} » passe de ${mB(t.metres)} à ${mB(x.valeur)}.`, `Correction: « ${nomTissu(t)} » goes from ${mB(t.metres)} to ${mB(x.valeur)}.`, async () => { const d = x.valeur - (t.metres || 0); t.metres = x.valeur; await API.ecrire("boutique_tissus", t.id, t); await mouvement(t, d, "Correction du stock", "", true); maj(); repondre("C'est corrigé.", "Corrected."); }); }
      const a = await unArticle(x.nom); if (!a) return;
      return proposer(`Correction : « ${a.nom} » passe de ${a.quantite || 0} à ${x.valeur} pièce(s).`, `Correction: « ${a.nom} » goes from ${a.quantite || 0} to ${x.valeur} piece(s).`, async () => { const d = x.valeur - (a.quantite || 0); a.quantite = x.valeur; await API.ecrire("boutique_articles", a.id, a); await mouvement(a, d, "Correction du stock"); maj(); repondre("C'est corrigé.", "Corrected."); });
    }
    case "achatTissu": {
      const t = await unTissu(x.nom); if (!t) return;
      return proposer(`Achat de ${mB(x.metres)} de « ${nomTissu(t)} »${x.montant ? " pour " + F(x.montant) + " (dépense de la boutique)" : ""}. Le stock passe à ${mB((t.metres || 0) + x.metres)}.`, `Purchase of ${mB(x.metres)} of « ${nomTissu(t)} »${x.montant ? " for " + F(x.montant) : ""}.`, async () => {
        t.metres = Math.round(((t.metres || 0) + x.metres) * 100) / 100; await API.ecrire("boutique_tissus", t.id, t); await mouvement(t, x.metres, "Achat de tissu", "", true);
        if (x.montant) { const d = { id: uuid(), categorie: "Achat de tissu", montant: x.montant, jour: aujourdHui(), description: `${mB(x.metres)} de ${nomTissu(t)}`, archive: false, auteur: (E.atelier && E.atelier.nom) || "", auteurUid: E.uid, tissuId: t.id }; await API.ecrire("boutique_depenses", d.id, d); Bq.depenses.unshift(d); }
        maj(); repondre(`C'est enregistré : ${mB(t.metres)} de « ${nomTissu(t)} » en stock.`, `Saved: ${mB(t.metres)} in stock.`);
      });
    }
    case "retraitTissu": {
      const t = await unTissu(x.nom); if (!t) return;
      return proposer(`Retirer ${mB(x.metres)} de « ${nomTissu(t)} »${x.motif ? " (" + x.motif + ")" : ""} : il restera ${mB(Math.max(0, (t.metres || 0) - x.metres))}.`, `Remove ${mB(x.metres)} of « ${nomTissu(t)} ».`, async () => {
        t.metres = Math.max(0, Math.round(((t.metres || 0) - x.metres) * 100) / 100); await API.ecrire("boutique_tissus", t.id, t); await mouvement(t, -x.metres, x.motif ? "Retrait : " + x.motif : "Retrait", "", true); maj();
        repondre(`C'est fait : il reste ${mB(t.metres)}.`, `Done: ${mB(t.metres)} left.`);
      });
    }
    case "depense": {
      const cats = ["Achat de tissu", "Fil et mercerie", "Transport", "Loyer", "Électricité", "Publicité", "Autres"];
      const cat = cats.find((c) => B_simple(c).split(" ").some((w) => w.length > 3 && B_simple(x.categorie || "").includes(w))) || (/fil|bouton|aiguille|mercerie/.test(x.categorie || "") ? "Fil et mercerie" : /courant|electricite/.test(x.categorie || "") ? "Électricité" : "Autres");
      return proposer(`Dépense de la boutique : ${cat}${x.categorie && B_simple(cat) !== B_simple(x.categorie) ? " (" + x.categorie + ")" : ""}, ${F(x.montant)}.`, `Shop expense: ${cat}, ${F(x.montant)}.`, async () => {
        const d = { id: uuid(), categorie: cat, montant: x.montant, jour: aujourdHui(), description: x.categorie || "", archive: false, auteur: (E.atelier && E.atelier.nom) || "", auteurUid: E.uid, tissuId: "" };
        await API.ecrire("boutique_depenses", d.id, d); Bq.depenses.unshift(d); maj(); repondre("Dépense enregistrée.", "Expense saved.");
      });
    }
    case "nouveauModele": {
      if (!x.nom) return repondre("Dites le nom du modèle, par exemple « nouveau modèle robe wax prix 15 000 ».", "Say the model name.");
      return proposer(`Nouveau modèle : « ${cap(x.nom)} »${x.prix ? ", prix " + F(x.prix) : ""}${x.stock ? ", " + x.stock + " pièce(s) en stock" : ""}.`, `New model: « ${cap(x.nom)} »${x.prix ? ", price " + F(x.prix) : ""}.`, async () => {
        const a = { id: uuid(), nom: cap(x.nom), photos: [], description: "", prix: x.prix || 0, cout: 0, tailles: [], couleurs: [], quantite: x.stock || 0, seuil: 2, jour: aujourdHui(), archive: false, creeLe: Date.now(), tissuId: "", metresParPiece: 0 };
        await API.ecrire("boutique_articles", a.id, a); Bq.articles.unshift(a); if (a.quantite) await mouvement(a, a.quantite, "Stock de départ"); maj(); repondre("Le modèle est ajouté à la boutique.", "The model is added to the shop.");
      });
    }
    case "nouveauTissu": {
      if (!x.nom) return repondre("Dites le nom du tissu, par exemple « nouveau tissu bazin rouge 5 000 le mètre ».", "Say the fabric name.");
      return proposer(`Nouveau tissu : « ${cap(x.nom)} »${x.prixMetre ? ", " + F(x.prixMetre) + " le mètre" : ""}${x.metres ? ", " + mB(x.metres) + " en stock" : ""}.`, `New fabric: « ${cap(x.nom)} ».`, async () => {
        const t = { id: uuid(), nom: cap(x.nom), photos: [], type: "", couleur: "", fournisseur: "", description: "", prixMetre: x.prixMetre || 0, coutMetre: 0, metres: x.metres || 0, seuil: 3, jour: aujourdHui(), archive: false, creeLe: Date.now() };
        await API.ecrire("boutique_tissus", t.id, t); Bq.tissus.unshift(t); maj(); repondre("Le tissu est ajouté à la boutique.", "The fabric is added to the shop.");
      });
    }
    case "vente": {
      const tissu = x.metres != null;
      const o = tissu ? await unTissu(x.nom) : await unArticle(x.nom); if (!o) return;
      const client = x.client ? B.majuscules(x.client) : "Client";
      const prixU = x.prix || (tissu ? o.prixMetre : o.prix) || 0, total = tissu ? Math.round(prixU * x.metres) : prixU * x.quantite;
      const dispo = tissu ? (o.metres || 0) : (o.quantite || 0), voulu = tissu ? x.metres : x.quantite;
      if (voulu > dispo + 0.001) return repondre(`Stock insuffisant : il reste ${tissu ? mB(dispo) : dispo + " pièce(s)"} de « ${o.nom} ». Notez d'abord la production ou l'achat.`, `Not enough stock: ${tissu ? mB(dispo) : dispo} left of « ${o.nom} ».`);
      return proposer(`Vente : ${tissu ? mB(x.metres) + " de « " + nomTissu(o) + " »" : x.quantite + " × « " + o.nom + " »"} pour ${client}, total ${F(total)}${x.nonPaye ? ", pas encore payé" : ", payé"}.`, `Sale: ${tissu ? mB(x.metres) : x.quantite + " ×"} « ${o.nom} » for ${client}, total ${F(total)}.`, async () => {
        const numero = Bq.commandes.reduce((m, z) => Math.max(m, z.numero || 0), 0) + 1, id = uuid();
        const c = { id, numero, clientId: "", clientNom: client, telephone: "", articleId: o.id, articleNom: o.nom, taille: "", couleur: "", quantite: tissu ? 1 : x.quantite, prixUnitaire: prixU, coutUnitaire: tissu ? (o.coutMetre || 0) : (o.cout || 0),
          encaisse: x.nonPaye ? 0 : total, statut: "LIVREE", jour: aujourdHui(), jourLivraison: aujourdHui(), note: "", stockRetire: tissu ? 0 : x.quantite, stockArticleId: o.id,
          historique: [`${new Date().toLocaleDateString("fr-FR")} : Commande créée : Livrée (assistant vocal, site)`], archive: false, creeLe: Date.now(), genre: tissu ? "tissu" : "modele", metres: tissu ? x.metres : 0, metresRetires: tissu ? x.metres : 0 };
        if (tissu) { o.metres = Math.round(((o.metres || 0) - x.metres) * 100) / 100; await API.ecrire("boutique_tissus", o.id, o); await mouvement(o, -x.metres, `Commande N° ${numero} : tissu vendu`, id, true); }
        else { o.quantite = (o.quantite || 0) - x.quantite; await API.ecrire("boutique_articles", o.id, o); await mouvement(o, -x.quantite, `Commande N° ${numero} : pièces sorties`, id); }
        await API.ecrire("boutique_commandes", c.id, c); Bq.commandes.unshift(c); maj();
        repondre(`Vente N° ${numero} enregistrée. Il reste ${tissu ? mB(o.metres) : o.quantite + " pièce(s)"} de « ${o.nom} ».`, `Sale No. ${numero} saved. ${tissu ? mB(o.metres) : o.quantite} of « ${o.nom} » left.`);
      });
    }
    case "statut": {
      let l = Bq.commandes.filter((c) => c.statut !== "ANNULEE" || x.statut !== "ANNULEE");
      if (x.numero != null) l = l.filter((c) => c.numero === x.numero); else if (x.client) l = l.filter((c) => scoreNom(c.clientNom || "", x.client) >= 1);
      if (!l.length) return repondre("Je n'ai pas trouvé cette vente de la boutique.", "I did not find this shop sale.");
      const c = l[0], NOMS = { EN_ATTENTE: "en attente", CONFIRMEE: "confirmée", EN_PREPARATION: "en préparation", LIVREE: "livrée", ANNULEE: "annulée" };
      if (c.genre === "tissu" && x.statut === "ANNULEE") return repondre("L'annulation d'une vente de tissu se fait dans la page de la vente.", "Cancelling a fabric sale is done on the sale page.");
      return proposer(`La vente N° ${c.numero} (${c.clientNom}, ${c.articleNom}) passe « ${NOMS[x.statut]} ».`, `Sale No. ${c.numero} (${c.clientNom}) becomes « ${x.statut.toLowerCase()} ».`, async () => {
        const avant = c.statut, n = { ...c, statut: x.statut };
        const retire = (s) => s === "CONFIRMEE" || s === "EN_PREPARATION" || s === "LIVREE";
        const a = Bq.articles.find((z) => z.id === (c.stockArticleId || c.articleId));
        if (c.genre !== "tissu" && a) {
          if (retire(avant) && !retire(x.statut) && c.stockRetire) { a.quantite = (a.quantite || 0) + c.stockRetire; await API.ecrire("boutique_articles", a.id, a); await mouvement(a, c.stockRetire, `Commande N° ${c.numero} : pièces remises en stock`, c.id); n.stockRetire = 0; }
          else if (!retire(avant) && retire(x.statut)) { a.quantite = (a.quantite || 0) - (c.quantite || 1); await API.ecrire("boutique_articles", a.id, a); await mouvement(a, -(c.quantite || 1), `Commande N° ${c.numero} : pièces sorties`, c.id); n.stockRetire = c.quantite || 1; n.stockArticleId = a.id; }
        }
        if (x.statut === "LIVREE" && !n.jourLivraison) n.jourLivraison = aujourdHui();
        n.historique = [...(c.historique || []), `${new Date().toLocaleDateString("fr-FR")} : Statut : ${NOMS[avant] || avant} → ${NOMS[x.statut]} (assistant vocal, site)`];
        await API.ecrire("boutique_commandes", n.id, n); Object.assign(c, n); maj(); repondre("C'est fait.", "Done.");
      });
    }
  }
  inconnu();
}
const B_simple = (t) => B.simple(t);

// ============================================================
// LES BOUTONS DE N'IMPORTE QUELLE PAGE, ET « OÙ SUIS-JE ? »
// ============================================================
function elementsPage() {
  const sel = "#ecran button, #ecran a.btn, #ecran [role=button], #ecran [role=tab], #ecran .client, #ecran .tuile-app, #ecran .gros, #ecran select, #lecteurV button, #ecranLecteur button, #menuPanneau [data-m]";
  return Array.from(document.querySelectorAll(sel)).filter((el) => visible(el) && !el.disabled && !el.closest("#assPan"));
}
const texteEl = (el) => { const t = (el.textContent || "").replace(/\s+/g, " ").trim(), a = el.getAttribute("aria-label") || ""; return /[A-Za-zÀ-ÿ]{2}/.test(t) ? t : (a || t); };
const texteCherche = (el) => (el.getAttribute("aria-label") || "") + " " + (el.textContent || "");
function bouton(texte, ctx, silencieux) {
  const q = B.simple(texte).replace(/^(clique|cliquer|clic|appuie|appuyer|touche|toucher|tape|choisis|choisir|selectionne|ouvre|ouvrir|va|aller|montre|affiche|lance|mets)( sur| a| le| la| les| l| moi)*\s*/, "").replace(/^(le |la |les |l |un |une )/, "").trim();
  if (!q) { if (!silencieux) inconnu(); return false; }
  const SYN = { video: ["video", "animation", "trace", "film"], dos: ["dos", "back"], devant: ["devant", "front"], manche: ["manche", "sleeve"], agrandir: ["agrandir", "zoom", "plus grand", "grossir"], reduire: ["reduire", "plus petit", "dezoomer"], imprimer: ["imprimer", "impression", "print"], tissu: ["tissu", "sur le tissu", "fabric"], pieces: ["pieces", "decouper", "ciseaux", "couper"], placement: ["placement", "placer"], tourner: ["tourner", "faire tourner", "rotation"], enregistrer: ["enregistrer", "sauver", "garder"] };
  const motsQ = q.split(" ").filter((w) => w.length > 1 && !["de", "du", "la", "le", "les", "des", "et", "un", "une", "sur", "pour"].includes(w));
  let meilleur = null, score = 0;
  for (const el of elementsPage()) {
    const t = B.simple(texteCherche(el)); if (!t) continue;
    let s = 0;
    if (t === q) s = 10; else if (t.startsWith(q) || t.endsWith(q)) s = 7; else if (new RegExp("(^|\\s)" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\s|$)").test(t)) s = 6;
    else { const mt = t.split(" "); let ok = 0; for (const w of motsQ) if (mt.some((x) => x === w || B.Phon.pareil(x, w) || (SYN[w] || []).some((y) => t.includes(y)))) ok++; if (motsQ.length && ok === motsQ.length) s = 4 + ok * 0.1 - mt.length * 0.02; }
    if (s > score) { score = s; meilleur = el; }
  }
  if (!meilleur || score < 4) { if (!silencieux) inconnu(); return false; }
  montrer(meilleur);
  const nom = texteEl(meilleur).replace(/\s+/g, " ").trim().slice(0, 60);
  setTimeout(() => { if (meilleur.tagName === "SELECT") meilleur.focus(); else meilleur.click(); }, 250);
  repondre(`J'appuie sur « ${nom} ».`, `Pressing « ${nom} ».`);
  return true;
}
function ouSuisJe(ctx) {
  const t = titrePage(), noms = elementsPage().filter((el) => !el.closest("#menuPanneau")).map((el) => texteEl(el).replace(/\s+/g, " ").trim()).filter((x) => x && x.length < 50);
  const uniques = [...new Set(noms.map((x) => x.replace(/^(Supprimer|Delete) .*/, "$1…")))].slice(0, 10);
  const conseils = {
    tap: ["Dites le vêtement et la catégorie (« pantalon homme », « jupe évasée »), puis les mesures (« ceinture 80, bassin 100, longueur 105 »), puis « voir le patron ».", "Say the garment and category, then the measurements, then « show the pattern »."],
    patron: ["Dites « devant », « dos », « vidéo », « sur le tissu », « pièces », « placement », « agrandir », « faire tourner », « imprimer » ou « enregistrer le patron ».", "Say « front », « back », « video », « on the fabric », « pieces », « placement », « zoom in », « rotate », « print » or « save the pattern »."],
    fiche: ["Dictez le nom, le téléphone, l'adresse et les mesures (« tour de taille 82, bassin 96 »), ou « prends les mesures » pour que je les demande une par une. Puis « valider ».", "Dictate name, phone, address and measurements, or « take measurements » so I ask them one by one. Then « validate »."],
    commande: ["Dictez « cliente Sylvie, robe brodée, prix 25 000, avance 10 000, livraison mardi », puis « valider ». Vous pouvez dire aussi « Sylvie a payé 5000 » ou « la commande est livrée ».", "Dictate « client Sylvie, embroidered dress, price 25000, deposit 10000, delivery Tuesday », then « validate »."],
    autre: ["Dites le nom d'un bouton pour appuyer dessus, ou une demande : « nouveau client », « trace un pantalon », « qui me doit de l'argent ? ».", "Say a button name to press it, or a request: « new client », « draw trousers », « who owes me money? »."]
  }[ctx];
  repondre(`Vous êtes sur « ${t} ». ${uniques.length ? "Sur cette page : " + uniques.join(" · ") + ". " : ""}${conseils[0]}`, `You are on « ${t} ». ${uniques.length ? "On this page: " + uniques.join(" · ") + ". " : ""}${conseils[1]}`,
    `Vous êtes sur ${t}. ${conseils[0]}`, `You are on ${t}. ${conseils[1]}`);
}
function aide() {
  const fr = `Vous pouvez dire :
✂ TAP
• « Ouvre TAP », « trace un pantalon homme », « trace une jupe évasée femme »
• « Trace le pantalon de Moussa » (ses mesures du carnet)
• « Ceinture 80, bassin 100, longueur 105 », puis « voir le patron »
• « Dos », « vidéo », « sur le tissu », « pièces », « placement », « agrandir », « imprimer »
• « Mesure standard », « poches », « patrons enregistrés », « vidéos de montage »
📒 Carnet IA
• « Nouveau client », puis « nom Moussa Traoré, téléphone 76 12 34 56, adresse Badalabougou »
• « Tour de taille 82, bassin 96 » ; « non, cou 42 » corrige ; « enlève le cou »
• « Prends les mesures de Moussa » : je les demande une par une
• Tout d'un coup : « Le client s'appelle Moussa Traoré, numéro 76 12 34 56, il veut un boubou à 30 000, avance 10 000, livraison samedi, tour de taille 82 »
• « Nouvelle commande », puis « cliente Sylvie, robe brodée, prix 25 000, avance 10 000, livraison mardi »
• « Commandes de Sylvie », « mesures de Sylvie », « commande 25 », « trouve Awa »
• « Sylvie a payé 5 000 », « la commande 25 est livrée », « confie la commande 25 à Bakary »
• « Rendez-vous avec Awa mardi à 10 h pour l'essayage »
• « Dépense courant 12 000 », « paie Bakary 15 000 »
• « Combien j'ai encaissé ce mois ? », « mon bénéfice », « commandes à livrer cette semaine », « qui me doit de l'argent ? », « mes rendez-vous de demain »
• « Formules de pantalon », « explique la fourche du pantalon », « astuces », « boutique », « réglages », « logo », « journal »
🏪 Boutique
• « Vendu 2 robes wax à Awa », « vendu 3 mètres de bazin à Fanta » (ajoutez « pas encore payé » si besoin)
• « 5 robes wax cousues », « achat de bazin 20 mètres 60 000 », « retire 2 mètres de bazin »
• « Combien il reste de robes wax ? », « qu'est-ce qui manque ? », « en vrai il reste 3 robes wax »
• « Dépense boutique transport 2 000 », « la vente d'Awa est livrée », « vente 12 annulée »
• « Nouveau modèle robe wax prix 15 000 », « nouveau tissu bazin rouge 5 000 le mètre »
🧭 Partout
• « Où suis-je ? » : je lis la page et je dis quoi faire
• Le nom d'un bouton pour appuyer dessus ; « reviens » ; « accueil » ; « descends »
• « Annule ce que tu viens d'enregistrer » ; « annule tout »
• Rien n'est enregistré sans « valider ». « Merci » pour arrêter d'écouter. Ctrl + Espace : parler.`;
  const en = `You can say:
✂ TAP
• « Open TAP », « draw trousers for a man », « draw a flared skirt for a woman »
• « Draw Moussa's trousers » (measurements from the notebook)
• « Waist 80, hips 100, length 105 », then « show the pattern »
• « Back », « video », « on the fabric », « pieces », « placement », « zoom in », « print »
📒 Carnet IA
• « New client », then « name Moussa Traore, phone 76 12 34 56, address Badalabougou »
• « Waist 82, hips 96 »; « no, neck 42 » corrects; « remove the neck »
• « Take measurements of Moussa »: I ask them one by one
• « New order », then « client Sylvie, embroidered dress, price 25000, deposit 10000, delivery Tuesday »
• « Sylvie's orders », « order 25 », « find Awa », « Sylvie paid 5000 », « order 25 is delivered », « assign order 25 to Bakary »
• « Appointment with Awa on Tuesday at 10 for the fitting », « expense electricity 12000 », « pay Bakary 15000 »
• « How much did I earn this month? », « orders to deliver this week », « who owes me money? »
🏪 Shop
• « Sold 2 wax dresses to Awa », « 5 wax dresses sewn », « how many wax dresses are left? », « what is missing? »
🧭 Everywhere
• « Where am I? »: I read the page and say what to do
• A button name to press it; « go back »; « home »
• Nothing is saved without « validate ». « Thank you » to stop listening. Ctrl + Space: speak.`;
  ajouterBulle("lui", enAnglais() ? en : fr);
  parler(tr("Voici ce que je sais faire.", "Here is what I can do."), () => { if (A.ouvert && A.conversation && A.reprendre && Reco) ecouter(); });
}

window.ASSISTANT = { traiter, ouvrir, fermer, ecouter, A };
})();
