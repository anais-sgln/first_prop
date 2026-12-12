/* ==========================================================================
   ALTO — DONNÉES DES PROJETS
   --------------------------------------------------------------------------
   Chaque objet ci-dessous est un projet. Il alimente :
   - la grille et la liste de « Nos projets » (projets.html)
   - la fiche détaillée (projet-detail.html?id=...)
   - le carrousel de l'accueil (projets marqués enAvant: true)

   Pour AJOUTER un projet : copier un bloc { ... }, changer son "id"
   (sans espace ni accent : il sert dans l'adresse de la page), ses textes
   et ses images. L'ordre du tableau est l'ordre d'affichage.

   Images : "couverture" sert de photo principale (carte, hero de la fiche)
   et "galerie" contient 4 photos, affichées dans cet ordre sur la fiche :
   pleine largeur · deux photos côte à côte · pleine largeur.

   Plus tard, ces données pourront venir d'une API (voir README) :
   seul ce fichier sera remplacé, la structure des pages ne changera pas.

   Champ facultatif « style » (ex. style: "contemporain") : prépare le
   futur filtre par style de « Nos projets » (piste du rapport UX, non
   validée). Aucun projet n'en a pour l'instant : le filtre reste masqué.
   Libellés dans STYLES, en bas de ce fichier.

   ⚠ Les projets 5 à 8, tous les textes entre crochets (dont les durées
   de chantier) et les photos sont provisoires.
   ========================================================================== */

const PROJETS = [
  {
    id: "maison-horizon",
    titre: "Maison Horizon",
    categorie: "exterieur",           // "interieur" ou "exterieur" (sert aux filtres)
    lieu: "Saint-Tropez",
    annee: 2025,
    surface: "420 m²",
    mission: "Architecture, intérieur, suivi",
    duree: "[18 mois]",
    enAvant: true,                    // affiché dans le carrousel de l'accueil
    titreIntro: "Une maison tournée vers <span class=\"accent\">la lumière du soir</span>",
    texte: "[Texte du projet] Le terrain descend vers la mer : la maison s’y pose en un seul niveau, protégée par un long toit-terrasse qui cadre l’horizon.",
    texteSecondaire: "[Paragraphe à fournir par le client : programme, contraintes, matériaux, artisans.] Les baies coulissantes effacent la limite entre séjour et terrasse ; la pierre locale et le chêne fumé donnent la même chaleur dedans et dehors.",
    images: {
      couverture: unsplash("1706164971302-e30c0640cc3b"),
      galerie: [
        unsplash("1781795290283-893dd050eeb3"),
        unsplash("1706164971309-fb4785fe6ceb"),
        unsplash("1757924461488-ef9ad0670978"),
        unsplash("1767555027401-6829988ca9df"),
      ],
    },
    alt: "Maison contemporaine de plain-pied avec piscine, Saint-Tropez",
  },
  {
    id: "suite-calanque",
    titre: "Suite Calanque",
    categorie: "interieur",
    lieu: "Cassis",
    annee: 2025,
    surface: "85 m²",
    mission: "Architecture d’intérieur",
    duree: "[6 mois]",
    enAvant: true,
    titreIntro: "Une suite ouverte <span class=\"accent\">sur la calanque</span>",
    texte: "[Texte du projet] Une suite parentale repensée autour de la vue : le lit fait face à la mer, la salle de bain s’ouvre sur la chambre par une simple cloison de chêne.",
    texteSecondaire: "[Paragraphe à fournir par le client.] Enduits à la chaux, lin lavé et pierre de Cassis composent une palette volontairement réduite, pour laisser la lumière de la calanque faire le reste.",
    images: {
      couverture: unsplash("1779870458288-95fd59cd2c5b"),
      galerie: [
        unsplash("1716667282987-c03452d43181"),
        unsplash("1750420556288-d0e32a6f517b"),
        unsplash("1770941450515-50f2b8ca380b"),
        unsplash("1766733041960-0de62f403e7b"),
      ],
    },
    alt: "Chambre lumineuse ouverte sur la mer, Cassis",
  },
  {
    id: "appartement-prado",
    titre: "Appartement Prado",
    categorie: "interieur",
    lieu: "Marseille",
    annee: 2024,
    surface: "140 m²",
    mission: "Architecture d’intérieur, mobilier",
    duree: "[9 mois]",
    enAvant: true,
    titreIntro: "Un appartement bourgeois <span class=\"accent\">rendu à la lumière</span>",
    texte: "[Texte du projet] Les cloisons tombent, les moulures restent : l’enfilade d’origine retrouve sa profondeur et la lumière traverse l’appartement d’une façade à l’autre.",
    texteSecondaire: "[Paragraphe à fournir par le client.] Cuisine en noyer dessinée sur mesure, parquet point de Hongrie restauré, salle d’eau en pierre de Bourgogne.",
    images: {
      couverture: unsplash("1768144092684-c1a5dd6c7aad"),
      galerie: [
        unsplash("1674542572845-7875fa71f1ca"),
        unsplash("1765371515651-faa86f08f0ae"),
        unsplash("1757344454333-cc666252e596"),
        unsplash("1758957701419-2c6e266f7988"),
      ],
    },
    alt: "Séjour aux tons crème avec canapé et tables basses, Marseille",
  },
  {
    id: "villa-pinede",
    titre: "Villa Pinède",
    categorie: "exterieur",
    lieu: "Cassis",
    annee: 2024,
    surface: "310 m²",
    mission: "Architecture, intérieur",
    duree: "[16 mois]",
    enAvant: true,
    titreIntro: "Une villa posée <span class=\"accent\">sous les pins</span>",
    texte: "[Texte du projet] Implantée entre les pins existants, la villa s’étire en terrasses successives jusqu’à la piscine, sans qu’aucun arbre n’ait été abattu.",
    texteSecondaire: "[Paragraphe à fournir par le client.] Béton teinté dans la masse, menuiseries en chêne, sols en pierre claire continus de l’intérieur au jardin.",
    images: {
      couverture: unsplash("1741850419928-aa65b3d5e3a6"),
      galerie: [
        unsplash("1694350639569-6706d403a30d"),
        unsplash("1724582586529-62622e50c0b3"),
        unsplash("1758915753369-6a33c7bc1d76"),
        unsplash("1787088988806-7ec503692b85"),
      ],
    },
    alt: "Villa contemporaine et sa piscine sous le soleil, Cassis",
  },
  {
    id: "loft-vauban",
    titre: "Loft Vauban",
    categorie: "interieur",
    lieu: "Marseille",
    annee: 2024,
    surface: "120 m²",
    mission: "Architecture d’intérieur",
    duree: "[7 mois]",
    enAvant: false,
    titreIntro: "Un ancien atelier <span class=\"accent\">devenu maison</span>",
    texte: "[Texte du projet à fournir]",
    texteSecondaire: "[Paragraphe à fournir par le client.]",
    images: {
      couverture: unsplash("1772797583328-f83bc3f94f80"),
      galerie: [
        unsplash("1788217158679-5f7a52049ecc"),
        unsplash("1523755231516-e43fd2e8dca5"),
        unsplash("1765862835319-18fb6f8caff6"),
        unsplash("1791140841982-8d34b95ddea5"),
      ],
    },
    alt: "Séjour baigné de lumière naturelle aux accents de bois, Marseille",
  },
  {
    id: "mas-des-oliviers",
    titre: "Mas des Oliviers",
    categorie: "exterieur",
    lieu: "Gordes",
    annee: 2023,
    surface: "380 m²",
    mission: "Rénovation, extension, paysage",
    duree: "[20 mois]",
    enAvant: false,
    titreIntro: "Un mas provençal <span class=\"accent\">ouvert sur le Luberon</span>",
    texte: "[Texte du projet à fournir]",
    texteSecondaire: "[Paragraphe à fournir par le client.]",
    images: {
      couverture: unsplash("1786285003502-9c4a52ad5500"),
      galerie: [
        unsplash("1773908063192-76abeed57162"),
        unsplash("1768836180164-070b4c1a8f94"),
        unsplash("1781795035627-fa93f2863bba"),
        unsplash("1661885965824-0a30682259e8"),
      ],
    },
    alt: "Mas en pierre sèche à flanc de colline, Gordes",
  },
  {
    id: "penthouse-croisette",
    titre: "Penthouse Croisette",
    categorie: "interieur",
    lieu: "Cannes",
    annee: 2023,
    surface: "190 m²",
    mission: "Architecture d’intérieur, décoration",
    duree: "[10 mois]",
    enAvant: false,
    titreIntro: "Un dernier étage <span class=\"accent\">face à la baie</span>",
    texte: "[Texte du projet à fournir]",
    texteSecondaire: "[Paragraphe à fournir par le client.]",
    images: {
      couverture: unsplash("1758448511322-8bfc73daf606"),
      galerie: [
        unsplash("1774348692705-704860626289"),
        unsplash("1771888703722-ee7ad9143a67"),
        unsplash("1765862835193-3c37388a409e"),
        unsplash("1757924461488-ef9ad0670978"),
      ],
    },
    alt: "Grand séjour avec canapé d'angle et larges baies, Cannes",
  },
  {
    id: "villa-roche-blanche",
    titre: "Villa Roche Blanche",
    categorie: "exterieur",
    lieu: "Èze",
    annee: 2023,
    surface: "450 m²",
    mission: "Architecture, intérieur, suivi",
    duree: "[22 mois]",
    enAvant: false,
    titreIntro: "Une maison taillée <span class=\"accent\">dans la falaise</span>",
    texte: "[Texte du projet à fournir]",
    texteSecondaire: "[Paragraphe à fournir par le client.]",
    images: {
      couverture: unsplash("1788625470814-bc1606693f60"),
      galerie: [
        unsplash("1758907749704-7ad4e48b2aa0"),
        unsplash("1724582586580-8b52c02e99dd"),
        unsplash("1610178169668-530baa052915"),
        unsplash("1629199159634-28a88785cee5"),
      ],
    },
    alt: "Maison perchée sur une falaise au-dessus d'une mer turquoise, Èze",
  },
];

/* Libellés affichés pour chaque catégorie */
const CATEGORIES = {
  interieur: "Intérieur",
  exterieur: "Extérieur",
};

/* Libellés des styles (filtre par style préparé, inactif tant que
   les projets n'ont pas de champ « style »). Exemple :
   const STYLES = { contemporain: "Contemporain", mediterraneen: "Méditerranéen" }; */
const STYLES = {};
