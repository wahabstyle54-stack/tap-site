// ============================================================
// ASSISTANT VOCAL DU SITE — LE CERVEAU (comprendre une phrase)
// Porté de Carnet IA (assistant/Comprendre.kt, Anglais.kt, Reponses.kt), puis étendu
// au site entier : TAP (tracer un patron à la voix), Carnet IA, et tous les boutons des pages.
// Ce fichier ne touche ni à la page ni aux données : il transforme une phrase en « intention ».
// ============================================================
(function () {
"use strict";

// ---------------- iPhone (29 déc. 2026) ----------------
// Les iPhone d'avant iOS 16.4 refusent « (?<! … ) » (regarder le caractère d'avant) :
// tout ce fichier s'arrêtait. Quand le téléphone le permet, on garde exactement la même
// recherche ; sinon on vérifie nous-mêmes le caractère d'avant.
const LB_OK = (() => { try { return "ab".replace(new RegExp("(?<=a)b"), "c") === "ac"; } catch (e) { return false; } })();
const LB_CACHE = new Map();
function rempPasApres(str, interdit, motif, flags, f) {
  const cle = interdit + "\u0001" + motif + "\u0001" + flags;
  let r = LB_CACHE.get(cle);
  if (!r) { r = { re: new RegExp(LB_OK ? "(?<!" + interdit + ")(?:" + motif + ")" : motif, flags), avant: new RegExp(interdit + "$", flags.includes("u") ? "u" : "") }; LB_CACHE.set(cle, r); }
  if (LB_OK) return str.replace(r.re, f);
  return remplacerPasApres(str, r.re, r.avant, () => true, null, f);
}
// même résultat que str.replace avec « (?<!…) » : une place refusée n'avale pas le texte qui suit
// (on recherche de nouveau à partir du caractère suivant). reAutres : les autres choix possibles
// à la même place (ceux qui n'ont pas besoin du caractère d'avant), dans le même ordre.
function remplacerPasApres(str, re, avant, besoin, reAutres, f) {
  let out = "", fin = 0, i = 0;
  while (i <= str.length) {
    re.lastIndex = i; let m = re.exec(str); if (!m) break;
    const pl = m.index;
    if (pl > 0 && besoin(m[0]) && avant.test(str.slice(Math.max(0, pl - 2), pl))) {
      let m2 = null; if (reAutres) { reAutres.lastIndex = pl; m2 = reAutres.exec(str); }
      if (!m2) { i = pl + 1; continue; }
      m = m2;
    }
    const a = Array.prototype.slice.call(m); a.push(pl, str);
    out += str.slice(fin, pl) + (typeof f === "function" ? f.apply(null, a) : f);
    fin = pl + m[0].length; i = m[0].length ? fin : fin + 1;
  }
  return out + str.slice(fin);
}

// ---------------- texte simplifié ----------------
function simple(s) {
  return String(s || "").normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase()
    .replace(/[’']/g, " ").replace(/-/g, " ")
    .replace(/[;:!?«»"()]/g, " ")
    .replace(/[.,]/g, (c, i, t) => (/\d/.test(t.charAt(i - 1)) && /\d/.test(t.charAt(i + 1)) ? c : " "))
    .replace(/\s+/g, " ").trim();
}

// ---------------- le son des mots (comme Phonetique de Carnet IA) ----------------
const Phon = {
  cle(mot) {
    let s = simple(mot).replace(/ /g, "");
    if (!s) return s;
    s = s.replace(/ph/g, "f").replace(/qu/g, "k").replace(/gu/g, "g").replace(/ck/g, "k")
      .replace(/c(?=[eiy])/g, "s").replace(/c/g, "k").replace(/g(?=[eiy])/g, "j")
      .replace(/eau/g, "o").replace(/au/g, "o").replace(/ou/g, "u").replace(/oi/g, "wa")
      .replace(/(ai|ei)(?![n])/g, "e").replace(/[ae]i?n(?![aeiou])|[ae]m(?=[bp])/g, "an")
      .replace(/(ai|ei|i|u)n(?![aeiou])/g, "in").replace(/om(?=[bp])/g, "on")
      .replace(/y/g, "i").replace(/w/g, "v").replace(/h/g, (c, i, t) => (i > 0 && /[csp]/.test(t.charAt(i - 1)) ? c : "")).replace(/x/g, "ks")
      .replace(/(.)\1+/g, "$1");
    s = s.replace(/(e|es|ent)$/, "").replace(/[stdpgz]$/, "").replace(/(er|ez|et)$/, "e");
    return s || simple(mot);
  },
  distance(a, b) {
    const d = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prec = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prec + (a[i - 1] === b[j - 1] ? 0 : 1)); prec = t; }
    }
    return d[b.length];
  },
  pareil(a, b) { if (a === b) return true; if (a.length < 2 || b.length < 2) return false; return Phon.cle(a) === Phon.cle(b); }
};

// ---------------- nombres dits en lettres ----------------
const UNITES = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
const DIZAINES = { vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
const motNombre = (m) => m in UNITES || m in DIZAINES || m === "cent" || m === "cents" || m === "mille";
function enChiffres(p) {
  const mots = p.split(" "), sortie = [];
  let i = 0;
  while (i < mots.length) {
    if (!motNombre(mots[i])) { sortie.push(mots[i]); i++; continue; }
    let j = i; const suite = [];
    while (j < mots.length && (motNombre(mots[j]) || (mots[j] === "et" && j + 1 < mots.length && motNombre(mots[j + 1]) && suite.length))) { if (mots[j] !== "et") suite.push(mots[j]); j++; }
    if (suite.every((x) => x === "un" || x === "une")) { sortie.push(...mots.slice(i, j)); i = j; continue; }
    let total = 0, courant = 0, dernier = "";
    for (const m of suite) {
      if (m === "mille") { total += (courant || 1) * 1000; courant = 0; }
      else if (m === "cent" || m === "cents") courant = (courant || 1) * 100;
      else if ((m === "vingt" || m === "vingts") && dernier === "quatre") courant = courant - 4 + 80;
      else if (m in DIZAINES) courant += DIZAINES[m];
      else courant += UNITES[m];
      dernier = m;
    }
    sortie.push(String(total + courant)); i = j;
  }
  return sortie.join(" ");
}
function preparerNombres(p) {
  return enChiffres(p.replace(/(^|\s)un (metre|metres|m)(\s|$)/g, "$11 $2$3"))
    .replace(/(\d+)\s*(m|metres?)\s*(\d{1,2})(?!\d)/g, (_, a, __, b) => String(+a * 100 + +b))
    .replace(/(\d+)[,.](\d{1,2})\s*(m|metres?)(?![a-z])/g, (_, a, b) => String(+a * 100 + +b.padEnd(2, "0")))
    .replace(/(\d+)\s+mille\b/g, "$1000").replace(/(\d+)\s*(virgule|point)\s*(\d+)/g, "$1,$3")
    .replace(/(\d+)\s*et\s*demi/g, "$1,5")
    .replace(/(\d+)\.(\d+)/g, "$1,$2")
    .replace(/(\d)\s*(cm|centimetres?|centimetre|pouces?|inch|inches)\b/g, "$1");
}
function montant(t) {
  const p = enChiffres(simple(t)).replace(/(\d)[.](\d{3})(?!\d)/g, "$1$2").replace(/(\d+)\s+mille\b/g, "$1000").replace(/(\d)\s+(?=\d{3}(\D|$))/g, "$1");
  const m = p.match(/\d+/); if (!m) return null; const n = +m[0]; return n >= 1 && n <= 100000000 ? n : null;
}

// ---------------- les champs de mesure ----------------
const MOTS_VIDES = new Set(["de", "du", "d", "la", "le", "les", "l", "des", "un", "une", "et", "a", "au", "en", "son", "sa", "ses", "mon", "ma", "mes",
  "il", "elle", "fait", "fais", "font", "est", "c", "cest", "egal", "environ", "mesure", "mesures", "leur", "sont", "puis", "ensuite", "alors", "avec"]);
const SYNONYMES = {
  // Carnet IA
  c_tour_taille: ["ceinture", "tour de ceinture"], c_tour_taille_nat: ["taille", "tour de taille"],
  c_bassin: ["bassin", "hanche", "hanches", "tour de hanche", "tour de hanches"], c_pantalon: ["longueur pantalon", "longueur du pantalon", "pantalon"],
  c_entrejambe: ["entrejambe", "entre jambe", "entrejambes", "entre jambes"], c_poitrine: ["poitrine", "tour de poitrine"],
  c_epaule: ["epaule", "epaules", "largeur epaule", "largeur epaules"], c_dos: ["dos", "largeur dos", "carrure dos"],
  c_manche: ["manche", "longueur manche", "manches"], c_tour_cou: ["cou", "tour de cou", "encolure"], c_tour_bras: ["bras", "tour de bras"],
  c_poignet: ["poignet", "tour de poignet"], c_tour_cuisse: ["cuisse", "tour de cuisse"],
  c_longueur_haut: ["longueur haut", "longueur chemise", "longueur du haut"], c_longueur_robe: ["longueur robe", "longueur de robe", "robe"],
  c_longueur_jupe: ["longueur jupe", "longueur de jupe", "jupe"],
  // TAP (les clés des mesures du traçage)
  tc: ["ceinture", "tour de ceinture", "taille"], tb: ["bassin", "hanche", "hanches", "tour de bassin"], lp: ["longueur", "longueur pantalon", "pantalon"],
  lj: ["longueur", "longueur jupe", "jupe"], tg: ["genou", "tour de genou"], tgPant: ["genou", "tour de genou"], lgJupe: ["longueur genou"], lgRobe: ["longueur genou"],
  tcuisse: ["cuisse", "tour de cuisse"], tp: ["bas", "bas de patte", "patte", "tour de bas", "bas du pantalon"],
  d: ["dos", "largeur dos", "carrure", "largeur du dos"], tcou: ["cou", "tour de cou", "encolure"],
  lc: ["longueur", "longueur chemise", "longueur tunique", "longueur veste", "longueur gilet", "longueur du haut", "longueur haut"],
  lm: ["manche", "longueur manche", "manches"], lap: ["poignet", "largeur poignet"], tpo: ["poitrine", "tour de poitrine"], tt: ["taille", "tour de taille", "ventre"],
  ep: ["epaule", "epaules"], tbras: ["bras", "tour de bras"], tbassin: ["bassin", "hanche", "hanches", "tour de bassin"], lr: ["longueur", "longueur robe", "robe"],
  lt: ["longueur taille"], age: ["age", "ans"], hp: ["hauteur de poitrine", "hauteur poitrine"], es: ["entre seins", "ecart des seins", "entre sein"]
};
const RAPPEL = { cle: "assistantAppris" };
let appris = {};
try { appris = JSON.parse(localStorage.getItem(RAPPEL.cle) || "{}") || {}; } catch (e) { appris = {}; }
function apprendre(nom, id) { appris[nettoyerNom(nom)] = id; try { localStorage.setItem(RAPPEL.cle, JSON.stringify(appris)); } catch (e) {} }

function nettoyerNom(nom) {
  const n = simple(nom).replace(/^(et|puis|ensuite|alors|le|la|les|mon|son)\s+/, "").trim();
  const mots = n.split(" ").filter(Boolean).map((m) => { const r = m.match(/^(.{2,})\1$/); return r ? r[1] : m; });
  return mots.filter((m, i) => i === 0 || m !== mots[i - 1]).join(" ");
}
function ressemble(dit, x) {
  if (dit === x || Phon.pareil(dit, x)) return 1;
  const a = Phon.cle(dit), b = Phon.cle(x), n = Math.min(a.length, b.length);
  if (n < 4) return 0;
  const d = Phon.distance(a, b);
  return d <= 1 || (n >= 7 && d <= 2) ? 0.8 : 0;
}
function scoreChamp(n, motsN, c, strict = true) {
  const noms = [...new Set([simple(c.nom), ...(SYNONYMES[c.id] || [])])];
  let s = 0;
  for (const x of noms) {
    const motsX = new Set(x.split(" ").filter((w) => w && !MOTS_VIDES.has(w)));
    if (!motsX.size) continue;
    let communs = 0; for (const w of motsX) communs += Math.max(0, ...[...motsN].map((d) => ressemble(d, w)));
    let dits = 0; for (const d of motsN) dits += Math.max(0, ...[...motsX].map((w) => ressemble(d, w)));
    if (!communs) continue;
    let t = communs / motsX.size + dits / motsN.size;
    if (n.endsWith(x) || n === x || Phon.cle(n) === Phon.cle(x)) t += 0.5;
    if (strict && n !== x && [...motsN].every((w) => w === "tour" || w === "longueur" || w === "largeur")) t = 0;
    s = Math.max(s, t);
  }
  return s;
}
function champDe(nom, champs) {
  const n = nettoyerNom(nom); if (!n) return null;
  if (appris[n]) { const c = champs.find((x) => x.id === appris[n]); if (c) return c; }
  const motsN = new Set(n.split(" ").filter((w) => w && !MOTS_VIDES.has(w))); if (!motsN.size) return null;
  let meilleur = null, score = 0, egalite = false;
  for (const c of champs) {
    const s = scoreChamp(n, motsN, c);
    if (s > score + 1e-9) { score = s; meilleur = c; egalite = false; }
    else if (s > 0 && Math.abs(s - score) < 1e-9 && meilleur && c.id !== meilleur.id) egalite = true;
  }
  return score >= 1 && !egalite ? meilleur : null;
}
function suggestions(nom, champs) {
  const n = nettoyerNom(nom), motsN = new Set(n.split(" ").filter((w) => w && !MOTS_VIDES.has(w)));
  if (!motsN.size) return [];
  return champs.map((c) => [c, scoreChamp(n, motsN, c, false)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
}
const REGEX_CORRECTION = /^(non( non| pardon| plutot| c est| c etait| je veux dire)?|pardon|plutot|je veux dire|correction|je me suis trompe)(\s|$)/;
const FAUSSES_COU = new Set(["pour", "cour", "cours", "court", "courts", "coups", "coute", "cous", "tour de pour", "tour de cour", "tour de cours", "tour de court", "tour de coup", "tour du cou", "tour du pour", "tour de cous", "tour de coups"]);
function corrigerCou(nom, champs) {
  if (!champs.some((c) => c.id === "c_tour_cou" || c.id === "tcou" || simple(c.nom) === "cou" || simple(c.nom) === "tour de cou")) return nom;
  return FAUSSES_COU.has(nettoyerNom(nom)) ? "cou" : nom;
}
/** « tour de taille 82, bassin 96 » → { valeurs: [[id, 82]…], douteux: [...], doutes: [[nom, v]…] } */
function lireMesures(p, champs, max = 250) {
  const valeurs = [], douteux = [], doutes = [];
  let debut = 0, dernier = null;
  for (const n of p.matchAll(/\d+(?:,\d+)?/g)) {
    let nom = p.slice(debut, n.index).replace(/[,;:.]/g, " ").trim();
    debut = n.index + n[0].length;
    const v = parseFloat(n[0].replace(",", ".")); if (!isFinite(v)) continue;
    const corr = nom.match(REGEX_CORRECTION);
    if (corr) {
      nom = nom.slice(corr[0].length).trim();
      const cible = !nom ? dernier : (champDe(corrigerCou(nom, champs), champs) || {}).id;
      if (cible && v > 0 && v <= max) {
        const i = valeurs.findIndex((x) => x[0] === cible); if (i >= 0) valeurs.splice(i, 1);
        valeurs.push([cible, v]); dernier = cible; continue;
      }
    }
    nom = corrigerCou(nom, champs);
    const champ = champDe(nom, champs);
    if (!champ || v <= 0 || v > max) {
      douteux.push(((nom || "?") + " " + n[0]).trim() + (champ && v > max ? " (impossible)" : ""));
      if (!champ && nom && v > 0 && v <= 400) doutes.push([nom, v]);
    } else if (!valeurs.some((x) => x[0] === champ.id)) { valeurs.push([champ.id, v]); dernier = champ.id; }
    else douteux.push(nom + " " + n[0] + " (dit deux fois)");
  }
  return { t: "Mesures", valeurs, douteux, doutes };
}

// ---------------- valider, annuler, mots de fin ----------------
const MOTS_VALIDER = new Set(["valider", "valide", "validez", "oui", "oui remplis", "oui remplir", "d accord", "ok", "okay", "c est bon", "remplis", "remplir",
  "enregistre", "enregistrer", "enregistrez", "confirme", "confirmer", "confirmez", "sauvegarde", "sauvegarder", "vas y", "c est ca", "exactement"]);
const MOTS_ANNULER = new Set(["annule", "annuler", "annulez", "non", "non merci", "efface", "effacer", "stop", "arrete", "arreter", "laisse", "laisse tomber",
  "pas ca", "c est faux", "faux", "recommence", "recommencer", "annule tout", "efface tout"]);
const PAS_DES_NOMS = new Set(["merci", "bonjour", "bonsoir", "salut", "euh", "heu", "hum", "ok", "okay", "oui", "non", "annule", "annuler", "ferme", "fermer", "stop",
  "attends", "attend", "rien", "voila", "bon", "alors", "allo", "aide", "valider", "valide", "enregistre", "enregistrer", "efface", "recommence", "pardon", "excuse",
  "test", "essai", "client", "cliente", "nom", "le", "la"]);
const FINS_VALIDER = new Set(["valider", "valide", "validez", "valides", "valider valider", "validate", "confirm"]);
const FINS_SIMPLES = new Set(["j ai fini", "fin de dictee", "i am done", "i m done"]);
function retirerMotDeFin(texte) {
  const mots = texte.trim().split(/\s+/).filter((m) => simple(m));
  let valider = false;
  for (;;) {
    let trouve = null;
    for (let n = 1; n <= Math.min(3, mots.length); n++) { const fin = simple(mots.slice(-n).join(" ")); if (FINS_VALIDER.has(fin)) { trouve = [n, true]; break; } if (FINS_SIMPLES.has(fin)) { trouve = [n, false]; break; } }
    if (!trouve) break;
    if (trouve[1]) valider = true; mots.splice(mots.length - trouve[0], trouve[0]);
  }
  return [mots.join(" ").trim().replace(/[.,!;]+$/, ""), valider];
}

// ---------------- nom, téléphone, adresse ----------------
const cle = (mot) => simple(mot).replace(/ /g, "");
const majuscules = (s) => s.split(/\s+/).filter(Boolean).map((m) => m.split("-").map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join("-")).join(" ");
const CLES_NOM = new Set(["nom", "prenom", "appelle", "sappelle", "mappelle", "appele", "sappellent"]);
const CLES_TEL = new Set(["telephone", "tel", "numero", "portable", "contact"]);
const CLES_ADR = new Set(["adresse", "habite", "quartier", "domicile", "reside", "habitant"]);
const SAUTER_APRES = new Set(["du", "de", "la", "le", "l", "client", "cliente", "est", "cest", "c", "et", "prenom", "nom", "son", "sa", "a", "au", "aux", "dans", "en", "telephone", "tel", "egal", "deux", "points"]);
const STOP_NOM = new Set(["tour", "longueur", "largeur", "hauteur", "mesure", "mesures", "valider", "valide", "taille", "bassin", "poitrine", "ceinture", "entrejambe"]);
const decouperMots = (phrase) => phrase.trim().split(/\s+/).map((m) => m.replace(/^[,.;:!?«»"]+|[,.;:!?«»"]+$/g, "")).filter(Boolean);
const aChiffre = (m) => /\d/.test(m);
function lireIdentite(phrase, champs) {
  const mots = decouperMots(phrase); if (!mots.length) return null;
  const cles = mots.map(cle), reperes = [];
  cles.forEach((k, i) => {
    // « numéro 3 » (une commande) n'est pas un téléphone
    if (k === "numero" && cles[i - 1] === "commande") return;
    const q = CLES_NOM.has(k) || k.endsWith("appelle") ? "NOM" : CLES_TEL.has(k) ? "TEL" : CLES_ADR.has(k) ? "ADR" : null;
    if (q && !reperes.some((r) => r[1] === q)) reperes.push([i, q]);
  });
  if (!reperes.length) return null;
  let nom = null, tel = null, adr = null;
  const resteMots = mots.slice(0, reperes[0][0]);
  reperes.sort((a, b) => a[0] - b[0]);
  reperes.forEach(([i, q], n) => {
    const fin = n + 1 < reperes.length ? reperes[n + 1][0] : mots.length;
    let j = i + 1;
    while (j < fin && SAUTER_APRES.has(cles[j]) && !(q === "TEL" && aChiffre(mots[j]))) j++;
    const valeur = mots.slice(j, fin);
    if (q === "NOM") { let k = 0; while (k < valeur.length && k < 5 && !aChiffre(valeur[k]) && !STOP_NOM.has(cle(valeur[k]))) k++; if (k) nom = majuscules(valeur.slice(0, k).join(" ")); resteMots.push(...valeur.slice(k)); }
    else if (q === "TEL") { let k = 0; while (k < valeur.length && (aChiffre(valeur[k]) || valeur[k] === "+" || cle(valeur[k]) === "plus")) k++; const ch = valeur.slice(0, k).join("").replace(/[^\d+]/g, ""); if ((ch.match(/\d/g) || []).length >= 6) tel = ch; resteMots.push(...valeur.slice(k)); }
    else { let k = 0; while (k < valeur.length && k < 8 && !STOP_NOM.has(cle(valeur[k]))) k++; if (k) adr = valeur.slice(0, k).join(" ").replace(/^./, (c) => c.toUpperCase()); resteMots.push(...valeur.slice(k)); }
  });
  if (nom == null && tel == null && adr == null) return null;
  const reste = preparerNombres(simple(resteMots.join(" ")));
  let mesures = null;
  if (/\d/.test(reste)) { const m = lireMesures(reste, champs); if (m.valeurs.length || m.douteux.length) mesures = m; }
  return { t: "Identite", nom, tel, adr, mesures };
}

// ---------------- chercher ----------------
const VERBES_CHERCHER = /(^|\s)(trouve|trouver|retrouve|retrouver|cherche|chercher|recherche|rechercher|ou est|ou se trouve)(\s|$)/;
const OUVRIR = "^(ouvre |ouvrir |affiche |afficher |montre |montre moi |va sur |va a )?";
const R_CMD_NUM = new RegExp(OUVRIR + "(la )?commande (numero |n |no )?\\d+$");
const R_CMD_DE = new RegExp(OUVRIR + "(la )?commande (de |d |du |pour )\\S.*");
const R_CLIENT = new RegExp(OUVRIR + "(le |la )?(fiche )?(du |de la |de )?(client|cliente) (\\S.*)$");
const R_RDV = new RegExp(OUVRIR + "(le )?rendez vous (avec |de |du |d )\\S.*");
const R_EMPLOYE = new RegExp(OUVRIR + "(l |le |la )?(fiche )?(de l |du |de la )?(employe|employee|ouvrier|ouvriere|apprenti|apprentie|couturier|couturiere) (\\S.*)$");
const R_ASTUCE = new RegExp(OUVRIR + "(l |une |les )?astuces? (sur |de |du |des |pour |qui parle de |qui parle du |a propos de )\\S.*");
const PAS_UN_NOM = new Set(["mes", "les", "liste", "tous", "toutes", "enregistres", "enregistre", "deja", "nouveau", "nouvelle"]);
function typeDe(p) {
  if (p.includes("commande")) return "COMMANDE";
  if (/(^|\s)(client|cliente)(\s|$)/.test(p)) return "CLIENT";
  if (p.includes("rendez vous") || p.includes("rdv")) return "RDV";
  if (/(^|\s)(employe|employee|ouvrier|ouvriere|apprenti|apprentie)(\s|$)/.test(p)) return "EMPLOYE";
  if (p.includes("astuce")) return "ASTUCE";
  return null;
}
const R_DE_CLIENT = /^(ouvre |ouvrir |affiche |afficher |montre |montre moi |donne moi |donne |fais voir |je veux voir |voir |lis |lire )?(toutes |tous )?(les |la |le |sa |ses |son )?(commandes?|mesures?|fiche|rendez vous|rdv) (de la |de l |de |d |du |pour )(cliente |client )?(\S.*)$/;
function deClient(p) {
  const m = p.match(R_DE_CLIENT); if (!m) return null;
  const mot = m[4], nom = m[7].trim();
  if (!nom || ["mes", "tous", "toutes", "la", "les", "semaine", "aujourd", "demain", "mois", "livraison", "employe", "employee", "ouvrier", "ouvriere", "apprenti", "apprentie", "l"].includes(nom.split(" ")[0])) return null;
  if (/\d/.test(nom)) return null;
  const quoi = mot.startsWith("commande") ? "COMMANDES" : mot.startsWith("mesure") ? "MESURES" : mot === "fiche" ? "FICHE" : "RDV";
  return { t: "DeClient", quoi, nom };
}
function chercher(p) {
  if (VERBES_CHERCHER.test(p)) {
    const reste = p.replace(/^.*?(trouve|trouver|retrouve|retrouver|cherche|chercher|recherche|rechercher|ou est|ou se trouve)\s+(moi\s+)?/, "");
    const d = deClient(reste); if (d) return d;
    return { t: "Chercher", requete: reste || p, type: typeDe(p) };
  }
  if (R_CMD_NUM.test(p) || R_CMD_DE.test(p)) return { t: "Chercher", requete: p, type: "COMMANDE" };
  let m = p.match(R_CLIENT); if (m) { const r = m[m.length - 1]; if (!PAS_UN_NOM.has(r.split(" ")[0])) return { t: "Chercher", requete: r, type: "CLIENT" }; }
  if (R_RDV.test(p)) return { t: "Chercher", requete: p, type: "RDV" };
  m = p.match(R_EMPLOYE); if (m) { const r = m[m.length - 1]; if (!PAS_UN_NOM.has(r.split(" ")[0])) return { t: "Chercher", requete: r, type: "EMPLOYE" }; }
  if (R_ASTUCE.test(p)) return { t: "Chercher", requete: p, type: "ASTUCE" };
  return null;
}

// ---------------- les dates ----------------
const JOURS_SEMAINE = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
const versJour = (a, m, d) => Math.floor(Date.UTC(a, m - 1, d) / 86400000);
const civil = (j) => { const x = new Date(j * 86400000); return [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()]; };
function lireDate(t, auj) {
  const p = t.trim();
  if (p.includes("apres demain")) return auj + 2;
  if (/(^|\s)demain/.test(p)) return auj + 1;
  if (p.includes("aujourd")) return auj;
  let m = p.match(/dans (\d+) (jours?|semaines?|mois)/);
  if (m) { const n = +m[1]; return auj + (m[2].startsWith("semaine") ? 7 * n : m[2] === "mois" ? 30 * n : n); }
  if (p.includes("une semaine") || p.includes("la semaine prochaine")) return auj + 7;
  for (let i = 0; i < 7; i++) {
    if (new RegExp("(^|\\s)" + JOURS_SEMAINE[i] + "(\\s|$)").test(p)) {
      const a = ((auj + 3) % 7 + 7) % 7; let ecart = (i - a + 7) % 7; if (ecart === 0) ecart = 7; return auj + ecart;
    }
  }
  const [a, mo, jo] = civil(auj);
  let jour = null, mm = null;
  m = p.match(/(\d{1,2})\s*\/\s*(\d{1,2})/);
  if (m) { jour = +m[1]; mm = +m[2]; }
  if (jour == null) { m = p.match(new RegExp("(^|\\s)(le )?(\\d{1,2}|1er|premier)(\\s+(" + MOIS.join("|") + "))?(\\s|$)")); if (m) { jour = m[3] === "1er" || m[3] === "premier" ? 1 : +m[3]; if (m[5]) mm = MOIS.indexOf(m[5]) + 1; } }
  if (jour == null || jour < 1 || jour > 31) return null;
  let mois = mm || (jour >= jo ? mo : mo + 1), an = a;
  if (mois > 12) { mois = 1; an++; }
  let r = versJour(an, mois, jour);
  if (r < auj) r = versJour(an + 1, mois, jour);
  return r;
}

// ---------------- une commande dictée ----------------
function partDe(k) {
  if (["commande", "vetement", "modele", "habit", "tenue", "habits", "vetements", "article"].includes(k)) return "VETEMENT";
  if (["prix", "montant", "coute", "total", "tarif"].includes(k)) return "PRIX";
  if (["avance", "acompte", "verse", "versement", "paye", "deja"].includes(k)) return "AVANCE";
  if (["livraison", "livrer", "livre", "date", "pret", "prete"].includes(k)) return "DATE";
  if (["client", "cliente"].includes(k)) return "CLIENT";
  return null;
}
function lireCommande(phrase, auj) {
  const mots = decouperMots(phrase), cles = mots.map(cle), reperes = [];
  cles.forEach((k, i) => { const q = partDe(k); if (q && !reperes.some((r) => r[1] === q)) reperes.push([i, q]); });
  if (!reperes.some((r) => r[1] === "PRIX" || r[1] === "AVANCE" || r[1] === "DATE")) return null;
  reperes.sort((a, b) => a[0] - b[0]);
  let vetement = null, prix = null, avance = null, jour = null, client = null;
  const sauter = new Set(["de", "du", "la", "le", "l", "est", "c", "cest", "a", "au", "pour", "en", "fait", "faire", "un", "une", "egal", "deja", "prevue", "prevu"]);
  reperes.forEach(([i, q], n) => {
    const fin = n + 1 < reperes.length ? reperes[n + 1][0] : mots.length;
    let j = i + 1; while (j < fin && sauter.has(cles[j]) && q !== "DATE") j++;
    const valeur = mots.slice(j, fin).join(" "), v = simple(valeur);
    if (q === "VETEMENT") { if (v && !/\d/.test(v)) vetement = valeur.replace(/^./, (c) => c.toUpperCase()); }
    else if (q === "PRIX") prix = montant(v);
    else if (q === "AVANCE") avance = montant(v);
    else if (q === "DATE") jour = lireDate(preparerNombres(v), auj);
    else if (v && !/\d/.test(v)) client = valeur;
  });
  if (vetement == null && reperes[0][0] > 0) {
    const debut = mots.slice(0, reperes[0][0]).filter((m) => !["nouvelle", "une", "la", "le", "un", "ajoute", "cree"].includes(simple(m)));
    if (debut.length && !debut.some(aChiffre)) vetement = debut.join(" ").replace(/^./, (c) => c.toUpperCase());
  }
  if (prix == null && avance == null && jour == null) return null;
  return { t: "CommandeDictee", vetement, prix, avance, jour, client };
}

// ---------------- la phrase complète (nom + commande + mesures) ----------------
const cleMot = (m) => { const l = simple(m).split(" ").filter(Boolean); return l[l.length - 1] || ""; };
function infoDe(k, suivant) {
  if (["nom", "appelle", "appele", "appellent", "prenom", "madame", "monsieur", "mademoiselle", "mme", "mr", "mlle"].includes(k)) return "NOM";
  if (["telephone", "tel", "numero", "portable", "contact"].includes(k)) return "TEL";
  if (["adresse", "habite", "habitent", "quartier", "domicile", "reside"].includes(k)) return "ADR";
  if (["veut", "voudrait", "veulent", "commande", "commandes", "prend", "coudre", "confectionner", "vetement", "habit", "tenue", "modele"].includes(k)) return "VETEMENT";
  if (["prix", "montant", "coute", "total", "tarif"].includes(k)) return "PRIX";
  if (["avance", "acompte", "donne", "paye", "verse", "versement"].includes(k)) return "AVANCE";
  if (["livraison", "livrer", "livre", "pret", "prete"].includes(k)) return "DATE";
  if (k === "pour") return JOURS_SEMAINE.includes(suivant) || ["demain", "apres", "aujourd", "le", "dans", "la"].includes(suivant) ? "DATE" : null;
  return null;
}
const MOTS_OUTILS = new Set(["ca", "cela", "ceci", "voici", "donc", "il", "elle", "ils", "elles", "je", "tu", "on", "nous", "vous", "le", "la", "les", "un", "une", "des", "du", "de", "ce", "cet", "cette",
  "mon", "ma", "mes", "ton", "ta", "son", "sa", "pour", "a", "avec", "sans", "quand", "si", "comme", "tout", "tous", "y", "en", "est", "sont", "ai", "as", "veux", "faut", "fais", "fait", "met", "mets", "mettre", "ecris", "note", "notez",
  "ouvre", "trace", "tracer", "dessine", "montre", "affiche"]);
const VETEMENTS = new Set(["robe", "robes", "jupe", "jupes", "pantalon", "pantalons", "chemise", "chemises", "boubou", "boubous", "tunique", "tuniques", "costume", "costumes", "veste", "vestes",
  "ensemble", "ensembles", "complet", "camisole", "kaftan", "caftan", "abaya", "gilet", "corsage", "blouse", "chemisier", "short", "culotte", "uniforme", "uniformes", "bazin", "pagne",
  "dichiki", "dashiki", "agbada", "mariniere", "haut", "hauts", "top", "bas"]);
const DEBUTS_PARTIE = new Set(["il", "elle", "son", "sa", "ses", "et", "le", "la", "les", "qui", "mais", "puis", "ensuite", "alors", "avec", "tour", "longueur", "largeur", "hauteur"]);
function chiffrerMots(mots) {
  const sortie = []; let i = 0;
  const estNombre = (m) => { const p = simple(m).split(" ").filter(Boolean); return p.length && p.every(motNombre); };
  while (i < mots.length) {
    if (!estNombre(mots[i])) { sortie.push(mots[i]); i++; continue; }
    let j = i; const parts = [];
    while (j < mots.length && (estNombre(mots[j]) || (simple(mots[j]) === "et" && j + 1 < mots.length && estNombre(mots[j + 1]) && parts.length))) { parts.push(...simple(mots[j]).split(" ").filter(Boolean)); j++; }
    if (parts.every((x) => x === "un" || x === "une")) { sortie.push(...mots.slice(i, j)); i = j; continue; }
    const n = enChiffres(parts.join(" "));
    if (parts[0] === "mille" && sortie.length && /^\d+$/.test(sortie[sortie.length - 1])) sortie[sortie.length - 1] = String(+sortie[sortie.length - 1] * 1000);
    else sortie.push(n);
    i = j;
  }
  return sortie;
}
function lirePhraseComplete(phrase, champs, auj) {
  const bruts = phrase.trim().split(/\s+/).filter(Boolean), ponct = [], nets = [];
  for (const b of bruts) {
    const n = b.replace(/^[,.;:!?«»"]+|[,.;:!?«»"]+$/g, "");
    if (!n) { if (ponct.length) ponct[ponct.length - 1] = true; continue; }
    nets.push(n); ponct.push(/[.,;:!?]$/.test(b.replace(/[«»"]+$/, "")));
  }
  const ch0 = chiffrerMots(nets), mots = [], finPartie = [];
  const p2 = ch0.length === nets.length ? ponct : ch0.map(() => false);
  ch0.forEach((m, x) => {
    if (/^\d{3}$/.test(m) && mots.length && /^\d{1,3}$/.test(mots[mots.length - 1]) && !finPartie[finPartie.length - 1]) { mots[mots.length - 1] += m; finPartie[finPartie.length - 1] = p2[x]; }
    else { mots.push(m); finPartie.push(p2[x]); }
  });
  if (mots.length < 4) return null;
  const cles = mots.map(cleMot), pris = mots.map(() => false), reperes = [];
  cles.forEach((k, i) => {
    const suivant = cles[i + 1] || "";
    let q = infoDe(k, suivant);
    if (k === "numero" && cles[i - 1] === "commande") q = null;
    if (!q && (k === "client" || k === "cliente") && (suivant === "est" || (suivant && !MOTS_OUTILS.has(suivant) && !PAS_DES_NOMS.has(suivant) && !aChiffre(mots[i + 1] || "") && !infoDe(suivant, "")))) q = "NOM";
    if (!q && VETEMENTS.has(k) && !reperes.some((r) => r[1] === "VETEMENT") && (!aChiffre(mots[i + 1] || "") || +(String(mots[i + 1]).replace(/\D/g, "")) > 400)) q = "VETEMENT";
    if (q && !reperes.some((r) => r[1] === q)) reperes.push([i, q]);
  });
  let nom = null, tel = null, adr = null, vetement = null, prix = null, avance = null, jour = null;
  const sauter = new Set(["du", "de", "la", "le", "l", "client", "cliente", "est", "cest", "c", "et", "prenom", "nom", "son", "sa", "a", "au", "aux", "dans", "en", "egal", "un", "une", "des", "deja", "il", "elle", "qu", "que", "se", "s", "d", "faire", "lui", "coudre"]);
  const R = reperes.slice().sort((a, b) => a[0] - b[0]);
  const ARGENT = new Set(["mille", "francs", "franc", "f", "fcfa", "cfa"]);
  R.forEach(([i, q], n) => {
    const fin = n + 1 < R.length ? R[n + 1][0] : mots.length;
    pris[i] = true;
    let j = i + 1;
    while (j < fin && sauter.has(cles[j]) && !(q === "TEL" && aChiffre(mots[j]))) { pris[j] = true; j++; }
    if (q === "NOM") {
      if (["madame", "monsieur", "mademoiselle", "mme", "mr", "mlle"].includes(cles[i])) j = i;
      let k = j === i ? j + 1 : j;
      while (k < fin && k - j < 5 && !aChiffre(mots[k]) && !DEBUTS_PARTIE.has(cles[k]) && !STOP_NOM.has(cles[k]) && !VETEMENTS.has(cles[k]) && !champDe(mots[k], champs) && !infoDe(cles[k], "")) { k++; if (finPartie[k - 1]) break; }
      if (k > j) { nom = majuscules(mots.slice(j, k).join(" ")); for (let x = j; x < k; x++) pris[x] = true; }
    } else if (q === "TEL") {
      let k = j; while (k < fin && (aChiffre(mots[k]) || mots[k] === "+")) k++;
      const c = mots.slice(j, k).join("").replace(/[^\d+]/g, ""); if ((c.match(/\d/g) || []).length >= 6) { tel = c; for (let x = j; x < k; x++) pris[x] = true; }
    } else if (q === "ADR") {
      let k = j; while (k < fin && k - j < 6 && !aChiffre(mots[k]) && !DEBUTS_PARTIE.has(cles[k]) && !STOP_NOM.has(cles[k]) && !(k > j && VETEMENTS.has(cles[k]))) { k++; if (finPartie[k - 1]) break; }
      if (k > j) { adr = mots.slice(j, k).join(" ").replace(/^./, (c) => c.toUpperCase()); for (let x = j; x < k; x++) pris[x] = true; }
    } else if (q === "VETEMENT") {
      if (VETEMENTS.has(cles[i])) { j = i; while (j > 0 && !pris[j - 1] && ["grand", "grande", "petit", "petite", "long", "longue", "court", "courte", "beau", "belle", "simple", "double", "nouveau", "nouvelle"].includes(cles[j - 1])) { j--; pris[j] = true; } }
      let k = j;
      if (k < fin && /^\d+$/.test(mots[k]) && +mots[k] <= 20 && VETEMENTS.has(cles[k + 1] || "")) k++;
      while (k < fin && k - j < 6 && cles[k] !== "a" && cles[k] !== "pour" && !(k > j && finPartie[k - 1])) {
        const m = mots[k];
        if (/^\d+$/.test(m) && +m <= 20 && ["pieces", "piece"].includes(cles[k + 1] || "")) k += 2;
        else if (aChiffre(m)) break;
        else if (["de", "du", "en"].includes(cles[k]) && aChiffre(mots[k + 1] || "")) break;
        else if (cles[k] === "et" && (VETEMENTS.has(cles[k + 1] || "") || VETEMENTS.has(cles[k + 2] || ""))) k++;
        else if (DEBUTS_PARTIE.has(cles[k])) break;
        else k++;
      }
      k = Math.min(k, fin);
      if (k > j) { vetement = mots.slice(j, k).join(" ").replace(/^./, (c) => c.toUpperCase()); for (let x = j; x < k; x++) pris[x] = true; }
      let a = k; while (a < fin && ["a", "au", "pour", "de", "du", "prix"].includes(cles[a])) a++;
      if (a < fin && aChiffre(mots[a]) && prix == null) { let b = a; while (b < fin && (aChiffre(mots[b]) || ARGENT.has(cles[b]))) b++; prix = montant(mots.slice(a, b).join(" ")); for (let x = k; x < b; x++) pris[x] = true; }
    } else if (q === "PRIX" || q === "AVANCE") {
      let a = j; while (a < fin && !aChiffre(mots[a]) && a - j < 3) a++;
      let b = a; while (b < fin && (aChiffre(mots[b]) || ARGENT.has(cles[b]))) b++;
      let v = b > a ? montant(mots.slice(a, b).join(" ")) : null;
      if (v != null) for (let x = j; x < b; x++) pris[x] = true;
      if (v == null) {
        let d = i - 1; while (d >= 0 && !pris[d] && ["d", "de", "francs", "franc", "f", "fcfa", "cfa"].includes(cles[d])) d--;
        let e = d; while (e >= 0 && !pris[e] && aChiffre(mots[e])) e--;
        if (d > e) { v = montant(mots.slice(e + 1, d + 1).join(" ")); if (v != null) for (let x = e + 1; x <= d; x++) pris[x] = true; }
      }
      if (q === "PRIX") prix = v; else avance = v;
      if (q === "AVANCE" && v != null) {
        let e = j; while (e < fin && pris[e]) e++;
        if (e + 1 < fin && cles[e] === "sur" && aChiffre(mots[e + 1])) { let f = e + 1; while (f < fin && (aChiffre(mots[f]) || ARGENT.has(cles[f]))) f++; const t = montant(mots.slice(e + 1, f).join(" ")); if (t != null) { if (prix == null) prix = t; for (let x = e; x < f; x++) pris[x] = true; } }
      }
    } else if (q === "DATE") {
      let meilleur = null, longueur = 0;
      for (let l = 1; l <= Math.min(4, fin - j); l++) {
        const d = lireDate(preparerNombres(simple(mots.slice(j, j + l).join(" "))), auj);
        if (d != null && (meilleur == null || d !== meilleur || MOIS.includes(cles[j + l - 1]) || cles[j + l - 1] === "prochain")) { meilleur = d; longueur = l; }
        if (d != null && longueur > 0 && l > longueur) break;
      }
      if (meilleur != null) { jour = meilleur; for (let x = j; x < j + longueur; x++) pris[x] = true; }
    }
  });
  if (tel == null) {
    for (let i = 0; i < mots.length; i++) {
      if (pris[i]) continue;
      if (/^\d{8}$/.test(mots[i])) { tel = mots[i]; pris[i] = true; break; }
      if (i + 3 < mots.length && [0, 1, 2, 3].every((d) => !pris[i + d] && /^\d{2}$/.test(mots[i + d]))) { tel = [0, 1, 2, 3].map((d) => mots[i + d]).join(""); [0, 1, 2, 3].forEach((d) => pris[i + d] = true); break; }
    }
  }
  if (nom == null && !pris[0]) {
    let k = 0;
    while (k < mots.length && k < 5 && !pris[k] && !aChiffre(mots[k]) && !DEBUTS_PARTIE.has(cles[k]) && !STOP_NOM.has(cles[k]) && !PAS_DES_NOMS.has(cles[k]) && !MOTS_OUTILS.has(cles[k]) &&
      !VETEMENTS.has(cles[k]) && !champDe(mots[k], champs) && !infoDe(cles[k], cles[k + 1] || "") && !suggestions(mots[k], champs).length &&
      !(FAUSSES_COU.has(simple(mots[k])) && /^\d/.test(mots[k + 1] || ""))) k++;
    if (k > 0 && k < mots.length) { nom = majuscules(mots.slice(0, k).join(" ")); for (let x = 0; x < k; x++) pris[x] = true; }
  }
  const reste = mots.filter((_, i) => !pris[i]).join(" "), pr = preparerNombres(simple(reste));
  const mes = /\d/.test(pr) ? lireMesures(pr, champs) : null;
  const mesures = mes && (mes.valeurs.length || mes.doutes.length) ? mes : null;
  const aIdentite = nom != null || tel != null || adr != null;
  const aCommande = vetement != null || prix != null || avance != null || jour != null;
  const aMesures = !!(mesures && mesures.valeurs.length);
  const nbId = [nom, tel, adr].filter((x) => x != null).length;
  if ([aIdentite, aCommande && (prix != null || avance != null || jour != null), aMesures].filter(Boolean).length < 2 && nbId < 2) return null;
  return { t: "Complete", nom, tel, adr, commande: aCommande ? { vetement, prix, avance, jour, client: null } : null, mesures, douteux: mesures ? mesures.douteux : [] };
}

// ---------------- confier, questions, rendez-vous ----------------
const R_CONF_NUM = /^(confie|confier|donne|donner|attribue|attribuer|passe|passer|affecte|affecter|envoie|envoyer)( la)? commande (numero |n |no )?(\d+) (a|au|pour) (\S.*)$/;
const R_CONF_CLI = /^(confie|confier|donne|donner|attribue|attribuer|passe|passer|affecte|affecter|envoie|envoyer)( la)? commande (de |d |du |de la )(\S.+?) (a|au|pour) (\S.*)$/;
const R_QUI_COUD = /^(\S.+?) (va coudre|coud|va faire|fait|s occupe de|prend) la commande (numero |n |no )?(\d+)$/;
const nettoyerQui = (t) => t.replace(/^(l |le |la )?(employe|employee|ouvrier|ouvriere|apprenti|apprentie|couturier|couturiere) /, "").trim();
function lireConfier(p) {
  let m = p.match(R_CONF_NUM); if (m) return { t: "Confier", numero: +m[4], client: null, employe: nettoyerQui(m[6]) };
  m = p.match(R_CONF_CLI); if (m) return { t: "Confier", numero: null, client: m[4].trim(), employe: nettoyerQui(m[6]) };
  m = p.match(R_QUI_COUD); if (m) return { t: "Confier", numero: +m[4], client: null, employe: nettoyerQui(m[1]) };
  return null;
}
function periodeDe(p) {
  if (p.includes("aujourd")) return "AUJOURDHUI";
  if (/(^|\s)hier(\s|$)/.test(p)) return "HIER";
  if (p.includes("apres demain")) return null;
  if (/(^|\s)demain(\s|$)/.test(p)) return "DEMAIN";
  if (p.includes("semaine prochaine")) return "SEMAINE_PROCHAINE";
  if (p.includes("semaine")) return "SEMAINE";
  if (p.includes("mois dernier") || p.includes("mois passe")) return "MOIS_DERNIER";
  if (/(^|\s)mois(\s|$)/.test(p)) return "MOIS";
  if (p.includes("annee") || p.includes(" an ") || p.endsWith(" an")) return "ANNEE";
  return null;
}
function lireQuestion(p) {
  const question = /(^|\s)(combien|quel|quelle|quels|quelles|qui|est ce que|quoi|liste|donne moi|dis moi|montre moi)(\s|$)/.test(p);
  const per = periodeDe(p);
  let quoi = null;
  if (/(impaye|impayes|me doit|me doivent|doivent|reste a payer|restent a payer|dette|dettes|pas paye|pas encore paye|pas solde|credit)/.test(p)) quoi = "IMPAYES";
  else if ((/(en retard|retard)/.test(p) && p.includes("commande")) || p.includes("livraisons en retard")) quoi = "EN_RETARD";
  else if (/(a livrer|livraison|livraisons|livrer)/.test(p) && (question || p.includes("commandes"))) quoi = "A_LIVRER";
  else if (/depense/.test(p) && question) quoi = "DEPENSES";
  else if (/(benefice|benefices|gain net|il me reste|reste en caisse)/.test(p)) quoi = "BENEFICE";
  else if (/(chiffre d affaire|chiffre d affaires|ca du)/.test(p)) quoi = "CHIFFRE_AFFAIRES";
  else if (/(encaisse|gagne|recu|touche|entre comme argent|argent|recette|recettes|paye)/.test(p) && question) quoi = "ENCAISSE";
  else if (/combien (de |d )?(clients|cliente|clientes|client)/.test(p) || p.includes("nombre de clients")) quoi = "NB_CLIENTS";
  else if (/combien (de |d )?commandes?/.test(p) || p.includes("nombre de commandes")) quoi = "NB_COMMANDES";
  else if (/(mes |les )?rendez vous (d aujourd hui|de demain|de la semaine|cette semaine|aujourd hui|demain)/.test(p) || (question && p.includes("rendez vous") && per)) quoi = "RDV";
  else if (/combien (d |de )?(employes|ouvriers)/.test(p)) quoi = "NB_EMPLOYES";
  else if (/(combien|quand).*(abonnement|reste.*jours)|mon abonnement/.test(p) && question) quoi = "ABONNEMENT";
  return quoi ? { t: "Question", quoi, periode: per } : null;
}
const R_HEURE = /(^|\s)(a )?(\d{1,2})\s*(h|heure|heures)\s*(\d{1,2})?(?!\d)/;
function lireRdv(p, auj) {
  if (!(p.includes("rendez vous") || /(^|\s)rdv(\s|$)/.test(p) || p.includes("essayage"))) return null;
  if (/^(mes |les )?rendez vous (d aujourd hui|de demain|de la semaine)/.test(p)) return null;
  let heure = null, sansHeure = p;
  const m = p.match(R_HEURE);
  if (m) { const h = +m[3]; if (h <= 23) { heure = h + " h" + (m[5] ? " " + m[5].padStart(2, "0") : ""); sansHeure = (p.slice(0, m.index) + " " + p.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim(); } }
  const jour = lireDate(sansHeure, auj); if (jour == null) return null;
  const q = sansHeure.match(/avec (monsieur |madame |mademoiselle |le client |la cliente )?(\S+( \S+)?)/);
  let qui = q ? q[2].split(" ") : null;
  if (qui) { const r = []; for (const w of qui) { if (JOURS_SEMAINE.includes(w) || ["le", "demain", "aujourd", "apres", "dans", "pour", "a", "la", "ce", "cette"].includes(w) || /\d/.test(w)) break; r.push(w); } qui = r.join(" ") || null; }
  const mo = sansHeure.match(/pour (l |la |le |une |un )?(essayage|retouche|livraison|prise de mesures?|mesures?|paiement|reglement|\S+)/);
  let motif = mo ? mo[2] : null;
  if (motif && (JOURS_SEMAINE.includes(motif) || ["demain", "aujourd", "le"].includes(motif) || /\d/.test(motif))) motif = null;
  if (!motif && p.includes("essayage")) motif = "essayage";
  return { t: "NouveauRdv", qui: qui ? majuscules(qui) : null, jour, heure, motif };
}

// ---------------- les nouvelles actions du site (au-delà de l'application) ----------------
function lireActionsCarnet(p) {
  let m;
  // « Sylvie a payé 5000 », « la commande 25 a payé 5000 », « paiement de 5000 pour la commande 25 »
  m = p.match(/^(?:la )?commande (?:numero |n |no )?(\d+) (?:a )?(?:paye|verse|regle|donne) (\d+)/);
  if (m) return { t: "Paiement", numero: +m[1], client: null, montant: +m[2] };
  m = p.match(/^(?:paiement|versement|avance|encaisse|encaisser|recu|j ai recu) (?:de )?(\d+)(?: francs| f)? (?:pour|de|sur|du|d) (?:la )?(?:commande (?:numero |n |no )?(\d+)|(?:client |cliente )?(.+))$/);
  if (m) return { t: "Paiement", numero: m[2] ? +m[2] : null, client: m[3] || null, montant: +m[1] };
  m = p.match(/^(.+?) (?:a paye|a verse|a regle|a donne|paye|verse|a solde) (?:encore |aussi )?(\d+)(?: francs| f)?(?: pour (?:la )?commande (?:numero |n |no )?(\d+))?$/);
  if (m && !/^(je|j|on|nous|il|elle)$/.test(m[1])) return { t: "Paiement", numero: m[3] ? +m[3] : null, client: m[1].replace(/^(le |la )?(client |cliente )/, ""), montant: +m[2] };
  // « la commande 25 est livrée », « livre la commande 25 », « la commande de Sylvie est prête »
  const STAT = { livree: "LIVREE", livre: "LIVREE", livrer: "LIVREE", terminee: "TERMINEE", termine: "TERMINEE", finie: "TERMINEE", fini: "TERMINEE", prete: "TERMINEE", pret: "TERMINEE", "en cours": "EN_COURS", commencee: "EN_COURS", "en attente": "EN_ATTENTE" };
  m = p.match(/^(?:la )?commande (?:numero |n |no )?(\d+) (?:est |a ete |sera )?(livree|livre|terminee|termine|finie|fini|prete|pret|en cours|commencee|en attente)$/);
  if (m) return { t: "Statut", numero: +m[1], client: null, statut: STAT[m[2]] };
  m = p.match(/^(?:la )?commande (?:de |d |du |de la )(.+?) (?:est |a ete )?(livree|terminee|finie|prete|en cours|en attente)$/);
  if (m) return { t: "Statut", numero: null, client: m[1], statut: STAT[m[2]] };
  m = p.match(/^(?:livre|livrer|marque comme livree|marque livree) (?:la )?commande (?:numero |n |no )?(\d+)$/);
  if (m) return { t: "Statut", numero: +m[1], client: null, statut: "LIVREE" };
  // « ajoute une dépense : courant 12 000 », « dépense transport 2000 », « j'ai dépensé 5000 pour le fil »
  m = p.match(/^(?:ajoute |ajouter |nouvelle |enregistre |note )?(?:une )?depense (?:de |d )?(?:boutique )?(\d+)(?: francs| f)?(?: (?:pour|de|du|en) (?:le |la |l |les )?(.+))?$/);
  if (m) return { t: "Depense", montant: +m[1], libelle: m[2] || "" };
  m = p.match(/^(?:ajoute |ajouter |nouvelle |enregistre |note )?(?:une )?depense (?:de |d |pour |du )?(?:le |la |l |les )?(.+?) (\d+)(?: francs| f)?$/);
  if (m) return { t: "Depense", montant: +m[2], libelle: m[1] };
  m = p.match(/^j ai depense (\d+)(?: francs| f)?(?: (?:pour|de|du|en) (?:le |la |l |les )?(.+))?$/);
  if (m) return { t: "Depense", montant: +m[1], libelle: m[2] || "" };
  // « paie Bakary 15 000 », « payer 15 000 à Bakary »
  m = p.match(/^(?:paie|payer|paye|verse|verser|donne|donner) (?:a |au )?(?:l employe |l ouvrier |le couturier )?([a-z][a-z ]*?) (\d+)(?: francs| f)?$/);
  if (m && !/commande|client/.test(m[1])) return { t: "PaieEmploye", employe: m[1], montant: +m[2] };
  m = p.match(/^(?:paie|payer|paye|verse|verser|donne|donner) (\d+)(?: francs| f)? (?:a|au) (?:l employe |l ouvrier |le couturier )?(.+)$/);
  if (m && !/commande|client/.test(m[2])) return { t: "PaieEmploye", employe: m[2], montant: +m[1] };
  // « prends les mesures de Moussa » : une par une
  m = p.match(/^(?:on )?(?:prends|prendre|prenons|prend) (?:les )?mesures(?: (?:de|du|d|pour) (?:la cliente |le client )?(.+))?$/);
  if (m) return { t: "UneParUne", client: m[1] || null };
  // « annule ce que tu viens d'enregistrer »
  if (/^(annule|defais|defaire|efface) (ce que tu (viens|as) (d |de )?(enregistrer|enregistre|faire|fait)|la derniere (action|chose)|le dernier enregistrement)/.test(p)) return { t: "Defaire" };
  // « enlève le cou »
  m = p.match(/^(enleve|enlever|retire|retirer|supprime|supprimer|efface|effacer|vide|vider) (le |la |les |l )?(.+)$/);
  if (m && !/^(tout|commande|client|rendez vous)/.test(m[3])) return { t: "Enlever", nom: m[3] };
  return null;
}

// ---------------- LA BOUTIQUE À LA VOIX (comme ComprendreBoutique.kt) ----------------
// « vendu 2 robes wax à Awa », « vendu 3 mètres de bazin à Fanta », « 5 robes wax cousues », « achat de bazin 20 mètres 60 000 »,
// « retire 2 mètres de bazin », « combien il reste de robes wax ? », « qu'est-ce qui manque ? », « dépense boutique transport 2 000 »,
// « la vente d'Awa est livrée », « vente 12 annulée », « nouveau modèle robe wax prix 15 000 », « nouveau tissu bazin rouge 5 000 le mètre »,
// « en vrai il reste 3 robes wax ».
const OUTILS_B = new Set(["j", "ai", "on", "a", "au", "aux", "de", "du", "des", "d", "le", "la", "les", "l", "un", "une", "pour", "et", "en", "il", "y", "me", "vendu", "vendue", "vendus", "vendues", "vends", "vend", "vente", "boutique", "piece", "pieces",
  "metre", "metres", "m", "cousu", "cousue", "cousus", "cousues", "couds", "production", "produit", "fabrique", "fabriques", "fabriquees", "achat", "achete", "achetes", "acheter", "prix", "fcfa", "francs", "franc", "f", "cfa", "total", "chez",
  "retire", "retirer", "enleve", "enlever", "sors", "sortie", "combien", "reste", "stock", "vrai", "realite", "nouveau", "nouvelle", "modele", "tissu", "ajoute", "ajouter", "par", "chaque", "c", "est", "qu", "ya", "paye", "payee"]);
const NB_B = /\d+(?:[.,]\d+)?/g;
const nbB = (t) => parseFloat(String(t).replace(",", "."));
const nomDansB = (t) => t.split(" ").filter((w) => w && !/^\d+(?:[.,]\d+)?$/.test(w) && !OUTILS_B.has(w)).join(" ").trim() || null;
const metresB = (t) => { const m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:m|metre|metres)\b/); return m ? nbB(m[1]) : null; };
const sansMetres = (t) => t.replace(/\d+(?:[.,]\d+)?\s*(?:m|metre|metres)\b/g, " ");
const montantB = (t) => { for (const m of sansMetres(t).matchAll(NB_B)) { const v = nbB(m[0]); if (v >= 100) return Math.round(v); } return null; };
const piecesB = (t) => { for (const m of sansMetres(t).matchAll(NB_B)) { const v = nbB(m[0]); if (v >= 1 && v < 1000 && v === Math.floor(v)) return v; } return null; };
const aMot = (t, ...mots) => mots.some((m) => new RegExp("(^|\\s)" + m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|\\s)").test(t));
function clientB(t) {
  const m = t.match(/^(.*?)\s(?:a|pour|chez)\s([a-z][a-z ]{1,40})$/); if (!m) return [t, null];
  const nom = m[2].trim(); if (!nom || nom.startsWith("la boutique") || nom === "boutique") return [t, null];
  return [m[1].trim(), nom];
}
function lireBoutique(phrase) {
  const t = enChiffres(simple(phrase)).replace(/(\d)\s+(\d{3})\b/g, "$1$2").replace(/(\d+)\s*mille\b/g, "$1000").replace(/\s+/g, " ").trim();
  if (!t) return null;
  const B_ = (o) => ({ t: "Boutique", ...o });
  // une vente de la boutique : changer son statut
  const statut = aMot(t, "livree", "livre", "livrees", "livres") ? "LIVREE" : aMot(t, "confirmee", "confirme", "confirmees") ? "CONFIRMEE" : aMot(t, "annulee", "annule", "annulees") ? "ANNULEE" : aMot(t, "preparation", "prepare", "preparee") ? "EN_PREPARATION" : aMot(t, "en attente") ? "EN_ATTENTE" : null;
  if (statut && (aMot(t, "vente", "ventes") || /commande boutique/.test(t))) {
    const num = (t.match(/(?:vente|commande boutique)\s+(?:numero\s+|n\s+)?(\d+)/) || [])[1];
    const nom = (t.match(/(?:vente|commande boutique)\s+(?:de|d)\s+([a-z][a-z ]+?)\s+(?:est|a ete|livree|livre|confirmee|confirme|annulee|annule|en)\b/) || [])[1];
    return B_({ quoi: "statut", numero: num ? +num : null, client: nom ? nom.trim() : null, statut });
  }
  if (aMot(t, "manque", "stock faible", "stock bas", "reste peu", "presque fini", "epuise", "epuises")) return B_({ quoi: "stockFaible" });
  if (aMot(t, "combien") && aMot(t, "reste", "stock", "il y a", "ya", "avons", "avez", "ai") && !/(argent|encaisse|doit|commande|client|rendez)/.test(t)) return B_({ quoi: "stock", nom: nomDansB(t.replace(/\b(il y a|ya|avons|avez|ai)\b/g, " ")) });
  if (aMot(t, "en vrai", "en realite", "corrige le stock", "correction du stock") && piecesB(t) != null) { const m = metresB(t); return B_({ quoi: "corriger", nom: nomDansB(t.replace(/\b(corrige|correction)\b/g, " ")), valeur: m != null ? m : piecesB(t), metres: m != null }); }
  if (aMot(t, "depense", "depenses") && aMot(t, "boutique")) {
    const mt = montantB(t); if (!mt) return null;
    const reste = t.replace(/\b(depenses?|boutique|de|la|pour|ajoute|une|fcfa|francs?|nouvelle|enregistre)\b/g, " ").replace(NB_B, " ").replace(/\s+/g, " ").trim();
    return B_({ quoi: "depense", categorie: reste, montant: mt });
  }
  if (aMot(t, "nouveau tissu", "nouvelle tissu", "ajoute le tissu", "ajoute un tissu")) { const ap = t.split("tissu").slice(1).join("tissu").trim(); return B_({ quoi: "nouveauTissu", nom: nomDansB(ap), prixMetre: montantB(ap), metres: metresB(ap) }); }
  if (aMot(t, "nouveau modele", "nouvelle modele", "ajoute le modele", "ajoute un modele")) { const ap = t.split("modele").slice(1).join("modele").trim(); const st = (ap.match(/(\d+)\s*pieces?/) || [])[1]; return B_({ quoi: "nouveauModele", nom: nomDansB(ap), prix: montantB(ap), stock: st ? +st : null }); }
  if (aMot(t, "achat", "achete", "achetes", "acheter") && metresB(t) != null) return B_({ quoi: "achatTissu", nom: nomDansB(t), metres: metresB(t), montant: montantB(t) });
  if (aMot(t, "retire", "retirer", "enleve", "enlever", "sors") && metresB(t) != null) { const [av, motif] = t.split(/\s(?:pour|car|parce que)\s/); return B_({ quoi: "retraitTissu", nom: nomDansB(av), metres: metresB(av), motif: motif || null }); }
  if (aMot(t, "cousu", "cousue", "cousus", "cousues", "production", "fabrique", "fabriques", "fabriquees")) { const n = piecesB(t); if (!n) return null; return B_({ quoi: "production", nom: nomDansB(t), pieces: n }); }
  if (aMot(t, "vendu", "vendue", "vendus", "vendues", "vends", "vend")) {
    const nonPaye = /pas (encore )?paye|a credit|credit/.test(t);
    const [av, cl] = clientB(t.replace(/\s*(et )?(il |elle )?(n a )?(pas (encore )?paye|a credit|credit)\s*$/, "")), m = metresB(av);
    return B_({ quoi: "vente", nom: nomDansB(av), quantite: m == null ? (piecesB(av) || 1) : null, metres: m, prix: montantB(av), client: cl, nonPaye });
  }
  return null;
}

// ---------------- TAP : tracer un patron à la voix ----------------
const VET_TAP = [["Pantalon", ["pantalon", "pantalons", "culotte"]], ["Jupe", ["jupe", "jupes"]], ["Chemise", ["chemise", "chemises", "chemisier"]], ["Tunique", ["tunique", "tuniques", "boubou", "boubous"]],
  ["Gilet", ["gilet", "gilets"]], ["Veste", ["veste", "vestes", "costume", "costumes"]], ["Robe", ["robe", "robes"]], ["Haut", ["corset", "corsets", "bustier", "haut femme", "haut"]]];
const MODELES_TAP = [["JupeDroite", ["jupe droite", "droite"]], ["JupeMini", ["jupe mini", "mini"]], ["JupeClassique", ["jupe classique", "classique"]], ["JupeEvasee", ["evasee", "evase"]],
  ["JupeTrainante", ["trainante", "traine"]], ["Jupe8Pieces", ["8 pieces", "huit pieces"]], ["Jupe6Pieces", ["6 pieces", "six pieces"]], ["Corset", ["corset"]], ["Bustier", ["bustier"]]];
const CATEGORIES = [["Homme", ["homme", "hommes", "monsieur"]], ["Femme", ["femme", "femmes", "dame", "dames"]], ["Garçon", ["garcon", "garcons"]], ["Fille", ["fille", "filles", "fillette"]]];
const contientMot = (p, m) => new RegExp("(^|\\s)" + m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|\\s)").test(p);
const trouverDans = (p, liste) => { for (const [k, mots] of liste) if (mots.some((m) => contientMot(p, m))) return k; return null; };
function lireTap(p) {
  const veutTracer = /(^|\s)(trace|tracer|tracons|dessine|dessiner|patron|patronage|faire un patron|couper)(\s|$)/.test(p) || /^(ouvre |va sur |va a |lance )?(l application )?tap$/.test(p) || /(^|\s)(ouvre|va sur|lance) tap(\s|$)/.test(p);
  if (!veutTracer) return null;
  if (/formule|explique/.test(p)) return null;
  const vetement = trouverDans(p, VET_TAP), categorie = trouverDans(p, CATEGORIES);
  let modele = trouverDans(p, MODELES_TAP);
  if (modele === "Corset" || modele === "Bustier") modele = (vetement === "Robe" ? "Robe" : "Haut") + modele;
  const m = p.match(/(?:de|du|pour|d) (?:la cliente |le client |client |cliente )?([a-z]+(?: [a-z]+)?)$/);
  let client = m ? m[1].replace(/^(un|une|le|la|les|l) /, "") : null;
  if (client && (VET_TAP.some(([, l]) => l.includes(client.split(" ")[0])) || CATEGORIES.some(([, l]) => l.includes(client.split(" ")[0])) || ["moi", "patron", "tap", "nouveau", "standard"].includes(client.split(" ")[0]))) client = null;
  const standard = /standard|client absent|taille \d+/.test(p);
  const t = p.match(/taille (\d{2})/);
  return { t: "Tap", vetement, categorie, modele, client, standard, taille: t ? +t[1] : null, ouvrirSeul: !vetement && !categorie && !client && /tap/.test(p) };
}
function lirePatron(p) {
  // sur l'écran du patron : devant, dos, manche, vidéo, pièces, tissu, placement, zoom, imprimer, enregistrer
  if (/(^|\s)(voir|affiche|montre|calcule|dessine)( moi)? (le )?patron$|^voir le patron$|^calcule$|^calculer$|^trace$|^tracer$|^c est tout$|^dessine$/.test(p)) return { t: "VoirPatron" };
  return null;
}

// ---------------- formules, explications ----------------
const GROUPES = [["pantalon", ["pantalon", "pantalons"]], ["chemise", ["chemise", "chemises"]], ["tunique", ["tunique", "tuniques", "boubou"]], ["gilet", ["gilet", "gilets"]],
  ["veste", ["veste", "vestes", "costume"]], ["robe", ["robe", "robes"]], ["jupe", ["jupe", "jupes"]], ["haut", ["corset", "corsets", "haut femme", "bustier"]]];
const groupeDe = (p) => trouverDans(p, GROUPES);
const categorieDe = (p) => trouverDans(p, CATEGORIES);

// ---------------- les écrans ----------------
const ECRANS = [
  ["NOUVELLE_COMMANDE", ["nouvelle commande", "nouveau commande", "creer une commande", "cree une commande", "ajoute une commande", "ajouter une commande", "enregistre une commande", "enregistrer une commande", "prendre une commande", "prends une commande"]],
  ["NOUVEAU_CLIENT", ["nouveau client", "nouvelle cliente", "nouveau cliente", "enregistre un client", "enregistrer un client", "ajoute un client", "ajouter un client", "creer un client", "cree un client", "nouvelle fiche"]],
  ["NOUVEL_EMPLOYE", ["nouvel employe", "nouveau employe", "nouvel ouvrier", "ajoute un employe", "ajouter un employe", "enregistre un employe"]],
  ["JOURNAL", ["journal", "historique de l atelier", "journal de l atelier"]],
  ["ESPACE_EMPLOYE", ["espace employe", "mes travaux", "espace ouvrier"]],
  ["CHAMPS_MESURE", ["champs de mesure", "champ de mesure", "champs des mesures", "noms des mesures", "liste des champs"]],
  ["MESURE_STANDARD", ["mesure standard", "mesures standard", "mesures standards", "taille standard", "grille des tailles", "grille de taille", "client absent"]],
  ["PROFIL_ATELIER", ["profil de l atelier", "profil atelier", "logo", "nom de l atelier"]],
  ["POCHES", ["poche", "poches", "col et poignet", "pieces tap", "le col", "poignet"]],
  ["PATRONS", ["patrons enregistres", "mes patrons", "patron enregistre"]],
  ["MONTAGES", ["video de montage", "videos de montage", "montage", "montages", "formation filmee"]],
  ["ANNONCES", ["annonce", "annonces", "nouveaute", "nouveautes"]],
  ["ABONNEMENTS", ["mon compte", "mon abonnement", "mes abonnements", "abonnement", "abonnements", "payer", "paiement de l abonnement", "renouveler"]],
  ["PACK", ["pack", "les deux applications"]],
  ["TELECHARGER", ["telecharger", "telechargement", "apk", "installer l application"]],
  ["GUIDE_TAP", ["guide tap", "guide video tap", "video tap"]],
  ["GUIDE_CARNET", ["guide carnet", "guide video carnet", "video carnet", "guide"]],
  ["BOUTIQUE", ["boutique", "magasin", "tissus", "catalogue", "stocks", "stock", "vente", "ventes"]],
  ["TARIFS", ["tarif", "tarifs", "prix des confections"]],
  ["DEPENSES", ["depense", "depenses"]],
  ["REGLAGES", ["reglage", "reglages", "parametre", "parametres", "configuration", "configurations"]],
  ["PHOTO_IA", ["photo ia", "mesure ia", "mesures ia", "mesure par photo", "mesures par photo", "photo"]],
  ["PRISE_MESURES", ["prise de mesures", "prise de mesure", "prise des mesures", "prendre les mesures", "prendre des mesures", "prendre mesure"]],
  ["COMMANDES", ["commande", "commandes", "livraison", "livrer"]],
  ["AGENDA", ["agenda", "genda", "agent da", "rendez vous", "calendrier"]],
  ["PERSONNEL", ["personnel", "employe", "employes", "ouvrier", "ouvriers"]],
  ["STATISTIQUES", ["statistique", "statistiques", "chiffre d affaire", "recette", "recettes", "benefice"]],
  ["ASTUCES", ["astuce", "astuces", "conseil", "conseils"]],
  ["FORMULES", ["formule", "formules"]],
  ["CLIENTS", ["client", "clients", "cliente", "clientes", "mesures", "mesure"]],
  ["CARNET", ["carnet", "carnet ia", "espace carnet", "gestion de l atelier"]],
  ["TAP", ["tap", "espace tap", "tracage"]],
  ["ACCUEIL", ["accueil", "menu principal", "page principale", "debut"]]
];

// ---------------- comprendre ----------------
const VEUT_OUVRIR = /(^|\s)(ouvre|ouvrir|affiche|afficher|montre|montrer|va|aller|voir|mes|liste|lance|emmene|amene|je veux|donne moi)(\s|$)/;
function comprendre(phrase, champs, ctx) {
  ctx = ctx || {};
  const p0 = simple(phrase);
  if (!p0) return { t: "Inconnu", texte: phrase };
  const p = preparerNombres(p0);
  const auj = ctx.aujourdhui || Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

  if (MOTS_VALIDER.has(p)) return { t: "Valider" };
  if (p === "annule tout" || p === "efface tout") return { t: "Annuler", tout: true };
  if (MOTS_ANNULER.has(p)) return { t: "Annuler" };
  // « attends », « j'attends la suite » : l'assistant continue d'écouter sans rien enregistrer
  if (/^(attends?|attendez|attends la suite|attends un peu|attends encore|j attends|continue|je continue|pas encore|la suite|wait|wait a bit|keep listening|not yet)( s il te plait| s il vous plait| please)?$/.test(p)) return { t: "Attendre" };
  // « enregistre (la commande de Moussa) » : sur une fiche ou une commande en cours de saisie, c'est « valider l'écran »
  const mE = p.match(/^(?:enregistre|enregistrer|enregistrez|sauvegarde|sauvegarder|valide|valider) (?:la |le |cette |ce |les |sa |son )?(commande|fiche|mesures?|client|cliente)(?: (?:de|du|d|pour|a) (.+))?$/);
  if (mE) {
    if (ctx.attente || ctx.ecran === "fiche" || ctx.ecran === "commande") return { t: "Valider", nom: mE[2] ? nettoyerNom(mE[2]) : null, commande: mE[1] === "commande" };
    if (mE[1] === "commande") return mE[2] ? { t: "CommandePour", nom: nettoyerNom(mE[2]) } : { t: "Ouvrir", ecran: "NOUVELLE_COMMANDE" };
    return { t: "Ouvrir", ecran: "NOUVEAU_CLIENT" };
  }
  // « nouvelle commande pour Moussa Diawara (robe, prix 25 000…) » : une nouvelle commande, déjà remplie avec le client
  const mN = p.match(/^(?:une |la )?(?:nouvelle|nouveau|ajoute une|ajouter une|cree une|creer une|prends une|prendre une|enregistre une|enregistrer une|fais une|faire une|fait une) commande (?:pour|de|d|a|au|avec) (.+)$/);
  if (mN) {
    const reste = mN[1].trim();
    if (!/\d/.test(reste) && reste.split(" ").length <= 4) return { t: "CommandePour", nom: nettoyerNom(reste) };
    const r = comprendre("cliente " + reste, champs, { ...ctx, attente: false });
    if (r.t === "Complete" && r.commande && r.nom) return { t: "CommandeDictee", ...r.commande, client: r.nom };
    if (r.t === "CommandeDictee") return r;
  }
  if (/^(merci|merci beaucoup|merci bien|grand merci|c est gentil|au revoir|a bientot)( .*)?$/.test(p) && p.split(" ").length <= 4) return { t: "Politesse", merci: true };
  if (["bonjour", "bonsoir", "salut", "allo", "bonjour assistant", "salut assistant", "ca va", "i ni ce", "i ni sogoma", "i ni wula", "bonjour papa"].includes(p)) return { t: "Politesse", merci: false };
  // choisir dans une liste affichée : « le premier », « la deuxième », « numéro 3 »
  if (ctx.resultats) {
    const ORD = { premier: 1, premiere: 1, "1er": 1, deuxieme: 2, second: 2, seconde: 2, troisieme: 3, quatrieme: 4, cinquieme: 5, sixieme: 6, septieme: 7, huitieme: 8, dernier: -1, derniere: -1 };
    const m = p.match(/^(le |la |l )?(premier|premiere|1er|deuxieme|second|seconde|troisieme|quatrieme|cinquieme|sixieme|septieme|huitieme|dernier|derniere)$/) || p.match(/^(le |la )?(numero |n )?(\d)$/);
    if (m) return { t: "Choisir", rang: m[3] ? +m[3] : ORD[m[2]] };
  }
  // ce que je peux faire ici, où suis-je
  if (/^(ou suis je|ou je suis|c est quoi cette page|qu est ce que je peux faire( ici)?|que puis je faire( ici)?|guide moi|aide moi ici|explique (moi )?(cette page|la page|ici)|lis (moi )?la page|qu est ce qu il y a (ici|sur la page))$/.test(p)) return { t: "OuSuisJe" };

  // le mode « mesures une par une »
  if (ctx.uneParUne) {
    if (/^(suivant|suivante|passe|passer|saute|sauter|je ne sais pas|pas de mesure|rien)$/.test(p)) return { t: "UnePasse" };
    if (/^(non|faux|pas ca|c est faux|erreur|la precedente)$/.test(p)) return { t: "UneRetour" };
    const n = p.match(/^(?:non |c est |pardon )?(\d+(?:,\d+)?)$/);
    if (n) return { t: "UneValeur", valeur: parseFloat(n[1].replace(",", ".")), correction: /^(non|pardon)/.test(p) };
    if (/^(termine|fini|c est fini|fin|j ai fini|stop)$/.test(p)) return { t: "UneFin" };
  }

  const pM = p.replace(/(\d{1,3}) (\d{3})(?!\d)/g, "$1$2").replace(/(\d+) mille\b/g, "$1000");      // « 12 000 » → 12000 (jamais un téléphone « 76 12 34 56 »)
  const bout = lireBoutique(phrase); if (bout) return bout;
  const act = lireActionsCarnet(pM); if (act) return act;
  const conf = lireConfier(p); if (conf) return conf;
  const q = lireQuestion(p); if (q) return q;
  const rdv = lireRdv(p, auj); if (rdv) return rdv;

  // sur l'écran TAP : le vêtement, la catégorie, le modèle se choisissent par leur nom
  if (ctx.ecran === "tap") {
    const vp = lirePatron(p); if (vp) return vp;
    const tp = lireTap(p); if (tp) return tp;
    if (/\d/.test(p) && ctx.champsTap) { const m = lireMesures(p, ctx.champsTap, 400); if (m.valeurs.length || m.douteux.length) return { ...m, tap: true }; }
    const v = trouverDans(p, VET_TAP), c = trouverDans(p, CATEGORIES), mo = trouverDans(p, MODELES_TAP);
    if ((v || c || mo) && p.split(" ").length <= 5 && !VEUT_OUVRIR.test(p)) return { t: "Tap", vetement: v, categorie: c, modele: mo === "Corset" || mo === "Bustier" ? ((v || ctx.vetementTap) === "Robe" ? "Robe" : "Haut") + mo : mo, surPlace: true };
  } else {
    const tp = lireTap(p); if (tp) return tp;
  }

  const pc = lirePhraseComplete(phrase, champs, auj); if (pc) return pc;
  const id = lireIdentite(phrase, champs); if (id) return id;
  const dc = deClient(p); if (dc) return dc;
  const cm = lireCommande(phrase, auj); if (cm) return cm;
  const ch = chercher(p); if (ch) return ch;

  const veutExpliquer = ["explique", "expliquer", "explication", "comment tracer", "comment on trace", "comment faire"].some((x) => p.includes(x));
  let douteuses = null;
  if (!veutExpliquer && /\d/.test(p) && !p.includes("formule")) {
    const m = lireMesures(p, champs);
    if (m.valeurs.length) return m;
    if (m.douteux.length) douteuses = m;
  }
  if (veutExpliquer) {
    const g = groupeDe(p), c = categorieDe(p);
    const retirer = new Set(["explique", "expliquer", "explication", "moi", "comment", "tracer", "trace", "on", "faire", "dessiner", "la", "le", "les", "de", "du", "des", "un", "une", "je", "veux", "construction", "construire", "patron", "formule", "s", "il", "te", "plait", "stp", "pour", "d", "l", "et", "a", "en", "est", "ce", "que", "qu", "c"]);
    const mg = new Set([...(GROUPES.find((x) => x[0] === g) || [, []])[1], ...(CATEGORIES.find((x) => x[0] === c) || [, []])[1]]);
    return { t: "Expliquer", mots: p.split(" ").filter((w) => w && !retirer.has(w) && !mg.has(w) && w.length > 1), groupe: g, categorie: c };
  }
  const g = groupeDe(p);
  if (g && (p.includes("formule") || p.includes("calcul") || p.includes("video"))) return { t: "Formule", groupe: g, categorie: categorieDe(p) };

  if (!p.includes("accueil") && ["retour", "reviens", "revenir", "precedent", "precedente", "en arriere", "recule"].some((x) => p.includes(x))) return { t: "Retour" };
  if (["aide", "que peux tu", "qu est ce que tu sais", "comment ca marche", "que sais tu", "qu est ce que tu peux faire"].some((x) => p.includes(x))) return { t: "Aide" };
  if (/^(change|passe|mets?) (la langue )?(en |a l )?(anglais|english)$/.test(p) || /^(change|passe|mets?) (la langue )?(en |au )?(francais|french)$/.test(p)) return { t: "Langue", en: /anglais|english/.test(p) };
  if (/^(deconnecte|deconnecter|deconnexion|se deconnecter|deconnecte moi)$/.test(p)) return { t: "Deconnecter" };
  if (/^(actualise|actualiser|rafraichis|rafraichir|recharge|recharger)( la page)?$/.test(p)) return { t: "Actualiser" };
  if (/^(monte|descends|descend|en haut|en bas|defile|plus bas|plus haut)( la page)?$/.test(p)) return { t: "Defiler", bas: /descend|bas|defile/.test(p) };

  // ouvrir un écran
  for (const [e, mots] of ECRANS) {
    if (mots.some((m) => contientMot(p, m))) {
      // « mesures » seul sur une fiche ouverte n'ouvre pas la liste
      if ((e === "CLIENTS" || e === "COMMANDES") && !VEUT_OUVRIR.test(p) && p.split(" ").length > 3) continue;
      return { t: "Ouvrir", ecran: e };
    }
  }
  if (douteuses) return douteuses;
  // un bouton de la page dont on dit le nom
  return { t: "Bouton", texte: p0 };
}

// ---------------- anglais → français (comme Anglais.kt) ----------------
const T = window.ASS_TABLES || { rep: [], ang: [], aideEn: "" };
const ANG = T.ang.slice().sort((a, b) => b[0].length - a[0].length), ANG_TABLE = new Map(ANG);
const ANG_MOTIF = "(" + ANG.map((x) => x[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![a-z])";
const U_EN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const D_EN = { twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const nomEn = (m) => m in U_EN || m in D_EN || m === "hundred" || m === "thousand";
function nombresEn(p) {
  const mots = p.split(" "), sortie = []; let i = 0;
  while (i < mots.length) {
    const debut = nomEn(mots[i]) || (mots[i] === "a" && ["hundred", "thousand"].includes(mots[i + 1]));
    if (!debut) { sortie.push(mots[i]); i++; continue; }
    let j = i; const suite = [];
    while (j < mots.length && (nomEn(mots[j]) || (mots[j] === "and" && suite.length && j + 1 < mots.length && nomEn(mots[j + 1])) || (mots[j] === "a" && !suite.length))) { if (mots[j] !== "and") suite.push(mots[j] === "a" ? "one" : mots[j]); j++; }
    if (suite.length === 1 && suite[0] === "one" && !(j < mots.length && /^\d+$/.test(mots[j]))) { sortie.push(...mots.slice(i, j)); i = j; continue; }
    let total = 0, courant = 0;
    for (const m of suite) { if (m === "thousand") { total += (courant || 1) * 1000; courant = 0; } else if (m === "hundred") courant = (courant || 1) * 100; else if (m in D_EN) courant += D_EN[m]; else courant += U_EN[m]; }
    sortie.push(String(total + courant)); i = j;
  }
  return sortie.join(" ");
}
const EN_TAP = [["save the order of", "enregistre la commande de"], ["save the order", "enregistre la commande"], ["new order for", "nouvelle commande pour"], ["an order for", "une commande pour"], ["what is missing", "qu est ce qui manque"], ["shop expense", "depense boutique"], ["sold", "vendu"], ["sewn", "cousues"], ["bought", "achat"], ["purchase", "achat"], ["are left", "reste"], ["is left", "reste"], ["trace", "trace"], ["draw", "trace"], ["trousers", "pantalon"], ["trouser", "pantalon"], ["pattern", "patron"], ["skirt", "jupe"], ["boy", "garcon"], ["girl", "fille"], ["man", "homme"], ["woman", "femme"], ["men", "homme"], ["women", "femme"], ["front", "devant"], ["back piece", "dos"], ["sleeve piece", "manche"], ["on the fabric", "sur le tissu"], ["fabric", "tissu"], ["pieces", "pieces"], ["print", "imprimer"], ["zoom in", "agrandir"], ["zoom out", "reduire"], ["where am i", "ou suis je"], ["what can i do here", "qu est ce que je peux faire ici"], ["read the page", "lis la page"], ["take measurements of", "prends les mesures de"], ["next", "suivant"], ["skip", "passe"], ["finished", "termine"], ["delivered", "livree"], ["is delivered", "est livree"], ["paid", "a paye"], ["expense", "depense"], ["pay", "paie"], ["undo", "annule ce que tu viens d enregistrer"], ["remove", "enleve"]];
function versFrancais(phrase) {
  let p = String(phrase).toLowerCase().replace(/’/g, "'").replace(/[,;:!?]/g, " ").replace(/\.(?!\d)/g, " ");
  p = rempPasApres(p, "[a-z]", /([a-z]+(?: [a-z]+)?)'s (orders?|measurements?|file|profile|appointments?)/.source, "g", (m, nom, quoi) => {
    const STOP = new Set(["me", "show", "open", "display", "find", "the", "my", "of", "all", "see"]), w = nom.split(" ");
    const avant = w.filter((x) => STOP.has(x)).join(" "), n2 = w.filter((x) => !STOP.has(x)).join(" ");
    if (!n2) return m;
    nom = n2;
    return (avant ? avant + " " : "") + (quoi.startsWith("order") ? "orders of" : quoi.startsWith("measure") ? "measurements of" : quoi.startsWith("appoint") ? "appointment with" : "file of") + " " + nom;
  });
  p = p.replace(/'/g, " ").replace(/(\d+)(st|nd|rd|th)(?![a-z])/g, "$1").replace(/(\d{1,2})\s*pm(?![a-z])/g, (_, h) => (+h < 12 ? +h + 12 : +h) + " h");
  p = nombresEn(p.replace(/\s+/g, " ").trim());
  p = rempPasApres(p, "[a-z]", /at (\d{1,2})(?![\d]| ?h(?![a-z]))/.source, "g", (m, h) => +h <= 23 ? "at " + h + " h" : m);
  p = rempPasApres(p, "[a-z]", /(the )?(first|second|third|fourth|fifth)(?![a-z])/.source, "g", (m, _, o) => ({ first: "le premier", second: "le deuxieme", third: "le troisieme", fourth: "le quatrieme" }[o] || "le cinquieme"));
  for (const [en, fr] of EN_TAP) p = rempPasApres(p, "[a-z]", en + "(?![a-z])", "g", fr);
  p = rempPasApres(p, "[a-z0-9]", ANG_MOTIF, "g", (m) => ANG_TABLE.has(m) ? ANG_TABLE.get(m) : m);
  return p.replace(/\s+/g, " ").trim();
}

// ---------------- réponses en anglais (comme Reponses.kt) ----------------
const REP = T.rep.slice().sort((a, b) => b[0].length - a[0].length), REP_TABLE = new Map(REP);
const echap = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const REP_MOT = (fr) => /^\p{L}/u.test(fr) && /\p{L}$/u.test(fr), REP_MOTS = new Set(REP.filter(([fr]) => REP_MOT(fr)).map(([fr]) => fr));
const REP_MOTIF = new RegExp(REP.map(([fr]) => REP_MOT(fr) ? (LB_OK ? "(?<!\\p{L})" : "") + echap(fr) + "(?!\\p{L})" : echap(fr)).join("|"), "gu");
const REP_AUTRES = LB_OK ? null : new RegExp(REP.filter(([fr]) => !REP_MOT(fr)).map(([fr]) => echap(fr)).join("|") || "(?!)", "uy");
function traduireReponse(fr) {
  if (!fr) return fr;
  if (fr.startsWith("Vous pouvez dire :")) return T.aideEn;
  const t = (window.DICO_EN && window.DICO_EN[fr]) || null; if (t) return t;
  const t2 = fr.replace(/ à (\d{1,2} h)/g, " at $1"), rf = (m) => REP_TABLE.has(m) ? REP_TABLE.get(m) : m;
  return LB_OK ? t2.replace(REP_MOTIF, rf) : remplacerPasApres(t2, REP_MOTIF, /\p{L}$/u, (m) => REP_MOTS.has(m), REP_AUTRES, rf);
}

window.ASS_CERVEAU = { lireBoutique, simple, Phon, comprendre, lireMesures, champDe, suggestions, apprendre, nettoyerNom, retirerMotDeFin, versFrancais, traduireReponse, lireDate, montant, preparerNombres, enChiffres, SYNONYMES, VET_TAP, CATEGORIES, trouverDans, majuscules };
})();
