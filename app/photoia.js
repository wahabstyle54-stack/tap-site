// =====================================================================
//  MESURES PHOTO IA — la même chose que l'application Carnet IA
//  (TailleIA.kt, Tailles.kt, MemoireTaille.kt, EmpreintePhoto.kt, ServiceTailleIA.kt, PhotoIaScreen.kt).
//  L'IA (Gemini, par Firebase AI Logic) donne seulement la taille ; toutes les mesures viennent de la grille.
//  Le laissez-passer (App Check) vient du serveur « jetonIA » : il vérifie l'abonnement, comme pour les APK.
// =====================================================================
(function () {
"use strict";

// ---------------- la grille (Tailles.kt) ----------------
const R = (a, b) => [a, b];
const L = (lettre, eu, fr, ukHaut, ukBas, poitrine, tourTaille, bassin, epaules, dos) => ({ lettre, eu, fr, ukHaut, ukBas, poitrine, tourTaille, bassin, epaules, dos });
const HOMME = [
  L("S", R(44, 46), R(44, 46), R(34, 36), R(28, 30), R(86, 94), R(74, 82), R(92, 98), 42.0, 38.5),
  L("M", R(48, 50), R(48, 50), R(38, 40), R(32, 34), R(94, 102), R(82, 90), R(98, 106), 44.0, 40.0),
  L("L", R(52, 54), R(52, 54), R(42, 44), R(36, 38), R(102, 110), R(90, 98), R(106, 114), 46.0, 41.5),
  L("XL", R(56, 58), R(56, 58), R(46, 48), R(40, 42), R(110, 118), R(98, 106), R(114, 122), 48.0, 43.0),
  L("XXL", R(60, 62), R(60, 62), R(50, 52), R(44, 46), R(118, 129), R(106, 117), R(122, 130), 50.0, 44.5),
  L("3XL", R(64, 66), R(64, 66), R(54, 56), R(48, 50), R(129, 141), R(117, 129), R(130, 138), 52.0, 46.0)
];
const FEMME = [
  L("XS", R(32, 34), R(34, 36), R(6, 8), R(6, 8), R(74, 82), R(58, 66), R(82, 90), 36.5, 33.5),
  L("S", R(36, 38), R(38, 40), R(10, 12), R(10, 12), R(82, 90), R(66, 74), R(90, 98), 38.0, 35.0),
  L("M", R(40, 42), R(42, 44), R(14, 16), R(14, 16), R(90, 98), R(74, 82), R(98, 106), 39.5, 36.5),
  L("L", R(44, 46), R(46, 48), R(18, 20), R(18, 20), R(98, 107), R(82, 91), R(106, 115), 41.0, 38.0),
  L("XL", R(48, 50), R(50, 52), R(22, 24), R(22, 24), R(107, 119), R(91, 103), R(115, 125), 42.5, 39.5),
  L("XXL", R(52, 54), R(54, 56), R(26, 28), R(26, 28), R(119, 131), R(103, 115), R(125, 135), 44.0, 41.0),
  L("3XL", R(56, 58), R(58, 60), R(30, 32), R(30, 32), R(131, 143), R(115, 127), R(135, 145), 45.5, 42.5)
];
const E_ = (age, stature, poitrine, tourTaille, bassin, manche, pantalon, entrejambe, ageAnglais, epaules, dos) => ({ age, stature, poitrine, tourTaille, bassin, manche, pantalon, entrejambe, ageAnglais, epaules, dos });
const ENFANTS = [
  E_(2, 92, 54.0, 51.0, 56.0, 31.5, 52.0, 36.5, "1½–2 ans", 24.0, 21.5),
  E_(4, 104, 57.0, 53.0, 60.0, 36.0, 61.0, 44.0, "3–4 ans", 26.0, 23.0),
  E_(6, 116, 60.0, 55.0, 64.0, 40.5, 70.0, 51.5, "5–6 ans", 28.0, 24.5),
  E_(8, 128, 64.0, 58.0, 69.0, 45.0, 79.0, 58.5, "7–8 ans", 30.0, 26.0),
  E_(10, 140, 70.0, 61.0, 75.0, 49.5, 88.0, 66.0, "9–10 ans", 32.0, 28.0),
  E_(12, 152, 76.0, 65.0, 81.0, 54.0, 97.0, 72.0, "11–12 ans", 34.5, 30.0),
  E_(14, 164, 82.0, 69.0, 87.0, 58.5, 104.0, 77.0, "13–14 ans", 37.0, 32.5)
];
const LONG_H = [[160, [57.5, 97.5, 74.5]], [165, [59.5, 100.5, 76.5]], [170, [61.0, 103.5, 79.0]], [175, [63.0, 107.0, 81.5]], [180, [65.0, 110.0, 83.5]], [185, [66.5, 113.0, 86.0]], [190, [68.5, 116.0, 88.5]]];
const LONG_F = [[150, [53.5, 94.5, 70.0]], [155, [55.0, 97.5, 72.5]], [160, [57.0, 101.0, 74.5]], [165, [58.5, 104.0, 77.0]], [170, [60.5, 107.0, 79.5]], [175, [62.5, 110.0, 81.5]], [180, [64.0, 113.5, 84.0]]];
const LIBELLES = { epaules: "Largeur d'épaule ou dos", dos: "Largeur dos", poitrine: "Tour de poitrine", manche: "Longueur manche", tour_taille: "Tour de ceinture", bassin: "Tour de bassin", pantalon: "Longueur pantalon", entrejambe: "Entrejambe" };
// les champs de Carnet IA que la grille sait remplir (ChampMesure.cle)
const CLE_DEFAUT = { c_epaule: "epaules", c_dos: "dos", c_poitrine: "poitrine", c_manche: "manche", c_tour_taille: "tour_taille", c_bassin: "bassin", c_pantalon: "pantalon", c_entrejambe: "entrejambe" };
const SYSTEMES = [["EUROPEEN", "Européen"], ["ANGLAIS", "Anglais"], ["FRANCAIS", "Français"]];
const VENTRES = [["NORMAL", "Normal"], ["MOYEN", "Moyen"], ["FORT", "Fort"]];
const HANCHES = [["NORMAL", "Normal"], ["FORT", "Fort"]];
const AISANCES = [["PRES_DU_CORPS", "Près du corps"], ["AMPLE", "Ample"]];
const lib = (liste, k) => (liste.find(([x]) => x === k) || [, k])[1];

const lignes = (genre) => genre === "HOMME" ? HOMME : FEMME;
const plage = (p) => p[0] === p[1] ? `${p[0]}` : `${p[0]}–${p[1]}`;
const plageLettres = (p) => p[0] === p[1] ? `${p[0]}` : `${p[0]} à ${p[1]}`;
const normaliserLettre = (t) => { t = String(t).trim().toUpperCase().replace(/ /g, ""); return t === "2XL" ? "XXL" : t === "XXXL" ? "3XL" : t; };
const ligne = (genre, lettre) => lignes(genre).find((l) => l.lettre === normaliserLettre(lettre)) || null;
const statureStandard = (genre) => genre === "HOMME" ? 185 : 175;
const ligneEnfant = (stature) => ENFANTS.reduce((m, l) => Math.abs(l.stature - stature) < Math.abs(m.stature - stature) ? l : m, ENFANTS[0]);
const ligneEnfantParAge = (age) => ENFANTS.reduce((m, l) => Math.abs(l.age - age) < Math.abs(m.age - age) ? l : m, ENFANTS[0]);
const arrondir = (v) => Math.round(v * 2) / 2;
const milieu = (p) => (p[0] + p[1]) / 2;
function interpoler(table, x) {
  const p = table[0], d = table[table.length - 1];
  if (x <= p[0]) return p[1] * x / p[0];
  if (x >= d[0]) return d[1] * x / d[0];
  for (let i = 0; i < table.length - 1; i++) { const a = table[i], b = table[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); }
  return d[1];
}
function longueurs(genre, stature) {
  const t = genre === "HOMME" ? LONG_H : LONG_F;
  return [0, 1, 2].map((k) => arrondir(interpoler(t.map(([s, v]) => [s, v[k]]), stature)));
}
const taillesPossibles = (genre, categorie) => categorie === "ENFANT" ? ENFANTS.map((l) => String(l.stature)) : lignes(genre).map((l) => l.lettre);
function tailleEnfantParGrille(age, stature) {
  if (stature != null) return String(ligneEnfant(stature).stature);
  if (age != null) return String(ligneEnfantParAge(age).stature);
  return null;
}
function mesures(genre, categorie, taille, stature, ventre, hanches) {
  if (categorie === "ENFANT") {
    const ref = parseFloat(String(taille).trim().replace(",", ".")); const r = isFinite(ref) ? ref : stature; if (r == null) return null;
    const l = ligneEnfant(r);
    return { poitrine: l.poitrine, tour_taille: l.tourTaille, bassin: l.bassin, epaules: l.epaules, dos: l.dos, manche: l.manche, pantalon: l.pantalon, entrejambe: l.entrejambe };
  }
  const l = ligne(genre, taille); if (!l) return null;
  const [manche, pantalon, entrejambe] = longueurs(genre, stature || statureStandard(genre));
  const vm = ventre && ventre !== "NORMAL";
  return { poitrine: vm ? milieu(l.poitrine) : l.poitrine[0], tour_taille: vm ? l.tourTaille[1] : l.tourTaille[0], bassin: hanches === "FORT" ? l.bassin[1] : l.bassin[0],
    epaules: l.epaules, dos: l.dos, manche, pantalon, entrejambe };
}
function tableau(genre, categorie, taille, stature, ventre, hanches) {
  const base = mesures(genre, categorie, taille, stature, ventre, hanches); if (!base) return null;
  const li = (cle) => base[cle] != null ? { nom: LIBELLES[cle], valeur: base[cle], estime: false, champ: "", cle } : null;
  const haut = [li("poitrine"), li("epaules"), li("dos"), li("manche")].filter(Boolean);
  const bas = [li("tour_taille"), li("bassin"), li("pantalon"), li("entrejambe")].filter(Boolean);
  if (genre === "FEMME" && base.tour_taille != null) bas.unshift({ nom: "Tour de taille", valeur: base.tour_taille, estime: false, champ: "c_tour_taille_nat", cle: "" });
  if (categorie === "ADULTE" && stature > 0) {
    const p = base.poitrine || 0, b = base.bassin || 0, h = genre === "HOMME", es = (nom, v, champ) => ({ nom, valeur: arrondir(v), estime: true, champ, cle: "" });
    haut.push(es("Longueur haut", stature * 0.43, "c_longueur_haut"), es("Tour de cou", p * (h ? 0.39 : 0.36), "c_tour_cou"), es("Tour de bras", p * 0.31, "c_tour_bras"), es("Poignet", p * 0.17, "c_poignet"));
    if (!h) bas.push(es("Longueur jupe (au genou)", stature * 0.36, "c_longueur_jupe"), es("Longueur jupe longue", stature * 0.58, ""));
    bas.push(es("Tour de cuisse", b * 0.58, "c_tour_cuisse"));
  }
  const reference = categorie === "ENFANT" ? `Taille enfant ${taille || (stature ? Math.trunc(stature) : "")}`
    : stature > 0 ? `Stature ${String(arrondir(stature)).replace(".", ",")} cm` : `Longueurs calculées pour une stature standard de ${statureStandard(genre)} cm`;
  return { haut, bas, reference };
}
function enChiffres(genre, categorie, taille, systeme) {
  if (categorie === "ENFANT") {
    const s = parseFloat(String(taille).replace(",", ".")); if (!isFinite(s)) return "";
    const l = ligneEnfant(s);
    return systeme === "EUROPEEN" ? `${l.stature}` : systeme === "FRANCAIS" ? `${l.age} ans` : l.ageAnglais.replace("–", " à ");
  }
  const l = ligne(genre, taille); if (!l) return "";
  if (systeme === "EUROPEEN") return plageLettres(l.eu);
  if (systeme === "FRANCAIS") return plageLettres(l.fr);
  return genre === "HOMME" ? `Veste ${plageLettres(l.ukHaut)} · Pantalon ${plageLettres(l.ukBas)}` : plageLettres(l.ukHaut);
}
function titreAvecChiffres(genre, categorie, taille, systeme) {
  const debut = categorie === "ENFANT" ? `Taille enfant ${taille} cm` : `Taille ${taille}`;
  if (categorie === "ENFANT" && systeme === "EUROPEEN") return debut;
  const c = enChiffres(genre, categorie, taille, systeme);
  return c ? `${debut} · ${lib(SYSTEMES, systeme)} ${c}` : debut;
}
const enTexte = (v) => { const r = Math.round(v * 10) / 10; return (r % 1 === 0 ? String(Math.trunc(r)) : String(r)).replace(".", ","); };

// ---------------- la consigne et la réponse (TailleIA.kt) ----------------
function consigne(d) {
  const enfant = d.categorie === "ENFANT", possibles = taillesPossibles(d.genre, d.categorie), l = [];
  l.push("Tu aides un tailleur à choisir une taille de vêtement.");
  l.push(d.avecProfil ? "Tu reçois deux photos de la même personne : la première de face, la seconde de profil." : "Tu reçois une photo de la personne, de face.");
  l.push("À partir de la photo et des informations ci-dessous, estime sa taille de vêtement européenne.");
  l.push(""); l.push("Informations :");
  l.push("- Genre : " + (d.genre === "HOMME" ? "Homme" : "Femme"));
  l.push("- Catégorie : " + (enfant ? "Enfant" : "Adulte"));
  l.push("- Stature : " + (d.stature != null ? `${enTexte(d.stature)} cm` : "non indiquée"));
  if (enfant) l.push("- Âge : " + (d.age != null ? `${d.age} ans` : "non indiqué"));
  else l.push("- Poids : " + (d.poids != null ? `${enTexte(d.poids)} kg` : "non indiqué"));
  l.push("- Ventre, vu par le tailleur : " + (d.ventre === "MOYEN" ? "moyen (un peu de ventre)" : d.ventre === "FORT" ? "fort (le tour de ceinture est grand, plus grand que ce que la photo de face laisse voir)" : "normal"));
  if (d.hanches === "FORT") l.push("- Bassin, vu par le tailleur : fort (hanches larges : le tour de bassin est grand)");
  l.push("");
  if (enfant) {
    l.push("Pour un enfant, la taille européenne est la stature en cm.");
    l.push("Tailles possibles : " + possibles.join(", "));
    l.push("Repères (taille : âge moyen, tour de poitrine) : " + ENFANTS.map((e) => `${e.stature} : ${e.age} ans, ${enTexte(e.poitrine)} cm`).join(" ; "));
    const base = tailleEnfantParGrille(d.age, d.stature);
    if (base != null) {
      l.push(`D'après les informations données, la taille de départ est ${base}.`);
      l.push("Sers-toi de la photo pour dire si l'enfant est plus fort ou plus mince que la moyenne : dans ce cas, indique la taille voisine.");
    }
  } else {
    l.push("Tailles possibles, de la plus petite à la plus grande : " + possibles.join(", "));
    l.push("Repères de tour de poitrine en cm : " + lignes(d.genre).map((x) => `${x.lettre} ${plage(x.poitrine)}`).join(" ; "));
    l.push("Repères de tour de taille en cm : " + lignes(d.genre).map((x) => `${x.lettre} ${plage(x.tourTaille)}`).join(" ; "));
  }
  l.push(""); l.push("Règles :");
  l.push("- Choisis la taille uniquement dans la liste des tailles possibles.");
  l.push("- Si la personne est à la limite entre deux tailles, indique aussi la taille voisine.");
  l.push("- Une photo fait paraître le corps plus mince qu'il n'est : pense à l'épaisseur du ventre et du dos, surtout sur une photo de face. En cas de doute, choisis la taille la plus grande.");
  l.push("- La taille doit convenir à la fois à la poitrine, à la ceinture et au bassin : c'est la plus grande des trois qui compte.");
  l.push("- Si la photo ne montre pas une seule personne, visible au moins de la tête aux genoux, ou si le vêtement est trop ample pour juger la corpulence, ou si l'image est trop sombre ou floue, refuse la photo et dis pourquoi en quelques mots.");
  l.push("- N'identifie pas la personne et ne décris pas son visage.");
  l.push("");
  l.push("- Estime aussi, d'après la silhouette, le tour de poitrine, le tour de ceinture et le tour de bassin du corps, en cm (nombres entiers).");
  l.push("- Juge le corps lui-même, pas le vêtement : la même personne doit toujours recevoir la même réponse.");
  l.push("");
  l.push("Réponds avec exactement ces sept lignes, sans rien ajouter :");
  l.push("TAILLE=<une taille de la liste, ou AUCUNE si la photo est refusée>");
  l.push("PROCHE=<la taille voisine de la liste, ou AUCUNE>");
  l.push("PHOTO=<OK ou REFUS>");
  l.push("RAISON=<quelques mots si la photo est refusée, sinon rien>");
  l.push("POITRINE=<tour de poitrine estimé en cm, ou AUCUN>");
  l.push("CEINTURE=<tour de ceinture estimé en cm, ou AUCUN>");
  l.push("BASSIN=<tour de bassin estimé en cm, ou AUCUN>");
  return l.join("\n");
}
function reconnaitre(texte, possibles) {
  let t = String(texte || "").trim().toUpperCase().replace(/ /g, "").replace(/^[<>."*]+|[<>."*]+$/g, "");
  if (t.endsWith("CM")) t = t.slice(0, -2);
  if (t === "2XL") t = "XXL"; else if (t === "XXXL") t = "3XL";
  return possibles.find((p) => p.toUpperCase() === t) || null;
}
function tour(texte) {
  const m = String(texte || "").trim().replace(",", ".").match(/^[\d.]+/); const v = m ? parseFloat(m[0]) : NaN;
  return isFinite(v) && v >= 30 && v <= 220 ? v : null;
}
function lireReponse(texte, possibles) {
  const v = { TAILLE: "", PROCHE: "", PHOTO: "", RAISON: "", POITRINE: "", CEINTURE: "", BASSIN: "" };
  String(texte || "").split(/\r?\n/).forEach((ligneT) => {
    const i = ligneT.search(/[=:]/);
    if (i > 0) { const cle = ligneT.slice(0, i).trim().toUpperCase().replace(/[^A-ZÀ-Ý]/g, ""); if (cle in v) v[cle] = ligneT.slice(i + 1).trim(); }
  });
  const taille = reconnaitre(v.TAILLE, possibles), refus = v.PHOTO.toUpperCase().includes("REFUS");
  if (refus || (taille == null && v.RAISON && v.PHOTO)) return { taille: "", proche: "", photoAcceptee: false, raison: v.RAISON.trim().replace(/^<|>$/g, "") || "la photo n'est pas exploitable" };
  if (taille == null) return null;
  const proche = reconnaitre(v.PROCHE, possibles);
  return { taille, proche: proche == null || proche === taille ? "" : proche, photoAcceptee: true, raison: "", poitrine: tour(v.POITRINE), ceinture: tour(v.CEINTURE), bassin: tour(v.BASSIN), tailleCorps: "" };
}
function ajuster(r, d) {
  if (!r.photoAcceptee || !r.taille) return r;
  const possibles = taillesPossibles(d.genre, d.categorie), depart = possibles.indexOf(r.taille);
  if (depart < 0) return r;
  let index = depart;
  const proche = possibles.indexOf(r.proche); if (proche > index) index = proche;
  let indexPoitrine = depart;
  if (d.categorie === "ADULTE") {
    const ls = lignes(d.genre);
    const indexDe = (valeur, pl) => { if (valeur == null) return null; const i = ls.findIndex((x) => valeur <= pl(x)[1]); const lettre = i < 0 ? ls[ls.length - 1].lettre : ls[i].lettre; const k = possibles.indexOf(lettre); return k >= 0 ? k : null; };
    const pp = indexDe(r.poitrine, (x) => x.poitrine), pc = indexDe(r.ceinture, (x) => x.tourTaille), pb = indexDe(r.bassin, (x) => x.bassin);
    const tous = [pp, pc, pb].filter((x) => x != null); if (tous.length) { const mx = Math.max(...tous); if (mx > index) index = mx; }
    if (pp != null) indexPoitrine = pp;
  }
  if (d.ventre === "FORT" && indexPoitrine + 1 > index) index = indexPoitrine + 1;
  if (d.hanches === "FORT" && indexPoitrine + 1 > index) index = indexPoitrine + 1;
  index = Math.min(Math.max(index, 0), possibles.length - 1);
  const corps = possibles[index];
  if (d.aisance === "AMPLE") index = Math.min(index + 1, possibles.length - 1);
  return index === depart ? { ...r, tailleCorps: corps } : { ...r, taille: possibles[index], proche: "", tailleCorps: corps };
}

// ---------------- l'empreinte d'une photo (EmpreintePhoto.kt) et la mémoire de la taille (MemoireTaille.kt) ----------------
function empreinte(img) {
  const c = document.createElement("canvas"); c.width = 9; c.height = 8;
  const g = c.getContext("2d"); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, 9, 8);
  const px = g.getImageData(0, 0, 9, 8).data, gris = (x, y) => { const i = (y * 9 + x) * 4; return Math.trunc((px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000); };
  let e = 0n, bit = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { if (gris(x, y) > gris(x + 1, y)) e |= (1n << bit); bit++; }
  return BigInt.asIntN(64, e).toString();      // comme un Long Kotlin écrit en texte
}
const bits = (a, b) => { let x = BigInt.asUintN(64, BigInt(a) ^ BigInt(b)), n = 0; while (x) { n += Number(x & 1n); x >>= 1n; } return n; };
const memePhoto = (a, b) => { try { return bits(a, b) <= 10; } catch (e) { return false; } };
const photoDejaVue = (anc, emp) => emp.some((n) => (anc.empreintes || []).some((a) => memePhoto(a, n)));
function informationsChangees(a, d) {
  const r = [], enfant = d.categorie === "ENFANT";
  if (a.genre !== d.genre) r.push(`genre : ${a.genre === "HOMME" ? "Homme" : "Femme"} → ${d.genre === "HOMME" ? "Homme" : "Femme"}`);
  if (a.categorie !== d.categorie) r.push(`catégorie : ${a.categorie === "ENFANT" ? "Enfant" : "Adulte"} → ${enfant ? "Enfant" : "Adulte"}`);
  if (a.stature != null && d.stature != null && Math.abs(a.stature - d.stature) >= (enfant ? 2 : 3)) r.push(`stature : ${enTexte(a.stature)} → ${enTexte(d.stature)} cm`);
  if (!enfant && a.poids != null && d.poids != null && Math.abs(a.poids - d.poids) >= 4) r.push(`poids : ${enTexte(a.poids)} → ${enTexte(d.poids)} kg`);
  if (enfant && a.age != null && d.age != null && a.age !== d.age) r.push(`âge : ${a.age} → ${d.age} ans`);
  if ((a.ventre || "NORMAL") !== d.ventre) r.push(`ventre : ${lib(VENTRES, a.ventre || "NORMAL")} → ${lib(VENTRES, d.ventre)}`);
  if ((a.hanches || "NORMAL") !== d.hanches) r.push(`bassin : ${lib(HANCHES, a.hanches || "NORMAL")} → ${lib(HANCHES, d.hanches)}`);
  if ((a.aisance || "PRES_DU_CORPS") !== d.aisance) r.push(`aisance : ${lib(AISANCES, a.aisance || "PRES_DU_CORPS")} → ${lib(AISANCES, d.aisance)}`);
  return r;
}
const repriseSansIA = (a, d, emp) => !!a && emp.length > 0 && photoDejaVue(a, emp) && informationsChangees(a, d).length === 0;
function comparer(a, d, n) {
  if (!a) return { verdict: "PREMIERE", raisons: [] };
  const info = informationsChangees(a, d); if (info.length) return { verdict: "CHANGEMENT", raisons: info };
  if (n.taille === a.taille) return { verdict: "MEME_CORPS", raisons: [] };
  const r = [], p = taillesPossibles(d.genre, d.categorie), ia = p.indexOf(a.taille), ib = p.indexOf(n.taille);
  if (ia >= 0 && ib >= 0 && Math.abs(ia - ib) >= 2) r.push(`taille trouvée très différente : ${a.taille} → ${n.taille}`);
  const ec = [[a.poitrine, n.poitrine], [a.ceinture, n.ceinture], [a.bassin, n.bassin]].filter(([x, y]) => x != null && y != null).map(([x, y]) => y - x);
  if (ec.length >= 2) { const m = ec.reduce((s, x) => s + x, 0) / ec.length; if (Math.abs(m) >= (d.categorie === "ENFANT" ? 5 : 8)) r.push(`tours du corps estimés : ${m > 0 ? "+" : "−"}${Math.round(Math.abs(m))} cm en moyenne`); }
  return r.length ? { verdict: "CHANGEMENT", raisons: r } : { verdict: "MEME_CORPS", raisons: [] };
}
const fusionnerEmpreintes = (anc, nouv) => { const r = [...(anc || [])]; nouv.forEach((e) => { if (!r.includes(e)) r.push(e); }); return r.slice(-12); };

// ---------------- l'abonnement et le compteur de photos (Acces.kt, Abonnement.kt) ----------------
const ADMIN = "wahabstyle54@gmail.com";
const FORMULES = { mensuel: [15, 30], "6mois": [30, 60], annuel: [60, 200] };
const msDe = (v) => v ? (v.toMillis ? v.toMillis() : (v.seconds ? v.seconds * 1000 : Number(v))) : null;
let CONFIG = null;
async function config() {
  if (CONFIG) return CONFIG;
  CONFIG = { blaze: false, modelePhoto: "gemini-3.8-flash" };
  try { const d = await db.collection("config").doc("assistant").get(); if (d.exists) { const x = d.data(); if (typeof x.blaze === "boolean") CONFIG.blaze = x.blaze; if (typeof x.modelePhoto === "string" && x.modelePhoto.trim().startsWith("gemini-")) CONFIG.modelePhoto = x.modelePhoto.trim(); } } catch (e) {}
  return CONFIG;
}
function etatAcces() {
  const email = (auth.currentUser && auth.currentUser.email) || "";
  if (email.toLowerCase() === ADMIN) return { statut: "ADMIN" };
  const f = E.carnet; if (!f) return { statut: "INCONNU" };
  // 29 déc. 2026 (Carnet IA 2.1.13) : essai de 3 jours, compté depuis « essai3 » (3 jours offerts aux anciens ateliers) ou l'inscription
  const debut = msDe(f.essai3) != null ? msDe(f.essai3) : msDe(f.debut), finM = msDe(f.fin), carte = msDe(f.carteFin), mode = f.mode || "essai";
  if (debut == null && finM == null && carte == null) return { statut: "INCONNU" };
  const fixee = finM != null ? finM : debut != null ? debut + 3 * 86400000 : null;
  const parCarte = carte != null && (fixee == null || carte > fixee), fin = parCarte ? carte : fixee, modeEff = parCarte ? "carte" : mode;
  if (Date.now() >= fin) return { statut: "TERMINE" };
  const abonne = parCarte || (finM != null && (modeEff === "mobile" || modeEff === "carte"));
  return { statut: abonne ? "ABONNE" : "ESSAI", formule: parCarte ? f.carteFormule : f.formule };
}
function limitePhotos(etat, blaze) {
  if (etat.statut === "ADMIN") return Infinity;
  if (etat.statut === "TERMINE") return 0;
  if (etat.statut !== "ABONNE") return 3;
  const f = FORMULES[etat.formule] || FORMULES.mensuel; return blaze ? f[1] : f[0];
}
function clePhotos(etat) {
  if (etat.statut === "ESSAI" || etat.statut === "INCONNU") return "essai";
  const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
async function compteur() {
  const etat = etatAcces(), cfg = await config(), cle = clePhotos(etat), f = E.carnet || {};
  const utilisees = f.photosCle === cle ? Math.max(0, Number(f.photosNb) || 0) : 0, limite = limitePhotos(etat, cfg.blaze);
  return { etat, cle, utilisees, limite, restantes: Math.max(0, limite - utilisees) };
}
async function compterPhoto() {
  const c = await compteur(); if (c.etat.statut === "ADMIN" || !E.uid) return;
  const nb = c.utilisees + 1; E.carnet = { ...(E.carnet || {}), photosCle: c.cle, photosNb: nb };
  const ref = db.collection("abonnements").doc(atelierId());
  try {
    await db.runTransaction(async (t) => { const d = await t.get(ref); const x = d.exists ? d.data() : {}; const enLigne = x.photosCle === c.cle ? Number(x.photosNb) || 0 : 0; t.update(ref, { photosCle: c.cle, photosNb: Math.max(enLigne + 1, nb) }); });
  } catch (e) { console.warn("compteur photos", e); }
}

// ---------------- l'appel à l'IA (ServiceTailleIA.kt) ----------------
let JETON = null;
async function laissezPasser() {
  if (JETON && JETON.fin > Date.now() + 60000) return JETON.token;
  let r;
  try { r = await fetch(URL_CALCUL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jetonIA: true, idToken: await API.jeton(), atelier: atelierId() }) }); }
  catch (e) { throw new Error("Pas d'accès à internet. Vérifiez la connexion, puis réessayez."); }
  let d = {}; try { d = await r.json(); } catch (e) {}
  if (!r.ok || !d.token) throw new Error(d.erreur || `La mesure IA n'a pas pu être autorisée (code ${r.status}). Réessayez dans quelques minutes.`);
  JETON = { token: d.token, fin: d.expireTimeMillis || Date.now() + 30 * 60000 };
  return d.token;
}
const MODELES = [["gemini-3.8-flash", true], ["gemini-3.5-flash", true], ["gemini-3.5-flash-lite", false]];
const enPause = {};
function ordre(cfg) {
  const premier = MODELES.find(([n]) => n === cfg.modelePhoto) || [cfg.modelePhoto, !cfg.modelePhoto.includes("lite")];
  const tous = [premier, ...MODELES.filter(([n]) => n !== premier[0])], libres = tous.filter(([n]) => (enPause[n] || 0) <= Date.now());
  return libres.length ? libres : tous;
}
async function demander(modele, court, photos64, texte) {
  const app = firebase.app().options, ac = await laissezPasser();
  const corps = { contents: [{ role: "user", parts: [...photos64.map((b) => ({ inlineData: { mimeType: "image/jpeg", data: b } })), { text: texte }] }],
    generationConfig: court ? { temperature: 0, thinkingConfig: { thinkingLevel: "LOW" } } : { temperature: 0 } };
  const ctl = new AbortController(), minuterie = setTimeout(() => ctl.abort(), 45000);
  try {
    const r = await fetch(`https://firebasevertexai.googleapis.com/v1beta/projects/${app.projectId}/models/${modele}:generateContent`, {
      method: "POST", signal: ctl.signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": app.apiKey, "x-goog-api-client": "gl-js/site fire/site", "X-Firebase-AppCheck": ac, Authorization: "Firebase " + await API.jeton() },
      body: JSON.stringify(corps) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || ("HTTP " + r.status)); e.code = r.status; e.statut = j.error && j.error.status; throw e; }
    return ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((p) => p.text || "").join("");
  } finally { clearTimeout(minuterie); }
}
async function estimer(d, photos64, onEssai) {
  const cfg = await config(), possibles = taillesPossibles(d.genre, d.categorie), texte = consigne(d), details = [];
  for (const [i, [nom, court]] of ordre(cfg).entries()) {
    onEssai(i + 1);
    try {
      const t = await demander(nom, court, photos64, texte);
      const res = lireReponse(t, possibles); if (res) return res;
      details.push(`${nom} : réponse illisible : ${t.slice(0, 80)}`);
    } catch (e) {
      if (e.code === 429 || /RESOURCE_EXHAUSTED|quota/i.test(e.statut + " " + e.message)) enPause[nom] = Date.now() + 15 * 60000;
      if (e.code === 401 || e.code === 403) JETON = null;
      details.push(`${nom} : ${e.name === "AbortError" ? "pas de réponse en 45 secondes" : (e.code ? e.code + " " : "") + e.message}`);
    }
  }
  const err = new Error(details.join("\n")); err.ia = true; throw err;
}
function messageErreur(e) {
  const d = String(e && e.message || e);
  let conseil = "La demande n'a pas abouti. Vérifiez la connexion internet, puis réessayez.";
  if (!e.ia) return d;
  if (/App ?Check|PERMISSION_DENIED|\b40[13]\b/i.test(d)) conseil = "La mesure IA n'a pas pu être autorisée. Vérifiez que vous êtes connecté et que votre abonnement est actif.";
  else if (/429|quota|RESOURCE_EXHAUSTED/i.test(d)) conseil = "Le nombre de demandes gratuites est atteint pour le moment. Réessayez plus tard.";
  else if (/pas de réponse|deadline/i.test(d)) conseil = "Le service d'intelligence artificielle est trop lent en ce moment. Réessayez dans quelques minutes.";
  else if (/blocked|bloqu/i.test(d)) conseil = "La photo a été refusée par le service. Essayez avec une autre photo.";
  return `${conseil}\nDétail :\n${d}`;
}

// ---------------- les photos choisies ----------------
async function lirePhoto(fichier) {
  const url = URL.createObjectURL(fichier);
  try {
    const im = await chargerImage(url), k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    const k2 = Math.min(1, 256 / Math.max(im.width, im.height)), c2 = document.createElement("canvas");
    c2.width = Math.max(9, Math.round(im.width * k2)); c2.height = Math.max(8, Math.round(im.height * k2)); c2.getContext("2d").drawImage(im, 0, 0, c2.width, c2.height);
    return { apercu: c.toDataURL("image/jpeg", 0.8), b64: c.toDataURL("image/jpeg", 0.8).split(",")[1], empreinte: empreinte(c2) };
  } finally { URL.revokeObjectURL(url); }
}

// ---------------- enregistrer chez un client (PhotoIaScreen.enregistrer) ----------------
const cleDe = (champ) => champ.cle || CLE_DEFAUT[champ.id] || "";
const champsComplets = () => (E.champsBruts && E.champsBruts.length ? E.champsBruts : E.champs);
async function enregistrer(id, m) {
  const anc = E.fiches[id], valeurs = { ...((anc && anc.valeurs) || {}) }, deja = new Set((anc && anc.valeursIA) || []), parIA = new Set(deja);
  const ms = mesures(m.genre, m.categorie, m.taille, m.stature, m.ventre, m.hanches);
  if (ms) champsComplets().forEach((ch) => { const v = ms[cleDe(ch)]; if (v != null && (!(ch.id in valeurs) || deja.has(ch.id))) { valeurs[ch.id] = v; if (m.parGrille) parIA.delete(ch.id); else parIA.add(ch.id); } });
  const f = { id, genre: m.genre, categorie: m.categorie, taille: m.taille, valeurs, modifieLe: Date.now(), valeursIA: [...parIA], photoIA: m,
    ventre: m.ventre, hanches: m.hanches, aisance: m.aisance, tailleCorps: m.tailleCorps || "" };
  const st = m.stature != null ? m.stature : anc && anc.stature; if (st != null) f.stature = st;
  await API.ecrire("fiches", id, f); E.fiches[id] = f;
}
async function garder(id, anc, emp) {
  const fusion = fusionnerEmpreintes(anc.empreintes, emp), f = E.fiches[id];
  if (f && JSON.stringify(fusion) !== JSON.stringify(anc.empreintes || [])) { const n = { ...f, photoIA: { ...anc, empreintes: fusion } }; await API.ecrire("fiches", id, n); E.fiches[id] = n; }
}

// ---------------- l'écran ----------------
const dateDe = (m) => new Date(m.quand || Date.now()).toLocaleDateString("fr-FR");
const puces = (nom, liste, choisi) => `<div class="rangee" style="flex-wrap:wrap;gap:6px">${liste.map(([k, n]) => `<button class="choix${k === choisi ? " actif" : ""}" style="flex:0 0 auto;width:auto;padding:6px 12px" data-${nom}="${k}" aria-pressed="${k === choisi}">${esc(n)}</button>`).join("")}</div>`;

function ecranPhotoIA(clientDepart, remesurer) {
  const S = { clientId: clientDepart ? clientDepart.id : "", forcer: !!remesurer, genre: "HOMME", categorie: "ADULTE", systeme: (E.atelier && E.atelier.systemeTailles) || "EUROPEEN",
    stature: "", poids: "", age: "", ventre: "NORMAL", hanches: "NORMAL", aisance: "PRES_DU_CORPS", face: null, profil: null,
    reglages: false, choisir: false, pourEnregistrer: false, enCours: false, essai: 1, erreur: "", explication: "", resultat: false, sansClient: null, demandeSansClient: null,
    proposee: null, raisons: [], tableau: false };
  const client = () => S.clientId ? E.clients.find((c) => c.id === S.clientId) : null;
  const memoire = () => { const c = client(); return c && E.fiches[c.id] ? E.fiches[c.id].photoIA || null : null; };
  const nb = (t) => { const n = parseFloat(String(t || "").replace(",", ".")); return isFinite(n) && n > 0 ? n : null; };
  function preremplir(id) {
    const f = E.fiches[id]; if (!f) return; const m = f.photoIA;
    S.genre = (m && m.genre) || f.genre || "HOMME"; S.categorie = (m && m.categorie) || f.categorie || "ADULTE";
    const st = (m && m.stature != null) ? m.stature : f.stature; S.stature = st != null ? enTexte(st) : "";
    S.poids = m && m.poids != null ? enTexte(m.poids) : ""; S.age = m && m.age != null ? String(m.age) : "";
    S.ventre = (m && m.ventre) || "NORMAL"; S.aisance = (m && m.aisance) || "PRES_DU_CORPS"; S.hanches = (m && m.hanches) || "NORMAL";
  }
  if (S.clientId) preremplir(S.clientId);
  const effacerResultat = () => { S.resultat = false; S.explication = ""; S.erreur = ""; S.sansClient = null; S.demandeSansClient = null; };
  const avecBassin = () => S.genre === "FEMME" && S.categorie === "ADULTE";
  const demande = () => ({ genre: S.genre, categorie: S.categorie, stature: nb(S.stature), poids: S.categorie === "ENFANT" ? null : nb(S.poids), age: S.categorie === "ENFANT" ? (parseInt(S.age, 10) || null) : null,
    avecProfil: !!S.profil, ventre: S.ventre, aisance: S.aisance, hanches: avecBassin() ? S.hanches : "NORMAL" });
  function resume() {
    const d = demande(), m = [d.genre === "HOMME" ? "Homme" : "Femme", d.categorie === "ENFANT" ? "Enfant" : "Adulte"];
    if (d.categorie === "ENFANT" && S.age) m.push(`${S.age} ans`);
    if (d.stature != null) m.push(`${enTexte(d.stature)} cm`);
    if (d.categorie !== "ENFANT" && d.poids != null) m.push(`${enTexte(d.poids)} kg`);
    if (d.ventre !== "NORMAL") m.push("ventre " + lib(VENTRES, d.ventre).toLowerCase());
    if (d.hanches === "FORT") m.push("bassin fort");
    m.push(lib(AISANCES, d.aisance).toLowerCase()); m.push(lib(SYSTEMES, S.systeme));
    return m.join(" · ");
  }
  const mesure = (d, taille, proche, parGrille, tours, empreintes, corps) => {
    const m = { taille, proche: proche || "", genre: d.genre, categorie: d.categorie, empreintes, parGrille, quand: Date.now(), ventre: d.ventre, aisance: d.aisance, tailleCorps: corps || "", hanches: d.hanches };
    if (d.stature != null) m.stature = d.stature; if (d.poids != null) m.poids = d.poids; if (d.age != null) m.age = d.age;
    if (tours[0] != null) m.poitrine = tours[0]; if (tours[1] != null) m.ceinture = tours[1]; if (tours[2] != null) m.bassin = tours[2];
    return m;
  };
  async function traiter(id, nouvelle, d) {
    S.sansClient = null; S.demandeSansClient = null;
    const anc = E.fiches[id] && E.fiches[id].photoIA;
    const cmp = (S.forcer || !anc) ? { verdict: "PREMIERE", raisons: [] } : comparer(anc, d, nouvelle);
    if (cmp.verdict === "PREMIERE") {
      const remesure = S.forcer && anc; await enregistrer(id, nouvelle); S.forcer = false;
      S.explication = remesure ? `Remesure faite : la nouvelle taille remplace l'ancienne (${anc.taille}).` : "Taille enregistrée dans la fiche du client. Les prochaines photos du même corps redonneront cette taille.";
    } else if (cmp.verdict === "MEME_CORPS") {
      await garder(id, anc, nouvelle.empreintes);
      S.explication = `Même corps que la mesure du ${dateDe(anc)} : taille enregistrée réaffichée. Si le client a changé de forme, utilisez « Remesurer » dans sa fiche.`;
    } else { S.proposee = nouvelle; S.raisons = cmp.raisons; }
    S.resultat = true;
  }
  async function resultatPret(nouvelle, d) {
    const c = client();
    if (c) await traiter(c.id, nouvelle, d);
    else { S.sansClient = nouvelle; S.demandeSansClient = d; S.explication = "Taille non gardée : enregistrez-la chez un client pour obtenir toujours la même taille."; S.resultat = true; }
  }
  async function trouver() {
    effacerResultat();
    const d = demande(), c = client();
    if (d.categorie === "ENFANT") {
      if (d.age == null && d.stature == null) { S.erreur = "Indiquez l'âge ou la stature de l'enfant (Réglages)."; S.reglages = true; return dessiner(); }
      if (!S.face) {
        const g = tailleEnfantParGrille(d.age, d.stature) || "", a = ajuster({ taille: g, proche: "", photoAcceptee: true, raison: "" }, d);
        await resultatPret(mesure(d, a.taille, "", true, [null, null, null], [], a.tailleCorps), d); return dessiner();
      }
    } else if (!S.face) { S.erreur = "Prenez ou choisissez d'abord la photo de face."; return dessiner(); }
    S.enCours = true; S.essai = 1; dessiner();
    try {
      const photos = [S.face, S.profil].filter(Boolean), emp = photos.map((p) => p.empreinte);
      const anc = c && E.fiches[c.id] ? E.fiches[c.id].photoIA : null;
      if (!S.forcer && anc && repriseSansIA(anc, d, emp)) { S.explication = `Même photo que la mesure du ${dateDe(anc)} : taille enregistrée réaffichée.`; S.resultat = true; return; }
      const cpt = await compteur();
      if (cpt.restantes <= 0) { S.erreur = cpt.etat.statut === "ABONNE" ? "Limite de photos IA atteinte pour ce mois. Elle revient le 1er du mois prochain." : `Les ${cpt.limite} photos IA de l'essai sont utilisées. Abonnez-vous pour continuer.`; return; }
      const envoyee = { ...d, avecProfil: photos.length > 1 };
      const brut = await estimer(envoyee, photos.map((p) => p.b64), (n) => { S.essai = n; dessiner(); });
      const res = ajuster(brut, envoyee);
      if (res.photoAcceptee) { await compterPhoto(); await resultatPret(mesure(d, res.taille, res.proche, false, [res.poitrine, res.ceinture, res.bassin], emp, res.tailleCorps), d); }
      else S.erreur = `Photo non exploitable : ${res.raison}. Reprenez la photo.`;
    } catch (e) { console.error(e); S.erreur = messageErreur(e); }
    finally { S.enCours = false; dessiner(); }
  }

  async function dessiner() {
    const c = client(), mem = memoire(), aff = c ? mem : S.sansClient, enfant = S.categorie === "ENFANT", cpt = await compteur().catch(() => null);
    const texteCpt = !cpt ? "" : cpt.etat.statut === "ADMIN" ? "Photos IA : illimitées (administrateur)." : `Photos IA ${cpt.etat.statut === "ABONNE" ? "ce mois-ci" : "de l'essai"} : ${cpt.utilisees} sur ${cpt.limite}. Les reprises ne comptent pas.`;
    let res = "";
    if (S.resultat && aff) {
      const corps = aff.tailleCorps, ample = aff.aisance === "AMPLE" && corps && corps !== aff.taille, l = [];
      if (ample) l.push(`Taille du corps : ${corps} · conseillée ample : ${aff.taille}`);
      if (aff.proche) l.push(`Proche de ${aff.proche} : selon que le client préfère ajusté ou ample`);
      if (aff.parGrille) l.push(`Taille standard, d'après ${aff.stature != null ? "la stature" : "l'âge"}`);
      if (c) l.push(`Mesurée le ${dateDe(aff)}`);
      l.push("Touchez pour voir les mesures de cette taille");
      res = `<h3 style="margin:14px 4px 6px">Résultat</h3><div class="carte" id="piTaille" role="button" tabindex="0" style="cursor:pointer;border:2px solid #16237d"><b>${ample ? "Conseillée (ample) · " : ""}${esc(titreAvecChiffres(aff.genre, aff.categorie, aff.taille, S.systeme))}</b>${l.map((x) => `<br><span class="doux">${esc(x)}</span>`).join("")}</div>
        ${S.explication ? `<p class="doux">${esc(S.explication)}</p>` : ""}
        ${S.tableau ? tableauHtml(aff) : ""}
        ${c ? `<button class="btn" id="piVoirClient">📏 Voir les mesures de ${esc(c.nom)}</button>` : `<button class="btn" id="piEnregistrer">👤 Enregistrer chez un client</button>`}`;
    }
    ecran(`<div class="carte" style="background:#E3F2FD;color:#0D2A6B"><b>🤖 L'intelligence artificielle vous aide à retrouver la taille d'un client à partir de sa photo.</b></div>
      <div class="carte" style="background:#FFE0B2;color:#6B3A00"><b>📏 Taille proposée par l'IA</b><br>L'IA analyse la photo et propose la taille du client, d'après les tailles standard.<br>Une fois trouvée, la taille est gardée dans la fiche du client : elle reste la même à chaque photo, tant que son corps ne change pas.<br><b>Un dernier contrôle au mètre ruban avant de couper.</b></div>
      <p class="doux">${esc(texteCpt)}</p>
      <div class="carte" id="piClient" role="button" tabindex="0" style="cursor:pointer">${c ? `<b>${esc(c.nom)}</b><br><span class="doux">${esc(c.telephone || "")}</span><br><span class="doux">${mem ? `Taille enregistrée : ${esc(mem.taille)}, le ${dateDe(mem)}` : "Pas encore de taille photo IA"}</span><br><span class="doux">Touchez pour changer de client</span>`
        : `<b>Client (facultatif)</b><br><span class="doux">Choisissez-le pour garder toujours la même taille</span>`}</div>
      ${S.forcer && mem ? `<p class="doux">Remesure : une nouvelle analyse remplacera la taille enregistrée (${esc(mem.taille)}).</p>` : ""}
      ${S.choisir ? choixClientHtml() : ""}
      <div class="carte" id="piRegl" role="button" tabindex="0" style="cursor:pointer"><b>Réglages</b><br><span class="doux">${esc(resume())}</span><br><span class="doux">Touchez pour modifier</span></div>
      ${S.reglages ? reglagesHtml() : ""}
      ${photoHtml("face", enfant ? "Photo de face (facultatif)" : "Photo de face", S.face)}
      <p class="doux">Corps entier, vêtement près du corps, bonne lumière.</p>
      ${S.face ? photoHtml("profil", "Photo de profil (conseillée)", S.profil) + (S.profil ? "" : '<p class="doux">Ajoutez la photo de profil : c\'est elle qui montre le ventre et le dos. La taille est plus juste.</p>') : ""}
      ${S.enCours ? `<div class="carte charge">${S.essai <= 1 ? "Recherche de la taille en cours… Cela peut prendre jusqu'à une minute." : `Le service est lent. Nouvel essai (${S.essai} sur 3)… Gardez la page ouverte.`}</div>`
        : '<button class="btn principal" id="piTrouver" data-ab="trouverTaille">🔍 Trouver la taille</button>'}
      ${S.erreur ? `<div class="bandeau erreur" style="white-space:pre-line">${esc(S.erreur)}</div>` : ""}
      ${res}
      ${S.proposee && c ? `<div class="carte" style="border:2px solid #B7791F"><h3>Le corps de ce client semble avoir changé</h3><p>Nouvelle taille trouvée : <b>${esc(S.proposee.taille)}</b></p><p class="doux">Pourquoi : ${esc(S.raisons.join(" ; "))}</p><p>Mettre à jour la taille de ${esc(c.nom)} ?</p>
        <div class="rangee"><button class="btn principal" id="piOui">Oui, mettre à jour</button><button class="btn" id="piNon">${mem ? `Non, garder ${esc(mem.taille)}` : "Non"}</button></div></div>` : ""}`);
    brancher();
  }
  function tableauHtml(a) {
    const t = tableau(a.genre, a.categorie, a.taille, a.stature, a.ventre, a.hanches); if (!t) return "";
    const lignesT = (l) => l.map((x) => `<tr><td>${esc(x.nom)}${x.estime ? ' <span class="doux">(estimé)</span>' : ""}</td><td>${enTexte(x.valeur)} cm</td></tr>`).join("");
    return `<div class="carte"><h3>Mesures de la taille ${esc(a.taille)}</h3><p class="doux">${esc(t.reference)}</p><p class="doux">Mesures du haut</p><table class="petitTableau">${lignesT(t.haut)}</table><p class="doux" style="margin-top:8px">Mesures du bas</p><table class="petitTableau">${lignesT(t.bas)}</table><p class="doux">Valeurs indicatives de la grille, à vérifier au mètre ruban.</p></div>`;
  }
  function choixClientHtml() {
    return `<div class="carte"><h3>${S.pourEnregistrer ? "Enregistrer chez quel client ?" : "Choisir le client"}</h3><input id="piCherche" placeholder="Chercher (nom ou numéro)" aria-label="Chercher un client"><div class="liste" id="piListe" style="max-height:300px;overflow:auto"></div>
      ${!S.pourEnregistrer && S.clientId ? '<button class="btn" id="piSans">Sans client</button>' : ""}<button class="btn" id="piFermerChoix">Fermer</button></div>`;
  }
  function reglagesHtml() {
    const enfant = S.categorie === "ENFANT";
    return `<div class="carte"><h3>Réglages de la mesure</h3>
      <p class="doux">Genre</p>${puces("g", [["HOMME", "Homme"], ["FEMME", "Femme"]], S.genre)}
      <p class="doux">Catégorie</p>${puces("c", [["ADULTE", "Adulte"], ["ENFANT", "Enfant"]], S.categorie)}
      ${enfant ? `<label for="piAge">Âge de l'enfant (ans)</label><input id="piAge" inputmode="numeric" value="${esc(S.age)}"><label for="piStat">Stature (cm)</label><input id="piStat" inputmode="decimal" value="${esc(S.stature)}"><p class="doux">L'âge ou la stature est obligatoire. La stature est plus précise.</p>`
        : `<label for="piStat">Stature (cm), facultatif</label><input id="piStat" inputmode="decimal" value="${esc(S.stature)}"><label for="piPoids">Poids (kg), facultatif</label><input id="piPoids" inputmode="decimal" value="${esc(S.poids)}">`}
      <p class="doux">Ventre (ce que vous voyez)</p>${puces("v", VENTRES, S.ventre)}<p class="doux">Moyen : plus d'aisance à la poitrine et à la ceinture. Fort : une taille au-dessus.</p>
      ${avecBassin() ? `<p class="doux">Bassin (femme)</p>${puces("h", HANCHES, S.hanches)}<p class="doux">Fort : hanches larges, une taille au-dessus et plus de bassin.</p>` : ""}
      <p class="doux">Aisance</p>${puces("a", AISANCES, S.aisance)}<p class="doux">« Près du corps » donne la taille du corps. « Ample » ajoute une taille, pour le client qui aime le large.</p>
      <p class="doux">Système de tailles</p>${puces("s", SYSTEMES, S.systeme)}
      <button class="btn principal" id="piOk">OK</button></div>`;
  }
  function photoHtml(k, titre, p) {
    return `<div class="carte"><h3>${esc(titre)}</h3>${p ? `<img src="${p.apercu}" alt="${esc(titre)}" style="max-width:100%;max-height:260px;border-radius:10px;display:block;margin:0 auto 8px">` : ""}
      <div class="rangee"><button class="btn" data-photo-cam="${k}">📷 ${p ? "Reprendre" : "Prendre la photo"}</button><button class="btn" data-photo-gal="${k}">🖼 Galerie</button>${p ? `<button class="btn" data-photo-sup="${k}">✕ Retirer</button>` : ""}</div>
      <input type="file" accept="image/*" capture="environment" class="cache" id="piCam_${k}"><input type="file" accept="image/*" class="cache" id="piGal_${k}"></div>`;
  }
  function brancher() {
    const on = (sel, fn) => { const el = $(sel); if (el) el.onclick = fn; };
    on("#piClient", () => { if (S.enCours) return; S.choisir = !S.choisir; S.pourEnregistrer = false; dessiner(); });
    on("#piRegl", () => { if (S.enCours) return; S.reglages = !S.reglages; dessiner(); });
    on("#piTrouver", () => trouver());
    on("#piTaille", () => { S.tableau = !S.tableau; dessiner(); });
    on("#piVoirClient", () => { const c = client(); if (c) aller(page(() => ecranFiche(c), c.nom), c.nom); });
    on("#piEnregistrer", () => { S.choisir = true; S.pourEnregistrer = true; dessiner(); });
    on("#piOui", async () => { const c = client(), anc = memoire(), n = S.proposee; S.proposee = null; await enregistrer(c.id, n); S.explication = `Taille mise à jour : ${anc ? anc.taille : "—"} → ${n.taille}.`; dessiner(); });
    on("#piNon", async () => { const c = client(), anc = memoire(), n = S.proposee; S.proposee = null; if (anc) { await garder(c.id, anc, n.empreintes); S.explication = `Taille gardée : ${anc.taille}.`; } dessiner(); });
    on("#piFermerChoix", () => { S.choisir = false; dessiner(); });
    on("#piSans", () => { S.clientId = ""; S.choisir = false; effacerResultat(); dessiner(); });
    on("#piOk", () => { lireChamps(); S.reglages = false; dessiner(); });
    const lireChamps = () => { ["Age", "Stat", "Poids"].forEach((k) => { const el = $("#pi" + k); if (el) S[{ Age: "age", Stat: "stature", Poids: "poids" }[k]] = el.value.trim(); }); };
    ["g", "c", "v", "h", "a", "s"].forEach((n) => document.querySelectorAll(`[data-${n}]`).forEach((b) => b.onclick = () => {
      lireChamps(); const k = { g: "genre", c: "categorie", v: "ventre", h: "hanches", a: "aisance", s: "systeme" }[n]; S[k] = b.dataset[n]; if (n !== "s") effacerResultat(); dessiner(); }));
    document.querySelectorAll("#piAge,#piStat,#piPoids").forEach((i) => i.onchange = () => { lireChamps(); effacerResultat(); });
    ["face", "profil"].forEach((k) => {
      const choisir = async (input) => { const f = input.files && input.files[0]; if (!f) return; try { S[k] = await lirePhoto(f); effacerResultat(); } catch (e) { S.erreur = "La photo n'a pas pu être lue. Reprenez-la."; } dessiner(); };
      const cam = $("#piCam_" + k), gal = $("#piGal_" + k);
      if (cam) cam.onchange = () => choisir(cam); if (gal) gal.onchange = () => choisir(gal);
      on(`[data-photo-cam="${k}"]`, () => cam && cam.click()); on(`[data-photo-gal="${k}"]`, () => gal && gal.click());
      on(`[data-photo-sup="${k}"]`, () => { S[k] = null; if (k === "face") S.profil = null; effacerResultat(); dessiner(); });
    });
    const liste = $("#piListe");
    if (liste) {
      const remplir = () => {
        const q = ($("#piCherche").value || "").trim().toLowerCase();
        const l = E.clients.filter((c) => !q || c.nom.toLowerCase().includes(q) || String(c.telephone || "").includes(q) || String(c.numero || "").includes(q)).slice(0, 60);
        liste.innerHTML = l.length ? l.map((c) => `<div class="client" data-pc="${esc(c.id)}" role="button" tabindex="0"><span>${esc(c.nom)}</span><span class="doux">${esc(c.telephone || "")}</span></div>`).join("")
          : '<p class="doux">Aucun client. Ajoutez d\'abord le client dans « Clients et mesures ».</p>';
        liste.querySelectorAll("[data-pc]").forEach((el) => el.onclick = async () => {
          const id = el.dataset.pc; S.choisir = false;
          if (S.pourEnregistrer && S.sansClient) { const m = S.sansClient, d = S.demandeSansClient; S.pourEnregistrer = false; S.clientId = id; await traiter(id, m, d); }
          else { S.clientId = id; preremplir(id); effacerResultat(); }
          dessiner();
        });
      };
      $("#piCherche").oninput = remplir; remplir();
    }
  }
  dessiner();
}

// ---------------- TAILLE STANDARD dans la fiche du client (DialogueTailleStandard.kt, DialogueTableauTaille.kt) ----------------
function tailleSelonCorps(genre, categorie, corps, ventre, hanches, aisance) {
  const p = taillesPossibles(genre, categorie), d = p.indexOf(corps); if (d < 0) return [corps, corps];
  let i = d;
  if (categorie === "ADULTE") { if (ventre === "FORT") i = d + 1; if (genre === "FEMME" && hanches === "FORT") i = d + 1; }
  i = Math.min(Math.max(i, 0), p.length - 1); const c = p[i];
  if (aisance === "AMPLE") i = Math.min(i + 1, p.length - 1);
  return [c, p[i]];
}
async function enregistrerTailleStandard(id, genre, categorie, taille, stature, lignesT, ventre, hanches, aisance, tailleCorps) {
  const anc = E.fiches[id], valeurs = { ...((anc && anc.valeurs) || {}) }, ch = champsComplets();
  lignesT.forEach((l) => { const c = ch.find((x) => (l.cle && cleDe(x) === l.cle) || (l.champ && x.id === l.champ)); if (c && !(c.id in valeurs)) valeurs[c.id] = l.valeur; });
  const f = { ...(anc || {}), id, genre, categorie, taille, valeurs, modifieLe: Date.now(), valeursIA: (anc && anc.valeursIA) || [], ventre, hanches, aisance, tailleCorps: tailleCorps || "" };
  if (anc && anc.photoIA) f.photoIA = anc.photoIA; else delete f.photoIA;
  const st = stature != null ? stature : anc && anc.stature; if (st != null) f.stature = st; else delete f.stature;
  await API.ecrire("fiches", id, f); E.fiches[id] = f;
}
function ecranTailleStandard(client) {
  const fiche = E.fiches[client.id] || {};
  const S = { genre: fiche.genre || "FEMME", categorie: fiche.categorie || "ADULTE", stature: fiche.stature != null ? enTexte(fiche.stature) : "", ventre: fiche.ventre || "NORMAL", hanches: fiche.hanches || "NORMAL",
    aisance: fiche.aisance || "PRES_DU_CORPS", choisie: null, systeme: (E.atelier && E.atelier.systemeTailles) || "EUROPEEN", message: "" };
  const lireStat = () => { const i = $("#tsStat"); if (i) S.stature = i.value.trim(); };
  const statureNb = () => { const n = parseFloat(String(S.stature).replace(",", ".")); return isFinite(n) && n > 0 ? n : null; };
  function dessiner() {
    const adulte = S.categorie === "ADULTE", ventre = adulte ? S.ventre : "NORMAL", hanches = adulte && S.genre === "FEMME" ? S.hanches : "NORMAL";
    if (S.choisie) {
      const [, finale] = tailleSelonCorps(S.genre, S.categorie, S.choisie, ventre, hanches, S.aisance), t = tableau(S.genre, S.categorie, finale, statureNb(), ventre, hanches);
      const lignesT = (l) => l.map((x) => `<tr><td>${esc(x.nom)}${x.estime ? ' <span class="doux">(estimé)</span>' : ""}</td><td>${enTexte(x.valeur)}</td></tr>`).join("");
      const chiffres = enChiffres(S.genre, S.categorie, finale, S.systeme);
      ecran(`<div class="carte"><h3>${esc(S.categorie === "ENFANT" ? `Taille enfant ${finale} cm` : `Taille ${finale}`)}${S.choisie !== finale ? ` <span class="doux">(corps ${esc(S.choisie)})</span>` : ""}</h3>
        ${puces("sy", SYSTEMES, S.systeme)}
        ${chiffres ? `<div class="carte"><p class="doux" style="margin:0">En chiffres, système ${esc(lib(SYSTEMES, S.systeme).toLowerCase())}</p><b style="font-size:22px">${esc(chiffres)}</b></div>` : ""}
        ${t ? `<p class="doux">${esc(t.reference)}</p><p class="doux">Mesures du haut (cm)</p><table class="petitTableau">${lignesT(t.haut)}</table><p class="doux" style="margin-top:8px">Mesures du bas (cm)</p><table class="petitTableau">${lignesT(t.bas)}</table>
        ${[...t.haut, ...t.bas].some((x) => x.estime) ? '<p class="doux">« estimé » : calculé avec les proportions moyennes du corps. À vérifier au mètre ruban.</p>' : ""}` : "<p>Taille standard inconnue.</p>"}
        <div class="rangee"><button class="btn" id="tsRetour">← Autre taille</button><button class="btn principal" id="tsEnreg">Enregistrer cette taille</button></div></div>`);
      document.querySelectorAll("[data-sy]").forEach((b) => b.onclick = () => { S.systeme = b.dataset.sy; dessiner(); });
      $("#tsRetour").onclick = () => { S.choisie = null; dessiner(); };
      $("#tsEnreg").onclick = async () => {
        $("#tsEnreg").disabled = true; $("#tsEnreg").textContent = "Enregistrement…";
        try { await enregistrerTailleStandard(client.id, S.genre, S.categorie, finale, statureNb(), [...t.haut, ...t.bas], ventre, hanches, S.aisance, S.choisie !== finale ? S.choisie : ""); retour(); setTimeout(() => { const m = $("#err"); if (m) { m.textContent = "Taille enregistrée dans la fiche du client."; m.classList.remove("cache"); m.classList.remove("erreur"); } }, 50); }
        catch (e) { $("#tsEnreg").disabled = false; $("#tsEnreg").textContent = "Enregistrer cette taille"; alert("Impossible. Vérifiez Internet."); }
      };
      return;
    }
    const tailles = S.categorie === "ENFANT" ? ENFANTS.map((l) => [String(l.stature), `${l.stature} cm · ${enChiffres(S.genre, "ENFANT", String(l.stature), S.systeme === "EUROPEEN" ? "FRANCAIS" : S.systeme)}`])
      : lignes(S.genre).map((l) => [l.lettre, `${l.lettre}  ·  ${enChiffres(S.genre, "ADULTE", l.lettre, S.systeme)}`]);
    ecran(`<div class="carte"><h3>Taille standard — ${esc(client.nom)}</h3>
      ${puces("tg", [["HOMME", "Homme"], ["FEMME", "Femme"]], S.genre)}${puces("tc", [["ADULTE", "Adulte"], ["ENFANT", "Enfant"]], S.categorie)}
      <label for="tsStat">Stature (cm), facultatif</label><input id="tsStat" inputmode="decimal" value="${esc(S.stature)}">
      ${adulte ? `<p style="margin:10px 0 2px"><b>Volume du corps</b></p><p class="doux">Ventre (ce que vous voyez)</p>${puces("tv", VENTRES, S.ventre)}<p class="doux">Moyen : plus d'aisance à la poitrine et à la ceinture. Fort : une taille au-dessus.</p>
        ${S.genre === "FEMME" ? `<p class="doux">Bassin (femme)</p>${puces("th", HANCHES, S.hanches)}<p class="doux">Fort : hanches larges, une taille au-dessus et plus de bassin.</p>` : ""}` : ""}
      <p style="margin:10px 0 2px"><b>Aisance</b></p>${puces("ta", AISANCES, S.aisance)}<p class="doux">« Près du corps » donne la taille du corps. « Ample » ajoute une taille, pour le client qui aime le large.</p>
      <p><b>Touchez la taille du client :</b></p>
      ${tailles.map(([k, n]) => `<button class="btn" style="background:#BDBDBD;color:#212121;font-weight:700" data-tt="${esc(k)}">${esc(n)}</button>`).join("")}</div>`);
    const regl = { tg: "genre", tc: "categorie", tv: "ventre", th: "hanches", ta: "aisance" };
    Object.keys(regl).forEach((n) => document.querySelectorAll(`[data-${n}]`).forEach((b) => b.onclick = () => { lireStat(); S[regl[n]] = b.dataset[n]; dessiner(); }));
    document.querySelectorAll("[data-tt]").forEach((b) => b.onclick = () => { lireStat(); S.choisie = b.dataset.tt; dessiner(); });
  }
  dessiner();
}

window.PHOTO_IA = { ecranTailleStandard, tailleSelonCorps, ecran: ecranPhotoIA, mesures, tableau, taillesPossibles, ajuster, lireReponse, consigne, empreinte, memePhoto, comparer, enregistrer };
})();
