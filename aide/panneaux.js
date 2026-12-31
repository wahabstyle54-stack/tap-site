// =====================================================================
// PANNEAUX D'AIDE (29 déc. 2026) — TAP et Carnet IA, site web
// Un panneau s'ouvre tout seul en entrant dans chaque page, et avant certains
// boutons (paiement, téléchargement, partage…). Il dit :
//   ✅ ce qu'on peut faire, 👉 ce qu'on doit faire, ⭐ ce qui est obligatoire.
// Case « Ne plus afficher » ; le bouton ❓ le rouvre ; Réglages : marche / arrêt.
// Le même fichier sert à l'appli web (app/) et aux pages simples du site.
//
// Écriture des textes : une ligne = une lettre, puis le français | l'anglais.
//   T titre · P vous pouvez · C ce qui se passe (boutons) · D vous devez
//   O obligatoire · A bon à savoir
// =====================================================================
(function () {
  "use strict";
  if (window.AIDE) return;

  const CLE_NEPLUS = "aidePanneauxNePlus", CLE_OFF = "aidePanneauxOff";
  const lire = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const en = () => lire("langue", "fr") === "en";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const P = {};
  function def(cle, texte) {
    const r = { fr: { P: [], C: [], D: [], O: [], A: [] }, en: { P: [], C: [], D: [], O: [], A: [] } };
    texte.split("\n").forEach((l) => {
      const m = l.match(/^\s*([TPCDOA])\s+(.*)$/); if (!m) return;
      const [fr, an] = m[2].split(" | ");
      if (m[1] === "T") { r.fr.T = fr.trim(); r.en.T = (an || fr).trim(); }
      else { r.fr[m[1]].push(fr.trim()); r.en[m[1]].push((an || fr).trim()); }
    });
    P[cle] = r;
  }

  // ------------------------------------------------------------------
  // COMPTE
  // ------------------------------------------------------------------
  def("connexion", `
T 🔑 Se connecter | 🔑 Sign in
P Entrer avec votre numéro de téléphone (ou votre e-mail) et votre mot de passe. | Sign in with your phone number (or e-mail) and your password.
P Entrer avec votre compte Google. | Sign in with your Google account.
P Toucher « Mot de passe oublié ? » pour recevoir un lien et créer un nouveau mot de passe. | Tap « Forgot password? » to get a link and make a new password.
P Télécharger les applications TAP et Carnet IA. | Download the TAP and Carnet IA apps.
D Utiliser le même compte que dans l'application Carnet IA ou TAP : vous retrouvez les mêmes clients et les mêmes abonnements. | Use the same account as in the Carnet IA or TAP app: you find the same clients and the same subscriptions.
D Pas encore de compte ? Touchez « ➕ Créer un compte » : c'est gratuit, sur tous les téléphones. Vous pouvez aussi le créer dans l'application Carnet IA. | No account yet? Tap « ➕ Create an account »: it is free, on every phone. You can also create it in the Carnet IA app.
O Le numéro de téléphone (ou l'e-mail) et le mot de passe, ou bien le compte Google. | The phone number (or e-mail) and the password, or a Google account.
A Après plusieurs erreurs de mot de passe, attendez quelques minutes avant de réessayer. | After several wrong passwords, wait a few minutes before trying again.
`);
  def("creerCompte", `
T ➕ Créer un compte | ➕ Create an account
P Créer votre compte directement dans le site, sans installer d'application (sur tous les téléphones, iPhone compris). | Create your account right in the website, without installing an app (on every phone, iPhone included).
P Ajouter un e-mail de secours, pour retrouver votre compte si vous oubliez le mot de passe. | Add a backup e-mail, to get your account back if you forget the password.
D Écrire le nom de votre atelier, votre numéro de téléphone et un mot de passe. | Write the name of your workshop, your phone number and a password.
D Toucher « Créer mon compte ». | Tap « Create my account ».
D Garder votre mot de passe : c'est le même pour le site, TAP et Carnet IA. | Keep your password: it is the same for the website, TAP and Carnet IA.
O Le nom de l'atelier. | The name of the workshop.
O Le numéro de téléphone (9 à 15 chiffres). | The phone number (9 to 15 digits).
O Le mot de passe : 6 caractères au moins. | The password: at least 6 characters.
A L'e-mail de secours est facultatif, mais sans lui, un mot de passe oublié ne peut pas être changé tout seul. | The backup e-mail is optional, but without it a forgotten password cannot be changed by yourself.
`);
  def("oubli", `
T 🔐 Mot de passe oublié | 🔐 Forgot password
P Recevoir par e-mail un lien pour créer un nouveau mot de passe. | Get a link by e-mail to make a new password.
D Écrire le numéro de téléphone (ou l'e-mail) de votre compte. | Write the phone number (or e-mail) of your account.
D Toucher « Recevoir le lien », puis ouvrir l'e-mail reçu et suivre le lien. | Tap « Get the link », then open the e-mail and follow the link.
O Le numéro de téléphone ou l'e-mail du compte. | The phone number or e-mail of the account.
A Le lien part vers l'e-mail de secours du compte. Sans e-mail de secours, connectez-vous avec Google ou écrivez à Wahab Couture sur WhatsApp. | The link goes to the backup e-mail of the account. Without a backup e-mail, sign in with Google or write to Wahab Couture on WhatsApp.
`);
  def("rejoindre", `
T 🔑 Rejoindre un atelier | 🔑 Join a workshop
P Travailler dans l'atelier d'un autre couturier, comme employé ou comme assistant. | Work in another tailor's workshop, as a worker or as an assistant.
P Garder votre propre carnet : il n'est pas touché. | Keep your own book: it is not changed.
D Écrire le code d'atelier reçu (8 lettres et chiffres), puis toucher « Vérifier le code ». | Write the workshop code you received (8 letters and numbers), then tap « Check the code ».
O Le code d'atelier envoyé par le patron. | The workshop code sent by the owner.
A Un code sert une seule fois, pendant 7 jours. S'il ne marche plus, demandez-en un nouveau au patron. | A code works only once, for 7 days. If it does not work, ask the owner for a new one.
`);
  def("numMdp", `
T 📱 Mon numéro et mot de passe | 📱 My number and password
P Ajouter votre numéro et un mot de passe à un compte ouvert avec Google. | Add your number and a password to an account opened with Google.
P Ensuite, vous connecter avec le numéro et le mot de passe, sur iPhone ou sur un autre téléphone. | Then sign in with the number and the password, on iPhone or on another phone.
D Écrire votre numéro, le mot de passe deux fois, puis toucher « Ajouter ». | Write your number, the password twice, then tap « Add ».
O Le numéro de téléphone (9 à 15 chiffres). | The phone number (9 to 15 digits).
O Le mot de passe : 6 caractères au moins, écrit deux fois pareil. | The password: at least 6 characters, written the same twice.
A C'est le même compte : vous retrouvez les mêmes clients, mesures et patrons, dans le site et dans les applications. | It is the same account: you find the same clients, measurements and patterns, in the website and in the apps.
A Si votre compte a déjà un mot de passe, la page le dit : connectez-vous simplement avec votre numéro. | If your account already has a password, the page says so: just sign in with your number.
`);
  def("changerAtelier", `
T 🔄 Changer d'atelier | 🔄 Change workshop
P Passer de votre atelier à l'atelier où vous êtes employé ou assistant, et revenir. | Go from your workshop to the workshop where you are a worker or an assistant, and back.
P Ouvrir votre propre atelier. | Open your own workshop.
D Toucher l'atelier à ouvrir. | Tap the workshop to open.
O Rien. | Nothing.
A Les données des ateliers restent séparées : rien ne passe de l'un à l'autre. | The data of each workshop stay separate: nothing goes from one to the other.
`);
  def("supprimerCompte", `
T 🗑 Supprimer mon compte | 🗑 Delete my account
P Effacer pour toujours votre compte et toutes ses données : clients, mesures, commandes, photos. | Delete forever your account and all its data: clients, measurements, orders, photos.
D Écrire le mot SUPPRIMER dans la case, puis toucher « Supprimer définitivement ». | Write the word SUPPRIMER in the box, then tap « Delete for good ».
O Le mot SUPPRIMER, en lettres majuscules. | The word SUPPRIMER, in capital letters.
A C'est définitif : rien ne pourra être récupéré. | This is final: nothing can be recovered.
A Un abonnement payé par carte dans Google Play s'arrête dans Google Play, pas ici. | A subscription paid by card in Google Play is stopped in Google Play, not here.
`);

  // ------------------------------------------------------------------
  // ACCUEIL, MENU, ABONNEMENTS
  // ------------------------------------------------------------------
  def("accueil", `
T 🏠 L'accueil | 🏠 Home
P Payer vos abonnements (gros bouton vert) : Orange Money, Moov Money ou Wave. | Pay your subscriptions (big green button): Orange Money, Moov Money or Wave.
P Ouvrir TAP pour tracer vos patrons. | Open TAP to draw your patterns.
P Ouvrir Carnet IA pour gérer l'atelier : clients, mesures, commandes, agenda, personnel, boutique et argent. | Open Carnet IA to run the workshop: clients, measurements, orders, calendar, staff, shop and money.
P Télécharger (gros bouton bleu) : TAP et Carnet IA, par le Play Store ou par APK. | Download (big blue button): TAP and Carnet IA, from the Play Store or as an APK.
P Regarder le guide vidéo de TAP ou de Carnet IA : une voix explique tout. | Watch the video guide of TAP or Carnet IA: a voice explains everything.
P Ouvrir le menu ☰ : abonnements, réglages, langue, téléchargement des applications. | Open the ☰ menu: subscriptions, settings, language, app download.
P Parler à l'assistant vocal (bouton rond en bas à droite). | Talk to the voice assistant (round button at the bottom right).
D Choisir TAP ou Carnet IA pour commencer. | Choose TAP or Carnet IA to start.
O Rien. | Nothing.
A Le bouton ❓ en haut rouvre ce panneau sur chaque page. | The ❓ button at the top opens this panel again on every page.
`);
  def("menu", `
T ☰ Le menu | ☰ The menu
P Aller directement à chaque partie : TAP, clients, commandes, agenda, personnel, boutique, statistiques… | Go straight to each part: TAP, clients, orders, calendar, staff, shop, statistics…
P Voir vos abonnements, les réglages, la langue (français ou anglais) et l'unité (cm ou pouces). | See your subscriptions, the settings, the language (French or English) and the unit (cm or inches).
P Ajouter votre numéro et un mot de passe, télécharger les applications, changer d'atelier, vous déconnecter ou supprimer votre compte. | Add your number and a password, download the apps, change workshop, sign out or delete your account.
D Toucher la ligne voulue. Touchez à côté du menu pour le fermer. | Tap the line you want. Tap outside the menu to close it.
O Rien. | Nothing.
`);
  def("abonnements", `
T ⭐ Mes abonnements | ⭐ My subscriptions
P Voir la date de fin de vos abonnements TAP et Carnet IA, et les jours d'essai qui restent. | See the end date of your TAP and Carnet IA subscriptions, and the trial days left.
P Payer ou renouveler par Orange Money, Moov ou Wave. | Pay or renew with Orange Money, Moov or Wave.
P Prendre le pack TAP + Carnet IA, 10 % moins cher. | Take the TAP + Carnet IA pack, 10 % cheaper.
P Payer par carte bancaire, dans l'application installée depuis le Play Store (Android). | Pay by bank card, in the app installed from the Play Store (Android).
P Regarder la vidéo « comment payer ». | Watch the « how to pay » video.
D Après un paiement, toucher « Actualiser après un paiement ». | After a payment, tap « Refresh after a payment ».
O Rien. | Nothing.
A Prix : TAP 3 000 F (Premium 8 000 F) par mois ; Carnet IA 2 000 F par mois, 10 000 F pour 6 mois, 18 000 F par an. | Prices: TAP 3,000 F (Premium 8,000 F) a month; Carnet IA 2,000 F a month, 10,000 F for 6 months, 18,000 F a year.
A Les clients et leurs mesures restent toujours gratuits dans Carnet IA. | Clients and their measurements are always free in Carnet IA.
`);
  def("pack", `
T 🎁 TAP + Carnet IA | 🎁 TAP + Carnet IA
P Prendre les deux abonnements pour 1 mois, 10 % moins cher : 4 500 F (au lieu de 5 000 F), ou TAP Premium + Carnet IA 9 000 F (au lieu de 10 000 F). | Take both subscriptions for 1 month, 10 % cheaper: 4,500 F (instead of 5,000 F), or TAP Premium + Carnet IA 9,000 F (instead of 10,000 F).
D Choisir une formule, puis toucher « Choisir et payer ». | Choose a plan, then tap « Choose and pay ».
D Après le paiement, toucher « J'ai payé : actualiser ». | After paying, tap « I have paid: refresh ».
O Choisir une formule. | Choose a plan.
A TAP et Carnet IA s'ouvrent ensemble, quelques minutes après le paiement. | TAP and Carnet IA open together, a few minutes after the payment.
`);
  def("telech", `
T ⬇ Télécharger les applications | ⬇ Download the apps
P Installer TAP et Carnet IA depuis le Play Store. | Install TAP and Carnet IA from the Play Store.
P Télécharger le fichier APK si votre téléphone n'a pas le Play Store. | Download the APK file if your phone has no Play Store.
P Regarder la vidéo « comment télécharger et payer ». | Watch the « how to download and pay » video.
D Choisir l'application, puis le Play Store ou l'APK. | Choose the app, then the Play Store or the APK.
O Un téléphone Android. Sur iPhone, utilisez ce site : il fait la même chose. | An Android phone. On iPhone, use this website: it does the same.
`);
  def("annonces", `
T 📣 Annonces | 📣 News
P Lire les nouveautés de TAP et de Carnet IA, les nouvelles versions et les offres. | Read what is new in TAP and Carnet IA, new versions and offers.
P Prendre le pack TAP + Carnet IA, ouvrir la chaîne YouTube Wahab Couture. | Take the TAP + Carnet IA pack, open the Wahab Couture YouTube channel.
D Rien : lisez, puis revenez avec « ← Retour ». | Nothing: read, then come back with « ← Back ».
O Rien. | Nothing.
`);
  def("reglages", `
T ⚙ Réglages | ⚙ Settings
P Profil de l'atelier : nom, téléphone et adresse, qui s'affichent sur les reçus. | Workshop profile: name, phone and address, shown on the receipts.
P Logo de l'atelier : le choisir, le changer ou le retirer. | Workshop logo: choose it, change it or remove it.
P Champs de mesure : ajouter, renommer, passer en haut ou en bas, supprimer. | Measurement fields: add, rename, move to top or bottom, delete.
P Prix de confection payé à chaque ouvrier, modèle par modèle. | Sewing price paid to each worker, model by model.
P Langue, unité (cm ou pouces), voix des vidéos, taille du texte, panneaux d'aide. | Language, unit (cm or inches), voice of the videos, text size, help panels.
D Après un changement du profil, toucher « Enregistrer le profil ». | After changing the profile, tap « Save the profile ».
O Profil : le nom de l'atelier. | Profile: the name of the workshop.
O Prix de confection : le nom du modèle et son prix. | Sewing price: the name of the model and its price.
A Supprimer un champ de mesure ne retire pas les mesures déjà prises dans les fiches. | Deleting a measurement field does not remove the measurements already in the client files.
`);

  // ------------------------------------------------------------------
  // TAP
  // ------------------------------------------------------------------
  def("espaceTap", `
T ✂ TAP | ✂ TAP
P Tracer un patron à partir des mesures : jupes, pantalons, chemises, vestes, gilets, robes, hauts. | Draw a pattern from the measurements: skirts, trousers, shirts, jackets, waistcoats, dresses, tops.
P Prendre les mesures d'un client de Carnet IA, ou une mesure standard quand le client est absent. | Use the measurements of a Carnet IA client, or a standard size when the client is not there.
P Tracer les poches, les cols et le poignet ; rouvrir les patrons enregistrés ; voir les vidéos de montage. | Draw pockets, collars and cuffs; open saved patterns again; watch the sewing videos.
P Renouveler l'abonnement TAP. | Renew the TAP subscription.
D Toucher « Tracer un patron » pour commencer. | Tap « Draw a pattern » to start.
O Rien. | Nothing.
A Essai : chaque modèle peut être tracé 1 fois gratuitement, en entier. La 2e fois, il faut l'abonnement. | Trial: each model can be drawn once for free, in full. The 2nd time, you need the subscription.
`);
  def("tap", `
T ✂ Tracer un patron | ✂ Draw a pattern
P Choisir un client de Carnet IA : ses mesures se remplissent toutes seules. | Choose a Carnet IA client: the measurements fill in by themselves.
P Utiliser une mesure standard (taille S, M, L…) quand le client est absent. | Use a standard size (S, M, L…) when the client is not there.
P Changer de catégorie, de vêtement ou de modèle à tout moment. | Change the category, garment or model at any time.
D 1. Choisir la catégorie (homme, femme, enfant). | 1. Choose the category (man, woman, child).
D 2. Choisir le vêtement, puis le modèle. | 2. Choose the garment, then the model.
D 3. Remplir les mesures. | 3. Fill in the measurements.
D 4. Toucher « Voir le patron ». | 4. Tap « See the pattern ».
O La catégorie, le vêtement et le modèle. | The category, the garment and the model.
O Toutes les mesures qui ne sont pas marquées « facultatif ». | Every measurement that is not marked « optional ».
A Les mesures « facultatif » peuvent rester vides : la formule les calcule. | « Optional » measurements can stay empty: the formula works them out.
`);
  def("choixClient", `
T 📏 Mesures d'un client | 📏 A client's measurements
P Chercher un client par son nom ou son numéro. | Look for a client by name or number.
P Prendre ses mesures enregistrées dans Carnet IA pour tracer son patron. | Use the measurements saved in Carnet IA to draw the pattern.
D Toucher le client : ses mesures remplissent le patron. | Tap the client: the measurements fill in the pattern.
O Un client qui a des mesures enregistrées. | A client with saved measurements.
A Vous pouvez encore corriger chaque mesure avant de tracer. | You can still correct each measurement before drawing.
`);
  def("patron", `
T 📐 Le patron | 📐 The pattern
P Voir chaque pièce tracée et toutes ses valeurs (Les valeurs). | See each drawn piece and all its values (The values).
P Regarder la vidéo du tracé, la vue 3D, les pièces séparées. | Watch the drawing video, the 3D view, the separate pieces.
P Voir le patron sur le tissu et le placement, avec le métrage à acheter. | See the pattern on the fabric and the layout, with the length of fabric to buy.
P Faire tourner, imprimer, ou imprimer à taille réelle sur des pages A4. | Rotate, print, or print at real size on A4 pages.
P Enregistrer ce patron pour le rouvrir plus tard sans retaper les mesures. | Save this pattern to open it later without typing the measurements again.
D Vérifier les valeurs avant de couper le tissu. | Check the values before cutting the fabric.
O Rien. | Nothing.
A 🔒 Après l'essai gratuit, la suite du patron, la vidéo et la 3D sont pour les abonnés TAP. | 🔒 After the free trial, the rest of the pattern, the video and the 3D are for TAP subscribers.
`);
  def("placement", `
T 📐 Placement sur le tissu | 📐 Layout on the fabric
P Voir toutes les pièces posées sur le tissu plié en deux. | See all the pieces laid on the fabric folded in two.
P Connaître le métrage de tissu à acheter. | Know how much fabric to buy.
D Choisir la largeur de votre tissu (la laize). | Choose the width of your fabric.
O La largeur du tissu. | The width of the fabric.
A Si une pièce est trop large, choisissez un tissu plus large. | If a piece is too wide, choose a wider fabric.
`);
  def("piecesTap", `
T 👖 Poches, col et poignet | 👖 Pockets, collar and cuff
P Tracer une poche (3 formes), un col (4 formes) ou le poignet. | Draw a pocket (3 shapes), a collar (4 shapes) or the cuff.
P Prendre le dos d'un client de Carnet IA. | Use the back measurements of a Carnet IA client.
D Toucher la pièce voulue, puis taper la mesure dans le petit cadre : la pièce se dessine toute seule. | Tap the piece you want, then type the measurement in the small box: the piece draws itself.
O La mesure de la pièce. Pour un col : la mesure du col, ou l'encolure du devant et celle du dos. | The measurement of the piece. For a collar: the collar size, or the front and back neckline.
`);
  def("pieceDirecte", `
T ✂ La pièce | ✂ The piece
P Voir la pièce tracée et ses valeurs, l'imprimer. | See the drawn piece and its values, print it.
D Taper la mesure : la pièce se redessine. | Type the measurement: the piece is drawn again.
O La mesure de la pièce. | The measurement of the piece.
`);
  def("patronsEnregistres", `
T 📁 Patrons enregistrés | 📁 Saved patterns
P Rouvrir un patron déjà tracé, sans retaper les mesures. | Open a pattern already drawn, without typing the measurements again.
P Supprimer un patron dont vous n'avez plus besoin. | Delete a pattern you do not need any more.
D Toucher le patron à ouvrir. | Tap the pattern to open.
O Rien. | Nothing.
A Les patrons enregistrés dans l'application TAP s'ouvrent dans l'application. | Patterns saved in the TAP app open in the app.
`);
  def("patronEnregistre", `
T 📁 Patron enregistré | 📁 Saved pattern
P Voir le client, la date et les mesures de ce patron. | See the client, the date and the measurements of this pattern.
D Ouvrir l'application TAP pour voir ce patron tracé. | Open the TAP app to see this pattern drawn.
O Rien. | Nothing.
`);
  def("montages", `
T 🎬 Vidéos de montage | 🎬 Sewing videos
P Regarder comment coudre et assembler chaque modèle : vraies vidéos de formation. | Watch how to sew and put together each model: real training videos.
P Acheter une vidéo par Orange Money, Moov ou Wave. | Buy a video with Orange Money, Moov or Wave.
D Choisir le modèle, puis « Regarder » (vidéo achetée) ou « Acheter ». | Choose the model, then « Watch » (bought video) or « Buy ».
D Après le paiement, toucher « J'ai payé : actualiser ». | After paying, tap « I have paid: refresh ».
O Payer une vidéo pour la regarder. | Pay for a video to watch it.
A Une vidéo se paie une seule fois et reste à vous. Les abonnés Premium ont −20 %. | A video is paid only once and stays yours. Premium subscribers get −20 %.
`);

  // ------------------------------------------------------------------
  // CARNET IA
  // ------------------------------------------------------------------
  def("espaceCarnet", `
T 📒 Carnet IA | 📒 Carnet IA
P Gérer vos clients et leurs mesures, les commandes et les reçus, l'agenda des livraisons. | Manage your clients and their measurements, orders and receipts, the delivery calendar.
P Gérer le personnel, la boutique, l'argent et les statistiques. | Manage staff, the shop, money and statistics.
P Trouver une taille par photo IA, regarder les vidéos des formules et les astuces. | Find a size with the AI photo, watch the formula videos and the tips.
P Renouveler l'abonnement Carnet IA. | Renew the Carnet IA subscription.
D Commencer par « Mes clients » pour enregistrer vos clients. | Start with « My clients » to save your clients.
O Rien. | Nothing.
A Le site utilise le même compte et les mêmes données que l'application Carnet IA. | The website uses the same account and the same data as the Carnet IA app.
A Essai gratuit de 3 jours ; ensuite les clients et leurs mesures restent gratuits. | 3-day free trial; after that, clients and their measurements stay free.
`);
  def("clients", `
T 👥 Mes clients | 👥 My clients
P Chercher un client par son nom ou son numéro. | Look for a client by name or number.
P Ouvrir la fiche d'un client : ses mesures, ses commandes, son patron. | Open a client's file: measurements, orders, pattern.
P Ajouter un nouveau client. | Add a new client.
P Trouver des mesures de départ avec la taille standard. | Find starting measurements with the standard size.
D Toucher « + Nouveau client » pour en ajouter un, ou toucher un client pour l'ouvrir. | Tap « + New client » to add one, or tap a client to open it.
O Rien. | Nothing.
A Les clients et leurs mesures sont gratuits. | Clients and their measurements are free.
`);
  def("ficheNouveau", `
T 👤 Nouveau client | 👤 New client
P Écrire le nom, le téléphone, l'adresse, le genre et l'âge du client. | Write the client's name, phone, address, gender and age.
P Écrire ses mesures, champ par champ (mesures du haut et du bas). | Write the measurements, field by field (top and bottom).
P Trouver sa taille par photo IA, ou partir d'une taille standard. | Find the size with the AI photo, or start from a standard size.
D Remplir la fiche, puis toucher « Enregistrer ». | Fill in the file, then tap « Save ».
O Le nom du client. | The client's name.
A Le téléphone est conseillé : deux clients ne peuvent pas avoir le même numéro. | The phone is advised: two clients cannot have the same number.
A Écrivez les mesures en chiffres seulement. Le client apparaît aussi dans l'application Carnet IA. | Write measurements in numbers only. The client also appears in the Carnet IA app.
`);
  def("fiche", `
T 👤 La fiche du client | 👤 The client's file
P Changer le nom, le téléphone, l'adresse, le genre, l'âge et les mesures. | Change the name, phone, address, gender, age and measurements.
P Mesurer ou remesurer par photo IA ; prendre une taille standard. | Measure or measure again with the AI photo; use a standard size.
P Tracer un patron pour ce client avec TAP. | Draw a pattern for this client with TAP.
P Créer une nouvelle commande, voir ses commandes, appeler le client. | Create a new order, see the orders, call the client.
P Supprimer le client. | Delete the client.
D Après un changement, toucher « Enregistrer ». | After a change, tap « Save ».
O Le nom du client. | The client's name.
A Supprimer un client efface aussi ses mesures, pour toujours. | Deleting a client also deletes the measurements, for ever.
`);
  def("commandes", `
T 🧾 Commandes | 🧾 Orders
P Voir toutes les commandes, de la plus urgente à la plus lointaine. | See all orders, from the most urgent to the furthest.
P Chercher une commande, voir celles en retard, à livrer ou livrées. | Find an order, see the late ones, those to deliver or delivered.
P Créer une nouvelle commande. | Create a new order.
D Toucher « + Nouvelle commande », ou toucher une commande pour l'ouvrir. | Tap « + New order », or tap an order to open it.
O Rien. | Nothing.
`);
  def("commandeNouvelle", `
T 🧾 Nouvelle commande | 🧾 New order
P Ajouter les photos du modèle et du tissu. | Add the photos of the model and the fabric.
P Choisir le couturier, et cocher ce qu'il peut voir. | Choose the tailor, and tick what he or she can see.
P Écrire les recommandations du client, ou enregistrer sa voix. | Write the client's wishes, or record the voice.
P Plus tard : ajouter les paiements, envoyer le reçu, marquer la commande livrée. | Later: add the payments, send the receipt, mark the order as delivered.
D 1. Choisir le client. | 1. Choose the client.
D 2. Écrire la commande (le modèle), le prix et l'avance payée. | 2. Write the order (the model), the price and the advance paid.
D 3. Choisir la date de livraison, puis toucher « Enregistrer ». | 3. Choose the delivery date, then tap « Save ».
O Le client. | The client.
O La commande (le modèle). | The order (the model).
O La date de livraison. | The delivery date.
A La livraison s'ajoute toute seule à l'agenda, et le reste à payer se calcule tout seul. | The delivery goes into the calendar by itself, and the amount left to pay is worked out by itself.
`);
  def("commande", `
T 🧾 La commande | 🧾 The order
P Changer le modèle, le prix, la date de livraison, le statut et le couturier. | Change the model, the price, the delivery date, the status and the tailor.
P Ajouter un paiement : le reste à payer baisse tout seul. | Add a payment: the amount left to pay goes down by itself.
P Envoyer le reçu : image (WhatsApp…), SMS, WhatsApp, copier ou imprimer. | Send the receipt: picture (WhatsApp…), SMS, WhatsApp, copy or print.
P Ajouter des photos, des notes et des messages vocaux ; voir ce que le couturier voit. | Add photos, notes and voice messages; see what the tailor can see.
P Marquer comme livrée, tracer le patron, supprimer la commande. | Mark as delivered, draw the pattern, delete the order.
D Après un changement, toucher « Enregistrer ». | After a change, tap « Save ».
O Le client, la commande (le modèle) et la date de livraison. | The client, the order (the model) and the delivery date.
A Supprimer la commande efface aussi ses paiements. | Deleting the order also deletes its payments.
`);
  def("agenda", `
T 📅 Agenda | 📅 Calendar
P Voir les livraisons et les rendez-vous, jour par jour. | See deliveries and appointments, day by day.
P Voir les livraisons en retard. | See late deliveries.
P Ajouter un rendez-vous (essayage, prise de mesures…) et l'ajouter au calendrier du téléphone. | Add an appointment (fitting, measuring…) and add it to the phone calendar.
D Pour un rendez-vous : toucher « + Rendez-vous », écrire le titre, choisir le jour, puis enregistrer. | For an appointment: tap « + Appointment », write the title, choose the day, then save.
O Rendez-vous : le titre et le jour. | Appointment: the title and the day.
A Les livraisons des commandes s'ajoutent toutes seules. | Order deliveries are added by themselves.
`);
  def("personnel", `
T 🧵 Personnel | 🧵 Staff
P Voir vos ouvriers et la façon dont vous les payez : au mois, à la semaine ou à la confection. | See your workers and how you pay them: by the month, by the week or by the piece.
P Ajouter un employé ; voir le journal de ce que les assistants ont fait. | Add a worker; see the log of what the assistants did.
D Toucher « + Nouvel employé », ou toucher un employé pour voir ses confections et ses paiements. | Tap « + New worker », or tap a worker to see the work and the payments.
O Rien. | Nothing.
`);
  def("employeNouveau", `
T 🧵 Nouvel employé | 🧵 New worker
P Écrire son nom et son téléphone. | Write the name and phone.
P Choisir son mode de paie : au mois, à la semaine ou à la confection. | Choose how he or she is paid: by the month, by the week or by the piece.
D Remplir, puis toucher « Enregistrer ». | Fill in, then tap « Save ».
O Le nom. | The name.
A Pour la paie à la confection, chaque modèle a son prix (Réglages → prix de confection). | For pay by the piece, each model has its price (Settings → sewing prices).
`);
  def("employe", `
T 🧵 L'employé | 🧵 The worker
P Changer le nom, le téléphone et le mode de paie. | Change the name, phone and how he or she is paid.
P Valider les confections déclarées, ou noter une confection vous-même. | Confirm the work declared, or write down a piece of work yourself.
P Ajouter un paiement ; voir ce qui est gagné, payé et ce qui reste dû. | Add a payment; see what is earned, paid and still owed.
P Donner un accès : un code employé ou un code assistant à envoyer par WhatsApp ou SMS. | Give access: a worker code or an assistant code to send by WhatsApp or SMS.
P Supprimer l'employé. | Delete the worker.
D Après un changement, toucher « Enregistrer ». | After a change, tap « Save ».
O Le nom. Pour une confection : le modèle et son prix. Pour un paiement : le montant. | The name. For a piece of work: the model and its price. For a payment: the amount.
A Supprimer l'employé efface ses confections et ses paiements ; ses commandes restent, sans couturier. | Deleting the worker deletes the work and payments; the orders stay, without a tailor.
`);
  def("journal", `
T 📜 Journal de l'atelier | 📜 Workshop log
P Voir ce que vos assistants et employés ont fait : client ajouté, commande créée, paiement reçu… | See what your assistants and workers did: client added, order created, payment received…
D Rien : lisez. Les lignes les plus récentes sont en haut. | Nothing: read. The newest lines are at the top.
O Rien. | Nothing.
`);
  def("espaceEmploye", `
T 🧵 Espace employé | 🧵 Worker space
P Voir les travaux que le patron vous a confiés, avec les mesures, les photos et les recommandations. | See the work the owner gave you, with measurements, photos and wishes.
P Déclarer un travail fait ; voir vos travaux et vos paiements. | Declare finished work; see your work and your payments.
P Actualiser pour recevoir les nouveaux travaux. | Refresh to get new work.
D Quand un travail est fini, le déclarer : le patron le valide. | When a piece of work is finished, declare it: the owner confirms it.
O Rien. | Nothing.
A Vous ne voyez jamais le nom ni le téléphone du client. | You never see the client's name or phone.
`);
  def("travailConfie", `
T 📦 Travail confié | 📦 Work given to you
P Voir les mesures, les photos du modèle et du tissu, les recommandations et les messages vocaux du client. | See the measurements, model and fabric photos, the client's wishes and voice messages.
D Quand le travail est fini, toucher « Déclarer ce travail fait ». | When the work is finished, tap « Declare this work done ».
O Rien. | Nothing.
A Une fois le travail validé par le patron, il disparaît de votre liste. | Once the owner confirms the work, it leaves your list.
`);
  def("declarer", `
T ✔ Déclarer un travail | ✔ Declare work
P Choisir le travail confié (facultatif). | Choose the work given to you (optional).
D Écrire le travail fait, la quantité et le jour, puis toucher « Envoyer au propriétaire ». | Write the work done, the quantity and the day, then tap « Send to the owner ».
O Le travail fait. | The work done.
O La quantité : au moins 1. | The quantity: at least 1.
A Le travail attend la validation du patron avant d'être payé. | The work waits for the owner's confirmation before being paid.
`);
  def("statistiques", `
T 📊 Statistiques et dépenses | 📊 Statistics and expenses
P Voir ce que l'atelier a reçu, dépensé et gagné : ce mois-ci, cette année ou depuis le début. | See what the workshop received, spent and earned: this month, this year or since the start.
P Toucher un total pour voir le détail (dates et montants). | Tap a total to see the details (dates and amounts).
P Ajouter une dépense ; gérer la liste des catégories de dépenses. | Add an expense; manage the list of expense categories.
D Noter chaque dépense (courant, machines, nourriture…) pour connaître votre vrai bénéfice. | Write down every expense (electricity, machines, food…) to know your real profit.
O Pour une dépense : la catégorie et le montant. | For an expense: the category and the amount.
`);
  def("categoriesDepenses", `
T 💸 Catégories de dépenses | 💸 Expense categories
P Ajouter une catégorie, la renommer ou la supprimer. | Add a category, rename it or delete it.
P Modifier une dépense déjà notée. | Change an expense already written.
D Écrire le nom de la nouvelle catégorie, puis toucher « + Ajouter ». | Write the name of the new category, then tap « + Add ».
O Le nom de la catégorie. | The name of the category.
A Les dépenses déjà notées gardent leur catégorie. | Expenses already written keep their category.
`);
  def("detailListe", `
T 📋 Le détail | 📋 The details
P Voir chaque ligne de ce total : la date, le nom et le montant. | See each line of this total: the date, the name and the amount.
D Rien : lisez, puis revenez avec « ← Retour ». | Nothing: read, then come back with « ← Back ».
O Rien. | Nothing.
`);

  // ------------------------------------------------------------------
  // BOUTIQUE
  // ------------------------------------------------------------------
  def("boutique", `
T 🛍 Boutique | 🛍 Shop
P Vendre des habits déjà cousus et du tissu au mètre. | Sell clothes already sewn and fabric by the metre.
P Ajouter vos modèles et vos tissus, avec prix, photos et stock. | Add your models and fabrics, with prices, photos and stock.
P Noter chaque vente : le stock baisse tout seul. | Write down each sale: the stock goes down by itself.
P Proposer vos modèles aux clients par WhatsApp. | Offer your models to clients by WhatsApp.
P Voir l'argent du mois, le bilan, ce qui se vend le mieux, l'historique ; noter les dépenses de la boutique. | See the money of the month, the balance, what sells best, the history; write down shop expenses.
D Ajouter d'abord vos modèles et vos tissus, puis noter chaque vente avec « + Nouvelle vente ». | First add your models and fabrics, then write each sale with « + New sale ».
O Rien. | Nothing.
`);
  def("articleNouveau", `
T 👗 Nouveau modèle | 👗 New model
P Écrire le nom, le prix de vente, ce qu'il vous coûte et le nombre de pièces en stock. | Write the name, the selling price, what it costs you and the number of pieces in stock.
P Ajouter des photos et une description, relier un tissu. | Add photos and a description, link a fabric.
D Remplir, puis toucher « Enregistrer ». | Fill in, then tap « Save ».
O Le nom du modèle. | The name of the model.
A Écrivez le prix de vente : il sert pour les ventes et pour l'argent gagné. | Write the selling price: it is used for sales and for the money earned.
`);
  def("article", `
T 👗 Le modèle | 👗 The model
P Changer le nom, les prix, le stock, les photos et la description. | Change the name, the prices, the stock, the photos and the description.
P Le proposer aux clients par WhatsApp ; créer une commande de ce modèle. | Offer it to clients by WhatsApp; create an order for this model.
P Le retirer de la boutique. | Remove it from the shop.
D Après un changement, toucher « Enregistrer ». | After a change, tap « Save ».
O Le nom du modèle. | The name of the model.
`);
  def("tissuNouveau", `
T 🧵 Nouveau tissu | 🧵 New fabric
P Écrire le nom, le prix d'un mètre et le nombre de mètres en stock. | Write the name, the price of one metre and the metres in stock.
P Ajouter une photo et une description. | Add a photo and a description.
D Remplir, puis toucher « Enregistrer ». | Fill in, then tap « Save ».
O Le nom du tissu. | The name of the fabric.
A Écrivez le prix du mètre : il sert pour les ventes au mètre. | Write the price of one metre: it is used for sales by the metre.
`);
  def("tissu", `
T 🧵 Le tissu | 🧵 The fabric
P Changer le nom, le prix au mètre, le stock, la photo et la description. | Change the name, price per metre, stock, photo and description.
P Le proposer aux clients ; vendre au mètre (nouvelle commande) ; le retirer de la boutique. | Offer it to clients; sell by the metre (new order); remove it from the shop.
D Après un changement, toucher « Enregistrer ». | After a change, tap « Save ».
O Le nom du tissu. | The name of the fabric.
`);
  def("venteNouvelle", `
T 🛒 Nouvelle vente | 🛒 New sale
P Choisir un client du carnet (facultatif), ou écrire un nouveau nom. | Choose a client from the book (optional), or write a new name.
P Choisir ce que le client achète : un modèle ou du tissu ; la quantité et l'argent reçu. | Choose what the client buys: a model or fabric; the quantity and the money received.
P Choisir le statut et écrire une note. | Choose the status and write a note.
D Remplir, puis toucher « Enregistrer ». | Fill in, then tap « Save ».
O Le nom du client. | The client's name.
O Le modèle ou le tissu vendu. | The model or the fabric sold.
A Quand la vente est confirmée, les pièces ou les mètres sortent du stock tout seuls. | When the sale is confirmed, the pieces or metres leave the stock by themselves.
`);
  def("vente", `
T 🛒 La vente | 🛒 The sale
P Changer le statut, la quantité, l'argent reçu et la note. | Change the status, the quantity, the money received and the note.
P Appeler le client, lui envoyer le point par WhatsApp, archiver la vente, voir son historique. | Call the client, send an update by WhatsApp, archive the sale, see its history.
D Après un changement, toucher « Enregistrer ». | After a change, tap « Save ».
O Le nom du client et le modèle ou le tissu. | The client's name and the model or fabric.
`);
  def("historiqueBoutique", `
T 📜 Historique de la boutique | 📜 Shop history
P Voir tout ce qui s'est passé dans la boutique : ventes, stocks, dépenses, demandes. | See everything that happened in the shop: sales, stock, expenses, requests.
P Filtrer par type. | Filter by type.
D Rien : lisez. | Nothing: read.
O Rien. | Nothing.
`);
  def("proposer", `
T 📤 Proposer aux clients | 📤 Offer to clients
P Envoyer vos modèles ou vos tissus à vos clients par WhatsApp, avec photos ou en texte. | Send your models or fabrics to your clients by WhatsApp, with photos or as text.
P Ajouter un autre numéro ; partager à plusieurs personnes à la fois. | Add another number; share with several people at once.
D Cocher les clients, puis toucher « Avec photos » ou « Texte ». | Tick the clients, then tap « With photos » or « Text ».
O Au moins un client ou un numéro. | At least one client or number.
A WhatsApp s'ouvre : c'est vous qui envoyez le message. | WhatsApp opens: you send the message yourself.
`);
  def("modeleRecu", `
T 📥 Modèle reçu | 📥 Model received
P Garder un modèle vu sur WhatsApp, Pinterest ou Google : son lien et ses photos. | Keep a model seen on WhatsApp, Pinterest or Google: its link and photos.
D Ajouter les photos (ou le lien), puis choisir où l'enregistrer : dans une commande, ou de côté pour une nouvelle commande. | Add the photos (or the link), then choose where to save it: in an order, or set aside for a new order.
O Au moins une photo ou un lien. | At least one photo or a link.
`);

  // ------------------------------------------------------------------
  // MESURES : PHOTO IA, TAILLE STANDARD
  // ------------------------------------------------------------------
  def("photoIA", `
T 📸 Mesures photo IA | 📸 AI photo measuring
P Choisir le client (facultatif) : sa taille sera gardée dans sa fiche. | Choose the client (optional): the size is kept in the client's file.
P Ouvrir « Réglages » : genre, adulte ou enfant, stature, poids, âge, ventre, bassin, aisance, système de tailles. | Open « Settings »: gender, adult or child, height, weight, age, belly, hips, ease, size system.
P Prendre la photo de face, puis de profil, ou les choisir dans la galerie. | Take the front photo, then the side photo, or pick them from the gallery.
D 1. Photo de face : corps entier, vêtement près du corps, bonne lumière. | 1. Front photo: whole body, close-fitting clothes, good light.
D 2. Toucher « Trouver la taille ». | 2. Tap « Find the size ».
D 3. Voir les mesures, puis les enregistrer chez un client. | 3. See the measurements, then save them for a client.
O La photo de face. | The front photo.
O Pour un enfant : l'âge ou la stature. | For a child: the age or the height.
O Internet. | Internet.
A C'est une estimation : vérifiez toujours au mètre ruban avant de couper. | It is an estimate: always check with the tape measure before cutting.
A Le nombre de photos IA par mois dépend de votre abonnement Carnet IA. | The number of AI photos per month depends on your Carnet IA subscription.
`);
  def("tailleStandard", `
T 📐 Taille standard | 📐 Standard size
P Choisir homme, femme ou enfant, la stature (facultative) et la taille. | Choose man, woman or child, the height (optional) and the size.
P Voir les mesures de départ de cette taille. | See the starting measurements of this size.
D Choisir la taille, puis toucher « Enregistrer cette taille ». | Choose the size, then tap « Save this size ».
O La taille. | The size.
A Corrigez ensuite les mesures sur le client si besoin. | Then correct the measurements on the client if needed.
`);
  def("grilleTailles", `
T 🔎 Recherche par taille | 🔎 Search by size
P Chercher une taille en lettres (XL) ou en chiffres, avec ou sans stature. | Look for a size in letters (XL) or numbers, with or without height.
P Voir toutes les tailles standard et leurs mesures. | See all standard sizes and their measurements.
P Mettre ces mesures dans la fiche d'un client. | Put these measurements in a client's file.
D Écrire la taille, puis toucher la taille trouvée. | Write the size, then tap the size found.
O La taille. Pour un enfant : l'âge ou la stature. | The size. For a child: the age or the height.
`);

  // ------------------------------------------------------------------
  // VIDÉOS, ASTUCES
  // ------------------------------------------------------------------
  def("formules", `
T 🎓 Vidéos des formules | 🎓 Formula videos
P Apprendre à tracer chaque patron pas à pas : la formule s'écrit et la voix explique. | Learn to draw each pattern step by step: the formula is written and the voice explains.
P Regarder gratuitement la formule du pantalon. | Watch the trousers formula for free.
P Acheter un groupe de formules (pantalon, chemise, robe, veste…) par mobile money. | Buy a group of formulas (trousers, shirt, dress, jacket…) by mobile money.
D Choisir un groupe ; après le paiement, toucher « J'ai payé : actualiser ». | Choose a group; after paying, tap « I have paid: refresh ».
O Acheter le groupe pour voir ses vidéos (sauf le pantalon gratuit). | Buy the group to see its videos (except the free trousers).
A Un groupe acheté s'ouvre ici et dans l'application Carnet IA. Prix : 2 000 F par groupe, 3 000 F pour la veste. | A bought group opens here and in the Carnet IA app. Price: 2,000 F per group, 3,000 F for the jacket.
`);
  def("formulesGroupe", `
T 🎓 Les formules du groupe | 🎓 The formulas of the group
P Choisir le modèle, puis la vidéo : devant, dos, manche, col… | Choose the model, then the video: front, back, sleeve, collar…
D Toucher la vidéo à regarder. Si le groupe n'est pas acheté, toucher « Acheter ». | Tap the video to watch. If the group is not bought, tap « Buy ».
O Le groupe acheté. | The group bought.
`);
  def("lecteurFormule", `
T ▶ La vidéo de la formule | ▶ The formula video
P Mettre en pause, recommencer, couper ou remettre la voix, faire tourner l'écran. | Pause, start again, turn the voice off or on, rotate the screen.
P Passer à la vidéo suivante. | Go to the next video.
D Suivre le tracé pas à pas, avec votre papier et votre règle. | Follow the drawing step by step, with your paper and ruler.
O Rien. | Nothing.
`);
  def("astuces", `
T 💡 Astuces | 💡 Tips
P Lire les conseils de couture de Wahab Couture : textes, images, messages vocaux et vidéos. | Read Wahab Couture's sewing tips: texts, pictures, voice messages and videos.
P Écouter un message vocal, regarder une vidéo. | Listen to a voice message, watch a video.
D Rien : lisez. Les nouvelles astuces sont marquées « Nouveau ». | Nothing: read. New tips are marked « New ».
O Rien. | Nothing.
A Sans abonnement Carnet IA, une seule astuce est gratuite. | Without a Carnet IA subscription, only one tip is free.
`);

  // ------------------------------------------------------------------
  // BOUTONS (le panneau s'ouvre avant le bouton)
  // ------------------------------------------------------------------
  def("b:payerMM", `
T 📱 Payer par mobile money | 📱 Pay by mobile money
C La page de paiement s'ouvre : Orange Money, Moov ou Wave. | The payment page opens: Orange Money, Moov or Wave.
D 1. Choisir l'application (TAP, Carnet IA ou le pack) et la formule. | 1. Choose the app (TAP, Carnet IA or the pack) and the plan.
D 2. Envoyer exactement le total au numéro affiché. | 2. Send exactly the total to the number shown.
D 3. Garder le SMS de confirmation : sa référence (ID de transaction) sert à débloquer. | 3. Keep the confirmation SMS: its reference (transaction ID) is used to unlock.
D 4. Écrire le numéro de votre compte et la référence, puis toucher « J'ai payé, débloquer ». | 4. Write your account number and the reference, then tap « I have paid, unlock ».
O Le numéro de votre compte TAP / Carnet IA, l'opérateur et la référence du paiement. | Your TAP / Carnet IA account number, the operator and the payment reference.
A Le compte se débloque tout seul, quelques minutes après le paiement. Une question ? WhatsApp Wahab Couture. | The account unlocks by itself, a few minutes after the payment. A question? WhatsApp Wahab Couture.
`);
  def("b:payerCarte", `
T 💳 Payer par carte bancaire | 💳 Pay by bank card
C Le Play Store s'ouvre sur l'application TAP ou Carnet IA. Le paiement par carte se fait dans l'application, avec Google Play. | The Play Store opens on the TAP or Carnet IA app. Card payment is done in the app, with Google Play.
D 1. Installer ou ouvrir l'application, puis se connecter avec le même compte. | 1. Install or open the app, then sign in with the same account.
D 2. Toucher « S'abonner », choisir la formule (2 000 F, 10 000 F ou 18 000 F pour Carnet IA). | 2. Tap « Subscribe », choose the plan (2,000 F, 10,000 F or 18,000 F for Carnet IA).
D 3. Confirmer dans la fenêtre de Google Play. | 3. Confirm in the Google Play window.
O Une carte bancaire (Visa, Mastercard) ajoutée dans Google Play, et internet. | A bank card (Visa, Mastercard) added in Google Play, and internet.
A L'argent est payé à Google, qui le reverse à Wahab Couture. L'abonnement s'ouvre tout seul, ici aussi. Vous pouvez l'arrêter quand vous voulez dans Google Play. | The money is paid to Google, which pays it to Wahab Couture. The subscription opens by itself, here too. You can stop it any time in Google Play.
`);
  def("b:playStore", `
T ▶ Google Play | ▶ Google Play
C Le Play Store s'ouvre sur l'application. | The Play Store opens on the app.
D Toucher « Installer », puis ouvrir l'application et se connecter avec le même compte que sur le site. | Tap « Install », then open the app and sign in with the same account as on the website.
O Un téléphone Android avec le Play Store. | An Android phone with the Play Store.
`);
  def("b:apk", `
T 📦 Télécharger l'APK | 📦 Download the APK
C Le fichier de l'application se télécharge sur le téléphone, sans passer par le Play Store. | The app file downloads to the phone, without the Play Store.
D 1. Ouvrir le fichier téléchargé. | 1. Open the downloaded file.
D 2. Si le téléphone le demande, autoriser l'installation depuis cette source, puis toucher « Installer ». | 2. If the phone asks, allow installing from this source, then tap « Install ».
O Un téléphone Android et assez de place. | An Android phone with enough space.
A Avec l'APK, l'abonnement se paie par mobile money. | With the APK, the subscription is paid by mobile money.
`);
  def("b:trouverTaille", `
T 🔍 Trouver la taille | 🔍 Find the size
C L'intelligence artificielle regarde la photo et propose une taille, puis les mesures de départ. | Artificial intelligence looks at the photo and suggests a size, then starting measurements.
D Vérifier les réglages (genre, adulte ou enfant, ventre, aisance) avant de toucher. | Check the settings (gender, adult or child, belly, ease) before tapping.
O La photo de face et internet. Pour un enfant : l'âge ou la stature. | The front photo and internet. For a child: the age or the height.
A Chaque nouvelle analyse compte dans vos photos IA du mois. Même photo, même taille. | Each new analysis counts in your AI photos of the month. Same photo, same size.
`);
  def("b:vocal", `
T 🎙 Message vocal | 🎙 Voice message
C Le micro enregistre la voix du client, pour la garder dans la commande. | The microphone records the client's voice, to keep it in the order.
D Autoriser le micro si le téléphone le demande, parler, puis arrêter l'enregistrement. | Allow the microphone if the phone asks, speak, then stop the recording.
O Le micro autorisé et internet. | The microphone allowed and internet.
A Un message trop long ne passe pas : enregistrez-le en deux fois. | A message that is too long will not go: record it in two parts.
`);
  def("b:codeAcces", `
T 🔑 Donner un accès | 🔑 Give access
C Un code d'atelier est créé pour cet employé. Employé : il voit seulement ses travaux et ses montants. Assistant : il gère l'atelier sans voir les statistiques, les dépenses ni les tarifs. | A workshop code is made for this worker. Worker: sees only the work and amounts. Assistant: runs the workshop without seeing statistics, expenses or prices.
D Envoyer le code par WhatsApp ou SMS. La personne l'entre dans « Rejoindre un atelier ». | Send the code by WhatsApp or SMS. The person enters it in « Join a workshop ».
O Internet. | Internet.
A Le code sert une seule fois, pendant 7 jours. « Retirer l'accès » coupe l'accès à tout moment. | The code works only once, for 7 days. « Remove access » cuts access at any time.
`);
  def("b:partager", `
T 📤 Partager | 📤 Share
C WhatsApp (ou une autre application du téléphone) s'ouvre avec le message prêt. | WhatsApp (or another phone app) opens with the message ready.
D Choisir la personne, vérifier le message, puis l'envoyer vous-même. | Choose the person, check the message, then send it yourself.
O Rien. | Nothing.
A Rien ne part tant que vous n'avez pas touché « Envoyer » dans WhatsApp. | Nothing goes until you tap « Send » in WhatsApp.
`);
  def("b:recu", `
T 🧾 Envoyer le reçu | 🧾 Send the receipt
C Le reçu de la commande (nom de l'atelier, client, prix, avance, reste, livraison) part par SMS ou WhatsApp, ou en image. | The order receipt (workshop name, client, price, advance, balance, delivery) goes by SMS or WhatsApp, or as a picture.
D Vérifier le message dans SMS ou WhatsApp, puis l'envoyer vous-même. | Check the message in SMS or WhatsApp, then send it yourself.
O Le numéro du client, pour SMS et WhatsApp. | The client's number, for SMS and WhatsApp.
A Le logo et le nom de l'atelier viennent des Réglages. | The logo and workshop name come from Settings.
`);
  def("b:imprimerA4", `
T 📏 Imprimer à taille réelle | 📏 Print at real size
C Le patron est coupé en pages A4, à taille réelle, pour être collé puis découpé. | The pattern is cut into A4 pages, at real size, to stick together and cut out.
D Dans l'impression, choisir « Taille réelle » ou 100 %, jamais « Ajuster à la page ». | In printing, choose « Actual size » or 100 %, never « Fit to page ».
D Mesurer le carré de contrôle avant de couper. | Measure the check square before cutting.
O Une imprimante et du papier A4. | A printer and A4 paper.
`);
  def("b:jaiPaye", `
T ✔ J'ai payé, débloquer | ✔ I have paid, unlock
C La référence de votre paiement est vérifiée, puis votre compte se débloque tout seul. | Your payment reference is checked, then your account unlocks by itself.
D Avoir envoyé exactement le total ; écrire le numéro du compte, l'opérateur et la référence du SMS. | Have sent exactly the total; write the account number, the operator and the SMS reference.
O Le numéro (ou l'e-mail) du compte TAP / Carnet IA, l'opérateur et la référence du paiement. | The TAP / Carnet IA account number (or e-mail), the operator and the payment reference.
A S'il manque de l'argent, envoyez le reste : depuis le même téléphone, le déblocage est automatique. | If money is missing, send the rest: from the same phone, unlocking is automatic.
`);

  // ------------------------------------------------------------------
  // PAGES SIMPLES DU SITE
  // ------------------------------------------------------------------
  def("s:payer", `
T 📱 Payer l'abonnement | 📱 Pay the subscription
P Payer TAP, Carnet IA ou le pack TAP + Carnet IA par Orange Money, Moov Money ou Wave. | Pay TAP, Carnet IA or the TAP + Carnet IA pack with Orange Money, Moov Money or Wave.
D 1. Toucher Orange Money, Moov Money ou Wave, puis votre pays (Mali en premier). | 1. Tap Orange Money, Moov Money or Wave, then your country (Mali first).
D 2. Choisir l'application et l'abonnement, puis toucher « Payer ». | 2. Choose the app and the plan, then tap « Pay ».
D 3. Écrire le numéro qui paie, puis toucher « Payer ». | 3. Write the number that pays, then tap « Pay ».
D 4. Le numéro de Wahab Couture est copié et la page montre à qui vous envoyez. Touchez « Ouvrir Max it », « Ouvrir Moov Money » ou « Ouvrir Wave », collez le numéro, tapez le montant et votre code secret. Sans l'application : utilisez le bouton du code. | 4. Wahab Couture's number is copied and the page shows who you are sending to. Tap « Open Max it », « Open Moov Money » or « Open Wave », paste the number, type the amount and your secret code. Without the app: use the code button.
O Le numéro qui paie. | The number that pays.
A Payé depuis le téléphone d'un proche ? Tapez la référence du SMS en bas de la page. | Paid from a relative's phone? Type the SMS reference at the bottom of the page.
A Une question ? WhatsApp. | A question? WhatsApp.
`);
  def("s:paiement", `
T 📲 Installer et payer | 📲 Install and pay
P Installer Carnet IA et TAP depuis le Play Store, ou par fichier APK sans Play Store. | Install Carnet IA and TAP from the Play Store, or with an APK file without the Play Store.
P Payer par Orange Money, Moov ou Wave ; ou par carte bancaire dans l'application. | Pay with Orange Money, Moov or Wave; or by bank card in the app.
P Sur iPhone : ouvrir TAP et Carnet IA dans le site, sans rien installer. | On iPhone: open TAP and Carnet IA in the website, without installing anything.
D 1. Installer l'application et créer votre compte. | 1. Install the app and create your account.
D 2. Payer l'abonnement. | 2. Pay the subscription.
O Un compte TAP / Carnet IA avant de payer. | A TAP / Carnet IA account before paying.
`);
  def("s:vitrine", `
T ✂ TAP Patronage | ✂ TAP Patterns
P Découvrir TAP : du mètre ruban au patron prêt à couper, en quelques minutes. | Discover TAP: from the tape measure to the pattern ready to cut, in a few minutes.
P Voir des exemples, les prix de l'abonnement, et qui a créé TAP. | See examples, subscription prices, and who made TAP.
D Pour commencer : installer l'application, ou ouvrir TAP dans le site. | To start: install the app, or open TAP in the website.
O Rien. | Nothing.
`);
  def("s:applications", `
T 📱 Nos applications | 📱 Our apps
P Choisir Carnet IA (gestion de l'atelier) ou TAP (traçage des patrons) pour en savoir plus. | Choose Carnet IA (workshop management) or TAP (pattern drawing) to learn more.
D Toucher l'application qui vous intéresse. | Tap the app you want.
O Rien. | Nothing.
`);
  def("s:carnetWeb", `
T 📒 Carnet IA | 📒 Carnet IA
P Découvrir Carnet IA : clients et mesures, commandes et reçus, agenda, personnel, boutique, photo IA. | Discover Carnet IA: clients and measurements, orders and receipts, calendar, staff, shop, AI photo.
D Pour commencer : installer l'application, ou l'ouvrir dans le site. | To start: install the app, or open it in the website.
O Rien. | Nothing.
`);
  def("s:tapWeb", `
T ✂ TAP | ✂ TAP
P Découvrir TAP : le patron se trace tout seul à partir des mesures. | Discover TAP: the pattern draws itself from the measurements.
D Pour commencer : installer l'application, ou l'ouvrir dans le site. | To start: install the app, or open it in the website.
O Rien. | Nothing.
`);
  def("s:confidentialite", `
T 🔒 Confidentialité | 🔒 Privacy
P Lire quelles données l'application garde, pourquoi, et qui peut les voir. | Read which data the app keeps, why, and who can see them.
P Savoir comment supprimer votre compte et vos données. | Learn how to delete your account and your data.
D Rien : lisez. | Nothing: read.
O Rien. | Nothing.
`);
  def("s:suppression", `
T 🗑 Supprimer son compte | 🗑 Delete your account
P Lire comment supprimer votre compte et toutes vos données. | Read how to delete your account and all your data.
D Suivre les étapes écrites sur la page. | Follow the steps written on the page.
O Rien. | Nothing.
A La suppression est définitive. | Deletion is final.
`);

  // ------------------------------------------------------------------
  // Trouver le panneau d'une page de l'appli web
  // ------------------------------------------------------------------
  const PAR_TITRE = {
    "Nouveau client": "ficheNouveau", "Nouvelle commande": "commandeNouvelle", "Nouvel employé": "employeNouveau",
    "Nouveau modèle": "articleNouveau", "Nouveau tissu": "tissuNouveau", "Nouvelle vente": "venteNouvelle", "Vente de tissu": "venteNouvelle",
    "Télécharger": "telech", "Rejoindre un atelier": "rejoindre", "Patron enregistré": "patronEnregistre",
    "Mesures photo IA": "photoIA", "Remesurer par photo IA": "photoIA", "Recherche par taille": "grilleTailles", "Taille standard": "tailleStandard",
    "Choisir un client": "choixClient", "Mesures Carnet IA": "choixClient"
  };
  const PAR_FONCTION = {
    ecranConnexion: "connexion", ecranCreerCompte: "creerCompte", ecranOubli: "oubli", ecranAccueil: "accueil",
    ecranAbonnements: "abonnements", ecranPack: "pack", ecranAnnonces: "annonces", ecranReglages: "reglages",
    ecranEspaceTap: "espaceTap", ecranTap: "tap", ecranChoixClient: "choixClient", ecranPatron: "patron", ecranPlacement: "placement",
    ecranPiecesTap: "piecesTap", ecranPieceDirecte: "pieceDirecte", ecranPatronsEnregistres: "patronsEnregistres", ecranMontages: "montages",
    ecranEspaceCarnet: "espaceCarnet", ecranClients: "clients", ecranFiche: "fiche", ecranCommandes: "commandes", ecranCommande: "commande",
    ecranAgenda: "agenda", ecranPersonnel: "personnel", ecranEmploye: "employe", ecranJournal: "journal", ecranEspaceEmploye: "espaceEmploye",
    ecranTravailConfie: "travailConfie", ecranDeclarer: "declarer", ecranStatistiques: "statistiques", ecranCategoriesDepenses: "categoriesDepenses",
    ecranBoutique: "boutique", ecranArticle: "article", ecranTissu: "tissu", ecranVente: "vente", ecranVente2: "vente",
    ecranHistoriqueBoutique: "historiqueBoutique", ecranProposer: "proposer", ecranModeleRecu: "modeleRecu",
    ecranChangerAtelier: "changerAtelier", ecranNumeroMotDePasse: "numMdp", ecranSupprimerCompte: "supprimerCompte", ecranGrilleTailles: "grilleTailles",
    ecranTailleStandard: "tailleStandard", ecranPhotoIA: "photoIA", "PHOTO_IA.ecran": "photoIA", reserveCarnet: "photoIA",
    ecranFormules: "formules", ecranFormulesGroupe: "formulesGroupe", ecranLecteurFormule: "lecteurFormule", ecranAstuces: "astuces"
  };
  function clePage(fn, titre) {
    if (titre && PAR_TITRE[titre]) return PAR_TITRE[titre];
    if (fn && fn.name && PAR_FONCTION[fn.name]) return PAR_FONCTION[fn.name];
    const src = fn ? String(fn) : "";
    const m = src.match(/(?:\b([A-Z_0-9]+)\.)?\b(ecran\w*|reserveCarnet)\s*\(/);
    if (m) {
      const nom = m[1] && m[2] === "ecran" ? m[1] + ".ecran" : m[2];
      if (PAR_FONCTION[nom]) return PAR_FONCTION[nom];
      if (nom === "ecran") return "detailListe";
    }
    return null;
  }

  // ------------------------------------------------------------------
  // Affichage
  // ------------------------------------------------------------------
  const CSS = `
#aidePanneau{position:fixed;inset:0;z-index:9600;display:flex;align-items:center;justify-content:center;padding:12px;font-family:inherit}
#aidePanneau .ap-fond{position:absolute;inset:0;background:rgba(8,14,40,.55)}
#aidePanneau .ap-carte{position:relative;background:#fff;color:#14213d;border-radius:18px;max-width:520px;width:100%;max-height:88vh;overflow:auto;padding:18px 18px 14px;box-shadow:0 14px 40px #0006;animation:apEntre .18s ease-out}
@keyframes apEntre{from{transform:translateY(14px) scale(.98);opacity:0}to{transform:none;opacity:1}}
#aidePanneau h2{margin:0 0 4px;font-size:20px;color:#16237d;line-height:1.25}
#aidePanneau .ap-sous{margin:0 0 10px;font-size:13px;color:#5a6680}
#aidePanneau .ap-bloc{border-radius:12px;padding:8px 12px;margin:8px 0}
#aidePanneau .ap-bloc h3{margin:0 0 4px;font-size:15px}
#aidePanneau .ap-bloc ul,#aidePanneau .ap-bloc ol{margin:0;padding-left:20px}
#aidePanneau .ap-bloc li{margin:3px 0;font-size:15px;line-height:1.4}
#aidePanneau .ap-P,#aidePanneau .ap-C{background:#eaf7ee;border:1px solid #bfe3c9}
#aidePanneau .ap-D{background:#eef3ff;border:1px solid #c9d6f5}
#aidePanneau .ap-O{background:#fff4e0;border:1px solid #f1d29a}
#aidePanneau .ap-A{background:#f5f5f7;border:1px solid #e1e1e6}
#aidePanneau .ap-case{display:flex;align-items:center;gap:8px;margin:12px 2px 4px;font-size:14px;color:#3a4560;cursor:pointer}
#aidePanneau .ap-case input{width:20px;height:20px;margin:0}
#aidePanneau .ap-btns{display:flex;gap:10px;margin-top:10px}
#aidePanneau .ap-btns button{flex:1;border:0;border-radius:12px;padding:13px 10px;font-size:16px;font-weight:700;cursor:pointer;font-family:inherit}
#aidePanneau .ap-ok{background:#16237d;color:#fff}
#aidePanneau .ap-non{background:#e7e9f0;color:#333}
.ap-flottant{position:fixed;right:10px;top:10px;z-index:9000;height:36px;padding:0 14px;border-radius:18px;border:2px solid #fff;background:#16237d;color:#fff;font-size:15px;font-weight:700;box-shadow:0 3px 10px #0004;cursor:pointer}
`;
  let styleMis = false;
  function mettreStyle() {
    if (styleMis) return; styleMis = true;
    const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
  }

  const MOTS = {
    fr: { P: "✅ Vous pouvez", C: "🔎 Ce qui se passe", D: "👉 Vous devez", O: "⭐ Obligatoire", A: "💡 Bon à savoir",
      rien: "Rien n'est obligatoire.", nePlusPage: "Ne plus afficher pour cette page", nePlusBtn: "Ne plus afficher pour ce bouton",
      compris: "J'ai compris", continuer: "Continuer", annuler: "Annuler", sous: "Lisez, puis touchez le bouton en bas.", aide: "Aide de cette page" },
    en: { P: "✅ You can", C: "🔎 What happens", D: "👉 You must", O: "⭐ Required", A: "💡 Good to know",
      rien: "Nothing is required.", nePlusPage: "Don't show again for this page", nePlusBtn: "Don't show again for this button",
      compris: "I understand", continuer: "Continue", annuler: "Cancel", sous: "Read, then tap the button at the bottom.", aide: "Help for this page" }
  };

  const nePlus = () => lire(CLE_NEPLUS, []);
  const actif = () => !lire(CLE_OFF, false);
  const cache = (cle) => nePlus().includes(cle);

  function occupe() {
    if (document.getElementById("guideV")) return true;                       // guide vidéo en cours
    const a = document.getElementById("assPan");                              // assistant vocal ouvert
    if (a && !a.hidden && a.offsetParent !== null && getComputedStyle(a).display !== "none") return true;
    return !!document.getElementById("aidePanneau");
  }

  let ouvert = null;
  function fermer() { if (ouvert) { ouvert.remove(); ouvert = null; document.removeEventListener("keydown", clavier, true); } }
  function clavier(e) { if (e.key === "Escape" && ouvert) { e.stopPropagation(); ouvert.querySelector(".ap-non, .ap-ok").click(); } }

  /** Ouvre le panneau « cle ». opts.continuer : action du bouton (panneau de bouton). */
  function montrer(cle, opts) {
    opts = opts || {};
    const r = P[cle]; if (!r) { if (opts.continuer) opts.continuer(); return; }
    mettreStyle(); fermer();
    const L = en() ? "en" : "fr", t = r[L], M = MOTS[L], bouton = !!opts.continuer;
    const liste = (k) => {
      const l = t[k]; if (!l.length) return k === "O" ? `<div class="ap-bloc ap-O"><h3>${M.O}</h3><ul><li>${M.rien}</li></ul></div>` : "";
      const tag = k === "D" && l.length > 1 && /^1\./.test(l[0]) ? "ol" : "ul";
      const items = l.map((x) => `<li>${esc(tag === "ol" ? x.replace(/^\d+\.\s*/, "") : x)}</li>`).join("");
      if (k === "O" && l.length === 1 && /^(Rien|Nothing)\.?$/.test(l[0])) return `<div class="ap-bloc ap-O"><h3>${M.O}</h3><ul><li>${M.rien}</li></ul></div>`;
      return `<div class="ap-bloc ap-${k}"><h3>${M[k]}</h3><${tag}>${items}</${tag}></div>`;
    };
    const d = document.createElement("div");
    d.id = "aidePanneau"; d.setAttribute("data-nt", "1"); d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = `<div class="ap-fond"></div><div class="ap-carte">
      <h2>${esc(t.T || "")}</h2><p class="ap-sous">${M.sous}</p>
      ${liste("P")}${liste("C")}${liste("D")}${liste("O")}${liste("A")}
      ${true ? "" : `<label class="ap-case"><input type="checkbox" class="ap-cb"${cache(cle) ? " checked" : ""}> ${bouton ? M.nePlusBtn : M.nePlusPage}</label>`}
      <div class="ap-btns">${bouton ? `<button class="ap-non">${M.annuler}</button><button class="ap-ok">${M.continuer}</button>` : `<button class="ap-ok">${M.compris}</button>`}</div>
    </div>`;
    document.body.appendChild(d); ouvert = d;
    document.addEventListener("keydown", clavier, true);
    const garder = () => {
      const cb = d.querySelector(".ap-cb"); if (!cb) return;
      const l = nePlus().filter((x) => x !== cle); if (cb.checked) l.push(cle); ecrire(CLE_NEPLUS, l);
    };
    d.querySelector(".ap-ok").onclick = () => { garder(); fermer(); if (opts.continuer) opts.continuer(); if (window.AIDE.apresFermeture) window.AIDE.apresFermeture(); };
    const non = d.querySelector(".ap-non"); if (non) non.onclick = () => { garder(); fermer(); };
    d.querySelector(".ap-fond").onclick = () => { garder(); fermer(); };
    setTimeout(() => { const b = d.querySelector(".ap-ok"); if (b) b.focus({ preventScroll: true }); const c = d.querySelector(".ap-carte"); if (c) c.scrollTop = 0; }, 30);
  }

  // ---------- pages ----------
  let minuterie = null, courante = null;
  /** Une page s'ouvre : son panneau s'affiche tout seul (sauf retour, guide vidéo, assistant, « ne plus afficher »). */
  function page(cle, retour) {
    // 31 déc. 2026 (demande d'Abdou) : plus d'ouverture automatique ; l'explication s'ouvre seulement par le bouton « ? Explication »
    courante = cle; majBoutonEntete();
    clearTimeout(minuterie);
  }
  function majBoutonEntete() {
    const b = document.getElementById("btnAide"); if (!b) return;
    b.classList.toggle("cache", !(courante && P[courante]));
    b.textContent = en() ? "? Help" : "? Explication";
    b.setAttribute("aria-label", MOTS[en() ? "en" : "fr"].aide); b.title = b.getAttribute("aria-label");
  }

  // ---------- boutons : data-ab="cle" ----------
  let laisserPasser = false;
  document.addEventListener("click", (ev) => {
    if (laisserPasser) return;
    const el = ev.target && ev.target.closest ? ev.target.closest("[data-ab]") : null; if (!el) return;
    const cle = "b:" + el.dataset.ab;
    if (true || !P[cle] || !actif() || cache(cle) || el.disabled) return;   // 31 déc. 2026 : plus de panneau avant un bouton
    ev.preventDefault(); ev.stopImmediatePropagation(); ev.stopPropagation();
    montrer(cle, { continuer: () => { laisserPasser = true; try { el.click(); } finally { laisserPasser = false; } } });
  }, true);

  // ---------- pages simples : <script src="…/panneaux.js" data-page="s:payer"> ----------
  const moi = document.currentScript;
  const pageSimple = moi && moi.dataset ? moi.dataset.page : "";
  if (pageSimple) {
    const lancer = () => {
      mettreStyle();
      const b = document.createElement("button");
      b.className = "ap-flottant"; b.type = "button"; b.textContent = en() ? "? Help" : "? Explication"; b.setAttribute("data-nt", "1");
      b.setAttribute("aria-label", MOTS[en() ? "en" : "fr"].aide); b.title = b.getAttribute("aria-label");
      b.onclick = () => montrer(pageSimple);
      document.body.appendChild(b);
      // 31 déc. 2026 : le bouton « ? Explication » ne cache pas le titre de la page
      const st = document.createElement("style"); st.textContent = "body>header:first-of-type{padding-top:50px!important}.ap-flottant{position:absolute!important}"; document.head.appendChild(st);
      page(pageSimple, false);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lancer); else lancer();
  }

  window.AIDE = {
    montrer, page, clePage, majBoutonEntete,
    /** Panneau d'une fenêtre (ex. le menu ☰) : seulement s'il n'a pas été caché. */
    montrerSiBesoin: () => {},   // 31 déc. 2026 : plus d'ouverture automatique
    courante: () => courante,
    existe: (cle) => !!P[cle],
    actif, activer: (oui) => ecrire(CLE_OFF, !oui),
    toutRevoir: () => ecrire(CLE_NEPLUS, []),
    nombreCaches: () => nePlus().length,
    textes: P
  };
})();
