# ALTO — Bilan des modifications après tests utilisateurs

Version de décembre 2026. Base : le site existant, le document de prototypage (maquettes haute fidélité desktop et mobile) et le rapport des six tests utilisateurs.

Principe suivi : garder l'identité et les compositions des maquettes, et corriger uniquement ce que les tests ont mis en évidence. Aucune refonte, aucune nouvelle charte graphique. Les nouveaux éléments réutilisent les composants qui existaient déjà : pastilles arrondies, liens soulignés, pastille sable, grille décalée, mise en page image et texte.

---

## 1. Audit de départ

**Déjà conforme aux maquettes** : header transparent, menu plein écran chocolat, hero de l'accueil, page Nos projets (titre, intro, filtres Tous / Intérieur / Extérieur avec compteurs, Grille / Liste, cartes immersives), formulaire « Décrire mon projet », carrousel, FAQ, onglets À propos, confirmation sous 48 h, responsive, accessibilité.

**Écarts relevés** :
- Accueil : aucun accès aux catégories Intérieur / Extérieur. Les testeurs cherchaient le filtre dans le menu et dans le carrousel (6/6 hésitations, 2 échecs).
- Aucun espace professionnel (3 professionnels sur 3 en difficulté, 1 abandon).
- Fiche projet : la surface et la durée avaient le même poids que le lieu, l'année et la mission, et le bouton « Projet suivant » n'apparaissait qu'en bas de page.
- Mobile : les trois filtres passaient sur deux lignes, alors qu'ils tiennent sur une seule ligne dans la maquette.
- Libellés concurrents : « Envoyer ma demande », « Envoyer une autre demande » et « Demande envoyée », à côté de « Décrire mon projet ».
- Défaut technique dans le formulaire : quand on quittait un champ invalide en cliquant sur une case à cocher, le message d'erreur décalait la page et le clic était perdu.

---

## 2. Corrections intégrées

### Priorité 1 — Filtres Intérieur / Extérieur
- **Accueil** : dans « Laisser la place à l'image », trois pastilles **Tous · Intérieur · Extérieur** avec leurs compteurs, placées sous le texte d'introduction, à droite du titre. Elles ouvrent `projets.html?filtre=interieur` ou `?filtre=exterieur` avec le filtre déjà actif. Le carrousel et sa composition sont inchangés.
- **Carrousel** : la légende indique la catégorie (« Extérieur · Saint-Tropez »), comme sur les cartes de la maquette.
- **Menu plein écran** : un bloc « Filtrer les projets » (Projets intérieurs / Projets extérieurs), dans le même style que les blocs Contact et Suivre ALTO. C'est l'endroit où les testeurs ont d'abord cherché.
- **Nos projets** : les filtres restent au-dessus de la galerie et visibles sans défiler, avec un état actif chocolat. Les compteurs, la vue Grille / Liste et la synchronisation avec l'URL sont conservés. Sur mobile, les trois filtres tiennent sur une ligne (375 et 390 px), comme dans la maquette.
- **Retour à la liste** : depuis une fiche, « Tous les projets » revient à la liste avec le filtre qui était choisi.
- **Filtre par style (préparé, non activé)** : il suffit d'ajouter `style: "…"` aux projets et un libellé dans `STYLES` (`js/data/projets-data.js`). Les pastilles apparaissent alors sur une seconde ligne, avec `?style=…` dans l'URL. Tant qu'aucun projet n'a de style, rien ne s'affiche. Le fonctionnement a été testé avec des données fictives injectées pendant le test, sans qu'elles soient ajoutées au site.

### Priorité 2 — Espace Professionnels (`professionnels.html`)
- La page est accessible depuis le menu plein écran (04), le plan du site du footer et la page « Décrire mon projet » (« Architecte, décorateur, agent immobilier ? Proposer une collaboration »).
- **Structure** : titre et grande photographie (comme À propos), démarche de collaboration (grille décalée), cinq profils concernés en lignes éditoriales, « Construire ensemble » (image et texte, comme Nos services), appel à la collaboration (bloc photo plein cadre avec le bouton sable), puis le formulaire.
- **Possibilités de collaboration** : la page reprend uniquement les quatre métiers déjà présentés dans Nos services. Aucune offre, condition ou rémunération n'est annoncée : « Les modalités sont précisées lors d'un premier échange ».
- **Formulaire dédié, distinct de celui des particuliers** : prénom et nom, société ou agence, fonction ou activité (liste), e-mail, téléphone facultatif, type de collaboration (pastilles, au moins une), message obligatoire (20 caractères minimum) et consentement RGPD. Il a sa propre confirmation (« Proposition envoyée — Merci, … »).

### Priorité 3 — Fiche projet
- **Chiffres clés dans le hero** : la surface et la durée du chantier sont affichées en grand à droite du titre, séparées par un filet. Elles sont visibles dès l'arrivée, sur desktop comme sur mobile. Le lieu, l'année et la mission restent dessous, en informations d'accompagnement.
- **Barre sous la photo** : « Tous les projets » à gauche, pastille « Projet suivant — Nom du projet → » à droite.
- **Navigation en bas de page** : les grandes vignettes sont conservées. Les mentions « Projet précédent » et « Projet suivant » deviennent des pastilles avec une flèche, et « Projet suivant » est en pastille pleine. Sur mobile, le projet suivant passe en premier.
- La galerie, son rythme et la navigation en boucle sont inchangés.

### Priorité 4 — Appels à l'action
- **Particuliers** : le libellé est « Décrire mon projet » partout (header, menu, footer, blocs de conclusion). Dans le formulaire : bouton « Envoyer mon projet », titre de confirmation « Projet envoyé », bouton « Décrire un autre projet ».
- **Professionnels** : le libellé est « Proposer une collaboration » partout (lien d'introduction, bloc d'appel, aiguillage depuis le formulaire des particuliers). Le bouton d'envoi est « Envoyer ma proposition ».
- Les titres de colonnes « Contact » du menu et du footer sont conservés : ce sont des intitulés de coordonnées, pas des boutons d'action, et ils figurent dans la maquette.

### Autres améliorations
- Formulaires : la vérification d'un champ attend la fin du clic (le défaut décrit dans l'audit est corrigé), `aria-busy` pendant l'envoi, `aria-invalid` remis à zéro avec le formulaire, et les légendes des groupes de pastilles sont alignées avec les autres étiquettes.
- Les animations d'apparition de la fiche projet couvrent aussi les nouveaux chiffres clés et respectent `prefers-reduced-motion`.

---

## 3. Fichiers créés et modifiés

| Fichier | Nature | Modification |
|---|---|---|
| `professionnels.html` | **créé** | Page Professionnels et son formulaire |
| `BILAN-MODIFICATIONS.md` | **créé** | Ce document |
| toutes les pages `.html` | modifié | Menu : « Professionnels » (04) et bloc « Filtrer les projets » ; footer : lien Professionnels |
| `index.html` | modifié | Raccourcis Tous / Intérieur / Extérieur au-dessus du carrousel |
| `projets.html` | modifié | Emplacement du filtre par style (masqué) |
| `projet-detail.html` | modifié | Chiffres clés dans le hero, barre « Projet suivant », pastilles de navigation |
| `contact.html` | modifié | Libellés harmonisés, aiguillage vers l'espace Professionnels |
| `mentions-legales.html` | modifié | Le texte provisoire de confidentialité mentionne aussi le formulaire des professionnels |
| `css/pages.css` | modifié | Raccourcis de l'accueil, chiffres clés, barre et pastilles de la fiche, filtre par style, section 9 « Professionnels » |
| `css/responsive.css` | modifié | Filtres sur une ligne en mobile, fiche projet et page Professionnels en tablette et mobile |
| `css/animations.css` | modifié | Apparition des chiffres clés, prise en compte de reduced-motion |
| `js/formulaire.js` | réécrit | Un seul script pour les deux formulaires (`data-form`, `data-success`) ; règles appliquées selon les champs présents |
| `js/projets.js` | modifié | Filtre par style préparé ; combinaison catégorie, style et URL |
| `js/projet-detail.js` | modifié | Barre « Projet suivant », libellés accessibles, retour à la liste avec le filtre |
| `js/carousel.js` | modifié | Compteurs des raccourcis, catégorie dans la légende |
| `js/data/projets-data.js` | modifié | Documentation du champ `style`, objet `STYLES` vide |
| `js/data/images.js` | modifié | Images provisoires de la page Professionnels |
| `README.md` | modifié | Page ajoutée, fonctionnalités et phase Back-End mises à jour |

L'architecture est conservée : HTML, CSS et JavaScript vanilla, feuilles et scripts séparés, données centralisées, polices locales, aucun framework ni outil de compilation.

---

## 4. Vérifications effectuées

- **Débordement horizontal** : aucun, sur les 8 pages (et la vue liste) aux largeurs 1440, 1280, 1024, 768, 600, 390 et 375 px.
- **Menu plein écran** : vérifié à toutes ces largeurs. À 375 × 667 px, il défile verticalement (comportement déjà prévu).
- **Parcours automatisés (54 contrôles, tous réussis)** :
  1. Particulier (desktop et mobile) : accueil → Extérieur → filtre actif (4 projets extérieurs) → vue liste et URL → fiche → surface et durée visibles sans défiler → retour à la liste avec le filtre → projet suivant → « Décrire mon projet » → 5 erreurs sur le formulaire vide → message d'e-mail précis → état de chargement → « Merci, Jean » et réponse sous 48 h → nouveau formulaire vierge.
  2. Services → À propos (onglets à la souris et au clavier) → bloc final → formulaire ; FAQ ; carrousel ; logo vers l'accueil.
  3. Professionnel (desktop et mobile) : menu → Professionnels (page courante indiquée) → appel → formulaire → 7 erreurs sur le formulaire vide → erreurs téléphone et message trop court → confirmation « Merci, Claire ».
  4. Filtre par style : masqué sans données, pastilles et filtrage corrects avec des données de test.
- **Liens et identifiants** : tous les liens internes et ancres existent, aucun identifiant n'est dupliqué, aucune erreur JavaScript.
- **Limite des captures** : les photos Unsplash n'étaient pas accessibles depuis l'environnement de test. Les captures ont été faites avec des images de remplacement aux mêmes proportions. Les proportions, les espacements et la position du texte ont été contrôlés, pas le rendu final des vraies photos.

---

## 5. Contenus provisoires à faire valider par le client

**Coordonnées et identité**
- E-mail `contact@[domaine].fr`, téléphone `+33 [téléphone]`, lien WhatsApp `wa.me/33000000000`, liens des réseaux sociaux (pages d'accueil génériques).
- Mentions légales et politique de confidentialité, entièrement entre crochets. Elles couvrent désormais les deux formulaires.
- Logo : équivalent Jost en attendant le SVG officiel.

**Projets**
- Durées de chantier : toutes entre crochets (`[18 mois]`…). Elles sont maintenant très visibles dans le hero des fiches et doivent être confirmées en priorité.
- Textes des projets 1 à 4 (marqués `[Texte du projet]`) ; projets 5 à 8 (Loft Vauban, Mas des Oliviers, Penthouse Croisette, Villa Roche Blanche) entièrement provisoires.
- Toutes les photographies (Unsplash). La page Professionnels réutilise des photos d'autres pages.
- Styles des projets, si le filtre par style est retenu.

**Pages**
- À propos : nom du fondateur, seconde associée, parcours et biographies ; chiffres clés (15 ans, 120 projets, 5 métiers) à confirmer.
- Accueil : le témoignage client et le portrait ne doivent pas être publiés comme authentiques sans accord du client concerné.
- **Professionnels** (nouveau) : textes des cinq profils, intitulés des types de collaboration (« Concevoir un projet ensemble », « Recommander des clients », « Présenter un bien en 3D », « Autre ») et liste des activités. Ils sont rédigés à partir des métiers déjà présentés et doivent être validés.
- Délai de réponse aux professionnels : aucun délai n'est annoncé. La réponse sous 48 h ne concerne que les particuliers, conformément au prototype.

**Positionnement international**
- Le rapport évoque une cible à Dubaï et en Arabie saoudite, mais toutes les réalisations présentées sont sur la Côte d'Azur et en Provence. Le site n'affirme aucune présence ni aucune réalisation dans le Golfe. Si le studio en a, il faudra les ajouter avec leurs références. Les versions EN et AR (avec `dir="rtl"`) restent à produire.

---

## 6. Fonctionnalités qui nécessitent encore un Back-End

1. **Envoi des deux formulaires** : l'envoi est simulé et aucune donnée n'est transmise (`envoyerDemande()` dans `js/formulaire.js`, adresses prévues `/api/demandes` et `/api/collaborations`). Il faudra côté serveur : validation, anti-spam, accusé de réception, notification du studio, stockage et durée de conservation conformes au RGPD. **Les messages de confirmation (« bien reçue ») ne seront exacts qu'une fois ce branchement fait.**
2. **Réponse automatique et proposition de rendez-vous sous 48 h**, annoncées sur la page des particuliers : il faut un e-mail automatique et, si possible, un outil d'agenda (le lien « Prendre rendez-vous directement » ouvre aujourd'hui un simple e-mail).
3. **Projets** : remplacer `js/data/projets-data.js` par une API ou un CMS au même format (le champ `style` facultatif est inclus).
4. **Traductions EN et AR**.
5. **Visite 3D** : évoquée dans le rapport, non prévue dans la maquette et non testée. Elle n'a pas été ajoutée.

## 7. Suite recommandée

Comme le prévoit le prototype, refaire un test ciblé sur **T2 (filtrer les projets extérieurs)** et **T6 (collaborer en tant que professionnel)** pour mesurer l'effet des corrections.
