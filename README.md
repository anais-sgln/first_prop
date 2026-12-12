# ALTO — Site du studio d'architecture

Site vitrine front-end du studio ALTO, intégré à partir des maquettes Figma (desktop 1440 px), en **HTML5, CSS3 et JavaScript vanilla**. Aucun framework, aucune bibliothèque, aucune étape de compilation.

## Lancer le site en local

1. Ouvrir le dossier `ALTO` dans VS Code.
2. Installer l'extension **Live Server** si besoin.
3. Clic droit sur `index.html` → **Open with Live Server**.

Une connexion internet est nécessaire pour afficher les photos provisoires (hébergées sur Unsplash). Tout le reste (polices comprises) est local.

## Pages

| Fichier | Page | Contenu |
|---|---|---|
| `index.html` | Accueil | Hero, Le studio, raccourcis Tous / Intérieur / Extérieur + carrousel de projets, témoignage, Ce qui nous distingue, Questions, CTA |
| `projets.html` | Nos projets | Filtres Tous / Intérieur / Extérieur, vue Grille (2 + 1) ou Liste, compteur |
| `projet-detail.html` | Fiche projet | Une seule page pour tous les projets : `projet-detail.html?id=villa-pinede`. Surface et durée en chiffres clés dès le hero, barre « Projet suivant » sous la photo |
| `services.html` | Nos services | 4 prestations en alternance image / texte, Quatre étapes |
| `apropos.html` | À propos | Visuel, Regard, Deux regards, chiffres clés, Approche (onglets) |
| `contact.html` | Décrire mon projet | Formulaire complet avec validation et envoi simulé |
| `professionnels.html` | Professionnels | Espace collaboration (architectes, décorateurs, agents…) et formulaire « Proposer une collaboration » (envoi simulé) |
| `mentions-legales.html` | Mentions légales | Ajoutée pour les liens du footer et du formulaire |

## Organisation des fichiers

```
ALTO/
├── *.html                    les 8 pages
├── assets/
│   ├── fonts/                Sora (titres), Inter (textes), Jost (logo) — woff2
│   ├── icons/favicon.svg
│   └── images/               emplacement prévu pour les vraies photos du studio
├── css/                      chargés dans cet ordre :
│   ├── variables.css     ★   couleurs, polices, tailles, espacements, durées
│   ├── base.css              remise à zéro, typographie, utilitaires, accessibilité
│   ├── components.css        logo, header, menu, boutons, CTA final, footer
│   ├── pages.css             styles de chaque page (sections numérotées)
│   ├── animations.css        apparitions, révélation des images, reduced-motion
│   └── responsive.css        tablette et mobile (1280 · 1024 · 768 · 600 · 400)
└── js/
    ├── data/images.js    ★   toutes les images des pages
    ├── data/projets-data.js ★ les 8 projets (textes, chiffres, photos)
    ├── main.js               chargement des images (tailles adaptées), année du footer
    ├── navigation.js         menu plein écran, couleur du header au défilement
    ├── animations.js         apparitions au défilement (IntersectionObserver)
    ├── carousel.js           carrousel de l'accueil
    ├── cursor.js             disque « Explorer » qui suit la souris
    ├── projets.js            filtres, grille / liste
    ├── projet-detail.js      remplissage de la fiche selon ?id=
    ├── apropos.js            onglets « Approche », chiffres animés
    └── formulaire.js         validation et envoi simulé (les deux formulaires)
```

Les fichiers ★ sont ceux à modifier pour changer le contenu sans toucher à la structure.

## Modifier le site

| Je veux… | Où |
|---|---|
| Changer une couleur, une police, un espacement | `css/variables.css` |
| Remplacer une image d'une page | `js/data/images.js` |
| Modifier ou ajouter un projet | `js/data/projets-data.js` (copier un bloc `{ … }`) |
| Choisir les projets du carrousel d'accueil | `enAvant: true` dans `projets-data.js` |
| Modifier le header, le menu ou le footer | ils sont recopiés dans chaque page : **Rechercher / Remplacer dans tous les fichiers** (Ctrl + Maj + H) |
| Mettre l'e-mail, le téléphone, WhatsApp | rechercher `domaine.fr`, `+33000000000` et `wa.me/33000000000` dans tous les fichiers |
| Changer les textes des pages | directement dans les fichiers HTML |

### Les images
Une image ne contient pas directement son adresse :

```html
<img data-img="accueil.hero" alt="Villa contemporaine et sa piscine à l'heure dorée">
```

`main.js` va chercher `IMAGES.accueil.hero` dans `js/data/images.js`. Pour les photos Unsplash, il propose automatiquement plusieurs tailles au navigateur (`srcset`), qui charge la plus légère adaptée à l'écran. Pour une photo locale, écrire simplement :

```js
hero: "assets/images/accueil-hero.jpg",
```

Conseil : exporter les photos en JPEG ou WebP, 2200 px de large maximum, 300 à 500 Ko.

### Le header
Il reste **transparent** en permanence. Les sections sombres portent l'attribut `data-header="light"` : quand l'une d'elles passe sous le header, son texte devient blanc. Pour une nouvelle section sombre, il suffit d'ajouter cet attribut.

### Les animations
Langage de mouvement « le trait et la lumière » : les lignes se tracent, les photos s'ouvrent comme une baie, les textes se posent. Durées et courbes dans `css/variables.css` (rubrique *Mouvements*), effets dans `css/animations.css`, pilotage dans `js/animations.js`.

| Attribut | Effet |
|---|---|
| `data-reveal` | fondu + légère montée au défilement |
| `data-reveal="lines"` | titre révélé ligne par ligne (le HTML d'origine est restauré ensuite) |
| `data-reveal="image"` | la photo se dévoile du bas vers le haut, avec un léger dézoom |
| `data-reveal="frame"` | le cadre de la photo s'ouvre sur les quatre côtés (grandes photos) |
| `data-reveal-delay="200"` | décalage imposé ; sinon les éléments qui apparaissent ensemble sont décalés automatiquement |
| `data-parallax="hero"` / `"inside"` | parallaxe discrète (souris uniquement) |
| `data-scroll="depth"` | hero : en le quittant, le texte s'éloigne et la photo avance (accueil) |
| `data-scroll="ink"` | la citation s'encre mot à mot pendant le défilement (accueil) |
| `data-scroll="expand"` | la photo s'élargit avec le défilement jusqu'au plein cadre (accueil) |
| `data-drift="36"` | l'élément glisse de ±36 px : profondeur entre deux photos (souris uniquement) |

**Touche olive au survol** : au passage du curseur sur le footer, les boutons et les grands titres, l'élément prend un instant la teinte olive `#BAB86C`, puis revient progressivement à sa couleur. Nulle part ailleurs, et jamais sur écran tactile. Couleur : `--color-olive`, durée : `--motion-tint` dans `css/variables.css`.

**Autres effets** (inspirés d'eladiodieste.com et bloom3d.studio) :
- *Ouverture de l'accueil* (première page de la visite) : la photo naît d'une petite fenêtre au centre d'un écran chocolat et s'ouvre jusqu'au plein écran.
- *Défilement amorti* : à la molette, la page glisse et se pose (souris uniquement ; clavier et barre de défilement inchangés).
- *Boutons* : au survol, le libellé monte et sa copie arrive par le bas.
- *Services* : `data-scroll="thread"` fait se dérouler un fil au-dessus des quatre étapes (grand écran).

Le carrousel de l'accueil change de projet avec un « panneau coulissant » : la nouvelle photo glisse sous un masque, l'ancienne est poussée, puis le nom du projet se pose.

Également : entrée du header à la première page visitée, transitions de page natives (View Transitions, sans délai), filets de la FAQ et de la liste des projets qui se tracent, boutons qui se remplissent depuis le bas. Sur écran tactile, ni parallaxe ni effets de survol. Avec la préférence système « réduire les animations », tout s'affiche directement.

## Évolutions après les tests utilisateurs (décembre 2026)

Le détail des modifications, les contenus à valider et les besoins Back-End
sont dans **`BILAN-MODIFICATIONS.md`**.

## Fonctionnalités

- Navigation complète : menu plein écran (souris, clavier, Échap), logo vers l'accueil, liens du footer, boutons d'appel à l'action.
- Header transparent dont la couleur s'adapte à la section située dessous.
- Carrousel de projets : flèches, clavier, glissement du doigt sur mobile.
- Curseur « Explorer » au survol des grandes images (souris uniquement).
- Filtres et vue Grille / Liste, mémorisés dans l'adresse (`?filtre=interieur&vue=liste`), accessibles directement depuis l'accueil et le menu. Filtre par style préparé (voir `js/projets.js`), masqué tant que les projets n'ont pas de champ `style`.
- Fiche projet dynamique avec projet précédent / suivant en boucle.
- Onglets accessibles au clavier, chiffres clés animés.
- Deux formulaires (particuliers, professionnels) : champs obligatoires, formats (e-mail, téléphone, surface), messages d'erreur sous chaque champ, focus sur la première erreur, état de chargement, confirmation personnalisée. **Aucune donnée n'est envoyée.**
- Responsive de 1440 à 375 px, sans débordement horizontal.
- Accessibilité : HTML sémantique, lien « Aller au contenu », focus visibles, textes alternatifs, `aria-pressed`, `aria-expanded`, `aria-live`, onglets ARIA, cibles tactiles ≥ 44 px, `prefers-reduced-motion`.
- Performances : polices locales préchargées, images en `loading="lazy"` et `srcset`, aucune dépendance externe en JavaScript.

## Choix d'intégration à connaître

- **Polices** : les polices d'origine n'étant pas fournies, les équivalents libres les plus proches sont utilisés : Sora (même « l » à queue), Inter, Jost pour le logo. Remplacer le logo par le fichier SVG officiel dès qu'il est disponible.
- **Fond crème** sur toutes les pages, **footer** unifié sur le modèle de l'Accueil.
- **FAQ** : les questions « Lorem ipsum » ont été remplacées par de vraies questions correspondant aux réponses de la maquette ; la première est ouverte.
- **Services** : « cinq métiers » est devenu « quatre métiers » (4 prestations présentées).
- **Type de projet** : le chevron de la maquette affiche trois types supplémentaires.
- **Langues** : FR · EN · AR sont affichées comme dans la maquette ; EN et AR ne sont pas encore traduites.
- **Contenus provisoires** : textes entre crochets, coordonnées, projets 5 à 8 (Loft Vauban, Mas des Oliviers, Penthouse Croisette, Villa Roche Blanche) et toutes les photos.

## Future phase Back-End

- **Projets** : remplacer `js/data/projets-data.js` par un appel à une API ou un CMS renvoyant le même format (`id`, `titre`, `categorie`, `images`…). Les pages n'ont pas à changer.
- **Formulaires** : dans `js/formulaire.js`, remplacer le contenu de la fonction `envoyerDemande(type, donnees)` par l'appel `fetch()` indiqué en commentaire (`/api/demandes` pour les particuliers, `/api/collaborations` pour les professionnels). Prévoir côté serveur : validation, protection anti-spam (champ piège ou captcha), envoi des e-mails (accusé de réception au client et notification au studio), stockage conforme au RGPD.
- **Prise de rendez-vous** : le lien « Prendre rendez-vous directement » ouvre un e-mail ; il pourra pointer vers un outil d'agenda en ligne.
- **Langues** : traductions EN et AR (l'arabe demande `dir="rtl"` et une mise en page miroir).
- **Mentions légales** : à compléter avec les informations du studio.
