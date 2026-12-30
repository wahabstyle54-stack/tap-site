// 30 déc. 2026 : LE PAYS ET SON INDICATIF devant le numéro de téléphone, comme TAP (Pays.kt, ChampTelephonePays.kt).
// Mali par défaut, les pays voisins d'abord. Le numéro se tape comme d'habitude (avec ou sans le 0) :
// le site ajoute l'indicatif du pays choisi. « 06 12 34 56 99 » en France = +33 6 12 34 56 99 = 33612345699.
// Les anciens comptes créés sans indicatif restent accessibles : on essaie aussi le numéro tel qu'il est tapé.
(function () {
  "use strict";
  const L = [["ML","Mali","223"],["GN","Guinée","224"],["SN","Sénégal","221"],["CI","Côte d'Ivoire","225"],["BF","Burkina Faso","226"],["NE","Niger","227"],["MR","Mauritanie","222"],["DZ","Algérie","213"],["GH","Ghana","233"],["TG","Togo","228"],["BJ","Bénin","229"],["NG","Nigeria","234"],["GM","Gambie","220"],["GW","Guinée-Bissau","245"],["LR","Liberia","231"],["SL","Sierra Leone","232"],["CM","Cameroun","237"],["TD","Tchad","235"],["GA","Gabon","241"],["CG","Congo","242"],["CD","RD Congo","243"],["MA","Maroc","212"],["TN","Tunisie","216"],["FR","France","33"],["BE","Belgique","32"],["CH","Suisse","41"],["CA","Canada","1"],["US","États-Unis","1"],["AF","Afghanistan","93"],["ZA","Afrique du Sud","27"],["AL","Albanie","355"],["DE","Allemagne","49"],["AD","Andorre","376"],["AO","Angola","244"],["SA","Arabie saoudite","966"],["AR","Argentine","54"],["AM","Arménie","374"],["AU","Australie","61"],["AT","Autriche","43"],["AZ","Azerbaïdjan","994"],["BH","Bahreïn","973"],["BD","Bangladesh","880"],["BY","Biélorussie","375"],["BO","Bolivie","591"],["BA","Bosnie-Herzégovine","387"],["BW","Botswana","267"],["BR","Brésil","55"],["BG","Bulgarie","359"],["BI","Burundi","257"],["KH","Cambodge","855"],["CV","Cap-Vert","238"],["CF","Centrafrique","236"],["CL","Chili","56"],["CN","Chine","86"],["CY","Chypre","357"],["CO","Colombie","57"],["KM","Comores","269"],["KR","Corée du Sud","82"],["CR","Costa Rica","506"],["HR","Croatie","385"],["CU","Cuba","53"],["DK","Danemark","45"],["DJ","Djibouti","253"],["EG","Égypte","20"],["AE","Émirats arabes unis","971"],["EC","Équateur","593"],["ER","Érythrée","291"],["ES","Espagne","34"],["EE","Estonie","372"],["SZ","Eswatini","268"],["ET","Éthiopie","251"],["FI","Finlande","358"],["GE","Géorgie","995"],["GR","Grèce","30"],["GT","Guatemala","502"],["GQ","Guinée équatoriale","240"],["HT","Haïti","509"],["HN","Honduras","504"],["HK","Hong Kong","852"],["HU","Hongrie","36"],["IN","Inde","91"],["ID","Indonésie","62"],["IQ","Irak","964"],["IR","Iran","98"],["IE","Irlande","353"],["IS","Islande","354"],["IL","Israël","972"],["IT","Italie","39"],["JM","Jamaïque","1"],["JP","Japon","81"],["JO","Jordanie","962"],["KZ","Kazakhstan","7"],["KE","Kenya","254"],["KW","Koweït","965"],["LS","Lesotho","266"],["LV","Lettonie","371"],["LB","Liban","961"],["LY","Libye","218"],["LT","Lituanie","370"],["LU","Luxembourg","352"],["MG","Madagascar","261"],["MY","Malaisie","60"],["MW","Malawi","265"],["MV","Maldives","960"],["MT","Malte","356"],["MU","Maurice","230"],["MX","Mexique","52"],["MD","Moldavie","373"],["MC","Monaco","377"],["MN","Mongolie","976"],["ME","Monténégro","382"],["MZ","Mozambique","258"],["NA","Namibie","264"],["NP","Népal","977"],["NI","Nicaragua","505"],["NO","Norvège","47"],["NZ","Nouvelle-Zélande","64"],["OM","Oman","968"],["UG","Ouganda","256"],["UZ","Ouzbékistan","998"],["PK","Pakistan","92"],["PS","Palestine","970"],["PA","Panama","507"],["PY","Paraguay","595"],["NL","Pays-Bas","31"],["PE","Pérou","51"],["PH","Philippines","63"],["PL","Pologne","48"],["PT","Portugal","351"],["QA","Qatar","974"],["DO","République dominicaine","1"],["CZ","République tchèque","420"],["RO","Roumanie","40"],["GB","Royaume-Uni","44"],["RU","Russie","7"],["RW","Rwanda","250"],["SV","Salvador","503"],["ST","Sao Tomé-et-Principe","239"],["RS","Serbie","381"],["SC","Seychelles","248"],["SG","Singapour","65"],["SK","Slovaquie","421"],["SI","Slovénie","386"],["SO","Somalie","252"],["SD","Soudan","249"],["SS","Soudan du Sud","211"],["LK","Sri Lanka","94"],["SE","Suède","46"],["SY","Syrie","963"],["TW","Taïwan","886"],["TZ","Tanzanie","255"],["TH","Thaïlande","66"],["TR","Turquie","90"],["UA","Ukraine","380"],["UY","Uruguay","598"],["VE","Venezuela","58"],["VN","Viêt Nam","84"],["YE","Yémen","967"],["ZM","Zambie","260"],["ZW","Zimbabwe","263"]];
  const drapeau = (c) => String.fromCodePoint(...c.split("").map((x) => 0x1F1E6 + x.charCodeAt(0) - 65));
  const tous = L.map(([code, nom, indicatif]) => ({ code, nom, indicatif, drapeau: drapeau(code) }));
  const MALI = tous[0];
  const deCode = (c) => tous.find((p) => p.code === c) || MALI;
  const chiffres = (s) => String(s || "").replace(/\D/g, "");
  // comme CompteTap.telephone : chiffres seulement, 00 retiré, 8 chiffres = Mali
  const telephone = (s) => { let c = chiffres(s); if (c.startsWith("00")) c = c.slice(2); if (c.length === 8) c = "223" + c; return c; };
  // comme ListePays.numeroComplet
  function numeroComplet(pays, saisie) {
    const t = String(saisie || "").trim();
    if (t.includes("@") || t.startsWith("+")) return t;
    const c = chiffres(t);
    if (c.startsWith("00")) return "+" + c.slice(2);
    const sansZero = c.replace(/^0+/, "");
    if (!sansZero) return t;
    if (sansZero.startsWith(pays.indicatif) && sansZero.length >= pays.indicatif.length + 7) return "+" + sansZero;
    return "+" + pays.indicatif + sansZero;
  }
  let dernier = MALI;
  try { dernier = deCode(localStorage.getItem("tapPays")); } catch (e) {}
  const paysDe = (inp) => deCode(inp && inp.dataset.pays);
  // Les numéros à essayer : d'abord avec l'indicatif, puis tel qu'il est tapé (anciens comptes)
  function formes(inp) {
    const s = String(inp.value || "").trim();
    if (!s || s.includes("@")) return [];
    const a = telephone(numeroComplet(paysDe(inp), s)), b = telephone(s);
    return a === b ? [a] : [a, b];
  }
  const numero = (inp) => formes(inp)[0] || "";

  if (!document.getElementById("stylePays")) {
    const st = document.createElement("style"); st.id = "stylePays";
    st.textContent = ".telPays{display:flex;gap:8px;align-items:stretch}.telPays>input{flex:1;min-width:0}"
      + ".btnPays{flex:none;width:auto;margin:0;padding:0 10px;border:1px solid #b8c0d4;border-radius:12px;background:#fff;color:#0d1b4a;font-weight:700;font-size:15px;cursor:pointer;min-height:44px}"
      + "#fondPays{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px}"
      + "#boitePays{background:#fff;color:#111;border-radius:16px;width:100%;max-width:420px;max-height:86vh;display:flex;flex-direction:column;padding:16px;box-shadow:0 8px 30px rgba(0,0,0,.3)}"
      + "#boitePays h3{margin:0 0 10px}#listePays{overflow:auto;margin:10px 0;border-top:1px solid #e3e6ee}"
      + "#listePays button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #e3e6ee;padding:12px 4px;font-size:16px;color:#111;cursor:pointer;margin:0;border-radius:0}"
      + "#listePays button:hover,#listePays button:focus{background:#eef2fb}";
    document.head.appendChild(st);
  }

  function ouvrirListe(onChoisir) {
    const f = document.createElement("div"); f.id = "fondPays";
    f.innerHTML = '<div id="boitePays" role="dialog" aria-modal="true" aria-labelledby="titrePays"><h3 id="titrePays">Choisir le pays</h3>'
      + '<label for="cherPays">Chercher (nom ou indicatif)</label><input id="cherPays" autocomplete="off">'
      + '<div id="listePays"></div><button class="btn" id="fermerPays" type="button">Fermer</button></div>';
    document.body.appendChild(f);
    const liste = f.querySelector("#listePays"), cher = f.querySelector("#cherPays");
    const fermer = () => f.remove();
    const remplir = () => {
      const q = cher.value.trim().toLowerCase().replace(/^\+/, "");
      const v = !q ? tous : tous.filter((p) => p.nom.toLowerCase().includes(q) || p.indicatif.startsWith(q));
      liste.innerHTML = v.map((p) => '<button type="button" data-c="' + p.code + '">' + p.drapeau + " " + p.nom + " (+" + p.indicatif + ")</button>").join("");
    };
    remplir();
    cher.oninput = remplir;
    liste.onclick = (ev) => { const b = ev.target.closest("[data-c]"); if (b) { onChoisir(deCode(b.dataset.c)); fermer(); } };
    f.querySelector("#fermerPays").onclick = fermer;
    f.onclick = (ev) => { if (ev.target === f) fermer(); };
    f.onkeydown = (ev) => { if (ev.key === "Escape") fermer(); };
    setTimeout(() => cher.focus(), 30);
  }

  // Ajoute le bouton du pays devant le champ du numéro (une seule fois)
  function equiper(inp) {
    if (typeof inp === "string") inp = document.getElementById(inp);
    if (!inp || inp.dataset.pays) return inp;
    const rangee = document.createElement("div"); rangee.className = "telPays";
    inp.parentNode.insertBefore(rangee, inp);
    const b = document.createElement("button"); b.type = "button"; b.className = "btnPays";
    rangee.appendChild(b); rangee.appendChild(inp);
    const montrer = (p) => { inp.dataset.pays = p.code; b.textContent = p.drapeau + " +" + p.indicatif + " ▾"; b.setAttribute("aria-label", "Pays : " + p.nom + ", indicatif +" + p.indicatif + ". Toucher pour changer"); };
    montrer(dernier);
    b.onclick = () => ouvrirListe((p) => { dernier = p; try { localStorage.setItem("tapPays", p.code); } catch (e) {} montrer(p); inp.focus(); });
    return inp;
  }

  window.PAYS = { tous, MALI, deCode, numeroComplet, telephone, equiper, formes, numero, paysDe };
})();
